/**
 * Typade vyer ovanpå det förlustfria trädet i cst.ts.
 *
 * Positionerna kommer från Jeeves egen läsare i plugin\TemplEdit\jvs01.dll
 * (fältnamnen är de namn läsaren loggar). Vyerna läser och skriver direkt i
 * trädet, så allt som inte ändras ligger kvar tecken för tecken.
 */
import { decode, encode, parse, serialize, structure, unclosedNodes, type RtplNode, type Value } from './cst.ts';

export type Scalar = string | number | boolean;

/** Gemensam bas: läs/skriv positionsfält via namn. */
export class NodeView {
  readonly node: RtplNode;
  protected readonly keys: Readonly<Record<string, number>>;
  protected readonly offset: number;

  constructor(node: RtplNode, keys: Readonly<Record<string, number>>, offset = 0) {
    this.node = node;
    this.keys = keys;
    this.offset = offset;
  }

  values(): Value[] {
    return structure(this.node).values;
  }

  children(): RtplNode[] {
    return structure(this.node).children;
  }

  /** Antal värden i noden (används för att kontrollera formatet). */
  get count(): number {
    return this.values().length;
  }

  protected index(key: string): number {
    const i = this.keys[key];
    if (i === undefined) throw new Error(`Okänt fält: ${key}`);
    return i + this.offset;
  }

  raw(i: number): string {
    const v = this.values()[i];
    if (!v) throw new Error(`Position ${i} saknas (noden har ${this.count} värden)`);
    if (v.kind !== 'text') throw new Error(`Position ${i} är en nod, inte text`);
    return v.part.raw;
  }

  get(key: string): string {
    return decode(this.raw(this.index(key)));
  }

  int(key: string): number {
    const s = this.get(key).trim();
    return s === '' ? 0 : parseInt(s, 10);
  }

  /** Y/N-flagga: första tecknet, versal-okänsligt (som Jeeves). */
  bool(key: string): boolean {
    return this.get(key).trim().toUpperCase().startsWith('Y');
  }

  set(key: string, value: Scalar): void {
    const i = this.index(key);
    const v = this.values()[i];
    if (!v || v.kind !== 'text') throw new Error(`Kan inte sätta ${key}`);
    const s = typeof value === 'boolean' ? (value ? 'Y' : 'N') : String(value);
    v.part.raw = encode(s);
  }

  /** Alla namngivna fält som objekt (för egenskapspaneler och debug). */
  toObject(): Record<string, string> {
    const o: Record<string, string> = {};
    for (const k of Object.keys(this.keys)) {
      const i = this.keys[k] + this.offset;
      if (i < this.count && this.values()[i].kind === 'text') o[k] = this.get(k);
    }
    return o;
  }
}

// ---------------------------------------------------------------- typsnitt

const FONT_KEYS = {
  height: 0, width: 1, printerHeight: 2, escapement: 3, orientation: 4, weight: 5,
  italic: 6, underline: 7, strikeOut: 8, charSet: 9, outPrecision: 10, clipPrecision: 11,
  quality: 12, pitchAndFamily: 13, faceName: 14, color: 15,
} as const;
export const FONT_LENGTH = 16;

/** TFontInfo: Windows LOGFONT + skrivarhöjd och färg (16 värden). */
export class FontView extends NodeView {
  constructor(node: RtplNode, offset: number) {
    super(node, FONT_KEYS, offset);
  }
  get faceName(): string { return this.get('faceName'); }
  /** Höjd i punkter (PrinterFontHeight är negativ punkthöjd). */
  get sizePt(): number { return Math.abs(this.int('printerHeight')); }
  get bold(): boolean { return this.int('weight') >= 700; }
  get italic(): boolean { return this.int('italic') !== 0; }
  /** COLORREF 0x00BBGGRR som #rrggbb. */
  get colorHex(): string {
    const c = this.int('color');
    const r = c & 0xff, g = (c >> 8) & 0xff, b = (c >> 16) & 0xff;
    return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');
  }
}

// ---------------------------------------------------------------- fält

export const FieldType = { FixedText: 0, Data: 1, Bitmap: 2 } as const;
export const FrameType = { None: 0, Square: 1, RoundCorner: 2 } as const;

