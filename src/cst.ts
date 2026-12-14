/**
 * Förlustfri syntaxträd-parser för Jeeves rtpl-mallar (kolumnen rtpl.template).
 *
 * Formatet är ett träd av `{ … }` med kommaseparerade positionsfält. Trädet
 * behåller ALLT (radbrytningar, citattecken, tomma fält) så att
 * `serialize(parse(s)) === s` för varje mall. Redigering ändrar bara de
 * textdelar som berörs, så en sparad mall diffar minimalt mot originalet.
 *
 * Se docs/rtpl-format.md för vad positionerna betyder.
 */

export interface TextPart {
  type: 'text';
  /** Rå text som den står i mallen, inklusive ev. citattecken. */
  raw: string;
}
export interface CommaPart {
  type: 'comma';
}
export interface WsPart {
  type: 'ws';
  /** Tecken < 0x20 (radbrytning, tabb). Jeeves läsare hoppar över dem. */
  text: string;
}
export interface NodePart {
  type: 'node';
  node: RtplNode;
}
export type Part = TextPart | CommaPart | WsPart | NodePart;

export interface RtplNode {
  /** false för dokumentroten, som saknar klamrar. */
  braced: boolean;
  /**
   * true om mallen tar slut innan nodens `}`. Jeeves läsare tål det (läser till
   * slutet), så parsern gör det också. Serialiseringen lägger inte till `}`.
   */
  unclosed?: boolean;
  parts: Part[];
}

export interface ParseOptions {
  /** Kasta fel om en `}` saknas i slutet. Standard: false (som Jeeves). */
  strict?: boolean;
}

/** Ett positionsfält: text eller (sällsynt) en nod mitt i fältlistan, t.ex. `{}`. */
export interface Slot {
  text: TextPart[];
  nodes: NodePart[];
}

export class RtplSyntaxError extends Error {
  readonly offset: number;
  constructor(message: string, offset: number) {
    super(`${message} (offset ${offset})`);
    this.offset = offset;
  }
}

const isWs = (c: string): boolean => c.charCodeAt(0) < 0x20;

/** Parsar en hel mall. Toppnivån blir en nod utan klamrar. */
export function parse(src: string, options: ParseOptions = {}): RtplNode {
  let i = 0;
  let unclosed = false;

  function parseParts(braced: boolean): Part[] {
    const parts: Part[] = [];
    let slotStart = 0; // index i parts där aktuellt fält börjar
    let slotHasText = false;

    const closeSlot = (): void => {
      if (!slotHasText) parts.splice(slotStart, 0, { type: 'text', raw: '' });
    };

    while (i < src.length) {
      const c = src[i];
      if (c === '{') {
        i++;
        const node: RtplNode = { braced: true, parts: parseParts(true) };
        if (unclosed) { node.unclosed = true; unclosed = false; }
        parts.push({ type: 'node', node });
      } else if (c === '}') {
        if (!braced) throw new RtplSyntaxError('Oväntad }', i);
        i++;
        closeSlot();
        return parts;
      } else if (c === ',') {
        closeSlot();
        i++;
        parts.push({ type: 'comma' });
        slotStart = parts.length;
        slotHasText = false;
      } else if (isWs(c)) {
        const s = i;
        while (i < src.length && isWs(src[i])) i++;
        parts.push({ type: 'ws', text: src.slice(s, i) });
      } else {
        parts.push({ type: 'text', raw: readText() });
        slotHasText = true;
      }
    }
    if (braced) {
      if (options.strict) throw new RtplSyntaxError('Saknar avslutande }', i);
      unclosed = true;
    }
    closeSlot();
    return parts;
  }

  /** Läser ett textfält. `"` i början startar citerad text där `""` är ett citattecken. */
  function readText(): string {
    const s = i;
    if (src[i] === '"') {
      i++;
      for (;;) {
        if (i >= src.length) throw new RtplSyntaxError('Oavslutad citerad text', s);
        if (src[i] === '"') {
          if (src[i + 1] === '"') { i += 2; continue; }
          i++;
          break;
        }
        i++;
      }
    }
    while (i < src.length && !isWs(src[i]) && src[i] !== ',' && src[i] !== '{' && src[i] !== '}') i++;
    return src.slice(s, i);
  }

  return { braced: false, parts: parseParts(false) };
}

