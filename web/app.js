// rtpl-editor – webbgränssnitt. Bakas in i rtpl-editor.html av web/build.mjs.
// Använder parsern (parse, serialize, structure, RtplTemplate …) som ligger före i samma <script>.

const $ = (s) => document.querySelector(s);
const PT_PER_MM = 72 / 25.4;

// Ikoner som inbäddad SVG (filen ska fungera utan nätverk). Ritade i Tabler-stil, 24×24.
const ICONS = {
  chev: '<path d="m9 6 6 6-6 6"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  'panel-l': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  'panel-r': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  file: '<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/>',
  paste: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/>',
  layers: '<path d="M12 4 4 8l8 4 8-4-8-4"/><path d="m4 12 8 4 8-4"/><path d="m4 16 8 4 8-4"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  folder: '<path d="M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"/>',
  save: '<path d="M6 4h10l4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2"/><circle cx="12" cy="14" r="2"/><path d="M14 4v4H8V4"/>',
  db: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  download: '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/><path d="m7 11 5 5 5-5"/><path d="M12 4v12"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/>',
  frame: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16"/>',
  window: '<rect x="4" y="6" width="16" height="12" rx="1.5"/>',
  scroll: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h5"/>',
  field: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 12h6"/>',
  text: '<path d="M6 5h12M12 5v14"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m21 15-5-5-8 8"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-1"/>',
  redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h1"/>',
  'al-left': '<path d="M4 4v16"/><rect x="8" y="6" width="12" height="4" rx="1"/><rect x="8" y="14" width="7" height="4" rx="1"/>',
  'al-hc': '<path d="M12 3v18"/><rect x="5" y="6" width="14" height="4" rx="1"/><rect x="8" y="14" width="8" height="4" rx="1"/>',
  'al-right': '<path d="M20 4v16"/><rect x="4" y="6" width="12" height="4" rx="1"/><rect x="9" y="14" width="7" height="4" rx="1"/>',
  'al-top': '<path d="M4 4h16"/><rect x="6" y="8" width="4" height="12" rx="1"/><rect x="14" y="8" width="4" height="7" rx="1"/>',
  'al-vc': '<path d="M3 12h18"/><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="8" width="4" height="8" rx="1"/>',
  'al-bottom': '<path d="M4 20h16"/><rect x="6" y="4" width="4" height="12" rx="1"/><rect x="14" y="9" width="4" height="7" rx="1"/>',
  'dist-h': '<path d="M4 4v16M20 4v16"/><rect x="9" y="7" width="6" height="10" rx="1"/>',
  'dist-v': '<path d="M4 4h16M4 20h16"/><rect x="7" y="9" width="10" height="6" rx="1"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  eye: '<circle cx="12" cy="12" r="2"/><path d="M22 12c-2.7 4.7-6 7-10 7s-7.3-2.3-10-7c2.7-4.7 6-7 10-7s7.3 2.3 10 7"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bold: '<path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM13 12h1a3.5 3.5 0 0 1 0 7H7v-7"/>',
  italic: '<path d="M11 5h6M7 19h6M14 5l-4 14"/>',
  underline: '<path d="M7 5v5a5 5 0 0 0 10 0V5M5 19h14"/>',
  'a-left': '<path d="M4 6h16M4 12h10M4 18h14"/>',
  'a-right': '<path d="M4 6h16M10 12h10M6 18h14"/>',
  focus: '<path d="M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v2M16 20h2a2 2 0 0 0 2-2v-2"/>',
};
const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] ?? ''}</svg>`;
document.querySelectorAll('[data-i]').forEach((el) => { el.outerHTML = icon(el.dataset.i); });
/** Vad objektet är, för ikonens verktygstips. */
function kindTitle(it) {
  const v = it.view;
  if (it.kind === 'frame') return 'Ram: ett område på sidan som innehåller fönster';
  if (it.kind === 'window') {
    const s = v.int('scrollType');
    if (s === 1) return 'Skrollfönster (vertikal skroll): skrivs en gång per rad i datat, under varandra';
    if (s === 2) return 'Skrollfönster (horisontell-vertikal): skrivs per rad, åt höger och sedan nedåt';
    if (s === 101 || s === 102) return 'Delsummefönster: skrivs vid sidbrytning som huvud eller fot';
    return 'Fönster med fast position: skrivs en gång på sin plats';
  }
  if (v.isFixedText) return 'Fast text: ledtext eller rubrik som skrivs som den står';
  if (v.isBitmap) return 'Bitmapp: en bild från en BMP-fil';
  if (v.int('fieldType') === 3) return 'Länkad ledtext: ledtexten från ett annat fält med samma term';
  return `Datafält: värdet hämtas från ${v.get('table') || '?'}.${v.get('name') || '?'}`;
}
function itemIcon(it) {
  const v = it.view;
  if (it.kind === 'frame') return icon('frame');
  if (it.kind === 'window') return icon([1, 2].includes(v.int('scrollType')) ? 'scroll' : 'window');
  return icon(v.isFixedText ? 'text' : v.isBitmap ? 'photo' : 'field');
}

const state = {
  tpl: null,           // RtplTemplate
  original: '',        // texten som öppnades
  copy: 0,             // vald kopia
  items: [],           // indexerade ramar/fönster/fält i vald kopia
  byId: new Map(),
  parent: new Map(),   // RtplNode -> förälder (RtplNode)
  sel: null,           // id för markerat objekt
  undo: [], redo: [],
  focus: null,        // id för ramen i fokusläge, annars null
  extra: [],          // fler markerade objekt utöver sel (sel är det först markerade)
  fileName: '', name: '', sql: null,
  snaps: [],          // sparade versioner från rtplEditor.snapshot(), per mall
  docs: [],            // öppna mallar: rapportmallen och dess överlagrade mallar (pgm = mall)
  active: -1,          // index i docs för mallen som redigeras
  zoom: 1.5,
};

// ------------------------------------------------------------------ flera mallar

// Fälten ovan som hör till en enskild mall. De flyttas mellan state och docs vid byte.
const DOC_KEYS = ['tpl', 'original', 'undo', 'redo', 'copy', 'sel', 'extra', 'focus', 'fileName', 'name', 'sql', 'snaps'];
function stash() {
  if (state.active >= 0) for (const k of DOC_KEYS) state.docs[state.active][k] = state[k];
}
function activate(i) {
  stash();
  home = false; document.body.classList.remove('home');
  state.active = i;
  for (const k of DOC_KEYS) state[k] = state.docs[i][k];
  rebuild();
}
function isDirty(i) {
  const d = i === state.active ? state : state.docs[i];
  return !!d.tpl && d.tpl.serialize() !== d.original;
}
const anyDirty = () => state.docs.some((_, i) => isDirty(i));
function docLabel(d) {
  return d.tpl.kind === 'report' ? `Rapport${d.name ? ': ' + d.name : ''}` : `Överlagring: ${d.name || '(namnlös)'}`;
}
function reportDoc() {
  const i = state.docs.findIndex((d, j) => (j === state.active ? state.tpl : d.tpl).kind === 'report');
  return i < 0 ? null : (i === state.active ? state : state.docs[i]);
}
function parseTemplate(text) {
  const tpl = RtplTemplate.parse(text);
  if (!Number.isFinite(tpl.version)) throw new Error('Hittar ingen mallversion. Är det en rtpl-mall?');
  if (tpl.kind === 'report' && !tpl.header) throw new Error('Saknar mallhuvud');
  return tpl;
}
function newDoc(text, tpl, { name = '', fileName = '' } = {}) {
  return { tpl, original: text, undo: [], redo: [], copy: 0, sel: null, extra: [], focus: null, fileName, name, sql: null, snaps: [] };
}
/** Nästa överlagring som rapportmallen pekar på men som inte är öppnad. */
function suggestOverlayName() {
  const r = reportDoc();
  if (!r) return '';
  const open = new Set(state.docs.map((d, i) => (i === state.active ? state.name : d.name)));
  return r.tpl.overlays.find((n) => !open.has(n)) ?? '';
}

// ------------------------------------------------------------------ hjälp

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  // I ritytans nedre högra hörn, ovanför statusfältet, så att sidan och panelerna inte täcks. Utan ritytan: mitt på.
  const w = $('#canvasWrap'), r = w.offsetParent ? w.getBoundingClientRect() : null;
  if (r && r.width > 0) { t.style.left = 'auto'; t.style.transform = 'none'; t.style.right = Math.round(innerWidth - r.right + 16) + 'px'; t.style.bottom = Math.round(innerHeight - r.bottom + 12) + 'px'; }
  else { t.style.left = ''; t.style.transform = ''; t.style.right = ''; t.style.bottom = ''; }
  t.classList.add('show');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), Math.max(2200, msg.length * 45));
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function fontCss(font) {
  if (!font) return { size: 10, css: '10px Arial', face: 'Arial', bold: false, italic: false, underline: false, color: '#000000' };
  const ph = Math.abs(font.int('printerHeight'));
  const size = ph || Math.abs(font.int('height')) * 0.75 || 10;
  return {
    size, face: font.faceName || 'Arial', bold: font.bold, italic: font.italic,
    underline: font.int('underline') !== 0, color: font.colorHex,
  };
}

const measureCtx = document.createElement('canvas').getContext('2d');
/** Textens bredd i pt med typsnittet f (fontCss). Mäts i webbläsaren, så det är en uppskattning av Jeeves utskrift. */
function textWidth(text, f) {
  measureCtx.font = `${f.italic ? 'italic ' : ''}${f.bold ? '700 ' : '400 '}100px "${f.face}"`;
  return (measureCtx.measureText(String(text)).width / 100) * f.size;
}
/** Genomsnittlig teckenbredd i pt (Windows tmAveCharWidth ≈ bredden av 'x'). */
function avgCharWidth(f) {
  measureCtx.font = `${f.italic ? 'italic ' : ''}${f.bold ? '700 ' : '400 '}100px "${f.face}"`;
  return (measureCtx.measureText('x').width / 100) * f.size;
}

// ------------------------------------------------------------------ öppna / indexera

/** Läser in text i mallen som redigeras (används av ångra/gör om och strukturändringar). */
function load(text) {
  state.tpl = parseTemplate(text);
  rebuild();
}

function rebuild() {
  const { tpl } = state;
  state.items = []; state.byId = new Map(); state.parent = new Map();
  (function walk(node) {
    for (const p of node.parts) if (p.type === 'node') { state.parent.set(p.node, node); walk(p.node); }
  })(tpl.root);

  const copies = tpl.kind === 'report' ? tpl.copies : [];
  if (state.copy >= copies.length) state.copy = 0;
  const frames = tpl.kind === 'overlay' ? [tpl.overlayFrame] : (copies[state.copy]?.frames ?? []);
  const add = (kind, view, path, parent) => {
    const it = { id: kind + ':' + path.join('.'), kind, view, node: view.node, path, parent, children: [] };
    state.items.push(it); state.byId.set(it.id, it);
    if (parent) parent.children.push(it);
    return it;
  };
  frames.forEach((fr, fi) => {
    const f = add('frame', fr, [fi], null);
    fr.windows.forEach((w, wi) => {
      const wi_ = add('window', w, [fi, wi], f);
      w.fields.forEach((fl, li) => add('field', fl, [fi, wi, li], wi_));
    });
  });
  if (state.focus && !state.byId.has(state.focus)) state.focus = null;
  state.extra = state.extra.filter((id) => state.byId.has(id) && id !== state.sel);
  if (state.sel && !state.byId.has(state.sel)) state.sel = state.extra.shift() ?? null;
  renderAll();
}

// ------------------------------------------------------------------ ändringar (med ångra)

function snapshot() {
  state.undo.push(state.tpl.serialize());
  if (state.undo.length > 200) state.undo.shift();
  state.redo = [];
}
/**
 * batch: > 0 medan rtplEditor.batch() körs. Då blir alla ändringar ett enda ångra-steg som batch() själv
 * lägger till, och ett fel kastas vidare så att batch() kan rulla tillbaka allt.
 * editCount räknar lyckade ändringar, så att API:t ser om en åtgärd som visar en toast faktiskt ändrade något.
 */
let batching = 0, editCount = 0;
function change(fn, { structural = false } = {}) {
  if (batching) { fn(); editCount++; if (structural) load(state.tpl.serialize()); else renderAll(); return; }
  const redo = state.redo;
  snapshot();
  // Vid fel: läs in mallen som den var och behåll gör om-historiken, som snapshot() annars tömmer.
  try { fn(); } catch (e) { load(state.undo.pop()); state.redo = redo; toast(e.message); return; }
  editCount++;
  if (structural) load(state.tpl.serialize());
  else renderAll();
}
function undo() {
  if (!state.undo.length) return;
  state.redo.push(state.tpl.serialize());
  load(state.undo.pop());
}
function redo() {
  if (!state.redo.length) return;
  state.undo.push(state.tpl.serialize());
  load(state.redo.pop());
}

/** Alla objekt under (och inklusive) it – flyttas tillsammans eftersom koordinaterna är absoluta på sidan. */
// ------------------------------------------------------------------ markering

const isSelected = (id) => id === state.sel || state.extra.includes(id);
function selection() {
  return (state.sel ? [state.sel, ...state.extra] : []).map((id) => state.byId.get(id)).filter(Boolean);
}
/** Markerade objekt utom de som ligger i ett annat markerat objekt (de följer ändå med sin förälder). */
function topSelection() {
  const set = new Set(selection());
  return [...set].filter((it) => { for (let p = it.parent; p; p = p.parent) if (set.has(p)) return false; return true; });
}

// ------------------------------------------------------------------ fokusläge (en ram i taget)

function frameOf(it) { while (it && it.parent) it = it.parent; return it; }
const focusFrame = () => (state.focus ? state.byId.get(state.focus) : null);
/** Hör objektet till ramen i fokus? Utan fokusläge hör allt till. */
const inFocus = (it) => !state.focus || frameOf(it)?.id === state.focus;
let zoomBeforeFocus = null;

function enterFocus(id) {
  const fr = frameOf(state.byId.get(id));
  if (!fr) return;
  state.focus = fr.id;
  if (!selection().every(inFocus)) { state.sel = null; state.extra = []; }
  // Zooma så att ramen fyller ytans bredd.
  const g = geom(fr), wrap = $('#canvasWrap');
  if (zoomBeforeFocus === null) zoomBeforeFocus = state.zoom;
  setZoom(Math.max(0.5, Math.min(4, Math.floor(((wrap.clientWidth - 80) / Math.max(g.w, 1)) * 4) / 4)));
  renderAll();
  requestAnimationFrame(() => document.querySelector(`#page [data-id="${CSS.escape(fr.id)}"]`)?.scrollIntoView({ block: 'start', inline: 'start' }));
}
function exitFocus() {
  const id = state.focus;
  state.focus = null;
  if (zoomBeforeFocus !== null) { setZoom(zoomBeforeFocus); zoomBeforeFocus = null; }
  renderAll();
  if (id) requestAnimationFrame(() => document.querySelector(`#page [data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }));
}
function setZoom(z) {
  z = Math.round(Math.max(0.25, Math.min(8, z)) * 100) / 100;
  state.zoom = z;
  const sel = $('#zoom');
  let opt = [...sel.options].find((o) => !o.dataset.fit && +o.value === z);
  if (!opt) {
    opt = [...sel.options].find((o) => o.dataset.fit);
    if (!opt) { opt = new Option('', ''); opt.dataset.fit = '1'; sel.add(opt); }
    opt.value = String(z); opt.text = `${Math.round(z * 100)} %`;
  }
  sel.value = opt.value;
}
/** Origo för relativa koordinater i egenskapspanelen: ramens hörn i fokusläge, annars sidan. */
let relOrigin = null;

function subtree(it) { return [it, ...it.children.flatMap(subtree)]; }

function moveBy(it, dx, dy) {
  for (const s of subtree(it)) {
    s.view.set('x', s.view.int('x') + dx);
    s.view.set('y', s.view.int('y') + dy);
  }
}

/** Sätter bredd/höjd i pt. Ett datafält har längd i tecken, så bredden räknas om och höjden följer typsnittet. */
function setSize(it, w, h) {
  const v = it.view;
  w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
  if (it.kind !== 'field') { v.set('width', w); v.set('height', h); return; }
  if (v.isFixedText) { v.set('length', w); v.set('isLinked', h); return; }
  if (v.isBitmap) { v.set('length', w); return; }
  v.set('length', Math.max(1, Math.round(w / avgCharWidth(fontCss(v.font)))));
}

function removeNode(node) {
  const parent = state.parent.get(node);
  const i = parent.parts.findIndex((p) => p.type === 'node' && p.node === node);
  if (i < 0) return;
  const next = parent.parts[i + 1], prev = parent.parts[i - 1];
  const n = next && next.type === 'ws' && (!prev || prev.type === 'ws') ? 2 : 1;
  parent.parts.splice(i, n);
}

function duplicateNode(node) {
  const parent = state.parent.get(node);
  const i = parent.parts.findIndex((p) => p.type === 'node' && p.node === node);
  const copy = structure(parse('{' + serialize(node).slice(1))).children[0] ?? structure(parse(serialize(node))).children[0];
  const prev = parent.parts[i - 1];
  const ins = [{ type: 'node', node: copy }];
  if (prev && prev.type === 'ws') ins.unshift({ type: 'ws', text: prev.text });
  parent.parts.splice(i + 1, 0, ...ins);
  return copy;
}

// ------------------------------------------------------------------ rendering

function pageSize() {
  // En överlagrad mall har inget eget mallhuvud: använd rapportmallens papper om den är öppen.
  const h = state.tpl.header ?? reportDoc()?.tpl.header;
  if (!h) return { w: 595, h: 842 };
  let w = h.int('paperWidth') / 10 * PT_PER_MM, l = h.int('paperLength') / 10 * PT_PER_MM;
  if (!w || !l) { w = 595; l = 842; }
  if (h.int('orientation') === 2 && l > w) [w, l] = [l, w];
  return { w: Math.round(w), h: Math.round(l) };
}

// ------------------------------------------------------------------ förhandsvisning

const SAMPLE_KEY = 'rtpl-editor-exempeldata';
let sampleMap = parseSamples(localStorage.getItem(SAMPLE_KEY) || '');
/** Rader "term=värde" eller "tabell.term=värde". Värden per rad i skrollfönster skiljs med |. */
function parseSamples(text) {
  const m = new Map();
  for (const line of text.split('\n')) {
    const i = line.indexOf('=');
    if (i > 0 && !line.trimStart().startsWith('#')) m.set(line.slice(0, i).trim().toLowerCase(), line.slice(i + 1).split('|'));
  }
  return m;
}
const preview = () => $('#cPreview').checked;

/** Exempelvärde för ett datafält: egna värden först, annars en gissning utifrån termen och fältets längd. */
function sampleValue(v, row) {
  const name = (v.get('name') || '').toLowerCase(), table = (v.get('table') || '').toLowerCase();
  const own = sampleMap.get(`${table}.${name}`) ?? sampleMap.get(name);
  if (own) return own[row % own.length];
  const len = Math.max(1, effLength(v));
  const fit = (t) => t.length > len ? t.slice(0, len) : t;
  const n = row + 1;
  if (/dat|dt$|datum/.test(name)) return fit(`2026-12-${String(10 + n).padStart(2, '0')}`);
  // Termen avgör i första hand. Justeringen gissar bara belopp när termen inte säger något,
  // så att ett högerställt kundnummer fortfarande visar ett nummer.
  const amount = () => fit((1234.5 * n).toLocaleString('sv-SE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  if (/page|sida|sidnr/.test(name)) return fit('1');
  if (/lagpl|plats|hylla|location|^bin/.test(name)) return fit(`A-${String(10 + n).padStart(2, '0')}-03`);
  if (/ant|qty|kvant|st$/.test(name)) return fit(String(n * 4));
  if (/belopp|pris|summa|moms|netto|brutto|kost|amount|price|total/.test(name)) return amount();
  if (/postnr|zip/.test(name)) return fit('931 30');
  if (/ort$|city/.test(name)) return fit('Skellefteå');
  if (/adr|gata/.test(name)) return fit('Storgatan 1');
  if (/namn|name/.test(name)) return fit(n === 1 ? 'Exempelbolaget AB' : `Exempel ${n} AB`);
  if (/nr$|nr\b|no$|kod/.test(name)) return fit(String(100230 + n));
  if (/ref/.test(name)) return fit('Anna Andersson');
  if (/text|ben|beskr|desc/.test(name)) return fit(`Exempeltext rad ${n}`);
  if (!v.bool('leftJustification')) return amount();
  return fit('Abcdefghijklmnopqrstuvwxyz'.slice(0, Math.min(len, 12)));
}

/** Datafält med UseAsBmp: Jeeves öppnar värdet som en BMP-fil och ritar bilden i stället för texten (jvs01.dll). */
const isDataBmp = (v) => !v.isFixedText && !v.isBitmap && v.version >= 20 && v.bool('useAsBmp');
/**
 * Varför textinställningar inte gäller för ett fält som ritas som bild, eller ''. jvs01.dll går direkt till
 * bildritningen för FieldType 2 och för datafält med UseAsBmp, och hoppar då över typsnitt, justering,
 * decimaler, klippning och utfyllnad. Värdena ligger kvar i mallen.
 */
const imageNa = (v) => v.isBitmap ? 'Används inte för bitmappar: Jeeves ritar bilden och hoppar över textinställningarna'
  : !v.isFixedText && isDataBmp(v) ? 'Används inte när Bitmappsfält är ikryssat: Jeeves ritar värdet som en bild och hoppar över textinställningarna' : '';

function fieldText(v, row = 0) {
  if (v.isFixedText) return v.get('prompt');
  if (v.isBitmap) return v.get('prompt').split(/[\\/]/).pop() || 'bild.bmp';
  if (preview() && isDataBmp(v)) {
    // Har användaren angett exempeldata visas filnamnet, annars fältets namn.
    const name = (v.get('name') || '').toLowerCase(), table = (v.get('table') || '').toLowerCase();
    const own = sampleMap.get(`${table}.${name}`) ?? sampleMap.get(name);
    return own ? String(own[row % own.length]).split(/[\\/]/).pop() : `Bild: ${v.get('name')}`;
  }
  if (preview()) {
    const val = sampleValue(v, row);
    return v.bool('suppressOnZero') && /^[0,.\s]*$/.test(val) ? '' : val;
  }
  const mode = $('#fieldText').value;
  const name = v.get('name') || v.get('prompt');
  if (mode === 'prompt') return v.get('prompt') || name;
  if (mode === 'table') return `${v.get('table')}.${name}`;
  return name;
}

/**
 * Isärdragen vy: i mallen ligger en rams skrollfönster på samma plats, och ramar kan överlappa varandra.
 * Här ritas skrollfönstren under varandra och ramarna under varandra, så att inget ligger ovanpå något annat.
 * Bara visningen ändras: explode.frameDy och explode.dy är förskjutningen per ram- och fönster-id,
 * explode.frameH ramens ritade höjd och explode.bottom sidans nya nederkant.
 */
let explode = { on: false, frameDy: new Map(), frameH: new Map(), dy: new Map(), bottom: 0 };
const EXPLODE_GAP = 18; // pt luft ovanför varje isärdraget fönster, där namnet står
const FRAME_GAP = 16;   // pt luft mellan ramar som har flyttats isär, där ramens namn står
const isScroll = (w) => w.kind === 'window' && w.view.int('scrollType') !== 0;
/** Fönster som ligger ovanpå varandra i ramen: skrollfönster, minst två. */
const stackedWindows = (fr) => { const ws = fr.children.filter((w) => isScroll(w) && ($('#cInv').checked || !isHidden(w))); return ws.length >= 2 ? ws : []; };
function computeExplode() {
  explode = { on: false, frameDy: new Map(), frameH: new Map(), dy: new Map(), bottom: 0 };
  if (!state.tpl || preview() || !$('#cExplode').checked) return;
  // 1. Skrollfönstren i varje ram under varandra; ramen blir så hög som behövs.
  const inner = new Map();
  const frames = state.items.filter((i) => i.kind === 'frame');
  for (const fr of frames) {
    const fg = realGeom(fr);
    let h = fg.h;
    const ws = stackedWindows(fr);
    if (ws.length) {
      let cursor = fg.y;
      for (const w of ws) {
        const g = realGeom(w);
        const top = cursor + EXPLODE_GAP + Math.max(0, g.y - fg.y);
        inner.set(w.id, top - g.y);
        cursor = top + g.h;
      }
      h = Math.max(fg.h, cursor + 8 - fg.y);
    }
    explode.frameH.set(fr.id, h);
  }
  // 2. Ramarna uppifrån och ned: följ med när en ram ovanför har vuxit, och lägg dig under ramar du skulle överlappa.
  const xOverlap = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2;
  const placed = [];
  for (const fr of [...frames].sort((a, b) => realGeom(a).y - realGeom(b).y || realGeom(a).x - realGeom(b).x)) {
    const g = realGeom(fr), h = explode.frameH.get(fr.id);
    let y = g.y;
    for (const p of placed) if (xOverlap(p.g, g) && p.g.y < g.y && p.g.y + p.g.h <= g.y + 2) y = Math.max(y, g.y + p.push);
    let moved = true;
    while (moved) {
      moved = false;
      for (const p of placed) {
        if (!xOverlap(p.g, g)) continue;
        if (Math.min(y + h, p.y + p.h) - Math.max(y, p.y) > 2) { y = p.y + p.h + FRAME_GAP; moved = true; }
      }
    }
    placed.push({ g, y, h, push: y + h - (g.y + g.h) });
    if (y !== g.y) explode.frameDy.set(fr.id, y - g.y);
    explode.bottom = Math.max(explode.bottom, y + h);
  }
  for (const fr of frames) {
    const fdy = explode.frameDy.get(fr.id) ?? 0;
    for (const w of fr.children) { const d = fdy + (inner.get(w.id) ?? 0); if (d) explode.dy.set(w.id, d); }
  }
  explode.on = inner.size > 0 || explode.frameDy.size > 0 || frames.some((f) => explode.frameH.get(f.id) !== realGeom(f).h);
  explode.inner = inner;
}
/** Förskjutningen som visningen lägger på objektet (0 när inget är isärdraget). */
function explodeDy(it) {
  if (!it?.id || !explode.on) return 0;
  if (it.kind === 'frame') return explode.frameDy.get(it.id) ?? 0;
  const w = it.kind === 'field' ? it.parent : it;
  return explode.dy.get(w?.id) ?? 0;
}
/** Var objektet ritas, i pt. Samma som realGeom utom i den isärdragna vyn. */
function geom(it) {
  const g = realGeom(it);
  if (!explode.on || !it.id) return g;
  const dy = explodeDy(it);
  if (it.kind === 'frame') return { ...g, y: g.y + dy, h: explode.frameH.get(it.id) ?? g.h };
  return dy ? { ...g, y: g.y + dy } : g;
}
/** Var objektet ligger enligt mallen, i pt. */
function realGeom(it) {
  const v = it.view;
  if (it.kind !== 'field') return { x: v.int('x'), y: v.int('y'), w: v.int('width'), h: v.int('height') };
  const f = fontCss(v.font);
  const x = v.int('x'), y = v.int('y');
  if (v.isFixedText) return { x, y, w: v.int('length'), h: v.textHeight || Math.round(f.size * 1.2) };
  if (v.isBitmap) {
    // Bildens storlek står inte i mallen. Är längden liten ritas en platshållare ut till fönstrets kant.
    const n = v.int('length'), p = it.parent?.view;
    if (n >= 20 || !p) return { x, y, w: Math.max(20, n), h: Math.max(20, n) };
    return { x, y, w: Math.max(20, p.int('x') + p.int('width') - x), h: Math.max(20, p.int('y') + p.int('height') - y) };
  }
  return { x, y, w: Math.max(4, Math.round(effLength(v) * avgCharWidth(f))), h: Math.round(f.size * 1.2) };
}

/**
 * Längden Jeeves använder för ett datafält. jvs01.dll (TField-läsaren) gör längd < 1 till 1, utom för fält som
 * heter exakt NoName (skiftlägeskänsligt). Fast text berörs inte: där är längden bredden i punkter.
 */
function effLength(v) {
  const n = v.int('length');
  return !v.isFixedText && n < 1 && v.get('name') !== 'NoName' ? 1 : n;
}

function borderCss(v, z) {
  const t = v.int('frameType');
  if (!t) return '';
  const pen = Math.max(1, v.int('penSize') * z * 0.75);
  // En bitmapp i v ≥ 23 har bildskalan på hörnradiens plats och ritas utan rundade hörn.
  const r = t === 2 && !(v.isBitmap && v.version >= 23) ? v.int('cornerDiameter') * z / 2 : 0;
  return `border:${pen}px solid #000;border-radius:${r}px;`;
}

/**
 * NoName-fält: datafält som heter NoName, med ledtexten Prompt och längden 0. Jeeves rapportmotor (JvsSvr.dll,
 * ZFrame.FromFrameToPrtMallGenerate) lägger in ett per tabell som fönstret når när mallen skapas från
 * rapportprogrammet, ofta på samma punkt. De skrivs inte ut och behandlas därför som dolda.
 */
const isPlaceholder = (it) => it.kind === 'field' && !it.view.isFixedText && String(it.view.get('name')).toLowerCase() === 'noname';
/** Dolt i editorn: osynligt i mallen, eller ett NoName-fält. */
/** NoName-fält syns bara med Visa gömda i strukturen. */
const showNoName = () => $('#cTreeInv').checked;
const isHidden = (it) => it.kind !== 'frame' && (it.view.bool('invisible') || isPlaceholder(it));
// Visningsenhet: mallen lagrar pt, men linjaler, statusfält och positionsrutor kan visa mm.
const UNIT_KEY = 'rtpl-editor:unit', MM = 25.4 / 72;
const unitMm = () => localStorage.getItem(UNIT_KEY) === 'mm';
/** En längd i pt som text i vald enhet, utan enhet. */
const lenTxt = (pt) => unitMm() ? (Math.round(pt * MM * 10) / 10).toLocaleString('sv-SE') : String(Math.round(pt));
const unitName = () => (unitMm() ? 'mm' : 'pt');
/** Objektets egna värden (inte barnens), för att jämföra med originalet. */
const ownSig = (view) => view.values().map((x) => (x.kind === 'text' ? x.part.raw : '·')).join('\u0001');
/** Vad som kännetecknar samma objekt i originalet: namn för ramar och fönster, tabell, namn och text för fält. */
const identity = (it, v) => it.kind === 'field' ? `${v.int('fieldType')}|${v.get('table')}|${v.get('name')}|${v.get('prompt')}` : v.get('name');
let changes = new Map();
/**
 * Jämför varje syskongrupp med originalet: först identiska objekt (även om de bytt plats i listan), sedan samma
 * identitet, helst på samma plats. Det som blir över är nytt. Ett barn som bara flyttats med sin förälder räknas
 * inte som ändrat, eftersom koordinaterna är absoluta.
 */
function computeChanges() {
  changes = new Map();
  const o = origView();
  if (!o || !state.tpl) return;
  let origFrames;
  try { origFrames = o.kind === 'overlay' ? [o.overlayFrame] : o.copies[state.copy]?.frames ?? []; } catch { return; }
  const origOf = new Map();
  const group = (items, origs) => {
    const used = new Set();
    const sigs = origs.map((v) => { try { return ownSig(v); } catch { return null; } });
    const rest = [];
    for (const it of items) {
      const sig = ownSig(it.view), k = sigs.findIndex((x, n) => !used.has(n) && x === sig);
      if (k >= 0) { used.add(k); origOf.set(it, origs[k]); changes.set(it.id, ''); } else rest.push(it);
    }
    for (const it of rest) {
      const idx = items.indexOf(it), id = identity(it, it.view);
      let k = !used.has(idx) && origs[idx] && identity(it, origs[idx]) === id ? idx : origs.findIndex((v, n) => !used.has(n) && identity(it, v) === id);
      if (k < 0) { changes.set(it.id, 'new'); continue; }
      used.add(k); origOf.set(it, origs[k]);
      const ov = origs[k], p = it.parent, po = p && origOf.get(p);
      let moved = false;
      if (po) {
        const dx = it.view.int('x') - ov.int('x'), dy = it.view.int('y') - ov.int('y');
        const pdx = p.view.int('x') - po.int('x'), pdy = p.view.int('y') - po.int('y');
        const xi = it.view.index('x'), yi = it.view.index('y');
        const strip = (v) => v.values().map((x, n) => (n === xi || n === yi ? '' : x.kind === 'text' ? x.part.raw : '·')).join('\u0001');
        moved = dx === pdx && dy === pdy && strip(ov) === strip(it.view);
      }
      changes.set(it.id, moved ? '' : 'mod');
    }
    for (const it of items) {
      const ov = origOf.get(it);
      if (it.kind !== 'field') group(it.children, ov ? (it.kind === 'frame' ? ov.windows : ov.fields) : []);
    }
  };
  try { group(state.items.filter((i) => i.kind === 'frame'), origFrames); } catch { changes = new Map(); }
}
/** 'new' om objektet saknas i originalet, 'mod' om dess egna värden skiljer sig, annars ''. */
const changeOf = (it) => changes.get(it.id) ?? '';
function renderItem(it, parentGeom, z, overlay = false, row = 0) {
  const g = geom(it), v = it.view;
  const el = document.createElement('div');
  el.className = `it ${it.kind}`;
  if (!overlay) el.dataset.id = it.id; else el.classList.add('overlay');
  const px = parentGeom ? parentGeom.x : 0, py = parentGeom ? parentGeom.y : 0;
  let style = `left:${(g.x - px) * z}px;top:${(g.y - py) * z}px;width:${g.w * z}px;height:${g.h * z}px;`;
  const inv = isHidden(it);
  if (inv) el.classList.add('inv');
  if (isPlaceholder(it)) el.classList.add('noname');
  if (it.kind === 'field') {
    const f = fontCss(v.font);
    el.classList.add(v.isFixedText ? 'fixed' : v.isBitmap || (preview() && isDataBmp(v)) ? 'bmp' : 'data');
    // En platta (symboltypsnitt) lyfts inte fram när den markeras, så att texten ovanpå fortfarande syns.
    if (v.isFixedText && /^(webdings|wingdings[ 23]*|marlett|symbol)$/i.test(f.face.trim())) el.classList.add('plate');
    style += `font:${f.italic ? 'italic ' : ''}${f.bold ? 700 : 400} ${f.size * z}px "${f.face}";color:${v.isFixedText || preview() || f.color.toLowerCase() !== '#000000' ? f.color : ''};`;
    // Datafält med svart text visas blå i designläget så att de skiljer sig från fast text. En annan färg visas som den är,
    // annars försvinner t.ex. vit text på en mörk platta.
    style += `text-align:${v.bool('leftJustification') || v.isFixedText ? 'left' : 'right'};`;
    if (f.underline) style += 'text-decoration:underline;';
    style += borderCss(v, z);
    el.textContent = fieldText(v, row);
    if (preview() && v.bool('clipText')) el.style.overflow = 'hidden';
    el.title = preview() && isDataBmp(v) ? `${v.get('table')}.${v.get('name')}: bild från fältets värde\nJeeves öppnar värdet som en BMP-fil och ritar bilden i full storlek. Den visas inte i editorn, och den verkliga storleken beror på filen.`
      : v.isFixedText ? v.get('prompt') : v.isBitmap ? `Bild: ${v.get('prompt')}\nBilden visas inte i editorn, bara var den hamnar.` : isPlaceholder(it) ? `NoName-fält för tabellen ${v.get('table')}\nJeeves lägger in ett per tabell som fönstret når när mallen skapas från rapportprogrammet. Det skrivs inte ut.`
      : `${v.get('table')}.${v.get('name')}${v.get('prompt') ? ' – ' + v.get('prompt') : ''}\nLängd ${v.int('length')} tecken${effLength(v) !== v.int('length') ? ` (Jeeves använder ${effLength(v)})` : ''}`;
  } else {
    style += borderCss(v, z);
    const lbl = document.createElement('span');
    lbl.className = 'lbl';
    lbl.textContent = it.kind === 'frame' ? v.get('name') : `${v.get('name')}${v.int('scrollType') === 1 ? ' ↕' : v.int('scrollType') === 2 ? ' ⤡' : ''}`;
    el.appendChild(lbl);
  }
  el.setAttribute('style', style);
  if (!overlay) {
    const kindSv = it.kind === 'frame' ? 'Ram' : it.kind === 'window' ? 'Fönster' : v.isFixedText ? 'Fast text' : v.isBitmap ? 'Bitmapp' : 'Fält';
    el.setAttribute('role', 'button');
    const rg = realGeom(it);
    el.setAttribute('aria-label', `${kindSv} ${itemLabel(it)}, x ${rg.x} y ${rg.y}, ${rg.w} × ${rg.h} pt (${it.id})`);
    el.setAttribute('aria-pressed', isSelected(it.id) ? 'true' : 'false');
  }
  if (!overlay && !preview() && $('#cChanges').checked) {
    const ch = changeOf(it);
    if (ch) { el.classList.add('chg', ch); el.title = (ch === 'new' ? 'Nytt objekt, finns inte i originalet' : 'Ändrat mot originalet') + '\n' + (el.title || ''); }
  }
  if (!overlay && isSelected(it.id)) {
    el.classList.add('sel');
    if (state.extra.length) el.classList.add(it.id === state.sel ? 'primary' : 'multi');
    if (!state.extra.length && (it.kind !== 'field' || v.isFixedText)) {
      const h = document.createElement('div'); h.className = 'handle'; h.dataset.handle = it.id; el.appendChild(h);
    }
  }
  for (const c of it.children) el.appendChild(renderItem(c, g, z, overlay, row));
  return el;
}

// ------------------------------------------------------------------ kodläge

/** Läget i editorn: design, förhandsvisning eller kod. Förhandsvisningen styrs av #cPreview. */
let codeMode = false;
const mode = () => (codeMode ? 'code' : preview() ? 'preview' : 'design');
function setMode(m) {
  home = false; document.body.classList.remove('home');
  codeMode = m === 'code';
  $('#cPreview').checked = m === 'preview';
  document.body.classList.toggle('preview', m === 'preview');
  document.body.classList.toggle('code', codeMode);
  document.querySelectorAll('#modeSeg button').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
  $('#codeView').hidden = !codeMode;
  hideCtx();
  renderPage();
}

/** Raddiff (LCS) med gemensam början och slut avskalade. Ger [typ, vänster rad, höger rad]. */
function diffLines(a, b) {
  let pre = 0;
  while (pre < a.length && pre < b.length && a[pre] === b[pre]) pre++;
  let suf = 0;
  while (suf < a.length - pre && suf < b.length - pre && a[a.length - 1 - suf] === b[b.length - 1 - suf]) suf++;
  const A = a.slice(pre, a.length - suf), B = b.slice(pre, b.length - suf);
  const ops = [];
  for (let i = 0; i < pre; i++) ops.push(['eq', i, i]);
  if (A.length * B.length > 4e6) {
    A.forEach((_, i) => ops.push(['del', pre + i, -1]));
    B.forEach((_, j) => ops.push(['ins', -1, pre + j]));
  } else {
    const n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i] === B[j]) { ops.push(['eq', pre + i, pre + j]); i++; j++; }
      else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) { ops.push(['ins', -1, pre + j]); j++; }
      else { ops.push(['del', pre + i, -1]); i++; }
    }
  }
  for (let k = 0; k < suf; k++) ops.push(['eq', a.length - suf + k, b.length - suf + k]);
  // Borttagna rader följda av tillagda blir ändrade rader, parvis sida vid sida.
  const rows = [];
  for (let k = 0; k < ops.length;) {
    if (ops[k][0] === 'eq') { rows.push(ops[k++]); continue; }
    const dels = [], ins = [];
    while (k < ops.length && ops[k][0] !== 'eq') (ops[k][0] === 'del' ? dels : ins).push(ops[k++]);
    for (let t = 0; t < Math.max(dels.length, ins.length); t++) {
      const d = dels[t], n = ins[t];
      rows.push(d && n ? ['mod', d[1], n[2]] : d ? ['del', d[1], -1] : ['ins', -1, n[2]]);
    }
  }
  return rows;
}
/** En ändrad rad med de kommaseparerade värden som skiljer markerade. */
function markTokens(line, other) {
  const t = line.split(','), o = other.split(',');
  return t.map((x, i) => (x !== o[i] ? `<mark>${esc(x) || ' '}</mark>` : esc(x))).join(',');
}
function renderCode() {
  const box = $('#codeView');
  if (!state.tpl) { box.innerHTML = ''; return; }
  const a = state.original.split(/\r?\n/), b = state.tpl.serialize().split(/\r?\n/);
  const rows = diffLines(a, b);
  const changed = rows.filter((r) => r[0] !== 'eq').length;
  const only = $('#cCodeOnly')?.checked ?? false;
  const keep = new Set();
  if (only) rows.forEach((r, i) => { if (r[0] !== 'eq') for (let k = i - 2; k <= i + 2; k++) keep.add(k); });
  let html = '', gap = false;
  rows.forEach((r, i) => {
    if (only && !keep.has(i)) { if (!gap) { html += '<tr class="gap"><td colspan="4">…</td></tr>'; gap = true; } return; }
    gap = false;
    const [k, li, ri] = r, L = li >= 0 ? a[li] : '', R = ri >= 0 ? b[ri] : '';
    const left = k === 'mod' ? markTokens(L, R) : esc(L), right = k === 'mod' ? markTokens(R, L) : esc(R);
    html += `<tr class="${k}"${k !== 'eq' ? ' data-chg="1"' : ''}><td class="n">${li >= 0 ? li + 1 : ''}</td><td class="c l">${li >= 0 ? left : ''}</td><td class="n">${ri >= 0 ? ri + 1 : ''}</td><td class="c r">${ri >= 0 ? right : ''}</td></tr>`;
  });
  box.innerHTML = `<div class="codebar"><b>Kod</b><span class="muted">${changed ? `${changed} ${changed === 1 ? 'rad ändrad' : 'rader ändrade'}` : 'Inga ändringar'}</span>
      <label><input type="checkbox" id="cCodeOnly"${only ? ' checked' : ''}> Bara ändringar</label>
      <button class="ghost" id="bCodeNext"${changed ? '' : ' disabled'} title="Nästa ändring (N)">Nästa ändring</button>
      <button class="ghost" id="bCodeCopy" title="Kopiera nuvarande mall">Kopiera mall</button></div>
    <table class="diff"><colgroup><col class="n"><col><col class="n"><col></colgroup>
      <thead><tr><th></th><th>Original, som öppnad</th><th></th><th>Nu, det som sparas</th></tr></thead><tbody>${html}</tbody></table>`;
  $('#cCodeOnly').onchange = renderCode;
  $('#bCodeCopy').onclick = async () => { await navigator.clipboard.writeText(state.tpl.serialize()); toast('Mallen är kopierad.'); };
  $('#bCodeNext').onclick = nextChange;
}
let codeCursor = -1;
function nextChange() {
  const rows = [...document.querySelectorAll('#codeView tr[data-chg]')];
  if (!rows.length) return;
  // Hoppa till början av nästa sammanhängande ändring.
  const starts = rows.filter((r) => !r.previousElementSibling?.dataset.chg);
  codeCursor = (codeCursor + 1) % starts.length;
  starts[codeCursor].scrollIntoView({ block: 'center' });
  rows.forEach((r) => r.classList.remove('cur'));
  for (let r = starts[codeCursor]; r?.dataset.chg; r = r.nextElementSibling) r.classList.add('cur');
}

