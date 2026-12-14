import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decode, encode, parse, serialize, structure } from '../src/cst.ts';
import { RtplTemplate, FieldType, ScrollType, headerLength, fieldLength } from '../src/model.ts';

// Syntetisk mall i samma form som Jeeves skriver (v26). Ingen kunddata.
const FONT = '0,1,0,-1,-13,0,-10,0,0,400,0,0,0,1,3,2,1,34,Arial,0';
const WFONT = '-13,0,-10,0,0,400,0,0,0,0,3,2,1,34,Arial,0';
const V26 = [
  '{26,0,0,0,0,0,0,0,0,0,0,0,0,0,0,,0,{},PDF Printer,,1,7,9,2970,2100,-3,2,1,0,0,,1,1,14,0,0,0,',
  '{Sidhuvud,Sidfot}',
  '{Kopia nr 1',
  '{26,Frame_test,34,12,525,270,0,1,4,N',
  '{w1,"Fönster, ett",34,12,524,264,',
  `0,1,0,${WFONT},0,0,0,0,0,0,2,Y,N`,
  '{artnr,ar,Artikelnr,40,20,16,Y,N,N,N, ,1,N,N,1,',
  `${FONT}}`,
  '{,,Rubrik,40,10,53,Y,N,12,N, ,1,N,N,0,',
  `${FONT}}`,
  '}}}}',
].join('\n');

test('round-trip är tecken-identisk', () => {
  assert.equal(serialize(parse(V26)), V26);
});

test('tomma fält, citat och inline-nod bevaras', () => {
  const s = '{a,,"b, c",{},"x""y",}';
  const n = parse(s);
  assert.equal(serialize(n), s);
  const { values } = structure(structure(n).children[0]);
  assert.equal(values.length, 6);
  assert.equal(values[3].kind, 'node');
  assert.equal(values[1].kind === 'text' && values[1].part.raw, '');
});

test('citat mitt i ett värde växlar läge som i jvs01.dll', () => {
  const n = parse('{a"b,c"d,e}');
  const { values } = structure(n.parts.find((p) => p.type === 'node')!.node);
  assert.equal(values.length, 2);
  assert.equal(values[0].kind === 'text' && decode(values[0].part.raw), 'ab,cd');
});

test('decode/encode', () => {
  assert.equal(decode('"Egna, header"'), 'Egna, header');
  assert.equal(decode('"a""b"'), 'ab');
  assert.equal(decode('a"b,c"d'), 'ab,cd');
  assert.equal(encode('Egna, header'), '"Egna, header"');
  assert.equal(encode(' '), ' ');
  assert.throws(() => encode('12" rör'));
  assert.throws(() => encode('x'.repeat(1023)));
  assert.throws(() => encode('a{b'));
  assert.throws(() => encode('rad\nbrytning'));
});

test('typade vyer läser rätt positioner', () => {
  const t = RtplTemplate.parse(V26);
  assert.equal(t.kind, 'report');
  assert.equal(t.version, 26);
  const h = t.header!;
  assert.equal(h.count, headerLength(26));
  assert.equal(h.get('printerName'), 'PDF Printer');
  assert.equal(h.int('paperSize'), 9);
  assert.equal(h.int('gridSize'), 14);
  assert.deepEqual(t.overlays, ['Sidhuvud', 'Sidfot']);
  assert.equal(t.copies.length, 1);
  assert.equal(t.copies[0].get('name'), 'Kopia nr 1');

  const frame = t.frames[0];
  assert.equal(frame.get('name'), 'Frame_test');
  assert.equal(frame.int('cornerDiameter'), 4);

  const w = frame.windows[0];
  assert.equal(w.count, 34);
  assert.equal(w.get('prompt'), 'Fönster, ett');
  assert.equal(w.int('level'), 2);
  assert.equal(w.bool('newPage'), true);
  assert.equal(w.int('scrollType'), ScrollType.Fixed);
  assert.equal(w.font.faceName, 'Arial');
  assert.equal(w.font.sizePt, 10);

  const [data, text] = w.fields;
  assert.equal(data.count, fieldLength(26));
  assert.equal(data.get('table'), 'ar');
  assert.equal(data.int('length'), 16);
  assert.equal(data.fieldType, FieldType.Data);
  assert.equal(data.int('decimalControl'), -1);
  assert.equal(data.font.faceName, 'Arial');
  assert.equal(data.get('fillChar'), ' ');
  assert.equal(text.isFixedText, true);
  assert.equal(text.get('prompt'), 'Rubrik');
  assert.equal(text.textHeight, 12);
});

test('v23-fält har 33 värden och samma namn', () => {
  const s = `{k2,__p,SIGN,471,12,6,Y,N,N,N,N,N,1,\n${FONT}}`;
  const f = new (RtplTemplate.prototype.constructor as typeof RtplTemplate)(parse(`1,F,0,0,1,1,0,1,0,N\n{w,w,0,0,1,1,\n0,1,0,${WFONT},0,0,0,0,0,0,0,N,N\n${s}}`));
  const field = f.overlayFrame!.windows[0].fields[0];
  assert.equal(field.count, 33);
  assert.equal(field.get('table'), '__p');
  assert.equal(field.bool('suppressOnZero'), false);
  assert.equal(field.int('fieldType'), 1);
});

test('redigering ändrar bara berört värde', () => {
  const t = RtplTemplate.parse(V26);
  const field = t.frames[0].windows[0].fields[0];
  field.set('x', 100);
  field.set('prompt', 'Art, nr');
  field.set('invisible', true);
  const out = t.serialize();
  const expected = V26.replace('{artnr,ar,Artikelnr,40,20,16,Y,N,', '{artnr,ar,"Art, nr",100,20,16,Y,Y,');
  assert.equal(out, expected);
});

test('tomt fält kan få ett värde', () => {
  const t = RtplTemplate.parse(V26);
  t.header!.set('portName', 'LPT1');
  assert.ok(t.serialize().includes(',PDF Printer,LPT1,1,7,9,'));
});

test('överlagrad mall (pgm = mall) saknar huvud', () => {
  const s = `26,Frame,27,744,532,62,0,1,16,N\n{Win1,Win1,450,747,96,54,\n0,1,0,${WFONT},0,0,0,0,0,0,0,N,N\n{,,Bankgiro:,450,747,26,Y,N,10,N, ,1,N,N,0,\n${FONT}}\n}`;
  const t = RtplTemplate.parse(s);
  assert.equal(t.kind, 'overlay');
  assert.equal(t.version, 26);
  assert.equal(t.header, null);
  assert.equal(t.overlayFrame!.count, 10);
  assert.equal(t.frames[0].windows[0].fields[0].get('prompt'), 'Bankgiro:');
  assert.equal(t.serialize(), s);
});

test('syntaxfel ger position', () => {
  assert.throws(() => parse('{a,b', { strict: true }), /Saknar avslutande/);
  assert.throws(() => parse('a}'), /Oväntad/);
  assert.throws(() => parse('{"abc}'), /Oavslutad/);
});

test('saknad avslutande } tolereras och round-trippar', () => {
  const s = '{23,{},,,1\n{}\n{Original\n{23,F,0,0,1,1,0,1,0,N\n}';
  const t = RtplTemplate.parse(s);
  assert.equal(t.serialize(), s);
  assert.equal(t.header!.hasFontList, true);
  assert.equal(t.warnings.length, 2);
});
