// Renders promo.html frame by frame into an mp4 (or stills with --stills).
// Usage (length comes from window.D): node render.cjs out.mp4 [fps]   |   node render.cjs --stills dir t1,t2,...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  p.on('pageerror', (e) => console.error('pageerror', e.message));
  await p.goto('file://' + path.join(__dirname, 'promo.html'));
  await p.evaluate(() => window.ready);
  const grab = async (t) => {
    const url = await p.evaluate((t) => { window.render(t); return document.getElementById('c').toDataURL('image/png'); }, t);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  if (process.argv[2] === '--stills') {
    const fs = require('fs');
    for (const t of process.argv[4].split(',').map(Number)) fs.writeFileSync(path.join(process.argv[3], `t${t}.png`), await grab(t));
  } else {
    const fps = +(process.argv[3] || 30), out = process.argv[2], N = Math.round((await p.evaluate(() => window.D)) * fps);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < N; i++) {
      const buf = await grab(i / fps);
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
      if (i % 150 === 0) console.log('frame', i, '/', N);
    }
    ff.stdin.end();
    await new Promise((r) => ff.on('close', r));
  }
  await b.close();
})();