// ------------------------------------------------------------------ startskärmen

/** Startskärmen visas utan mall, och när man klickar på logotypen. Den öppna mallen ligger kvar. */
let home = false;
function showHome(on = true) {
  home = on && !!state.tpl;
  if (home) renderLibrary();
  document.body.classList.toggle('home', home);
  renderPage();
  renderStatus();
  if (on) $('#canvasWrap').scrollTo(0, 0);
}
function renderExamples() {
  $('#examples').innerHTML = examples().map((x) => `<button data-example="${esc(x.id)}"><b>${esc(x.title)}</b><span>${esc(x.description)}</span></button>`).join('');
}
function openExample(id, force = false) {
  const x = examples().find((e) => e.id === id);
  if (!x || !tryLoad(x.text, null, `${x.id}.rtpl`, { force })) return false;
  // Biblioteket kan redan ha lagt till samma överlagring när mallen öppnades.
  for (const o of x.overlays ?? []) if (!state.docs.some((d) => d.name === o.name)) addOverlay(o.text, null, o.name, `${o.name}.rtpl`);
  activate(0);
  return true;
}

function renderPage() {
  if (codeMode) renderCode();
  const page = $('#page');
  const onHome = !state.tpl || home;
  $('#homeBack').hidden = !state.tpl || !home;
  if (state.tpl) $('#homeBackName').textContent = state.fileName || state.name || '';
  $('#codeView').hidden = !codeMode || onHome;
  if (onHome) { page.hidden = true; $('#empty').hidden = false; return; }
  $('#empty').hidden = true; page.hidden = false;
  const z = state.zoom, ps = pageSize();
  computeExplode();
  page.style.width = ps.w * z + 'px'; page.style.height = Math.max(ps.h, explode.on ? explode.bottom + 20 : 0) * z + 'px';
  page.classList.toggle('exploded', explode.on);
  const grid = (state.tpl.header ?? reportDoc()?.tpl.header)?.int('gridSize') || 14;
  page.style.backgroundSize = `${grid * z}px ${grid * z}px`;
  page.classList.toggle('grid', $('#cGrid').checked);
  page.classList.toggle('labels', $('#cLabels').checked);
  page.classList.toggle('hideInv', !$('#cInv').checked);
  page.classList.toggle('showNoName', showNoName());
  computeChanges();
  page.replaceChildren();
  // Övriga öppna mallar ritas i grått bakom: överlagringarna bakom rapporten och tvärtom.
  if ($('#cBg').checked) {
    state.docs.forEach((d, i) => {
      if (i === state.active) return;
      const frames = d.tpl.kind === 'overlay' ? [d.tpl.overlayFrame] : (d.tpl.copies[d.copy]?.frames ?? []);
      for (const fr of frames) if (fr) page.appendChild(renderItem(indexOverlay(fr), null, z, true));
    });
  }
  for (const it of state.items.filter((i) => i.kind === 'frame')) {
    const el = renderItem(it, null, z);
    if (state.focus) el.classList.add(it.id === state.focus ? 'focus' : 'dim');
    // Fönster som ligger ovanpå varandra: dölj högen av namn och visa en etikett på ramen i stället.
    const stacked = stackedWindows(it);
    if (stacked.length && !preview()) {
      const pulled = explode.on && explode.inner?.has(stacked[0].id);
      for (const w of stacked) el.querySelector(`:scope > [data-id="${CSS.escape(w.id)}"]`)?.classList.add(pulled ? 'exp' : 'stacked');
      if (!pulled) {
        const b = document.createElement('div');
        b.className = 'stackbadge';
        b.textContent = `${stacked.length} skrollfönster ovanpå varandra · Visa → Dra isär`;
        el.appendChild(b);
      }
    }
    page.appendChild(el);
  }
  page.classList.toggle('preview', preview());
  // En mall som skrivs ut svartvitt (PrinterColor 1) förhandsvisas i gråskala, som på papperet.
  page.classList.toggle('bw', preview() && (state.tpl.header ?? reportDoc()?.tpl.header)?.int('printerColor') === 1);
  if (preview()) renderFlow(page, z);
  if (!preview()) markWarnings();
  requestAnimationFrame(() => drawRulers());
}

/**
 * Förhandsvisning av skrollfönster. I designvyn ligger en rams skrollfönster ofta ovanpå varandra; vid utskrift
 * skrivs de efter varandra för varje rad. Här flödar de i mallens ordning, rad för rad, från det översta
 * skrollfönstrets plats tills ramen är full.
 * Fönster för sidbrytning (namn med "pagebreak") och delsummor (skrolltyp 101/102) hoppas över.
 */
/**
 * Ungefär hur många rader skrollfönstren i ramen får plats med på en sida: från det översta skrollfönstret till
 * ramens underkant, med en rad = alla ramens skrollfönster efter varandra. null när ramen saknar skrollfönster.
 */
function rowsPerPage(fr) {
  const fg = realGeom(fr);
  const outside = (g) => g.x >= fg.x + fg.w || g.x + g.w <= fg.x || g.y >= fg.y + fg.h || g.y + g.h <= fg.y;
  const flow = fr.children.filter((w) => [1, 2].includes(w.view.int('scrollType')) && !w.view.bool('invisible')
    && !/pagebreak/i.test(w.view.get('name')) && !outside(realGeom(w)));
  if (!flow.length) return null;
  const top = Math.max(fg.y, Math.min(...flow.map((w) => realGeom(w).y)));
  const per = flow.reduce((n, w) => n + realGeom(w).h + w.view.int('spaceBeforeAllButFirst'), 0);
  return per > 0 ? Math.max(0, Math.floor((fg.y + fg.h - top) / per)) : null;
}
function renderFlow(page, z) {
  const rows = Math.max(1, +$('#previewRows').value || 1);
  for (const fr of state.items.filter((i) => i.kind === 'frame')) {
    // Sidbrytningshuvud och -fot (skrolltyp 101/102, namn med "pagebreak") skrivs bara när sidan bryts: dölj dem.
    for (const w of fr.children) {
      const st = w.view.int('scrollType');
      if (![0, 1, 2].includes(st) || /pagebreak/i.test(w.view.get('name'))) {
        const el = page.querySelector(`[data-id="${CSS.escape(w.id)}"]`);
        if (el) el.style.visibility = 'hidden';
      }
    }
    const fg = realGeom(fr);
    // Fönster som ligger helt utanför ramen är parkerade i designern och skrivs inte.
    const outside = (g) => g.x >= fg.x + fg.w || g.x + g.w <= fg.x || g.y >= fg.y + fg.h || g.y + g.h <= fg.y;
    const flow = fr.children.filter((w) => [1, 2].includes(w.view.int('scrollType')) && !w.view.bool('invisible')
      && !/pagebreak/i.test(w.view.get('name')) && !outside(realGeom(w)));
    for (const w of fr.children.filter((w) => [1, 2].includes(w.view.int('scrollType')) && outside(realGeom(w)))) {
      const el = page.querySelector(`[data-id="${CSS.escape(w.id)}"]`);
      if (el) el.style.visibility = 'hidden';
    }
    if (!flow.length) continue;
    for (const w of flow) {
      const el = page.querySelector(`[data-id="${CSS.escape(w.id)}"]`);
      if (el) el.style.visibility = 'hidden';
    }
    // Raderna börjar där det översta skrollfönstret ligger, så att en fast rubrik ovanför i samma ram inte skrivs över.
    let y = Math.max(fg.y, Math.min(...flow.map((w) => realGeom(w).y)));
    let first = true;
    outer: for (let k = 0; k < rows; k++) {
      for (const w of flow) {
        const g = realGeom(w);
        y += first ? w.view.int('spaceBeforeFirst') : w.view.int('spaceBeforeAllButFirst');
        if (y + g.h > fg.y + fg.h + 0.5) break outer;
        const el = renderItem(w, null, z, true, k);
        el.classList.replace('overlay', 'ghost');
        el.style.transform = `translateY(${(y - g.y) * z}px)`;
        page.appendChild(el);
        y += g.h; first = false;
      }
    }
  }
}

function indexOverlay(fr) {
  const f = { kind: 'frame', view: fr, children: [] };
  f.children = fr.windows.map((w) => {
    const win = { kind: 'window', view: w, parent: f, children: [] };
    win.children = w.fields.map((fl) => ({ kind: 'field', view: fl, parent: win, children: [] }));
    return win;
  });
  return f;
}

/** Utfällda ramar och fönster i strukturen. Allt är hopfällt från början. */
const treeOpen = new Set();
let revealed = '';
const ancestors = (it) => { const a = []; for (let p = it.parent; p; p = p.parent) a.unshift(p); return a; };
/** Fäll ut vägen till det markerade, en gång per ny markering, så att man sedan kan fälla ihop själv. */
function revealSelection() {
  const ids = [state.sel, ...state.extra].filter(Boolean);
  const key = ids.join('|');
  if (key === revealed) return;
  revealed = key;
  for (const id of ids) {
    const it = state.byId.get(id);
    if (!it) continue;
    for (const a of ancestors(it)) treeOpen.add(a.id);
  }
}
function renderTree() {
  const q = $('#search').value.trim().toLowerCase();
  const tree = $('#tree');
  if (!state.tpl) { tree.replaceChildren(); return; }
  const rows = [];
  const fr = focusFrame();
  $('#crumb').hidden = !fr;
  if (fr) {
    $('#crumbName').textContent = fr.view.get('name') || '(utan namn)';
    $('#crumbInfo').textContent = `${fr.children.length} fönster`;
  }
  computeChanges();
  const showInv = $('#cTreeInv').checked;
  revealSelection();
  if (fr) treeOpen.add(fr.id);
  const hiddenInv = (it) => isHidden(it) || (it.kind === 'field' && it.parent.view.bool('invisible'));
  let nInv = 0;
  for (const it of state.items) {
    if (!inFocus(it)) continue;
    if (hiddenInv(it)) { nInv++; if (!showInv) continue; }
    const v = it.view;
    let label, tag = '';
    if (it.kind === 'frame') label = v.get('name');
    else if (it.kind === 'window') { label = v.get('name'); tag = v.get('prompt'); }
    else if (v.isFixedText) { label = '“' + v.get('prompt') + '”'; }
    else { label = v.get('name') || '(namnlöst)'; tag = v.get('table'); }
    const hay = `${label} ${tag} ${it.kind === 'field' ? v.get('prompt') : ''}`.toLowerCase();
    if (q && !hay.includes(q)) continue;
    // Hopfällt: fönster syns när ramen är utfälld, fält när fönstret är det. Vid sökning visas alla träffar.
    if (!q && it.kind !== 'frame' && !ancestors(it).every((a) => treeOpen.has(a.id))) continue;
    const inv = isHidden(it);
    const kids = it.kind !== 'field' && it.children.length;
    const tw = kids ? `<span class="tw${treeOpen.has(it.id) ? ' open' : ''}" data-tw="${esc(it.id)}" title="${treeOpen.has(it.id) ? 'Fäll ihop' : 'Fäll ut'} (${it.children.length} ${it.kind === 'frame' ? 'fönster' : 'fält'})">${icon('chev')}</span>` : '<span class="tw"></span>';
    const ch = $('#cChanges').checked ? changeOf(it) : '';
    const fieldsIn = it.kind === 'frame' ? it.children.reduce((a, c) => a + c.children.length, 0) : 0;
    const cnt = it.kind === 'frame' ? `${it.children.length} fönster · ${fieldsIn} fält` : it.kind === 'window' ? `${it.children.length} fält` : '';
    rows.push(`<div data-id="${esc(it.id)}" role="treeitem" aria-selected="${isSelected(it.id)}" class="k-${it.kind}${isSelected(it.id) ? ' sel' : ''}${inv ? ' inv' : ''}${ch ? ' chg ' + ch : ''}"${ch ? ` title="${ch === 'new' ? 'Nytt objekt' : 'Ändrat mot originalet'}"` : ''}>${tw}<span class="ic" title="${esc(kindTitle(it))}">${itemIcon(it)}</span><span class="nm">${esc(label)}</span> <span class="tag">${esc(tag)}</span>${cnt ? `<span class="cnt" title="${cnt}">${it.children.length}${it.kind === 'frame' ? ` · ${fieldsIn}` : ''}</span>` : ''}</div>`);
  }
  tree.innerHTML = rows.join('');
  markWarnings();
  $('#bTreeFold').hidden = !treeOpen.size;
  $('#treeInvCount').textContent = nInv ? `(${nInv})` : '';
}

function renderInfo() {
  const { tpl } = state;
  if (!tpl) { $('#info').textContent = ''; $('#info').title = ''; return; }
  const ps = pageSize();
  const nF = state.items.filter((i) => i.kind === 'field').length;
  const nW = state.items.filter((i) => i.kind === 'window').length;
  const lines = [
    `${tpl.kind === 'report' ? 'Rapportmall' : 'Överlagrad mall (pgm = mall)'}, version ${tpl.version}`,
    `Sida ${lenTxt(ps.w)}×${lenTxt(ps.h)} ${unitName()}`,
    `${state.items.filter((i) => i.kind === 'frame').length} ramar, ${nW} fönster, ${nF} fält`,
  ];
  if (tpl.kind === 'report') {
    lines.push('Skrivare: ' + (tpl.header.get('printerName') || '(standard)'));
    const open = new Set(state.docs.filter((d) => d.tpl.kind === 'overlay').map((d) => d.name));
    lines.push('Överlagringar: ' + (tpl.overlays.map((n) => n + (open.has(n) ? ' ✓' : '')).join(', ') || 'inga'));
  } else {
    lines.push('Namn: ' + (state.name || '(okänt, ange i SQL…)'));
    const r = reportDoc();
    if (r && state.name && !r.tpl.overlays.includes(state.name)) lines.push(`Rapportmallen pekar inte på “${state.name}”`);
  }
  // En rad i statusfältet; hela texten i verktygstipset.
  $('#info').textContent = lines.join(' · ');
  $('#info').title = lines.join('\n');

  const sc = $('#selCopy');
  if (tpl.kind === 'report') {
    sc.hidden = false;
    sc.innerHTML = tpl.copies.map((c, i) => `<option value="${i}"${i === state.copy ? ' selected' : ''}>${esc(c.get('name'))}</option>`).join('');
  } else sc.hidden = true;
}

/** Flytta objektet (med innehåll) så att det ryms i rutan b. Är det större än b hamnar det i b:s övre vänstra hörn. */
function fitInside(it, b) {
  const g = realGeom(it);
  const nx = Math.max(b.x, Math.min(g.x, b.x + b.w - g.w)), ny = Math.max(b.y, Math.min(g.y, b.y + b.h - g.h));
  moveBy(it, Math.round(nx - g.x), Math.round(ny - g.y));
}
/** Korta av ram och fönster (inte fält) så att de slutar vid rutan b:s högra och nedre kant. */
function shrinkInto(it, b) {
  for (const x of subtree(it)) {
    if (x.kind === 'field') continue;
    const g = realGeom(x);
    setSize(x, Math.min(g.w, b.x + b.w - g.x), Math.min(g.h, b.y + b.h - g.y));
  }
}
/** Förstora föräldern åt höger och nedåt så att barnet ryms. */
function growToFit(parent, it) {
  const p = realGeom(parent), g = realGeom(it);
  setSize(parent, Math.max(p.w, g.x + g.w - p.x), Math.max(p.h, g.y + g.h - p.y));
}
/** Åtgärdsförslag per varning. */
function warnFixes(kind, it) {
  const name = it.view.get('name') || it.view.get('prompt');
  const page = () => ({ x: 0, y: 0, ...pageSize() });
  if (kind === 'page') {
    const g = realGeom(it), ps = page(), big = g.w > ps.w || g.h > ps.h;
    return [
    big ? { label: 'Krymp till sidan', title: 'Ramen och fönstren kortas av vid sidkanten; fälten flyttas inte',
      run: () => change(() => { fitInside(it, { ...ps, w: Math.max(ps.w, g.w), h: Math.max(ps.h, g.h) }); shrinkInto(it, ps); }) }
      : { label: 'Flytta in på sidan', run: () => change(() => fitInside(it, page())) },
    ...(it.kind !== 'frame' ? [{ label: 'Gör osynlig', title: 'Jeeves skriver inte ut osynliga objekt', run: () => change(() => it.view.set('invisible', true)) }] : []),
  ];
  }
  if (kind === 'parent') {
    const g = realGeom(it), p = realGeom(it.parent);
    const grow = g.x >= p.x && g.y >= p.y;
    return [
      { label: 'Flytta in', run: () => change(() => fitInside(it, realGeom(it.parent))) },
      ...(grow ? [{ label: it.parent.kind === 'frame' ? 'Förstora ramen' : 'Förstora fönstret', run: () => change(() => growToFit(it.parent, it)) }] : []),
    ];
  }
  if (kind === 'wide') return [{ label: 'Gör fältet lika brett som texten', run: () => change(() => it.view.set('length', Math.ceil(textWidth(it.view.get('prompt'), fontCss(it.view.font))))) }];
  if (kind === 'dup') return [{ label: 'Ta bort dubbletten', title: `Ta bort ${name}; Jeeves använder bara den första`, run: () => {
    if (it.kind !== 'field' && !confirm(`Ta bort ${it.kind === 'frame' ? 'ramen' : 'fönstret'} ${name} med allt innehåll?`)) return;
    state.sel = null; state.extra = [];
    change(() => removeNode(it.node), { structural: true });
  } }];
  return [];
}
let warnList = [];
/** Alla varningar och upplysningar från senaste renderWarnings, för rtplEditor.warnings({...}). */
let warnAll = [];
/** Varningskoder som rtplEditor.mute() gjort till upplysningar. Gäller bara sidan, sparas inte. */
const mutedCodes = new Set();
/** Datafältens längd i originalet (tabell.term → tecken), för varningen om kortade fält. */
let origLen = { text: null, map: new Map() };
function originalLengths() {
  if (origLen.text === state.original) return origLen.map;
  const map = new Map();
  try {
    const t = parseTemplate(state.original);
    const walk = (fr) => fr.windows.forEach((w) => w.fields.forEach((f) => {
      if (f.isFixedText || f.isBitmap) return;
      const k = `${f.get('table')}.${f.get('name')}`.toLowerCase();
      if (!map.has(k) || f.int('length') > map.get(k)) map.set(k, f.int('length'));
    }));
    if (t.kind === 'overlay') walk(t.overlayFrame); else t.copies.forEach((c) => c.frames.forEach(walk));
  } catch { /* originalet går inte att läsa: ingen jämförelse */ }
  origLen = { text: state.original, map };
  return map;
}
/** Varningar per objekt-id, från senaste genomgången. Visas som markering på sidan och i trädet. */
let warnById = new Map();
function markWarnings() {
  for (const el of document.querySelectorAll('#page .it.warn, #tree .warn')) { el.classList.remove('warn'); if (el.dataset.wt) { el.title = el.title.replace(el.dataset.wt, ''); delete el.dataset.wt; } }
  for (const [id, msgs] of warnById) {
    for (const el of document.querySelectorAll(`#page [data-id="${CSS.escape(id)}"], #tree [data-id="${CSS.escape(id)}"]`)) {
      el.classList.add('warn');
      const wt = `⚠ ${msgs.join('\n⚠ ')}\n`;
      el.dataset.wt = wt; el.title = wt + (el.title || '');
    }
  }
}
/** Högst antal överlagrade mallar per utskrift (JvsSvr.dll). */
const MAX_OVERLAYS = 100;
function renderWarnings() {
  const { tpl } = state;
  if (!tpl) { $('#warnings').textContent = '–'; return; }
  const w = [...tpl.warnings];
  // JvsSvr.dll (ZReportTemplate.StartProcess) avbryter utskriften om mallen har fler än 100 överlagringar.
  if (tpl.kind === 'report' && tpl.overlays.length > MAX_OVERLAYS) w.push({ text: `Mallen har ${tpl.overlays.length} överlagringar. Jeeves klarar högst ${MAX_OVERLAYS} och avbryter utskriften.` });
  const ps = pageSize();
  // jvs01.dll slår upp ramar på exakt namn inom kopian och tar den första (FTMMESSAGE 7/8).
  const frameNames = new Set();
  for (const fr of state.items.filter((i) => i.kind === 'frame')) {
    const n = fr.view.get('name');
    if (frameNames.has(n)) w.push({ text: `Ramen ${n} finns två gånger i kopian. Jeeves använder bara den första.`, msg: 'finns två gånger, Jeeves använder bara den första', it: fr, kind: 'dup' });
    frameNames.add(n);
  }
  for (const fr of state.items.filter((i) => i.kind === 'frame')) {
    const seen = new Set();
    for (const win of fr.children) {
      const n = win.view.get('name');
      if (seen.has(n)) w.push({ text: `Fönstret ${n} finns två gånger i ${fr.view.get('name')}. Jeeves kastar det andra.`, msg: 'finns två gånger, Jeeves använder bara det första', it: win, kind: 'dup' });
      seen.add(n);
      const fs = new Set();
      for (const f of win.children) {
        const key = f.view.get('table') + '.' + f.view.get('name');
        if (f.view.get('name') && fs.has(key)) w.push({ text: `Fältet ${key} finns två gånger i ${n}. Jeeves kastar det andra.`, msg: 'finns två gånger, Jeeves använder bara det första', it: f, kind: 'dup' });
        fs.add(key);
      }
    }
  }
  for (const it of state.items) {
    if (isHidden(it)) continue; // Jeeves parkerar ofta osynliga objekt utanför sidan
    const g = realGeom(it);
    if (g.x < 0 || g.y < 0 || g.x + g.w > ps.w + 1 || g.y + g.h > ps.h + 1) {
      const side = [g.x < 0 && 'vänster', g.y < 0 && 'över', g.x + g.w > ps.w + 1 && 'höger', g.y + g.h > ps.h + 1 && 'nedanför'].filter(Boolean).join(' och ');
      w.push({ text: `${it.kind === 'field' ? 'Fältet' : it.kind === 'window' ? 'Fönstret' : 'Ramen'} ${it.view.get('name') || it.view.get('prompt')} går utanför sidan (${side})`, msg: `utanför sidan, ${side}`, it, kind: 'page' });
    }
  }
  // Inom varje fönster: fast text som är bredare än sitt fält, och fält som överlappar varandra. Fält i olika
  // fönster jämförs inte, eftersom skrollfönster i mallen ofta ligger på samma plats och skrivs efter varandra.
  // En tom ruta (fast text utan text men med ram) och en skugga (samma text förskjuten högst 3 pt) ger bara en upplysning.
  const fieldName = (f) => f.view.isFixedText ? (f.view.get('prompt').trim() ? `“${f.view.get('prompt')}”` : `tom ruta ${f.id}`) : `${f.view.get('table')}.${f.view.get('name')}`;
  const isBox = (f) => f.view.isFixedText && !f.view.get('prompt').trim() && f.view.int('frameType') > 0;
  // Platta eller linje: fast text i ett symboltypsnitt (t.ex. Webdings "g", en fylld ruta) eller bara understreck.
  // Text ovanpå en sådan är nästan alltid avsiktlig.
  const isFill = (f) => f.view.isFixedText && f.view.get('prompt').trim() !== '' && (/^(webdings|wingdings[ 23]*|marlett|symbol)$/i.test(fontCss(f.view.font).face.trim()) || /^_+$/.test(f.view.get('prompt').trim()));
  for (const win of state.items.filter((i) => i.kind === 'window' && !isHidden(i))) {
    const fs = win.children.filter((f) => !isHidden(f) && !f.view.isBitmap && !isDataBmp(f.view));
    const geo = new Map(fs.map((f) => [f, realGeom(f)]));
    for (const f of fs) {
      if (!f.view.isFixedText || !f.view.get('prompt').trim()) continue;
      const tw = textWidth(f.view.get('prompt'), fontCss(f.view.font)), fw = f.view.int('length');
      if (tw > fw + 1) w.push({ text: `Texten ${fieldName(f)} är ca ${Math.round(tw)} pt bred men fältet bara ${fw} pt`, msg: `bredare än fältet, ca ${Math.round(tw)} mot ${fw} pt`, it: f, kind: 'wide' });
    }
    for (let a = 0; a < fs.length; a++) for (let b = a + 1; b < fs.length; b++) {
      const fa = fs[a], fb = fs[b], ga = geo.get(fa), gb = geo.get(fb);
      const ix = Math.min(ga.x + ga.w, gb.x + gb.w) - Math.max(ga.x, gb.x), iy = Math.min(ga.y + ga.h, gb.y + gb.h) - Math.max(ga.y, gb.y);
      if (ix <= 1 || iy <= 1) continue;
      const shadow = fa.view.isFixedText && fb.view.isFixedText && fa.view.get('prompt') === fb.view.get('prompt') && Math.abs(ga.x - gb.x) <= 3 && Math.abs(ga.y - gb.y) <= 3;
      if (isBox(fa) || isBox(fb) || shadow || isFill(fa) || isFill(fb)) {
        const fill = !shadow && !isBox(fa) && !isBox(fb);
        const why = shadow ? 'ser ut som en skugga' : fill ? 'ligger på en platta eller linje' : 'ligger i en ruta';
        w.push({ text: `Upplysning: ${fieldName(fb)} överlappar ${fieldName(fa)} och ${why}, troligen avsiktligt`, msg: `överlappar ${fieldName(fa)}, ${why}`, it: fb, other: fa, kind: shadow ? 'shadow' : fill ? 'fill' : 'box', info: true });
      } else w.push({ text: `Fältet ${fieldName(fb)} överlappar ${fieldName(fa)} i fönstret ${win.view.get('name')}`, msg: `överlappar ${fieldName(fa)}`, it: fb, other: fa, kind: 'overlap' });
    }
  }
  const fr = focusFrame();
  if (fr) {
    const inside = (a, b) => a.x >= b.x - 0.5 && a.y >= b.y - 0.5 && a.x + a.w <= b.x + b.w + 0.5 && a.y + a.h <= b.y + b.h + 0.5;
    for (const it of subtree(fr).slice(1)) {
      if (isHidden(it)) continue;
      if (!inside(realGeom(it), realGeom(it.parent))) w.unshift({ text: `${it.kind === 'field' ? 'Fältet' : 'Fönstret'} ${itemLabel(it)} sticker ut ur ${it.parent.kind === 'frame' ? 'ramen' : 'fönstret ' + it.parent.view.get('name')}`, msg: `sticker ut ur ${it.parent.kind === 'frame' ? 'ramen' : 'fönstret'}`, it, kind: 'parent' });
    }
  }
  // Datafält som blivit kortare än i originalet kan kapa värden vid utskrift.
  const orig = originalLengths();
  for (const it of state.items) {
    if (it.kind !== 'field' || it.view.isFixedText || it.view.isBitmap || isPlaceholder(it)) continue;
    const was = orig.get(`${it.view.get('table')}.${it.view.get('name')}`.toLowerCase()), now = it.view.int('length');
    if (was && now < was) w.push({ text: `Fältet ${it.view.get('table')}.${it.view.get('name')} är ${now} tecken men var ${was} i originalet. Längre värden kapas vid utskrift`, msg: `kortare än i originalet, ${now} mot ${was} tecken`, it, kind: 'shortened' });
  }
  // Färg i en mall som skrivs ut svartvitt (PrinterColor 1) blir grå eller svart.
  if (tpl.header?.int('printerColor') === 1) {
    const col = state.items.filter((i) => i.kind === 'field' && !isHidden(i) && fontCss(i.view.font).color.toLowerCase() !== '#000000');
    if (col.length) w.push({ text: `Upplysning: mallen skrivs ut i svartvitt (printerColor 1), så ${col.length === 1 ? 'färgen på 1 fält' : `färgen på ${col.length} fält`} blir grå eller svart`, msg: 'färgad text i svartvit mall', it: col[0], kind: 'color', info: true });
  }
  // Upplysningar räknas inte och markerar inget på sidan, och de listas efter varningarna. Tystade koder
  // (rtplEditor.mute) blir upplysningar.
  for (const x of w) if (x.kind && mutedCodes.has(x.kind)) x.info = true;
  const warns = w.filter((x) => !x.info), infos = w.filter((x) => x.info);
  warnById = new Map();
  for (const x of warns) if (x.it) warnById.set(x.it.id, [...(warnById.get(x.it.id) ?? []), x.text]);
  markWarnings();
  $('#warnCount').textContent = warns.length ? String(warns.length) : '';
  w.splice(0, w.length, ...warns, ...infos);
  warnAll = w;
  warnList = w.slice(0, 50);
  $('#warnings').innerHTML = w.length ? warnList.map((x, i) => {
    if (typeof x === 'string' || !x.it) return `<div>• ${esc(x.text ?? x)}</div>`;
    const g = realGeom(x.it), path = [];
    for (let p = x.it; p; p = p.parent) path.unshift(p.view.get('name') || p.view.get('prompt') || '–');
    const where = `${path.join(' › ')}\nx ${Math.round(g.x)}, y ${Math.round(g.y)}, ${Math.round(g.w)} × ${Math.round(g.h)} pt\nKlicka för att visa`;
    x.fixes = warnFixes(x.kind, x.it);
    const btns = x.fixes.map((f, k) => `<button class="ghost" data-fix="${i}:${k}"${f.title ? ` title="${esc(f.title)}"` : ''}>${esc(f.label)}</button>`).join('');
    const v = x.it.view, fixed = x.it.kind === 'field' && v.isFixedText;
    const nm = fixed ? `“${v.get('prompt')}”` : (x.it.kind === 'field' && v.get('table') ? `${v.get('table')}.${v.get('name')}` : v.get('name') || v.get('prompt'));
    const kindName = x.it.kind === 'field' ? (fixed ? 'Text' : 'Fält') : x.it.kind === 'window' ? 'Fönster' : 'Ram';
    return `<div class="go${x.info ? ' info' : ''}" data-warn="${esc(x.it.id)}" title="${esc(x.text + '\n' + where)}"><span class="wk">${kindName}</span> <b class="wn">${esc(nm)}</b><span class="wm">${esc(x.msg)}</span><small>${esc(path.slice(0, -1).join(' › '))}</small>${btns ? `<span class="fix">${btns}</span>` : ''}</div>`;
  }).join('') : '<span class="muted">Inga</span>';
}

