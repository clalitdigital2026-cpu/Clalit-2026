// Usage: node render.mjs <scene> <out_dir|out.png> [t0] [t1] [fps]
import pw from '/opt/node-tools/node_modules/playwright/index.js'; const { chromium } = pw;
import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, scene, out, t0s, t1s, fpss] = process.argv;
const root = path.dirname(new URL(import.meta.url).pathname);
const types = { '.js': 'text/javascript', '.html': 'text/html', '.ttf': 'font/ttf', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r));
const port = srv.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('console', m => console.log('[page]', m.text())); page.on('pageerror', e => console.log('[err]', e.message));
await page.goto(`http://localhost:${port}/index.html?scene=${scene}`);
await page.waitForFunction(() => window.ready === true, null, { timeout: 120000 });
const fps = Number(fpss || 30);
const grab = async (t) => {
  const b64 = await page.evaluate((t) => { window.renderAt(t); return document.querySelector('canvas').toDataURL('image/png').split(',')[1]; }, t);
  return Buffer.from(b64, 'base64');
};
if (out.endsWith('.png')) { fs.writeFileSync(out, await grab(Number(t0s || 0))); }
else {
  fs.mkdirSync(out, { recursive: true });
  const dur = await page.evaluate(() => window.duration);
  const a = Number(t0s || 0), b = Number(t1s || dur); const n0 = Math.round(a * fps), n1 = Math.round(b * fps);
  const st = Date.now();
  for (let i = n0; i < n1; i++) { fs.writeFileSync(path.join(out, `f${String(i).padStart(5, '0')}.png`), await grab(i / fps));
    if (i % 30 === 0) console.log(`${scene} frame ${i}/${n1} ${((Date.now() - st) / 1000).toFixed(0)}s`); }
}
await browser.close(); srv.close();
