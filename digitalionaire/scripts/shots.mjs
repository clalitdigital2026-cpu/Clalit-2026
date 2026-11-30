// Visual walkthrough: captures each stage of the game at a given viewport. Usage: node scripts/shots.mjs <outDir> [w] [h] [base]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'shots';
const W = Number(process.argv[3] || 1920), H = Number(process.argv[4] || 1080);
const BASE = process.argv[5] || 'http://127.0.0.1:5173/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
const overflowReport = [];
// Detects scrolling or any visible text/control that sticks out of the stage (or the window in fluid mode).
const checkFit = async (name) => {
  const r = await page.evaluate(() => {
    const stage = document.querySelector('.fit-stage') || document.documentElement;
    const box = stage.getBoundingClientRect();
    const out = [];
    document.querySelectorAll('.screen, .board').forEach((el) => {
      if (el.scrollHeight > el.clientHeight + 2) out.push(`scroll ${el.className.split(' ')[0]} ${el.scrollHeight}>${el.clientHeight}`);
    });
    stage.querySelectorAll('button, h1, .stat, .fact, .answer, .qpanel, .board-row, .podium__spot, .end__card, .win__name, .cta, .idle-note, .end-actions, .million-digits').forEach((el) => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const tol = 2;
      if (b.bottom > box.bottom + tol || b.top < box.top - tol || b.right > box.right + tol || b.left < box.left - tol)
        out.push(`out ${el.className.toString().split(' ')[0] || el.tagName} [${Math.round(b.top)}..${Math.round(b.bottom)} / ${Math.round(box.top)}..${Math.round(box.bottom)}]`);
    });
    if (document.documentElement.scrollHeight > innerHeight + 2) out.push('document scrolls');
    return out;
  });
  if (r.length) overflowReport.push(`${name}: ${[...new Set(r)].join(' | ')}`);
};
const shot = async (name) => { await checkFit(name); await page.screenshot({ path: `${out}/${W}x${H}-${name}.png` }); console.log('shot', name); };

// correct answer lookup straight from the local store (demo backend only)
const correctFor = async (index) => page.evaluate((i) => {
  const games = JSON.parse(localStorage.getItem('dgn:v1:games') || '{}');
  const active = JSON.parse(localStorage.getItem('dgn:active-game') || 'null');
  const g = games[active?.gameId] || Object.values(games).sort((a, b) => b.startedAt - a.startedAt)[0];
  return g.steps[i].order.indexOf('c');
}, index);

await page.goto(BASE);
await page.waitForSelector('.cta', { timeout: 20000 });
await sleep(2500);
await shot('01-attract');
await page.click('.cta', { force: true });
await page.waitForSelector('#player-name');
await sleep(900);
await page.fill('#player-name', 'ישראל ישראלי');
await page.click('.select', { force: true });
await sleep(300);
await shot('02-register-open');
await page.click('.dept-panel li:nth-child(2) button');
await sleep(300);
await shot('03-register');
await page.click('button[type=submit]', { force: true });
await sleep(2200);
await shot('04-intro');
await page.waitForSelector('.transition', { timeout: 15000 });
await sleep(1000);
await shot('05-transition-roll');
await sleep(1900);
await shot('06-transition-landed');
await page.waitForSelector('.qs', { timeout: 15000 });
await sleep(800);
await shot('07-question-entering');
await page.waitForSelector('.answer:not([disabled])', { timeout: 10000 });
await sleep(400);
await shot('08-question');
const stopAt = Number(process.env.WRONG_AT ?? 99);
for (let i = 0; i < 10; i++) {
  if (i > 0) { await page.waitForSelector('.transition, .million-prelude', { timeout: 30000 }); await page.waitForSelector('.qs', { timeout: 30000 }); await page.waitForSelector('.answer:not([disabled])', { timeout: 10000 }); }
  if (i === 9) { await sleep(300); await shot('20-million-question'); }
  const c = await correctFor(i);
  const choice = i === stopAt ? (c + 1) % 4 : c;
  await page.click(`.answer-cell:nth-child(${choice + 1}) .answer`);
  await sleep(300);
  if (i === 0) await shot('09-locked');
  await page.waitForSelector('.status-result', { timeout: 10000 });
  await sleep(450);
  if (i === 0 || i === stopAt || i === 9) await shot(`10-reveal-q${i + 1}`);
  if (i === stopAt) break;
  if (i === 8) { await page.waitForSelector('.million-prelude', { timeout: 20000 }); await sleep(2600); await shot('19-million-prelude'); await page.waitForSelector('.transition', { timeout: 20000 }); await sleep(2600); await shot('19b-million-transition'); }
  if (i === 2) { await page.waitForSelector('.levelup', { timeout: 20000 }); await sleep(2600); await shot('11-levelup'); }
}
if (stopAt < 99) { await page.waitForSelector('.end', { timeout: 20000 }); await sleep(2600); await shot('30-game-over'); }
else { await page.waitForSelector('.win', { timeout: 20000 }); await sleep(1600); await shot('30-win-a'); await sleep(3500); await shot('31-win-b'); }
await page.goto(BASE + '#leaderboard');
await sleep(3500);
await shot('40-leaderboard');
console.log('errors:', JSON.stringify(errors, null, 1));
console.log('OVERFLOW:', overflowReport.length ? '\n  ' + overflowReport.join('\n  ') : 'none');
await browser.close();
