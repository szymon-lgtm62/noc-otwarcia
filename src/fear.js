import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { buildFear, buildPage, DOOR } from './fearmaker.js';
import { MARKS, Y } from './cellarmaker.js';
import { SPOTS } from './content/scenes.js';

// Now everybody is afraid (docs/AKT-1.md ch. 8–9): the newspaper, the boards in the window, embers in a cold furnace, the gates that open.
// Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   paper_known (you have noticed it), window_boarded, boiler (its door: false = shut, true = open), embers (they can be heard), fire_out, mate_in (whoever went down
//   with you is in the storage), gates. boards_due, gates_due = it shall happen as soon as nobody looks
// Nothing changes while the player or a camera sees it, and nobody is ever shown.
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function* createFear({ offer, camera, level, player, audio, eyes, hall, cellar, crew, monitor, flags, zoneOf }) {
  const C = T.fear, S = audio.fear, o = yield* buildFear(level), page = yield* buildPage(level.cells, level.floorMat.map), BASE = 'Baza';
  const WINDOW = [24.2, 25, 25.8].flatMap((x) => [1.2, 2.4].map((y) => ({ x, y, z: 36.9 }))), HANDLE = { x: 31.4, y: 1.05, z: 40.95 }, DOORWAY = [0.3, 1.8].map((y) => ({ x: DOOR.x, y: Y + y, z: 34.9 })), GATES = [-2.4, 0, 2.4].flatMap((d) => [0.4, 1.6].map((y) => ({ x: SPOTS.G.x + d, y, z: 20.5 })));
  page.visible = false; camera.add(page);
  let tweens = [], jobs = 0, time = 0, glow = 0, holding = null, held = false, known = 0;
  const hidden = { window: 0, boiler: 0, gates: 0 };
  const tween = (seconds, fn, done) => tweens.push({ t: 0, seconds, fn, done });
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); }; // nothing planned before a cassette was loaded happens after it
  // seconds in a row that nobody has seen it; a camera that has it in the picture gets a moment of noise instead of stopping it for good
  function unseen(key, points, dt, cams = true) {
    const you = eyes.byPlayer(points), by = you || !cams ? [] : eyes.byCameras(points);
    by.forEach((id) => monitor.disturb(id, T.dolls.noise));
    return (hidden[key] = you || by.length ? 0 : hidden[key] + dt) >= C.unseen;
  }
  const carry = (k) => { page.position.set(0, mix(-0.62, C.page[0], k), mix(-0.3, C.page[1], k)); page.rotation.set(mix(-0.9, C.page[2], k), 0, 0.012 + (1 - k) * 0.12); };

  const ACTS = {
    // You take it from the floor and hold it in front of you; then even the wind is gone. Only you can put it back
    pick_up() {
      const p = player.state, dx = SPOTS.paper.x - p.x, dz = SPOTS.paper.z - p.z, d = Math.hypot(dx, dz), [ux, uz] = d > 0.6 ? [dx / d, dz / d] : [-Math.sin(p.yaw), -Math.cos(p.yaw)];
      held = true; holding = { yaw: null, pitch: null }; level.paperUp = page.visible = true; document.body.classList.add('reading'); S.paper(); carry(0);
      player.lookAt({ x: p.x + ux * 2, y: p.y + T.eyeHeight - 0.35, z: p.z + uz * 2 }, 0.8); // over the paper you see the gates, or the hall
      tween(1, (k) => carry(ease(k))); plan(1.1, () => audio.silence(C.quiet));
      flags.boards_due = true; // while your nose is in it, and all of them are elsewhere
    },
    put_down() { S.paper(); tween(0.8, (k) => carry(1 - ease(k)), () => { page.visible = held = level.paperUp = false; holding = null; document.body.classList.remove('reading'); }); audio.silence(3); },
    // Whoever wanted out first hangs on one of the boards, three times
    pull() {
      const p = hall.first('boards'), z = p.z, at = { x: p.x, y: 1.5, z: 36.95 };
      p.busy = true; p.yaw = Math.PI;
      [0.2, 1.15, 2.1].forEach((t, i) => plan(t, () => { S.pull(at); hall.dustAt(at, 14); tween(0.75, (k) => { const e = Math.sin(k * Math.PI); p.push = 1; p.z = z - 0.16 * e * (0.8 + i * 0.15); p.gait = 0.35 * e; }, () => { p.gait = 0; if (i === 2) { p.push = 0; p.z = z; p.busy = false; crew.walk(p.role, { x: 26.4, z: 35.9, f: 1 }, undefined, () => { p.face = SPOTS.window; }); } }); })); // …and steps aside: now you can look out
    },
    // to the delivery door in the kitchen and back
    delivery() { const p = hall.first('boards', 1), back = { x: p.x, z: p.z, f: 1 }; crew.walk(p.role, 'delivery', undefined, () => crew.walk(p.role, back, undefined, () => { p.face = SPOTS.window; }, C.run), C.run); },
    hush() { audio.lull(true); },
    // the torch of the one who came along, on the wall
    marks() { const p = crew.people.find((q) => q.role === 'pietro'); p.face = p.aimAt = { ...MARKS }; },
    // You open the door of the boiler room: in the same moment there is no light and no sound
    boiler() { flags.fire_out = true; S.embers(0, 0); flags.boiler = true; audio.silence(C.cold); hall.shake(0.03, 0.012); },
  };

  // ---------- what happens while nobody looks ----------
  function change(dt) {
    const p = player.state, inside = p.f === 0 && p.z > 35 && p.x < 14;
    if (flags.boards_due && !flags.window_boarded && unseen('window', [...WINDOW, ...(flags.entry === 'A' ? [HANDLE] : [])], dt)) { flags.window_boarded = true; delete flags.boards_due; }
    if (flags.boiler === undefined && (flags.k4 === 'snow' || flags.window_boarded)) flags.boiler_due = true;
    if (flags.boiler_due && !inside && unseen('boiler', DOORWAY, dt, false)) { delete flags.boiler_due; flags.boiler = false; level.doors.boiler.set(false, true); } // shut, without a sound
    if (flags.embers && flags.prints && !eyes.byPlayer(cellar.points)) flags.prints = false; // the wet feet have dried
    if (flags.gates_due && p.f === 1 && (zoneOf(p) === BASE || Math.hypot(p.x - SPOTS.base_door.x, p.z - SPOTS.base_door.z) < C.base)) {
      if (unseen('gates', GATES, dt, false)) { delete flags.gates_due; monitor.disturb('k2', T.dolls.noise); monitor.record('gates_open'); flags.gates = true; level.doors.gates.set(true, true); audio.lull(false); }
    } else hidden.gates = 0;
  }
  // you have noticed the newspaper: on the monitor, or by yourself in the hall
  function notice(dt) {
    if (level.gatesLook !== 'paper' || flags.paper_known) return;
    const at = SPOTS.paper, p = player.state;
    known = flags.sees_k2 || (p.f === 1 && Math.hypot(p.x - at.x, p.z - at.z) < C.notice && eyes.byPlayer([at])) ? known + dt : known;
    if (known > C.known) flags.paper_known = true;
  }
  const burning = () => !!flags.embers && flags.boiler === false && !flags.fire_out;
  function fire(dt) {
    const on = burning(), p = player.state, down = p.f === 0, d = down ? Math.hypot(p.x - DOOR.x, p.z - DOOR.z) : Math.hypot(p.x - 21, p.z - 31.5), k = down ? clamp(1.12 - d / 14, 0.25, 1) : p.f === 1 ? clamp(0.16 - d * 0.0045, 0.05, 0.16) : 0;
    S.embers(dt, on ? k : 0, down ? k : 0, down ? { x: DOOR.x, y: Y + 0.8, z: 36.5 } : null);
    glow = on ? Math.min(1, glow + dt / 2.5) : 0; // it grows; it is never just there
    const flick = glow * (0.72 + 0.16 * Math.sin(time * 7.3) + 0.12 * Math.sin(time * 17.1 + Math.sin(time * 3)));
    o.strip.visible = o.pool.visible = on; o.strip.material.opacity = flick; o.pool.material.opacity = 0.6 * flick;
    if (on && down) { lamps.lampAt.value[DOOR_LAMP].set(DOOR.x, Y + 0.3, DOOR.z - 0.5); lamps.lampPower.value[DOOR_LAMP] = C.glow * flick; lamps.lampTint.value.set(1, 0.4, 0.11); }
  }
  const looks = () => { o.blood.visible = !!flags.window_boarded && flags.entry === 'A'; o.cold.visible = o.ash.visible = !!flags.embers; };

  const api = {
    acts: ACTS, points: { window: [...WINDOW, HANDLE], boiler: DOORWAY, gates: GATES, paper: [SPOTS.paper] }, get taken() { return held; }, // points, taken: tests
    act(name) { ACTS[name]?.(); },
    get holding() { return !!holding; },
    get state() { return { held, offer: offer(), holding: !!holding, burning: burning(), sound: S.burning, known, hidden: { ...hidden }, blood: o.blood.visible, boarded: level.boarded, cold: o.cold.visible }; }, // tests
    // with the paper in your hands: no walking; the view goes a little to the sides
    limit(inp) { const h = holding, p = player.state; if (h.yaw === null || player.looking) { h.yaw = p.yaw; h.pitch = p.pitch; } const y = wrap(p.yaw - h.yaw); return { ...inp, moveX: 0, moveY: 0, lookX: clamp(inp.lookX, y - C.turn[0], y + C.turn[0]), lookY: clamp(inp.lookY, p.pitch - h.pitch - C.turn[1], p.pitch - h.pitch + C.turn[1]) }; },
    load() { jobs++; tweens = []; holding = null; held = level.paperUp = page.visible = false; document.body.classList.remove('reading'); known = 0; for (const k in hidden) hidden[k] = 0; S.embers(0, 0); if (flags.embers && !flags.gates) audio.lull(true); looks(); },
    update(dt) {
      time += dt;
      if (tweens.length) for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      const mate = crew.people.find((q) => q.role === 'pietro'); if (flags.embers && !flags.mate_in && mate.visible && mate.f === 0 && mate.x < 13.4) flags.mate_in = true;
      change(dt); notice(dt); fire(dt); looks();
    },
  };
  return api;
}
