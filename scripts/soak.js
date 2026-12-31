// npm run soak: 20 minutes of play at fast-forward on an emulated phone (844×390, touch), then asserts that
// nothing grows: GPU geometries and textures, game-clock jobs, audio connections; no console errors; < 100 draw calls.
// Route each "minute": walk every room of every floor (doors open and shut in turn), the entrance hall with a sign painted and somebody else in the cellar each time, the cellar up to the tune behind the gates, pause/resume,
// save/load, into the ballroom and out. Browser: CHROME_PATH or Chromium from `npx playwright-core install chromium`.
import { chromium } from 'playwright-core';
import { preview } from 'vite';

const MINUTES = +(process.env.SOAK_MINUTES || 20);
const server = await preview({ preview: { port: 4174 } });
const browser = await chromium.launch(process.env.CHROME_PATH // the same as in check.js: software drawing in the cloud, the graphics card at home
  ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
  : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
// Count live audio connections (node → node and node → parameter, e.g. a wobble on a note's pitch);
// finished one-shot sounds must unhook themselves
await context.addInitScript(() => {
  const outs = new Map(), C = AudioNode.prototype.connect, D = AudioNode.prototype.disconnect;
  AudioNode.prototype.connect = function (dst, ...a) {
    if (dst instanceof AudioNode || dst instanceof AudioParam) (outs.get(this) || outs.set(this, new Set()).get(this)).add(dst);
    return C.call(this, dst, ...a);
  };
  AudioNode.prototype.disconnect = function (dst) {
    if (dst instanceof AudioNode || dst instanceof AudioParam) outs.get(this)?.delete(dst);
    else if (!arguments.length) outs.delete(this);
    return D.apply(this, arguments);
  };
  window.__audioLinks = () => { let n = 0; for (const s of outs.values()) n += s.size; return n; };
  // which kinds of connections are alive (to find a leak): "GainNode→ConvolverNode": 12, ...
  window.__audioKinds = () => { const k = {}; for (const [a, set] of outs) for (const b of set) { const n = a.constructor.name + '→' + b.constructor.name; k[n] = (k[n] || 0) + 1; } return k; };
});
const page = await context.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(server.resolvedUrls.local[0] + '?debug', { timeout: 90000 });
await page.waitForFunction(() => window.__game?.ready, null, { timeout: 90000 });
await page.evaluate(() => window.__game.debugPanel(false));
for (const sel of ['#menu [data-go=slots-new]', '[data-slot="1"]', '#menu [data-go=play]']) await page.tap(sel);
await page.waitForFunction(() => window.__game.state === 'play');
await page.evaluate(() => window.__game.toHotel()); // past the prologue
// count game time actually played (every game step goes through tick)
await page.evaluate(() => { const G = window.__game, t = G.tick; window.__played = 0; G.tick = (s, i) => { window.__played += s; return t(s, i); }; });

const frames = (n) => page.evaluate((n) => new Promise((done) => { const f = () => (--n ? requestAnimationFrame(f) : done()); requestAnimationFrame(f); }), n);
let maxCalls = 0;
const look = async () => { await frames(3); maxCalls = Math.max(maxCalls, await page.evaluate(() => window.__game.stats().calls)); };

const samples = [];
let cellarRuns = 0, fearRuns = 0, ballRuns = 0, scenesRun = 0, ballroomVisits = 0, events = 0, shots = [0];
const t0 = Date.now();
for (let minute = 0; minute < MINUTES; minute++) {
  await page.evaluate((minute) => {
    const G = window.__game;
    G.pause(true); // the test drives the game clock itself (60 steps/s), the loop keeps drawing
    G.setClock(21, 40 + (minute % 10)); // the night never reaches its ending during the soak
    for (const d of ['gates', 'balcony', 'wardrobe']) G.setFlag(d, minute % 2 === 0);
    for (const r of G.level.rooms) { // walk around every room: forward, turn, run sideways
      G.teleport(r.x, r.z, minute + r.x, 0, r.f);
      G.tick(2, { moveY: 1, lookX: 0.03 });
      G.tick(1.5, { moveX: 1, run: true });
    }
  }, minute);
  for (let f = 0; f < 5; f++) { // see every floor: its geometry goes to the graphics card
    await page.evaluate((f) => { const G = window.__game, r = G.level.rooms.find((o) => o.f === f); G.teleport(r.x, r.z, f, 0, f); }, f);
    await look();
  }
  // the entrance hall from the front door to everybody at work (v0.13): the bang, the door, the recorder, the can, the three places; either answer each time
  scenesRun += await page.evaluate((minute) => {
    const G = window.__game;
    G.drain(); // messages from the walk (ballroom, idle talk) wait on the belt until someone picks up
    const near = { enter: [31.5, 35.5, 0], door: [31.5, 39.3, Math.PI], window: [27.5, 34, 2.6], bag: [35.3, 35, -1.9], sign: [27, 34, 2], gather: [31.5, 35, 0] };
    G.toHall('entrance');
    for (let i = 0; i < 3000 && !G.sceneFlags.packed; i++) { // since v0.20.5 (the door, the walkie-talkies) it takes up to 230 s
      const n = near[G.task?.id], p = G.pos();
      if (n && Math.hypot(p.x - n[0], p.z - n[1]) > (G.task.id === 'door' ? 0.5 : 2.5)) G.teleport(n[0], n[1], n[2], 0, 1);
      G.tick(0.1);
      if (G.scene === 'door_try' && document.querySelector('#choices [data-hand]')) G.action('hand');
      if (G.scene === 'radio_test' && G.task?.id === 'radio' && G.radio.state !== 'talking') G.action('radio');
      if (G.choice) G.choose(minute % G.choice.length);
    }
    const ran = !!G.sceneFlags.packed;
    G.startScene('guestbook'); G.tick(12);
    G.drain(); // pick up the radio for whatever waits (scene lines, messages), answer, let the scenes end
    return ran ? 1 : 0;
  }, minute);
  // the cellar and the tune behind the gates (v0.13.2): the cable, the prints, the wardrobe, the cigarette, the song; the picture is drawn while the flame burns
  const down = (part) => page.evaluate(([part, minute]) => {
    const G = window.__game, until = (ok, s = 60, inp) => { for (let t = 0; t < s && !ok(); t += 0.1) { G.tick(0.1, inp); if (G.choice) G.choose(minute % 2); } return ok(); }, at = (x, z, yaw, pitch = 0, f = 0) => { G.teleport(x, z, yaw, pitch, f); G.tick(0.1); };
    if (part === 0) { G.toHall('cable'); at(2.4, 33.5, 2.4); G.action('hand'); until(() => G.sceneFlags.prints, 20); at(3, 33.4, -1, -0.3); until(() => G.task?.id === 'prints', 20); at(8, 25.4, 0); G.action('hand'); until(() => G.sceneFlags.asked); at(12.5, 32.6, -1.57); until(() => G.scene === 'smoke', 10); G.tick(0.3); G.action('hand'); return until(() => G.cellar.fire === 1, 30); }
    until(() => G.sceneFlags.smoked, 15); at(23.5, 32.5, -1.4, 0, 1); until(() => G.cellar.song, 10); G.tick(6); at(31.5, 22, 0, 0, 1); G.tick(0.3); G.action('hand'); until(() => G.sceneFlags.gates_tried, 10); const ok = until(() => G.sceneFlags.heard, 90); G.drain(); return !!ok;
  }, [part, minute]);
  const lit = await down(0); await look(); cellarRuns += (await down(1)) && lit ? 1 : 0;
  // everybody is afraid (v0.13.3): the newspaper in your hands, the window, the embers, the cold furnace, the gates; the picture is drawn with the paper and by the fire
  const fear = (part) => page.evaluate(([part, minute]) => {
    const G = window.__game, until = (ok, s = 60, inp) => { for (let t = 0; t < s && !ok(); t += 0.1) { G.tick(0.1, inp); if (G.choice) G.choose(minute % 2); } return ok(); }, at = (x, z, yaw, pitch = 0, f = 1) => { G.teleport(x, z, yaw, pitch, f); G.tick(0.1); }, done = (s) => G.scenesDone.includes(s);
    if (part === 0) { G.toHall('paper', undefined, { entry: 'ABC'[minute % 3] }); at(45, 37, 0); G.tick(3); at(31.6, 22.6, 0, -0.4); until(() => done('paper_seen'), 30); G.tick(0.3); G.action('hand'); G.tick(2); return G.fear.held; }
    if (part === 1) { until(() => G.fear.offer, 20); G.action('hand'); until(() => done('whose_joke'), 200); at(26, 32, Math.PI); until(() => done('boarded_window'), 90); at(31.4, 38.9, Math.PI); until(() => done('door_hand'), 120); at(8, 30, Math.PI, 0, 0); until(() => done('embers'), 90); at(7.5, 33.8, Math.PI, 0, 0); return G.fear.burning && G.fear.sound; }
    until(() => G.fear.offer, 20); G.action('hand'); G.tick(1); at(7.4, 37.4, Math.PI, -0.4, 0); until(() => done('cold_furnace'), 60); at(39, 35.5, -Math.PI / 2); const ok = until(() => done('ballroom_open'), 60) && G.doors.gates.open; G.drain(); return !!ok;
  }, [part, minute]);
  const ball = (part) => page.evaluate((part) => {
    const G = window.__game, done = (id) => G.scenesDone.includes(id), at = (x, z, yaw = 0, pitch = 0) => G.teleport(x, z, yaw, pitch, 1), until = (cond, s = 90) => { for (let i = 0; i < s * 5; i++) { if (cond()) return true; if (G.choice) G.choose(i % 3); G.tick(0.2); } return false; };
    if (part === 0) { G.toHall('ballroom'); at(31.5, 15); until(() => done('ballroom_dolls'), 60); at(31.5, 2); return until(() => G.haunt.balloon, 60); }
    at(31.5, 2, Math.PI, 0.1); until(() => done('balloon'), 60); at(31.5, 17, Math.PI); G.tick(3); at(31.5, 26, Math.PI); const ok = until(() => done('half_end'), 30); G.setFlag('second', false); G.drain(); return ok;
  }, part);
  const read = await fear(0); await look(); const burns = await fear(1); await look(); fearRuns += (await fear(2)) && read && burns ? 1 : 0; await look(); const gone = await ball(0); await look(); ballRuns += (await ball(1)) && gone ? 1 : 0;
  // ballroom in and out
  ballroomVisits += await page.evaluate(() => { const G = window.__game; G.to('Sala balowa', 0); G.tick(3, { moveY: 1 }); const inside = G.zone() === 'Sala balowa'; G.teleport(31.5, 28.5, 0); G.tick(2, { moveY: -1 }); return inside ? 1 : 0; });
  await look();
  // scenes 24–28 (v0.16): the fall, the smear, a tape, the telephone, the one in front of the lens
  await page.evaluate(() => { const G = window.__game; G.save(3); G.toHall('rail'); G.setFlag('at_rail', true); G.setFlag('fall_due', true); G.teleport(15.9, 33.2, 2.4, 0, 4); G.tick(12); G.toHall('smear'); G.tick(5); });
  await look();
  await page.evaluate(() => { const G = window.__game; G.toHall('alone'); G.teleport(37, 34.2, -Math.PI / 2, -0.2, 1); G.tick(5); G.action('hand'); G.tick(12); if (G.choice) G.choose(0); G.tick(15); G.toHall('doll'); G.teleport(10, 32.5, Math.PI / 2 + 0.1, 0, 0); G.tick(3); G.teleport(10, 32.5, -1.5, 0, 0); G.tick(12); G.toHall('knock'); G.teleport(8.4, 25.7, 0, 0, 0); G.tick(1); G.action('hand'); G.tick(14); G.action('hand'); G.tick(3); G.teleport(14, 10.5, -1.5, 0, 0); G.tick(4, { moveY: 1 }); G.toHall('photo'); G.teleport(33.3, 10.5, -1.5, 0, 0); G.tick(1); G.action('hand'); G.tick(5); G.action('hand'); G.tick(3); G.teleport(31, 8.2, 0, 0, 0); G.tick(40); if (G.ended) G.stay(); G.load(3); G.tick(0.5); }); // its own cassette: the street below saves by itself on the one that was loaded last
  await look();
  // the dolls (v0.10): a head, the balloon, the board behind you, one doll to the hall and back
  const did = await page.evaluate((minute) => {
    const G = window.__game, did = {}, hall = () => (G.gatesLook === 'doll') === !(minute % 2);
    G.teleport(31.5, 3.2, 0, 0, 1); G.hauntNow('balloon'); G.hauntNow('head'); G.tick(3); G.hauntNow('head'); G.tick(3); did.balloon = G.haunt.balloon;
    G.teleport(31.5, 12, 0, 0, 1); G.hauntNow('board'); did.board = G.haunt.creaking; G.tick(2); G.teleport(31.5, 12, 3, 0, 1); G.tick(1);
    G.setFlag('gates_look', minute % 2 ? 'shut' : 'doll'); G.teleport(45.3, 38.4, Math.PI, 0, 1); G.tick(5); did.soon = hall(); did.crew = G.crew.some((c) => c.visible && c.f === 1 && c.moving);
    for (let i = 0; i < 60 && !hall(); i++) G.tick(1); // it waits while somebody of the crew walks through the ground floor
    did.hall = hall();
    return did;
  }, minute);
  if (did.balloon && did.board && did.hall) events++;
  if (!(did.balloon && did.board && did.soon)) console.log(`     minute ${minute}: the dolls ${JSON.stringify(did)}`);
  await look();
  // the monitor: all four cameras drawn in the room and sitting, a tape rewound (v0.9)
  await page.evaluate(() => { const G = window.__game; for (const k of ['computer', 'monitor_on']) G.setFlag(k, true); for (const k of ['k1', 'k2', 'k3', 'k4']) G.setFlag(k, 'live'); G.teleport(45.3, 38.4, Math.PI); });
  const cameras = () => page.evaluate(async () => { const G = window.__game; for (let i = 0; i < 6; i++) { G.tick(0.26); await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))); } });
  await cameras(); await look();
  await page.evaluate(() => { const G = window.__game; G.sit(); G.record('gates_open'); G.tick(12); G.wind(-1); G.tick(2); });
  await cameras(); await look();
  shots = await page.evaluate(() => { const G = window.__game; G.wind(0); G.stand(); return G.monitor.shots; });
  // the street of the prologue and back into the same hotel (v0.12)
  await page.evaluate((minute) => { const G = window.__game; G.save(2); G.toStreet([0, 40, 64, 100][minute % 4]); G.tick(8, { moveY: 1 }); }, minute);
  await look();
  await page.evaluate(() => { const G = window.__game; G.load(2); G.tick(1); });
  // pause and resume with real taps, save and load
  await page.evaluate(() => { window.__game.pause(false); window.__game.action('pause'); });
  await page.tap('#pause [data-go="resume"]');
  await page.evaluate(() => { const G = window.__game; G.pause(true); G.save(1); G.tick(5, { moveY: 1 }); G.load(1); G.tick(10); });
  await look();
  // fast-forward schedules a minute of footsteps at once: let the sounds in flight end (real time), keep the lowest count
  const audio = await page.evaluate(async () => {
    let low = window.__audioLinks();
    for (let i = 0, still = 0; i < 50 && still < 6; i++) { // until nothing changes for 3 s (the waltz lasts 15 s), at most 25 s
      await new Promise((r) => setTimeout(r, 500));
      const n = window.__audioLinks();
      still = n === low ? still + 1 : 0;
      low = Math.min(low, n);
    }
    return low;
  });
  const s = await page.evaluate((audio) => ({ ...window.__game.stats(), audio, state: window.__game.state }), audio);
  samples.push(s);
  if (process.env.SOAK_DEBUG && (minute === 2 || minute === MINUTES - 1)) console.log('     kinds:', JSON.stringify(await page.evaluate(() => window.__audioKinds())));
  console.log(`     minute ${minute + 1}/${MINUTES}: geometries ${s.geometries}, textures ${s.textures}, clock jobs ${s.jobs}, audio links ${s.audio}, draw calls ${s.calls} (${s.state})`);
}
// v0.9: 5 more minutes sitting in front of the monitor: an empty camera is drawn every T.monitor.idle seconds (since v0.20.6; the enlarged one ten times a second), enlarging, the tape back and forth
const memory = () => page.evaluate(async () => { const G = window.__game; await new Promise((d) => setTimeout(d, 300)); const s = G.stats(); return { geometries: s.geometries, textures: s.textures, jobs: s.jobs, audio: window.__audioLinks() }; });
await page.evaluate(() => { const G = window.__game; G.pause(true); G.drain(); G.setClock(21, 40); G.teleport(45.3, 38.4, Math.PI); G.tick(1); G.sit(); });
const sat = [];
for (let minute = 0; minute < 5; minute++) {
  await page.evaluate(async (minute) => {
    const G = window.__game;
    G.setClock(21, 40); G.record('gates_open'); G.enlarge(minute % 2 ? 1 : -1);
    for (let i = 0; i < 240; i++) { // 60 s of play, a drawn frame every quarter of a second
      if (i === 80) G.wind(-1); if (i === 100) G.wind(0); if (i === 180) G.wind(1); if (i === 190) G.wind(0);
      G.tick(0.25); if (!G.monitor.sitting) G.sit();
      const n = G.rendered; await new Promise((d) => { const f = () => (G.rendered > n ? d() : requestAnimationFrame(f)); f(); }); // the game draws 30 a second, the browser 60
    }
  }, minute);
  await look();
  sat.push(await memory());
  console.log(`     monitor ${minute + 1}/5: ${JSON.stringify(sat[minute])}`);
}
const satShots = await page.evaluate(() => { const G = window.__game, n = G.monitor.shots; G.drain(); G.stand(); return n; });
await page.evaluate(() => window.__game.pause(false));
await frames(10);

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failures++; };
const warm = samples[Math.min(2, samples.length - 1)], end = samples[samples.length - 1];
const most = (k) => Math.max(...samples.slice(2).map((s) => s[k]));
ok(most('geometries') <= warm.geometries + 2 && end.geometries <= warm.geometries + 2, `geometries do not grow (${warm.geometries} → ${end.geometries}, at most ${most('geometries')})`);
const firstTextures = Math.max(...samples.slice(0, 3).map((s) => s.textures)); // 17–19 from minute to minute: one for each of the crew drawn since they were last dressed
ok(most('textures') <= firstTextures + 1, `textures do not grow (${firstTextures} → ${end.textures})`);
ok(most('jobs') <= warm.jobs + 10, `game-clock jobs do not pile up (${warm.jobs} → ${end.jobs}, at most ${most('jobs')})`);
if (most('audio') > warm.audio + 40 || process.env.SOAK_DEBUG) console.log('     live audio connections:', JSON.stringify(await page.evaluate(() => window.__audioKinds())));
// a slow leak (1 connection a minute) must fail too: the lowest count of the last 5 minutes vs minutes 3-7
const lowest = (a) => Math.min(...a.map((s) => s.audio)), early = lowest(samples.slice(2, 7)), late = lowest(samples.slice(-5));
ok(most('audio') <= warm.audio + 40 && late <= early + 3, `audio connections do not pile up (${warm.audio} → ${end.audio}, at most ${most('audio')}; lowest early ${early}, late ${late})`);
ok(maxCalls < 100, `draw calls below 100 (max ${maxCalls})`);
ok(samples.every((s) => s.state === 'play'), 'the game kept playing all the time');
const played = await page.evaluate(() => window.__played);
ok(played >= MINUTES * 60, `${Math.round(played / 60)} min of game time played (at least ${MINUTES})`);
ok(scenesRun === MINUTES && cellarRuns === MINUTES && fearRuns === MINUTES && ballRuns === MINUTES && ballroomVisits === MINUTES, `every minute: the whole entrance ran (${scenesRun}/${MINUTES}), the cellar with its fright (${cellarRuns}/${MINUTES}), the newspaper to the open gates (${fearRuns}/${MINUTES}), the balloon to the title (${ballRuns}/${MINUTES}) and the ballroom was entered (${ballroomVisits}/${MINUTES})`);
ok(events === MINUTES, `every minute the balloon, the floorboard and the doll of the hall did their part (${events}/${MINUTES})`);
ok(sat.every((s) => s.geometries <= sat[0].geometries && s.textures <= sat[0].textures && s.jobs <= sat[0].jobs + 10 && s.audio <= sat[0].audio + 10) && satShots.every((n, i) => n - shots[i] >= 60), `5 min in front of the monitor: nothing grows (${JSON.stringify(sat[0])} → ${JSON.stringify(sat[4])}), ${satShots.map((n, i) => n - shots[i])} pictures`);
ok(shots.every((n) => n >= MINUTES * 2), `the four cameras were drawn every minute (${shots})`);
ok(!errors.length, `no console errors${errors.length ? ' — ' + [...new Set(errors)].slice(0, 5).join(' | ') : ''}`);
console.log(`     ${MINUTES} min of play in ${Math.round((Date.now() - t0) / 1000)} s real time`);

await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]); // sometimes hangs for a minute on Windows; Playwright stops its browser on exit anyway
server.httpServer.close();
console.log(failures ? `\n${failures} soak check(s) FAILED` : '\nSoak passed');
process.exit(failures ? 1 : 0);
