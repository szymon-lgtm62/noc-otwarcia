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

async function open(name, width, height, mobile, query = '?debug', context) {
  context ??= await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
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

// Start screen: tap "Nowa taśma", then "Graj" (real taps/clicks, so audio unlock is tested too)
async function startGame(page, mobile, shots) {
  const press = (text) => (mobile ? page.tap(`#menu button:text-is("${text}")`) : page.click(`#menu button:text-is("${text}")`));
  if (shots) await page.screenshot({ path: 'screenshots/phone-00a-menu.png', animations: 'disabled' });
  await press('▶ NOWA TAŚMA');
  if (shots) await page.screenshot({ path: 'screenshots/phone-00c-cassettes.png', animations: 'disabled' });
  await (mobile ? page.tap('[data-slot="1"]') : page.click('[data-slot="1"]'));
  if (shots) await page.screenshot({ path: 'screenshots/phone-00b-calibration.png', animations: 'disabled' });
  await press('▶ GRAJ');
  await page.waitForFunction(() => window.__game.state === 'play');
  await frames(page);
}

// ---------- Phone, landscape ----------
const phone = await open('phone', 844, 390, true);
await phone.evaluate(() => window.__game.debugPanel(false));
ok(await phone.evaluate(() => window.__game.state === 'menu' && window.__game.audioState !== 'running'), 'starts on the "Włóż kasetę" screen with sound still locked');
await startGame(phone, true, true);
const unlocked = await phone.waitForFunction(() => window.__game.audioState === 'running', null, { timeout: 5000 }).then(() => true, () => false); // resume() is async
ok(unlocked, 'tapping the start screen unlocks the AudioContext');
await phone.evaluate(() => window.__game.pause(true)); // tests step the game themselves (tick)

{
  const s = await phone.evaluate(() => window.__game.stats());
  ok(s.height === T.renderHeight && Math.abs(s.width - Math.round((T.renderHeight * 844) / 390)) <= 1, `render resolution ${s.width}x${s.height} (${T.renderHeight} px tall, screen aspect)`);
}

// Map: every numbered room reachable from the start
{
  const lvl = await phone.evaluate(() => {
    const L = window.__game.level, solid = [];
    for (let z = 0; z < L.h; z++) for (let x = 0; x < L.w; x++) solid.push(L.isSolid(x, z) && !L.openable(x, z)); // doors that open count as passable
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
  ok(lvl.rooms.length >= 10 && !lost.length, `all ${lvl.rooms.length} rooms reachable from start${lost.length ? ' — unreachable: ' + lost.map((r) => r.name) : ''}`);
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
    return { bad, steps, doorZ: p.z, wallZ: Math.floor(G.door.z) };
  });
  ok(res.bad === 0, `no wall penetration in ${res.steps} simulated steps (${res.bad} bad)`);
  ok(res.doorZ <= res.wallZ - T.playerRadius + 0.01, `stopped at the entrance door (z = ${res.doorZ.toFixed(3)})`);
}

// Sliding: pushing diagonally into a wall still moves you along it
{
  const p = await phone.evaluate(() => {
    window.__game.teleport(13.5, 25.5, 0); // hall, south wall right behind
    return window.__game.simulate({ moveX: -0.7, moveY: -0.7 }, 1); // back-left: into the wall + sideways
  });
  ok(p.x < 13.5 - 0.3 && p.z > 26 - T.playerRadius - 0.01, `slides along a wall when pushing diagonally into it (x ${p.x.toFixed(2)}, z ${p.z.toFixed(2)})`);
}

// Touch controls: left thumb = move, right thumb = look, both at once
{
  await phone.evaluate(() => window.__game.pause(false));
  const res = await phone.evaluate(async () => {
    const G = window.__game, c = document.querySelector('canvas');
    G.teleport(25.5, 22.5, 0); // hall, away from the entrance scene trigger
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
  await phone.evaluate(() => window.__game.pause(true));
}

{
  const p = await phone.evaluate(() => window.__game.simulate({ lookY: -10 }, 1 / 60));
  ok(p.pitch <= T.pitchLimit + 1e-6, `looking up is limited (pitch ${p.pitch.toFixed(2)})`);
}

// Screenshots around the ground floor: [file, x, z, look-at x, look-at z]
const SPOTS = [
  ['01-start', 21.5, 29.5, 21.5, 18],
  ['02-hall-reception', 20.5, 24.5, 27.5, 19.5],
  ['03-hall-ballroom', 21.5, 21.5, 21.5, 15],
  ['04-stairs', 16.5, 21.5, 13.5, 17],
  ['05-dining', 9.5, 22.5, 2.5, 17.5],
  ['06-bar', 9.5, 25.5, 3.5, 28.5],
  ['07-kitchen', 8.5, 14.5, 4.5, 9.5],
  ['08-corridor', 32.5, 29.5, 32.5, 9.5],
  ['09-basement-door', 15.5, 13.5, 15.5, 8.5],
  ['10-storage', 34.5, 26.5, 40.5, 23.5],
  ['11-vestibule-poster', 22.5, 29.5, 18.5, 28.5],
  ['12-reception-close', 25.5, 20.5, 27.5, 20.5],
];
for (const [file, x, z, tx, tz] of SPOTS) await shot(phone, 'phone-' + file, x, z, tx, tz);

// ---------- v0.2: camcorder ----------
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.teleport(25.5, 22.5, 0);
    G.action('camera');
    const raised = G.camcorder.raised;
    G.action('rec');
    const b0 = G.camcorder.battery;
    G.tick(10);
    const recDrop = b0 - G.camcorder.battery, tape = G.camcorder.tape;
    G.action('rec');
    G.action('nv');
    const b1 = G.camcorder.battery;
    G.tick(10);
    const nvDrop = b1 - G.camcorder.battery;
    G.action('nv');
    return { raised, recDrop, nvDrop, tape };
  });
  ok(r.raised, 'camera raises');
  ok(r.recDrop > 0 && Math.abs(r.recDrop - 10 / T.camera.batterySeconds) < 0.002, `battery drains while recording (-${(r.recDrop * 100).toFixed(1)}% in 10 s)`);
  ok(r.tape > 9.9, `tape counter runs while recording (${r.tape.toFixed(1)} s)`);
  ok(r.nvDrop > r.recDrop * 2.5, `night vision drains faster (-${(r.nvDrop * 100).toFixed(1)}% in 10 s)`);
  const low = await phone.evaluate(() => {
    const G = window.__game;
    G.action('rec'); G.action('nv');
    G.action('camera'); // lower while recording with NV on
    const after = G.camcorder;
    G.action('camera'); // raise again for the screenshots below
    return after;
  });
  ok(!low.raised && !low.rec && !low.nv, 'lowering the camera stops REC and night vision');
}
await phone.evaluate(() => { window.__game.teleport(19.5, 24.5, Math.atan2(-2, 9)); window.__game.action('rec'); });
await frames(phone, 4);
await shot(phone, 'phone-14-viewfinder-rec', 19.5, 24.5, 27.5, 19.5);
await phone.evaluate(() => window.__game.action('nv'));
await shot(phone, 'phone-15-night-vision', 13.5, 24.5, 13.5, 16);
{
  const r = await phone.evaluate((secs) => {
    const G = window.__game;
    G.tick(secs);
    const dead = G.camcorder.dead, rec = G.camcorder.rec;
    const b = G.pickups()[0];
    G.teleport(b.x, b.z + 0.5, 0);
    G.tick(0.2);
    return { dead, rec, taken: G.pickups()[0].taken, alive: !G.camcorder.dead, battery: G.camcorder.battery };
  }, T.camera.batterySeconds / T.camera.nvDrain + 5);
  ok(r.dead && !r.rec, 'an empty battery switches the camera off');
  ok(r.taken && r.alive && r.battery === 1, 'picking up a battery brings the camera back');
  const sw = await phone.evaluate((secs) => {
    const G = window.__game, b = G.pickups()[1];
    G.teleport(b.x, b.z + 0.5, 0);
    G.tick(0.2); // second battery becomes a spare
    const spares = G.camcorder.spares;
    if (!G.camcorder.raised) G.action('camera');
    G.action('rec');
    G.tick(secs); // drain the first one completely
    const c = G.camcorder;
    G.action('rec');
    return { spares, after: c.spares, dead: c.dead, battery: c.battery };
  }, T.camera.batterySeconds + 2);
  ok(sw.spares === 1 && sw.after === 0 && !sw.dead && sw.battery > 0.9, 'a spare battery swaps in by itself when the first runs out');
}
await phone.evaluate(() => { const G = window.__game; if (G.camcorder.raised) G.action('camera'); });

