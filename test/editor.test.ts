// Redigering i editorn, körd i en riktig webbläsare via window.rtplEditor.
// Varje test öppnar en exempelmall, redigerar och kontrollerar att resultatet är en giltig mall
// (samma fältantal per version, inga parservarningar) och att ångra ger tillbaka originalet tecken för tecken.
// Kräver Chrome eller Edge; sökväg kan anges med RTPL_BROWSER. Saknas webbläsare hoppas testerna över.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RtplTemplate, fieldLength } from '../src/model.ts';
import { examples } from '../src/examples.ts';
import { findBrowser, openPage, type Page } from './browser.ts';

const browser = findBrowser();
const root = join(import.meta.dirname, '..');
const [faktura, plock] = examples();

/** Mallen ska gå att läsa: inga varningar och rätt antal värden i varje fönster och fält. */
function assertValid(text: string) {
  const t = RtplTemplate.parse(text);
  assert.deepEqual(t.warnings, []);
  assert.equal(t.serialize(), text);
  const frames = t.kind === 'report' ? t.copies.flatMap((c) => c.frames) : [t.overlayFrame!];
  for (const fr of frames) for (const w of fr.windows) {
    assert.equal(w.count, 34, `fönstret ${w.get('name')}`);
    for (const f of w.fields) assert.equal(f.count, fieldLength(t.version), `fält i ${w.get('name')}`);
  }
  return t;
}

