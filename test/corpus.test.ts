/**
 * Kör parsern mot en mapp med riktiga mallar (en .rtpl-fil per mall, UTF-8).
 * Kunddata ligger aldrig i repot: peka ut mappen med RTPL_CORPUS.
 *
 *   $env:RTPL_CORPUS = 'C:\...\rtpl\t'; node --test test/
 *
 * Kontrollerar att varje mall blir tecken-identisk efter parse → serialize och
 * att varje nod har det antal värden som docs/rtpl-format.md anger.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse, serialize } from '../src/cst.ts';
import { RtplTemplate, FRAME_LENGTH, WINDOW_LENGTH, fieldLength } from '../src/model.ts';

const dir = process.env.RTPL_CORPUS;

test('korpus: round-trip och fältantal', { skip: !dir && 'RTPL_CORPUS är inte satt' }, () => {
  const files = readdirSync(dir!).filter((f) => f.endsWith('.rtpl'));
  assert.ok(files.length > 0, 'inga .rtpl-filer');
  const problems: string[] = [];
  const stats = { templates: 0, report: 0, overlay: 0, frames: 0, windows: 0, fields: 0 };
  const versions = new Map<number, number>();
  const warnings: string[] = [];

  for (const f of files) {
    const src = readFileSync(join(dir!, f), 'utf8');
    let t: RtplTemplate;
    try {
      t = RtplTemplate.parse(src);
    } catch (e) {
      problems.push(`${f}: ${(e as Error).message}`);
      continue;
    }
    stats.templates++;
    if (serialize(parse(src)) !== src) problems.push(`${f}: round-trip skiljer`);
    versions.set(t.version, (versions.get(t.version) ?? 0) + 1);
    stats[t.kind]++;
    const h = t.header;
    if (h && h.count !== h.expectedCount) problems.push(`${f}: huvud ${h.count} värden, väntat ${h.expectedCount}`);
    for (const w of t.warnings) warnings.push(`${f}: ${w}`);
    for (const fr of t.frames) {
      stats.frames++;
      if (fr.count !== FRAME_LENGTH) problems.push(`${f}: ram ${fr.get('name')} har ${fr.count} värden`);
      for (const w of fr.windows) {
        stats.windows++;
        if (w.count !== WINDOW_LENGTH) problems.push(`${f}: fönster ${w.get('name')} har ${w.count} värden`);
        for (const fl of w.fields) {
          stats.fields++;
          if (fl.count !== fieldLength(t.version)) problems.push(`${f}: fält ${fl.get('name')} har ${fl.count} värden`);
        }
      }
    }
  }
  console.log('korpus', stats, 'versioner', Object.fromEntries(versions));
  if (warnings.length) console.log('varningar (Jeeves tål dessa):\n' + warnings.join('\n'));
  if (problems.length) console.log(problems.slice(0, 40).join('\n'));
  assert.equal(problems.length, 0, `${problems.length} avvikelser`);
});
