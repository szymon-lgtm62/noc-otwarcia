// node scripts/office-shots.js [name …]: pictures of the office of the prologue, 844×390 as on a phone, in screenshots/office/ (OUT=name: another folder there). Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2), out = `screenshots/${process.env.OUT || 'office'}`;
// scene to start from, how much of the evening is over (0 … 1: only the clock), seconds to let go by, then where to look [yaw, pitch] (left out: straight at the desk),
// an act ('choose' = the first answer, 'hand' = ✋) and seconds after it. hud: with the buttons and subtitles. The last one: a file to open. In the order of the prologue
const phases = (name, scene, past, times, hud = true) => times.map((t, i) => [`${name}-${i + 1}`, scene, past, t, null, null, 0, hud]), WINDOW = [-0.95, 0.03];
const SHOTS = [
  ['01-window-first-second', 'office_calm', 0, 0.2, WINDOW],
  ...phases('02-first-light', 'office_fire', 0, [2.2, 3.4, 4.6, 6.4]),
  ['03-desk', 'office_calm', 0.05, 3], ['03-hand', 'office_calm', 0.2, 6, [-0.32, -0.36]], ['03-note', 'office_calm', 0.2, 4, null, 'read'], ['03-papers', 'office_calm', 0.2, 4, null, 'papers'],
  ['04-drag-1', 'office_calm', 0.2, 2, null, 'drag', 0.5], ['04-drag-2', 'office_calm', 0.2, 2, null, 'drag', 1.2],
  ['05-door', 'office_calm', 0.2, 4, [0.62, 0.02]], ['05-shadow', 'office_boss', 0.25, 3.35, [0.62, 0.02]], ['05-enters', 'office_boss', 0.25, 6.1, [0.6, 0.02]],
  ['06-choice', 'office_boss', 0.3, 7.2, [0.3, -0.2], null, 0, true], ['06-boss', 'office_bomb', 0.4, 2, [0.45, 0.1]], ['06-radio', 'office_bomb', 0.45, 0, null, 'turn_up', 2],
  ['07-window-later', 'office_phone', 0.8, 0.5, WINDOW],
  ['08-wife-rings', 'office_phone', 0.8, 4, null, null, 0, true], ['08-wife-lift', 'office_phone', 0.8, 4, null, 'pick_up', 0.75], ['08-wife-talk', 'office_phone', 0.8, 4, null, 'hand', 4, true], ['08-wife-gone', 'office_phone', 0.8, 6, null, 'hang_up', 3],
  ...phases('09-second-cigarette', 'office_crew', 1, [1.5, 2.3, 2.9, 4.4, 5, 5.6, 6.3, 7.1, 7.6, 8.4]),
  ...phases('10-monitor', 'office_list', 1, [0.2, 0.72, 0.9, 2]),
  ...['ewa', 'magda', 'tomek', 'zbyszek', 'pawel'].map((id) => [`11-file-${id}`, 'office_list', 1, 2, null, null, 0, true, id]), ['11-file-loading', 'office_list', 1, 2, null, null, 0, true, 'ewa', 0.24],
  ...phases('12-call', 'office_call_ewa', 1, [0.9, 1.5, 1.9, 2.9, 3.4, 6.1, 7.6, 11]), ...[7.6, 8, 8.4, 8.8, 9.4].map((t, i) => [`12-put-down-${i + 1}`, 'office_call_ewa', 1, 13, null, 'choose', t, true]),
  ['13-crew-complete', 'office_list', 1, 2, null, null, 0, true],
  ...phases('14-putting-out', 'office_note', 1, [1.3, 1.9, 2.4, 2.9, 3.5, 4.4]),
  ['15-note', 'office_note', 1, 6.5, null, null, 0, true], ['15-take-1', 'office_note', 1, 5, null, 'take_note', 0.8], ['15-take-2', 'office_note', 1, 5, null, 'take_note', 1.9],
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
  const [name, scene, dark, wait, look, act, after = 1.6, hud, file, read = 0.8] = queue.shift();
  const s = await page.evaluate(async ([name, scene, dark, wait, look, act, after, hud, file, read]) => {
    const G = window.__game, O = G.officeParts();
    G.debugPanel(false); G.pause(true);
    G.toOffice(scene, dark); if (name === '13-crew-complete') for (const f of ['with_ewa', 'with_magda', 'with_zbyszek', 'no_tomek']) G.setFlag(f, true); G.tick(wait);
    if (look) for (let i = 0; i < 40; i++) { const s = G.office; G.tick(0.02, { lookX: (s.yaw - look[0]) * 0.4, lookY: (s.pitch - look[1]) * 0.4 }); }
    if (act) { act === 'choose' ? G.choose(0) : act === 'hand' ? G.action('hand') : O.act(act); G.tick(after); }
    if (file) { dispatchEvent(new KeyboardEvent('keydown', { code: `Digit${['ewa', 'magda', 'tomek', 'zbyszek', 'pawel'].indexOf(file) + 1}` })); G.tick(read); }
    document.getElementById('hint').hidden = true;
    for (const id of ['top', 'subs', 'choices']) document.getElementById(id).style.visibility = hud ? '' : 'hidden';
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(d))));
    return G.stats();
  }, [name, scene, dark, wait, look, act, after, hud, file, read]);
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
  console.log(`${name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
}
}));
await browser.close();
await new Promise((done) => server.httpServer.close(done));
process.exit(0);
