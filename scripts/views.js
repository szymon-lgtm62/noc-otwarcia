// node scripts/views.js [01 04 …]: pictures from the game taken from the same places as docs/hotel-projekt-C/widoki/,
// put side by side with them (design | game) in screenshots/pairs/. Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync, readFileSync } from 'node:fs';
import { VIEWS } from './views-list.js';

const only = process.argv.slice(2), todo = VIEWS.filter((v) => !only.length || only.some((o) => v.name.startsWith(o)));
const server = await preview({ preview: { port: 4175 } });
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
  : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync('screenshots/pairs', { recursive: true });

async function worker() { // one game taking pictures until there are none left
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } }), pair = await browser.newPage({ viewport: { width: 1604, height: 450 } });
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('  console:', m.text()));
  page.on('pageerror', (e) => console.log('  error:', e.message));
  await page.goto(server.resolvedUrls.local[0] + '?debug');
  await page.waitForFunction(() => window.__game?.ready);
  await page.click('#menu button:text-is("▶ NOWA TAŚMA")');
  await page.click('[data-slot="1"]');
  await page.click('#menu button:text-is("▶ GRAJ")');
  await page.waitForFunction(() => window.__game.state === 'play');
  await page.addStyleTag({ content: 'body > :not(canvas) { display: none !important; }' });
  for (let v; (v = todo.shift());) {
    const s = await page.evaluate(async (v) => {
      const G = window.__game;
      G.pause(true);
      G.setFlag('gates', !!v.open); G.setFlag('gates_look', v.look || 'sealed'); G.setFlag('balcony', false);
      G.teleport(...v.stand, Math.PI, 0, v.f); G.tick(5); // looking away from the gates: they change only unseen
      G.view(v);
      await new Promise((done) => { let n = 4; const t = () => (--n ? requestAnimationFrame(t) : done()); requestAnimationFrame(t); });
      return G.stats();
    }, v);
    const shot = (await page.screenshot({ path: `screenshots/pairs/${v.name}-game.png` })).toString('base64');
    const design = v.design && readFileSync(`docs/hotel-projekt-C/widoki/${v.design}.jpg`).toString('base64');
    await pair.setContent(`<body style="margin:0;background:#444;display:flex;gap:4px">${design ? `<img width=800 height=450 src="data:image/jpeg;base64,${design}">` : ''}<img width=800 height=450 src="data:image/png;base64,${shot}">`);
    await pair.screenshot({ path: `screenshots/pairs/${v.name}.png` });
    console.log(`${v.name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
  }
}
await Promise.all(Array.from({ length: Math.min(3, todo.length) }, worker));
await browser.close();
server.httpServer.close();
process.exit(0);
