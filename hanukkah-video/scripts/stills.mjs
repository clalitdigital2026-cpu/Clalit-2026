// Renders preview stills: node scripts/stills.mjs <outDir> <compId:frame> ...
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';

const [outDir, ...jobs] = process.argv.slice(2);
const browserExecutable = process.env.REMOTION_BROWSER || undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const cache = {};
for (const job of jobs) {
  const [id, frame] = job.split(':');
  cache[id] ??= await selectComposition({serveUrl, id, browserExecutable, inputProps: {withMusic: false}});
  const out = path.join(outDir, `${id}-${frame}.jpg`);
  await renderStill({serveUrl, composition: cache[id], frame: Number(frame), output: out, browserExecutable, scale: 0.5, imageFormat: 'jpeg', inputProps: {withMusic: false}});
  console.log(out);
}