const FIELD_HEAD = {
  name: 0, table: 1, prompt: 2, x: 3, y: 4, length: 5,
  leftJustification: 6, invisible: 7, isLinked: 8, useAsBmp: 9,
} as const;
function fieldKeys(version: number): Record<string, number> {
  const extra = version >= 26 ? 2 : 0;
  const k: Record<string, number> = { ...FIELD_HEAD };
  if (extra) { k.fillChar = 10; k.fillRight = 11; }
  const tail = ['suppressOnZero', 'clipText', 'fieldType', 'frameType', 'penSize', 'cornerDiameter', 'decimalControl'];
  tail.forEach((name, n) => { k[name] = 10 + extra + n; });
  return k;
}
export const fieldLength = (version: number): number => (version >= 26 ? 35 : 33);

export class FieldView extends NodeView {
  readonly version: number;
  constructor(node: RtplNode, version: number) {
    super(node, fieldKeys(version));
    this.version = version;
  }
  get fieldType(): number { return this.int('fieldType'); }
  get isFixedText(): boolean { return this.fieldType === FieldType.FixedText; }
  get isBitmap(): boolean { return this.fieldType === FieldType.Bitmap; }
  /** Fast text: höjden står på IsLinked-platsen. */
  get textHeight(): number { return this.isFixedText ? this.int('isLinked') : 0; }
  /** Bitmapp (v ≥ 23) har skalningen på CornerDiameter-platsen. */
  get bmpScale(): number { return this.isBitmap && this.version >= 23 ? this.int('cornerDiameter') : 100; }
  get font(): FontView { return new FontView(this.node, this.keys.decimalControl + 1); }
}

// ---------------------------------------------------------------- fönster

const WINDOW_KEYS = {
  name: 0, prompt: 1, x: 2, y: 3, width: 4, height: 5,
  frameType: 6, penSize: 7, cornerDiameter: 8,
  // 9–24 typsnitt
  scrollType: 25, spaceBeforeFirst: 26, spaceBeforeAllButFirst: 27, scaling: 28,
  userPageBreak: 29, paintOff: 30, level: 31, newPage: 32, invisible: 33,
} as const;
export const WINDOW_LENGTH = 34;
export const ScrollType = { Fixed: 0, Vertical: 1, HorizontalVertical: 2, HeaderSubtotal: 101, FooterSubtotal: 102 } as const;

export class WindowView extends NodeView {
  readonly version: number;
  constructor(node: RtplNode, version: number) {
    super(node, WINDOW_KEYS);
    this.version = version;
  }
  get font(): FontView { return new FontView(this.node, 9); }
  get fields(): FieldView[] { return this.children().map((n) => new FieldView(n, this.version)); }
}

// ---------------------------------------------------------------- ram

const FRAME_KEYS = {
  version: 0, name: 1, x: 2, y: 3, width: 4, height: 5,
  frameType: 6, penSize: 7, cornerDiameter: 8, continuation: 9,
} as const;
export const FRAME_LENGTH = 10;

export class FrameView extends NodeView {
  readonly version: number;
  constructor(node: RtplNode, version: number) {
    super(node, FRAME_KEYS);
    this.version = version;
  }
  get windows(): WindowView[] { return this.children().map((n) => new WindowView(n, this.version)); }
}

// ---------------------------------------------------------------- kopia

export class CopyView extends NodeView {
  readonly version: number;
  constructor(node: RtplNode, version: number) {
    super(node, { name: 0 });
    this.version = version;
  }
  get frames(): FrameView[] { return this.children().map((n) => new FrameView(n, this.version)); }
}

// ---------------------------------------------------------------- mallhuvud

const HEADER_TAIL = [
  'printerName', 'portName', 'orientation', 'paperTray', 'paperSize', 'paperLength',
  'paperWidth', 'printQuality', 'printerColor', 'duplex', 'yResolution', 'printerTTOption',
  'obsolete13', 'copyQuestion', 'showGrid', 'gridSize', 'obsolete17', 'sendDocMultiple', 'batchPrint',
];
/**
 * Läsaren tar typsnittsblocket för v ≥ 25 och typsnittslistan `{…}` för v ≥ 24.
 * Det finns dock v23-mallar som har `{}` på listans plats (sparade av en nyare
 * mallhanterare utan att versionen höjts), så listan känns igen på formen.
 */
function headerKeys(version: number, hasFontList: boolean): Record<string, number> {
  const k: Record<string, number> = { version: 0 };
  let i = 1;
  if (version >= 25) { k.exportFont = i; i += FONT_LENGTH; }
  if (hasFontList) { k.embeddedFonts = i; i += 1; }
  HEADER_TAIL.forEach((name) => { k[name] = i++; });
  return k;
}
export const headerLength = (version: number, hasFontList = version >= 24): number =>
  1 + (version >= 25 ? FONT_LENGTH : 0) + (hasFontList ? 1 : 0) + HEADER_TAIL.length;

