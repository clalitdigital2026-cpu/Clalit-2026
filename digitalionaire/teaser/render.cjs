const { chromium } = require('playwright');
(async () => { const dir = process.argv[2], FPS = 30, DUR = 24;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1024, height: 1024 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('file://' + dir + '/teaser.html'); await p.waitForFunction(() => window.__ready);
  for (let f = 0; f < FPS * DUR; f++) {
    await p.evaluate((t) => window.renderAt(t), f / FPS);
    await p.screenshot({ path: `${dir}/frames/${String(f).padStart(4, '0')}.png` });
  }
  console.log('frames done, errors:', JSON.stringify(errs)); await b.close(); })();