// ---------- v0.2: first entrance ----------
await phone.evaluate(() => window.__game.teleport(21.5, 29.2, Math.PI));
ok(await phone.evaluate(() => window.__game.flags.entrance === 'waiting' && window.__game.door.open), 'entrance door is open before the scene');
await shot(phone, 'phone-16-entrance-open', 21.5, 29.2, 21.5, 32);
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.teleport(G.level.start.x, G.level.start.z, 0);
    G.tick(3); // standing still at the start: nothing happens
    const idle = G.flags.entrance;
    G.tick(1.2, { moveY: 1 }); // a few steps into the vestibule
    const started = G.flags.entrance;
    G.tick(0.6);
    const d = G.door, spots = G.audioSpots();
    const slamAtDoor = spots.some((s) => Math.hypot(s.x - d.x, s.z - d.z) < 0.6);
    const closedSoon = G.door.angle === 0;
    G.tick(40);
    const after = G.flags.entrance;
    G.teleport(21.5, 30.0, Math.PI);
    const p = G.tick(3, { moveY: 1, run: true });
    return { idle, started, closedSoon, after, open: G.door.open, z: p.z, slamAtDoor };
  });
  ok(r.idle === 'waiting', 'standing still at the start does not start the scene');
  ok(r.started === 'running', 'walking into the vestibule starts the entrance scene');
  ok(r.slamAtDoor, 'the slam is heard from the door (positional audio placed)');
  ok(r.closedSoon && !r.open, 'the entrance door slams shut');
  ok(r.after === 'done' && r.z <= 31 - T.playerRadius + 0.01, `after the scene the door stays shut (z ${r.z.toFixed(2)})`);
}
await shot(phone, 'phone-17-entrance-closed', 21.5, 29.2, 21.5, 32);
// ---------- v0.3: ballroom and clowns ----------
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.setClown('bombel', { state: 'dormant' });
    G.teleport(21.5, 16.6, 0);
    G.tick(0.3);
    const open = G.ballroomDoor.open;
    G.tick(1.5); // the heavy leaves swing out of the way
    G.tick(2, { moveY: 1 });
    return { open, zone: G.zone(G.pos().x, G.pos().z), audience: G.audience };
  });
  ok(r.open, 'ballroom doors open when you come close');
  ok(r.zone === 'Sala balowa', `you can walk into the ballroom (${r.zone})`);
  ok(r.audience === 23, `23 seated in the audience (${r.audience})`);
}
await shot(phone, 'phone-18-ballroom', 25.5, 13.5, 25.5, 4);
await shot(phone, 'phone-19-mannequin-face', 21.5, 5.65, 21.5, 6.6, -0.3);
await shot(phone, 'phone-19b-audience-front', 25.5, 4.6, 25.5, 12, -0.15);
await shot(phone, 'phone-20-bez-tabliczki', 28.5, 7.65, 28.5, 8.6, -0.3);
await phone.evaluate(() => window.__game.setClown('bombel', { state: 'dormant' }));
await shot(phone, 'phone-21-bombel', 16.5, 14.4, 16.5, 12.5, -0.1);
await shot(phone, 'phone-22-hall-mannequin', 20.5, 22.0, 19.5, 19.5);
{
  const r = await phone.evaluate(() => {
    const G = window.__game, B = () => G.clowns.find((c) => c.name === 'bombel');
    G.resetClowns();
    const start = { x: B().x, z: B().z };
    const moved = () => Math.hypot(B().x - start.x, B().z - start.z) > 0.01;
    const look = () => B().arms + B().seated + B().headYaw.toFixed(3);
    G.setClown('bombel', { state: 'hunter', grace: 0 });
    // 1) in the frame of the recording camera: frozen
    G.teleport(start.x, start.z - 3, Math.PI); // 3 m north of it, looking at it
    G.action('camera'); G.action('rec');
    const pose0 = look();
    G.tick(12);
    const recFrozen = !moved() && look() === pose0;
    // 2) Act I: just looking is enough
    G.action('rec'); G.action('camera');
    G.tick(8);
    const lookFrozen = !moved() && look() === pose0;
    // 3) turn away: it comes closer
    G.teleport(start.x, start.z - 3, 0); // back turned
    G.tick(3); // one jump (two could already reach you)
    const awayMoved = moved(), closer = Math.hypot(B().x - G.pos().x, B().z - G.pos().z) < 3;
    // 4) Act II: looking is not enough any more, only the recording camera
    G.resetClowns();
    G.act2 = true;
    G.setClown('bombel', { state: 'hunter', grace: 0 });
    G.teleport(start.x, start.z - 3, Math.PI);
    G.tick(5);
    const act2Moved = moved();
    G.act2 = false;
    G.resetClowns();
    G.setClown('halny', { state: 'dormant' });
    return { recFrozen, lookFrozen, awayMoved, closer, act2Moved, state: G.state };
  });
  ok(r.recFrozen, 'a clown in the frame of the recording camera never moves (position, pose, head)');
  ok(r.lookFrozen, 'Act I: a clown you are looking at never moves (position, pose, head)');
  const edge = await phone.evaluate(() => {
    const G = window.__game, B = G.clowns.find((c) => c.name === 'bombel');
    const vf = (62 * Math.PI) / 180, half = Math.atan(Math.tan(vf / 2) * (844 / 390));
    const at = (extra) => { G.teleport(B.x, B.z - 3, Math.PI + half + extra); return G.clownVisible('bombel'); };
    return { justOutside: at(0.12), farOutside: at(0.6) };
  });
  ok(edge.justOutside && !edge.farOutside, 'a clown half off the edge of the screen still counts as seen');
  ok(r.awayMoved && r.closer, 'when you look away it moves closer');
  ok(r.act2Moved, 'Act II: looking is not enough, it moves unless recorded');
}
{
  const r = await phone.evaluate(() => {
    const G = window.__game, B = G.clowns.find((c) => c.name === 'bombel');
    G.setClown('bombel', { state: 'hunter', grace: 0, jumpTimer: 0 });
    G.teleport(B.x, B.z + 2, Math.PI); // two steps away, back turned
    G.tick(14);
    return { state: G.state, end: G.endScreen };
  });
  ok(r.state === 'over' && r.end, `attack from behind ends the tape (${r.state})`);
  await phone.screenshot({ path: 'screenshots/phone-23-end-of-tape.png', animations: 'disabled' });
  await phone.tap('#end button');
  const after = await phone.evaluate(() => ({ state: window.__game.state, clowns: window.__game.clowns }));
  ok(after.state === 'play', 'rewinding the tape restarts the game');
  await phone.evaluate(() => { window.__game.resetClowns(); window.__game.setClown('bombel', { state: 'dormant' }); window.__game.setClown('halny', { state: 'dormant' }); });
}
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    const record = () => { G.teleport(25.5, 13.5, 0); if (!G.camcorder.raised) G.action('camera'); if (!G.camcorder.rec) G.action('rec'); G.tick(4); G.action('rec'); G.action('camera'); };
    G.cooldown = 0;
    record();
    const first = G.flags.counted.slice(), sub1 = G.subtitle;
    G.teleport(25.5, 22.5, Math.PI / 2); // hall
    for (let i = 0; i < 5; i++) { G.cooldown = 0; G.setClown('bombel', { state: 'dormant' }); G.tick(8); }
    const audience = G.audience;
    record();
    return { first, sub1, audience, second: G.flags.counted.slice() };
  });
  ok(r.first[0] === 23, `counting the audience through the camera: ${r.first}`);
  ok(r.audience === 24 && r.second[1] === 24, `after you come back there is one more (${r.second})`);
}
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.setClown('bombel', { state: 'dormant' });
    // the hall mannequin: see it, go away, come back
    const m0 = G.hallMannequin;
    G.teleport(m0.x, m0.z + 3.5, 0);
    G.tick(0.3);
    G.teleport(5.5, 20.5, 0); // dining room
    G.tick(30);
    G.cooldown = 0;
    G.teleport(25.5, 24.5, -Math.PI / 2); // back in the hall, facing away from it
    G.tick(0.3);
    const turned = Math.abs(G.hallMannequin.yaw - m0.yaw) > 0.3;
    // the reception bell: turn around a few times in the hall
    G.cooldown = 0;
    G.teleport(15.5, 22.5, 0);
    for (let i = 0; i < 4; i++) G.tick(0.6, { lookX: 0.09 });
    G.teleport(15.5, 22.5, Math.PI / 2);
    G.tick(0.5);
    return { turned, bell: G.flags.bell, turns: G.flags.turns };
  });
  ok(r.turned, 'scare #2: the hall mannequin faces you when you come back');
  ok(r.bell, `scare #4: the reception bell rings by itself (after ${r.turns} turns)`);
}
// ---------- v0.4: reportage ----------
{
  const r = await phone.evaluate(() => {
    const G = window.__game, t = G.shotTargets().clock;
    G.setClown('bombel', { state: 'dormant' });
    const x = t.x - 2.5, z = t.z, yaw = Math.atan2(-(t.x - x), -(t.z - z));
    G.teleport(x, z, yaw + 0.5); // camera pointed away from the clock
    if (!G.camcorder.raised) G.action('camera');
    G.action('rec');
    G.tick(4);
    const offCentre = 'clock' in G.shots;
    G.teleport(x, z, yaw);
    G.tick(3.5);
    G.action('rec');
    return { offCentre, done: 'clock' in G.shots, notes: document.querySelectorAll('#notes li.done').length };
  });
  ok(!r.offCentre, 'a shot does not count when the target is not in the middle of the frame');
  ok(r.done && r.notes >= 1, 'recording the stopped clock for 3 s counts as a shot and is ticked in the notebook');
}
{
  // every required shot can actually be filmed: stand where the target is visible and record it
  const r = await phone.evaluate(() => {
    const G = window.__game, L = G.level, T = G.shotTargets(), out = {};
    if (!G.camcorder.raised) G.action('camera');
    for (const id of ['door', 'reception', 'poster', 'bar', 'ballroom']) {
      const t = T[id];
      let spot = null;
      for (const d of [2.2, 1.6, 3, 4]) for (let k = 0; k < 16 && !spot; k++) {
        const a = (k / 16) * Math.PI * 2, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
        if (!L.isSolid(Math.floor(x), Math.floor(z)) && !L.isSolid(Math.floor(x + 0.3), Math.floor(z)) && !L.isSolid(Math.floor(x - 0.3), Math.floor(z)) && !L.isSolid(Math.floor(x), Math.floor(z + 0.3)) && !L.isSolid(Math.floor(x), Math.floor(z - 0.3))) spot = { x, z, d };
      }
      if (!spot) { out[id] = 'no spot'; continue; }
      G.teleport(spot.x, spot.z, Math.atan2(-(t.x - spot.x), -(t.z - spot.z)), Math.atan2(t.y - 1.6, spot.d));
      G.action('rec'); G.tick(3.6); G.action('rec');
      out[id] = id in G.shots;
    }
    G.action('camera');
    return out;
  });
  const missing = Object.entries(r).filter(([, v]) => v !== true).map(([k, v]) => k + (v === false ? '' : ': ' + v));
  ok(!missing.length, `every required shot can be filmed${missing.length ? ' — failed: ' + missing : ''}`);
}
await phone.evaluate(() => { window.__game.action('notes'); });
await phone.screenshot({ path: 'screenshots/phone-24-notebook.png', animations: 'disabled' });
await phone.evaluate(() => window.__game.action('notes'));
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.say('afterEntrance', true);
    const queued = G.radio.queue.length;
    G.tick(0.1);
    const first = G.radio.current, sub = document.getElementById('subs').textContent;
    for (let i = 0; i < 60 && (G.radio.current || G.radio.queue.length); i++) G.tick(1);
    const drained = !G.radio.current && !G.radio.queue.length;
    G.replay(); G.tick(0.1);
    const again = G.radio.current?.id;
    for (let i = 0; i < 20 && G.radio.current; i++) G.tick(1);
    return { queued, first, sub, drained, again };
  });
  ok(r.queued === 3 && r.first?.role === 'Realizatorka' && r.sub.startsWith('Realizatorka:'), `radio: messages queue up and play one by one with subtitles (${r.queued})`);
  ok(r.drained && r.again === 'c3_upstairs', `radio: the replay button repeats the last message (${r.again})`);
}
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.setClock(23, 39); G.tick(0.3);
    const talking = G.radio.current?.id;
    G.setClock(23, 40); G.tick(0.2);
    const dead = G.radio.silent && !G.radio.current;
    G.tick(10.5);
    return { talking, dead, back: !G.radio.silent };
  });
  ok(r.talking === 'c3_room214' && r.dead && r.back, '23:40: the radio goes dead mid-sentence for 10 s, then carries on');
}
{
  const r = await phone.evaluate(() => {
    const G = window.__game;
    G.resetClowns(); G.setClown('bombel', { state: 'dormant' }); G.setClown('halny', { state: 'dormant' });
    const saved = G.save(3);
    const a = G.snapshot();
    // change everything that a save holds
    G.teleport(5.5, 20.5, 1); G.tick(2, { moveY: 1 });
    G.setClock(22, 0);
    G.setClown('bombel', { x: 30.5, z: 20.5, state: 'hunter' });
    const b0 = G.pickups().find((b) => !b.taken); if (b0) { G.teleport(b0.x, b0.z + 0.3, 0); G.tick(0.2); }
    G.say('idle1', true);
    G.load(3);
    const b = G.snapshot();
    const same = (k) => JSON.stringify(a[k]) === JSON.stringify(b[k]);
    return { a, ok: ['player', 'cam', 'shots', 'radio', 'clowns', 'pickups', 'scares', 'ballroomOpen'].filter((k) => !same(k)), counted: JSON.stringify(a.flags.counted) === JSON.stringify(b.flags.counted) && a.flags.time === b.flags.time };
  });
  ok(!r.ok.length && r.counted, `save → change things → load: state restored${r.ok.length ? ' — differs: ' + r.ok : ''}`);
  // a brand new page loads cassette 3 from the start menu
  const p2 = await open('phone-reload', 844, 390, true, '?debug', phone.context()); // same browser storage
  await p2.tap('#menu button:text-is("⏏ WCZYTAJ KASETĘ")');
  await p2.screenshot({ path: 'screenshots/phone-25-load-cassette.png', animations: 'disabled' });
  await p2.tap('[data-slot="3"]');
  await p2.waitForFunction(() => window.__game.state === 'play');
  const b = await p2.evaluate(() => window.__game.snapshot());
  ok(Math.hypot(b.player.x - r.a.player.x, b.player.z - r.a.player.z) < 0.01 && Math.abs(b.cam.clock - r.a.cam.clock) < 120 && // the in-game clock keeps running in real time
     JSON.stringify(b.shots) === JSON.stringify(r.a.shots), 'after reloading the page, cassette 3 continues where it was saved');
  ok(!p2.errors.length, `reloaded page: no console errors${p2.errors.length ? ' ' + p2.errors : ''}`);
  // no autosave next to a hunting clown (a save must never doom the cassette)
  const refused = await p2.evaluate(() => {
    const G = window.__game, B = G.clowns.find((c) => c.name === 'bombel'), before = JSON.stringify(G.snapshot().player);
    G.setClown('bombel', { state: 'hunter' });
    G.teleport(B.x, B.z + 2.5, 0);
    G.save(3);
    G.setClown('bombel', { state: 'dormant' });
    G.load(3);
    return JSON.stringify(G.snapshot().player) === before;
  });
  ok(refused, 'no autosave while a hunting clown is close');
  await p2.close();
}
await phone.evaluate(() => window.__game.debugPanel(true));
await frames(phone, 20);
await shot(phone, 'phone-13-debug-panel', 21.5, 23.5, 21.5, 16);