function hasFontList(node: RtplNode, version: number): boolean {
  const v = structure(node).values[version >= 25 ? 1 + FONT_LENGTH : 1];
  return v !== undefined && v.kind === 'node';
}

export class HeaderView extends NodeView {
  readonly version: number;
  readonly hasFontList: boolean;
  constructor(node: RtplNode, version: number) {
    const list = hasFontList(node, version);
    super(node, headerKeys(version, list));
    this.version = version;
    this.hasFontList = list;
  }
  /** Väntat antal värden för just denna nod. */
  get expectedCount(): number { return headerLength(this.version, this.hasFontList); }
  get exportFont(): FontView | null {
    return this.version >= 25 ? new FontView(this.node, this.keys.exportFont) : null;
  }
  /** Namnen i `{…}` för inbäddade PDF-typsnitt (v ≥ 24). */
  get embeddedFonts(): string[] {
    if (!this.hasFontList) return [];
    const v = this.values()[this.keys.embeddedFonts];
    if (!v || v.kind !== 'node') return [];
    return structure(v.node).values.flatMap((x) => (x.kind === 'text' && x.part.raw !== '' ? [decode(x.part.raw)] : []));
  }
  /** Pappersmått i 0,1 mm. */
  get paperMm(): { width: number; length: number } {
    return { width: this.int('paperWidth') / 10, length: this.int('paperLength') / 10 };
  }
}

// ---------------------------------------------------------------- mall

export type TemplateKind = 'report' | 'overlay';

/**
 * En hel mall.
 * - `report`: `{ver,…huvud}` med barnen [överlagringslista, kopia, kopia …].
 * - `overlay` (pgm = mall): ingen huvudnod, toppnivån ÄR en ram (`26,Frame,…`) med fönster.
 */
export class RtplTemplate {
  readonly root: RtplNode;
  readonly kind: TemplateKind;
  readonly version: number;

  constructor(root: RtplNode) {
    this.root = root;
    const top = structure(root);
    if (top.values.length === 0 && top.children.length === 1) {
      this.kind = 'report';
      const head = structure(top.children[0]).values[0];
      this.version = head && head.kind === 'text' ? parseInt(decode(head.part.raw), 10) : NaN;
    } else {
      this.kind = 'overlay';
      const v0 = top.values[0];
      this.version = v0 && v0.kind === 'text' ? parseInt(decode(v0.part.raw), 10) : NaN;
    }
  }

  static parse(src: string): RtplTemplate {
    return new RtplTemplate(parse(src));
  }

  serialize(): string {
    return serialize(this.root);
  }

  /** Avvikelser som Jeeves tål men som editorn bör visa. */
  get warnings(): string[] {
    const w: string[] = [];
    const n = unclosedNodes(this.root).length;
    if (n) w.push(`${n} nod(er) saknar avslutande } (mallen slutar för tidigt)`);
    const h = this.header;
    if (h && h.hasFontList && this.version < 24) w.push(`Typsnittslista {} i en v${this.version}-mall`);
    return w;
  }

  get header(): HeaderView | null {
    if (this.kind !== 'report') return null;
    return new HeaderView(structure(this.root).children[0], this.version);
  }

  private headerChildren(): RtplNode[] {
    return this.kind === 'report' ? structure(structure(this.root).children[0]).children : [];
  }

  /** Den första barnnoden utan egna barn är listan över överlagrade ramar. */
  private overlayNode(): RtplNode | null {
    const first = this.headerChildren()[0];
    return first && structure(first).children.length === 0 ? first : null;
  }

  /** Namn på överlagrade mallar (rtpl med pgm = mall). */
  get overlays(): string[] {
    const n = this.overlayNode();
    if (!n) return [];
    return structure(n).values.flatMap((v) => (v.kind === 'text' && v.part.raw !== '' ? [decode(v.part.raw)] : []));
  }

  get copies(): CopyView[] {
    const ov = this.overlayNode();
    return this.headerChildren().filter((n) => n !== ov).map((n) => new CopyView(n, this.version));
  }

  /** För en överlagrad mall: dess enda ram. */
  get overlayFrame(): FrameView | null {
    return this.kind === 'overlay' ? new FrameView(this.root, this.version) : null;
  }

  /** Alla ramar, oavsett mallsort. */
  get frames(): FrameView[] {
    const f = this.overlayFrame;
    return f ? [f] : this.copies.flatMap((c) => c.frames);
  }
}