describe('editorn i webbläsaren', { skip: browser ? false : 'ingen Chrome/Edge hittades (sätt RTPL_BROWSER)' }, () => {
  let page: Page;
  /** Anropar rtplEditor i sidan. Argumenten skickas som JSON. */
  const ed = <T = any>(fn: string, ...args: unknown[]) =>
    page.eval<T>(`rtplEditor.${fn}(${args.map((a) => JSON.stringify(a)).join(',')})`);
  /** Som ed, men ger felmeddelandet om anropet kastar (annars null). */
  const edError = (fn: string, ...args: unknown[]) =>
    page.eval<string | null>(`(() => { try { rtplEditor.${fn}(${args.map((a) => JSON.stringify(a)).join(',')}); return null } catch (e) { return e.message } })()`);
  /** Varningarnas text, i den ordning warnings() ger dem. */
  const wmsg = () => page.eval<string[]>('rtplEditor.warnings().map((w) => w.message)');
  const open = async (text: string) => { await ed('open', text); assert.equal(await ed('template'), text); };
  const firstField = async () => (await ed<any[]>('find', { kind: 'field' })).find((f) => f.table && f.name && f.name !== 'NoName');

  before(async () => {
    execFileSync(process.execPath, [join(root, 'web/build.mjs')], { stdio: 'ignore' });
    page = await openPage(browser!, pathToFileURL(join(root, 'web/rtpl-editor.html')).href);
  });
  after(async () => {
    const errors = page?.errors ?? [];
    await page?.close();
    assert.deepEqual(errors, [], 'fel i sidan');
  });

  test('öppna mallar och läsa info', async () => {
    for (const ex of [faktura, plock]) {
      await open(ex.text);
      const info = await ed('info');
      assert.equal(info.open, true);
      assert.equal(info.changed, false);
      assert.ok(info.fields > 10);
      assert.deepEqual(await ed('warnings'), []);
    }
  });

  test('ändra ledtext med komma: citeras, ångra ger originalet', async () => {
    await open(faktura.text);
    const f = (await ed<any[]>('find', { kind: 'field' })).find((x) => x.prompt);
    await ed('set', f.id, { prompt: 'Summa, kr' });
    assert.equal((await ed('get', f.id)).props.prompt, 'Summa, kr');
    const text = await ed<string>('template');
    assert.ok(text.includes('"Summa, kr"'));
    assertValid(text);
    assert.equal(await ed('changed'), true);
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
    await ed('redo');
    assert.equal(await ed('template'), text);
  });

  test('värden som Jeeves inte kan läsa avvisas utan att mallen ändras', async () => {
    await open(faktura.text);
    const f = (await ed<any[]>('find', { kind: 'field' })).find((x) => x.prompt);
    for (const bad of ['12" rör', 'a{b', 'a}b', 'rad\nbrytning', 'x'.repeat(1023)]) {
      assert.ok(await edError('set', f.id, { prompt: bad }), `${JSON.stringify(bad).slice(0, 20)} borde avvisas`);
      assert.equal(await ed('template'), faktura.text);
    }
    assert.equal(await ed('changed'), false);
  });

  test('skrivskyddade och okända egenskaper avvisas', async () => {
    await open(faktura.text);
    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    assert.match((await edError('set', w.id, { level: 3 }))!, /skrivskyddad/);
    assert.match((await edError('set', w.id, { finnsInte: 1 }))!, /Okänd egenskap/);
    assert.equal(await ed('template'), faktura.text);
  });

  test('flytta och ändra storlek', async () => {
    await open(plock.text);
    const f = await firstField();
    const moved = (await ed<any[]>('move', [f.id], 10, 5))[0];
    assert.equal(moved.x, f.x + 10);
    assert.equal(moved.y, f.y + 5);
    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    const r = await ed('resize', w.id, w.width + 20, w.height + 10);
    assert.equal(r.width, w.width + 20);
    assert.equal(r.height, w.height + 10);
    assertValid(await ed('template'));
    await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), plock.text);
  });

  test('flytta ett fönster flyttar dess fält', async () => {
    await open(plock.text);
    const w = (await ed<any[]>('find', { kind: 'window' })).find((x) => x.children.length);
    const before = await ed('get', w.children[0]);
    await ed('set', w.id, { x: w.x + 8 });
    const after = await ed('get', w.children[0]);
    assert.equal(after.x, before.x + 8);
    assertValid(await ed('template'));
  });

  test('duplicera fält, fönster och ram, med varningar för dubbletter', async () => {
    await open(plock.text);
    const before = await ed('info');
    const f = await firstField();
    const nf = await ed('duplicate', f.id, { dx: 0, dy: 20 });
    assert.equal(nf.name, f.name);
    assert.equal((await ed('info')).fields, before.fields + 1);
    assert.ok((await wmsg()).some((x) => x.includes('två gånger')));
    assertValid(await ed('template'));
    await ed('undo');

    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    await ed('duplicate', w.id);
    assert.equal((await ed('info')).windows, before.windows + 1);
    assertValid(await ed('template'));
    await ed('undo');

    const fr = (await ed<any[]>('find', { kind: 'frame' }))[0];
    await ed('duplicate', fr.id);
    assert.equal((await ed('info')).frames, before.frames + 1);
    assert.ok((await wmsg()).some((x) => x.includes(`Ramen ${fr.name} finns två gånger`)));
    await ed('undo');

    assert.equal(await ed('template'), plock.text);
    assert.deepEqual(await ed('warnings'), []);
  });

  test('ta bort och ångra', async () => {
    await open(faktura.text);
    const before = await ed('info');
    const f = await firstField();
    await ed('remove', [f.id]);
    assert.equal((await ed('info')).fields, before.fields - 1);
    const w = (await ed<any[]>('find', { kind: 'window' })).find((x) => x.children.length > 1);
    await ed('remove', [w.id]);
    assert.equal((await ed('info')).windows, before.windows - 1);
    assertValid(await ed('template'));
    await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('kopiera och klistra in fält i ett annat fönster', async () => {
    await open(plock.text);
    const wins = (await ed<any[]>('find', { kind: 'window' })).filter((x) => x.children.length);
    assert.ok(wins.length >= 2);
    const payload = await ed('copy', [wins[0].children[0]]);
    const n = (await ed('info')).fields;
    const pasted = await ed<any[]>('paste', payload, wins[1].id);
    assert.equal(pasted.length, 1);
    assert.equal(pasted[0].parent, wins[1].id);
    assert.equal((await ed('info')).fields, n + 1);
    assertValid(await ed('template'));
  });

  test('klistra in mellan versioner (v23 → v26) ger rätt fältantal', async () => {
    await open(plock.text);
    const w = (await ed<any[]>('find', { kind: 'window' })).find((x) => x.children.length);
    const payload = await ed('copy', [w.children[0]]);
    await open(faktura.text);
    const target = (await ed<any[]>('find', { kind: 'window' }))[0];
    await ed('paste', payload, target.id);
    const t = assertValid(await ed('template'));
    assert.equal(t.version, 26);
  });

  test('ändra ordning', async () => {
    await open(plock.text);
    const w = (await ed<any[]>('find', { kind: 'window' })).find((x) => x.children.length > 1);
    const first = await ed('get', w.children[0]);
    await ed('reorder', first.id, 'last');
    const kids = (await ed('get', w.id)).children;
    assert.equal(kids.length, w.children.length);
    const last = await ed('get', kids.at(-1));
    assert.deepEqual([last.name, last.prompt, last.x, last.y], [first.name, first.prompt, first.x, first.y]);
    assert.notEqual(await ed('template'), plock.text);
    assertValid(await ed('template'));
    await ed('undo');
    assert.equal(await ed('template'), plock.text);
  });

  test('typsnitt via set()', async () => {
    await open(faktura.text);
    const f = await firstField();
    await ed('set', f.id, { size: 14, bold: true });
    const g = await ed('get', f.id);
    assert.equal(g.font.size, 14);
    assert.equal(g.font.bold, true);
    assertValid(await ed('template'));
  });

  test('mallhuvudet', async () => {
    await open(faktura.text);
    const h = await ed('get', 'header');
    await ed('set', 'header', { copyQuestion: !h.props.copyQuestion });
    assert.notEqual((await ed('get', 'header')).props.copyQuestion, h.props.copyQuestion);
    assertValid(await ed('template'));
  });

  test('överlagring öppnas bredvid rapportmallen', async () => {
    const ov = faktura.overlays![0];
    await open(faktura.text);
    const docs = await ed<any[]>('openOverlay', ov.text, ov.name);
    assert.equal(docs.length, 2);
    assert.equal(docs[1].kind, 'överlagrad mall');
    await ed('activate', 1);
    assertValid(await ed('template'));
    await ed('activate', 0);
  });

  test('SQL slutar med ROLLBACK', async () => {
    await open(faktura.text);
    const sql = await ed<string>('sql', { name: 'test', pgm: 'rfakt', foretagKod: '1', sprakkod: 'sv' });
    assert.match(sql, /ROLLBACK/);
  });

  test('dialog: Kopiera SQL spärras tills fälten är ifyllda, och tangenter når inte mallen bakom', async () => {
    await open(faktura.text);
    const f = await firstField();
    await ed('select', [f.id]);
    const state = () => page.eval(`({ open: document.querySelectorAll('.modal.open').length,
      disabled: document.querySelector('#bSqlCopy').disabled, missing: document.querySelectorAll('#mSql .missing').length })`);
    await page.eval(`document.querySelector('#sqlName').value=''; document.querySelector('#bSql').click()`);
    let s: any = await state();
    assert.equal(s.open, 1);
    assert.equal(s.disabled, true);
    assert.ok(s.missing >= 1);
    await page.eval(`for (const [k, v] of [['#sqlName','test'],['#sqlPgm','rfakt'],['#sqlFtg','1']]) { const e = document.querySelector(k); e.value = v; e.dispatchEvent(new Event('input')); }`);
    s = await state();
    assert.equal(s.disabled, false);
    assert.equal(s.missing, 0);
    const key = (k: string) => page.eval(`document.activeElement.blur(); document.dispatchEvent(new KeyboardEvent('keydown', { key: '${k}', bubbles: true }))`);
    await key('Delete');
    assert.equal(await ed('changed'), false, 'Delete bakom dialogen tog bort fältet');
    await key('Escape');
    assert.equal((await state() as any).open, 0);
  });

  test('datafält med UseAsBmp visas som bildplatshållare i förhandsvisningen', async () => {
    await open(faktura.text);
    const f = await firstField();
    await ed('set', f.id, { useAsBmp: true });
    await ed('mode', 'preview');
    const cls = await page.eval<string>(`document.querySelector('#page [data-id="${f.id}"]').className`);
    assert.match(cls, /\bbmp\b/);
    await ed('mode', 'design');
    assert.doesNotMatch(await page.eval<string>(`document.querySelector('#page [data-id="${f.id}"]').className`), /\bbmp\b/);
    assertValid(await ed('template'));
  });

  test('addField: fast text i foten syns i förhandsvisningen, ändrar mallen och går att ångra', async () => {
    await open(faktura.text);
    const before = (await ed<any[]>('find', { parent: 'window:2.0' })).length;
    const f = await ed<any>('addField', 'window:2.0', { prompt: 'Polr AB, Hörnellgatan 4', x: 40, y: 745, width: 200 });
    assert.equal(f.id, `field:2.0.${before}`);
    assert.deepEqual([f.kind, f.type, f.prompt, f.x, f.y, f.width, f.parent], ['field', 'fast text', 'Polr AB, Hörnellgatan 4', 40, 745, 200, 'window:2.0']);
    assert.deepEqual(f.warnings, []);
    const g0 = await ed<any>('get', f.id);
    assert.deepEqual([g0.font.face, g0.font.size, g0.font.bold], ['Arial', 8, false], 'typsnittet ärvs från fotens sista fasta text');
    const props = g0.props;
    assert.equal(props.length, 200);
    assert.ok(props.isLinked > 0, 'höjden får ett standardvärde');
    assert.equal(await ed('changed'), true);
    const t = assertValid(await ed<string>('template'));
    assert.ok(t.serialize().includes('"Polr AB, Hörnellgatan 4"'), 'komma i texten citeras');
    await ed('preview', true);
    assert.ok(await page.eval<boolean>(`[...document.querySelectorAll('#page .it')].some((e) => e.textContent.includes('Polr AB, Hörnellgatan 4'))`), 'syns i förhandsvisningen');
    await ed('preview', false);
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
    assert.equal(await ed('changed'), false);
  });

  test('addField: datafält, typsnitt och standardvärden', async () => {
    await open(plock.text);
    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    const f = await ed<any>('addField', w.id, { name: 'artnr', table: 'ar', x: w.x + 10, y: w.y + 2, size: 9, bold: true });
    assert.equal(f.type, 'datafält');
    const g = await ed<any>('get', f.id);
    assert.deepEqual([g.props.length, g.font.size, g.font.bold, g.props.isLinked], [10, 9, true, false]);
    await ed('set', f.id, { width: 120 });
    assert.ok((await ed<any>('get', f.id)).props.length > 10, 'width räknas om till tecken');
    const t = assertValid(await ed<string>('template'));
    assert.equal(t.version, (await ed<any>('info')).version);
    await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), plock.text);
  });

  test('addField: varnar men stoppar inte när fältet hamnar utanför sidan eller fönstret', async () => {
    await open(faktura.text);
    const off = await ed<any>('addField', 'window:2.0', { prompt: 'Långt ner', x: 40, y: 900 });
    assert.equal(off.y, 900);
    assert.ok(off.warnings.some((w: string) => /utanför sidan/.test(w)), off.warnings.join(' | '));
    assert.ok(off.warnings.some((w: string) => /utanför fönstret rfaktft/.test(w)));
    assert.ok((await wmsg()).some((w) => /Långt ner går utanför sidan/.test(w)), 'warnings() fångar det också');
    const out = await ed<any>('addField', 'window:2.0', { prompt: 'Över foten', x: 40, y: 650 });
    assert.deepEqual(out.warnings.map((w: string) => /utanför fönstret/.test(w)), [true], 'på sidan men utanför fönstret');
    const d = await ed<any>('addField', 'window:2.0', { name: 'x', table: 'fh', x: 200, y: 750, width: 33 });
    assert.notEqual(d.width, 33, 'datafältets bredd avrundas till hela tecken');
    await ed('undo'); await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('addField och set: felfall ger tydliga fel och lämnar mallen orörd', async () => {
    await open(faktura.text);
    const field = await firstField();
    assert.match(await edError('addField', 'frame:0', { prompt: 'x' }) ?? '', /fönster-id/);
    assert.match(await edError('addField', 'window:99.0', { prompt: 'x' }) ?? '', /Hittar inget objekt/);
    assert.match(await edError('addField', 'window:0.0', { prompt: 'x', bredd: 3 }) ?? '', /Okänd egenskap bredd/);
    assert.match(await edError('addField', 'window:0.0', { type: 'tabell' }) ?? '', /Okänd typ/);
    assert.match(await edError('addField', 'window:0.0', { type: 'data' }) ?? '', /behöver name/);
    assert.match(await edError('set', field.id, { height: 20 }) ?? '', /följer typsnittet/);
    assert.equal(await ed('template'), faktura.text);
    assert.equal(await ed('changed'), false);
  });

  test('ogiltiga tal och ja/nej-värden kastar innan mallen ändras, utan ångra-steg', async () => {
    await open(faktura.text);
    const field = await firstField();
    const fx = (await ed<any[]>('find', { kind: 'field' })).find((f) => f.type === 'fast text');
    const win = (await ed<any[]>('find', { kind: 'window' }))[0];
    // En giltig ändring först: om ett felaktigt anrop lämnade ett ångra-steg skulle undo() inte nå originalet.
    await ed('set', field.id, { x: field.x + 1 });
    const changed = await ed<string>('template');
    const cases: [string, unknown[], RegExp][] = [
      ['set', [field.id, { x: 'abc' }], /x ska vara ett tal, fick "abc"/],
      ['set', [field.id, { y: '' }], /y ska vara ett tal/],
      ['set', [field.id, { penSize: 'tjock' }], /penSize ska vara ett tal/],
      ['set', [win.id, { width: 'bred' }], /width ska vara ett tal/],
      ['set', [field.id, { size: 'stor' }], /size ska vara ett tal/],
      ['set', [field.id, { size: 0 }], /size ska vara minst 1/],
      ['set', [field.id, { size: 0.4 }], /size ska vara minst 1/],
      ['set', [field.id, { bold: 'nej' }], /bold är ja\/nej/],
      ['set', [field.id, { invisible: 'nej' }], /invisible är ja\/nej/],
      ['set', [field.id, { invisible: 2 }], /invisible är ja\/nej/],
      ['set', [win.id, { scaling: 'ja' }], /scaling är ja\/nej/],
      ['set', [fx.id, { width: 'abc' }], /width ska vara ett tal/],
      ['set', [field.id, { prompt: null }], /prompt ska vara text/],
      ['addField', [win.id, { prompt: 'x', x: 'abc' }], /x ska vara ett tal/],
      ['addField', [win.id, { prompt: 'x', y: undefined }], /y ska vara ett tal, fick undefined/],
      ['move', [field.id, 'abc', 0], /dx ska vara ett tal/],
      ['move', [field.id, 0, NaN], /dy ska vara ett tal/],
      ['duplicate', [field.id, { dx: 'abc' }], /dx ska vara ett tal/],
      ['resize', [fx.id, 'abc', 10], /bredd ska vara ett tal/],
      ['resize', [fx.id, 0, 10], /bredd ska vara minst 1/],
      ['resize', [win.id, 100, -5], /höjd ska vara minst 1/],
    ];
    for (const [fn, args, re] of cases) {
      // NaN och undefined går inte genom JSON: skicka argumenten som källkod.
      const src = args.map((a) => a === undefined ? 'undefined' : Number.isNaN(a) ? 'NaN' : JSON.stringify(a, (_k, v) => v === undefined ? '__U__' : v).replace(/"__U__"/g, 'undefined')).join(',');
      const err = await page.eval<string | null>(`(() => { try { rtplEditor.${fn}(${src}); return null } catch (e) { return e.message } })()`);
      assert.match(err ?? 'inget fel', re, `${fn}(${src})`);
      assert.equal(await ed('template'), changed, `${fn}(${src}) ändrade mallen`);
    }
    await ed('undo');
    assert.equal(await ed('template'), faktura.text, 'inget ångra-steg från de felaktiga anropen');
    // Numeriska strängar och 1/0 godtas fortfarande.
    await ed('set', field.id, { x: '50', invisible: 1, bold: 0, size: '9' });
    const g = await ed<any>('get', field.id);
    assert.deepEqual([g.x, g.props.invisible, g.font.bold, g.font.size], [50, true, false, 9]);
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('minsta värden och koder: set kastar, men tillåtna 0 och negativa värden går', async () => {
    await open(faktura.text);
    const fx = (await ed<any[]>('find', { kind: 'field' })).find((f) => f.type === 'fast text');
    const data = await firstField();
    const win = (await ed<any[]>('find', { kind: 'window' }))[0];
    const fr = (await ed<any[]>('find', { kind: 'frame' }))[0];
    const bad: [string, object, RegExp][] = [
      [win.id, { width: -5 }, /width ska vara minst 1/], [win.id, { width: 0 }, /width ska vara minst 1/],
      [fr.id, { height: 0 }, /height ska vara minst 1/], [fx.id, { length: -5 }, /length ska vara minst 1/],
      [fx.id, { penSize: -5 }, /penSize ska vara minst 0/], [data.id, { length: -1 }, /length ska vara minst 0/],
      [data.id, { decimalControl: -2 }, /decimalControl ska vara minst -1/], ['header', { paperTray: 0 }, /paperTray ska vara minst 1/],
      [data.id, { fieldType: 99 }, /fieldType 99 är ingen giltig kod. Giltiga: 0 Fast text, 1 Datafält, 2 Bitmapp, 3 Länkad ledtext/],
      [win.id, { scrollType: 3 }, /scrollType 3 är ingen giltig kod/], [fr.id, { frameType: 7 }, /frameType 7 är ingen giltig kod/],
      ['header', { orientation: 0 }, /orientation 0 är ingen giltig kod/],
    ];
    for (const [id, v, re] of bad) {
      assert.match(await edError('set', id, v) ?? 'inget fel', re, `${id} ${JSON.stringify(v)}`);
      assert.equal(await ed('template'), faktura.text, `${id} ${JSON.stringify(v)} ändrade mallen`);
    }
    // Tillåtet: negativ position och decimalkontroll -1, längd 0 på datafält, höjd 0 på fast text, egna pappersformat.
    await ed('set', fx.id, { x: -10, isLinked: 0, penSize: 0 });
    await ed('set', data.id, { length: 0, decimalControl: -1, fieldType: 3 });
    await ed('set', win.id, { scrollType: 101, spaceBeforeFirst: -4 });
    await ed('set', 'header', { printQuality: -3, paperSize: 256 });
    assertValid(await ed<string>('template'));
    for (let i = 0; i < 4; i++) await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('en okänd kod i en befintlig mall öppnas, sparas oförändrad och får stå kvar', async () => {
    const text = faktura.text.replace('{,,FAKTURA,380,112,120,Y,N,22,N, ,0,N,N,0,\n0,', '{,,FAKTURA,380,112,120,Y,N,22,N, ,0,N,N,0,\n5,');
    assert.notEqual(text, faktura.text);
    await open(text);
    const f = (await ed<any[]>('find', { kind: 'field', text: 'FAKTURA' })).find((x) => x.prompt === 'FAKTURA');
    assert.equal((await ed<any>('get', f.id)).props.frameType, 5);
    await ed('set', f.id, { frameType: 5, bold: true });
    await ed('undo');
    assert.equal(await ed('template'), text);
    assert.match(await edError('set', f.id, { frameType: 6 }) ?? '', /ingen giltig kod/);
    assert.equal(await ed('template'), text);
  });

  test('ett anrop som kastar behåller gör om-historiken', async () => {
    await open(faktura.text);
    const f = await firstField();
    await ed('set', f.id, { x: 50 });
    const after = await ed<string>('template');
    await ed('undo');
    assert.match(await edError('set', f.id, { x: 'abc' }) ?? '', /ska vara ett tal/);
    assert.match(await edError('move', f.id, 'abc', 0) ?? '', /ska vara ett tal/);
    assert.match(await edError('addField', 'window:0.0', { prompt: 'x', okänd: 1 }) ?? '', /Okänd egenskap/);
    assert.equal(await ed('template'), faktura.text);
    await ed('redo');
    assert.equal(await ed('template'), after, 'redo ska fortfarande göra om set x 50');
    await ed('undo');
  });

  test('batch: många ändringar blir ett ångra-steg, och ett fel rullar tillbaka allt', async () => {
    await open(faktura.text);
    const f = await firstField();
    await ed('set', f.id, { x: f.x + 5 });
    const one = await ed<string>('template');
    await ed('undo');
    // Gör om-historiken från före batchen ska finnas kvar om batchen misslyckas.
    const err = await page.eval<string>(`(() => { try { rtplEditor.batch(() => {
      rtplEditor.set('${f.id}', { x: 10 });
      rtplEditor.addField('window:2.0', { prompt: 'Ny', x: 40, y: 745 });
      rtplEditor.set('${f.id}', { y: 'abc' });
    }); return null } catch (e) { return e.message } })()`);
    assert.match(err, /batch\(\) rullades tillbaka.*y ska vara ett tal/);
    assert.equal(await ed('template'), faktura.text);
    await ed('redo');
    assert.equal(await ed('template'), one, 'gör om-historiken finns kvar');
    await ed('undo');
    const n = await page.eval<number>(`rtplEditor.batch(() => {
      rtplEditor.set('${f.id}', { x: 10, bold: true });
      const a = rtplEditor.addField('window:2.0', { prompt: 'Ett', x: 40, y: 745 });
      rtplEditor.set(a.id, { size: 7 });
      rtplEditor.addField('window:2.0', { prompt: 'Två', x: 40, y: 757 });
      rtplEditor.move('${f.id}', 0, 3);
      return rtplEditor.find({ parent: 'window:2.0' }).length;
    })`);
    assert.ok(n > 2);
    const after = await ed<string>('template');
    assertValid(after);
    await ed('undo');
    assert.equal(await ed('template'), faktura.text, 'ett enda undo tar bort hela batchen');
    await ed('redo');
    assert.equal(await ed('template'), after);
    await ed('undo');
    assert.match(await page.eval<string>(`(() => { try { rtplEditor.batch(() => rtplEditor.undo()); } catch (e) { return e.message } })()`), /undo\(\) går inte inuti batch/);
    assert.match(await page.eval<string>(`(() => { try { rtplEditor.batch(async () => {}); } catch (e) { return e.message } })()`), /synkron/);
    assert.equal(await ed('template'), faktura.text);
  });

  test('apply: lista av anrop som ett steg, med stegnummer i felet', async () => {
    await open(faktura.text);
    const f = await firstField();
    const res = await ed<any[]>('apply', [['set', f.id, { x: 12 }], ['addField', 'window:2.0', { prompt: 'Rad', x: 40, y: 745 }]]);
    assert.equal(res.length, 2);
    assert.equal(res[1].prompt, 'Rad');
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
    assert.match(await edError('apply', [['set', f.id, { x: 12 }], ['set', f.id, { fieldType: 99 }]]) ?? '', /steg 2 \(set\): fieldType 99/);
    assert.match(await edError('apply', [['finnsInte', 1]]) ?? '', /steg 1/);
    assert.equal(await ed('template'), faktura.text);
  });

  test('snapshot och restore: tillbaka till en sparad version, som går att ångra och inte ändrar Original', async () => {
    await open(faktura.text);
    const f = await firstField();
    const s0 = await ed<any>('snapshot', 'start');
    await ed('set', f.id, { x: 11 });
    const s1 = await ed<any>('snapshot');
    const mid = await ed<string>('template');
    await ed('set', f.id, { x: 22 });
    await ed('set', f.id, { bold: true });
    const last = await ed<string>('template');
    await ed('restore', s1.id);
    assert.equal(await ed('template'), mid);
    await ed('restore', 'start');
    assert.equal(await ed('template'), faktura.text);
    assert.equal(await ed('changed'), false, 'Original är fortfarande originalet');
    assert.deepEqual((await ed<any[]>('snapshots')).map((x) => [x.id, x.current]), [[s0.id, true], [s1.id, false]]);
    await ed('undo');
    assert.equal(await ed('template'), mid, 'restore går att ångra');
    await ed('undo');
    assert.equal(await ed('template'), last);
    assert.match(await edError('restore', 'finns-inte') ?? '', /Ingen sparad version/);
  });

  test('right: högerkant för fast text, datafält och fönster', async () => {
    await open(faktura.text);
    const m = await ed<any>('measure', 'Belopp', { size: 8, bold: true });
    assert.ok(m.width > 15 && m.width < 40, `Belopp i 8 pt fet: ${m.width} pt`);
    const f = await ed<any>('addField', 'window:2.0', { prompt: 'Belopp', right: 558, y: 745, size: 8, bold: true });
    assert.equal(f.width, Math.ceil(m.width), 'utan width blir bredden textens bredd');
    assert.equal(f.x + f.width, 558);
    await ed('set', f.id, { width: 100, right: 500 });
    const g = await ed<any>('get', f.id);
    assert.deepEqual([g.x, g.width], [400, 100], 'med width hamnar fältets högra kant vid right');
    const data = await firstField();
    await ed('set', data.id, { right: 300 });
    const d = await ed<any>('get', data.id);
    assert.equal(d.x + d.width, 300);
    const win = (await ed<any[]>('find', { kind: 'window' }))[0];
    await ed('set', win.id, { right: 540 });
    const w = await ed<any>('get', win.id);
    assert.equal(w.x + w.width, 540);
    assert.match(await edError('set', data.id, { x: 1, right: 2 }) ?? '', /antingen x eller right/);
    assert.match(await edError('set', 'header', { right: 2 }) ?? '', /Okänd egenskap right/);
    assert.match(await edError('set', data.id, { right: 'abc' }) ?? '', /right ska vara ett tal/);
    assertValid(await ed<string>('template'));
  });

  test('measure: typsnitt från ett objekt, och tydliga fel', async () => {
    await open(faktura.text);
    const fx = (await ed<any[]>('find', { kind: 'field', text: 'FAKTURA' })).find((x) => x.prompt === 'FAKTURA');
    const a = await ed<any>('measure', 'FAKTURA', fx.id);
    const b = await ed<any>('measure', 'FAKTURA', { face: 'Arial', size: 16, bold: true });
    assert.deepEqual(a, b);
    assert.ok((await ed<any>('measure', 'WWWW', { size: 10 })).width > (await ed<any>('measure', 'iiii', { size: 10 })).width);
    assert.match(await edError('measure', 'x', { size: 0 }) ?? '', /size ska vara minst 1/);
    assert.match(await edError('measure', 'x', 'frame:0') ?? '', /inget typsnitt/);
    assert.match(await edError('measure', null) ?? '', /text ska vara text/);
  });

  test('layout: alla objekt i ett anrop med läge, storlek och typsnitt', async () => {
    await open(faktura.text);
    const all = await ed<any[]>('layout');
    const found = await ed<any[]>('find', {});
    assert.equal(all.length, found.filter((f) => f.name !== 'NoName').length, 'NoName tas inte med');
    assert.equal((await ed<any[]>('layout', { all: true })).length, found.length);
    const fx = all.find((x) => x.text === 'FAKTURA');
    assert.deepEqual([fx.type, fx.size, fx.bold, fx.color, fx.x, fx.y], ['fast text', 16, true, '#000000', 380, 112]);
    const g = await ed<any>('get', fx.id);
    assert.deepEqual([fx.w, fx.h], [g.width, g.height]);
    assert.ok(all.some((x) => x.text === 'fh.faktnr'), 'datafält som tabell.term');
    assert.ok(all.find((x) => x.text === 'fh.intern_kontroll').hidden);
    const foot = await ed<any[]>('layout', { parent: 'window:2.0' });
    assert.ok(foot.length > 0 && foot.every((x) => x.id.startsWith('field:2.0.')));
    assert.ok((await ed<any[]>('layout', { kind: 'frame' })).every((x) => x.size === undefined));
  });

  test('varningar: överlappande fält och för bred text, och upplysning för ruta och skugga', async () => {
    for (const ex of [faktura, plock]) {
      await open(ex.text);
      assert.deepEqual((await wmsg()).filter((w) => /överlappar|bredare än fältet/.test(w)), [], `${ex.id}: inga falska varningar`);
    }
    await open(faktura.text);
    const count = () => page.eval<string>(`document.querySelector('#warnCount').textContent`);
    const base = await count();
    const ws = () => wmsg();
    const over = await ed<any>('addField', 'window:2.0', { prompt: 'Krock', x: 380, y: 706, width: 60 });
    assert.ok(over.warnings.some((w: string) => /Krock.*överlappar.*Netto/.test(w)), over.warnings.join(' | '));
    await ed('undo');
    const wide = await ed<any>('addField', 'window:2.0', { prompt: 'En mycket lång text i ett smalt fält', x: 200, y: 760, width: 20 });
    assert.ok(wide.warnings.some((w: string) => /bredare än fältet|är ca \d+ pt bred men fältet bara 20 pt/.test(w)), wide.warnings.join(' | '));
    await ed('undo');
    const box = await ed<any>('addField', 'window:2.0', { prompt: '', x: 375, y: 702, width: 180, height: 60, frameType: 2 });
    assert.deepEqual(box.warnings, [], 'en ruta är ingen varning');
    assert.ok((await ws()).some((w) => /^Upplysning: .*ligger i en ruta/.test(w)));
    assert.equal(await count(), base, 'upplysningar räknas inte');
    await ed('undo');
    const fx = (await ed<any[]>('layout', { parent: 'window:2.0' })).find((x) => x.text === 'Netto');
    await ed('addField', 'window:2.0', { prompt: 'Netto', x: fx.x + 1, y: fx.y + 1, width: fx.w, size: fx.size });
    assert.ok((await ws()).some((w) => /^Upplysning: .*skugga/.test(w)));
    assert.equal(await count(), base);
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test("help('format') beskriver formatets gränser, och samma fasta text två gånger ger ingen dubblettvarning", async () => {
    const f = await ed<string>('help', 'format');
    for (const re of [/bakgrundsfyllning/, /svarta/, /vänsterställd/, /frameType: 2/, /Duplicated field/]) assert.match(f, re);
    assert.ok(f.length < 1000);
    assert.match(await ed<string>('help'), /help\('format'\)/);
    await open(faktura.text);
    const before = (await wmsg()).length;
    await ed('addField', 'window:2.0', { prompt: 'Kopia', x: 40, y: 760, width: 40 });
    await ed('addField', 'window:2.0', { prompt: 'Kopia', x: 120, y: 760, width: 40 });
    assert.equal((await wmsg()).length, before);
  });

  test('agentstöd: signaturer, exempel, ledtext, before och nya varningar, docs()-namn', async () => {
    const allPages = async (fn: (n: number) => Promise<string>) => { let out = '', n = 1; for (;;) { const t = await fn(n); out += '\n' + t; const m = t.match(/\(sida (\d+) av (\d+)/); if (!m || m[1] === m[2]) return out; n++; } };
    const api = await allPages((n) => ed<string>('help', 'api', n));
    for (const m of ['move(', 'set(', 'batch(', 'layout(', 'measure(', 'restore(']) assert.ok(api.includes('\n' + m) || api.startsWith(m), m);
    assert.match(await ed<string>('help', 'move'), /^move\(id \| \[id\], dx, dy\)/);
    assert.match(await ed<string>('help', 'exempel'), /undo\(\)/);
    assert.match(await edError('help', 'nej') ?? '', /help\('api'\)/);
    const setText = await ed<string>('help', 'set', 'text');
    assert.ok(!setText.includes('; ') && setText.includes('\n- x (tal, pt'), 'en egenskap per rad');

    await ed('open', faktura.text, { fileName: 'faktura.rtpl' });
    assert.equal((await ed<any[]>('docs'))[0].name, (await ed<any>('info')).name);
    assert.ok((await ed<any[]>('docs'))[0].name);

    const f = (await ed<any[]>('find', { kind: 'field', name: 'forfdat' }))[0];
    const g = await ed<any>('get', f.id);
    assert.equal(g.label.text, 'Förfallodatum');
    assert.deepEqual((await ed<any>('get', g.label.id)).labelFor, [f.id]);
    const r = await ed<any[]>('move', [f.id, g.label.id], 0, 10);
    assert.equal(r[0].before.y, f.y);
    assert.equal(r[0].y, f.y + 10);
    assert.ok(r[0].warnings.some((w: string) => /överlappar/.test(w)), r[0].warnings.join(' | '));
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
    const s1 = await ed<any>('set', f.id, { y: f.y + 10 });
    assert.equal(s1.before.y, f.y);
    assert.ok(s1.warnings.some((w: string) => /forfdat.*överlappar|överlappar.*forfdat/.test(w)), s1.warnings.join(' | '));
    const s2 = await ed<any>('set', f.id, { y: f.y });
    assert.deepEqual(s2.warnings, [], 'bara nya varningar');
    await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('agentstöd 2: hjälp utan likhetstecken, addField-hjälp, ledtext, original, diff, overlays, pad', async () => {
    const topics: any[][] = [[], ['api'], ['exempel'], ['format'], ['addField'], ['set'], ['set', 'text'], ['set', 'data'], ['move'], ['batch']];
    for (const t of topics) assert.ok(!(await ed<string>('help', ...t)).includes('='), `help(${t.join(', ')}) utan =`);
    const af = await ed<string>('help', 'addField');
    assert.ok(af.length < 600 && af.startsWith('addField('), af);

    await open(faktura.text);
    const ik = (await ed<any[]>('find', { kind: 'field', name: 'intern_kontroll' }))[0];
    assert.equal((await ed<any>('get', ik.id)).label, undefined, 'gömt fält får ingen ledtext');

    const f = (await ed<any[]>('find', { kind: 'field', name: 'forfdat' }))[0];
    await ed('set', f.id, { y: f.y + 1 });
    const d = await ed<any[]>('diff');
    assert.equal(d.length, 1);
    assert.ok(d[0].original && d[0].current && d[0].original !== d[0].current);
    const snap = await ed<any>('snapshot', 'mellan');
    await ed('restore', 'original');
    assert.equal(await ed('template'), faktura.text);
    assert.deepEqual(await ed('diff'), []);
    assert.equal((await ed<any[]>('diff', snap.id)).length, 1);
    await ed('undo');
    assert.equal((await ed<any[]>('diff')).length, 1, 'restore går att ångra');
    assert.deepEqual(await ed('forget', snap.id), []);
    assert.match(await edError('forget', snap.id) ?? '', /Ingen sparad version/);

    const ov = faktura.overlays![0];
    if ((await ed<any[]>('docs')).length < 2) await ed('openOverlay', ov.text, ov.name);
    await ed('activate', 0);
    const plain = await ed<any[]>('layout');
    const withOv = await ed<any[]>('layout', { overlays: true });
    const extra = withOv.filter((x) => x.overlay);
    assert.ok(extra.length > 0 && extra.length === withOv.length - plain.length);
    assert.ok(extra.every((x) => x.overlay === ov.name && /@\d+$/.test(x.id)));

    const p0 = await ed<any>('addField', 'window:2.0', { prompt: 'Bankgiro', right: 561, y: 775 });
    const p4 = await ed<any>('addField', 'window:2.0', { prompt: 'Bankgiro', right: 561, y: 785, pad: 4 });
    assert.equal(p4.width, p0.width + 4);
    assert.equal(p4.x + p4.width, 561);
    assert.match(await edError('set', p0.id, { pad: 2 }) ?? '', /pad gäller bara tillsammans med right/);
  });

  test('agentstöd 3: layout som text, kort move-svar, förlorade versioner, statustext', async () => {
    await open(faktura.text);
    const rows = await ed<any[]>('layout');
    let txt = '', n = 1;
    for (;;) { const t = await ed<string>('layout', { text: true, page: n }); assert.ok(t.length < 1000, `sida ${n}: ${t.length}`); txt += (txt ? '\n' : '') + t.replace(/\n\(sida \d+ av \d+.*\)$/, ''); if (!/nästa:/.test(t)) break; n++; }
    assert.equal(txt.split('\n').length, rows.length);
    assert.match(txt, /"FAKTURA" 380 112 \d+x\d+ 16pt fet/);
    assert.ok(txt.length < JSON.stringify(rows).length / 2, 'textformen är kortare');
    const f = (await ed<any[]>('find', { kind: 'field', name: 'forfdat' }))[0];
    const m = await ed<any[]>('move', f.id, 0, 1);
    assert.equal(m[0].children, undefined);
    assert.equal(await page.eval<string>(`document.querySelector('#status').textContent`), 'Ändrad mot originalet');
    await ed('snapshot', 'a');
    const info = await ed<any>('open', faktura.text);
    assert.equal(info.lostSnapshots, 1);
    assert.equal((await ed<any>('open', faktura.text)).lostSnapshots, undefined);
    assert.match(await ed<string>('help', 'snapshot'), /lostSnapshots/);
  });

  test('agentstöd 4: sidor under 1 000 tecken, diff som text, spaceRows, openExample, inga mellanlägesvarningar', async () => {
    for (const [t, k] of [['api', 1], ['api', 2], ['set', 1], ['set', 2]] as const) {
      const h = await ed<string>('help', t, k);
      assert.ok(h.length < 1000, `help(${t}, ${k}): ${h.length}`);
      assert.match(h, /\(sida \d+ av \d+/);
    }
    assert.match(await edError('help', 'api', 99) ?? '', /Det finns \d+ sidor/);

    const info = await ed<any>('openExample', 'faktura');
    assert.equal(info.open, true);
    assert.equal((await ed<any[]>('docs')).length, 2, 'överlagringen öppnas med');
    assert.equal(await ed('template'), faktura.text);
    assert.match(await edError('openExample', 'nej') ?? '', /Finns: faktura, plocklista/);

    const names = ['faktnr', 'faktdat', 'forfdat', 'ftgnr', 'kundref'];
    const rows = [] as string[][];
    for (const n of names) { const f = (await ed<any[]>('find', { kind: 'field', name: n }))[0]; rows.push([(await ed<any>('get', f.id)).label.id, f.id]); }
    const r = await ed<any>('spaceRows', rows, 15);
    assert.deepEqual(r.rows.map((x: any) => x.y), [140, 155, 170, 185, 200]);
    assert.deepEqual(r.warnings, []);
    for (const row of rows) { const [a, b] = await Promise.all(row.map((id) => ed<any>('get', id))); assert.equal(a.y, b.y); }
    const d = await ed<string>('diff', 'original', { text: true });
    assert.equal(d.split('\n').length, 8);
    assert.match(d, /^ändrad field:0\.0\.3 fast text "Fakturadatum": y 153 → 155/);
    await ed('undo');
    assert.equal(await ed('diff', 'original', { text: true }), 'Inga skillnader.');

    // Mellanlägen i apply ger inga varningar: Förfallodatum hamnar tillfälligt på Kundnummer.
    const a = await ed<any[]>('apply', [['move', rows[2], 0, 13], ['move', rows[3], 0, 13], ['move', rows[4], 0, 13]]);
    assert.ok(a.every((x) => x.every((y: any) => y.warnings.length === 0)));
    await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test('agentstöd 5: measure(id), passning i addField, template i sidor, diff mot text', async () => {
    await open(faktura.text);
    const start = await ed<string>('template');
    const f = await ed<any>('addField', 'window:2.0', { prompt: 'Betalas till bankgiro 123-4567', right: 558, y: 770, size: 8 });
    assert.equal(f.fits, true);
    assert.ok(f.textWidth > 50 && f.fieldWidth === f.width);
    const m = await ed<any>('measure', f.id);
    assert.equal(m.textWidth, f.textWidth);
    assert.equal(m.fits, true);
    assert.equal(m.width, (await ed<any>('measure', 'Betalas till bankgiro 123-4567', f.id)).width);
    await ed('set', f.id, { width: 20 });
    assert.equal((await ed<any>('measure', f.id)).fits, false);
    const data = (await ed<any[]>('find', { kind: 'field', name: 'forfdat' }))[0];
    assert.match(await edError('measure', data.id) ?? '', /bara fast text/);
    assert.equal((await ed<any>('measure', 'field:9.9.9', { size: 8 })).width > 0, true, 'med typsnitt mäts id:t som text');

    const p1 = await ed<any>('template', { page: 1 });
    let joined = '';
    for (let n = 1; n <= p1.pages; n++) joined += (await ed<any>('template', { page: n })).text;
    assert.equal(joined, await ed('template'));
    assert.ok(p1.text.length <= 900);

    assert.ok((await ed<any[]>('diff', start)).length > 0);
    await ed('undo'); await ed('undo');
    assert.deepEqual(await ed('diff', start), []);
    assert.equal(await ed('diff', start, { text: true }), 'Inga skillnader.');
  });

  test('återkoppling: addField-bredd, exempelvärden, strukturerade varningar, addLine, addBox, get med urval', async () => {
    await open(faktura.text);
    const u = await ed<any>('addField', 'window:1.0', { prompt: '_'.repeat(151), x: 44, y: 298, size: 6, bold: false, color: '#0F766E' });
    const m = await ed<any>('measure', '_'.repeat(151), { size: 6 });
    assert.ok(u.width >= m.width && u.width <= m.width + 3, `${u.width} mot ${m.width}`);
    assert.equal(u.fits, true);
    await ed('undo');

    const sample = async (n: string) => page.eval<string>(`(() => { const f = rtplEditor.find({kind: 'field', name: ${JSON.stringify(n)}})[0]; return document.querySelector('#page [data-id="' + f.id + '"]').textContent; })()`);
    await ed('preview', true);
    const before = await sample('ftgnr');
    await ed('preview', false);
    const ft = (await ed<any[]>('find', { kind: 'field', name: 'ftgnr' }))[0];
    await ed('set', ft.id, { leftJustification: false });
    await ed('preview', true);
    assert.equal(await sample('ftgnr'), before, 'justeringen byter inte exempelvärde');
    assert.match(await edError('set', ft.id, { x: 1 }) ?? '', /skrivskyddad/);
    await page.eval(`rtplEditor.batch(() => rtplEditor.set('${ft.id}', {leftJustification: true}), {exitPreview: true})`);
    assert.equal(await ed('template'), faktura.text);

    const box = await ed<any>('addBox', 'window:2.0', { x: 375, y: 702, width: 180, height: 60, radius: 4 });
    const bp = await ed<any>('get', box.id, ['frameType', 'cornerDiameter', 'width', 'height']);
    assert.deepEqual(bp, { id: box.id, frameType: 2, cornerDiameter: 8, width: 180, height: 60 });
    const ws = await ed<any[]>('warnings', { level: 'info' });
    assert.ok(ws.length > 0 && ws.every((w) => w.level === 'info' && w.code === 'box' && w.ids.length === 2 && w.ids.includes(box.id)));
    assert.ok(ws.every((w) => !w.message.includes('“”')), 'tom ruta får id i texten');
    assert.deepEqual(await ed('warnings', { level: 'warning' }), []);
    const line = await ed<any>('addLine', 'window:2.0', { x: 40, y: 760, width: 200, color: '#0F766E' });
    assert.equal(line.width, 200);
    assert.equal(line.fits, true);
    assert.equal((await ed<any>('get', line.id, ['color'])).color.toLowerCase(), '#0f766e');
    const many = await ed<any[]>('get', [box.id, line.id], ['x', 'y']);
    assert.deepEqual(many, [{ id: box.id, x: 375, y: 702 }, { id: line.id, x: 40, y: 754 }], 'linjens fält ligger en teckenhöjd över strecket');
    assert.equal(line.lineY, 760);
    assert.match(await edError('get', box.id, ['nej']) ?? '', /Okänd nyckel nej/);
  });

  test("diff per objekt och openExample('plock')", async () => {
    const i = await ed<any>('openExample', 'plock');
    assert.equal(i.version, 23);
    const start = await ed<string>('template');
    const w = (await ed<any[]>('find', { kind: 'window' }))[1];
    const f = await ed<any>('addBox', w.id, { x: w.x + 10, y: w.y + 1, width: 30, height: 12, radius: 2 });
    const objs = await ed<any[]>('diff', start, { objects: true });
    assert.equal(objs.length, 1);
    assert.deepEqual([objs[0].change, objs[0].id, objs[0].values.frameType, objs[0].values.width], ['tillagd', f.id, 2, 30]);
    const t = await ed<string>('diff', start, { text: true });
    assert.match(t, new RegExp(`^tillagd ${f.id.replace(/\./g, '\\.')} fast text: x \\d+, y \\d+, width 30, height 12`));
    await ed('set', f.id, { width: 40 });
    assert.match(await ed<string>('diff', start, { text: true }), /width 40/);
    await ed('undo'); await ed('undo');
    assert.deepEqual(await ed('diff', start, { objects: true }), []);
    assert.match(await ed<string>('help', 'set'), /help\('set', 'text' \| 'data'/);
  });

  test('lastError, typsnitt ärvs inte från linjer, varningar som text och färg i svartvit mall', async () => {
    await open(faktura.text);
    assert.match(await edError('get', 'field:9.9.9') ?? '', /Hittar inget objekt/);
    const le = await ed<any>('lastError');
    assert.equal(le.method, 'get');
    assert.match(le.message, /Hittar inget objekt/);

    await ed('addLine', 'window:2.0', { x: 40, y: 760, width: 100, color: '#0F766E', size: 4, bold: true });
    const t = await ed<any>('addField', 'window:2.0', { prompt: 'Tack för din beställning!', x: 40, y: 775, size: 7 });
    assert.equal(t.font.bold, false, 'ärver inte fet från linjen');
    assert.equal(t.font.color, '#000000', 'ärver inte färg från linjen');
    assert.equal(t.font.size, 7);

    const pc = await ed<any>('get', 'header', undefined);
    if (pc.props.printerColor !== 1) await ed('set', 'header', { printerColor: 1 });
    const col = await ed<any[]>('warnings', { code: 'color' });
    assert.equal(col.length, 1);
    assert.equal(col[0].level, 'info');
    const txt = await ed<string>('warnings', { text: true });
    assert.ok(txt.length < 1000);
    assert.match(txt, /^info (box|color|shadow|overlap)/m);
    assert.match(await ed<string>('help', 'warnings'), /'warning' \| 'info'/);
  });

  test('diff per objekt parar på typ och text när något läggs till mitt i', async () => {
    await ed('openExample', 'plock');
    const start = await ed<string>('template');
    const [head, rows] = (await ed<any[]>('find', { kind: 'window' })).slice(1, 3);
    await page.eval(`rtplEditor.batch(() => {
      rtplEditor.addField('${head.id}', {prompt: 'Kontroll', x: ${head.x + 4}, y: ${head.y + 1}});
      rtplEditor.addLine('${head.id}', {x: ${head.x}, y: ${head.y + 14}, width: 200});
      rtplEditor.move('${rows.id}', 0, 6);
    })`);
    const objs = await ed<any[]>('diff', start, { objects: true });
    const by = (t: string) => objs.filter((o) => o.text === t);
    assert.deepEqual(by('Kontroll').map((o) => o.change), ['tillagd']);
    const win = objs.find((o) => o.id === rows.id);
    assert.equal(win.change, 'ändrad');
    assert.deepEqual(win.changes.y, [rows.y, rows.y + 6]);
    assert.ok(objs.filter((o) => o.change === 'ändrad').every((o) => Object.keys(o.changes).every((k) => k === 'y')), JSON.stringify(objs.filter((o) => o.change === 'ändrad')));
    assert.match(await ed<string>('diff', start, { text: true }), /\d+ × _/);
    assert.equal((await ed<any>('info')).color, 'svartvitt');
    await ed('restore', 'original');
  });

  test('plattor, kortade datafält, mute, preview med inställningar, fel i batch, rader per sida', async () => {
    await ed('openExample', 'plock');
    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    const fld = (await ed<any[]>('find', { kind: 'field', parent: w.id })).find((f) => f.table && f.name && f.name !== 'NoName');
    const plate = await ed<any>('addField', w.id, { prompt: 'gggggg', x: fld.x - 2, y: fld.y, width: 60, height: 12, face: 'Webdings', size: 12 });
    const fills = await ed<any[]>('warnings', { code: 'fill' });
    assert.ok(fills.length >= 1 && fills.every((x) => x.level === 'info' && x.ids.includes(plate.id)), JSON.stringify(fills));
    assert.deepEqual((await ed<any[]>('warnings', { code: 'overlap' })).filter((x) => x.ids.includes(plate.id)), []);
    await ed('undo');

    const before = (await ed<any>('get', fld.id)).props.length;
    await ed('set', fld.id, { length: Math.max(1, before - 3) });
    const sh = await ed<any[]>('warnings', { code: 'shortened' });
    assert.equal(sh.length, 1);
    assert.deepEqual([sh[0].level, sh[0].ids[0]], ['warning', fld.id]);
    assert.deepEqual(await ed('mute', 'shortened'), ['shortened']);
    assert.equal((await ed<any[]>('warnings', { code: 'shortened' }))[0].level, 'info');
    assert.deepEqual(await ed('mute', null), []);
    await ed('undo');
    assert.deepEqual(await ed('warnings', { code: 'shortened' }), []);
    assert.ok(Array.isArray(await ed('warnings')) && (await ed<any[]>('warnings')).every((x) => typeof x === 'object'));

    const r = await ed<any>('preview', true, { rows: 3, data: { [fld.name]: 'Testvärde' }, zoom: 1 });
    assert.deepEqual(r, { preview: true, rows: 3, zoom: 1 });
    const shown = await page.eval<string>(`document.querySelector('#page [data-id="${fld.id}"]').textContent`);
    assert.equal(shown, 'Testvärde'.slice(0, Math.max(1, before)));
    await ed('preview', false);

    const err = await edError('batch', undefined);
    assert.match(err ?? '', /batch\(\) tar en funktion/);
    const msg = await page.eval<string>(`(() => { try { rtplEditor.batch(() => { rtplEditor.set('${fld.id}', {x: 1}); rtplEditor.set('${fld.id}', {prompt: 'a{b'}); }) } catch (e) { return e.message } })()`);
    assert.match(msg, /oförändrad: anrop 2 i batch, set\("field:[\d.]+", \{"prompt":"a\{b"\}\): /);
    assert.equal(await ed('changed'), false, 'batch rullade tillbaka');

    const rpp = (await ed<any>('info')).rowsPerPage;
    assert.ok(rpp.length >= 1 && rpp.every((x: any) => x.rows > 0), JSON.stringify(rpp));
  });

  test('projekt via API: spara, lista, exportera, importera, öppna, ta bort', async () => {
    await ed('openExample', 'faktura');
    const pre = (await ed<any[]>('projects')).map((p) => p.name);
    const name = `Testprojekt ${Date.now()}`;
    const saved = await ed<any>('saveProject', name);
    assert.equal(saved.name, name);
    assert.equal((await ed<any>('info')).project, name);
    assert.ok((await ed<any[]>('projects')).some((p) => p.name === name && p.current));
    await ed('saveProject', name + ' b');
    assert.match(await edError('saveProject', name) ?? '', /finns redan/);
    assert.equal((await ed<any>('saveProject', name, { overwrite: true })).name, name);
    await ed('deleteProject', name + ' b');

    const f = await firstField();
    await ed('set', f.id, { x: f.x + 5 });
    await ed('saveProject');
    const json = await ed<string>('exportProject', name);
    const p1 = await ed<any>('exportProject', name, { page: 1 });
    assert.equal(p1.length, json.length);
    assert.ok(p1.text.length <= 900);
    const copy = name + ' kopia';
    assert.equal((await ed<any>('importProject', json, copy)).name, copy);
    assert.match(await edError('importProject', json, copy) ?? '', /finns redan/);
    assert.match(await edError('importProject', '{"docs": []}', 'x') ?? '', /inget projekt/);

    await ed('openExample', 'plock');
    const info = await ed<any>('openProject', copy);
    assert.equal(info.project, copy);
    assert.equal((await ed<any>('get', f.id)).x, f.x + 5);
    assert.match(await edError('openProject', 'finns inte') ?? '', /Inget projekt heter/);

    await ed('deleteProject', copy);
    const left = (await ed<any[]>('deleteProject', name)).map((p) => p.name);
    assert.deepEqual(left, pre);
    assert.equal((await ed<any>('info')).project, null);
    assert.ok((await ed<string>('help')).length < 1000);
  });

  test('biblioteket i API:et, zoom i procent, gråskala, markerad platta', async () => {
    await ed('openExample', 'faktura');
    const docs = await ed<any[]>('docs');
    const ov = docs.find((d) => d.kind === 'överlagrad mall');
    assert.equal(ov.library, true);
    const libName = ov.name;
    assert.match(await ed<string>('help', 'library'), /sparas tillbaka till biblioteket/);
    await ed('activate', ov.index);
    const f = (await ed<any[]>('find', { kind: 'field' }))[0];
    await ed('set', f.id, { x: f.x + 3 });
    await page.eval('new Promise((r) => setTimeout(r, 600))');
    assert.equal((await ed<any[]>('library')).find((x) => x.name === libName).changed, true);
    assert.match(await edError('libraryRestore', libName) ?? '', /är öppen/);
    await ed('restore', 'original');
    await page.eval('new Promise((r) => setTimeout(r, 600))');
    assert.equal((await ed<any[]>('library')).find((x) => x.name === libName).changed, false);
    await ed('activate', 0);

    assert.equal((await ed<any>('preview', true, { zoom: '150%' })).zoom, 1.5);
    assert.match(await edError('preview', true, { zoom: 100 }) ?? '', /faktor mellan 0.25 och 8/);
    assert.equal(await page.eval<boolean>(`document.querySelector('#page').classList.contains('bw')`), (await ed<any>('info')).color === 'svartvitt');
    await ed('preview', false, { zoom: 1 });

    const w = (await ed<any[]>('find', { kind: 'window' }))[0];
    const plate = await ed<any>('addField', w.id, { prompt: 'ggg', x: w.x, y: w.y, face: 'Webdings', size: 10 });
    await ed('select', [plate.id]);
    const z = await page.eval<string>(`getComputedStyle(document.querySelector('#page [data-id="${plate.id}"]')).zIndex`);
    assert.equal(z, 'auto');
    await ed('undo');
  });

  test('set: width och height är alias för length och isLinked på fast text', async () => {
    await open(faktura.text);
    const fx = (await ed<any[]>('find', { kind: 'field' })).find((f) => f.type === 'fast text');
    await ed('set', fx.id, { width: 150, height: 14 });
    const g = await ed<any>('get', fx.id);
    assert.deepEqual([g.width, g.height, g.props.length, g.props.isLinked], [150, 14, 150, 14]);
    await ed('set', fx.id, { length: 90, isLinked: 12 });
    assert.deepEqual([(await ed<any>('get', fx.id)).width, (await ed<any>('get', fx.id)).height], [90, 12]);
    assertValid(await ed<string>('template'));
    await ed('undo'); await ed('undo');
    assert.equal(await ed('template'), faktura.text);
  });

  test("help('set') listar skrivbara egenskaper per objekttyp", async () => {
    let all = '';
    for (let n = 1; ; n++) { const t = await ed<string>('help', 'set', n); assert.ok(t.length < 1000); all += '\n' + t; if (!/nästa:/.test(t)) break; }
    assert.equal(await ed('help', 'set'), await ed('help', 'set', 1), 'help(set) utan sida ger sida 1');
    for (const w of ['Fast text', 'Datafält', 'Fönster', 'Ram', 'Mallhuvud', 'isLinked', 'width och height', 'paperWidth (tal, 0,1 mm, minst 0)', 'frameType (kod: 0 Ingen, 1 Fyrkantig, 2 Rundade hörn)']) assert.ok(all.includes(w), w);
    assert.ok(!all.includes('paintOff'), 'skrivskyddade utelämnas');
    const text = await ed<string>('help', 'set', 'text');
    assert.ok(text.length < 1000, `help('set', 'text') ska vara kort (${text.length})`);
    assert.match(text, /length \(tal, minst 1\) Bredd \(pt\)/);
    assert.match(await edError('help', 'set', 'tabell') ?? '', /Okänd objekttyp/);
    assert.match(await ed<string>('help'), /docs \(öppna mallar\)/);
    assert.match(await ed<string>('help'), /addField/);
    assert.match(await ed<string>('help'), /bredden avrundas/);
    assert.match(await ed<string>('help', 'set', 'data'), /avrundas/);
  });

  test('API-raden syns i <main> i alla lägen, och knappen visar help() utan dialogruta', async () => {
    const mainText = () => page.eval<string>(`document.querySelector('main').innerText`);
    const help = await ed<string>('help');
    assert.ok(help.length < 1000, `help() ska vara kort (${help.length} tecken)`);
    for (const w of ['info()', 'find(', 'get(id)', 'changed()', 'preview(true)', 'sql(', 'ROLLBACK', 'Läser bara', 'Ändrar mallen']) assert.ok(help.includes(w), w);
    await open(faktura.text);
    await page.eval(`document.querySelector('#bHome').click()`);
    assert.ok(await page.eval<boolean>(`document.body.classList.contains('home')`));
    assert.match(await mainText(), /rtplEditor\.help\(\)/, 'startskärmen');
    for (const m of ['design', 'preview', 'code']) {
      await ed('mode', m);
      assert.match(await mainText(), /rtplEditor\.help\(\)/, `läge ${m}`);
    }
    await ed('mode', 'design');
    await page.eval(`document.querySelector('#bPanelL').click(), document.querySelector('#bPanelR').click()`);
    assert.match(await mainText(), /rtplEditor\.help\(\)/, 'båda panelerna dolda');
    assert.match(await page.eval<string>(`document.querySelector('#bApi').getAttribute('aria-label')`), /rtplEditor\.help\(\)/);
    await page.eval(`document.querySelector('#bApi').click()`);
    assert.equal(await page.eval<string>(`document.querySelector('#apiHelp').hidden ? '' : document.querySelector('#apiHelp').textContent`), help);
    assert.equal(await page.eval<string>(`document.querySelector('#bApi').getAttribute('aria-expanded')`), 'true');
    await page.eval(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    assert.ok(await page.eval<boolean>(`document.querySelector('#apiHelp').hidden`), 'Esc stänger');
    await page.eval(`document.querySelector('#bPanelL').click(), document.querySelector('#bPanelR').click()`);
  });

  test('layout: mallen öppnas i sidbredd, panelerna fälls ihop och temat byts', async () => {
    await open(faktura.text);
    await page.eval(`new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const fit = await page.eval<number[]>(`[document.querySelector('#page').offsetWidth, document.querySelector('#canvasWrap').clientWidth]`);
    assert.ok(fit[0] <= fit[1], `sidan ${fit[0]} px ska rymmas i ritytan ${fit[1]} px`);
    const w0 = await page.eval<number>(`document.querySelector('#canvasWrap').clientWidth`);
    await page.eval(`document.querySelector('#bPanelL').click(), document.querySelector('#bPanelR').click()`);
    const w1 = await page.eval<number>(`document.querySelector('#canvasWrap').clientWidth`);
    assert.ok(w1 > w0 + 300, `ritytan ska bli bredare (${w0} → ${w1})`);
    await page.eval(`document.querySelector('#bPanelL').click(), document.querySelector('#bPanelR').click()`);
    assert.equal(await page.eval<number>(`document.querySelector('#canvasWrap').clientWidth`), w0);
    await page.eval(`localStorage.removeItem('rtpl-editor:theme'), document.querySelector('#bTheme').click()`);
    assert.equal(await page.eval<string>(`document.documentElement.dataset.theme`), 'dark');
    await page.eval(`document.querySelector('#bTheme').click()`);
    assert.equal(await page.eval<string>(`document.documentElement.dataset.theme`), 'light');
    await page.eval(`localStorage.removeItem('rtpl-editor:theme')`);
  });

  test('ändringar och varningar markeras på sidan, och bara det som faktiskt ändrats', async () => {
    await open(faktura.text);
    const marked = `[...document.querySelectorAll('#page .it.chg')].map((e) => e.dataset.id + (e.classList.contains('new') ? '+' : ''))`;
    assert.deepEqual(await page.eval<string[]>(marked), []);
    const fr = (await ed('find', { kind: 'frame' }))[0];
    await ed('set', fr.id, { y: fr.y + 20 });
    assert.deepEqual(await page.eval<string[]>(marked), [fr.id], 'innehållet som följer med ramen räknas inte');
    await ed('set', fr.id, { y: -40 });
    assert.ok(await page.eval<boolean>(`document.querySelector('#page [data-id="${fr.id}"]').classList.contains('warn')`), 'utanför sidan ger varningsmarkering');
    assert.ok(await page.eval<boolean>(`document.querySelector('#tree [data-id="${fr.id}"]').classList.contains('warn')`));
  });

  test('kommandopalett: Ctrl+K söker åtgärder och objekt', async () => {
    await open(faktura.text);
    await page.eval(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }))`);
    assert.equal(await page.eval<boolean>(`document.querySelector('#mCmd').classList.contains('open')`), true);
    await page.eval(`(() => { const i = document.querySelector('#cmdIn'); i.value = 'förhandsvisning'; i.dispatchEvent(new Event('input')); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); })()`);
    assert.equal(await page.eval<boolean>(`document.body.classList.contains('preview') || document.querySelector('#cPreview').checked`), true);
    assert.equal(await page.eval<boolean>(`document.querySelector('#mCmd').classList.contains('open')`), false);
    await ed('mode', 'design');
  });

  test('mm-läge: positionsrutor visas i mm och sparas i pt', async () => {
    await open(faktura.text);
    await page.eval(`localStorage.setItem('rtpl-editor:unit', 'pt'), document.querySelector('#bUnit').click()`);
    const fr = (await ed('find', { kind: 'frame' }))[0];
    await ed('select', fr.id);
    const shown = await page.eval<string>(`document.querySelector('#props [data-k="x"]').value`);
    assert.equal(parseFloat(shown), Math.round(fr.x * 25.4 / 72 * 10) / 10);
    await page.eval(`(() => { const i = document.querySelector('#props [data-k="x"]'); i.value = '50'; i.dispatchEvent(new Event('change', { bubbles: true })); })()`);
    assert.equal((await ed('get', fr.id)).x, Math.round(50 / (25.4 / 72)));
    await page.eval(`document.querySelector('#bUnit').click(), localStorage.removeItem('rtpl-editor:unit')`);
    assertValid(await ed('template'));
  });

  test('bildfält: textinställningar gråas ut men värdena ligger kvar', async () => {
    await open(faktura.text);
    const f = await firstField();
    const off = `[...document.querySelectorAll('#props [disabled]')].map((i) => i.dataset.k || i.dataset.font)`;
    await ed('select', f.id);
    assert.deepEqual(await page.eval<string[]>(off), []);
    await ed('set', f.id, { useAsBmp: true });
    await ed('select', f.id);
    const d = await page.eval<string[]>(off);
    for (const k of ['face', 'size', 'decimalControl', 'clipText']) assert.ok(d.includes(k), `${k} ska vara gråad`);
    assert.ok(!d.includes('useAsBmp'), 'flaggan själv går att ändra');
    await ed('set', f.id, { fieldType: 2 });
    await ed('select', f.id);
    assert.ok((await page.eval<string[]>(off)).includes('useAsBmp'));
    assertValid(await ed('template'));
  });

  test('lägen och förhandsvisning är skrivskyddad', async () => {
    await open(plock.text);
    assert.equal(await ed('mode', 'code'), 'code');
    assert.equal(await ed('mode', 'preview'), 'preview');
    const w = (await ed<any[]>('find', { kind: 'window' })).find((x) => x.children.length);
    const payload = await ed('copy', [w.children[0]]);
    assert.match((await edError('paste', payload, w.id))!, /skrivskyddad/);
    assert.equal(await ed('mode', 'design'), 'design');
  });
});