// ------------------------------------------------------------------ projekt i webbläsaren (localStorage)

const AUTO_KEY = 'rtpl-editor-senaste';
const PROJ_PREFIX = 'rtpl-editor-projekt:';
state.project = '';   // namnet på det sparade projektet som är öppet, annars tomt

/** Arbetsytan som JSON: varje mall med originaltext (som i databasen) och nuvarande text. */
function workspace() {
  stash();
  return {
    saved: new Date().toISOString(), project: state.project, active: state.active,
    docs: state.docs.map((d) => ({ name: d.name, fileName: d.fileName, sql: d.sql, copy: d.copy, original: d.original, current: d.tpl.serialize() })),
  };
}
/** Finns ändringar som varken ligger i databasen eller i det öppna projektet? */
function unsavedWork() {
  if (!anyDirty()) return false;
  if (!state.project) return true;
  const p = readJson(PROJ_PREFIX + state.project);
  const now = workspace().docs.map((d) => d.current).join('\u0000');
  return !p || p.docs.map((d) => d.current).join('\u0000') !== now;
}
function restoreWorkspace(w, force = false) {
  if (!force && unsavedWork() && !confirm('Det finns ändringar som inte är sparade i databasen eller i ett projekt. Öppna ändå?')) return false;
  try {
    state.docs = w.docs.map((o) => ({ ...newDoc(o.original, parseTemplate(o.current), { name: o.name, fileName: o.fileName }), sql: o.sql ?? null, copy: o.copy ?? 0 }));
  } catch (e) { toast('Kunde inte läsa projektet: ' + e.message); return false; }
  state.project = w.project || '';
  state.active = -1;
  activate(Math.min(w.active ?? 0, state.docs.length - 1));
  return true;
}
function writeStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { toast('Webbläsarens lagring är full. Ta bort gamla projekt.'); return false; }
}
let autoTimer = 0;
function scheduleAutosave() {
  clearTimeout(autoTimer);
  autoTimer = setTimeout(() => { if (state.docs.length) { writeStorage(AUTO_KEY, workspace()); libSync(); } }, 400);
}

// ------------------------------------------------------------------ bibliotek med överlagrade mallar

/**
 * Överlagrade mallar (sidhuvud, sidfot, logga) sparas i webbläsaren under sitt namn. När en rapportmall öppnas
 * läggs de överlagringar den pekar på till automatiskt, så att sidan ser ut som utskriften.
 */
const LIB_KEY = 'rtpl-editor:bibliotek';
const library = () => readJson(LIB_KEY) ?? {};
function libSave(name, text, quiet = false) {
  if (!name) return;
  const lib = library();
  const fresh = !lib[name];
  if (lib[name]?.text === text) return;
  // original är texten när posten skapades (eller första gången den ändrades), så att libraryRestore kan gå tillbaka.
  lib[name] = { text, saved: new Date().toISOString(), original: lib[name]?.original ?? lib[name]?.text ?? text };
  if (writeStorage(LIB_KEY, lib)) { renderLibrary(); if (fresh && !quiet) toast(`${name} är sparad i biblioteket och visas i alla rapportmallar som pekar på den.`); }
}
/** Ändringar i en överlagring som finns i biblioteket följer med dit. */
function libSync() {
  const lib = library();
  for (const d of state.docs) {
    if (d.tpl.kind !== 'overlay' || !d.name) continue;
    const k = Object.keys(lib).find((n) => n.toLowerCase() === d.name.toLowerCase());
    if (k) libSave(k, d.tpl.serialize(), true);
  }
}
/** Lägg till de överlagringar rapportmallen pekar på och som finns i biblioteket. */
function libAttach() {
  const r = reportDoc();
  if (!r) return [];
  // Namnen jämförs utan skiftläge, som i databasen.
  const lib = library(), key = (n) => (n || '').toLowerCase();
  const byKey = new Map(Object.keys(lib).map((n) => [key(n), n]));
  const open = new Set(state.docs.map((d, i) => key(i === state.active ? state.name : d.name)));
  const added = [];
  for (const n of r.tpl.overlays) {
    const k = byKey.get(key(n));
    if (open.has(key(n)) || !k) continue;
    try { state.docs.push(newDoc(lib[k].text, parseTemplate(lib[k].text), { name: n, fileName: n + '.rtpl' })); added.push(n); } catch { /* trasig post */ }
  }
  return added;
}
function renderLibrary() {
  const lib = library(), names = Object.keys(lib).sort((a, b) => a.localeCompare(b, 'sv'));
  const r = state.tpl ? reportDoc() : null;
  const rows = names.map((n) => `<div class="hrow"><div class="hmain"><b>${esc(n)}</b><span class="muted">sparad ${esc(when(lib[n].saved))}${r?.tpl.overlays.some((o) => o.toLowerCase() === n.toLowerCase()) ? ' · används i mallen' : ''}</span></div>
    <div class="hacts">${r ? `<button data-lib-add="${esc(n)}">Visa bakom</button>` : ''}<button data-lib-open="${esc(n)}">Öppna</button><button class="ghost" data-lib-del="${esc(n)}" title="Ta bort ur biblioteket" aria-label="Ta bort ${esc(n)} ur biblioteket">Ta bort</button></div></div>`).join('');
  $('#library').innerHTML = `<div class="hhead"><h3 class="hh">Bibliotek</h3><span class="hacts"><button class="ghost" data-lib-export="1"${names.length ? '' : ' disabled'}>Exportera…</button><button class="ghost" data-lib-import="1">Importera…</button></span></div>
    <p class="muted hsub">Överlagrade mallar, t.ex. sidhuvud och sidfot. De sparas när du lägger till en överlagring med namn och visas automatiskt bakom rapportmallar som pekar på dem. Bara i den här webbläsaren.</p>
    ${rows ? `<div class="hlist">${rows}</div>` : '<p class="muted">Biblioteket är tomt.</p>'}<input type="file" id="libFile" accept=".json,.rtpl" multiple hidden>`;
}
function onLibraryClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  const lib = library();
  if (b.dataset.libDel) {
    if (!confirm(`Ta bort ${b.dataset.libDel} ur biblioteket?`)) return;
    delete lib[b.dataset.libDel]; writeStorage(LIB_KEY, lib); renderLibrary();
  } else if (b.dataset.libAdd) {
    if (addOverlay(lib[b.dataset.libAdd].text, null, b.dataset.libAdd, b.dataset.libAdd + '.rtpl')) showHome(false);
  } else if (b.dataset.libOpen) {
    tryLoad(lib[b.dataset.libOpen].text, null, b.dataset.libOpen + '.rtpl');
  } else if (b.dataset.libExport) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ rtplEditorLibrary: 1, items: lib }, null, 1)], { type: 'application/json' }));
    a.download = 'rtpl-bibliotek.json'; a.click(); URL.revokeObjectURL(a.href);
  } else if (b.dataset.libImport) $('#libFile').click();
}
async function onLibraryFiles(files) {
  let n = 0;
  for (const f of files) {
    const text = clean(await f.text());
    try {
      if (/\.json$/i.test(f.name)) {
        const items = JSON.parse(text).items ?? {};
        for (const [name, v] of Object.entries(items)) if (parseTemplate(v.text).kind === 'overlay') { libSave(name, v.text, true); n++; }
      } else if (parseTemplate(text).kind === 'overlay') { libSave(f.name.replace(/\.rtpl$/i, ''), text, true); n++; }
    } catch (e) { toast(`${f.name}: ${e.message}`); }
  }
  if (n) toast(`${n} överlagring${n === 1 ? '' : 'ar'} i biblioteket.`);
}
function readJson(key) { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } }
function listProjects() {
  return Object.keys(localStorage).filter((k) => k.startsWith(PROJ_PREFIX))
    .map((k) => ({ name: k.slice(PROJ_PREFIX.length), ...(readJson(k) ?? {}) }))
    .filter((p) => Array.isArray(p.docs))
    .sort((a, b) => (b.saved || '').localeCompare(a.saved || ''));
}
function describe(w) {
  const docs = w.docs ?? [];
  const first = docs[0] ?? {};
  const label = first.sql?.name || first.name || (first.fileName || '').replace(/\.rtpl$/i, '');
  const n = docs.length - 1;
  const changed = docs.filter((d) => d.current !== d.original).length;
  return [label, `${docs.length} mall${docs.length === 1 ? '' : 'ar'}${n > 0 ? ` (${n} överlagring${n === 1 ? '' : 'ar'})` : ''}`, changed ? `${changed} ändrad${changed === 1 ? '' : 'e'}` : ''].filter(Boolean).join(' · ');
}
const when = (iso) => iso ? new Date(iso).toLocaleString('sv-SE', { dateStyle: 'short', timeStyle: 'short' }) : '';

function saveProject(name, quiet = false) {
  name = name.trim();
  if (!name) { if (!quiet) toast('Ange ett namn'); return false; }
  state.project = name;
  const w = workspace();
  if (!writeStorage(PROJ_PREFIX + name, w)) return false;
  writeStorage(AUTO_KEY, w);
  renderStatus();
  if (!quiet) toast(`Projektet ${name} är sparat`);
  return true;
}
function renderProjects() {
  const ps = listProjects();
  const auto = readJson(AUTO_KEY);
  const rows = ps.map((p) => `<div class="hrow"><div class="hmain"><b>${esc(p.name)}</b><span class="muted">${esc(describe(p))} · ${esc(when(p.saved))}</span></div>
    <div class="hacts"><button data-open="${esc(p.name)}">Öppna</button><button class="ghost" data-del="${esc(p.name)}" title="Ta bort projektet från webbläsaren" aria-label="Ta bort ${esc(p.name)}">Ta bort</button></div></div>`).join('');
  const resume = auto && !state.docs.length ? `<button class="resume" data-open-auto="1"><span class="hmain"><b>Fortsätt där du var</b><span class="muted">${esc(describe(auto))} · ${esc(when(auto.saved))}</span></span><span class="go">Fortsätt →</span></button>` : '';
  const list = rows ? `<div class="hlist">${rows}</div>` : '<p class="muted">Inga sparade projekt.</p>';
  $('#projList').innerHTML = resume + list;
  $('#resume').innerHTML = resume;
  $('#recent').innerHTML = rows ? `<h3 class="hh">Sparade projekt</h3><div class="hlist">${rows}</div>` : '';
  renderLibrary();
}
function onProjectClick(e) {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.openAuto) { if (restoreWorkspace(readJson(AUTO_KEY))) closeModals(); }
  else if (b.dataset.open) { const w = readJson(PROJ_PREFIX + b.dataset.open); if (w && restoreWorkspace({ ...w, project: b.dataset.open })) { closeModals(); toast(`Projektet ${b.dataset.open} är öppnat`); } }
  else if (b.dataset.del) {
    if (!confirm(`Ta bort projektet ${b.dataset.del} från webbläsaren? Det går inte att ångra.`)) return;
    localStorage.removeItem(PROJ_PREFIX + b.dataset.del);
    if (state.project === b.dataset.del) state.project = '';
    renderProjects(); renderStatus();
  }
}

function renderStatus() {
  scheduleAutosave();
  $('#projName').textContent = state.project ? 'Projekt: ' + state.project : '';
  const s = $('#status');
  $('#docTabs').innerHTML = state.docs.map((d, i) => {
    const v = i === state.active ? state : d;
    const report = v.tpl.kind === 'report';
    const name = (report ? (v.sql?.name || v.name || v.fileName.replace(/\.rtpl$/i, '')) : v.name) || '(namnlös)';
    return `<button data-doc="${i}" class="${i === state.active ? 'on' : ''}" title="${report ? 'Rapportmall' : 'Överlagrad mall (pgm = mall)'}">${isDirty(i) ? '● ' : ''}<span class="kind">${report ? 'Rapport' : 'Överlagring'}</span>${esc(name)}</button>`;
  }).join('');
  $('#ctool').hidden = !state.tpl || home;
  const n = topSelection().length;
  document.querySelectorAll('#ctool [data-align]').forEach((b) => { b.disabled = n < (b.dataset.align.startsWith('dist') ? 3 : 2); });
  const sel = selection();
  $('#sbSel').textContent = sel.length > 1 ? `${sel.length} markerade` : sel.length ? `${{ frame: 'Ram', window: 'Fönster', field: 'Fält' }[sel[0].kind]} ${itemLabel(sel[0])}` : '';
  const grid = (state.tpl?.header ?? reportDoc()?.tpl.header)?.int('gridSize') || 14;
  $('#sbGrid').textContent = state.tpl ? `Rutnät ${grid} pt · Fäst ${$('#cSnap').checked ? 'på' : 'av'} · ${Math.round(state.zoom * 100)} %` : '';
  if (!state.tpl) { s.textContent = 'Ingen mall'; s.className = 'pill'; return; }
  const dirty = isDirty(state.active);
  s.textContent = dirty ? 'Ändrad mot originalet' : 'Oförändrad';
  s.title = dirty ? 'Mallen skiljer sig från den som öppnades. Spara i databasen med Spara › SQL.' : '';
  s.className = 'pill' + (dirty ? ' dirty' : '');
  $('#bUndo').disabled = !state.undo.length;
  $('#bRedo').disabled = !state.redo.length;
  const it = state.byId.get(state.sel);
  $('#bDup').disabled = !it || state.extra.length > 0;
  $('#bDel').disabled = !it;
}

function renderAll() {
  renderPage(); renderTree(); renderInfo(); renderWarnings(); renderProps(); renderStatus();
}

// ------------------------------------------------------------------ egenskaper

const ENUMS = {
  frameType: [[0, 'Ingen'], [1, 'Fyrkantig'], [2, 'Rundade hörn']],
  scrollType: [[0, 'Fast position'], [1, 'Vertikal skroll'], [2, 'Horisontell-vertikal skroll'], [101, 'Delsumma, huvud'], [102, 'Delsumma, fot']],
  fieldType: [[0, 'Fast text'], [1, 'Datafält'], [2, 'Bitmapp'], [3, 'Länkad ledtext']],
  orientation: [[1, 'Stående'], [2, 'Liggande']],
  printerColor: [[1, 'Svartvitt'], [2, 'Färg']],
  duplex: [[1, 'Enkelsidig'], [2, 'Dubbelsidig, lång kant'], [3, 'Dubbelsidig, kort kant']],
  paperSize: [[9, 'A4'], [8, 'A3'], [11, 'A5'], [1, 'Letter'], [5, 'Legal']],
};

/** Förklaringar bakom (?)-knapparna. Nyckel: "objekttyp.egenskap" eller bara "egenskap". */
const HELP = {
  'frame.name': 'Ramens namn. Jeeves döper den Frame_ följt av ett av fönstrens namn. Frame_Page_Frame är sidans huvudram och Frame_pgmrub programrubriken, som rapportmotorn hanterar särskilt på första sidan.',
  'frame.frameType': 'Om en linje ska ritas runt ramen vid utskrift: ingen, fyrkantig eller med rundade hörn.',
  'frame.continuation': 'Y betyder att ramen bara skrivs ut på fortsättningssidor. Rapportmotorn sätter flaggan när mallen genereras, för ramar som i rapportprogrammet har taggen outonpageoverflow men inte outonbreak. Flaggan påverkar inte utskriften: när ramen skrivs styrs av taggarna i rapportprogrammet. Ändra den inte för hand.',
  'window.name': 'Fönstrets namn är en nod i rapportprogrammet. Det är programmet som fyller fönstret med data, så namnet måste finnas där. Ett påhittat namn blir aldrig utskrivet. _PageBreak_Header och _PageBreak_Footer är fönster som rapportmotorn skriver vid sidbrytning. Sidbrytningar styrs även av taggar på ramarna i rapportprogrammet (newpage, headeronnewpage, noheader, outonpageoverflow m.fl.), som inte syns i mallen.',
  'window.prompt': 'Beskrivning av fönstret. Visas bara i mallverktyget.',
  'window.scrollType': 'Fast position: fönstret skrivs en gång på sin plats. Vertikal skroll: fönstret skrivs en gång per rad i datat, under varandra, och ny sida när ramen är full. Horisontell-vertikal: per rad, först åt höger och sedan nedåt. Delsumma huvud och fot skrivs vid sidbrytning.',
  'window.spaceBeforeFirst': 'Luft i punkter före första gången skrollfönstret skrivs.',
  'window.spaceBeforeAllButFirst': 'Luft i punkter före varje följande gång skrollfönstret skrivs, alltså mellan raderna.',
  'window.scaling': 'Skalning av fönstret vid utskrift.',
  'window.userPageBreak': 'Ny sida om fönstret inte står överst på sidan. Används för att få varje post på egen sida.',
  'window.newPage': 'När ramen med fönstret skrivs ut börjar först en ny sida.',
  'window.invisible': 'Fönstret skrivs inte ut, men data hämtas fortfarande. Används för fönster som bara behövs för beräkningar eller som alternativ.',
  'window.level': 'Numret på den nivå i rapportprogrammet (0–7) som fönstret hämtar data från. Jeeves sätter det när mallen genereras. 0 är sid- och programrubriker, 2 till exempel fakturahuvud, 3–4 rader och 5–7 underrader. Visas som prickar i fönstrets namnlist i mallverktyget. Ändra det inte.',
  'window.paintOff': 'Ett layoutvärde som Jeeves räknar om när mallen läses in. Ingen inställning.',
  'window.frameType': 'Om en linje ska ritas runt fönstret vid utskrift: ingen, fyrkantig eller med rundade hörn.',
  'field.fieldType': 'Fast text skrivs som den står. Datafält hämtar ett värde från tabell och term. Bitmapp är en bild. Länkad ledtext skriver ledtexten från ett annat fält med samma term och tabell.',
  'field.name': 'Termen, alltså kolumnen eller funktionen som värdet hämtas från. Måste finnas i fönstrets nod i rapportprogrammet.',
  'field.table': 'Tabellen termen kommer från. Pseudotabeller: __func är en JML-funktion, __p rapportparametrar (k1–k9), __var globala variabler, _string översättningsbara texter och prompt_<tabell> ledtexten för en term. Fält som heter NoName är markörer för fönstrets tabeller och skrivs inte ut.',
  'field.prompt': 'För datafält ledtexten för termen, för fast text själva texten och för bitmappar sökvägen till BMP-filen.',
  'field.length': 'För datafält bredden i antal tecken, räknat på typsnittet. Längd 0 blir 1 tecken när Jeeves läser mallen, utom för NoName-fält. För fast text bredden i punkter.',
  'field.isLinked': 'Länka vid utskrift: fältets innehåll knyts ihop med intilliggande fält vid utskrift. För fast text är värdet i stället höjden i punkter.',
  'field.leftJustification': 'Vänster- eller högerjusterad text i fältet. Belopp är oftast högerjusterade.',
  'field.suppressOnZero': 'Fältet lämnas tomt när värdet är noll.',
  'field.clipText': 'Text som är längre än fältet klipps av i stället för att skrivas utanför.',
  'field.decimalControl': 'Hur nollor i decimalerna skrivs. -1 betyder standard.',
  'field.invisible': 'Fältet skrivs inte ut. Används för värden som bara behövs i beräkningar.',
  'field.useAsBmp': 'Fältets värde vid utskrift tolkas som sökvägen till en BMP-fil, och bilden skrivs ut i stället för texten. Bilden ritas i full storlek, en punkt per pixel, eftersom ett datafält inte har någon bildskala. Filen måste gå att nå från den dator som skriver ut. Saknas den visar Jeeves en varningsruta med sökvägen, och ingen bild skrivs ut.',
  'field.cornerDiameter': 'Hörnradie för ramen runt fältet. För en bitmapp i mallversion 23 eller senare är det i stället bildens skala i procent: Jeeves ritar bilden med bredd och höjd = bildens pixlar × skalan / 100, i mallens enheter. 100 ger en punkt per pixel. Bildens storlek står inte i mallen, så editorn visar bara en platshållare.',
  'field.fillChar': 'Tecken som fyller ut fältet till full längd, till exempel punkter. Blanksteg betyder ingen utfyllnad.',
  'field.fillRight': 'Fyll ut till höger om texten i stället för till vänster.',
  'field.frameType': 'Om en linje ska ritas runt fältet vid utskrift: ingen, fyrkantig eller med rundade hörn.',
  penSize: 'Tjockleken på linjen runt objektet, när en ram ritas.',
  cornerDiameter: 'Hur runda hörnen är när ramtypen är rundade hörn.',
  'header.printerName': 'Skrivaren mallen skriver till. Tomt betyder användarens standardskrivare.',
  'header.paperTray': 'Pappersfack enligt Windows. 7 är automatiskt val; värden från 256 är drivrutinens egna.',
  'header.paperWidth': 'Pappersbredd i tiondels millimeter, 2100 för A4.',
  'header.paperLength': 'Papperslängd i tiondels millimeter, 2970 för A4.',
  'header.printQuality': 'Utskriftskvalitet enligt Windows. Negativa värden är förval: -3 mellan, -4 hög.',
  'header.copyQuestion': 'Visar Windows utskriftsdialog vid utskrift. Avbryter användaren den avbryts utskriften. Avbockad skrivs direkt till skrivaren.',
  'header.showGrid': 'Visar rutnätet i Jeeves mallverktyg. Påverkar inte utskriften.',
  'header.gridSize': 'Rutnätets storlek i punkter i Jeeves mallverktyg.',
  'header.sendDocMultiple': 'Sparas i mallen och visas i Jeeves mallinställningar, men mallverktyget och rapportmotorn läser inte värdet. Det påverkar alltså inte utskriften.',
  'header.batchPrint': 'Samlad textutskrift. Fältens text ritas inte direkt utan samlas och skrivs ut i ett svep när sidan är klar, så texten hamnar ovanpå allt annat på sidan. Jeeves stänger av den själv i vissa utskriftslägen.',
  'header.obsolete13': 'Föråldrat värde som Jeeves läser och kastar.',
  'header.obsolete17': 'Föråldrat värde som Jeeves läser och kastar.',
};
let helpKind = '';
const helpText = (key) => HELP[`${helpKind}.${key}`] ?? HELP[key] ?? '';
const helpBtn = (key, unknown = false, na = '') => { let t = helpText(key); if (t && unknown) t += '\n\nBetydelsen är inte säkert verifierad.'; if (na) t = (t ? t + '\n\n' : '') + na + '. Värdet ligger kvar i mallen.'; return t ? `<button type="button" class="help" data-help="${esc(t)}" aria-label="Förklaring"></button>` : ''; };

// [nyckel, etikett, typ, extra]  typ: text | int | yn (Y/N) | b01 (0/1) | enum
// Minsta värde som set() godtar. x, y, offset och utskriftskvalitet får vara negativa och har ingen gräns.
// Gränserna gäller bara nya värden: en mall som redan har ett lägre värde öppnas och sparas oförändrad.
const MIN0 = { min: 0 }, MIN1 = { min: 1 };
const FRAME_PROPS = [
  ['name', 'Namn', 'text'], ['x', 'X', 'int'], ['y', 'Y', 'int'], ['width', 'Bredd', 'int', MIN1], ['height', 'Höjd', 'int', MIN1],
  ['frameType', 'Ram vid utskrift', 'enum'], ['penSize', 'Linjetjocklek', 'int', MIN0], ['cornerDiameter', 'Hörnradie', 'int', MIN0],
  ['continuation', 'Fortsättningsram (sätts vid generering)', 'yn', { unknown: true }],
];
const WINDOW_PROPS = [
  ['name', 'Namn', 'text'], ['prompt', 'Beskrivning', 'text'],
  ['x', 'X', 'int'], ['y', 'Y', 'int'], ['width', 'Bredd', 'int', MIN1], ['height', 'Höjd', 'int', MIN1],
  ['scrollType', 'Skrolltyp', 'enum'], ['spaceBeforeFirst', 'Offset första', 'int'], ['spaceBeforeAllButFirst', 'Offset övriga', 'int'],
  ['scaling', 'Skalning', 'b01'], ['userPageBreak', 'Generera sidbrytning', 'b01'],
  ['newPage', 'Ny sida före ramen', 'yn'], ['invisible', 'Osynligt', 'yn'], ['level', 'Nivå (0–7)', 'int', { readonly: true }],
  ['paintOff', 'PaintOff (räknas om vid inläsning)', 'int', { unknown: true, readonly: true }],
  ['frameType', 'Ram vid utskrift', 'enum'], ['penSize', 'Linjetjocklek', 'int', MIN0], ['cornerDiameter', 'Hörnradie', 'int', MIN0],
];
function fieldProps(v) {
  const fixed = v.isFixedText, na = imageNa(v), naX = na ? { na } : {};
  const p = [
    ['fieldType', 'Typ av fält', 'enum'],
    fixed ? ['prompt', 'Text', 'text'] : ['name', 'Term', 'text'],
  ];
  if (!fixed) p.push(['table', 'Tabell', 'text'], ['prompt', v.isBitmap ? 'Sökväg (BMP)' : 'Ledtext', 'text']);
  // Datafält: längd 0 är tillåten (NoName behåller den, andra blir 1 i Jeeves). Fast text med höjd 0 ritas i typsnittets höjd.
  p.push(['x', 'X', 'int'], ['y', 'Y', 'int'], ['length', fixed ? 'Bredd (pt)' : 'Längd (tecken)', 'int', fixed ? MIN1 : MIN0]);
  if (fixed) p.push(['isLinked', 'Höjd (pt)', 'int', MIN0]);
  else p.push(['leftJustification', 'Vänsterjusterad', 'yn', naX], ['isLinked', 'Länka vid utskrift', 'yn'],
    ['suppressOnZero', 'Undertryck vid noll', 'yn'], ['clipText', 'Klipp text vid utskrift', 'yn', naX],
    ['decimalControl', 'Decimalnollekontroll', 'int', { ...naX, min: -1 }]);
  p.push(['invisible', 'Osynligt', 'yn']);
  // UseAsBmp läses bara för datafält (FieldType 1). En bitmapp är redan en bild.
  if (!fixed) p.push(['useAsBmp', 'Bitmappsfält', 'yn', v.isBitmap ? { na: 'Används inte för bitmappar: flaggan gäller bara datafält' } : {}]);
  p.push(['frameType', 'Ram vid utskrift', 'enum'], ['penSize', 'Linjetjocklek', 'int', MIN0],
    ['cornerDiameter', v.isBitmap && v.version >= 23 ? 'Bildskala' : 'Hörnradie', 'int', v.isBitmap && v.version >= 23 ? { unit: '%', min: 1 } : MIN0]);
  if (v.version >= 26) p.push(['fillChar', 'Utfyllnadstecken', 'text', naX], ['fillRight', 'Fyll till höger', 'b01', naX]);
  return p;
}
const HEADER_PROPS = [
  ['printerName', 'Skrivare', 'text'], ['orientation', 'Orientering', 'enum'], ['paperSize', 'Pappersformat', 'enum', { open: true, min: 1 }],
  ['paperWidth', 'Pappersbredd', 'int', { unit: '0,1 mm', min: 0 }], ['paperLength', 'Papperslängd', 'int', { unit: '0,1 mm', min: 0 }], ['paperTray', 'Fack', 'int', MIN1],
  ['printerColor', 'Färg', 'enum'], ['duplex', 'Dubbelsidigt', 'enum'], ['printQuality', 'Utskriftskvalitet', 'int'],
  ['copyQuestion', 'Visa utskriftsdialog vid utskrift', 'b01'], ['showGrid', 'Visa rutnät', 'b01'], ['gridSize', 'Rutnätsstorlek', 'int', MIN0],
  ['sendDocMultiple', 'SendDocMultiple', 'b01'], ['batchPrint', 'Samlad textutskrift', 'b01'],
  ['obsolete13', 'Föråldrat [13], skrivs tomt', 'text', { unknown: true, readonly: true }], ['obsolete17', 'Föråldrat [17], alltid 0', 'int', { unknown: true, readonly: true }],
];

