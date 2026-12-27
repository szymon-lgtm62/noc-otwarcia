import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { buildFear, buildPage, DOOR } from './fearmaker.js';
import { MARKS, Y } from './cellarmaker.js';
import { SPOTS } from './content/scenes.js';

// Now everybody is afraid (docs/AKT-1.md ch. 8–9): the newspaper, the boards in the window, embers in a cold furnace, the gates that open.
// Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   paper_known (you have noticed it), window_boarded, curtains ('shut' … 'open' for good), boiler (its door: false = shut, true = open), embers (they can be heard), fire_out, mate_in (whoever went down
//   with you is in the storage), gates. boards_due, gates_due = it shall happen as soon as nobody looks
// Nothing changes while the player or a camera sees it, and nobody is ever shown.
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function* createFear({ offer, camera, level, player, audio, eyes, hall, cellar, crew, monitor, flags, zoneOf }) {
  const C = T.fear, S = audio.fear, o = yield* buildFear(level), page = yield* buildPage(level.cells, level.floorMat.map), BASE = 'Baza';
  const WINDOW = [23.7, 24.4, 25.6, 26.3].flatMap((x) => [1.2, 2.4].map((y) => ({ x, y, z: 36.9 }))), HANDLE = { x: 31.4, y: 1.05, z: 40.95 }, DOORWAY = [0.3, 1.8].map((y) => ({ x: DOOR.x, y: Y + y, z: 34.9 })), GATES = [-2.4, 0, 2.4].flatMap((d) => [0.4, 1.6].map((y) => ({ x: SPOTS.G.x + d, y, z: 20.5 })));
  page.visible = false; camera.add(page);
  let tweens = [], jobs = 0, time = 0, glow = 0, holding = null, held = false, known = 0, closing = 0, waited = 0;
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
    // Whoever wanted out first takes the curtains and tears them aside, one after the other; the rings shriek on the rod
    unveil() {
      if (flags.curtains !== 'shut') { flags.unveiled = true; return; } // an older cassette, or one from the middle of it
      const p = hall.first('boards'), W = level.pane, at = { x: 25, y: 2.4, z: 36.85 }, x0 = p.x, z0 = p.z, y0 = p.yaw, V3 = (x, y) => new THREE.Vector3(x, y, 36.79), step = (x) => { p.gait = Math.min(0.6, Math.abs(x - p.x) * 30); p.walked += Math.abs(x - p.x); p.x = x; };
      p.busy = true; p.path = []; p.goal = null; const grab = { L: [V3(25, 1.5), 0], R: [V3(25, 1.35), 0] }; p.hands = grab;
      const hold = (i, k) => { const e = W.edges[i] + (i ? 0.05 : -0.05); grab.L[0].x = grab.R[0].x = e; grab.L[1] = grab.R[1] = k; };
      const tear = (i, t, x) => {
        plan(t, () => { const a = p.x; S.cloth(at); tween(0.5, (k) => { hold(i, ease(k)); step(mix(a, x, ease(k))); }); });
        plan(t + 0.85, () => { const a = p.x, to = x + (i ? 0.55 : -0.5); S.rings(at, 0.62); flags.curtains = 'open'; tween(0.62, (k) => { const e = k < 0.45 ? ease(k / 0.45) * 0.5 : 0.5 + 0.5 * ease((k - 0.45) / 0.55); W.drapes(i, e, (i ? 1 : -1) * 0.07 * Math.sin(k * Math.PI)); hold(i, 1); p.bow = 0.16 * Math.sin(k * Math.PI); step(mix(a, to, e)); }, () => { let s = 0; tween(1.6, (k) => { s = 0.035 * Math.exp(-k * 3.5) * Math.sin(k * 19) * (i ? -1 : 1); W.drapes(i, 1, k < 1 ? s : 0); }); tween(0.25, (k) => hold(i, 1 - k)); }); });
      };
      tween(0.45, (k) => { p.x = mix(x0, 24.9, ease(k)); p.z = mix(z0, 36.32, ease(k)); p.gait = 0.6 * (1 - k); p.walked += 0.02; p.yaw = y0 + wrap(Math.PI - y0) * ease(k); });
      tear(0, 0.45, 24.85); tear(1, 2.0, 25.15); plan(3.75, () => { flags.unveiled = true; p.hands = null; p.gait = p.bow = 0; });
    },
    // Behind them there are boards. Nobody says a word: one staggers back, one takes hold of their head, one covers their mouth, the torches tremble, one hears them breathe
    shock() {
      const [p, q, r] = [0, 1, 2].map((i) => hall.first('boards', i)), z0 = p.z, hand = new THREE.Vector3(), mouth = new THREE.Vector3(), N = C.shock; crew.scare = 1; hall.shake(-0.05, 0.012); p.busy = true; p.hands = null;
      for (const c of [p, q, r]) S.gasps(() => c.fig.mouthAt(), N, plan);
      tween(0.75, (k) => { const e = 1 - (1 - k) ** 2, z = mix(z0, 35.05, e); p.gait = 0.7 * (1 - k); p.walked -= Math.abs(z - p.z); p.z = z; p.bow = -0.1 * Math.sin(k * Math.PI); }, () => { p.gait = 0; });
      tween(N, (k) => { const s = N * k, a = Math.min(1, s / 0.45) * Math.min(1, (N - s) / 0.6); for (const c of [p, q, r]) c.shake = 0.035 * Math.min(1, s * 4) * (1 - 0.6 * k); hand.set(q.x - Math.cos(q.yaw) * 0.1 - Math.sin(q.yaw) * 0.08, q.y + q.fig.height * 0.955 - 0.02 * k, q.z + Math.sin(q.yaw) * 0.1 - Math.cos(q.yaw) * 0.08); q.hands = { L: [hand, a] }; q.bow = 0.1 * a; const m = Math.min(1, Math.max(0, s - 0.6) / 0.5) * Math.min(1, (N - s) / 0.6); r.hands = { L: [r.fig.mouthAt(mouth), m] }; r.bow = 0.12 * m; }, () => { r.hands = null; r.bow = 0; q.hands = null; q.bow = 0; p.busy = false; for (const c of [p, q, r]) c.shake = 0; });
    },
    // Whoever wanted out first hangs on one of the boards with both hands, again and again; somebody joins in
    pull() {
      const p = hall.first('boards'), q = flags.entry !== 'C' && hall.first('boards', 1), at = { x: 25, y: 1.5, z: 36.95 }, on = (c, x, y) => { const x0 = c.x, z0 = c.z, y0 = c.yaw, b = { L: [new THREE.Vector3(x - 0.2, y, 36.86), 0], R: [new THREE.Vector3(x + 0.22, y + 0.02, 36.86), 0] }; c.busy = true; c.path = []; c.goal = null; c.hands = b; tween(0.5, (k) => { const e = ease(k); c.x = mix(x0, x, e); c.z = mix(z0, 36.36, e); c.gait = 0.8 * (1 - k); c.walked += 0.04; c.yaw = y0 + wrap(Math.PI - y0) * e; b.L[1] = b.R[1] = ease(clamp(k * 2 - 1, 0, 1)); }); };
      const TUGS = [0.55, 1.1, 1.5, 2.15, 2.5, 2.85, 3.5]; on(p, 24.75, 1.44); if (q) plan(1, () => on(q, 25.6, 1.78)); // no rhythm: nobody counts to three any more
      TUGS.forEach((t, i) => plan(t, () => { const k0 = 0.7 + 0.3 * ((i * 3) % 4) / 3, both = q && t > 1.6 ? [p, q] : [p]; S.pull(at, k0, i % 2); hall.dustAt(at, 6); tween(0.3, (k) => { const e = Math.sin(k * Math.PI); level.pane.pull(0.012 * e * k0); for (const c of both) { c.z = 36.36 - 0.2 * e * k0; c.bow = -0.22 * e * k0; c.low = 0.1 * e; c.gait = 0.25 * e; } }, () => level.pane.pull(0)); }));
      plan(TUGS[TUGS.length - 1] + 0.45, () => { // their hands slip off; they step aside: now you can look out
        [p, q].forEach((c, i) => { if (!c) return; tween(0.3, (k) => { for (const h of ['L', 'R']) if (c.hands?.[h]) c.hands[h][1] = 1 - k; }, () => { c.hands = null; c.bow = c.low = c.gait = 0; c.busy = false; crew.walk(c.role, i ? { x: 27.1, z: 34.9, f: 1 } : { x: 23.3, z: 35.7, f: 1 }, undefined, () => { c.face = SPOTS.window; }); }); });
      });
    },
    // Entry A: the one who has noticed it goes to the front door and holds the light on the handle
    to_blood() {
      const p = ['zbyszek', 'tomek', 'magda'].map((id) => crew.people.find((q) => q.fig.id === id)).find((q) => q?.visible); flags.blood_due = true; closing = 0; waited = 0;
      if (p) crew.walk(p.role, { x: 32.55, z: 39.75, f: 1 }, undefined, () => { p.face = HANDLE; p.aimAt = { x: 31.24, y: 1.25, z: 40.95 }; }, C.blood.walk);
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
    if (flags.boards_due && !flags.window_boarded && unseen('window', [...WINDOW, ...(flags.entry === 'A' ? [HANDLE] : [])], dt)) { flags.window_boarded = true; flags.curtains = 'shut'; delete flags.boards_due; }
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
  // The blood on the handle: from close by the view leans towards it by itself, and back. Whoever does not come is told all the same (C.blood.wait)
  function stain(dt) {
    if (!flags.blood_due || flags.blood_seen || closing) return;
    const p = player.state, K = C.blood, dx = HANDLE.x - p.x, dz = HANDLE.z - p.z, d = Math.hypot(dx, dz);
    if (p.f !== 1 || d > K.near) { if ((waited += dt) > K.wait) flags.blood_seen = true; return; }
    const J = player.jolt, near = Math.max(0, 1 - K.close / d), low = Math.max(0, p.y + T.eyeHeight - HANDLE.y - 0.3), lean = (e) => { J.x = dx * near * e; J.z = dz * near * e; J.y = -low * e; };
    closing = 1; holding = { yaw: null, pitch: null }; player.lookAt({ x: p.x + (HANDLE.x - 0.08 - p.x) * (1 - near) , y: p.y + T.eyeHeight + (HANDLE.y + 0.2 - p.y - T.eyeHeight + low), z: p.z + dz * (1 - near) }, K.turn);
    tween(K.turn, (k) => lean(ease(k)), () => { flags.blood_seen = true; plan(K.stay, () => tween(K.turn, (k) => lean(1 - ease(k)), () => { holding = null; })); });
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
  const looks = () => { if (!tweens.length) for (const i of [0, 1]) level.pane.drapes(i, flags.curtains === 'shut' ? 0 : 1); o.blood.visible = !!flags.window_boarded && flags.entry === 'A'; o.cold.visible = o.ash.visible = !!flags.embers; };

  const api = {
    acts: ACTS, points: { window: [...WINDOW, HANDLE], boiler: DOORWAY, gates: GATES, paper: [SPOTS.paper] }, get taken() { return held; }, // points, taken: tests
    act(name) { ACTS[name]?.(); },
    get holding() { return !!holding; },
    get state() { return { held, offer: offer(), holding: !!holding, burning: burning(), sound: S.burning, known, hidden: { ...hidden }, blood: o.blood.visible, boarded: level.boarded, drawn: level.pane.drawn, cold: o.cold.visible }; }, // tests
    // with the paper in your hands: no walking; the view goes a little to the sides
    limit(inp) { const h = holding, p = player.state; if (h.yaw === null || player.looking) { h.yaw = p.yaw; h.pitch = p.pitch; } const y = wrap(p.yaw - h.yaw); return { ...inp, moveX: 0, moveY: 0, lookX: clamp(inp.lookX, y - C.turn[0], y + C.turn[0]), lookY: clamp(inp.lookY, p.pitch - h.pitch - C.turn[1], p.pitch - h.pitch + C.turn[1]) }; },
    load() { jobs++; tweens = []; closing = waited = 0; if (flags.out === undefined) { delete flags.blood_due; delete flags.blood_seen; } /* the scene at the window begins again, and so does the way to the door */ level.pane.pull(0); for (const c of crew.people) c.shake = 0; holding = null; held = level.paperUp = page.visible = false; document.body.classList.remove('reading'); known = 0; for (const k in hidden) hidden[k] = 0; S.embers(0, 0); if (flags.embers && !flags.gates) audio.lull(true); looks(); },
    update(dt) {
      time += dt;
      if (tweens.length) for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      const mate = crew.people.find((q) => q.role === 'pietro'); if (flags.embers && !flags.mate_in && mate.visible && mate.f === 0 && mate.x < 13.4) flags.mate_in = true;
      change(dt); notice(dt); stain(dt); fire(dt); looks();
    },
  };
  return api;
}
