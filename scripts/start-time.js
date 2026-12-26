// How long the start takes: node scripts/start-time.js [how many times slower the processor: 1 4] — after npm run build.
// Menu on the screen, office after "GRAJ", hotel ready behind it, and what the player feels meanwhile: the longest frame and the longest pieces of work.
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const rates = process.argv.slice(2).filter((a) => +a).map(Number), long = process.argv.includes('steps');
const server = await preview({ preview: { port: 0 } }), url = server.resolvedUrls.local[0];
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
async function measure(rate, tap, wait = 0) {
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(), errors = [];
  page.setDefaultTimeout(rate > 1 ? 120000 : 40000);
  page.on('pageerror', (e) => { errors.push(e.message); console.log('   PAGE ERROR', e.stack); }); page.on('console', (m) => { if (m.type() === 'error') { errors.push(m.text()); console.log('   CONSOLE', m.text()); } });
  await page.addInitScript(() => {
    const W = (window.__t = { steps: [], ends: {}, count: {}, gaps: [] });
    window.__onStep = (name, n, ms) => { W.steps.push([+ms.toFixed(1), `${name} ${n}`]); W.count[name] = n; W.ends[name] = performance.now(); };
    let last = 0; const f = (t) => { if (last && document.body?.classList.contains('office')) W.gaps.push(t - last); last = t; if (W.office === undefined && document.body?.classList.contains('office')) W.office = performance.now(); requestAnimationFrame(f); }; requestAnimationFrame(f);
    new MutationObserver((_, o) => { if (document.querySelector('#menu button')) { o.disconnect(); requestAnimationFrame(() => (W.menu = performance.now())); } }).observe(document, { childList: true, subtree: true });
  });
  if (rate > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate });
  await page.goto(url, { waitUntil: 'commit' });
  await page.waitForFunction(() => window.__t?.menu);
  if (wait) await page.waitForTimeout(wait);
  await page.tap('#menu button:text-is("▶ NOWA TAŚMA")'); await page.tap('[data-slot="1"]');
  const t0 = await page.evaluate(() => performance.now());
  await page.tap('#menu button:text-is("▶ GRAJ")');
  await page.waitForFunction(() => window.__t.office);
  const at = await page.evaluate(() => window.__t.office);
  await page.waitForFunction(() => window.__t.ends.street && performance.now() - window.__t.ends.street > 1500);
  const r = await page.evaluate(() => window.__t), sum = (n) => Math.round(r.steps.filter(([, s]) => s.startsWith(n)).reduce((a, [ms]) => a + ms, 0));
  r.gaps.sort((a, b) => b - a);
  console.log(`×${rate}${tap}: menu ${Math.round(r.menu)} ms · office on the screen ${Math.round(at)} ms, ${Math.round(at - t0)} ms after GRAJ · hotel ready ${Math.round(r.ends.hotel)} ms · street ready ${Math.round(r.ends.street)} ms`);
  console.log(`   work: office ${sum('office')} ms in ${r.count.office} steps, hotel ${sum('hotel')} ms in ${r.count.hotel}, street ${sum('street')} ms in ${r.count.street} · frames in the office: longest ${r.gaps.slice(0, 5).map(Math.round).join(', ')} ms, over 50 ms: ${r.gaps.filter((g) => g > 50).length} of ${r.gaps.length}`);
  if (long) console.log('   ' + r.steps.sort((a, b) => b[0] - a[0]).slice(0, 45).map(([ms, n]) => `${n}: ${ms}`).join('\n   '));
  if (errors.length) console.log('   ERRORS ' + [...new Set(errors)].join('\n   '));
  await page.context().close();
}
process.on('unhandledRejection', () => {});
for (const rate of rates.length ? rates : [1, 4]) { await measure(rate, ', tapped at once'); if (!long) await measure(rate, ', a few seconds in the menu', 4000); }
await browser.close(); server.httpServer.close(); process.exit(0);