// ---------- v0.4: the end of Act I (run last on the phone: it ends the game) ----------
{
  const r = await phone.evaluate(() => {
    const G = window.__game, d = G.snapshot();
    for (const id of G.shotList.slice(0, 7)) d.shots[id] = d.cam.clock;
    d.cam.clock = 23 * 3600 + 50 * 60;
    d.flags.counted = [23];
    G.debugPanel(false);
    G.restoreSnapshot(d);
    G.tick(45); // the crew says goodnight first
    return { state: G.state, ended: G.ended };
  });
  ok(r.state === 'ended' && r.ended, 'all shots + near midnight: "Ciąg dalszy nastąpi…"');
  await phone.screenshot({ path: 'screenshots/phone-26-to-be-continued.png', animations: 'disabled' });
}

// ---------- Desktop ----------
const desk = await open('desktop', 1280, 720, false);
await desk.evaluate(() => window.__game.debugPanel(false));
await startGame(desk, false);
{
  const before = await desk.evaluate(() => window.__game.pos());
  await desk.keyboard.down('KeyW');
  await desk.waitForTimeout(1200);
  await desk.keyboard.up('KeyW');
  const after = await desk.evaluate(() => window.__game.pos());
  ok(before.z - after.z > 0.05, `W key walks forward (${(before.z - after.z).toFixed(2)} m)`);
}
await desk.keyboard.press('KeyP');
ok(await desk.evaluate(() => window.__game.state === 'paused'), 'P pauses the game');
await desk.screenshot({ path: 'screenshots/desktop-03-pause.png', animations: 'disabled' });
await desk.click('#pause button:text-is("USTAWIENIA")');
ok(await desk.evaluate(() => window.__game.audioState !== 'running'), 'sound stays paused while tapping around the pause menu');
await desk.click('#pause button:text-is("WRÓĆ")');
await desk.click('#pause button:text-is("▶ WZNÓW")');
ok(await desk.evaluate(() => window.__game.state === 'play'), 'resume from the pause menu');
await shot(desk, 'desktop-01-start', 21.5, 29.5, 21.5, 18);
await shot(desk, 'desktop-02-hall', 15.5, 24.5, 26.5, 17.5);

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