export function serialize(node: RtplNode): string {
  let out = node.braced ? '{' : '';
  for (const p of node.parts) {
    switch (p.type) {
      case 'text': out += p.raw; break;
      case 'comma': out += ','; break;
      case 'ws': out += p.text; break;
      case 'node': out += serialize(p.node); break;
    }
  }
  return node.braced && !node.unclosed ? out + '}' : out;
}

/** Delar nodens delar i fält (kommaseparerade). */
export function slots(node: RtplNode): Slot[] {
  const result: Slot[] = [];
  let cur: Slot = { text: [], nodes: [] };
  for (const p of node.parts) {
    if (p.type === 'comma') { result.push(cur); cur = { text: [], nodes: [] }; }
    else if (p.type === 'text') cur.text.push(p);
    else if (p.type === 'node') cur.nodes.push(p);
  }
  result.push(cur);
  return result;
}

/** Ett logiskt värde: text eller en nod som står mitt i fältlistan. */
export type Value = { kind: 'text'; part: TextPart } | { kind: 'node'; node: RtplNode };

/**
 * Nodens värden och barn.
 * - Noder i det sista fältet är barn (fönster i en ram, fält i ett fönster …).
 * - En nod ensam i ett fält före sista kommat är ett värde (t.ex. `{}` i mallhuvudet).
 * - Ett tomt sista fält följt av barn (`…,0,\n{…}`) räknas inte som värde.
 */
export function structure(node: RtplNode): { values: Value[]; children: RtplNode[] } {
  const ss = slots(node);
  const values: Value[] = [];
  const children: RtplNode[] = [];
  ss.forEach((s, idx) => {
    const last = idx === ss.length - 1;
    const text = s.text.find((t) => t.raw !== '') ?? s.text[0];
    if (last) {
      children.push(...s.nodes.map((n) => n.node));
      const empty = s.text.every((t) => t.raw === '');
      if (!(empty && s.nodes.length > 0)) values.push({ kind: 'text', part: text });
    } else if (s.nodes.length > 0 && s.text.every((t) => t.raw === '')) {
      values.push({ kind: 'node', node: s.nodes[0].node });
    } else {
      values.push({ kind: 'text', part: text });
    }
  });
  return { values, children };
}

/** Avkodar ett rått textfält: tar bort citattecken och `""` → `"`. */
export function decode(raw: string): string {
  if (raw.startsWith('"')) {
    const end = raw.lastIndexOf('"');
    if (end > 0) return raw.slice(1, end).replace(/""/g, '"') + raw.slice(end + 1);
  }
  return raw;
}

/** Kodar ett värde för mallen. Kastar fel för `{` och `}`, som Jeeves inte kan läsa. */
export function encode(value: string): string {
  if (/[{}]/.test(value)) throw new Error('Värdet får inte innehålla { eller } (Jeeves kan inte läsa det)');
  if (/[\x00-\x1f]/.test(value)) throw new Error('Värdet får inte innehålla radbrytningar eller styrtecken');
  if (value.includes(',') || value.startsWith('"')) return '"' + value.replace(/"/g, '""') + '"';
  return value;
}

/** Noder som saknar avslutande `}` (mallen är trunkerad eller felsparad). */
export function unclosedNodes(node: RtplNode): RtplNode[] {
  const out: RtplNode[] = node.unclosed ? [node] : [];
  for (const p of node.parts) if (p.type === 'node') out.push(...unclosedNodes(p.node));
  return out;
}
