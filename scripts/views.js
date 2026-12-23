// node scripts/views.js [01 04 …]: pictures from the game taken from the same places as docs/hotel-projekt-C/widoki/, in
// screenshots/pairs/: NN-game.png, and next to the design (design | game) in NN.png. Run `vite build` first.
// OUT=name: another folder in screenshots/ (sheet.png there = all of them on one picture); BEFORE=name: put next to the picture of the same place in that folder instead (before | after).
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { VIEWS } from './views-list.js';

const only = process.argv.slice(2), todo = VIEWS.filter((v) => !only.length || only.some((o) => v.name.startsWith(o)));
const out = `screenshots/${process.env.OUT || 'pairs'}`, before = process.env.BEFORE && `screenshots/${process.env.BEFORE}`;
const server = await preview({ preview: { port: 4175 } });
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
  : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync(out, { recursive: true });
const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('  console:', m.text()));
page.on('pageerror', (e) => { console.log('  error:', e.message); process.exit(1); }); // a broken game never gets ready: do not wait for it
await page.goto(server.resolvedUrls.local[0] + '?debug');
await page.waitForFunction(() => window.__game?.ready);
await page.click('#menu button:text-is("▶ NOWA TAŚMA")');
await page.click('[data-slot="1"]');
await page.click('#menu button:text-is("▶ GRAJ")');
await page.waitForFunction(() => window.__game.state === 'play');
await page.evaluate(() => window.__game.toHall('cameras')); // past the prologue and the entrance: the crew is at work, not in the picture
const url = (file) => existsSync(file) ? `data:image/${file.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(file).toString('base64')}` : null;
const sheet = [];
for (const v of todo) {
  const left = url(before ? `${before}/${v.name}-game.png` : `docs/hotel-projekt-C/widoki/${v.design}.jpg`);
  const s = await page.evaluate(async ([v, left]) => {
    const G = window.__game, canvas = document.querySelector('canvas');
    G.pause(true);
    G.setFlag('gates', !!v.open); G.setFlag('gates_look', v.look || 'sealed'); G.setFlag('balcony', false);
    G.teleport(...v.stand, Math.PI, 0, v.f); G.tick(5); // looking away from the gates: they change only unseen
    if (!!v.free !== G.haunt.balloon) { G.hauntNow('balloon'); G.teleport(31.5, 3.2, 0, 0, 1); G.tick(2); G.teleport(...v.stand, Math.PI, 0, v.f); G.tick(0.1); } // back again: only the floor of the player is drawn
    if (v.tape) { // a doll recorded at [camera, x, z], the way it is seen on the monitor
      const [i, x, z] = v.tape;
      for (const k of ['computer', 'monitor_on']) G.setFlag(k, true);
      for (const k of ['k1', 'k2', 'k3', 'k4']) G.setFlag(k, 'live');
      G.teleport(45.3, 38.4, Math.PI, -0.1); G.tick(0.1); G.sit();
      G.clips.test = { cam: 'k' + (i + 1), seconds: 50, doll: [[0, x, z]] };
      G.record('test'); G.tick(51); G.wind(-1); for (let k = 0; k < 80 && G.monitor.wind; k++) G.tick(0.1); G.wind(0); G.enlarge(i); G.tick(8);
      for (let k = 0; k < 12; k++) { G.tick(0.3); await new Promise(requestAnimationFrame); }
    } else G.view(v);
    // the picture has to be read in the very frame it is drawn in (later the browser throws it away)
    const n = G.rendered + 2, shot = await new Promise((done) => { let last = G.rendered; const t = () => { const now = G.rendered; if (now >= n && now !== last) done(canvas.toDataURL()); else { last = now; requestAnimationFrame(t); } }; requestAnimationFrame(t); });
    const load = (src) => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.src = src; }), W = 844, H = 390;
    const pair = Object.assign(document.createElement('canvas'), { width: left ? W * 2 + 4 : W, height: H }), g = pair.getContext('2d');
    g.imageSmoothingEnabled = false;
    if (left) g.drawImage(await load(left), 0, 0, W, H);
    g.drawImage(await load(shot), pair.width - W, 0, W, H);
    const px = g.getImageData(pair.width - W, 0, W, H).data; let sum = 0;
    if (v.tape) { delete G.clips.test; G.record('test'); G.enlarge(-1); G.stand(); }
    for (let i = 0; i < px.length; i += 4) sum += px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
    return { ...G.stats(), light: (sum / (W * H)).toFixed(1), shot, pair: pair.toDataURL() };
  }, [v, left]);
  const save = (name, data) => writeFileSync(`${out}/${name}.png`, Buffer.from(data.split(',')[1], 'base64'));
  save(v.name + '-game', s.shot); save(v.name, s.pair);
  console.log(`${v.name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles, mean brightness ${s.light} of 255`);
  sheet.push([v.name, s.pair]);
}
const all = await page.evaluate(async (sheet) => { // two columns; a pair takes a whole row
  const pics = await Promise.all(sheet.map(([, src]) => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.src = src; })));
  let col = 0, row = 0;
  const at = pics.map((p) => { const wide = p.width > 850; if (wide && col) { col = 0; row++; } const xy = [col * 848, row * 394]; if (wide || col) { col = 0; row++; } else col = 1; return xy; });
  const cv = Object.assign(document.createElement('canvas'), { width: 1692, height: (row + col) * 394 }), g = cv.getContext('2d');
  pics.forEach((p, i) => { const [x, y] = at[i]; g.drawImage(p, x, y); g.fillStyle = '#fff'; g.font = '16px monospace'; g.fillText(sheet[i][0], x + 8, y + 20); });
  return cv.toDataURL();
}, sheet);
writeFileSync(`${out}/sheet${process.env.PART || ''}.png`, Buffer.from(all.split(',')[1], 'base64'));
await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]); // sometimes hangs for a minute on Windows; Playwright stops its browser on exit anyway
server.httpServer.close();
process.exit(0);
