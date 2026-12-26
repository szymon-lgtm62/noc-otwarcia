// node scripts/office-shots.js [name …]: pictures of the office of the prologue, 844×390 as on a phone, in screenshots/office/ (OUT=name: another folder there). Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2), out = `screenshots/${process.env.OUT || 'office'}`;
// scene to start from, how much of the evening is over (0 … 1: only the clock), seconds to let go by, then where to look [yaw, pitch] (left out: straight at the desk). hud: with the buttons and subtitles
const SHOTS = [
  ['01-desk', 'office_calm', 0.05, 3],
  ['02-hand', 'office_calm', 0.2, 6, [-0.32, -0.36]],
  ['03-note', 'office_calm', 0.2, 4, null, 'read'],
  ['04-papers', 'office_calm', 0.2, 4, null, 'papers'],
  ['05-door', 'office_calm', 0.2, 4, [0.62, 0.02]],
  ['06-shadow', 'office_boss', 0.25, 3.35, [0.62, 0.02]],
  ['07-enters', 'office_boss', 0.25, 6.1, [0.6, 0.02]],
  ['08-boss', 'office_bomb', 0.4, 2, [0.45, 0.1]],
  ['09-ring', 'office_bomb', 0.45, 0, null, 'turn_up', 2],
  ['10-choice', 'office_boss', 0.3, 7.2, [0.3, -0.2], null, 0, true],
  ['11-window', 'office_calm', 0.02, 4, [-0.95, 0.03]],
  ['13-fallen', 'office_phone', 0.8, 1, [0, -0.36]],
  ['14-phone', 'office_phone', 0.85, 4, null, null, 0, true],
  ['15-night-desk', 'office_phone', 1, 1],
  ['16-list', 'office_crew', 1, 8],
  ['17-staff', 'office_list', 1, 2, null, null, 0, true],
  ...['ewa', 'magda', 'tomek', 'zbyszek', 'pawel'].map((id, i) => [`18-file-${id}`, 'office_list', 1, 2, null, null, 0, true, id]),
  ['19-another', 'office_crew', 1, 3.6],
  ['20-call', 'office_call_ewa', 1, 10, null, null, 0, true],
  ['21-stub', 'office_note', 1, 1.7],
  ['22-note', 'office_note', 1, 6, null, null, 0, true],
  ['24-full', 'office_list', 1, 2, null, null, 0, true],
  ['23-take', 'office_note', 1, 5, null, 'take_note', 0.8],
];
const server = await preview({ preview: { port: 4176 } });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync(out, { recursive: true });
const open = async () => {
const page = await browser.newPage({ viewport: { width: +process.env.W || 844, height: +process.env.H || 390 } });
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('  console:', m.text()));
page.on('pageerror', (e) => { console.log('  error:', e.message, e.stack); process.exit(1); });
await page.goto(server.resolvedUrls.local[0] + '?debug');
await page.waitForFunction(() => window.__game?.ready);
await page.click('#menu button:text-is("▶ NOWA TAŚMA")');
await page.click('[data-slot="1"]');
await page.click('#menu button:text-is("▶ GRAJ")');
await page.waitForFunction(() => window.__game.state === 'play');
return page;
};
const queue = SHOTS.filter(([name]) => !only.length || only.some((o) => name.startsWith(o)));
await Promise.all(Array.from({ length: Math.min(4, queue.length) }, async () => { // four pages at once
const page = await open();
while (queue.length) {
  const [name, scene, dark, wait, look, act, after = 1.6, hud, file] = queue.shift();
  const s = await page.evaluate(async ([name, scene, dark, wait, look, act, after, hud, file]) => {
    const G = window.__game, O = G.officeParts();
    G.debugPanel(false); G.pause(true);
    G.toOffice(scene, dark); if (name === '24-full') for (const f of ['with_ewa', 'with_magda', 'with_zbyszek', 'no_tomek']) G.setFlag(f, true); G.tick(wait);
    if (look) for (let i = 0; i < 40; i++) { const s = G.office; G.tick(0.02, { lookX: (s.yaw - look[0]) * 0.4, lookY: (s.pitch - look[1]) * 0.4 }); }
    if (act) { O.act(act); G.tick(after); }
    if (file) { dispatchEvent(new KeyboardEvent('keydown', { code: `Digit${['ewa', 'magda', 'tomek', 'zbyszek', 'pawel'].indexOf(file) + 1}` })); G.tick(0.4); }
    document.getElementById('hint').hidden = true;
    for (const id of ['top', 'subs', 'choices']) document.getElementById(id).style.visibility = hud ? '' : 'hidden';
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(d))));
    return G.stats();
  }, [name, scene, dark, wait, look, act, after, hud, file]);
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
  console.log(`${name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
}
}));
await browser.close();
await new Promise((done) => server.httpServer.close(done));
process.exit(0);
