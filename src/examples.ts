// Exempelmallar för startskärmen. Byggda för hand i rtpl-formatet; inga kunddata.
// Termer och tabeller är påhittade exempel och behöver inte finnas i en riktig Jeeves-nod.

interface FontOpt { size?: number; bold?: boolean; italic?: boolean; face?: string }
interface FieldOpt extends FontOpt { right?: boolean; invisible?: boolean; height?: number; frame?: number }

const q = (s: string) => (/[,{}"]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);

/** Typsnittsblocket, 16 värden (LOGFONT + två egna). */
function font({ size = 10, bold = false, italic = false, face = 'Arial' }: FontOpt = {}): string {
  return [-Math.round((size * 4) / 3), 0, -size, 0, 0, bold ? 700 : 400, italic ? 255 : 0, 0, 0, 0, 3, 2, 1, 34, face, 0].join(',');
}

class Builder {
  readonly version: number;
  constructor(version: number) { this.version = version; }

  /** Fast text: bredd i pt, höjd i pt i IsLinked. */
  text(s: string, x: number, y: number, w: number, o: FieldOpt = {}): string {
    const fill = this.version >= 26 ? ' ,0,' : '';
    return `{,,${q(s)},${x},${y},${w},${o.right ? 'N' : 'Y'},${o.invisible ? 'Y' : 'N'},${o.height ?? Math.round((o.size ?? 10) * 1.4)},N,${fill}N,N,0,\n${o.frame ?? 0},1,0,-1,${font(o)}}`;
  }

  /** Datafält: längd i tecken. */
  data(name: string, table: string, prompt: string, x: number, y: number, len: number, o: FieldOpt = {}): string {
    const fill = this.version >= 26 ? ' ,0,' : '';
    return `{${name},${table},${q(prompt)},${x},${y},${len},${o.right ? 'N' : 'Y'},${o.invisible ? 'Y' : 'N'},N,N,${fill}N,N,1,\n${o.frame ?? 0},1,0,-1,${font(o)}}`;
  }

  /** NoName-fält: platshållare för en tabell i noden. */
  noName(table: string, x: number, y: number): string {
    return this.data('NoName', table, 'Prompt', x, y, 0);
  }

  /** Fönster. scroll: 0 fast position, 1 vertikal skroll. */
  window(name: string, prompt: string, x: number, y: number, w: number, h: number, fields: string[],
    { scroll = 0, level = 2, before = 0, between = 0, invisible = false, frame = 0 } = {}): string {
    const head = `{${name},${q(prompt)},${x},${y},${w},${h},\n${frame},1,0,${font()},${scroll},${before},${between},0,0,0,${level},N,${invisible ? 'Y' : 'N'}`;
    return head + fields.map((f) => '\n' + f).join('') + '\n';
  }

  frame(name: string, x: number, y: number, w: number, h: number, windows: string[], frameType = 0): string {
    return `{${this.version},${name},${x},${y},${w},${h},${frameType},1,4,N\n${windows.join('}')}}}`;
  }

  /** Rapportmall: huvud, överlagringar och en kopia. */
  report(frames: string[], overlays: string[] = []): string {
    const fontBlock = this.version >= 25 ? '0,0,0,0,0,0,0,0,0,0,0,0,0,0,,0,' : '';
    const fontList = this.version >= 24 ? '{},' : '';
    return `{${this.version},${fontBlock}${fontList},,1,7,9,2970,2100,-3,1,1,0,0,,1,1,14,0,0,0,\n{${overlays.map(q).join(',')}}\n{Original\n${frames.join('\n')}\n}\n}\n`;
  }

  /** Överlagrad mall (pgm = mall): toppnivån är en ram. */
  overlay(x: number, y: number, w: number, h: number, windows: string[]): string {
    return `${this.version},Frame,${x},${y},${w},${h},0,1,4,N\n${windows.join('}')}}\n`;
  }
}

function invoice(): { report: string; overlay: string } {
  const b = new Builder(26);
  const head = b.frame('Frame_rfaktfh', 34, 110, 527, 160, [
    b.window('rfaktfh', 'Fakturahuvud', 34, 110, 527, 160, [
      b.text('FAKTURA', 380, 112, 120, { size: 16, bold: true }),
      b.text('Fakturanummer', 380, 140, 80, { size: 8 }), b.data('faktnr', 'fh', 'Fakturanr', 470, 140, 10, { size: 8 }),
      b.text('Fakturadatum', 380, 153, 80, { size: 8 }), b.data('faktdat', 'fh', 'Fakturadatum', 470, 153, 10, { size: 8 }),
      b.text('Förfallodatum', 380, 166, 80, { size: 8 }), b.data('forfdat', 'fh', 'Förfallodatum', 470, 166, 10, { size: 8 }),
      b.text('Kundnummer', 380, 179, 80, { size: 8 }), b.data('ftgnr', 'fh', 'Kundnr', 470, 179, 10, { size: 8 }),
      b.text('Er referens', 380, 192, 80, { size: 8 }), b.data('kundref', 'fh', 'Er referens', 470, 192, 16, { size: 8 }),
      b.data('ftgnamn', 'kus', 'Kundnamn', 60, 140, 30, { size: 10, bold: true }),
      b.data('fr_postadr', '__func', 'Postadress', 60, 155, 30),
      b.data('fr_postnr_ort', '__func', 'Postnr och ort', 60, 168, 30),
      b.noName('fh', 34, 110), b.noName('kus', 34, 110),
    ]),
  ]);
  const rows = b.frame('Frame_rfaktoru', 34, 290, 527, 390, [
    b.window('rfaktorh', 'Radrubriker', 34, 290, 527, 18, [
      b.text('Artikelnr', 36, 292, 70, { size: 8, bold: true }), b.text('Benämning', 110, 292, 200, { size: 8, bold: true }),
      b.text('Antal', 330, 292, 50, { size: 8, bold: true, right: true }), b.text('À-pris', 400, 292, 60, { size: 8, bold: true, right: true }),
      b.text('Belopp', 480, 292, 78, { size: 8, bold: true, right: true }),
    ], { level: 3, frame: 1 }),
    b.window('rfaktoru', 'Fakturarad', 34, 310, 527, 14, [
      b.data('artnr', 'fkr', 'Artikelnr', 36, 311, 12, { size: 8 }), b.data('artbeskr', 'fkr', 'Benämning', 110, 311, 40, { size: 8 }),
      b.data('levantal', 'fkr', 'Antal', 330, 311, 8, { size: 8, right: true }), b.data('pris', 'fkr', 'À-pris', 400, 311, 10, { size: 8, right: true }),
      b.data('belopp', 'fkr', 'Belopp', 480, 311, 12, { size: 8, right: true }),
    ], { scroll: 1, level: 4, before: 2 }),
    b.window('rfaktorutx', 'Fakturarad, fritext', 34, 310, 527, 12, [
      b.data('radtext', 'fkr', 'Radtext', 110, 311, 60, { size: 8, italic: true }),
    ], { scroll: 1, level: 4 }),
  ], 1);
  const foot = b.frame('Frame_rfaktft', 34, 700, 527, 90, [
    b.window('rfaktft', 'Summering', 34, 700, 527, 90, [
      b.text('Netto', 380, 706, 80, { size: 9 }), b.data('nettobelopp', 'fh', 'Netto', 470, 706, 12, { size: 9, right: true }),
      b.text('Moms', 380, 720, 80, { size: 9 }), b.data('momsbelopp', 'fh', 'Moms', 470, 720, 12, { size: 9, right: true }),
      b.text('Att betala', 380, 738, 80, { size: 11, bold: true }), b.data('faktsumma', 'fh', 'Att betala', 470, 738, 12, { size: 11, bold: true, right: true }),
      b.text('Betalningsvillkor', 40, 706, 100, { size: 8 }), b.data('betvillkbeskr', 'fh', 'Betalningsvillkor', 140, 706, 30, { size: 8 }),
      b.text('Sida', 40, 770, 30, { size: 8 }), b.data('nextreportpageno', '__func', 'Sida', 70, 770, 4, { size: 8 }),
      b.data('intern_kontroll', 'fh', 'Bara för beräkning', 300, 770, 10, { size: 8, invisible: true }),
    ]),
  ]);
  const report = b.report([head, rows, foot], ['Exempel sidhuvud']);
  const o = new Builder(26);
  const overlay = o.overlay(34, 24, 527, 70, [
    o.window('logo', 'Avsändare', 34, 24, 527, 70, [
      o.text('Exempelbolaget AB', 40, 30, 220, { size: 18, bold: true }),
      o.text('Exempelgatan 1', 40, 56, 200, { size: 8 }),
      o.text('123 45 Exempelstad', 40, 67, 200, { size: 8 }),
      o.text('www.exempel.se', 400, 56, 155, { size: 8, right: true }),
    ]),
  ]);
  return { report, overlay };
}

function pickList(): string {
  const b = new Builder(23);
  const head = b.frame('Frame_rplockh', 34, 30, 527, 110, [
    b.window('rplockh', 'Plocklista, huvud', 34, 30, 527, 110, [
      b.text('PLOCKLISTA', 40, 34, 160, { size: 16, bold: true }),
      b.text('Ordernr', 40, 66, 70, { size: 8 }), b.data('ordernr', 'oh', 'Ordernr', 120, 66, 10),
      b.text('Leveransdatum', 40, 80, 70, { size: 8 }), b.data('ordlevdat', 'oh', 'Leveransdatum', 120, 80, 10),
      b.text('Kund', 40, 94, 70, { size: 8 }), b.data('ftgnamn', 'kus', 'Kund', 120, 94, 30),
      b.text('Leveranssätt', 330, 66, 80, { size: 8 }), b.data('levsattbeskr', 'oh', 'Leveranssätt', 420, 66, 20),
      b.text('Sida', 470, 34, 30, { size: 8 }), b.data('nextreportpageno', '__func', 'Sida', 500, 34, 4, { size: 8 }),
    ]),
  ]);
  const rows = b.frame('Frame_rplockr', 34, 150, 527, 640, [
    b.window('rplockrh', 'Radrubriker', 34, 150, 527, 16, [
      b.text('Lagerplats', 36, 152, 70, { size: 8, bold: true }), b.text('Artikelnr', 110, 152, 80, { size: 8, bold: true }),
      b.text('Benämning', 200, 152, 200, { size: 8, bold: true }), b.text('Antal', 420, 152, 50, { size: 8, bold: true, right: true }),
      b.text('Plockat', 490, 152, 60, { size: 8, bold: true }),
    ], { level: 3, frame: 1 }),
    b.window('rplockr', 'Plockrad', 34, 168, 527, 16, [
      b.data('lagplats', 'olr', 'Lagerplats', 36, 170, 10, { size: 9 }), b.data('artnr', 'olr', 'Artikelnr', 110, 170, 14, { size: 9 }),
      b.data('artbeskr', 'olr', 'Benämning', 200, 170, 36, { size: 9 }), b.data('ordantal', 'olr', 'Antal', 420, 170, 8, { size: 9, right: true }),
      b.text('________', 490, 170, 60, { size: 9 }),
    ], { scroll: 1, level: 4, between: 2 }),
  ]);
  return b.report([head, rows]);
}

export interface Example { id: string; title: string; text: string; description: string; overlays?: { name: string; text: string }[] }

/** Exempelmallarna, i den ordning de visas. */
export function examples(): Example[] {
  const inv = invoice();
  return [
    {
      id: 'faktura', title: 'Faktura', text: inv.report,
      description: 'Version 26 med ett överlagrat sidhuvud, rader i två skrollfönster ovanpå varandra, ett osynligt fält och NoName-fält.',
      overlays: [{ name: 'Exempel sidhuvud', text: inv.overlay }],
    },
    { id: 'plocklista', title: 'Plocklista', text: pickList(), description: 'Version 23 med rubrik, radrubriker och ett skrollfönster per plockrad.' },
  ];
}