function origView() {
  // Samma objekt i originalet, för att markera ändrade värden.
  if (!renderProps.cache || renderProps.cache.text !== state.original) {
    try { renderProps.cache = { text: state.original, tpl: RtplTemplate.parse(state.original) }; } catch { renderProps.cache = null; }
  }
  return renderProps.cache?.tpl;
}
function findOrig(it) {
  const o = origView();
  if (!o || !it) return null;
  try {
    const frames = o.kind === 'overlay' ? [o.overlayFrame] : o.copies[state.copy]?.frames;
    const [fi, wi, li] = it.path;
    let v = frames?.[fi];
    if (wi !== undefined) v = v?.windows[wi];
    if (li !== undefined) v = v?.fields[li];
    return v ?? null;
  } catch { return null; }
}

function propRow(view, orig, p) {
  const c = propInput(view, orig, p);
  if (!c) return '';
  return `<tr${ttl(c, c.unknown ? 'Betydelsen är inte säkert verifierad' : c.key)}><td class="l">${esc(c.label)}${c.help}</td><td>${c.input}</td></tr>`;
}
function propInput(view, orig, [key, label, type, extra = {}]) {
  let cur;
  try { cur = view.get(key); } catch { return null; }
  let o = null;
  try { o = orig ? orig.get(key) : null; } catch { o = null; }
  const changed = o !== null && o !== cur ? ' changed' : '';
  const id = `p_${key}`;
  let input;
  if (type === 'yn') input = `<input type="checkbox" data-k="${key}" data-t="yn" ${view.bool(key) ? 'checked' : ''} class="${changed}">`;
  else if (type === 'b01') input = `<input type="checkbox" data-k="${key}" data-t="b01" ${view.int(key) ? 'checked' : ''} class="${changed}">`;
  else if (type === 'enum') {
    const opts = ENUMS[key] ?? [];
    const val = view.int(key);
    const known = opts.some(([v]) => v === val);
    input = `<select data-k="${key}" data-t="int" class="${changed}">${known ? '' : `<option value="${val}" selected>${val}</option>`}${opts.map(([v, l]) => `<option value="${v}"${v === val ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  } else if (relOrigin && (key === 'x' || key === 'y')) {
    const v = view.int(key) - relOrigin[key], mm = unitMm();
    input = `<input type="number" data-k="${key}" data-t="int" data-rel="1"${mm ? ' data-mm="1" step="0.1"' : ''} value="${mm ? Math.round(v * MM * 10) / 10 : v}" class="${changed}" title="Relativt ramens hörn. På sidan: ${esc(cur)} pt">`;
    label += ' i ramen';
    if (mm) extra = { ...extra, unit: 'mm' };
  } else if (unitMm() && (['x', 'y', 'width', 'height'].includes(key) || (view.isFixedText && (key === 'length' || key === 'isLinked')))) {
    // Fast text: Längd är bredden och IsLinked höjden, båda i pt.
    // Visas i mm men lagras i pt. Värdet avrundas till hela pt när det ändras.
    input = `<input type="number" data-k="${key}" data-t="int" data-mm="1" step="0.1" value="${Math.round(view.int(key) * MM * 10) / 10}" class="${changed}" title="${esc(cur)} pt i mallen">`;
    extra = { ...extra, unit: 'mm' };
  } else input = `<input type="${type === 'int' ? 'number' : 'text'}" data-k="${key}" data-t="${type}" value="${esc(cur)}" class="${changed}">`;
  void id;
  if (extra.readonly || extra.na) input = input.replace(/^<(input|select)/, '<$1 disabled');
  // Enheten står i rutan i stället för i etiketten, så etiketten får plats på en rad.
  if (extra.unit) input = `<span class="unitbox">${input}<span class="unit">${esc(extra.unit)}</span></span>`;
  return { key, label, type, input, changed: !!changed, unknown: !!extra.unknown, na: extra.na || '', help: helpBtn(key, !!extra.unknown, extra.na) };
}

/** Webbläsarens egen tooltip bara där ?-förklaringen saknas, så att två tips aldrig visas samtidigt. */
const ttl = (c, text) => (c.help ? '' : ` title="${esc(c.na || text)}"`);
const POS_KEYS = { x: 'X', y: 'Y', width: 'Bredd', height: 'Höjd', length: 'Längd' };
const BORDER_KEYS = new Set(['frameType', 'penSize', 'cornerDiameter']);
const IDENT_KEYS = new Set(['name', 'prompt', 'table', 'fieldType']);
const sec = (title, body, right = '') => body ? `<div class="sec"><div class="t"><span>${title}</span><span>${right}</span></div>${body}</div>` : '';

/** Egenskaperna i grupper: identitet, position och storlek, text, utskrift, ram och avancerat (osäkra värden). */
function groupedProps(view, orig, props, { font, origFont, fixed, textNa = '' } = {}) {
  const cells = props.map((p) => ({ p, c: propInput(view, orig, p) })).filter((x) => x.c);
  const used = new Set();
  const take = (f) => cells.filter((x) => !used.has(x) && f(x)).map((x) => (used.add(x), x));
  const adv = take((x) => x.c.unknown);
  const ident = take((x) => IDENT_KEYS.has(x.p[0]));
  const pos = take((x) => x.p[0] in POS_KEYS || (x.p[0] === 'isLinked' && x.p[2] === 'int'));
  const border = take((x) => BORDER_KEYS.has(x.p[0]));
  const just = take((x) => x.p[0] === 'leftJustification')[0];
  const flags = take((x) => x.p[2] === 'yn' || x.p[2] === 'b01');
  const other = take(() => true);
  const rows = (xs) => xs.length ? `<table>${xs.map((x) => `<tr${x.c.na ? ' class="na"' : ''}${ttl(x.c, x.c.unknown ? 'Betydelsen är inte säkert verifierad' : x.p[0])}><td class="l">${esc(x.c.label)}${x.c.help}</td><td>${x.c.input}</td></tr>`).join('')}</table>` : '';
  const posLabel = (x) => x.p[0] === 'isLinked' ? 'Höjd' : x.p[0] === 'length' ? (fixed ? 'Bredd' : 'Längd, tkn') : POS_KEYS[x.p[0]];
  let text = '';
  if (font) {
    const f = fontCss(font), o = origFont ? fontCss(origFont) : null;
    const ch = (a, b) => (o && a !== b ? ' changed' : '');
    const tog = (k, ic, on, title) => `<label title="${title}"><input type="checkbox" data-font="${k}" ${on ? 'checked' : ''} class="${ch(on, o?.[k])}">${icon(ic)}</label>`;
    const left = just ? view.bool('leftJustification') : true;
    const justTog = just ? `<span class="tog${just.c.changed ? ' changed' : ''}"><label title="Vänsterjusterad"><input type="radio" name="just" data-k="leftJustification" data-t="ynv" value="Y" ${left ? 'checked' : ''}>${icon('a-left')}</label><label title="Högerjusterad"><input type="radio" name="just" data-k="leftJustification" data-t="ynv" value="N" ${left ? '' : 'checked'}>${icon('a-right')}</label></span>` : '';
    text = sec('Text', `${textNa ? `<p class="hint na-hint">${esc(textNa)}. Värdena ligger kvar i mallen.</p>` : ''}<div class="grid" style="grid-template-columns:1fr 80px">
        <label><input type="text" list="fonts" data-font="face" value="${esc(f.face)}" class="${ch(f.face, o?.face)}" style="text-align:left"></label>
        <label><input type="number" data-font="size" value="${f.size}" min="4" max="96" class="${ch(f.size, o?.size)}"><span style="padding-right:6px">pt</span></label></div>
      <div class="tools"><span class="tog">${tog('bold', 'bold', f.bold, 'Fet')}${tog('italic', 'italic', f.italic, 'Kursiv')}${tog('underline', 'underline', f.underline, 'Understruken')}</span>${justTog}
        <input type="color" data-font="color" value="${f.color}" class="${ch(f.color, o?.color)}" title="Färg" style="width:34px;height:26px;padding:1px;border:1px solid var(--line2);border-radius:4px;margin-left:auto"></div>
      <datalist id="fonts"><option>Arial</option><option>Arial Narrow</option><option>Times New Roman</option><option>Courier New</option><option>Calibri</option><option>Verdana</option><option>Tahoma</option></datalist>`);
  }
  return `${rows(ident)}
    ${sec('Position och storlek', pos.length ? `<div class="grid">${pos.map((x) => `<label${ttl(x.c, x.c.label)}><span>${posLabel(x)}</span>${x.c.input}</label>`).join('')}</div>` : '', `${relOrigin ? 'i ramen' : 'på sidan'}, ${unitName()}`)}
    ${textNa ? text.replace('<div class="sec">', '<div class="sec na">').replace(/<(input|select)\b/g, '<$1 disabled') : text}
    ${sec('Utskrift', rows(other) + (flags.length ? `<div class="checks">${flags.map((x) => `<label${x.c.na ? ' class="na"' : ''}${ttl(x.c, x.p[0])}>${x.c.input}${esc(x.c.label)}${x.c.help}</label>`).join('')}</div>` : ''))}
    ${sec('Ram vid utskrift', rows(border))}
    ${adv.length ? `<details class="sec"><summary>Avancerat (${adv.length})</summary>${rows(adv)}${adv.filter((x) => x.p[2] === 'yn' || x.p[2] === 'b01').length ? '' : ''}<p class="hint">Värden som Jeeves sätter själv eller vars betydelse inte är helt verifierad. Se docs/rtpl-format.md.</p></details>` : ''}`;
}

function fontRows(font, orig) {
  if (!font) return '';
  const f = fontCss(font);
  const o = orig ? fontCss(orig) : null;
  const ch = (a, b) => (o && a !== b ? ' changed' : '');
  return `<h3>Typsnitt</h3><table>
    <tr><td class="l">Typsnitt</td><td><input type="text" list="fonts" data-font="face" value="${esc(f.face)}" class="${ch(f.face, o?.face)}"></td></tr>
    <tr><td class="l">Storlek (pt)</td><td><input type="number" data-font="size" value="${f.size}" min="4" max="96" class="${ch(f.size, o?.size)}"></td></tr>
    <tr><td class="l">Fet</td><td><input type="checkbox" data-font="bold" ${f.bold ? 'checked' : ''} class="${ch(f.bold, o?.bold)}"></td></tr>
    <tr><td class="l">Kursiv</td><td><input type="checkbox" data-font="italic" ${f.italic ? 'checked' : ''} class="${ch(f.italic, o?.italic)}"></td></tr>
    <tr><td class="l">Understruken</td><td><input type="checkbox" data-font="underline" ${f.underline ? 'checked' : ''} class="${ch(f.underline, o?.underline)}"></td></tr>
    <tr><td class="l">Färg</td><td><input type="color" data-font="color" value="${f.color}" class="${ch(f.color, o?.color)}"></td></tr>
  </table>
  <datalist id="fonts"><option>Arial</option><option>Arial Narrow</option><option>Times New Roman</option><option>Courier New</option><option>Calibri</option><option>Verdana</option><option>Tahoma</option></datalist>`;
}

const ALIGN = [
  ['left', 'Vänster'], ['hcenter', 'Mitten'], ['right', 'Höger'],
  ['top', 'Topp'], ['vcenter', 'Mitten'], ['bottom', 'Botten'],
  ['sameW', 'Samma bredd'], ['sameH', 'Samma höjd'], ['sameSize', 'Samma storlek'],
  ['distH', 'Fördela vågrätt'], ['distV', 'Fördela lodrätt'],
];
function itemLabel(it) {
  const v = it.view;
  return it.kind === 'field' && v.isFixedText ? '“' + v.get('prompt') + '”' : (v.get('name') || v.get('prompt'));
}
function multiProps() {
  const sel = selection();
  const kinds = { frame: 'ramar', window: 'fönster', field: 'fält' };
  const count = Object.entries(sel.reduce((a, it) => ((a[it.kind] = (a[it.kind] || 0) + 1), a), {}))
    .map(([k, n]) => `${n} ${kinds[k]}`).join(', ');
  return `<div class="head">${icon('copy')}<b>${sel.length} markerade</b></div><div class="sub">${count}</div>
    <p class="hint">Justera och fördela med knapparna i verktygsraden. Allt justeras mot det först markerade, som har tjockare ram: <b>${esc(itemLabel(sel[0]))}</b>.</p>
    ${sec('Storlek', `<div class="alignbar">${ALIGN.filter(([k]) => k.startsWith('same')).map(([k, l]) => `<button data-align="${k}">${l}</button>`).join('')}</div><p class="hint">Ett datafälts höjd följer typsnittet.</p>`)}
    ${sec('Markerade', sel.map((it) => `<div class="hint" style="display:flex;gap:6px;align-items:center;padding:1px 0">${itemIcon(it)}${esc(itemLabel(it))}</div>`).join(''))}`;
}

function align(op) {
  const items = topSelection();
  if (items.length < 2) return;
  const ref = realGeom(state.byId.get(state.sel) ?? items[0]);
  change(() => {
    if (op === 'distH' || op === 'distV') {
      const h = op === 'distH', P = h ? 'x' : 'y', S = h ? 'w' : 'h';
      const gs = items.map((it) => ({ it, g: realGeom(it) })).sort((a, b) => a.g[P] - b.g[P]);
      const first = gs[0].g, last = gs[gs.length - 1].g;
      const gap = (last[P] + last[S] - first[P] - gs.reduce((a, x) => a + x.g[S], 0)) / (gs.length - 1);
      let pos = first[P] + first[S] + gap;
      for (const { it, g } of gs.slice(1, -1)) {
        const d = Math.round(pos - g[P]);
        moveBy(it, h ? d : 0, h ? 0 : d);
        pos += g[S] + gap;
      }
      return;
    }
    for (const it of items) {
      const g = geom(it);
      const dx = { left: ref.x - g.x, right: ref.x + ref.w - g.x - g.w, hcenter: ref.x + ref.w / 2 - g.x - g.w / 2 }[op] ?? 0;
      const dy = { top: ref.y - g.y, bottom: ref.y + ref.h - g.y - g.h, vcenter: ref.y + ref.h / 2 - g.y - g.h / 2 }[op] ?? 0;
      if (dx || dy) moveBy(it, Math.round(dx), Math.round(dy));
      if (op === 'sameW' || op === 'sameSize') setSize(it, ref.w, op === 'sameSize' ? ref.h : g.h);
      if (op === 'sameH') setSize(it, g.w, ref.h);
    }
  });
}

const FONT_LABELS = { face: 'Typsnitt', size: 'Storlek (pt)', color: 'Färg' };
/** Ger varje fält i egenskapspanelen ett tillgängligt namn, så att skärmläsare och AI-agenter ser vad det är. */
function labelInputs(box) {
  for (const el of box.querySelectorAll('input, select')) {
    if (el.hasAttribute('aria-label')) continue;
    const lbl = el.closest('label');
    const name = lbl?.title || el.closest('tr')?.querySelector('td.l')?.textContent || FONT_LABELS[el.dataset.font] || lbl?.textContent.trim() || el.title;
    if (name) el.setAttribute('aria-label', name);
  }
}
function renderProps() {
  renderPropsInner();
  labelInputs($('#props'));
}
function renderPropsInner() {
  relOrigin = null;
  const box = $('#props');
  const { tpl } = state;
  if (!tpl) { box.innerHTML = '<p class="muted">Ingen mall öppnad.</p>'; return; }
  if (state.extra.length) { box.innerHTML = multiProps(); return; }
  const it = state.byId.get(state.sel);
  if (!it) {
    if (tpl.kind !== 'report') { box.innerHTML = '<p class="muted">Klicka på en ram, ett fönster eller ett fält.</p>'; return; }
    const orig = origView()?.header, h = tpl.header;
    helpKind = 'header';
    const cells = (keys) => HEADER_PROPS.filter((p) => keys.includes(p[0]) && !p[3]?.unknown);
    const adv = HEADER_PROPS.filter((p) => p[3]?.unknown);
    const flags = (ps) => `<div class="checks">${ps.map((p) => propInput(h, orig, p)).filter(Boolean).map((c) => `<label>${c.input}${esc(c.label)}${c.help}</label>`).join('')}</div>`;
    box.innerHTML = `<div data-target="header"><div class="head">${icon('file')}<b>Mallinställningar</b></div>
      <div class="sub">Klicka på en ram, ett fönster eller ett fält för att redigera det.</div>
      ${sec('Skrivare och papper', `<table>${cells(['printerName', 'orientation', 'paperSize', 'paperWidth', 'paperLength', 'paperTray', 'printerColor', 'duplex', 'printQuality']).map((p) => propRow(h, orig, p)).join('')}</table>`)}
      ${sec('Rutnät', `<table>${cells(['gridSize']).map((p) => propRow(h, orig, p)).join('')}</table>${flags(cells(['showGrid']))}`)}
      ${sec('Utskrift', flags(cells(['copyQuestion', 'sendDocMultiple', 'batchPrint'])))}
      ${adv.length ? `<details class="sec"><summary>Avancerat (${adv.length})</summary><table>${adv.map((p) => propRow(h, orig, p)).join('')}</table><p class="hint">Föråldrade värden som Jeeves läser och kastar.</p></details>` : ''}</div>`;
    return;
  }
  const v = it.view, orig = findOrig(it);
  helpKind = it.kind;
  const fr = focusFrame();
  relOrigin = fr && it.kind !== 'frame' ? { x: fr.view.int('x'), y: fr.view.int('y') } : null;
  const title = it.kind === 'frame' ? 'ram' : it.kind === 'window' ? ([1, 2].includes(v.int('scrollType')) ? 'skrollfönster' : 'fönster') : v.isFixedText ? 'fast text' : v.isBitmap ? 'bitmapp' : 'datafält';
  const props = it.kind === 'frame' ? FRAME_PROPS : it.kind === 'window' ? WINDOW_PROPS : fieldProps(v);
  const sub = it.kind === 'field' && !v.isFixedText ? [v.get('table'), v.get('prompt')].filter(Boolean).join(' · ') : it.kind === 'window' ? v.get('prompt') : '';
  box.innerHTML = `<div data-target="sel">
    <div class="head"><span class="ic" title="${esc(kindTitle(it))}">${itemIcon(it)}</span><b>${esc(itemLabel(it))}</b><span class="muted">${title}</span>
      ${it.kind === 'frame' && !fr ? `<button class="ghost" data-focus="1" title="Redigera bara den här ramen (dubbelklick)" style="margin-left:auto">${icon('focus')}</button>` : ''}</div>
    ${sub ? `<div class="sub">${esc(sub)}</div>` : ''}
    ${groupedProps(v, orig, props, { font: it.kind !== 'frame' ? v.font : null, origFont: orig?.font, fixed: it.kind === 'field' && v.isFixedText, textNa: it.kind === 'field' ? imageNa(v) : '' })}</div>`;
}

function onPropChange(e) {
  const el = e.target;
  const tgt = el.closest('[data-target]')?.dataset.target;
  const view = tgt === 'header' ? state.tpl.header : state.byId.get(state.sel)?.view;
  if (!view) return;
  if (el.dataset.k) {
    const k = el.dataset.k, t = el.dataset.t;
    let val;
    if (t === 'yn') val = el.checked;
    else if (t === 'b01') val = el.checked ? 1 : 0;
    else if (t === 'ynv') val = el.value === 'Y';
    else if (t === 'int') { val = el.dataset.mm ? Math.round(parseFloat(el.value.replace(',', '.')) / MM) : parseInt(el.value, 10); if (!Number.isFinite(val)) return; }
    else val = el.value;
    if (k === 'fieldType' && view.isFixedText !== (val === 0)) {
      toast('Byte mellan fast text och datafält ändrar betydelsen av flera värden. Kontrollera Längd och Höjd.');
    }
    if (el.dataset.rel && relOrigin) val += relOrigin[k];
    const it = state.byId.get(state.sel);
    // X och Y flyttar objektet med sitt innehåll, eftersom alla koordinater är absoluta på sidan.
    if (tgt !== 'header' && it && (k === 'x' || k === 'y')) change(() => moveBy(it, k === 'x' ? val - view.int('x') : 0, k === 'y' ? val - view.int('y') : 0));
    else change(() => view.set(k, val));
  } else if (el.dataset.font) {
    const font = view.font;
    const k = el.dataset.font;
    change(() => {
      if (k === 'face') font.set('faceName', el.value);
      if (k === 'size') {
        const pt = Math.max(1, parseFloat(el.value) || 10);
        font.set('printerHeight', -Math.round(pt));
        font.set('height', -Math.round(pt * 96 / 72));
      }
      if (k === 'bold') font.set('weight', el.checked ? 700 : 400);
      if (k === 'italic') font.set('italic', el.checked ? 255 : 0);
      if (k === 'underline') font.set('underline', el.checked ? 1 : 0);
      if (k === 'color') {
        const h = el.value.slice(1);
        const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
        font.set('color', r | (g << 8) | (b << 16));
      }
    });
  }
}

// ------------------------------------------------------------------ mus och tangentbord

function refreshSelection() { renderPage(); renderTree(); renderProps(); renderStatus(); }
function toggleSelect(id) {
  if (!state.sel) state.sel = id;
  else if (id === state.sel) state.sel = state.extra.shift() ?? null;
  else if (state.extra.includes(id)) state.extra = state.extra.filter((x) => x !== id);
  else state.extra.push(id);
  refreshSelection();
}
/** Rullar ritytan så att det markerade syns, men bara om något av det ligger utanför det synliga området. */
function revealOnPage(ids) {
  const wrap = $('#canvasWrap'), els = ids.map((id) => document.querySelector(`#page [data-id="${CSS.escape(id)}"]`)).filter(Boolean);
  if (!els.length) return;
  const rs = els.map((el) => el.getBoundingClientRect()), w = wrap.getBoundingClientRect();
  const box = { l: Math.min(...rs.map((r) => r.left)), t: Math.min(...rs.map((r) => r.top)), r: Math.max(...rs.map((r) => r.right)), b: Math.max(...rs.map((r) => r.bottom)) };
  if (box.l >= w.left && box.r <= w.right && box.t >= w.top && box.b <= w.bottom) return;
  const dx = box.r - box.l > w.width ? box.l - w.left - 20 : (box.l + box.r) / 2 - (w.left + w.right) / 2;
  const dy = box.b - box.t > w.height ? box.t - w.top - 20 : (box.t + box.b) / 2 - (w.top + w.bottom) / 2;
  wrap.scrollBy({ left: dx, top: dy, behavior: 'smooth' });
}
function select(id, scroll = false) {
  state.sel = id; state.extra = [];
  refreshSelection();
  if (scroll) {
    revealOnPage([id]);
  } else {
    document.querySelector(`#tree [data-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: 'nearest' });
  }
}

let drag = null;
/**
 * Dubbelklick räknas själv: första klicket markerar och ritar om sidan, så det andra klicket hamnar på ett nytt
 * element och webbläsaren skickar inget dblclick.
 */
let lastDown = { t: 0, x: 0, y: 0 };
function isDoubleDown(e) {
  const dbl = e.timeStamp - lastDown.t < 450 && Math.abs(e.clientX - lastDown.x) < 6 && Math.abs(e.clientY - lastDown.y) < 6;
  lastDown = dbl ? { t: 0, x: 0, y: 0 } : { t: e.timeStamp, x: e.clientX, y: e.clientY };
  return dbl;
}
/**
 * Allt som ligger under muspekaren, det mest specifika först: fält före fönster före ramar,
 * och det minsta först inom samma slag. Så går det att nå ramar och fönster som ligger på varandra.
 */
function stackAt(x, y) {
  const order = { field: 0, window: 1, frame: 2 };
  const seen = new Set(), out = [];
  for (const el of document.elementsFromPoint(x, y)) {
    const id = el.closest?.('#page [data-id]')?.dataset.id;
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const it = state.byId.get(id);
    if (it && inFocus(it) && it.id !== state.focus) out.push(it);
  }
  const area = (it) => { const g = geom(it); return g.w * g.h; };
  return out.sort((a, b) => order[a.kind] - order[b.kind] || area(a) - area(b));
}
const stackName = (it) => `${it.kind === 'field' ? 'Fält' : it.kind === 'window' ? 'Fönster' : 'Ram'} ${it.view.get('name') || it.view.get('prompt') || '–'}`;

function onPageDown(e) {
  if (e.button !== 0) return;
  hideCtx();
  if (isDoubleDown(e) && !e.ctrlKey && !e.shiftKey && !e.metaKey && !e.altKey) {
    const el = e.target.closest('[data-id]');
    if (el) enterFocus(el.dataset.id); else if (state.focus) exitFocus();
    e.preventDefault();
    return;
  }
  if (preview()) { toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.'); return; }
  const handle = e.target.closest('[data-handle]');
  const el = e.target.closest('[data-id]');
  if (!el && !handle) {
    // Dra en ruta på tom yta för att markera flera.
    const band = document.createElement('div'); band.className = 'band';
    $('#page').appendChild(band);
    drag = { band, add: e.ctrlKey || e.shiftKey || e.metaKey, x0: e.clientX, y0: e.clientY };
    e.preventDefault(); return;
  }
  let it = state.byId.get(handle ? handle.dataset.handle : el.dataset.id);
  let cycle = null;
  if (!handle && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
    const stack = stackAt(e.clientX, e.clientY);
    if (stack.length > 1) {
      const cur = stack.find((x) => isSelected(x.id));
      it = cur ?? stack[0];
      cycle = { stack, again: !!cur };
    }
  }
  const wasSel = isSelected(it.id);
  // Shift på ett redan markerat objekt startar en drag med låst riktning i stället för att avmarkera.
  const add = e.ctrlKey || e.metaKey || (e.shiftKey && !wasSel);
  if (!handle && add) { toggleSelect(it.id); e.preventDefault(); return; }
  if (!handle && !wasSel) select(it.id);
  const moving = handle ? [it] : topSelection();
  let targets = moving.map((m) => document.querySelector(`#page [data-id="${CSS.escape(m.id)}"]`)).filter(Boolean);
  const copy = !handle && e.altKey;
  if (copy) {
    // Alt+dra: originalen står kvar och en genomskinlig kopia följer musen.
    targets = targets.map((t) => {
      const c = t.cloneNode(true);
      c.classList.add('ghostcopy');
      [c, ...c.querySelectorAll('[data-id],[data-handle]')].forEach((x) => { x.removeAttribute('data-id'); x.removeAttribute('data-handle'); });
      t.parentNode.appendChild(c);
      return c;
    });
    document.body.classList.add('copying');
  }
  drag = {
    it, moving, resize: !!handle, copy, cycle, shiftToggle: e.shiftKey && wasSel && !handle,
    x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, target: targets[0], targets, g: geom(it), box: unionGeom(moving),
    ...guideData(moving),
  };
  e.preventDefault();
}
function snap(v) {
  if (!$('#cSnap').checked) return Math.round(v);
  const g = state.tpl.header?.int('gridSize') || 14;
  return Math.round(v / g) * g;
}
function onMove(e) {
  if (!drag) return;
  const z = state.zoom;
  const rawDx = (e.clientX - drag.x0) / z, rawDy = (e.clientY - drag.y0) / z;
  if (drag.band) {
    const r = $('#page').getBoundingClientRect();
    const x = Math.min(e.clientX, drag.x0) - r.left, y = Math.min(e.clientY, drag.y0) - r.top;
    Object.assign(drag.band.style, { left: x + 'px', top: y + 'px', width: Math.abs(e.clientX - drag.x0) + 'px', height: Math.abs(e.clientY - drag.y0) + 'px' });
    drag.x1 = e.clientX; drag.y1 = e.clientY;
    return;
  }
  // Ctrl under draget: ingen fästning alls, varken mot rutnät eller guider.
  const free = e.ctrlKey || e.metaKey, thr = 6 / z, useGuides = $('#cGuides').checked && !free;
  const guides = [];
  if (drag.resize) {
    let w = drag.g.w + rawDx, h = drag.g.h + rawDy;
    if (useGuides) {
      const sx = bestSnap([drag.g.x + w], drag.xs, thr); if (sx) { w += sx.d; guides.push(['v', sx.at]); }
      const sy = bestSnap([drag.g.y + h], drag.ys, thr); if (sy) { h += sy.d; guides.push(['h', sy.at]); }
    }
    drag.dx = Math.round(w - drag.g.w); drag.dy = Math.round(h - drag.g.h);
    const W = Math.max(2, drag.g.w + drag.dx), H = Math.max(2, drag.g.h + drag.dy);
    drag.target.style.width = W * z + 'px';
    drag.target.style.height = H * z + 'px';
    drawGuides(guides);
    showDragInfo(`${lenTxt(W)} × ${lenTxt(H)} ${unitName()}`, drag.g.x, drag.g.y);
    return;
  }
  let dx = free ? Math.round(rawDx) : snap(drag.g.x + rawDx) - drag.g.x;
  let dy = free ? Math.round(rawDy) : snap(drag.g.y + rawDy) - drag.g.y;
  const lockX = e.shiftKey && Math.abs(rawDx) < Math.abs(rawDy), lockY = e.shiftKey && !lockX;
  if (lockX) dx = 0;
  if (lockY) dy = 0;
  const b = drag.box;
  if (useGuides) {
    if (!lockX) { const sx = bestSnap([b.x + dx, b.x + b.w / 2 + dx, b.x + b.w + dx], drag.xs, thr); if (sx) { dx = Math.round(dx + sx.d); guides.push(['v', sx.at]); } }
    if (!lockY) { const sy = bestSnap([b.y + dy, b.y + b.h / 2 + dy, b.y + b.h + dy], drag.ys, thr); if (sy) { dy = Math.round(dy + sy.d); guides.push(['h', sy.at]); } }
  }
  drag.dx = dx; drag.dy = dy;
  for (const t of drag.targets) t.style.transform = `translate(${dx * z}px, ${dy * z}px)`;
  const nb = { x: b.x + dx, y: b.y + dy, w: b.w, h: b.h };
  drawGuides(guides, nb, drag.sibs);
  const o = coordOrigin();
  const sg = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
  showDragInfo(`x ${lenTxt(nb.x - o.x)} · y ${lenTxt(nb.y - explodeDy(drag.it) - o.y)} ${unitName()}   Δ ${unitMm() ? lenTxt(dx) : sg(dx)}, ${unitMm() ? lenTxt(dy) : sg(dy)}${drag.copy ? '   kopia' : ''}`, nb.x, nb.y);
}
function onUp() {
  if (!drag) return;
  document.body.classList.remove('copying');
  if (drag.band) { finishBand(drag); drag = null; return; }
  const { it, moving, dx, dy, resize, g, copy, shiftToggle, cycle } = drag;
  drag = null;
  if (!dx && !dy && cycle?.again) {
    // Klick igen på samma ställe: markera nästa objekt under muspekaren.
    const i = (cycle.stack.indexOf(it) + 1) % cycle.stack.length, next = cycle.stack[i];
    select(next.id);
    toast(`${stackName(next)} (${i + 1} av ${cycle.stack.length}). Klicka igen för nästa.`);
    return;
  }
  if (!dx && !dy) { if (shiftToggle) toggleSelect(it.id); else renderPage(); return; }
  if (copy) { copyMoved(moving, dx, dy); return; }
  change(() => {
    if (!resize) for (const m of moving) moveBy(m, dx, dy);
    else setSize(it, g.w + dx, g.h + dy);
  });
}

/** Markerar det som ligger helt inom rutan: fält i första hand, annars fönster, annars ramar. */
function finishBand(d) {
  d.band.remove();
  if (d.x1 === undefined || (Math.abs(d.x1 - d.x0) < 3 && Math.abs(d.y1 - d.y0) < 3)) { if (!d.add) select(null); return; }
  const r = $('#page').getBoundingClientRect(), z = state.zoom;
  const x0 = (Math.min(d.x0, d.x1) - r.left) / z, x1 = (Math.max(d.x0, d.x1) - r.left) / z;
  const y0 = (Math.min(d.y0, d.y1) - r.top) / z, y1 = (Math.max(d.y0, d.y1) - r.top) / z;
  const showInv = $('#cInv').checked;
  const inside = state.items.filter((it) => {
    if (!inFocus(it) || it.id === state.focus) return false;
    if ((!showInv && isHidden(it)) || (isPlaceholder(it) && !showNoName())) return false;
    const g = geom(it);
    return g.x >= x0 && g.y >= y0 && g.x + g.w <= x1 && g.y + g.h <= y1;
  });
  const kind = ['field', 'window', 'frame'].find((k) => inside.some((it) => it.kind === k));
  const ids = inside.filter((it) => it.kind === kind).map((it) => it.id);
  if (!d.add) { state.sel = null; state.extra = []; }
  for (const id of ids) if (!isSelected(id)) { if (!state.sel) state.sel = id; else state.extra.push(id); }
  refreshSelection();
}

function duplicateSel() {
  const it = state.byId.get(state.sel);
  if (!it) return;
  if (state.extra.length) { toast('Duplicera fungerar på ett objekt i taget.'); return; }
  change(() => {
    const copy = duplicateNode(it.node);
    const cls = it.kind === 'frame' ? FrameView : it.kind === 'window' ? WindowView : FieldView;
    const cv = new cls(copy, state.tpl.version);
    // Fönster och ramar måste ha unika namn. Fält behåller termen (byt den i egenskapspanelen).
    if (it.kind !== 'field') cv.set('name', cv.get('name') + '_kopia');
    // Flytta kopian lite så att den syns, med barnen (absoluta koordinater).
    shiftNode(copy, it.kind, 0, 12);
  }, { structural: true });
  // markera kopian: samma föräldraväg, index + 1
  const p = [...it.path]; p[p.length - 1]++;
  const id = it.kind + ':' + p.join('.');
  if (state.byId.has(id)) select(id);
}

function deleteSel() {
  const items = topSelection();
  if (!items.length) return;
  const it = items[0];
  const what = items.length > 1 ? `${items.length} markerade objekt${items.some((x) => x.kind !== 'field') ? ' med allt innehåll' : ''}`
    : it.kind === 'field' ? `fältet ${it.view.get('name') || it.view.get('prompt')}` : `${it.kind === 'window' ? 'fönstret' : 'ramen'} ${it.view.get('name')} med allt innehåll`;
  if ((items.length > 1 || it.kind !== 'field') && !confirm(`Ta bort ${what}?`)) return;
  state.sel = null; state.extra = [];
  change(() => items.forEach((x) => removeNode(x.node)), { structural: true });
}

/** Markera alla av samma slag i samma förälder (t.ex. alla fält i fönstret). */
function selectSiblings() {
  const it = state.byId.get(state.sel), fr = focusFrame();
  let sib = it && it !== fr ? (it.parent ? it.parent.children : state.items.filter((x) => x.kind === 'frame')).filter((x) => x.kind === it.kind)
    : fr ? fr.children : state.items.filter((x) => x.kind === 'frame');
  sib = sib.filter((x) => x === it || ((!isHidden(x) || $('#cInv').checked) && (!isPlaceholder(x) || showNoName())));
  state.sel = sib[0]?.id ?? null; state.extra = sib.slice(1).map((x) => x.id);
  if (it && sib.includes(it)) { state.sel = it.id; state.extra = sib.filter((x) => x !== it).map((x) => x.id); }
  refreshSelection();
}

function onKey(e) {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
  if (e.key === 'Escape' && $('#ctx').classList.contains('open')) { hideCtx(); return; }
  if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') { e.preventDefault(); if ($('#mCmd').classList.contains('open')) closeModals(); else { closeModals(); openCmd(); } return; }
  if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'b' && !document.querySelector('.modal.open')) { e.preventDefault(); togglePanel(e.altKey ? 'r' : 'l'); return; }
  // En öppen dialog tar tangenterna: Escape stänger den, och inget kortkommando når mallen bakom.
  if (document.querySelector('.modal.open')) { if (e.key === 'Escape') { e.preventDefault(); closeModals(); } return; }
  if (e.ctrlKey && e.key.toLowerCase() === 's') {
    e.preventDefault();
    if (!state.docs.length) return;
    if (state.project) saveProject(state.project); else openProjects();
    return;
  }
  if (e.ctrlKey && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); undo(); return; }
  if (e.ctrlKey && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo(); return; }
  if (e.altKey && !e.ctrlKey && !e.metaKey && /^Digit[123]$/.test(e.code)) {
    e.preventDefault();
    setMode(['design', 'preview', 'code'][+e.code.slice(5) - 1]);
    return;
  }
  if (typing) return;
  if (e.key === '?') { e.preventDefault(); openKeys(); return; }
  if (!state.tpl) return;
  if (home) { if (e.key === 'Escape') showHome(false); return; }
  if (codeMode) {
    if (e.key.toLowerCase() === 'n' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); nextChange(); }
    else if (e.key === 'Escape') setMode('design');
    return;
  }
  if (e.code === 'Space') {
    // Håll in mellanslag och dra för att panorera.
    e.preventDefault();
    if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur();
    document.body.classList.add('space');
    return;
  }
  if (e.ctrlKey || e.metaKey) {
    const k = e.key;
    if (k === '0') { e.preventDefault(); fitPage(); return; }
    if (k === '1') { e.preventDefault(); zoomTo(1); return; }
    if (k === '+' || k === '=') { e.preventDefault(); stepZoom(1); return; }
    if (k === '-') { e.preventDefault(); stepZoom(-1); return; }
  }
  const it = state.byId.get(state.sel);
  if (e.key === 'Escape') { if (state.sel || !state.focus) select(null); else exitFocus(); return; }
  if (e.ctrlKey && e.key.toLowerCase() === 'a') { e.preventDefault(); selectSiblings(); return; }
  if (e.key === 'Tab') { e.preventDefault(); stepSel(e.shiftKey ? -1 : 1); return; }
  if (!it) return;
  if (e.key === 'F2' || e.key === 'Enter') { e.preventDefault(); focusName(); return; }
  if (e.ctrlKey && e.key.toLowerCase() === 'd') { e.preventDefault(); duplicateSel(); return; }
  if (e.key === 'Delete') { e.preventDefault(); deleteSel(); return; }
  if (e.ctrlKey && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); reorderSel(e.key === 'ArrowUp'); return; }
  const step = e.shiftKey ? 10 : 1;
  const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (d && preview()) { toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.'); return; }
  if (d) { e.preventDefault(); change(() => topSelection().forEach((x) => moveBy(x, d[0], d[1]))); }
}

