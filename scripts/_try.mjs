// node scripts/_try.mjs file.js: runs its body in a started game (G = window.__game) and prints what it returns
import { chromium } from 'playwright-core'; import { preview } from 'vite'; import { readFileSync } from 'node:fs';
const s = await preview({ preview: { port: 4196 } }), b = await chromium.launch({ channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 844, height: 390 } });
p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(s.resolvedUrls.local[0] + '?debug', { timeout: 60000 }); await p.waitForFunction(() => window.__game?.ready, null, { timeout: 60000 });
await p.click('#menu button:text-is("▶ NOWA TAŚMA")'); await p.click('[data-slot="1"]'); await p.click('#menu button:text-is("▶ GRAJ")'); await p.waitForFunction(() => window.__game.state === 'play');
console.log(JSON.stringify(await p.evaluate(`(async () => { const G = window.__game; G.debugPanel(false); G.pause(true); ${readFileSync(process.argv[2], 'utf8')} })()`), null, 1));
if (process.argv[3]) await p.screenshot({ path: process.argv[3] });
setTimeout(() => process.exit(0), 1000); await b.close(); process.exit(0);
