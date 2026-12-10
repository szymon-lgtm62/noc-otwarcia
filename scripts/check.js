// npm run check: builds, serves dist/, plays the game in a headless browser and asserts.
// Screenshots go to screenshots/. Browser: CHROME_PATH (cloud) or Chromium from
// `npx playwright-core install chromium` (local). Exit code 1 if any assertion fails.
// Each stage adds its own assertions.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { T } from '../src/tuning.js';

const server = await preview({ preview: { port: 4173 } });
const url = server.resolvedUrls.local[0];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  channel: process.env.CHROME_PATH ? undefined : 'chromium', // full Chromium, headless shell flakes on screenshots
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

let failures = 0, maxCalls = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failures++; };

async function open(name, width, height, mobile, query = '?debug') {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url + query);
  if (query) await page.waitForFunction(() => window.__game?.ready, null, { timeout: 30000 });
  else await page.waitForTimeout(1500);
  page.errors = errors;
  page.label = name;
  return page;
}
const frames = (page, n = 3) => page.evaluate((n) => new Promise((done) => {
  const tick = () => (--n ? requestAnimationFrame(tick) : done());
  requestAnimationFrame(tick);
}), n);
const yawTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));

async function shot(page, file, x, z, tx, tz, pitch = 0) {
  await page.evaluate(([x, z, yaw, pitch]) => window.__game.teleport(x, z, yaw, pitch), [x, z, yawTo(x, z, tx, tz), pitch]);
  await frames(page);
  const s = await page.evaluate(() => window.__game.stats());
  maxCalls = Math.max(maxCalls, s.calls);
  await page.screenshot({ path: `screenshots/${file}.png`, animations: 'disabled' });
  console.log(`     shot ${file}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
}

// ---------- Phone, landscape ----------
const phone = await open('phone', 844, 390, true);
await phone.evaluate(() => window.__game.debugPanel(false));

{
  const s = await phone.evaluate(() => window.__game.stats());
  ok(s.height === T.renderHeight && Math.abs(s.width - Math.round((T.renderHeight * 844) / 390)) <= 1, `render resolution ${s.width}x${s.height} (${T.renderHeight} px tall, screen aspect)`);
}

// Map: every numbered room reachable from the start
{
  const lvl = await phone.evaluate(() => {
    const L = window.__game.level, solid = [];
    for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) solid.push(L.isSolid(x, z));
    return { w: L.w, h: L.h, solid, rooms: L.rooms, start: L.start };
  });
  const seen = new Set(), queue = [[Math.floor(lvl.start.x), Math.floor(lvl.start.z)]];
  while (queue.length) {
    const [x, z] = queue.pop(), k = z * lvl.w + x;
    if (x < 0 || z < 0 || x >= lvl.w || z >= lvl.h || seen.has(k) || lvl.solid[k]) continue;
    seen.add(k);
    queue.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
  }
  const lost = lvl.rooms.filter((r) => !seen.has(Math.floor(r.z) * lvl.w + Math.floor(r.x)));
  ok(lvl.rooms.length >= 9 && !lost.length, `all ${lvl.rooms.length} rooms reachable from start${lost.length ? ' — unreachable: ' + lost.map((r) => r.name) : ''}`);
}

// Collisions: walking into walls from many places never puts the player inside a solid tile
{
  const res = await phone.evaluate(() => {
    const G = window.__game, L = G.level, r = L.radius;
    const overlaps = (p) => {
      for (let tz = Math.floor(p.z - r); tz <= Math.floor(p.z + r); tz++)
        for (let tx = Math.floor(p.x - r); tx <= Math.floor(p.x + r); tx++) {
          if (!L.isSolid(tx, tz)) continue;
          const dx = p.x - Math.max(tx, Math.min(p.x, tx + 1)), dz = p.z - Math.max(tz, Math.min(p.z, tz + 1));
          if (dx * dx + dz * dz < (r - 0.002) ** 2) return true;
        }
      return false;
    };
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const open = [];
    for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) if (!L.isSolid(x, z)) open.push([x, z]);
    let bad = 0, steps = 0;
    const check = (p) => { steps++; if (overlaps(p)) bad++; };
    for (let i = 0; i < 300; i++) {
      const [x, z] = open[(rnd() * open.length) | 0];
      G.teleport(x + 0.5, z + 0.5, rnd() * 6.28);
      for (let k = 0; k < 6; k++) G.simulate({ moveX: rnd() * 2 - 1, moveY: rnd() * 2 - 1, run: rnd() < 0.5, lookX: (rnd() - 0.5) * 0.2 }, 0.4, check);
    }
    // Head-on: from the start, run south into the entrance door for 3 s
    G.teleport(L.start.x, L.start.z, Math.PI);
    const p = G.simulate({ moveY: 1, run: true }, 3, check);
    // Run diagonally into a corner of the vestibule
    G.teleport(L.start.x, L.start.z, Math.PI * 0.75);
    G.simulate({ moveY: 1, run: true }, 3, check);
    return { bad, steps, doorZ: p.z };
  });
  ok(res.bad === 0, `no wall penetration in ${res.steps} simulated steps (${res.bad} bad)`);
  ok(res.doorZ <= 23 - T.playerRadius + 0.01, `stopped at the entrance door (z = ${res.doorZ.toFixed(3)})`);
}

// Sliding: pushing diagonally into a wall still moves you along it
{
  const p = await phone.evaluate(() => {
    window.__game.teleport(13.5, 17.5, 0); // hall, south wall right behind
    return window.__game.simulate({ moveX: -0.7, moveY: -0.7 }, 1); // back-left: into the wall + sideways
  });
  ok(p.x < 13.5 - 0.3 && p.z > 18 - T.playerRadius - 0.01, `slides along a wall when pushing diagonally into it (x ${p.x.toFixed(2)}, z ${p.z.toFixed(2)})`);
}

// Touch controls: left thumb = move, right thumb = look, both at once
{
  const res = await phone.evaluate(async () => {
    const G = window.__game, c = document.querySelector('canvas');
    G.teleport(21.5, 21.5, 0);
    const before = G.pos();
    const ev = (type, id, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: id === 1 }));
    ev('pointerdown', 1, 150, 300);
    ev('pointerdown', 2, 650, 200);
    ev('pointermove', 1, 150, 245);
    ev('pointermove', 2, 690, 200);
    await new Promise((r) => setTimeout(r, 1200));
    const joyShown = getComputedStyle(document.getElementById('joy')).display === 'block';
    ev('pointerup', 1, 150, 245);
    ev('pointerup', 2, 690, 200);
    const after = G.pos();
    return { moved: Math.hypot(after.x - before.x, after.z - before.z), turned: before.yaw - after.yaw, joyShown, joyHidden: getComputedStyle(document.getElementById('joy')).display === 'none' };
  });
  ok(res.moved > 0.05, `left thumb moves the player (${res.moved.toFixed(2)} m)`);
  ok(Math.abs(res.turned - 40 * T.touchLook) < 0.01, `right thumb turns the camera at the same time (${res.turned.toFixed(3)} rad)`);
  ok(res.joyShown && res.joyHidden, 'joystick appears under the thumb and hides on release');
}

{
  const p = await phone.evaluate(() => window.__game.simulate({ lookY: -10 }, 1 / 60));
  ok(p.pitch <= T.pitchLimit + 1e-6, `looking up is limited (pitch ${p.pitch.toFixed(2)})`);
}

// Screenshots around the ground floor: [file, x, z, look-at x, look-at z]
const SPOTS = [
  ['01-start', 21.5, 21.5, 21.5, 10],
  ['02-hall-reception', 20.5, 16.5, 27.5, 11.5],
  ['03-hall-ballroom', 21.5, 13.5, 21.5, 7],
  ['04-stairs', 16.5, 13.5, 13.5, 9],
  ['05-dining', 9.5, 14.5, 2.5, 9.5],
  ['06-bar', 9.5, 17.5, 3.5, 20.5],
  ['07-kitchen', 8.5, 6.5, 4.5, 1.5],
  ['08-corridor', 32.5, 21.5, 32.5, 1.5],
  ['09-basement-door', 15.5, 5.5, 15.5, 0.5],
  ['10-storage', 34.5, 18.5, 40.5, 15.5],
  ['11-vestibule-poster', 22.5, 21.5, 18.5, 20.5],
  ['12-reception-close', 25.5, 12.5, 27.5, 12.5],
];
for (const [file, x, z, tx, tz] of SPOTS) await shot(phone, 'phone-' + file, x, z, tx, tz);
await phone.evaluate(() => window.__game.debugPanel(true));
await frames(phone, 20);
await shot(phone, 'phone-13-debug-panel', 21.5, 15.5, 21.5, 8);

// ---------- Desktop ----------
const desk = await open('desktop', 1280, 720, false);
await desk.evaluate(() => window.__game.debugPanel(false));
{
  const before = await desk.evaluate(() => window.__game.pos());
  await desk.keyboard.down('KeyW');
  await desk.waitForTimeout(1200);
  await desk.keyboard.up('KeyW');
  const after = await desk.evaluate(() => window.__game.pos());
  ok(before.z - after.z > 0.05, `W key walks forward (${(before.z - after.z).toFixed(2)} m)`);
}
await shot(desk, 'desktop-01-start', 21.5, 21.5, 21.5, 10);
await shot(desk, 'desktop-02-hall', 15.5, 16.5, 26.5, 9.5);

// ---------- Phone, portrait ----------
const port = await open('portrait', 390, 844, true, '');
ok(await port.evaluate(() => getComputedStyle(document.getElementById('rotate')).display === 'flex'), '"Obróć telefon" shown in portrait');
await port.screenshot({ path: 'screenshots/phone-portrait.png', animations: 'disabled' });

// ---------- Global ----------
ok(maxCalls > 0 && maxCalls < 100, `draw calls under budget (max ${maxCalls} < 100)`);
const fps = await phone.evaluate(() => new Promise((done) => {
  let n = 0;
  const t0 = performance.now();
  const tick = () => (performance.now() - t0 < 1000 ? (n++, requestAnimationFrame(tick)) : done(n));
  requestAnimationFrame(tick);
}));
console.log(`     ~${fps} FPS in headless software rendering (not representative of a phone)`);
for (const p of [phone, desk, port]) ok(!p.errors.length, `${p.label}: no console errors${p.errors.length ? '\n       ' + p.errors.join('\n       ') : ''}`);

await browser.close();
server.httpServer.close();
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