// ------------------------------------------------------------------ in och ut

function openModal(id) { $(id).classList.add('open'); }
function closeModals() { document.querySelectorAll('.modal').forEach((m) => m.classList.remove('open')); }

let pasteMode = 'main';
function openPaste(mode) {
  pasteMode = mode;
  $('#mPasteTitle').textContent = mode === 'main' ? 'Klistra in mall' : 'Klistra in överlagrad mall (pgm = mall)';
  $('#pasteText').value = ''; $('#pasteErr').textContent = '';
  $('#pasteNameRow').hidden = mode === 'main';
  $('#pasteName').value = mode === 'main' ? '' : suggestOverlayName();
  openModal('#mPaste');
  setTimeout(() => $('#pasteText').focus(), 0);
}
const clean = (text) => text.replace(/\r\n/g, '\n').replace(/^﻿/, '');
const fail = (errEl, e) => { errEl ? (errEl.textContent = e.message) : toast(e.message); return false; };

/** Öppnar en mall som ny början: alla tidigare öppna mallar stängs. */
function tryLoad(text, errEl, fileName = '', { force = false } = {}) {
  text = clean(text);
  if (!text.trim()) return false;
  let tpl;
  try { tpl = parseTemplate(text); } catch (e) { return fail(errEl, e); }
  if (!force && unsavedWork() && !confirm('Det finns ändringar som inte är sparade i databasen eller i ett projekt. Öppna ändå?')) return false;
  state.docs = [newDoc(text, tpl, { fileName, name: tpl.kind === 'overlay' ? fileName.replace(/\.rtpl$/i, '') : '' })];
  state.project = '';
  state.active = -1;
  const added = libAttach();
  activate(0);
  requestAnimationFrame(fitWidth);
  // Meddelandet visas bara första gången. Överlagringarna står sedan i statusfältet och flikarna.
  if (added.length && !localStorage.getItem('rtpl-editor:bgHint')) {
    toast(`Visar ${added.join(' och ')} bakom, från biblioteket.`);
    try { localStorage.setItem('rtpl-editor:bgHint', '1'); } catch { /* fullt */ }
  }
  return true;
}
/** Lägger till en överlagrad mall bredvid den som är öppen. Den kan sedan väljas och redigeras. */
function addOverlay(text, errEl, name = '', fileName = '') {
  text = clean(text);
  let tpl;
  try { tpl = parseTemplate(text); } catch (e) { return fail(errEl, e); }
  if (tpl.kind !== 'overlay') return fail(errEl, new Error('Det här är en rapportmall, inte en överlagrad mall (pgm = mall).'));
  name = name.trim();
  if (name && state.docs.some((d, i) => (i === state.active ? state.name : d.name) === name)) return fail(errEl, new Error(`Överlagringen ${name} är redan öppen.`));
  state.docs.push(newDoc(text, tpl, { name, fileName }));
  if (name && !Object.keys(library()).some((n) => n.toLowerCase() === name.toLowerCase())) libSave(name, text, true);
  renderAll();
  toast(`${name || 'Överlagringen'} visas bakom. Välj den i listan för att redigera.`);
  return true;
}
/** Klistra in eller dra in: en överlagrad mall läggs till om en rapportmall redan är öppen. */
function smartOpen(text, fileName = '') {
  let kind;
  try { kind = parseTemplate(clean(text)).kind; } catch (e) { return fail(null, e); }
  if (kind === 'overlay' && reportDoc()) {
    const fromFile = fileName.replace(/\.rtpl$/i, '');
    const name = reportDoc().tpl.overlays.includes(fromFile) ? fromFile : suggestOverlayName();
    return addOverlay(text, null, name, fileName);
  }
  return tryLoad(text, null, fileName);
}

const lastSql = { ftg: '', sp: '' }; // ForetagKod och sprakkod är oftast samma för alla öppna mallar
function sqlText() {
  const q = (s) => "N'" + String(s).replace(/'/g, "''") + "'";
  const name = $('#sqlName').value, pgm = $('#sqlPgm').value, ftg = $('#sqlFtg').value.trim(), sp = $('#sqlSprak').value.trim();
  state.sql = { name, pgm, ftg, sp };
  lastSql.ftg = ftg; lastSql.sp = sp;
  const where = [
    `name = ${q(name)}`, `pgm = ${q(pgm)}`,
    `ForetagKod = ${ftg === '' ? '?' : parseInt(ftg, 10)}`,
    sp === '' ? 'sprakkod IS NULL' : `sprakkod = ${parseInt(sp, 10)}`,
  ].join('\n  AND ');
  return `-- rtpl-editor ${new Date().toISOString().slice(0, 16).replace('T', ' ')}
-- Kör mot site-databasen. Kontrollera att exakt EN rad påverkas.
BEGIN TRAN;

-- 1. Nuvarande mall (spara resultatet som säkerhetskopia)
SELECT name, pgm, ForetagKod, sprakkod, LEN(template) AS langd, template
FROM rtpl
WHERE ${where};

-- 2. Uppdatera
UPDATE rtpl SET template = ${q(state.tpl.serialize())}
WHERE ${where};
SELECT @@ROWCOUNT AS paverkade_rader;

-- 3. Byt till COMMIT när du kontrollerat resultatet
ROLLBACK;
-- COMMIT;
`;
}

function download() {
  const blob = new Blob([state.tpl.serialize()], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (state.fileName || state.name || 'mall').replace(/\.rtpl$/i, '') + '.rtpl';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ------------------------------------------------------------------ koppla ihop

$('#bOpen').onclick = () => openPaste('main');
$('#bFile').onclick = () => $('#fileIn').click();
$('#fileIn').onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  smartOpen(await f.text(), f.name);
  e.target.value = '';
};
$('#bLoadMain').onclick = () => tryLoad($('#pasteMain').value);
/** Klick på en varning: markera objektet, lämna fokus om det ligger i en annan ram, visa gömt och scrolla dit. */
$('#warnings').addEventListener('click', (e) => {
  const fix = e.target.closest('[data-fix]')?.dataset.fix;
  if (fix) {
    const [i, k] = fix.split(':').map(Number), w = warnList[i];
    if (w?.fixes?.[k]) { const id = w.it.id; w.fixes[k].run(); if (state.byId.has(id)) select(id, true); toast(`${w.fixes[k].label}: klart. Ctrl+Z ångrar.`); }
    return;
  }
  const id = e.target.closest('[data-warn]')?.dataset.warn;
  const it = id && state.byId.get(id);
  if (!it) return;
  if (state.focus && !inFocus(it)) exitFocus();
  if (isHidden(it) && !$('#cInv').checked) { $('#cTreeInv').checked = $('#cInv').checked = true; renderTree(); }
  select(id, true);
  revealSelection();
});
$('#bHome').onclick = () => showHome(!home);
$('#bHomeBack').onclick = () => showHome(false);
$('#library').addEventListener('click', onLibraryClick);
$('#library').addEventListener('change', (e) => { if (e.target.id === 'libFile') { onLibraryFiles([...e.target.files]); e.target.value = ''; } });
$('#examples').addEventListener('click', (e) => { const b = e.target.closest('[data-example]'); if (b) openExample(b.dataset.example); });
renderExamples();
$('#bPasteOk').onclick = () => {
  const ok = pasteMode === 'main' ? tryLoad($('#pasteText').value, $('#pasteErr'))
    : addOverlay($('#pasteText').value, $('#pasteErr'), $('#pasteName').value);
  if (ok) closeModals();
};
$('#bOverlay').onclick = () => { if (state.tpl) openPaste('overlay'); };
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeModals));
document.querySelectorAll('.modal').forEach((m) => m.addEventListener('mousedown', (e) => { if (e.target === m) closeModals(); }));

$('#bUndo').onclick = undo;
$('#bRedo').onclick = redo;
$('#bDup').onclick = duplicateSel;
$('#bDel').onclick = deleteSel;
$('#bCopy').onclick = async () => {
  if (!state.tpl) return;
  await navigator.clipboard.writeText(state.tpl.serialize());
  toast('Mallen är kopierad');
};
$('#bSave').onclick = () => state.tpl && download();
$('#bSql').onclick = () => {
  if (!state.tpl) return;
  const v = state.sql ?? { name: state.name, pgm: state.tpl.kind === 'overlay' ? 'mall' : '', ftg: lastSql.ftg, sp: lastSql.sp };
  $('#sqlName').value = v.name; $('#sqlPgm').value = v.pgm; $('#sqlFtg').value = v.ftg; $('#sqlSprak').value = v.sp;
  $('#sqlOut').value = sqlText();
  sqlCheck();
  openModal('#mSql');
};
/** Kopiera SQL spärras tills name, pgm och ForetagKod är ifyllda; annars matchar satsen ingen rad. */
function sqlCheck() {
  const miss = [['#sqlName', 'name'], ['#sqlPgm', 'pgm'], ['#sqlFtg', 'ForetagKod']]
    .filter(([s]) => (s === '#sqlFtg' ? !/^\d+$/.test($(s).value.trim()) : !$(s).value.trim()));
  for (const s of ['#sqlName', '#sqlPgm', '#sqlFtg']) $(s).classList.toggle('missing', miss.some(([m]) => m === s));
  $('#bSqlCopy').disabled = miss.length > 0;
  $('#bSqlCopy').title = miss.length ? `Fyll i ${miss.map(([, n]) => n).join(', ')} först.` : '';
}
['#sqlName', '#sqlPgm', '#sqlFtg', '#sqlSprak'].forEach((s) => ($(s).oninput = () => { $('#sqlOut').value = sqlText(); sqlCheck(); }));
// Namnet på en överlagring följer SQL-namnet, så att listan och rapportens överlagringslista stämmer.
$('#sqlName').addEventListener('change', () => { if (state.tpl?.kind === 'overlay') { state.name = $('#sqlName').value; renderInfo(); renderStatus(); } });
$('#bSqlCopy').onclick = async () => { await navigator.clipboard.writeText($('#sqlOut').value); toast('SQL kopierad'); };

