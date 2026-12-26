import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { buildKids, SIGNS, STEPS, LIFT } from './kidsmaker.js';
import { FLOORS } from './legend.js';
import { cast } from './cast.js';
import { body } from './eyes.js';

// The rooms of the children, the crying, apartment 203 and the lift (docs/AKT-2.md, scenes 17–23).
// Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   second (the second half is on: the grate, the burnt signs), signs_due → signs_corridor, signs_behind, signs_landing (they are there), signs_known (you have seen them),
//   crying (she can be heard), cry: 'help' | 'leave', girl_gone, room_dolls (they stand behind you), cry_done (you are out of the corridor),
//   lift: 'up' (open on floor 2) | 'ride' | 'down' (standing on the ground floor, shut) | 'open', lift_taken, lost (who), gone_piwnica, prints_up_due → prints_up → prints_up_seen
// Nothing appears while the player or a camera sees it; nobody is ever shown moving.
const ease = (k) => k * k * (3 - 2 * k), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const F1 = FLOORS[2].y, F2 = FLOORS[3].y;

export function* createKids({ level, player, audio, eyes, hall, crew, dolls, monitor, flags }) {
  const C = T.kids, S = audio.kids, o = yield* buildKids(level), who = (role) => crew.people.find((p) => p.role === role);
  const places = Object.fromEntries(Object.entries(SIGNS).map(([id, list]) => [id, list.map(([x, y, z, n, , , many]) => ({ x: x + n[0] * 0.15, y: F1 + y + n[1] * 0.15, z: z + n[2] * 0.15, many }))]));
  const steps = STEPS.map(([x, z, , , y]) => ({ x, y: y + 0.05, z })), [girl, ...ring] = dolls.up, GIRL = { x: girl.x, y: F1 + 1, z: girl.z };
  let tweens = [], jobs = 0, dark = 0, looked = 0, said = 0, known = 0, seen = 0, still = 0, slide = [0, 0], trail = null, hush = false, ride = null, within = false;
  const hidden = {};
  const tween = (seconds, fn, done) => tweens.push({ t: 0, seconds, fn, done });
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); };
  // seconds in a row that nobody has seen it; a camera that has it in the picture gets a moment of noise instead of stopping it for good
  function unseen(key, points, dt) {
    const you = eyes.byPlayer(points), by = you ? [] : eyes.byCameras(points);
    by.forEach((id) => monitor.disturb(id, T.dolls.noise));
    return (hidden[key] = you || by.length ? 0 : (hidden[key] || 0) + dt) >= C.unseen;
  }
  const inCorridor = (p) => p.f === 2 && p.x < 14 && p.z > 31.9 && p.z < 34, onFloor = (p) => p.f === 2 && p.x < 14.4;
  const out = (on) => { player.light.intensity = on ? 0 : T.flashlight.intensity; crew.dark = on; };
  const stand = (role, x, z, face, f = 2) => crew.walk(role, { x, z, f }, undefined, () => { const p = who(role); p.face = face; p.aimAt = face; }, 1.3);

  const ACTS = {
    // one looks in from the doorway and stays there; the other one comes in with you
    room() { const seer = flags.seer; for (const role of ['pietro', 'piwnica']) if (cast(flags)[role] === seer) stand(role, 5.9, 32.7, { x: 4.5, y: F1 + 1.2, z: 30 }); else crew.follow(role); },
    // …and then their torch goes down the corridor. There is nobody
    child() { for (const p of crew.people) if (p.fig.id === flags.seer) { p.path = []; p.goal = null; p.follow = false; p.face = p.aimAt = { x: 13, y: F1 + 1, z: 33 }; } said = 0.01; looked = 0; },
    // the grate: somebody hangs on it, three times
    grate() {
      const p = who('pietro'), at = { x: 1.1, y: F1 + 1.8, z: 32.7 }, go = { x: 1.75, z: 32.6 };
      crew.follow('piwnica');
      crew.walk('pietro', { ...go, f: 2 }, undefined, () => { p.busy = true; p.yaw = Math.PI / 2; [0.5, 1.5, 2.5].forEach((t, i) => plan(t, () => { audio.fear.pull(at); audio.ballhall.metal(at, 0.25); hall.dustAt(at, 6); tween(0.75, (k) => { const e = Math.sin(k * Math.PI); p.push = 1; p.x = go.x + 0.14 * e; p.gait = 0.3 * e; }, () => { p.gait = 0; if (i === 2) { p.push = 0; p.x = go.x; p.busy = false; crew.follow('pietro'); } }); })); }, 1.4);
    },
    // a hand on the wall
    touch() { const s = places.corridor[1], p = who('pietro'); crew.walk('pietro', { x: s.x - 0.35, z: 33.3, f: 2 }, undefined, () => { p.face = p.aimAt = s; }, 1.4); },
    back() { crew.follow('pietro'); crew.follow('piwnica'); },
    // they wait in the corridor, one on each side of the door
    wait_out() { const at = { x: 11.5, y: F1 + 1, z: 30.4 }; stand('pietro', 9.7, 33.2, at); stand('piwnica', 12.9, 33.2, at); },
    cry_hush() { hush = true; audio.silence(9); },
    laugh() { S.laugh(GIRL, 1.7 + C.dark * 0.85); },
    // all torches are out. When the light comes back, the corner is empty and they stand behind you
    lights_out() { S.click(); dark = C.dark; out(true); },
    // whoever goes by lift steps in, turns round, and the doors shut
    board() {
      const p = who('piwnica'); flags.lost = cast(flags).piwnica; p.busy = true;
      crew.walk('piwnica', { x: 40.35, z: LIFT.z, f: 3 }, undefined, () => {
        const x = p.x, z = p.z; p.yaw = -Math.PI / 2;
        tween(1.5, (k) => { p.x = x + (42.25 - x) * k; p.z = z + (LIFT.z - z) * k; p.gait = k < 0.95 ? 0.7 : 0; });
        plan(1.5, () => tween(0.8, (k) => { p.yaw = -Math.PI / 2 + Math.PI * ease(k); p.gait = 0; }));
        plan(2.9, () => { flags.lift = 'ride'; S.doors({ x: LIFT.x, y: F2 + 1.2, z: LIFT.z }, C.lift[0]); });
        plan(2.9 + C.lift[0], () => { crew.hide('piwnica'); p.busy = false; flags.aboard = true; });
      }, 1.3);
    },
    ride() { crew.hide('piwnica'); ride?.(); ride = S.ride({ x: LIFT.x + 1.5, y: F2 - 1, z: LIFT.z }); },
    // in the middle of an ordinary sentence
    cut() { ride?.(); ride = null; flags.gone_piwnica = true; flags.lift = 'down'; audio.radioCrackle(0.25); S.stop({ x: LIFT.x + 1.5, y: F1, z: LIFT.z }); plan(0.35, () => audio.radioCrackle(1.6)); audio.silence(16); },
    lift_open() { flags.lift = 'open'; S.doors({ x: LIFT.x, y: 1.2, z: LIFT.z }, C.lift[0]); },
    take() { flags.lift_taken = true; S.click(); flags.blame = flags.believed_2 === false ? (flags.seer === flags.lost ? 'lost' : 'mate') : null; },
  };

  // ---------- what happens while nobody looks ----------
  function change(dt) {
    const p = player.state, many = !!flags.fake_signs, here = (id) => places[id].filter((q) => many || !q.many);
    for (const [id, due] of [['corridor', flags.signs_due], ['behind', flags.signs_known && p.x > 5.5], ['landing', flags.crying && onFloor(p)]]) if (due && !flags['signs_' + id] && unseen('signs_' + id, here(id), dt)) flags['signs_' + id] = true;
    if (flags.signs_corridor && flags.signs_known === undefined) { // false: ran off before (signs_missed)
      const s = here('corridor').filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < C.far && p.f === 2); if ((known = s.some((q) => eyes.byPlayer([q])) ? known + dt : known) > C.known) flags.signs_known = true; }
    if (flags.signs_known && !flags.crying && inCorridor(p) && p.x > 8.5) flags.crying = true; // you walk off while they still talk: you hear her when you pass her door
    // the girl: there as soon as she cries; gone in the dark, or when you have left her behind
    if (flags.cry === 'leave' && flags.cry_done && !flags.girl_gone && !eyes.byPlayer(body(girl))) flags.girl_gone = true;
    if (flags.cry_done && flags.room_dolls && p.f !== 2 && !ring.some((d) => eyes.byPlayer(body(d)))) flags.room_dolls = false; // back to the ballroom
    if (flags.prints_up_due && unseen('prints_up', steps, dt)) { delete flags.prints_up_due; flags.prints_up = true; }
    if (flags.prints_up && !flags.prints_up_seen && (seen = steps.some((q) => Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < 7 && eyes.byPlayer([q])) ? seen + dt : seen) > C.known) flags.prints_up_seen = true;
    if (flags.second && flags.checked_hall !== undefined && p.f === 3 && level.gatesLook === 'doll') flags.gates_look = 'shut'; // the one in the hall goes when you are upstairs
    if (level.gatesLook === 'doll' && !flags.hall_doll) flags.hall_doll = true;
    if (flags.hall_doll && !flags.hall_known && (flags.seen_hall_doll || (p.f === 1 && dolls.spots('doll').slice(1).some((d) => Math.hypot(d.x - p.x, d.z - p.z) < 12 && eyes.byPlayer(body(d)))))) flags.hall_known = true; // on the tape, or with your own eyes
    if (said && !flags.looked_down) { // the empty corridor
      said += dt; if (inCorridor(p) && Math.abs(wrap(p.yaw + Math.PI / 2)) < 0.7) looked += dt;
      if (looked > C.looked[0] || said > C.looked[1]) { flags.looked_down = true; said = 0; }
    }
    if (flags.crying && !flags.cry && !flags.cry_passed) { if (p.f === 2 && p.x < 13) within = true; if (p.f !== 2 || (within && p.x > 13.4 && p.z > 31.9)) flags.cry_passed = true; } // you have walked past her door
    if (flags.cry && !flags.cry_done && !dark && !onFloor(p) && !(p.f === 2 && p.x < 21.2 && p.z > 31)) flags.cry_done = true; // out of the corridor and off the landing
  }
  // ---------- she cries ----------
  function crying(dt) {
    const p = player.state; trail = null;
    if (hush && !flags.crying) hush = false;
    if (flags.crying && !flags.cry && !hush) { const d = p.f === 2 ? Math.hypot(p.x - girl.x, p.z - girl.z) : 20, inside = p.z < 31.2 && p.x > 7 && p.f === 2; return S.cry(dt, d < 18 ? (inside ? 1 : 0.75) : 0, inside ? GIRL : { x: 11.5, y: F1 + 1.1, z: 30.6 }, inside ? 1 : clamp(0.75 - d * 0.03, 0.25, 0.7)); }
    if (flags.cry === 'leave' && !flags.cry_done) { // a few metres behind you, as long as you do not turn round
      const round = Math.abs(wrap(p.yaw - Math.PI / 2)) < C.trail[1]; // you go east; behind you, to the west, is the corridor
      still = round ? C.quiet : Math.max(0, still - dt);
      trail = { x: Math.max(1.5, p.x - C.trail[0]), y: F1 + 0.9, z: 33 };
      return S.cry(dt, still > 0 ? 0 : 0.85, trail, 0.8);
    }
    S.cry(dt, 0);
  }
  // ---------- the lift ----------
  function lift(dt) {
    const want = [flags.lift === 'open' ? 1 : 0, flags.lift === 'up' ? 1 : 0], p = player.state;
    slide = slide.map((v, i) => v + clamp(want[i] - v, -dt / C.lift[0], dt / C.lift[0]));
    show();
    const k = slide.findIndex((v) => v > 0.02), near = k >= 0 && p.f === (k ? 3 : 1) && p.x < 50;
    if (near) { lamps.lampAt.value[DOOR_LAMP].set(LIFT.x + 0.35, LIFT.y[k] + 2.1, LIFT.z); lamps.lampPower.value[DOOR_LAMP] = C.light * slide[k]; lamps.lampTint.value.set(1, 0.72, 0.38); }
  }
  function show() {
    slide.forEach((v, i) => o.lift.doors[i].forEach((m, s) => { m.position.z = (s ? 1 : -1) * C.lift[1] * ease(v); m.visible = v < 0.99; }));
    const k = slide.findIndex((v) => v > 0.02), cabin = o.lift.cabin; cabin.visible = k >= 0;
    if (k >= 0) { cabin.position.y = LIFT.y[k]; const g = level.groups[k ? 3 : 1]; if (cabin.parent !== g) g.add(cabin); }
    for (const id in o.lift.left) o.lift.left[id].visible = flags.lift === 'open' && !flags.lift_taken && id === flags.lost;
    o.lift.radio.visible = flags.lift === 'open';
  }
  // those behind you are in the way like anything else, but never on the very spot where you are
  const spots = ring.map((d) => ({ f: 2, x: Math.floor(d.x), z: Math.floor(d.z) })).filter((t) => !level.isSolid(t.f, t.x, t.z)).map((t) => ({ ...t, on: false }));
  function solid() {
    const p = player.state;
    for (const t of spots) { const want = !!flags.room_dolls && (t.on || p.f !== 2 || Math.hypot(Math.max(t.x - p.x, 0, p.x - t.x - 1), Math.max(t.z - p.z, 0, p.z - t.z - 1)) > T.playerRadius + 0.05); if (want !== t.on) level.setOpen([t], !(t.on = want)); }
  }
  function looks() {
    solid();
    o.grate.visible = o.black.visible = !!flags.second;
    for (const id in o.rows) { o.rows[id].few.visible = !!flags['signs_' + id]; o.rows[id].many.visible = !!flags['signs_' + id] && !!flags.fake_signs; }
    dolls.upstairs('girl', !!flags.crying && !flags.girl_gone);
    dolls.upstairs('ring', !!flags.room_dolls);
    o.up.visible = !!flags.prints_up;
  }
  // everyone behind you turned to where you stand (a neck has its limits)
  const towards = (d) => { const p = player.state, dx = p.x - d.x, dz = p.z - d.z; return [clamp(wrap(Math.atan2(-dx, -dz) - d.yaw), -1.15, 1.15), Math.atan2(p.y + T.eyeHeight - d.y - 1.1, Math.hypot(dx, dz)), d.look[2]]; };

  const api = {
    acts: ACTS, act(name) { ACTS[name]?.(); }, places, steps,
    get state() { return { dark, trail: trail && { ...trail }, sobs: S.sobs, dolls: dolls.above, slide: [...slide], cabin: o.lift.cabin.visible, left: Object.keys(o.lift.left).filter((id) => o.lift.left[id].visible), signs: Object.keys(o.rows).filter((id) => o.rows[id].few.visible), many: Object.keys(o.rows).filter((id) => o.rows[id].many.visible), grate: o.grate.visible, up: o.up.visible, light: player.light.intensity }; }, // tests
    load() { jobs++; tweens = []; if (dark) out(false); dark = looked = known = seen = still = 0; hush = false; said = 0; for (const k in hidden) delete hidden[k]; ride?.(); ride = null; within = false; slide = [+(flags.lift === 'open'), +(flags.lift === 'up')]; looks(); show(); },
    update(dt) {
      if (tweens.length) for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      if (dark > 0) {
        if (dark > 1.4 && dark - dt <= 1.4) { flags.girl_gone = true; flags.room_dolls = true; dolls.upstairs('girl', false); dolls.upstairs('ring', true, ring.map(towards)); }
        if ((dark -= dt) <= 0) { dark = 0; out(false); S.click(); }
      }
      change(dt); crying(dt); lift(dt); looks();
    },
  };
  return api;
}
