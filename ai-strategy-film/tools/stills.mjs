// QA helper: render stills at given seconds.  node tools/stills.mjs 3.5 10.2 ...  -> out/qa/t_<sec>.jpg
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const comp = await selectComposition({serveUrl, id: process.env.COMP ?? 'ClalitAIFilm', browserExecutable});
fs.mkdirSync(path.join(root, 'out/qa'), {recursive: true});
for (const s of process.argv.slice(2)) {
  const frame = Math.round(parseFloat(s) * 30);
  await renderStill({serveUrl, composition: comp, frame, output: path.join(root, `out/qa/${process.env.COMP ?? 'film'}_${s}.jpg`), imageFormat: 'jpeg', jpegQuality: 85, browserExecutable, chromiumOptions: {gl: 'swangle'}});
  console.log('ok', s);
}