$('#selCopy').onchange = (e) => { state.copy = +e.target.value; state.sel = null; state.extra = []; state.focus = null; rebuild(); };
$('#zoom').onchange = (e) => { state.zoom = +e.target.value; zoomBeforeFocus = null; renderPage(); renderStatus(); };
$('#docTabs').addEventListener('click', (e) => { const b = e.target.closest('[data-doc]'); if (b && +b.dataset.doc !== state.active) activate(+b.dataset.doc); });
$('#cPreview').onchange = () => setMode(preview() ? 'preview' : 'design');
$('#modeSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mode]');
  if (b) setMode(b.dataset.mode);
});
$('#bSamples2').onclick = () => $('#bSamples').click();
document.querySelector('.ltabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-pane]');
  if (!b) return;
  document.querySelectorAll('.ltabs button').forEach((x) => x.classList.toggle('on', x === b));
  $('#treePane').style.display = b.dataset.pane === 'tree' ? 'flex' : 'none';
  $('#warnPane').hidden = b.dataset.pane !== 'warn';
});
// Menyer: knappen öppnar, klick utanför eller på ett menyval stänger. Kryssrutor och listor låter menyn vara öppen.
document.addEventListener('click', (e) => {
  const m = e.target.closest('.menu');
  const trigger = m && e.target.closest('.menu > button:not(.main)');
  document.querySelectorAll('.menu.open').forEach((x) => { if (x !== m) x.classList.remove('open'); });
  if (trigger) { m.classList.toggle('open'); return; }
  if (m && e.target.closest('.list button')) m.classList.remove('open');
});
$('#bSaveMain').onclick = () => $('#bSql').click();
$('#ctool').addEventListener('click', (e) => { const b = e.target.closest('[data-align]'); if (b && !b.disabled) align(b.dataset.align); });
const ZOOMS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 4, 6, 8];
function stepZoom(d) {
  const z = state.zoom;
  const next = d > 0 ? ZOOMS.find((v) => v > z + 1e-6) ?? ZOOMS.at(-1) : [...ZOOMS].reverse().find((v) => v < z - 1e-6) ?? ZOOMS[0];
  const r = $('#canvasWrap').getBoundingClientRect();
  zoomAt(next, r.left + r.width / 2, r.top + r.height / 2);
}
$('#zoomIn').onclick = () => stepZoom(1);
$('#zoomOut').onclick = () => stepZoom(-1);
$('#bProjQuick').onclick = () => { if (!state.docs.length) return toast('Öppna en mall först'); if (state.project) saveProject(state.project); else openProjects(); };
$('#page').addEventListener('mousemove', (e) => {
  const r = $('#page').getBoundingClientRect(), z = state.zoom;
  let x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z;
  const fr = focusFrame();
  if (fr) { x -= fr.view.int('x'); y -= fr.view.int('y'); }
  $('#sbPos').textContent = `x ${lenTxt(x)} · y ${lenTxt(y)} ${unitName()}${fr ? ' i ramen' : ''}`;
});
$('#previewRows').oninput = renderPage;
$('#bSamples').onclick = () => {
  $('#sampleText').value = localStorage.getItem(SAMPLE_KEY) || '';
  openModal('#mSamples');
};
$('#bSamplesOk').onclick = () => {
  localStorage.setItem(SAMPLE_KEY, $('#sampleText').value);
  sampleMap = parseSamples($('#sampleText').value);
  closeModals();
  if (!preview()) { $('#cPreview').checked = true; $('#cPreview').onchange(); } else renderPage();
};
['#cGrid', '#cLabels', '#cBg', '#fieldText', '#cChanges'].forEach((s) => ($(s).onchange = renderPage));
$('#cSnap').onchange = renderStatus;
$('#search').oninput = renderTree;
// Visa gömda (strukturen) och Gömda objekt (Visa-menyn) är samma inställning: osynliga fönster och fält och NoName-fält.
for (const id of ['#cTreeInv', '#cInv']) $(id).onchange = (e) => { $('#cTreeInv').checked = $('#cInv').checked = e.target.checked; renderTree(); renderPage(); };
$('#cExplode').onchange = () => { renderPage(); renderStatus(); };
$('#tree').onclick = (e) => {
  const t = e.target.closest('[data-tw]');
  if (t) { const id = t.dataset.tw; treeOpen.has(id) ? treeOpen.delete(id) : treeOpen.add(id); renderTree(); return; }
  const d = e.target.closest('[data-id]');
  if (!d) return;
  if (d.querySelector(':scope > .tw[data-tw]')) treeOpen.add(d.dataset.id);
  if (e.ctrlKey || e.shiftKey || e.metaKey) { toggleSelect(d.dataset.id); revealOnPage([state.sel, ...state.extra].filter(Boolean)); } else select(d.dataset.id, true);
};
$('#props').addEventListener('click', (e) => { if (e.target.closest('[data-focus]') && state.sel) enterFocus(state.sel); });
// Dubbelklick på en rad fokuserar på dess ram. Första klicket ritar om trädet, så webbläsaren skickar inget
// dblclick; dubbelklicket räknas därför i musnedtrycket, som på sidan.
let lastTreeDown = { t: 0, id: '' };
$('#tree').addEventListener('mousedown', (e) => {
  const d = e.target.closest('[data-id]');
  if (!d || e.button !== 0 || e.target.closest('[data-tw]')) return;
  const dbl = lastTreeDown.id === d.dataset.id && e.timeStamp - lastTreeDown.t < 450;
  lastTreeDown = dbl ? { t: 0, id: '' } : { t: e.timeStamp, id: d.dataset.id };
  if (dbl && !e.ctrlKey && !e.shiftKey && !e.metaKey) { e.preventDefault(); enterFocus(d.dataset.id); }
});
$('#bCrumbExit').onclick = exitFocus;
$('#bTreeFold').onclick = () => { treeOpen.clear(); revealed = [state.sel, ...state.extra].filter(Boolean).join('|'); renderTree(); };
$('#props').addEventListener('click', (e) => { const b = e.target.closest('[data-align]'); if (b && !b.disabled) align(b.dataset.align); });
$('#props').addEventListener('change', onPropChange);
$('#props').addEventListener('click', (e) => {
  const b = e.target.closest('.help');
  const tip = $('#helpTip');
  if (!b) return;
  e.preventDefault(); e.stopPropagation();
  if (!tip.hidden && tip.dataset.for === b.dataset.help) { tip.hidden = true; return; }
  delete tip.dataset.hover;
  tip.textContent = b.dataset.help; tip.dataset.for = b.dataset.help; tip.hidden = false;
  const r = b.getBoundingClientRect(), w = Math.min(280, innerWidth - 16);
  tip.style.width = w + 'px';
  tip.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  tip.style.top = (r.bottom + 6) + 'px';
  const h = tip.offsetHeight;
  if (r.bottom + 6 + h > innerHeight - 8) tip.style.top = (r.top - h - 6) + 'px';
}, true);
document.addEventListener('mousedown', (e) => { if (!e.target.closest('#helpTip, .help')) $('#helpTip').hidden = true; });
// Håll muspekaren över en etikett en stund för att se förklaringen, utan att leta efter ?-knappen.
let helpHover = null;
$('#props').addEventListener('mouseover', (e) => {
  const l = e.target.closest('td.l, .checks label');
  const b = l?.querySelector('.help');
  clearTimeout(helpHover);
  if (!b || e.target.closest('input, select')) return;
  helpHover = setTimeout(() => { if ($('#helpTip').hidden) { b.click(); $('#helpTip').dataset.hover = '1'; } }, 600);
});
$('#props').addEventListener('mouseout', (e) => {
  if (e.relatedTarget && e.target.closest('td.l, .checks label')?.contains(e.relatedTarget)) return;
  clearTimeout(helpHover);
  if ($('#helpTip').dataset.hover) { $('#helpTip').hidden = true; delete $('#helpTip').dataset.hover; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#helpTip').hidden) { $('#helpTip').hidden = true; e.stopPropagation(); } }, true);

// Breddjusterbara sidopaneler: dra i kanten, dubbelklicka för standardbredd.
const PANEL_KEY = 'rtpl-editor:panels';
function setPanels(w) {
  const m = document.querySelector('main');
  if (w.l) m.style.setProperty('--lw', w.l + 'px'); else m.style.removeProperty('--lw');
  if (w.r) m.style.setProperty('--rw', w.r + 'px'); else m.style.removeProperty('--rw');
  // Hopfällda paneler ger ritytan hela bredden. Valet sparas med bredderna.
  m.classList.toggle('lc', !!w.lc); m.classList.toggle('rc', !!w.rc);
  $('#bPanelL').classList.toggle('on', !w.lc); $('#bPanelR').classList.toggle('on', !w.rc);
}
function togglePanel(side) {
  panels = { ...panels, [side + 'c']: !panels[side + 'c'] };
  setPanels(panels); drawRulers();
  try { localStorage.setItem(PANEL_KEY, JSON.stringify(panels)); } catch { /* fullt */ }
}
// Tema: följer systemet tills man väljer själv. Knappen växlar system → mörkt → ljust.
const THEME_KEY = 'rtpl-editor:theme';
const darkMq = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const pick = localStorage.getItem(THEME_KEY) || 'system';
  const dark = pick === 'dark' || (pick === 'system' && darkMq.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#bTheme').title = `Tema: ${{ system: 'som systemet', dark: 'mörkt', light: 'ljust' }[pick]} (klicka för att byta)`;
  $('#bTheme').classList.toggle('on', dark);
  if (state.tpl) drawRulers();
}
$('#bTheme').onclick = () => {
  const next = { system: 'dark', dark: 'light', light: 'system' }[localStorage.getItem(THEME_KEY) || 'system'];
  try { localStorage.setItem(THEME_KEY, next); } catch { /* fullt */ }
  applyTheme(); toast(`Tema: ${{ system: 'som systemet', dark: 'mörkt', light: 'ljust' }[next]}`);
};
darkMq.addEventListener('change', applyTheme);
applyTheme();

$('#bUnit').onclick = () => {
  try { localStorage.setItem(UNIT_KEY, unitMm() ? 'pt' : 'mm'); } catch { /* fullt */ }
  renderUnit(); if (state.tpl) { renderInfo(); renderProps(); drawRulers(); }
};
function renderUnit() { $('#bUnit').textContent = unitName(); $('#bUnit').title = `Linjaler och mått visas i ${unitName() === 'mm' ? 'millimeter' : 'punkter'}. Mallen lagrar alltid pt. Klicka för att byta.`; }
renderUnit();

let panels = readJson(PANEL_KEY) || {};
setPanels(panels);
$('#bPanelL').onclick = () => togglePanel('l');
$('#bPanelR').onclick = () => togglePanel('r');
for (const sp of document.querySelectorAll('.split')) {
  const side = sp.dataset.side;
  sp.addEventListener('pointerdown', (e) => {
    e.preventDefault(); sp.setPointerCapture(e.pointerId); sp.classList.add('on');
    const aside = sp.parentElement, x0 = e.clientX, w0 = aside.getBoundingClientRect().width;
    const move = (ev) => {
      const d = side === 'l' ? ev.clientX - x0 : x0 - ev.clientX;
      panels = { ...panels, [side]: Math.round(Math.max(180, Math.min(640, w0 + d))) };
      setPanels(panels); drawRulers();
    };
    const up = () => { sp.classList.remove('on'); sp.removeEventListener('pointermove', move); sp.removeEventListener('pointerup', up); try { localStorage.setItem(PANEL_KEY, JSON.stringify(panels)); } catch { /* fullt */ } };
    sp.addEventListener('pointermove', move); sp.addEventListener('pointerup', up);
  });
  sp.addEventListener('dblclick', () => { delete panels[side]; setPanels(panels); drawRulers(); try { localStorage.setItem(PANEL_KEY, JSON.stringify(panels)); } catch { /* fullt */ } });
}
$('#page').addEventListener('mousedown', onPageDown);
window.addEventListener('mousemove', onMove);
window.addEventListener('mouseup', onUp);
window.addEventListener('keydown', onKey);
window.addEventListener('beforeunload', (e) => { if (anyDirty()) e.preventDefault(); });

// Klistra in var som helst när ingen ruta har fokus
document.addEventListener('paste', (e) => {
  if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
  const t = e.clipboardData.getData('text');
  if (t && t.startsWith(CLIP_PREFIX)) {
    e.preventDefault();
    try { pasteObjects(JSON.parse(t.slice(CLIP_PREFIX.length))); } catch (err) { toast('Kunde inte klistra in: ' + err.message); }
    return;
  }
  if (t && /^\s*\{?\d+,/.test(t)) { e.preventDefault(); smartOpen(t); }
});
// Dra in fil
document.addEventListener('dragover', (e) => e.preventDefault());
document.addEventListener('drop', async (e) => {
  e.preventDefault();
  const f = e.dataTransfer.files[0];
  if (f) smartOpen(await f.text(), f.name);
});

function openProjects() {
  const r = reportDoc();
  $('#projNameIn').value = state.project || r?.sql?.name || r?.name || state.name || '';
  $('#projSaveRow').hidden = !state.docs.length;
  renderProjects();
  openModal('#mProj');
}
$('#bProj').onclick = openProjects;
$('#bProjSave').onclick = () => { if (saveProject($('#projNameIn').value)) renderProjects(); };
$('#projList').addEventListener('click', onProjectClick);
$('#recent').addEventListener('click', onProjectClick);
$('#resume').addEventListener('click', onProjectClick);

renderAll();
renderProjects();

// ------------------------------------------------------------------ zoom och panorering

function zoomAt(z, cx, cy) {
  const wrap = $('#canvasWrap'), page = $('#page');
  const r = page.getBoundingClientRect(), z0 = state.zoom;
  const px = (cx - r.left) / z0, py = (cy - r.top) / z0;
  setZoom(z); zoomBeforeFocus = null; renderPage(); renderStatus();
  const r2 = page.getBoundingClientRect();
  wrap.scrollLeft += r2.left + px * state.zoom - cx;
  wrap.scrollTop += r2.top + py * state.zoom - cy;
}
function zoomTo(z) {
  const r = $('#canvasWrap').getBoundingClientRect();
  zoomAt(z, r.left + r.width / 2, r.top + r.height / 2);
}
/** Hela sidan, eller ramen i fokusläge, i fönstret. */
function fitPage() {
  const wrap = $('#canvasWrap'), fr = focusFrame();
  const g = fr ? geom(fr) : pageSize();
  setZoom(Math.floor(Math.min((wrap.clientWidth - 60) / g.w, (wrap.clientHeight - 100) / g.h) * 20) / 20);
  zoomBeforeFocus = null; renderPage(); renderStatus();
  requestAnimationFrame(() => {
    if (fr) document.querySelector(`#page [data-id="${CSS.escape(fr.id)}"]`)?.scrollIntoView({ block: 'center', inline: 'center' });
    else { wrap.scrollTop = 0; wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; }
  });
}
/** Anpassa zoomen så att sidans bredd fyller ritytan. Används när en mall öppnas. */
function fitWidth() {
  const wrap = $('#canvasWrap');
  if (!state.tpl || !wrap.clientWidth) return;
  setZoom(Math.min(2, Math.floor(((wrap.clientWidth - 60) / pageSize().w) * 20) / 20));
  zoomBeforeFocus = null; renderPage(); renderStatus();
  requestAnimationFrame(() => { wrap.scrollTop = 0; wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2; });
}

let pan = null;
$('#canvasWrap').addEventListener('mousedown', (e) => {
  if (!(e.button === 1 || (e.button === 0 && document.body.classList.contains('space')))) return;
  const wrap = $('#canvasWrap');
  pan = { x: e.clientX, y: e.clientY, sl: wrap.scrollLeft, st: wrap.scrollTop };
  document.body.classList.add('panning');
  e.preventDefault(); e.stopPropagation();
}, true);
window.addEventListener('mousemove', (e) => {
  if (!pan) return;
  const wrap = $('#canvasWrap');
  wrap.scrollLeft = pan.sl - (e.clientX - pan.x);
  wrap.scrollTop = pan.st - (e.clientY - pan.y);
});
window.addEventListener('mouseup', () => { if (pan) { pan = null; document.body.classList.remove('panning'); } });
window.addEventListener('keyup', (e) => { if (e.code === 'Space') document.body.classList.remove('space'); });
window.addEventListener('blur', () => document.body.classList.remove('space'));
$('#canvasWrap').addEventListener('wheel', (e) => {
  if (!state.tpl || !(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  zoomAt(state.zoom * Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
}, { passive: false });

// ------------------------------------------------------------------ smarta guider och mått

function unionGeom(items) {
  const gs = items.map(geom);
  const x = Math.min(...gs.map((g) => g.x)), y = Math.min(...gs.map((g) => g.y));
  return { x, y, w: Math.max(...gs.map((g) => g.x + g.w)) - x, h: Math.max(...gs.map((g) => g.y + g.h)) - y };
}
/** Linjer att fästa mot: kanter och mittlinjer på andra synliga objekt i samma ram, plus sidan. */
function guideData(moving) {
  const movingSet = new Set(moving.flatMap(subtree));
  const onlyFrames = moving.every((m) => m.kind === 'frame');
  const frames = new Set(moving.map(frameOf));
  const showInv = $('#cInv').checked;
  const others = state.items.filter((o) => !movingSet.has(o) && inFocus(o)
    && (onlyFrames ? o.kind === 'frame' : frames.has(frameOf(o)))
    && (showInv || !isHidden(o)) && (showNoName() || !isPlaceholder(o)));
  const ps = pageSize();
  const boxes = [...others.map(geom), { x: 0, y: 0, w: ps.w, h: ps.h }];
  const xs = [], ys = [];
  for (const b of boxes) { xs.push(b.x, b.x + b.w / 2, b.x + b.w); ys.push(b.y, b.y + b.h / 2, b.y + b.h); }
  const parent = moving[0].parent;
  return { xs, ys, sibs: others.filter((o) => o.parent === parent).map(geom) };
}
function bestSnap(edges, cands, thr) {
  let best = null;
  for (const e of edges) for (const c of cands) {
    const d = c - e;
    if (Math.abs(d) <= thr && (!best || Math.abs(d) < Math.abs(best.d))) best = { d, at: c };
  }
  return best;
}
/** Närmaste granne åt varje håll bland syskonen, och avståndet dit. */
function gaps(b, sibs) {
  let L = null, R = null, T = null, B = null;
  for (const o of sibs) {
    const vov = o.y < b.y + b.h && o.y + o.h > b.y, hov = o.x < b.x + b.w && o.x + o.w > b.x;
    if (vov && o.x + o.w <= b.x && (!L || o.x + o.w > L.x + L.w)) L = o;
    if (vov && o.x >= b.x + b.w && (!R || o.x < R.x)) R = o;
    if (hov && o.y + o.h <= b.y && (!T || o.y + o.h > T.y + T.h)) T = o;
    if (hov && o.y >= b.y + b.h && (!B || o.y < B.y)) B = o;
  }
  const midY = (o) => (Math.max(o.y, b.y) + Math.min(o.y + o.h, b.y + b.h)) / 2;
  const midX = (o) => (Math.max(o.x, b.x) + Math.min(o.x + o.w, b.x + b.w)) / 2;
  const out = [];
  if (L) out.push({ h: true, a: L.x + L.w, b: b.x, at: midY(L) });
  if (R) out.push({ h: true, a: b.x + b.w, b: R.x, at: midY(R) });
  if (T) out.push({ h: false, a: T.y + T.h, b: b.y, at: midX(T) });
  if (B) out.push({ h: false, a: b.y + b.h, b: B.y, at: midX(B) });
  return out.filter((m) => m.b - m.a <= 120);
}
function drawGuides(guides, box, sibs) {
  const page = $('#page'), z = state.zoom;
  page.querySelectorAll('.guide, .measure').forEach((x) => x.remove());
  for (const [o, at] of guides) {
    const d = document.createElement('div');
    d.className = 'guide ' + o;
    d.style[o === 'v' ? 'left' : 'top'] = at * z + 'px';
    page.appendChild(d);
  }
  if (!box || !sibs || !$('#cGuides').checked) return;
  for (const m of gaps(box, sibs)) {
    const d = document.createElement('div');
    d.className = 'measure ' + (m.h ? 'h' : 'v');
    if (m.h) Object.assign(d.style, { left: m.a * z + 'px', top: m.at * z + 'px', width: (m.b - m.a) * z + 'px' });
    else Object.assign(d.style, { top: m.a * z + 'px', left: m.at * z + 'px', height: (m.b - m.a) * z + 'px' });
    const l = document.createElement('span'); l.textContent = Math.round(m.b - m.a);
    d.appendChild(l); page.appendChild(d);
  }
}
/** Origo för koordinater som visas: ramens hörn i fokusläge, annars sidan. */
function coordOrigin() {
  const fr = focusFrame();
  return fr ? { x: fr.view.int('x'), y: fr.view.int('y') } : { x: 0, y: 0 };
}
function showDragInfo(text, x, y) {
  let el = $('#dragInfo');
  if (!el) { el = document.createElement('div'); el.id = 'dragInfo'; $('#page').appendChild(el); }
  el.textContent = text;
  el.style.left = x * state.zoom + 'px';
  el.style.top = Math.max(0, y * state.zoom - 20) + 'px';
}

// ------------------------------------------------------------------ noder: flytta, kopiera, ordning

const viewOf = (node, kind) => new (kind === 'frame' ? FrameView : kind === 'window' ? WindowView : FieldView)(node, state.tpl.version);
/** Flyttar en nod och allt under den, eftersom koordinaterna är absoluta på sidan. */
function shiftNode(node, kind, dx, dy) {
  const v = viewOf(node, kind);
  v.set('x', v.int('x') + dx); v.set('y', v.int('y') + dy);
  if (kind === 'frame') v.windows.forEach((w) => shiftNode(w.node, 'window', dx, dy));
  if (kind === 'window') v.fields.forEach((f) => shiftNode(f.node, 'field', dx, dy));
}
function uniqueName(base, used) {
  let n = base + '_kopia', i = 2;
  while (used.has(n)) n = base + '_kopia' + i++;
  used.add(n);
  return n;
}
function selectIds(ids) {
  ids = ids.filter((id) => state.byId.has(id));
  state.sel = ids[0] ?? null; state.extra = ids.slice(1);
  refreshSelection();
}
function appendChildNode(parent, node) {
  const idx = parent.parts.flatMap((p, i) => (p.type === 'node' ? [i] : []));
  if (!idx.length) { parent.parts.push({ type: 'ws', text: '\n' }, { type: 'node', node }); return; }
  const last = idx.at(-1);
  const ws = parent.parts[last - 1]?.type === 'ws' ? parent.parts[last - 1].text : '\n';
  parent.parts.splice(last + 1, 0, { type: 'ws', text: ws }, { type: 'node', node });
}
/** Alt+dra: kopiorna läggs direkt efter originalen och flyttas dit musen släpptes. */
function copyMoved(items, dx, dy) {
  const groups = new Map(), ids = [];
  for (const m of items) {
    const pk = m.path.slice(0, -1).join('.');
    if (!groups.has(pk)) groups.set(pk, []);
    groups.get(pk).push(m);
  }
  for (const list of groups.values()) {
    list.sort((a, b) => a.path.at(-1) - b.path.at(-1));
    list.forEach((m, r) => ids.push(m.kind + ':' + [...m.path.slice(0, -1), m.path.at(-1) + r + 1].join('.')));
  }
  const used = new Map();
  const namesOf = (m) => {
    const pk = m.path.slice(0, -1).join('.');
    if (!used.has(pk)) used.set(pk, new Set((m.parent ? m.parent.children : state.items.filter((x) => x.kind === 'frame')).map((x) => x.view.get('name'))));
    return used.get(pk);
  };
  change(() => {
    for (const m of items) {
      const copy = duplicateNode(m.node);
      shiftNode(copy, m.kind, dx, dy);
      if (m.kind !== 'field') { const v = viewOf(copy, m.kind); v.set('name', uniqueName(v.get('name'), namesOf(m))); }
    }
  }, { structural: true });
  selectIds(ids);
}
/** Lägg överst = sist i föräldern (ritas sist), underst = först. För skrollfönster är ordningen också utskriftsordningen. */
function reorderNode(node, toEnd) {
  const parent = state.parent.get(node);
  removeNode(node);
  const idx = parent.parts.flatMap((p, i) => (p.type === 'node' ? [i] : []));
  if (!idx.length) { parent.parts.push({ type: 'ws', text: '\n' }, { type: 'node', node }); return; }
  if (toEnd) {
    const last = idx.at(-1);
    const ws = parent.parts[last - 1]?.type === 'ws' ? parent.parts[last - 1].text : '\n';
    parent.parts.splice(last + 1, 0, { type: 'ws', text: ws }, { type: 'node', node });
  } else {
    const first = idx[0];
    const ws = parent.parts[first - 1]?.type === 'ws' ? parent.parts[first - 1].text : '\n';
    parent.parts.splice(first, 0, { type: 'node', node }, { type: 'ws', text: ws });
  }
}
function reorderSel(toEnd) {
  const it = state.byId.get(state.sel);
  if (!it) return;
  if (state.extra.length) return toast('Ändra ordningen på ett objekt i taget.');
  if (preview()) return toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.');
  const sibs = it.parent ? it.parent.children : state.items.filter((x) => x.kind === 'frame');
  const i = sibs.indexOf(it), j = toEnd ? sibs.length - 1 : 0;
  if (i === j) return toast(toEnd ? 'Ligger redan överst.' : 'Ligger redan underst.');
  const scroll = it.kind === 'window' && [1, 2].includes(it.view.int('scrollType'));
  change(() => reorderNode(it.node, toEnd), { structural: true });
  select(it.kind + ':' + [...it.path.slice(0, -1), j].join('.'));
  if (scroll) toast('Ordningen styr också i vilken ordning skrollfönstren skrivs ut.');
}

// ------------------------------------------------------------------ kopiera och klistra in objekt

const CLIP_PREFIX = 'rtpl-editor-objekt:1 ';
/** Identifierar mallen som öppnades (inte flikens nummer), så att kopia och original kan kännas igen. */
function docId() {
  let h = 5381;
  for (let i = 0; i < state.original.length; i++) h = ((h << 5) + h + state.original.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36) + ':' + state.original.length;
}
let objClip = null, pasteRun = null;
function clipPayload() {
  const items = topSelection();
  if (!items.length) return null;
  const kind = items[0].kind;
  if (items.some((i) => i.kind !== kind)) { toast('Kopiera objekt av samma slag åt gången.'); return null; }
  return {
    kind, version: state.tpl.version, stamp: Date.now(), doc: docId(), parent: items[0].parent?.id ?? '',
    items: items.map((i) => {
      const o = i.parent ? { x: i.parent.view.int('x'), y: i.parent.view.int('y') } : { x: 0, y: 0 };
      return { text: serialize(i.node), rx: i.view.int('x') - o.x, ry: i.view.int('y') - o.y };
    }),
  };
}
function copySel(cut = false) {
  if (cut && preview()) { toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.'); return null; }
  const p = clipPayload();
  if (!p) return null;
  objClip = p; pasteRun = null;
  navigator.clipboard?.writeText(CLIP_PREFIX + JSON.stringify(p)).catch(() => {});
  const n = p.items.length;
  if (cut) deleteSel(); else toast(`${n} ${n === 1 ? 'objekt kopierat' : 'objekt kopierade'}. Klistra in med Ctrl+V, även i en annan mall.`);
  return p;
}
/** Fält i v26 har två värden till ([10] utfyllnadstecken, [11] fyll till höger). Ramens [0] är versionen. */
function convertVersion(node, kind, from, to) {
  if (kind === 'frame') { const v0 = structure(node).values[0]; if (v0?.kind === 'text') v0.part.raw = String(to); }
  if (kind !== 'field') { for (const c of structure(node).children) convertVersion(c, kind === 'frame' ? 'window' : 'field', from, to); return; }
  if ((from >= 26) === (to >= 26)) return;
  const vals = structure(node).values;
  if (from >= 26) {
    for (const i of [11, 10]) {
      const k = node.parts.indexOf(vals[i].part);
      node.parts.splice(k, node.parts[k + 1]?.type === 'comma' ? 2 : 1);
    }
  } else {
    const k = node.parts.indexOf(vals[10].part);
    node.parts.splice(k, 0, { type: 'text', raw: ' ' }, { type: 'comma' }, { type: 'text', raw: '0' }, { type: 'comma' });
  }
}
function pasteObjects(p) {
  if (!p) return;
  if (!state.tpl) return toast('Öppna en mall först.');
  if (preview()) return toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.');
  const cur = state.byId.get(state.sel);
  let parent = null;
  if (p.kind === 'field') {
    parent = cur?.kind === 'window' ? cur : cur?.kind === 'field' ? cur.parent : null;
    if (!parent) return toast('Markera ett fönster, eller ett fält i det, att klistra in fälten i.');
  } else if (p.kind === 'window') {
    parent = cur ? frameOf(cur) : focusFrame();
    if (!parent) return toast('Markera en ram att klistra in fönstren i.');
  } else if (state.tpl.kind !== 'report') return toast('En överlagrad mall har bara en ram. Klistra in fönster i den i stället.');
  const parentNode = parent ? parent.node : state.tpl.copies[state.copy].node;
  const origin = parent ? { x: parent.view.int('x'), y: parent.view.int('y') } : { x: 0, y: 0 };
  // Klistrar man in där originalen ligger hamnar kopian förskjuten, och lite till för varje ny inklistring.
  const key = `${p.stamp}|${docId()}|${parent?.id ?? ''}`;
  const samePlace = p.doc === docId() && (parent?.id ?? '') === p.parent;
  pasteRun = pasteRun?.key === key ? { key, n: pasteRun.n + 1 } : { key, n: samePlace ? 1 : 0 };
  const off = 12 * pasteRun.n;
  const existing = parent ? parent.children : state.items.filter((x) => x.kind === 'frame');
  const names = new Set(existing.map((x) => x.view.get('name')));
  const base = parent ? parent.path : [];
  const ids = p.items.map((_, i) => p.kind + ':' + [...base, existing.length + i].join('.'));
  change(() => {
    for (const item of p.items) {
      const node = structure(parse(item.text)).children[0];
      if (!node) throw new Error('Urklippet innehåller ingen mallnod.');
      convertVersion(node, p.kind, p.version, state.tpl.version);
      const v = viewOf(node, p.kind);
      shiftNode(node, p.kind, origin.x + item.rx + off - v.int('x'), origin.y + item.ry + off - v.int('y'));
      if (p.kind !== 'field' && names.has(v.get('name'))) v.set('name', uniqueName(v.get('name'), names));
      else names.add(v.get('name'));
      appendChildNode(parentNode, node);
    }
  }, { structural: true });
  selectIds(ids);
  if (p.version !== state.tpl.version) toast(`Inklistrat och omräknat från version ${p.version} till ${state.tpl.version}.`);
}
const typingNow = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || String(window.getSelection()) !== '';
document.addEventListener('copy', (e) => {
  if (typingNow() || !state.tpl || !state.sel) return;
  const p = copySel();
  if (!p) return;
  e.clipboardData.setData('text/plain', CLIP_PREFIX + JSON.stringify(p));
  e.preventDefault();
});
document.addEventListener('cut', (e) => {
  if (typingNow() || !state.tpl || !state.sel) return;
  if (preview()) return toast('Förhandsvisningen är skrivskyddad. Stäng den för att redigera.');
  const p = clipPayload();
  if (!p) return;
  objClip = p; pasteRun = null;
  e.clipboardData.setData('text/plain', CLIP_PREFIX + JSON.stringify(p));
  e.preventDefault();
  deleteSel();
});

// ------------------------------------------------------------------ tangentbordsnavigering

function stepSel(d) {
  const it = state.byId.get(state.sel), fr = focusFrame();
  let list = it ? (it.parent ? it.parent.children : state.items.filter((x) => x.kind === 'frame' && inFocus(x)))
    : fr ? fr.children : state.items.filter((x) => x.kind === 'frame');
  list = list.filter((x) => x === it || ((!isHidden(x) || $('#cInv').checked) && (!isPlaceholder(x) || showNoName())));
  if (!list.length) return;
  const i = it ? list.indexOf(it) : -1;
  select(list[(i + d + list.length) % list.length].id, true);
}
function focusName() {
  const it = state.byId.get(state.sel);
  if (!it || state.extra.length) return;
  const key = it.kind === 'field' && it.view.isFixedText ? 'prompt' : 'name';
  const el = $(`#props [data-k="${key}"]`);
  if (el) { el.focus(); el.select?.(); }
}
$('#props').addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && /INPUT|SELECT/.test(e.target.tagName)) { e.target.blur(); e.stopPropagation(); }
});

// ------------------------------------------------------------------ högerklicksmeny

function hideCtx() { $('#ctx').classList.remove('open'); }
function openCtx(e) {
  if (!state.tpl) return;
  e.preventDefault();
  const el = e.target.closest('[data-id]');
  const stack = e.currentTarget.id === 'page' ? stackAt(e.clientX, e.clientY) : [];
  if (el && !stack.some((x) => isSelected(x.id)) && !isSelected(el.dataset.id)) select(stack[0]?.id ?? el.dataset.id);
  const it = state.byId.get(state.sel), n = topSelection().length, one = !!it && !state.extra.length;
  const under = stack.length > 1 ? ['-', ...stack.slice(0, 8).map((x) => [`${isSelected(x.id) ? '✓ ' : ''}${stackName(x)}`, '', () => select(x.id), true])] : [];
  const fr = it ? frameOf(it) : null;
  const entries = [
    ['Duplicera', 'Ctrl+D', duplicateSel, one],
    ['Kopiera', 'Ctrl+C', () => copySel(), n > 0],
    ['Klipp ut', 'Ctrl+X', () => copySel(true), n > 0],
    ['Klistra in', 'Ctrl+V', () => pasteObjects(objClip), !!objClip],
    ['Ta bort', 'Delete', deleteSel, n > 0],
    '-',
    ['Lägg överst', 'Ctrl+Shift+↑', () => reorderSel(true), one],
    ['Lägg underst', 'Ctrl+Shift+↓', () => reorderSel(false), one],
    '-',
    ['Byt namn', 'F2', focusName, one],
    ['Markera alla på samma nivå', 'Ctrl+A', selectSiblings, true],
    state.focus ? ['Lämna ramen', 'Esc', exitFocus, true] : ['Redigera bara ramen', 'dubbelklick', () => enterFocus(fr.id), !!fr],
    '-',
    ['Anpassa sidan', 'Ctrl+0', fitPage, true],
    ...under,
  ];
  const box = $('#ctx');
  box.replaceChildren(...entries.map((x) => {
    if (x === '-') return document.createElement('hr');
    const [label, kb, fn, on] = x;
    const b = document.createElement('button');
    b.innerHTML = `${esc(label)}<span class="kb">${esc(kb)}</span>`;
    b.disabled = !on;
    b.onclick = () => { hideCtx(); fn(); };
    return b;
  }));
  box.classList.add('open');
  const w = box.offsetWidth, h = box.offsetHeight;
  box.style.left = Math.min(e.clientX, innerWidth - w - 4) + 'px';
  box.style.top = Math.min(e.clientY, innerHeight - h - 4) + 'px';
}
$('#page').addEventListener('contextmenu', openCtx);
$('#tree').addEventListener('contextmenu', openCtx);
// Tangentbord i trädet: pilar flyttar markeringen, höger/vänster fäller ut och ihop, Enter visar på sidan.
$('#tree').addEventListener('keydown', (e) => {
  if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Enter', 'Home', 'End'].includes(e.key) || e.ctrlKey || e.altKey) return;
  e.preventDefault(); e.stopPropagation();
  const rows = [...$('#tree').querySelectorAll('[data-id]')];
  if (!rows.length) return;
  let i = rows.findIndex((r) => r.dataset.id === state.sel);
  const it = state.byId.get(state.sel);
  if (e.key === 'ArrowDown') i = Math.min(rows.length - 1, i + 1);
  else if (e.key === 'ArrowUp') i = Math.max(0, i - 1);
  else if (e.key === 'Home') i = 0;
  else if (e.key === 'End') i = rows.length - 1;
  else if (e.key === 'ArrowRight' && it && it.kind !== 'field' && it.children.length) {
    if (!treeOpen.has(it.id)) { treeOpen.add(it.id); renderTree(); return; }
    i = Math.min(rows.length - 1, i + 1);
  } else if (e.key === 'ArrowLeft' && it) {
    if (treeOpen.has(it.id)) { treeOpen.delete(it.id); renderTree(); return; }
    if (it.parent) { select(it.parent.id); return; }
    return;
  } else if (e.key === 'Enter') { if (state.sel) revealOnPage([state.sel]); return; }
  if (i < 0) i = 0;
  select(rows[i].dataset.id);
  revealOnPage([rows[i].dataset.id]);
});
document.addEventListener('mousedown', (e) => { if (!e.target.closest('#ctx')) hideCtx(); });
$('#canvasWrap').addEventListener('scroll', () => { hideCtx(); drawRulers(); });
window.addEventListener('resize', () => drawRulers());

// ------------------------------------------------------------------ linjaler

let mouseAt = null;
$('#canvasWrap').addEventListener('mousemove', (e) => { mouseAt = { x: e.clientX, y: e.clientY }; drawRulers(); });
$('#canvasWrap').addEventListener('mouseleave', () => { mouseAt = null; drawRulers(); });
$('#cRulers').onchange = () => drawRulers();
function drawRulers() {
  const on = $('#cRulers').checked && !!state.tpl;
  document.body.classList.toggle('rulers', on);
  if (!on) return;
  const stage = $('#stage'), page = $('#page');
  const sr = stage.getBoundingClientRect(), pr = page.getBoundingClientRect();
  const z = state.zoom, dpr = window.devicePixelRatio || 1, R = 18;
  const css = getComputedStyle(document.documentElement);
  const muted = css.getPropertyValue('--muted').trim() || '#777', line = css.getPropertyValue('--line2').trim() || '#ccc';
  const o = coordOrigin();
  const sel = selection().length ? unionGeom(selection()) : null;
  // Minsta streck minst 5 px isär, siffror minst 45 px isär.
  // Linjalen räknar i vald enhet: zu är pixlar per enhet.
  const k = unitMm() ? MM : 1, zu = z / k;
  const STEPS = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000];
  const minor = STEPS.find((s) => s * zu >= 5) ?? 1000, label = STEPS.find((s) => s * zu >= 45) ?? 1000;
  for (const horiz of [true, false]) {
    const cv = horiz ? $('#rulerTop') : $('#rulerLeft');
    const len = Math.max(0, horiz ? sr.width - R : sr.height - R);
    const W = horiz ? len : R, H = horiz ? R : len;
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    // Pixelposition längs linjalen för en koordinat i pt, relativt origo.
    const base = (horiz ? pr.left - sr.left : pr.top - sr.top) - R + (horiz ? o.x : o.y) * z;
    const at = (u) => base + u * zu;
    if (sel) {
      c.fillStyle = 'rgba(47,111,214,.16)';
      const a = base + (horiz ? sel.x - o.x : sel.y - o.y) * z, b = (horiz ? sel.w : sel.h) * z;
      if (horiz) c.fillRect(a, 0, b, R); else c.fillRect(0, a, R, b);
    }
    c.strokeStyle = line; c.fillStyle = muted; c.font = '9px "Segoe UI", sans-serif'; c.lineWidth = 1;
    const from = Math.floor(-base / zu / minor) * minor, to = (len - base) / zu;
    c.beginPath();
    for (let pt = from; pt <= to; pt += minor) {
      const p = Math.round(at(pt)) + 0.5;
      const t = pt % label === 0 ? R : pt % (minor * 5) === 0 ? 7 : 4;
      if (horiz) { c.moveTo(p, R); c.lineTo(p, R - t); } else { c.moveTo(R, p); c.lineTo(R - t, p); }
    }
    c.stroke();
    for (let pt = Math.ceil(from / label) * label; pt <= to; pt += label) {
      const p = at(pt);
      if (horiz) c.fillText(String(pt), p + 3, 9);
      else { c.save(); c.translate(9, p + 3); c.rotate(-Math.PI / 2); c.textAlign = 'right'; c.fillText(String(pt), 0, 0); c.restore(); }
    }
    if (mouseAt) {
      const p = horiz ? mouseAt.x - sr.left - R : mouseAt.y - sr.top - R;
      c.strokeStyle = '#e0339c'; c.beginPath();
      if (horiz) { c.moveTo(p + 0.5, 0); c.lineTo(p + 0.5, R); } else { c.moveTo(0, p + 0.5); c.lineTo(R, p + 0.5); }
      c.stroke();
    }
  }
}

// ------------------------------------------------------------------ kortkommandon

const SHORTCUTS = [
  ['Markera', [['Klick', 'Markera det minsta under muspekaren'], ['Klick igen', 'Nästa objekt under, t.ex. ramen bakom'], ['Ctrl+klick, Shift+klick', 'Lägg till eller ta bort'], ['Dra på tom yta', 'Markera allt inom rutan'],
    ['Ctrl+A', 'Alla på samma nivå'], ['Tab, Shift+Tab', 'Nästa eller föregående objekt'], ['Esc', 'Avmarkera, sedan lämna ramen']]],
  ['Flytta och ändra', [['Dra', 'Flytta, fäster mot andra objekt'], ['Shift+dra', 'Bara vågrätt eller lodrätt'], ['Alt+dra', 'Dra ut en kopia'],
    ['Ctrl under draget', 'Dra fritt utan att fästa'], ['Pilar, Shift+pilar', 'Flytta 1 eller 10 pt'], ['Handtaget nere till höger', 'Ändra storlek'],
    ['F2, Enter', 'Byt namn eller text'], ['Ctrl+Shift+↑, ↓', 'Lägg överst eller underst']]],
  ['Redigera', [['Ctrl+Z, Ctrl+Y', 'Ångra, gör om'], ['Ctrl+C, X, V', 'Kopiera, klipp ut, klistra in, även mellan mallar'], ['Ctrl+D', 'Duplicera'],
    ['Delete', 'Ta bort'], ['Högerklick', 'Meny för det markerade'], ['Dubbelklick på en ram', 'Redigera bara den ramen']]],
  ['Visa', [['Mellanslag+dra, mittenknappen', 'Panorera'], ['Ctrl+hjul', 'Zooma mot markören'], ['Ctrl+0', 'Anpassa sidan'], ['Ctrl+1', '100 %'],
    ['Ctrl++, Ctrl+-', 'Zooma in eller ut'], ['Alt+1, Alt+2, Alt+3', 'Design, förhandsvisning, kod'], ['N (i kodläget)', 'Nästa ändring'], ['Ctrl+B, Ctrl+Alt+B', 'Dölj eller visa vänster, höger panel'], ['Ctrl+K', 'Sök åtgärd eller objekt'], ['Pilar i trädet', 'Gå mellan objekt, höger/vänster fäller ut och ihop'], ['?', 'Den här listan']]],
  ['Arkiv', [['Ctrl+S', 'Spara projekt'], ['Ctrl+V', 'Öppna en mall från urklipp']]],
];
function openKeys() {
  $('#keysBody').innerHTML = SHORTCUTS.map(([h, rows]) => `<h3>${esc(h)}</h3>` + rows.map(([k, d]) => `<div><span>${esc(d)}</span><kbd>${esc(k)}</kbd></div>`).join('')).join('');
  openModal('#mKeys');
}
$('#bKeys').onclick = openKeys;

// ------------------------------------------------------------------ kommandopalett (Ctrl+K)

/** Kryssa i eller ur en visningsinställning, som om användaren klickat. */
function flip(sel) { const c = $(sel); c.checked = !c.checked; c.dispatchEvent(new Event('change', { bubbles: true })); }
function commands() {
  const t = !!state.tpl, n = topSelection().length, one = !!state.sel && !state.extra.length;
  const acts = [
    ['Arkiv', 'Klistra in mall', 'Ctrl+V', () => openPaste('main'), true],
    ['Arkiv', 'Öppna fil', '', () => $('#fileIn').click(), true],
    ['Arkiv', 'Lägg till överlagring', '', () => openPaste('overlay'), t],
    ['Arkiv', 'Spara: SQL för databasen', '', () => $('#bSql').click(), t],
    ['Arkiv', 'Spara: kopiera mall', '', () => $('#bCopy').click(), t],
    ['Arkiv', 'Spara: ladda ner .rtpl', '', () => $('#bSave').click(), t],
    ['Arkiv', 'Spara projekt', 'Ctrl+S', () => $('#bProjQuick').click(), state.docs.length > 0],
    ['Redigera', 'Ångra', 'Ctrl+Z', undo, t && state.undo.length > 0],
    ['Redigera', 'Gör om', 'Ctrl+Y', redo, t && state.redo?.length > 0],
    ['Redigera', 'Duplicera', 'Ctrl+D', duplicateSel, one],
    ['Redigera', 'Ta bort', 'Delete', deleteSel, n > 0],
    ['Redigera', 'Byt namn', 'F2', focusName, one],
    ['Redigera', 'Markera alla på samma nivå', 'Ctrl+A', selectSiblings, t],
    ...[['left', 'Justera vänster'], ['hcenter', 'Centrera vågrätt'], ['right', 'Justera höger'], ['top', 'Justera topp'], ['vcenter', 'Centrera lodrätt'], ['bottom', 'Justera botten']]
      .map(([k, l]) => ['Justera', l, '', () => align(k), n >= 2]),
    ['Justera', 'Fördela vågrätt', '', () => align('distH'), n >= 3],
    ['Justera', 'Fördela lodrätt', '', () => align('distV'), n >= 3],
    ['Läge', 'Design', 'Alt+1', () => setMode('design'), t],
    ['Läge', 'Förhandsvisning', 'Alt+2', () => setMode('preview'), t],
    ['Läge', 'Kod', 'Alt+3', () => setMode('code'), t],
    ['Visa', 'Anpassa sidan', 'Ctrl+0', fitPage, t],
    ['Visa', 'Anpassa till sidbredd', '', fitWidth, t],
    ['Visa', 'Visa eller dölj strukturpanelen', 'Ctrl+B', () => togglePanel('l'), true],
    ['Visa', 'Visa eller dölj egenskapspanelen', 'Ctrl+Alt+B', () => togglePanel('r'), true],
    ['Visa', 'Byt tema (system, mörkt, ljust)', '', () => $('#bTheme').click(), true],
    ['Visa', 'Rutnät', '', () => flip('#cGrid'), t],
    ['Visa', 'Fäst mot rutnät', '', () => flip('#cSnap'), t],
    ['Visa', 'Linjaler', '', () => flip('#cRulers'), t],
    ['Visa', 'Visa ändringar', '', () => flip('#cChanges'), t],
    ['Visa', 'Gömda objekt', '', () => flip('#cInv'), t],
    ['Visa', 'Linjaler i mm eller pt', '', () => $('#bUnit')?.click(), t],
    ['Hjälp', 'Kortkommandon', '?', openKeys, true],
  ].map(([g, label, kb, fn, on]) => ({ g, label, kb, fn, on }));
  const kindSv = { frame: 'Ram', window: 'Fönster', field: 'Fält' };
  const objs = t ? state.items.filter((it) => !isPlaceholder(it)).map((it) => ({
    g: kindSv[it.kind], label: itemLabel(it), kb: it.kind === 'field' ? it.parent?.view.get('name') ?? '' : '',
    fn: () => { if (state.focus && !inFocus(it)) exitFocus(); select(it.id, true); }, on: true,
  })) : [];
  return [...acts, ...objs];
}
let cmdItems = [], cmdAt = 0;
function renderCmd() {
  const q = $('#cmdIn').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  cmdItems = commands().filter((c) => q.every((w) => `${c.g} ${c.label} ${c.kb}`.toLowerCase().includes(w))).slice(0, 60);
  cmdAt = Math.max(0, Math.min(cmdAt, cmdItems.length - 1));
  $('#cmdList').innerHTML = cmdItems.length ? cmdItems.map((c, i) => `<button data-cmd="${i}" class="${i === cmdAt ? 'on' : ''}"${c.on ? '' : ' disabled'}><span class="g">${esc(c.g)}</span>${esc(c.label)}<span class="kb">${esc(c.kb)}</span></button>`).join('')
    : '<p class="muted" style="margin:6px 8px">Inget hittades</p>';
  $('#cmdList .on')?.scrollIntoView({ block: 'nearest' });
}
function runCmd(i) { const c = cmdItems[i]; if (!c?.on) return; closeModals(); c.fn(); }
function openCmd() { $('#cmdIn').value = ''; cmdAt = 0; renderCmd(); openModal('#mCmd'); $('#cmdIn').focus(); }
$('#cmdIn').addEventListener('input', () => { cmdAt = 0; renderCmd(); });
$('#cmdIn').addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const d = e.key === 'ArrowDown' ? 1 : -1;
    for (let k = 1; k <= cmdItems.length; k++) { const j = (cmdAt + d * k + cmdItems.length * 2) % cmdItems.length; if (cmdItems[j].on) { cmdAt = j; break; } }
    renderCmd();
  } else if (e.key === 'Enter') { e.preventDefault(); runCmd(cmdAt); }
});
$('#cmdList').addEventListener('click', (e) => { const b = e.target.closest('[data-cmd]'); if (b) runCmd(+b.dataset.cmd); });
$('#mCmd').addEventListener('mousedown', (e) => { if (e.target.id === 'mCmd') closeModals(); });

// ------------------------------------------------------------------ API för skript och AI-agenter

/**
 * window.rtplEditor: styr editorn exakt från konsolen, ett skript eller en AI-agent i webbläsaren
 * (t.ex. Claude i Chrome) i stället för att klicka och dra. Alla ändringar går att ångra som vanligt.
 * Objekt identifieras med id: 'frame:0', 'window:0.2', 'field:0.2.5' (index i ram, fönster, fält),
 * eller 'header' för mallhuvudet. Id:n räknas om när objekt läggs till eller tas bort: hämta dem igen med find().
 */
(() => {
  const FONT_KEYS = new Set(['face', 'size', 'bold', 'italic', 'underline', 'color']);
  const need = () => { if (!state.tpl) throw new Error('Ingen mall är öppen. Anropa rtplEditor.open(text) först.'); };
  const item = (id) => {
    need();
    const it = state.byId.get(id);
    if (!it) throw new Error(`Hittar inget objekt med id ${id}. Hämta aktuella id:n med rtplEditor.find().`);
    return it;
  };
  const val = (v, k) => { try { return v.get(k) ?? ''; } catch { return ''; } };
  const kindSv = (it) => it.kind === 'frame' ? 'ram' : it.kind === 'window' ? 'fönster' : it.view.isFixedText ? 'fast text' : it.view.isBitmap ? 'bitmapp' : 'datafält';
  const brief = (it) => {
    const v = it.view, g = realGeom(it);
    const o = { id: it.id, kind: it.kind, type: kindSv(it), name: val(v, 'name'), prompt: val(v, 'prompt') };
    if (it.kind === 'field') o.table = val(v, 'table');
    return { ...o, x: g.x, y: g.y, width: g.w, height: g.h, parent: it.parent?.id ?? null, children: it.children.map((c) => c.id) };
  };
  /**
   * Ledtexten till ett datafält: närmaste fasta text i samma fönster som står på samma rad (y inom 3 pt)
   * och slutar högst 40 pt till vänster om fältet. Gömda fält får ingen. Formatet kopplar inte ihop dem, så det är en gissning på läget.
   */
  const labelOf = (it) => {
    if (it.kind !== 'field' || it.view.isFixedText || !it.parent || isHidden(it)) return null;
    const g = realGeom(it);
    let best = null, bestGap = Infinity;
    for (const f of it.parent.children) {
      if (!f.view.isFixedText || !f.view.get('prompt').trim() || isHidden(f)) continue;
      const h = realGeom(f), gap = g.x - (h.x + h.w);
      if (Math.abs(h.y - g.y) <= 3 && gap >= -2 && gap <= 40 && gap < bestGap) { best = f; bestGap = gap; }
    }
    return best;
  };
  /** Mallhuvud, ramar, fönster och fält i dokumentordning, med egenskaper och typsnitt, för diff per objekt. */
  const objectList = (tpl) => {
    const out = [];
    if (tpl.header) { const props = readProps(tpl.header, HEADER_PROPS); out.push({ id: 'header', type: 'mallhuvud', text: '', props, sig: 'header' + JSON.stringify(props) }); }
    const frames = tpl.kind === 'overlay' ? [tpl.overlayFrame] : (tpl.copies[Math.min(state.copy, tpl.copies.length - 1)]?.frames ?? []);
    const add = (kind, view, path, parent) => {
      const it = { id: `${kind}:${path.join('.')}`, kind, view, path, parent, children: [] };
      const props = readProps(view, propList(it));
      // Fast text: length och isLinked är bredd och höjd i pt, så de visas med namnen width och height.
      if (kind === 'field' && view.isFixedText) { props.width = props.length; props.height = props.isLinked; delete props.length; delete props.isLinked; }
      if (kind !== 'frame') { const f = fontCss(view.font); Object.assign(props, { face: f.face, size: f.size, bold: f.bold, italic: f.italic, underline: f.underline, color: f.color }); }
      const v = view, text = kind === 'field' ? (v.isFixedText ? v.get('prompt') : `${v.get('table')}.${v.get('name')}`) : v.get('name');
      out.push({ id: it.id, type: kindSv(it), text, props, sig: kind + JSON.stringify(props) });
      return it;
    };
    frames.forEach((fr, fi) => { const f = add('frame', fr, [fi], null); fr.windows.forEach((w, wi) => { const wv = add('window', w, [fi, wi], f); w.fields.forEach((fl, li) => add('field', fl, [fi, wi, li], wv)); }); });
    return out;
  };
  /** De andra öppna överlagrade mallarnas objekt, bara för läsning. id får suffixet @index (mallens index i docs()). */
  const overlayItems = () => {
    const out = [];
    state.docs.forEach((d, di) => {
      if (di === state.active || d.tpl?.kind !== 'overlay') return;
      const name = d.name || d.fileName || `mall ${di}`;
      const mk = (kind, view, path, parent) => { const it = { id: `${kind}:${path.join('.')}@${di}`, kind, view, node: view.node, path, parent, children: [], doc: name }; parent?.children.push(it); out.push(it); return it; };
      const fr = d.tpl.overlayFrame, f = mk('frame', fr, [0], null);
      fr.windows.forEach((w, wi) => { const wv = mk('window', w, [0, wi], f); w.fields.forEach((fl, li) => mk('field', fl, [0, wi, li], wv)); });
    });
    return out;
  };
  /** För fast text: textens uppmätta bredd, fältets bredd och om texten får plats (1 pt tolerans, som varningen). */
  const fitInfo = (it) => {
    if (it.kind !== 'field' || !it.view.isFixedText) return {};
    const tw = Math.round(textWidth(it.view.get('prompt'), fontCss(it.view.font)) * 10) / 10, fw = it.view.int('length');
    return { textWidth: tw, fieldWidth: fw, fits: tw <= fw + 1 };
  };
  const geomOf = (it) => { const g = realGeom(it); return { x: g.x, y: g.y, width: g.w, height: g.h }; };
  /**
   * Delar en lång text i sidor på högst 900 tecken, eftersom verktyg kapar svar runt 1 000 tecken.
   * Sista raden säger vilken sida det är och hur nästa hämtas.
   */
  const paged = (lines, page, next) => {
    const pages = [[]];
    let len = 0;
    for (const l of lines) {
      const line = l.length > 880 ? l.slice(0, 877) + '…' : l;
      if (len + line.length + 1 > 860 && pages.at(-1).length) { pages.push([]); len = 0; }
      pages.at(-1).push(line); len += line.length + 1;
    }
    const n = num('page', page ?? 1, 1);
    if (n > pages.length) throw new Error(`Det finns ${pages.length} sidor.`);
    const out = pages[n - 1].join('\n');
    return pages.length === 1 ? out : `${out}\n(sida ${n} av ${pages.length}${n < pages.length ? `, nästa: ${next(n + 1)}` : ''})`;
  };
  /** Kör en ändring och ger varningarna som tillkom (som text, ur warnings()). Inuti batch tomt: mellanlägen räknas inte. */
  const withNewWarnings = (fn) => {
    if (batching) { fn(); return []; }
    // Svaren från set och move har varningarna som text; hela objekten finns i warnings().
    const msgs = () => api.warnings().map((w) => w.message);
    const before = new Set(msgs());
    fn();
    return msgs().filter((w) => !before.has(w));
  };
  const propList = (it) => it === 'header' ? HEADER_PROPS : it.kind === 'frame' ? FRAME_PROPS : it.kind === 'window' ? WINDOW_PROPS : fieldProps(it.view);
  const viewFor = (id) => (id === 'header' ? (need(), state.tpl.header ?? (() => { throw new Error('En överlagrad mall har inget mallhuvud.'); })()) : item(id).view);
  const readProps = (view, list) => {
    const o = {};
    for (const [k, , t] of list) {
      try { o[k] = t === 'yn' ? view.bool(k) : t === 'b01' ? !!view.int(k) : t === 'int' || t === 'enum' ? view.int(k) : view.get(k); } catch { /* finns inte i versionen */ }
    }
    return o;
  };
  /** Ändring som kastar fel i stället för att visa en toast, så att anroparen ser vad som gick fel. */
  const edit = (fn, structural = false) => {
    need();
    if (preview()) throw new Error('Förhandsvisningen är skrivskyddad. Anropa rtplEditor.preview(false) först.');
    if (batching) { fn(); editCount++; if (structural) load(state.tpl.serialize()); else renderAll(); return; }
    const redo = state.redo;
    snapshot();
    // Vid fel läses ögonblicksbilden in igen, så att inget halvgjort ligger kvar, och gör om-historiken behålls.
    try { fn(); } catch (e) { load(state.undo.pop()); state.redo = redo; throw e; }
    editCount++;
    if (structural) load(state.tpl.serialize()); else renderAll();
  };
  const noBatch = (name) => { if (batching) throw new Error(`${name}() går inte inuti batch().`); };
  let snapSeq = 0;
  const shown = (v) => (v === undefined ? 'undefined' : typeof v === 'number' && !Number.isFinite(v) ? String(v) : JSON.stringify(v));
  /** Ett ändligt tal, avrundat till heltal. Numeriska strängar som '50' godtas; tomt, NaN och Infinity kastar. */
  const num = (k, val, min = -Infinity) => {
    min ??= -Infinity;
    const n = typeof val === 'number' ? val : typeof val === 'string' && val.trim() !== '' ? Number(val) : NaN;
    if (!Number.isFinite(n)) throw new Error(`${k} ska vara ett tal, fick ${shown(val)}.`);
    if (n < min) throw new Error(`${k} ska vara minst ${min}, fick ${shown(val)}.`);
    return Math.round(n);
  };
  /** Ja/nej: bara true/false eller 1/0, så att t.ex. 'nej' inte tolkas som ja. */
  const yesNo = (k, val) => {
    if (val === true || val === 1) return true;
    if (val === false || val === 0) return false;
    throw new Error(`${k} är ja/nej och tar true/false eller 1/0, fick ${shown(val)}.`);
  };
  const text = (k, val) => {
    if (typeof val !== 'string' && !(typeof val === 'number' && Number.isFinite(val))) throw new Error(`${k} ska vara text, fick ${shown(val)}.`);
    return String(val);
  };
  const setFont = (font, k, val) => {
    if (!font) throw new Error('Objektet har inget typsnitt.');
    if (k === 'face') font.set('faceName', text(k, val));
    if (k === 'size') { const pt = num(k, val, 1); font.set('printerHeight', -pt); font.set('height', -Math.round(pt * 96 / 72)); }
    if (k === 'bold') font.set('weight', yesNo(k, val) ? 700 : 400);
    if (k === 'italic') font.set('italic', yesNo(k, val) ? 255 : 0);
    if (k === 'underline') font.set('underline', yesNo(k, val) ? 1 : 0);
    if (k === 'color') {
      const h = String(val).replace('#', '');
      if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error('Färg anges som #rrggbb.');
      font.set('color', parseInt(h.slice(0, 2), 16) | (parseInt(h.slice(2, 4), 16) << 8) | (parseInt(h.slice(4, 6), 16) << 16));
    }
  };
  const ids = (x) => (Array.isArray(x) ? x : [x]);
  /** Varningar för objektet ur warnings(), plus om det sticker ut ur sitt fönster (det varnas annars bara i fokusläget). */
  const placementWarnings = (it) => {
    const out = [...(warnById.get(it.id) ?? [])].filter((t) => !/sticker ut ur/.test(t));
    const g = realGeom(it), p = it.parent && realGeom(it.parent);
    if (p && (g.x < p.x || g.y < p.y || g.x + g.w > p.x + p.w || g.y + g.h > p.y + p.h)) {
      out.push(`Fältet ligger utanför fönstret ${it.parent.view.get('name')} (x ${p.x}–${p.x + p.w}, y ${p.y}–${p.y + p.h} pt)`);
    }
    return out;
  };
  /** Skrivbara egenskaper per objekttyp, ur samma listor som egenskapspanelen och set() använder. */
  /** En rad per metod: anrop och vad den ger. help('api') listar alla, help('<metod>') en. */
  const SIGS = {
    help: "(ämne?, sida?) → text. Ämnen: 'api', en metod, 'exempel', 'set', 'format'. Långa svar delas i sidor: help('api', 2)",
    info: '() → typ, version, namn, antal ramar/fönster/fält, changed, markering, color (färg eller svartvitt i utskrift), rowsPerPage [{frame, rows}]: ungefär hur många rader skrollfönstren får plats med per sida. Utan öppen mall: autosave med changed och example. Mellanversioner autosparas aldrig',
    docs: "() → öppna mallar [{index, active, name, kind, library}]. library true: ändringar sparas direkt i biblioteket, se help('library')",
    activate: '(index) → byter aktiv mall, ger info()',
    layout: '({parent, kind, all, overlays, text}?) → alla objekt [{id, type, text, x, y, w, h, size, color}]. Med text true en rad per objekt. Överlagrade mallar med overlays true (id slutar på @index, bara läsa), NoName med all true',
    find: '({kind, name, table, text, parent}?) → objekt [{id, type, name, prompt, table, x, y, width, height}]',
    get: '(id | [id], keys?) → med keys bara de nycklarna, t.ex. get(id, [\'x\', \'y\', \'width\']). Annars egenskaper, typsnitt, och för datafält label: närmaste synliga fasta text till vänster på samma rad (högst 40 pt bort)',
    measure: '(text, typsnitt | id) → {width, height} i pt. measure(id) för fast text mäter fältets egen text och ger också fieldWidth och fits',
    set: '(id, {egenskap: värde}) → get(id) plus before {x, y, width, height} och warnings (bara nya). right: högerkant i pt, pad: luft i pt för fast text',
    addLine: '(fönsterId, {x, y, width, color, size}) → färgad linje av understreck, som addField. y är strecket (ungefär), fältet läggs en teckenhöjd högre. I en svartvit mall blir färgen grå',
    addBox: '(fönsterId, {x, y, width, height, radius}) → ruta (tom fast text med ram, alltid svart), som addField',
    mute: "(kod | [kod] | null) → tystade koder. Gör en varningskod till upplysning (räknas och markeras inte), t.ex. mute('overlap'). mute(null) slår på allt igen. Gäller tills sidan laddas om",
    lastError: '() → {method, message, at} för senaste felet, eller null. Använd när verktyget inte visar felmeddelandet',
    addField: "(fönsterId, {prompt | type: 'data', name, table, x, y, width, right, ...}) → nya fältet + warnings; för fast text också textWidth, fieldWidth och fits",
    move: '(id | [id], dx, dy) → [{id, x, y, before, warnings (nya)}], ett ångra-steg. Inuti batch och apply är warnings tom; läs warnings() efteråt',
    spaceRows: '([[ledtext, fält], [ledtext, fält], ...], step, {start}?) → {rows, warnings}; jämnt radavstånd i ett ångra-steg',
    openExample: "('faktura' | 'plocklista') → info(); ersätter utan att fråga",
    library: '() → biblioteket [{name, saved, changed}]. En öppen överlagring som finns där (docs() visar library true) sparas tillbaka till biblioteket vid varje ändring och syns i alla mallar som pekar på den',
    libraryRestore: '(namn) → återställer biblioteksposten till texten när den skapades. Inte när överlagringen är öppen',
    projects: '() → sparade projekt i webbläsaren [{name, saved, summary, current}], senast först',
    saveProject: "(namn?, {overwrite}?) → {name, saved, summary}. Sparar alla öppna mallar. Utan namn det öppna projektet; ett annat befintligt projekt kräver overwrite true",
    openProject: '(namn) → info(); ersätter de öppna mallarna utan att fråga, som open()',
    deleteProject: '(namn) → projects(). Tar bort projektet ur webbläsaren, går inte att ångra',
    exportProject: '(namn?, {page}?) → projektet som JSON-text, utan namn de öppna mallarna; med page sidor om 900 tecken',
    importProject: '(json, namn?, {overwrite}?) → projektet i projects(). Sparar, öppnar inte',
    resize: '(id, bredd, höjd) → objektet',
    duplicate: '(id, {dx, dy}?) → kopian (standard 12 pt ned)',
    remove: '(id | [id]) → info()',
    copy: '(id | [id]) → urklippsdata för paste()',
    paste: '(data, målId?) → de nya objekten',
    reorder: "(id, 'first' | 'last') → markeringen",
    batch: '(fn, {exitPreview}?) → det fn ger. I förhandsvisningen kastar alla ändringar; exitPreview true byter till design först. Alla ändringar i fn blir ett ångra-steg, ett fel rullar tillbaka allt',
    apply: "([['set', id, {...}], ['move', id, 0, 10]]) → svaren; ett ångra-steg",
    snapshot: '(namn?) → {id, name, at}. Ändrar inte mallen. Finns bara medan mallen är öppen: open() eller ett nytt exempel tar bort dem, och open() anger då lostSnapshots',
    snapshots: '() → [{id, name, at, current}]',
    restore: "(id | namn | 'original') → info(); går att ångra",
    forget: '(id | namn) → snapshots(); tar bort en sparad version',
    diff: "('original' | id | malltext, {objects, text, page}?) → ändrade rader [{line, original, current}], tom lista om lika. objects true: per objekt [{change, id, type, text, changes}]. text true: per objekt med egenskapsnamn, en rad var, i sidor",
    undo: '() → info()', redo: '() → info()',
    changed: '() → true om mallen skiljer sig från originalet',
    warnings: "({level: 'warning' | 'info', code, id, text, page}?) → alltid [{level, code, ids, message}]; med text true i stället en rad per varning, i sidor. Koder: page, parent, dup, wide, overlap, shortened (datafält kortare än i originalet), box, fill (text på platta eller linje), shadow, color, general. Överlapp under 1 pt räknas inte. Kontrollen: utanför sidan, ram eller fönster, dubbletter, fält som överlappar i samma fönster och fast text bredare än sitt fält. Skrollfönster på samma plats och NoName räknas inte. Avsiktliga överlapp ger rader som börjar med Upplysning. Färgad text i en svartvit mall ger code color",
    template: '({page}?) → mallens rtpl-text, kapas ofta av verktyg över 1 000 tecken; med page {page, pages, length, text} i bitar om 900 tecken',
    selection: '() → markerade id', select: '(id | [id]) → markeringen',
    preview: "(på, {rows, data, zoom}?) → läget; med inställningar {preview, rows, zoom}. zoom är en faktor, 1 = 100 %, eller text som '150%'. En svartvit mall visas i gråskala. data: {term: värde eller [värde per rad]}, sparas inte. Förhandsvisningen är skrivskyddad: set, move, addField m.fl. kastar tills preview(false)", mode: "('design' | 'preview' | 'code')? → läget",
    open: '(text, {fileName}?) → info(); ersätter utan att fråga, och sparade versioner försvinner', openOverlay: '(text, namn) → info()',
    sql: '({name, pgm, foretagKod, sprakkod}) → UPDATE-text som slutar med ROLLBACK',
  };
  const setHelp = (kind) => {
    const ver = state.tpl?.version ?? 26;
    const fake = (ft) => ({ fieldType: ft, isFixedText: ft === FieldType.FixedText, isBitmap: ft === FieldType.Bitmap, version: ver, bool: () => false, int: () => 0 });
    const TYPE = { int: 'tal', enum: 'kod', yn: 'ja/nej', b01: 'ja/nej', text: 'text' };
    const PT = new Set(['x', 'y', 'width', 'height']);
    const codes = (k, extra) => (ENUMS[k] && !extra.open ? ': ' + ENUMS[k].map(([c, l]) => `${c} ${l}`).join(', ') : '');
    const line = ([k, label, t, extra = {}]) => `${k} (${TYPE[t]}${codes(k, extra)}${PT.has(k) ? ', pt' : extra.unit ? ', ' + extra.unit : ''}${extra.min !== undefined ? ', minst ' + extra.min : ''}) ${label}`;
    const font = 'Typsnitt: face (text), size (tal, pt), bold, italic, underline (ja/nej), color (#rrggbb).';
    const kinds = {
      text: ['Fast text (fieldType 0)', fieldProps(fake(FieldType.FixedText)), 'Alias: width och height (tal, pt) motsvarar length och isLinked, som för fast text är bredd och höjd i pt. right (tal, pt): högerkant. Utan width blir bredden textens uppmätta bredd, så texten slutar där. pad (tal, pt) lägger till luft.'],
      data: ['Datafält (fieldType 1)', fieldProps(fake(FieldType.Data)), 'Alias: width (tal, pt) räknas om till length i hela tecken, så bredden avrundas (33 pt kan bli 35). height går inte: höjden följer size. right (tal, pt): högerkant.'],
      bitmap: ['Bitmapp (fieldType 2)', fieldProps(fake(FieldType.Bitmap)), 'width och height går inte: storleken kommer från bildfilen och skalan.'],
      window: ['Fönster', WINDOW_PROPS, 'right (tal, pt): högerkant, flyttar x.'], frame: ['Ram', FRAME_PROPS, 'right (tal, pt): högerkant, flyttar x.'], header: ['Mallhuvud (id header)', HEADER_PROPS, ''],
    };
    const keys = kind === undefined ? Object.keys(kinds) : [kind];
    if (!keys.every((k) => kinds[k])) throw new Error(`Okänd objekttyp ${kind}. Giltiga: ${Object.keys(kinds).join(', ')}.`);
    const head = kind === undefined ? "set(id, {egenskap: värde}) och addField(fönsterId, {type, ...}). Typer: tal, kod (heltal), ja/nej (true/false), text. Skrivskyddade utelämnas.\nKortare, en objekttyp: help('set', 'text' | 'data' | 'bitmap' | 'window' | 'frame' | 'header').\n" : '';
    return head + keys.map((k) => {
      const [title, list, alias] = kinds[k];
      return [title + ':', ...list.filter((p) => !p[3]?.readonly).map((p) => '- ' + line(p)), alias, k === 'header' ? '' : font].filter(Boolean).join('\n');
    }).join('\n\n');
  };
  const FIELD_TYPE_NAMES = { text: FieldType.FixedText, 'fast text': FieldType.FixedText, data: FieldType.Data, 'datafält': FieldType.Data, bitmap: FieldType.Bitmap, bitmapp: FieldType.Bitmap };
  /** Ett tomt fält i rätt längd för versionen (33 eller 35 värden), med standardtypsnitt som skrivs över. */
  const newFieldNode = (ver, ft, nl) => {
    const fill = ver >= 26 ? ' ,0,' : '';
    const linked = ft === FieldType.FixedText ? 0 : 'N';
    const corner = ft === FieldType.Bitmap && ver >= 23 ? 100 : 0;
    const node = structure(parse(`{,,,0,0,0,Y,N,${linked},N,${fill}N,N,${ft},${nl}0,1,${corner},-1,-13,0,-10,0,0,400,0,0,0,0,3,2,1,34,Arial,0}`)).children[0];
    if (!node) throw new Error('Kunde inte skapa fältet.');
    return node;
  };
  /** width och height för fält: fast text har bredd och höjd i pt, ett datafält har längd i tecken. */
  const setFieldSize = (it, k, val) => {
    const v = it.view, n = num(k, val, 1);
    if (v.isBitmap) throw new Error('En bitmapps storlek kommer från bildfilen och skalan (cornerDiameter, %). width och height går inte att sätta.');
    if (v.isFixedText) { v.set(k === 'width' ? 'length' : 'isLinked', n); return; }
    if (k === 'height') throw new Error('Höjden på ett datafält följer typsnittet. Ändra size i stället.');
    v.set('length', Math.max(1, Math.round(n / avgCharWidth(fontCss(v.font)))));
  };
  /**
   * Skriver egenskaper på ett objekt (it är null för mallhuvudet). Typsnitt först och width/height sist,
   * så att storleken räknas med rätt typsnitt och fälttyp.
   */
  const applyProps = (it, view, values) => {
    if (values === null || typeof values !== 'object') throw new Error('Värdena anges som ett objekt, t.ex. { bold: true }.');
    const isField = it?.kind === 'field';
    const entries = Object.entries(values);
    if (it && 'right' in values && 'x' in values) throw new Error('Ange antingen x eller right, inte båda.');
    if ('pad' in values && !(it && 'right' in values)) throw new Error('pad gäller bara tillsammans med right.');
    const pad = 'pad' in values ? num('pad', values.pad, 0) : 0;
    const rank = ([k]) => (it && FONT_KEYS.has(k) ? 0 : k === 'fieldType' ? 1 : isField && (k === 'width' || k === 'height') ? 3 : k === 'right' ? 4 : 2);
    entries.sort((a, b) => rank(a) - rank(b));
    for (const [k, val] of entries) {
      if (it && FONT_KEYS.has(k)) { setFont(view.font, k, val); continue; }
      const list = it ? propList(it) : HEADER_PROPS;
      if (isField && (k === 'width' || k === 'height')) { setFieldSize(it, k, val); continue; }
      if (k === 'pad') continue;
      if (it && k === 'right') {
        // Högerkanten. Fast text ritas alltid vänsterställd, så utan width/length sätts bredden till textens
        // uppmätta bredd: då slutar texten vid right. Annars hamnar objektets högra kant där.
        const r = num(k, val);
        if (isField && view.isFixedText && !('width' in values) && !('length' in values)) view.set('length', Math.max(1, Math.ceil(textWidth(view.get('prompt'), fontCss(view.font)) + pad)));
        moveBy(it, r - realGeom(it).w - view.int('x'), 0);
        continue;
      }
      const p = list.find((x) => x[0] === k);
      if (!p) throw new Error(`Okänd egenskap ${k}. Giltiga: ${[...list.map((x) => x[0]), ...(isField ? ['width', 'height'] : []), ...(it ? ['right', 'pad', ...FONT_KEYS] : [])].join(', ')}. Se rtplEditor.help('set').`);
      if (p[3]?.readonly) throw new Error(`${k} är skrivskyddad: värdet sätts av Jeeves.`);
      const t = p[2];
      if (it && (k === 'x' || k === 'y')) { const n = num(k, val); moveBy(it, k === 'x' ? n - view.int('x') : 0, k === 'y' ? n - view.int('y') : 0); continue; }
      if (t === 'int' || t === 'enum') {
        const n = num(k, val, p[3]?.min);
        const codes = t === 'enum' && !p[3]?.open ? ENUMS[k] : null;
        // En okänd kod som redan står i mallen får stå kvar, men ingen ny okänd kod skrivs.
        if (codes && !codes.some(([c]) => c === n) && n !== view.int(k)) throw new Error(`${k} ${n} är ingen giltig kod. Giltiga: ${codes.map(([c, l]) => `${c} ${l}`).join(', ')}.`);
        view.set(k, n);
        continue;
      }
      view.set(k, t === 'yn' ? yesNo(k, val) : t === 'b01' ? (yesNo(k, val) ? 1 : 0) : text(k, val));
    }
  };
  const failedToast = (before) => { if (editCount === before) throw new Error($('#toast').textContent || 'Det gick inte.'); };

  const api = {
    version: 1,
    /** Översikt. help('set') listar skrivbara egenskaper, help('set', 'text') bara för en objekttyp. */
    help(topic, kind) {
      if (topic === 'set') return kind === undefined || typeof kind === 'number' ? paged(setHelp().split('\n'), kind, (n) => `help('set', ${n})`) : setHelp(kind);
      if (topic === 'addField') return [
        `addField${SIGS.addField}`,
        "Fast text: {prompt, x, y} eller right i stället för x. Bredden blir textens om width saknas.",
        "Datafält: {type: 'data', name, table, x, y, width}. width i pt räknas om till tecken.",
        'Typsnittet ärvs från fönstrets sista fält av samma slag. Övriga egenskaper som i set: help(\'set\', \'text\') eller help(\'set\', \'data\').',
      ].join('\n');
      if (topic === 'api') return paged(Object.entries(SIGS).map(([k, v]) => `${k}${v}`), kind, (n) => `help('api', ${n})`);
      if (typeof topic === 'string' && SIGS[topic]) return `${topic}${SIGS[topic]}`;
      if (topic === 'exempel') return [
        'Flytta ett datafält och dess ledtext 10 pt ned, se om något krockar och ångra i så fall:',
        "1. rtplEditor.find({kind: 'field', name: 'forfdat'}) ger fältet; ta dess id.",
        '2. rtplEditor.get(id).label.id är ledtexten på samma rad.',
        '3. rtplEditor.move([id, labelId], 0, 10) flyttar båda i ett ångra-steg.',
        '4. Svarets warnings listar det som tillkom, t.ex. överlapp med nästa rad.',
        '5. rtplEditor.undo() ångrar. rtplEditor.diff() visar vad som skiljer mot originalet, restore(\'original\') går tillbaka.',
        "Flera rader på en gång: rtplEditor.apply([['move', [id1, id2], 0, 10], ['move', [id3, id4], 0, 10]]) är ett ångra-steg.",
      ].join('\n');
      if (topic === 'format') return [
        'Det formatet inte kan:',
        '- Ingen bakgrundsfyllning. Ett objekt har bara ram: frameType (0 ingen, 1 rak, 2 rundad), penSize och cornerDiameter.',
        '- Ingen färg på ramar och linjer. De ritas svarta; color gäller bara texten.',
        '- Fast text är alltid vänsterställd. Högerställ genom att sätta right: bredden blir textens bredd. Datafält kan högerställas.',
        '- En rundad ruta ritas med en tom fast text med ram: addField(fönsterId, {prompt: \'\', x, y, width, height, frameType: 2, cornerDiameter: 8}).',
        '- Två fasta texter med samma text i ett fönster går bra. "Duplicated field detected" gäller bara samma fältobjekt två gånger.',
      ].join('\n');
      if (topic !== undefined) throw new Error("Ämnen: help(), help('api'), help('<metod>'), help('exempel'), help('set'), help('set', 'text' | 'data' | 'bitmap' | 'window' | 'frame' | 'header'), help('format').");
      return `rtplEditor ${api.version}: mått i pt. Id: window:0.2, field:0.2.5, header.
Arbetsgång: info() → layout() eller find() → get(id) → set(id, {...}) → changed() → preview(true) → sql({...}).
Läser bara: info, docs (öppna mallar), layout, find, get, measure, selection, snapshots, template, changed, warnings.
Ändrar mallen (ångra med undo): set, addField(fönsterId, {...}), move(id, dx, dy), resize, duplicate, remove, paste, reorder, restore.
Ett ångra-steg: batch(fn) eller apply([['set', id, {...}]]); fel rullar tillbaka allt. snapshot, restore, diff.
Projekt i webbläsaren: projects, saveProject, openProject, exportProject, importProject, deleteProject.
Mer: help('api'), help('move'), help('exempel'), help('set'), help('format'). Fält tar width/height i pt och right (högerkant); datafält i tecken, så bredden avrundas.
Fel kastas med förklaring; syns den inte, läs lastError(). Långa svar delas i sidor. sql() ger text, med ROLLBACK.`;
    },

    /** Öppnar en mall (kolumnen template ur rtpl). Ersätter de öppna mallarna utan att fråga. */
    open(text, { fileName = '' } = {}) {
      noBatch('open');
      const lost = state.docs.reduce((n, d, i) => n + (i === state.active ? state.snaps : d.snaps ?? []).length, 0);
      if (!tryLoad(String(text), { set textContent(m) { throw new Error(m); } }, fileName, { force: true })) throw new Error('Mallen är tom.');
      return lost ? { ...api.info(), lostSnapshots: lost } : api.info();
    },
    /** Lägger till en överlagrad mall (pgm = mall) bakom rapportmallen. */
    openOverlay(text, name = '') {
      noBatch('openOverlay');
      if (!addOverlay(String(text), { set textContent(m) { throw new Error(m); } }, name)) throw new Error('Det gick inte att lägga till överlagringen.');
      return api.docs();
    },
    info() {
      if (!state.tpl) {
        // Det autosparade läget (Fortsätt där du var) och om det har ändringar mot sina original.
        const w = readJson(AUTO_KEY);
        const ex = w?.docs?.length ? examples().find((x) => x.text === w.docs[0].original) : null;
        return { open: false, autosave: w?.docs?.length ? { saved: w.saved ?? null, summary: describe(w), changed: w.docs.filter((d) => d.current !== d.original).length, example: ex?.id ?? null, snapshots: 0 } : null };
      }
      const t = state.tpl;
      return {
        open: true, kind: t.kind === 'overlay' ? 'överlagrad mall' : 'rapportmall', version: t.version, name: state.name || state.fileName || '',
        copy: state.copy, copies: t.kind === 'report' ? t.copies.length : 0, overlays: t.kind === 'report' ? t.overlays : [],
        frames: state.items.filter((i) => i.kind === 'frame').length, windows: state.items.filter((i) => i.kind === 'window').length,
        fields: state.items.filter((i) => i.kind === 'field').length, changed: api.changed(), preview: preview(), selection: api.selection(),
        project: state.project || null,
        ...(t.header ? { color: t.header.int('printerColor') === 2 ? 'färg' : 'svartvitt' } : {}),
        rowsPerPage: state.items.filter((i) => i.kind === 'frame').map((fr) => ({ frame: fr.view.get('name'), rows: rowsPerPage(fr) })).filter((x) => x.rows !== null),
      };
    },
    /** Söker objekt. Alla villkor är valfria; name, table och text matchar delsträngar utan hänsyn till skiftläge. */
    find({ kind, name, table, text, parent } = {}) {
      need();
      const has = (a, b) => b === undefined || String(a ?? '').toLowerCase().includes(String(b).toLowerCase());
      return state.items.filter((it) => (!kind || it.kind === kind) && (!parent || it.parent?.id === parent)
        && has(val(it.view, 'name'), name) && (table === undefined || (it.kind === 'field' && has(val(it.view, 'table'), table)))
        && (text === undefined || has(val(it.view, 'prompt'), text) || has(val(it.view, 'name'), text))).map(brief);
    },
    /** Alla egenskaper för ett objekt ('header' ger mallhuvudet). */
    get(id, keys) {
      if (Array.isArray(id)) return id.map((x) => api.get(x, keys));
      if (keys !== undefined) {
        // Bara de valda nycklarna, letade bland objektets fält, egenskaper och typsnitt.
        if (!Array.isArray(keys) || !keys.every((k) => typeof k === 'string')) throw new Error("keys anges som en lista, t.ex. get(id, ['x', 'y', 'width']).");
        const full = api.get(id), flat = { ...full.font, ...full.props, ...full };
        return Object.fromEntries([['id', full.id], ...keys.map((k) => { if (!(k in flat)) throw new Error(`Okänd nyckel ${k} för ${id}.`); return [k, flat[k]]; })]);
      }
      if (id === 'header') return { id, props: readProps(viewFor(id), HEADER_PROPS) };
      const it = item(id);
      const o = { ...brief(it), props: readProps(it.view, propList(it)) };
      if (it.kind !== 'frame') { const f = fontCss(it.view.font); o.font = { face: f.face, size: f.size, bold: f.bold, italic: f.italic, underline: f.underline, color: f.color }; }
      const lab = labelOf(it);
      if (lab) o.label = { id: lab.id, text: lab.view.get('prompt') };
      if (it.kind === 'field' && it.view.isFixedText) { const fs = (it.parent?.children ?? []).filter((f) => labelOf(f) === it).map((f) => f.id); if (fs.length) o.labelFor = fs; }
      return o;
    },
    /**
     * Sätter egenskaper, med samma namn som get() ger. X och Y flyttar objektet med sitt innehåll.
     * För fält går även width och height (pt), som översätts till length och isLinked. Se help('set').
     */
    set(id, values) {
      const it = id === 'header' ? null : item(id);
      const view = viewFor(id);
      const before = it ? geomOf(it) : undefined;
      const warnings = withNewWarnings(() => edit(() => applyProps(it, view, values)));
      return it ? { ...api.get(id), before, warnings } : api.get(id);
    },
    /**
     * Lägger till ett fält sist i ett fönster och ger det nya fältet (som find()).
     * type: 'text' (fast text), 'data' (datafält) eller 'bitmap'. Utan type blir det datafält om name eller
     * table anges, annars fast text. Övriga egenskaper som i set(). Typsnittet ärvs från fönstret.
     */
    /**
     * Färgad vågrät linje: en fast text med understreck som fyller bredden. Formatet har inga linjeobjekt, och ramar
     * ritas alltid svarta, så understreck i textfärg är enda sättet att få en färgad linje.
     */
    addLine(parentId, { x, y, width, color = '#000000', size = 6, ...rest } = {}) {
      const w = num('width', width, 1);
      const f = { face: 'Arial', size: num('size', size, 1), bold: false, italic: false };
      // y är strecket. Understrecket ritas ungefär en teckenhöjd under fältets överkant, så fältet läggs så mycket högre.
      const top = num('y', y) - Math.round(f.size);
      // Så många understreck som ryms i bredden, så att texten inte blir bredare än fältet.
      const n = Math.max(1, Math.floor(w / textWidth('_', f)));
      const r = api.addField(parentId, { prompt: '_'.repeat(n), x, y: top, width: w, size: f.size, bold: false, italic: false, color, face: 'Arial', ...rest });
      return { ...r, lineY: num('y', y) };
    },
    /** Ruta: en tom fast text med ram. radius > 0 ger rundade hörn (frameType 2). Ramen ritas alltid svart. */
    addBox(parentId, { x, y, width, height, radius = 0, penSize = 1, ...rest } = {}) {
      const r = num('radius', radius, 0);
      return api.addField(parentId, { prompt: '', x, y, width: num('width', width, 1), height: num('height', height, 1), frameType: r > 0 ? 2 : 1, ...(r > 0 ? { cornerDiameter: r * 2 } : {}), penSize, ...rest });
    },
    addField(parentId, props = {}) {
      const win = item(parentId);
      if (win.kind !== 'window') throw new Error(`addField behöver ett fönster-id, t.ex. window:0.2. ${parentId} är ${kindSv(win)}.`);
      if (props === null || typeof props !== 'object' || Array.isArray(props)) throw new Error('Egenskaperna anges som ett objekt, t.ex. { prompt: \'Text\', x: 40, y: 700 }.');
      const { type, ...values } = props;
      const ft = type === undefined ? ('name' in values || 'table' in values ? FieldType.Data : FieldType.FixedText)
        : FIELD_TYPE_NAMES[String(type).toLowerCase()];
      if (ft === undefined) throw new Error(`Okänd typ ${type}. Giltiga: text, data, bitmap.`);
      if (ft === FieldType.Data && !values.name) throw new Error('Ett datafält behöver name (term) och table.');
      const wNode = win.node, ver = state.tpl.version;
      let index = -1;
      edit(() => {
        const nl = /\r\n/.test(serialize(wNode)) ? '\r\n' : '\n';
        const node = newFieldNode(ver, ft, nl);
        const parts = wNode.parts;
        let last = -1;
        parts.forEach((p, i) => { if (p.type === 'node') last = i; });
        const at = last >= 0 ? last + 1 : parts.at(-1)?.type === 'ws' ? parts.length - 1 : parts.length;
        parts.splice(at, 0, { type: 'ws', text: nl }, { type: 'node', node });
        index = structure(wNode).children.indexOf(node);
        const view = new FieldView(node, ver);
        // Typsnittet tas från det sista fältet av samma slag i fönstret, så att det nya fältet ser ut som
        // texterna intill. Finns inget sådant: sista fältet av annat slag, och sist fönstrets eget typsnitt.
        // Typsnittet ärvs från fönstrets sista fält av samma slag. Linjer (bara understreck) och rutor (tom text)
        // hoppas över, så att en färgad linje inte smittar nästa text.
        const deco = (c) => c.view.isFixedText && /^_*$/.test(c.view.get('prompt').trim());
        const sibs = win.children.filter((c) => !isPlaceholder(c) && !deco(c));
        const src = sibs.findLast((c) => c.view.fieldType === ft) ?? sibs.at(-1) ?? win;
        const wf = src.view.font, nf = view.font;
        for (const k of Object.keys(nf.keys)) nf.set(k, wf.get(k));
        const f = { kind: 'field', view, children: [], parent: win };
        applyProps(f, view, { ...('right' in values ? {} : { x: win.view.int('x') }), y: win.view.int('y'), ...values });
        const has = (...ks) => ks.some((k) => k in values);
        if (ft === FieldType.FixedText) {
          // Bredden mäts på texten i fältets typsnitt (samma mått som measure() och varningen), med 2 pt luft.
          if (!has('width', 'length', 'right')) view.set('length', Math.max(4, Math.ceil(textWidth(view.get('prompt'), fontCss(view.font)) + 2)));
          if (!has('height', 'isLinked')) view.set('isLinked', Math.round(fontCss(view.font).size * 1.4));
        } else if (ft === FieldType.Data && !has('width', 'length')) view.set('length', 10);
      }, true);
      const id = `field:${win.path.join('.')}.${index}`;
      select(id);
      const nf = fontCss(state.byId.get(id).view.font);
      return { ...brief(state.byId.get(id)), font: { face: nf.face, size: nf.size, bold: nf.bold, italic: nf.italic, color: nf.color }, ...fitInfo(state.byId.get(id)), warnings: placementWarnings(state.byId.get(id)) };
    },
    move(idList, dx = 0, dy = 0) {
      const its = ids(idList).map(item);
      const ndx = num('dx', dx), ndy = num('dy', dy);
      const before = its.map(geomOf);
      const warnings = withNewWarnings(() => edit(() => its.forEach((it) => moveBy(it, ndx, ndy))));
      return its.map((it, i) => { const { children, ...b } = brief(state.byId.get(it.id)); return { ...b, before: before[i], warnings }; });
    },
    /** Bredd och höjd i pt. Ett datafält har längd i tecken, så bredden räknas om. */
    resize(id, width, height) {
      const it = item(id);
      const g = realGeom(it);
      const w = width == null ? g.w : num('bredd', width, 1), h = height == null ? g.h : num('höjd', height, 1);
      edit(() => setSize(it, w, h));
      return brief(state.byId.get(id));
    },
    /** Duplicerar ett objekt med innehåll, förskjutet dx/dy pt (standard 12 pt nedåt). Ger den nya kopians id. */
    duplicate(id, { dx = 0, dy = 12 } = {}) {
      const it = item(id);
      const ndx = num('dx', dx), ndy = num('dy', dy);
      edit(() => shiftNode(duplicateNode(it.node), it.kind, ndx, ndy), true);
      const newId = it.kind + ':' + [...it.path.slice(0, -1), it.path.at(-1) + 1].join('.');
      select(newId);
      return brief(state.byId.get(newId));
    },
    remove(idList) {
      const nodes = ids(idList).map((i) => item(i).node);
      edit(() => nodes.forEach(removeNode), true);
      return api.info();
    },
    /** Kopierar objekt av samma slag. Resultatet kan klistras in med paste(), även i en annan mall eller version. */
    copy(idList) {
      ids(idList).forEach(item);
      selectIds(ids(idList));
      const p = clipPayload();
      if (!p) throw new Error('Kopiera objekt av samma slag åt gången.');
      return p;
    },
    /** Klistrar in fält i ett fönster, fönster i en ram, eller ramar i kopian. Ger de nya objektens id. */
    paste(payload, targetId) {
      need();
      if (preview()) throw new Error('Förhandsvisningen är skrivskyddad. Anropa rtplEditor.preview(false) först.');
      if (targetId) select(item(targetId).id); else select(null);
      const before = editCount;
      pasteObjects(typeof payload === 'string' ? JSON.parse(payload) : payload);
      failedToast(before);
      return api.selection().map((i) => brief(state.byId.get(i)));
    },
    /** Flyttar objektet först eller sist bland syskonen. För skrollfönster är det också utskriftsordningen. */
    reorder(id, to = 'last') {
      item(id);
      selectIds([id]);
      const before = editCount;
      reorderSel(to !== 'first');
      failedToast(before);
      return api.selection();
    },
    /** Sparade projekt i webbläsaren, senast sparat först: [{name, saved, summary, current}]. */
    projects: () => listProjects().map((p) => ({ name: p.name, saved: p.saved ?? null, summary: describe(p), current: p.name === state.project })),
    /**
     * Sparar alla öppna mallar som ett projekt i webbläsaren. Utan namn: det öppna projektet. Ett annat befintligt
     * projekt skrivs bara över med {overwrite: true}.
     */
    saveProject(name, { overwrite = false } = {}) {
      need(); noBatch('saveProject');
      const n = String(name ?? state.project ?? '').trim();
      if (!n) throw new Error("Ange ett namn, t.ex. saveProject('Faktura v2'). Inget projekt är öppet.");
      if (n !== state.project && localStorage.getItem(PROJ_PREFIX + n) !== null && !overwrite) throw new Error(`Projektet ${n} finns redan. Ange {overwrite: true} för att skriva över det, eller ett annat namn.`);
      if (!saveProject(n, true)) throw new Error('Projektet kunde inte sparas: webbläsarens lagring är full.');
      renderProjects();
      return { name: n, saved: readJson(PROJ_PREFIX + n)?.saved ?? null, summary: describe(readJson(PROJ_PREFIX + n)) };
    },
    /** Öppnar ett sparat projekt utan att fråga, som open(). Osparade ändringar i de öppna mallarna försvinner. */
    openProject(name) {
      noBatch('openProject');
      const w = readJson(PROJ_PREFIX + String(name ?? ''));
      if (!w || !Array.isArray(w.docs)) throw new Error(`Inget projekt heter ${name}. Finns: ${listProjects().map((p) => p.name).join(', ') || 'inga'}.`);
      const lost = state.docs.reduce((n, d, i) => n + (i === state.active ? state.snaps : d.snaps ?? []).length, 0);
      if (!restoreWorkspace({ ...w, project: String(name) }, true)) throw new Error('Projektet gick inte att läsa.');
      closeModals();
      return lost ? { ...api.info(), lostSnapshots: lost } : api.info();
    },
    /** Tar bort ett sparat projekt ur webbläsaren. Går inte att ångra; exportProject först om det ska finnas kvar. */
    deleteProject(name) {
      noBatch('deleteProject');
      const n = String(name ?? '');
      if (localStorage.getItem(PROJ_PREFIX + n) === null) throw new Error(`Inget projekt heter ${name}.`);
      localStorage.removeItem(PROJ_PREFIX + n);
      if (state.project === n) state.project = '';
      renderProjects(); renderStatus();
      return api.projects();
    },
    /**
     * Ett projekt som JSON-text, att spara i en fil eller ge importProject(). Utan namn: de öppna mallarna.
     * Med {page} i sidor om 900 tecken, som template({page}).
     */
    exportProject(name, { page } = {}) {
      let w;
      if (name === undefined || name === null) { need(); w = workspace(); }
      else { w = readJson(PROJ_PREFIX + String(name)); if (!w) throw new Error(`Inget projekt heter ${name}.`); }
      const t = JSON.stringify({ ...w, project: name ?? state.project ?? '' });
      if (page === undefined) return t;
      const pages = Math.max(1, Math.ceil(t.length / 900)), n = num('page', page, 1);
      if (n > pages) throw new Error(`Det finns ${pages} sidor.`);
      return { page: n, pages, length: t.length, text: t.slice((n - 1) * 900, n * 900) };
    },
    /** Sparar ett projekt från exportProject()-text under name. Öppnar det inte; använd openProject(name). */
    importProject(json, name, { overwrite = false } = {}) {
      let w;
      try { w = typeof json === 'string' ? JSON.parse(json) : json; } catch (e) { throw new Error(`Texten är inte JSON: ${e.message}`); }
      if (!w || !Array.isArray(w.docs) || !w.docs.length || !w.docs.every((d) => typeof d.current === 'string' && typeof d.original === 'string')) throw new Error('Det här är inget projekt: docs med original och current saknas.');
      for (const d of w.docs) parseTemplate(d.current);
      const n = String(name ?? w.project ?? '').trim();
      if (!n) throw new Error('Ange ett namn för projektet.');
      if (localStorage.getItem(PROJ_PREFIX + n) !== null && !overwrite) throw new Error(`Projektet ${n} finns redan. Ange {overwrite: true} för att skriva över det, eller ett annat namn.`);
      if (!writeStorage(PROJ_PREFIX + n, { ...w, project: n, saved: w.saved ?? new Date().toISOString() })) throw new Error('Projektet kunde inte sparas: webbläsarens lagring är full.');
      renderProjects();
      return api.projects().find((p) => p.name === n);
    },
    /** Öppnar ett av exemplen ('faktura', 'plocklista', även 'plock') utan att fråga, som open(). */
    openExample(id) {
      noBatch('openExample');
      const ids_ = examples().map((x) => x.id);
      if (typeof id === 'string' && !ids_.includes(id)) id = ids_.find((x) => x.startsWith(id.toLowerCase())) ?? id;
      if (!ids_.includes(id)) throw new Error(`Okänt exempel ${id}. Finns: ${ids_.join(', ')}.`);
      const lost = state.docs.reduce((n, d, i) => n + (i === state.active ? state.snaps : d.snaps ?? []).length, 0);
      openExample(id, true);
      return lost ? { ...api.info(), lostSnapshots: lost } : api.info();
    },
    /**
     * Jämnt radavstånd: rows är rader uppifrån och ned, varje rad ett id eller en lista id som flyttas tillsammans
     * (t.ex. ledtext och datafält). Första raden står kvar, eller hamnar på start; nästa hamnar step pt längre ned.
     */
    spaceRows(rows, step, { start } = {}) {
      if (!Array.isArray(rows) || rows.length < 2) throw new Error('rows ska vara en lista med minst två rader, varje rad ett id eller en lista id.');
      const groups = rows.map((r) => ids(r).map(item));
      const st = num('step', step);
      const y0 = start === undefined ? realGeom(groups[0][0]).y : num('start', start);
      const before = groups.map((g) => realGeom(g[0]).y);
      const warnings = withNewWarnings(() => edit(() => groups.forEach((g, i) => { const dy = y0 + i * st - realGeom(g[0]).y; g.forEach((it) => moveBy(it, 0, dy)); })));
      return { rows: groups.map((g, i) => ({ ids: g.map((it) => it.id), before: before[i], y: realGeom(state.byId.get(g[0].id)).y })), warnings };
    },
    /**
     * Textens bredd och höjd i pt. font är ett objekt {face, size, bold, italic} eller id för ett fält eller
     * fönster vars typsnitt används. Mäts i webbläsaren, så Jeeves utskrift kan skilja ett par procent.
     */
    measure(textValue, font = {}) {
      // measure(id) med bara ett id: mät fältets egen text i fältets typsnitt.
      if (arguments.length === 1 && typeof textValue === 'string' && /^(field|window|frame):[\d.]+$/.test(textValue)) {
        const it = item(textValue);
        if (it.kind !== 'field' || !it.view.isFixedText) throw new Error(`measure(id) mäter bara fast text. Ange text och typsnitt: measure('text', '${textValue}').`);
        const m = api.measure(it.view.get('prompt'), it.id);
        return { ...m, ...fitInfo(it) };
      }
      let f;
      if (typeof font === 'string') {
        const it = item(font);
        if (it.kind === 'frame') throw new Error('En ram har inget typsnitt. Ange ett fält eller fönster.');
        f = fontCss(it.view.font);
      } else {
        if (font === null || typeof font !== 'object') throw new Error("font anges som {face, size, bold, italic} eller ett id, t.ex. 'field:0.0.1'.");
        f = { face: font.face === undefined ? 'Arial' : text('face', font.face), size: font.size === undefined ? 10 : num('size', font.size, 1),
          bold: font.bold === undefined ? false : yesNo('bold', font.bold), italic: font.italic === undefined ? false : yesNo('italic', font.italic) };
      }
      return { width: Math.round(textWidth(text('text', textValue), f) * 10) / 10, height: Math.round(f.size * 1.2 * 10) / 10, font: { face: f.face, size: f.size, bold: f.bold, italic: f.italic } };
    },
    /**
     * Alla objekt i ett anrop: id, typ, text, läge, storlek, typsnittsstorlek och färg. Valfritt {parent, kind}.
     * NoName-platshållare tas med bara med {all: true}.
     */
    layout({ parent, kind, all = false, overlays = false, text: asText = false, page } = {}) {
      need();
      if (page !== undefined && !asText) throw new Error('page gäller bara med text: true.');
      const extra = overlays ? overlayItems() : [];
      const rows = [...state.items, ...extra].filter((it) => (all || !isPlaceholder(it)) && (!kind || it.kind === kind) && (!parent || it.parent?.id === parent || it.parent?.parent?.id === parent)).map((it) => {
        const v = it.view, g = realGeom(it);
        const o = { id: it.id, type: kindSv(it), text: it.kind === 'field' && !v.isFixedText ? `${val(v, 'table')}.${val(v, 'name')}` : it.kind === 'field' ? val(v, 'prompt') : val(v, 'name'), x: g.x, y: g.y, w: g.w, h: g.h };
        if (it.kind !== 'frame') { const f = fontCss(v.font); Object.assign(o, { size: f.size, color: f.color }); if (f.bold) o.bold = true; }
        if (isHidden(it)) o.hidden = true;
        if (it.doc !== undefined) o.overlay = it.doc;
        return o;
      });
      // En rad per objekt: id, typ, text, x y, bredd x höjd, storlek och färg. Kortare än JSON för verktyg med längdgräns.
      if (!asText) return rows;
      const lines = rows.map((o) => [o.id, o.type, `"${o.text}"`, `${o.x} ${o.y}`, `${o.w}x${o.h}`, o.size ? `${o.size}pt${o.bold ? ' fet' : ''}` : '', o.color && o.color !== '#000000' ? o.color : '', o.hidden ? 'gömd' : '', o.overlay ? `(${o.overlay})` : ''].filter(Boolean).join(' '));
      const opts = (n) => `layout({${[parent && `parent: '${parent}'`, kind && `kind: '${kind}'`, all && 'all: true', overlays && 'overlays: true', 'text: true', `page: ${n}`].filter(Boolean).join(', ')}})`;
      return paged(lines, page, opts);
    },
    select(idList) { selectIds(idList ? ids(idList) : []); return api.selection(); },
    selection: () => (state.sel ? [state.sel, ...state.extra] : []),
    undo() { noBatch('undo'); undo(); return api.info(); },
    redo() { noBatch('redo'); redo(); return api.info(); },
    /**
     * Kör fn som ett enda ångra-steg. Kastar något rullas hela batchen tillbaka, även gör om-historiken,
     * och felet kastas vidare. fn ska vara synkron. Ger det fn returnerar.
     */
    batch(fn, { exitPreview = false } = {}) {
      need();
      if (exitPreview && preview() && !batching) setMode('design');
      if (typeof fn !== 'function') throw new Error('batch() tar en funktion, t.ex. batch(() => { rtplEditor.set(...); rtplEditor.addField(...) }).');
      if (batching) return fn(api);
      const before = state.tpl.serialize(), undoLen = state.undo.length, redo = state.redo.slice(), sel = state.sel, extra = state.extra.slice();
      batching++;
      let result;
      try {
        result = fn(api);
        if (result && typeof result.then === 'function') throw new Error('batch() tar en synkron funktion. Med async hamnar ändringar efter await utanför batchen.');
      } catch (e) {
        batching--;
        state.undo.length = undoLen; state.redo = redo;
        load(before);
        selectIds([sel, ...extra].filter((i) => i && state.byId.has(i)));
        throw new Error(`batch() rullades tillbaka, mallen är oförändrad: ${e.message}`, { cause: e });
      }
      batching--;
      if (state.tpl.serialize() !== before) {
        state.undo.push(before);
        if (state.undo.length > 200) state.undo.shift();
        state.redo = [];
      }
      renderAll();
      return result;
    },
    /** Som batch(), med en lista av anrop: apply([['set', id, {x: 40}], ['addField', 'window:2.0', {...}]]). Ger svaren i ordning. */
    apply(ops) {
      if (!Array.isArray(ops)) throw new Error("apply() tar en lista, t.ex. [['set', 'field:0.0.1', {x: 40}]].");
      return api.batch(() => ops.map((op, i) => {
        const [m, ...args] = Array.isArray(op) ? op : [];
        if (typeof m !== 'string' || typeof api[m] !== 'function' || ['batch', 'apply', 'help'].includes(m)) throw new Error(`steg ${i + 1}: ${JSON.stringify(op)} är inget giltigt anrop. Formen är ['set', id, {...}].`);
        try { return api[m](...args); } catch (e) { throw new Error(`steg ${i + 1} (${m}): ${e.message}`, { cause: e }); }
      }));
    },
    /** Sparar mallen som den ser ut nu, utan att röra ångra-historiken. Ger id att ge restore(). */
    snapshot(name = '') {
      need();
      const snap = { id: `s${++snapSeq}`, name: String(name), at: new Date().toISOString(), text: state.tpl.serialize() };
      state.snaps.push(snap);
      return { id: snap.id, name: snap.name, at: snap.at };
    },
    /** Sparade versioner för den aktiva mallen. current är sant för den som motsvarar mallen just nu. */
    snapshots() {
      if (!state.tpl) return [];
      const cur = state.tpl.serialize();
      return state.snaps.map((x) => ({ id: x.id, name: x.name, at: x.at, current: x.text === cur }));
    },
    /** Går tillbaka till en sparad version som ett ångra-steg. Ändrar inte vad Original jämförs med. */
    restore(id) {
      need();
      const snap = id === 'original' ? { text: state.original } : state.snaps.find((x) => x.id === id || (x.name && x.name === id));
      if (!snap) throw new Error(`Ingen sparad version ${id}. Finns: ${state.snaps.map((x) => x.id + (x.name ? ` (${x.name})` : '')).join(', ') || 'inga, spara med snapshot()'}. restore('original') går alltid.`);
      if (snap.text !== state.tpl.serialize()) edit(() => { state.tpl = parseTemplate(snap.text); }, true);
      return api.info();
    },
    /** Tar bort en sparad version. Mallen ändras inte. */
    forget(id) {
      need();
      const i = state.snaps.findIndex((x) => x.id === id || (x.name && x.name === id));
      if (i < 0) throw new Error(`Ingen sparad version ${id}.`);
      state.snaps.splice(i, 1);
      return api.snapshots();
    },
    /**
     * Raderna som skiljer mot originalet (eller en sparad version): [{line, original, current}], line räknas från 1
     * i nuvarande text (i originalet för borttagna rader). Tom lista när mallen är oförändrad.
     */
    diff(against = 'original', { text: asText = false, objects: byObject = false, page } = {}) {
      need();
      const base = against === 'original' ? state.original : typeof against === 'string' && against.trimStart().startsWith('{') ? against : state.snaps.find((x) => x.id === against || (x.name && x.name === against))?.text;
      if (base == null) throw new Error(`Ingen sparad version ${against}. Ange 'original', ett id från snapshots() eller en malltext.`);
      const a = base.split(/\r?\n/), b = state.tpl.serialize().split(/\r?\n/);
      const rows = diffLines(a, b).filter((r) => r[0] !== 'eq').map(([op, i, j]) => ({ line: (j >= 0 ? j : i) + 1, original: i >= 0 ? a[i] : null, current: j >= 0 ? b[j] : null }));
      if (!asText && !byObject) return rows;
      // Per objekt: objekten i dokumentordning jämförs med samma radjämförelse, och ändrade objekt visar
      // egenskaperna som skiljer, med de namn som get() och set() använder.
      let baseTpl;
      try { baseTpl = parseTemplate(base); } catch (e) { throw new Error(`Jämförelsetexten går inte att läsa: ${e.message}`); }
      const A = objectList(baseTpl), B = objectList(state.tpl);
      // Objekt som skiljer paras ihop på typ och text (ledtext, tabell.term eller namn), i dokumentordning. Det som
      // blir över paras på samma id, annars räknas det som tillagt eller borttaget. Att para på plats i listan gav
      // fel par när något lagts till mitt i (en ny kolumn jämfördes med nästa fönster).
      const odiff = diffLines(A.map((o) => o.sig), B.map((o) => o.sig)).filter((r) => r[0] !== 'eq');
      const dels = odiff.filter((r) => r[1] >= 0).map((r) => r[1]), ins = odiff.filter((r) => r[2] >= 0).map((r) => r[2]);
      const pairs = [], key = (o) => `${o.type}|${o.text}`;
      for (const match of [(o, c) => key(o) === key(c), (o, c) => o.id === c.id && o.type === c.type]) {
        for (const j of ins.slice()) {
          const k = dels.findIndex((i) => match(A[i], B[j]));
          if (k < 0) continue;
          pairs.push(['mod', dels[k], j]); dels.splice(k, 1); ins.splice(ins.indexOf(j), 1);
        }
      }
      const order = [...pairs, ...ins.map((j) => ['ins', -1, j]), ...dels.map((i) => ['del', i, -1])]
        .sort((x, y) => (x[2] >= 0 ? x[2] : x[1]) - (y[2] >= 0 ? y[2] : y[1]));
      const objs = order.map(([op, i, j]) => {
        const o = A[i], c = B[j];
        if (op === 'ins') return { change: 'tillagd', id: c.id, type: c.type, text: c.text, values: c.props };
        if (op === 'del') return { change: 'borttagen', id: o.id, type: o.type, text: o.text, values: o.props };
        const changes = {};
        for (const k of new Set([...Object.keys(o.props), ...Object.keys(c.props)])) if (JSON.stringify(o.props[k]) !== JSON.stringify(c.props[k])) changes[k] = [o.props[k], c.props[k]];
        return { change: 'ändrad', id: c.id, type: c.type, text: c.text, changes };
      });
      if (!asText) return objs;
      if (!objs.length) return 'Inga skillnader.';
      const short = (t) => String(t).replace(/_{6,}/g, (m) => `${m.length} × _`);
      const show = (v) => (typeof v === 'string' ? `"${short(v)}"` : String(v));
      const KEEP = ['x', 'y', 'width', 'height', 'length', 'size', 'bold', 'color', 'frameType', 'cornerDiameter'];
      const lines = objs.map((o) => {
        const head = `${o.change} ${o.id} ${o.type}${o.text ? ` "${short(o.text)}"` : ''}`;
        if (o.changes) return `${head}: ${Object.entries(o.changes).map(([k, [f, t]]) => `${k} ${show(f)} → ${show(t)}`).join(', ')}`;
        return `${head}: ${KEEP.filter((k) => k in o.values).map((k) => `${k} ${show(o.values[k])}`).join(', ')}`;
      });
      const ref = against.trimStart().startsWith('{') ? 'text' : `'${against}'`;
      return paged(lines, page, (n) => `diff(${ref}, {text: true, page: ${n}})`);
    },
    /** Mallen som text, klar att spara i kolumnen template. */
    template({ page } = {}) {
      need();
      const t = state.tpl.serialize();
      if (page === undefined) return t;
      // Sidor om 900 tecken, för verktyg som kapar långa svar. Sidorna satta efter varandra ger hela texten.
      const pages = Math.max(1, Math.ceil(t.length / 900)), n = num('page', page, 1);
      if (n > pages) throw new Error(`Det finns ${pages} sidor.`);
      return { page: n, pages, length: t.length, text: t.slice((n - 1) * 900, n * 900) };
    },
    changed: () => !!state.tpl && state.tpl.serialize() !== state.original,
    /** SQL som uppdaterar raden i rtpl, i en transaktion som slutar med ROLLBACK. */
    sql({ name, pgm, foretagKod, sprakkod } = {}) {
      need();
      const d = state.sql ?? {};
      $('#sqlName').value = name ?? d.name ?? state.name ?? '';
      $('#sqlPgm').value = pgm ?? d.pgm ?? (state.tpl.kind === 'overlay' ? 'mall' : '');
      $('#sqlFtg').value = foretagKod ?? d.ftg ?? lastSql.ftg;
      $('#sqlSprak').value = sprakkod ?? d.sp ?? lastSql.sp;
      return sqlText();
    },
    /**
     * Utan argument: varningarna som text (som tidigare). Med ett objekt: [{level, code, ids, message}], filtrerat på
     * level ('warning' | 'info'), code och id. Koder: page, parent, dup, wide, overlap, box, shadow, general.
     */
    warnings(opts = {}) {
      need();
      if (opts === null || typeof opts !== 'object') throw new Error("Ange filtret som ett objekt, t.ex. warnings({level: 'warning'}).");
      const { level, code, id, text: asText = false, page } = opts;
      if (code !== undefined && typeof code !== 'string') throw new Error("code anges som text, t.ex. warnings({code: 'overlap'}).");
      if (level !== undefined && !['warning', 'info'].includes(level)) throw new Error("level ska vara 'warning' eller 'info'.");
      const list = warnAll.map((x) => ({ level: x.info ? 'info' : 'warning', code: x.kind ?? 'general', ids: [x.it?.id, x.other?.id].filter(Boolean), message: x.text ?? String(x) }))
        .filter((x) => (!level || x.level === level) && (!code || x.code === code) && (!id || x.ids.includes(id)));
      if (!asText) return list;
      if (!list.length) return 'Inga varningar.';
      const f = [level && `level: '${level}'`, code && `code: '${code}'`, id && `id: '${id}'`].filter(Boolean);
      return paged(list.map((x) => `${x.level} ${x.code} ${x.ids.join(' ')}: ${x.message.replace(/^Upplysning: /, '')}`), page, (n) => `warnings({${[...f, 'text: true', `page: ${n}`].join(', ')}})`);
    },
    /**
     * Förhandsvisning av eller på. opts: rows (exempelrader i skrollfönster), data ({term eller tabell.term: värde
     * eller lista värden per rad}, gäller tills sidan laddas om och sparas inte) och zoom (1 = 100 %).
     */
    preview(on = true, opts) {
      if (opts !== undefined) {
        if (opts === null || typeof opts !== 'object') throw new Error('Ange inställningarna som ett objekt, t.ex. preview(true, {rows: 12}).');
        const { rows, data, zoom } = opts;
        if (rows !== undefined) $('#previewRows').value = String(Math.min(50, Math.round(num('rows', rows, 1))));
        if (data !== undefined) {
          if (data === null || typeof data !== 'object' || Array.isArray(data)) throw new Error("data anges som ett objekt, t.ex. {ftgnamn: 'AB Exempel', artnr: ['100', '200']}.");
          for (const [k, v] of Object.entries(data)) sampleMap.set(k.trim().toLowerCase(), [v].flat().map(String));
        }
        if (zoom !== undefined) {
          // Zoom är en faktor (1 = 100 %). Text som '100%' tas som procent.
          const pct = typeof zoom === 'string' && /%\s*$/.test(zoom);
          const zf = pct ? num('zoom', zoom.replace(/%\s*$/, '').trim()) / 100 : num('zoom', zoom);
          if (zf < 0.25 || zf > 8) throw new Error(`zoom är en faktor mellan 0.25 och 8 (1 = 100 %), eller text som '150%'. Fick ${JSON.stringify(zoom)}.`);
          setZoom(zf);
        }
      }
      setMode(on ? 'preview' : 'design');
      if (opts !== undefined) { renderPage(); renderStatus(); return { preview: preview(), rows: +$('#previewRows').value, zoom: state.zoom }; }
      return preview();
    },
    /** Byter läge: 'design', 'preview' eller 'code'. Utan argument: nuvarande läge. */
    mode(m) {
      if (m !== undefined) { if (!['design', 'preview', 'code'].includes(m)) throw new Error("Läget ska vara 'design', 'preview' eller 'code'."); setMode(m); }
      return mode();
    },
    docs: () => {
      const lib = Object.keys(library()).map((n) => n.toLowerCase());
      return state.docs.map((d, i) => {
        const name = (i === state.active ? state.name || state.fileName : d.name || d.fileName) || '';
        const o = { index: i, active: i === state.active, name, kind: d.tpl.kind === 'overlay' ? 'överlagrad mall' : 'rapportmall' };
        if (d.tpl.kind === 'overlay' && lib.includes(String(i === state.active ? state.name : d.name).toLowerCase())) o.library = true;
        return o;
      });
    },
    /** Överlagringarna i biblioteket: [{name, saved, changed}]. changed: texten skiljer sig från när posten skapades. */
    library: () => Object.entries(library()).map(([name, e]) => ({ name, saved: e.saved ?? null, changed: !!e.original && e.original !== e.text })),
    /** Återställer en biblioteksöverlagring till texten den hade när den skapades. */
    libraryRestore(name) {
      noBatch('libraryRestore');
      const lib = library(), k = Object.keys(lib).find((n) => n.toLowerCase() === String(name ?? '').toLowerCase());
      if (!k) throw new Error(`Biblioteket har ingen överlagring ${name}. Finns: ${Object.keys(lib).join(', ') || 'inga'}.`);
      const i = state.docs.findIndex((d, j) => d.tpl.kind === 'overlay' && String(j === state.active ? state.name : d.name).toLowerCase() === k.toLowerCase());
      if (i >= 0) throw new Error(`${k} är öppen (index ${i}) och skulle sparas tillbaka. Använd activate(${i}) och restore('original') i stället.`);
      if (!lib[k].original || lib[k].original === lib[k].text) return api.library().find((x) => x.name === k);
      lib[k] = { text: lib[k].original, saved: new Date().toISOString(), original: lib[k].original };
      if (!writeStorage(LIB_KEY, lib)) throw new Error('Biblioteket kunde inte sparas: webbläsarens lagring är full.');
      renderLibrary();
      return api.library().find((x) => x.name === k);
    },
    activate(i) { noBatch('activate'); if (!state.docs[i]) throw new Error(`Ingen mall med index ${i}.`); activate(i); return api.info(); },
  };
  // Senaste felet sparas, eftersom vissa webbläsarverktyg visar ett kastat fel som "failed" utan meddelande.
  // Fel från ett anrop direkt i batch(fn) får anropets nummer, metod och argument, så att man ser vilket som föll.
  let lastErr = null, depth = 0, batchCalls = 0, inBatch = false;
  const argText = (args) => { const t = args.map((a) => { try { return JSON.stringify(a); } catch { return String(a); } }).join(', '); return t.length > 120 ? `${t.slice(0, 117)}…` : t; };
  for (const [k, fn] of Object.entries(api)) {
    if (typeof fn !== 'function') continue;
    api[k] = function (...args) {
      depth++;
      const top = k === 'batch' && depth === 1 && !batching;
      if (top) { inBatch = true; batchCalls = 0; }
      const n = inBatch && depth === 2 ? ++batchCalls : 0;
      try { return fn.apply(this, args); } catch (e) {
        if (n && e instanceof Error && !e.tagged) { e.message = `anrop ${n} i batch, ${k}(${argText(args)}): ${e.message}`; e.tagged = true; }
        lastErr = { method: k, message: e.message, at: new Date().toISOString() };
        throw e;
      } finally { depth--; if (top) inBatch = false; }
    };
  }
  /** Senaste felet från ett API-anrop: {method, message, at}, eller null. */
  api.lastError = () => lastErr;
  /** Gör varningskoder till upplysningar, eller slår på alla igen med null. */
  api.mute = (codes) => {
    if (codes === null) mutedCodes.clear();
    else for (const c of [codes].flat()) { if (typeof c !== 'string' || !c) throw new Error("Ange en kod, t.ex. mute('overlap'), eller null."); mutedCodes.add(c); }
    if (state.tpl) renderWarnings();
    return [...mutedCodes];
  };
  window.rtplEditor = api;
})();

// Raden i ytan gör API:t synligt för den som bara läser sidan. Knappen visar help() utan dialogruta.
const apiHelpShow = (on) => {
  if (on) $('#apiHelp').textContent = window.rtplEditor.help();
  $('#apiHelp').hidden = !on;
  $('#bApi').setAttribute('aria-expanded', String(on));
};
$('#bApi').addEventListener('click', () => apiHelpShow($('#apiHelp').hidden));
document.addEventListener('mousedown', (e) => { if (!$('#apiHelp').hidden && !e.target.closest('#apiBar')) apiHelpShow(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#apiHelp').hidden) { apiHelpShow(false); e.stopPropagation(); } }, true);
