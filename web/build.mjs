// Bygger web/rtpl-editor.html: en fristående fil med parsern (src/*.ts utan typer)
// och editorn (web/app.js) inbakade. Ingen server, inga beroenden.
//   node web/build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

process.removeAllListeners('warning'); // stripTypeScriptTypes är experimentell i Node 24
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

const lib = ['src/cst.ts', 'src/model.ts', 'src/examples.ts']
  .map((p) => stripTypeScriptTypes(read(p)))
  .join('\n')
  .replace(/^\s*import[^;]*;\s*$/gm, '')
  .replace(/^export (?=(function|class|const|let|interface|type)\b)/gm, '');

const html = read('web/index.src.html')
  .replace('/*__RTPL_LIB__*/', () => lib)
  .replace('/*__RTPL_APP__*/', () => read('web/app.js'));

if (/^\s*export\s/m.test(lib)) throw new Error('export kvar i biblioteket');
writeFileSync(join(root, 'web/rtpl-editor.html'), html);
console.log('web/rtpl-editor.html', (html.length / 1024).toFixed(0), 'kB');
