import * as THREE from 'three';
import { T } from './tuning.js';
import { SPOTS } from './content/scenes.js';
import { later } from './clock.js';
import { box, cyl, ball, merge, skin } from './props.js';
import { makeSign, STROKE_ENDS } from './signs.js';
import { lamps, DOOR_LAMP } from './light.js';
import { GROUND } from './legend.js';
import { createBag, bagShape, bagOwner } from './bag.js';

// The entrance hall at the beginning of Act I (docs/AKT-1.md ch. 1–4): the door that slams, the shoulder against it, the bag on the counter, the tape
// recorder, the sign on the wall, and where the three of the crew stand meanwhile. Scenes (content/scenes.js) drive it like the office and the street:
//   stage({ crew: 'hall', eyes: 'gates' })   how things have to be from here on; also what a loaded cassette starts from
//   act('slam')                              something happens (ACTS below)
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ORDER = ['ewa', 'magda', 'tomek', 'zbyszek'];
// Where they stand: 0 = whoever the moment is about (LEAD), 1 and 2 = the others; [x, z, what the body faces ('you' or a spot)], metres on the map
const PLACES = {
  slam: [[30.4, 38.6, 'door'], [32.6, 38.3, 'door'], [29.8, 35.8, 'door']],      // two of them past you, to the door that has just slammed
  in: [[30.5, 34.5, 'G'], [32.5, 35.5, 'G'], [31.5, 33.5, 'G']],                 // just inside, ahead of you
  hall: [[29.5, 31.5, 'you'], [34.5, 31.5, 'you'], [33.5, 28.5, 'you']],         // at the sides of the carpet: the gates stay in view
  door: [[30.5, 39.5, 'door'], [30.5, 35.5, 'door'], [33.5, 35.5, 'door']],
  window: [[26.4, 35.7, 'window'], [28.6, 33.4, 'window'], [23.6, 34.6, 'window']],
  desk: [[39.45, 35.4, 'you'], [36.9, 33.5, 'bag'], [35.4, 32.8, 'bag']],         // the first one behind the counter, the bag between you; the others: beside(), so that nobody hides anybody
  wall: [[23.5, 35.4, 'sign'], [25.6, 36.4, 'sign'], [25.4, 33, 'sign']],
  split: [[30.6, 31.2, 'you'], [28.9, 32.2, 'you'], [32.2, 30.6, 'you']],        // a little to the left: three buttons stand on the right
  paper: [[29.8, 21.8, 'paper'], [33.6, 21.6, 'paper'], [29.4, 24, 'paper']],  // round the newspaper in front of the gates (ch. 8); your place is south of it
  boards: [[24.4, 36.2, 'window'], [26.9, 35.4, 'window'], [23.1, 34.9, 'window']], // the window again
};
const PUT = [39.3, 36.25], BACK = [[38.5, 28.5], [24.5, 28.5], [31.5, 23.5], [26.5, 35.5]]; // behind the counter, at the place of the bag; where somebody goes to try out the walkie-talkies
const RAM = -Math.PI + 0.95; // turned so that the right shoulder goes first
const LEAD = { slam: [['zbyszek', 'magda'], ['ewa', 'tomek']], door: [['tomek', 'zbyszek']], window: [['magda', 'tomek']], desk: [['zbyszek', 'magda'], ['ewa', 'tomek']], wall: [['zbyszek', 'magda']], boards: [['tomek', 'ewa'], ['zbyszek', 'magda']] }, FASTER = { wall: 0.5, paper: 0.95, boards: 0.35 }; // whoever speaks there; and how much more they hurry (m/s)
const DUST = 160;

export function* createHall({ scene, level, player, audio, crew, flags }) {
  const H = T.hall, door = level.doors.front, F = level.cells, start = { form: null, eyes: null };
  let hit1 = null, gap = 0; // the next blow against the door; how far it stands open after the last one
  let up = null; // who holds the playing recorder up, for everybody to hear
  let stepping = false, s = { ...start }, tweens = [], jobs = 0, holding = false, kick = null, stopSong = null, time = 0;
  const tween = (seconds, fn, done) => { tweens.push({ t: 0, seconds, fn, done }); };
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); }; // nothing planned before a cassette was loaded happens after it
  const at = (id) => SPOTS[id];

  // ---------- things: the bag (carried in, then on the counter, afterwards in the base), the tape recorder, the can of paint (from a pocket and back into it) ----------
  const things = () => ({
    bag: bagShape(F.cloth, F.metal),
    tape: merge([box(0.13, 0.05, 0.235, F.metal, { y: 0.025 }, '#d2cfc6'), box(0.085, 0.008, 0.11, F.leather, { x: -0.012, y: 0.053, z: 0.045 }, '#1a1a1c'), ...[0.022, 0.07].map((z) => cyl(0.014, 0.014, 0.006, 8, F.metal, { x: -0.012, y: 0.059, z }, '#c8c4ba')), // a flat one with a window for the cassette
      cyl(0.036, 0.036, 0.006, 12, F.leather, { x: 0, y: 0.053, z: -0.062 }, '#17171a'), ...[0, 1, 2, 3].map((i) => box(0.02, 0.014, 0.022, F.metal, { x: -0.056, y: 0.056, z: 0.09 - i * 0.026 }, i ? '#b8b4aa' : '#b3201c')), cyl(0.005, 0.005, 0.004, 6, F.leather, { x: 0.05, y: 0.051, z: 0.095 }, '#3a0d0b')]), // the last one: its little lamp, dark when nothing plays
    can: merge([cyl(0.031, 0.031, 0.15, 10, F.metal, { y: 0.075 }, '#b01a18'), cyl(0.03, 0.031, 0.016, 10, F.metal, { y: 0.158 }, '#c9c6bd'), cyl(0.024, 0.026, 0.034, 8, F.metal, { y: 0.182 }, '#b01a18'), cyl(0.0315, 0.0315, 0.05, 10, F.metal, { y: 0.075 }, '#d8d4c8')]),
  });
  const B = at('bag'), TOP = B.y, lit = (g, p) => { g.translate(p.x, p.y, p.z); level.bake.geometry(g).translate(-p.x, -p.y, -p.z); const m = new THREE.Mesh(g, level.floorMat); m.position.set(p.x, p.y, p.z); m.visible = false; level.groups[GROUND].add(m); return m; };
  const on = { tape: { x: B.x - 0.02, y: TOP, z: B.z - 0.55 } }, SPOT = { x: B.x, y: TOP, z: B.z, yaw: 0, lean: 0.34 };
  const raw = things(); raw.tape.scale(1.35, 1.35, 1.35); const bag = lit(raw.bag, { x: B.x, y: TOP, z: B.z }), tape = lit(raw.tape, on.tape), can = lit(raw.can, { x: B.x, y: TOP, z: B.z }), carried = createBag(bag, { sound: (what, p) => audio.hall[what === 'down' ? 'bag' : 'thump'](p) });
  const D = { x: 43.55, y: at('base').y - 0.31, z: 40.3 }, kept = lit(merge([things().bag.rotateY(0.3), ...battery(D)]), D); // …in the base, once they have divided the work; the recorder stays on the counter all night (docs/AKT-1.md ch. 7)

  // the battery on the floor beside the desk, two cables from it up to the monitor
  function battery({ x, y, z }) {
    const at = SPOTS.battery, dx = at.x - x, dy = -y, dz = at.z - z, cable = (points, tint) => skin(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(([a, b, c]) => new THREE.Vector3(a, b, c))), 14, 0.014, 5), F.leather, tint);
    return [box(0.42, 0.27, 0.25, F.metal, { x: dx, y: dy + 0.135, z: dz }, '#33383c'), box(0.43, 0.05, 0.26, F.metal, { x: dx, y: dy + 0.27, z: dz }, '#17191b'), box(0.24, 0.1, 0.005, F.sheet, { x: dx, y: dy + 0.14, z: dz - 0.128 }, '#d8b830'),
      ...[-1, 1].map((s) => cyl(0.022, 0.022, 0.05, 6, F.metal, { x: dx + s * 0.13, y: dy + 0.31, z: dz }, s < 0 ? '#c22a20' : '#9a9a94')),
      ...[-1, 1].map((s) => cable([[dx + s * 0.13, dy + 0.33, dz], [dx + s * 0.13 - 0.12, dy + 0.4, dz - 0.16], [dx - 0.62, dy + 0.03, dz - 0.2 - s * 0.06], [dx - 1, dy + 0.02, dz + 0.1 - s * 0.1], [dx - 1.15, dy + 0.45, dz + 0.42], [dx - 1.2, dy + 0.85, dz + 0.5]], s < 0 ? '#a8201a' : '#18181a'))];
  }

  // ---------- the sign on the west wall ----------
  const sign = makeSign({ size: H.sign.size }).put([H.sign.x, H.sign.y, H.sign.z], [1, 0, 0], -0.05, level.bake);
  level.groups[GROUND].add(sign.mesh);

  // ---------- dust off the door, the mist of the paint: one cloud of specks ----------
  const speck = Array.from({ length: DUST }, () => ({ t: 1, life: 1, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0, fall: 0 })), dg = new THREE.BufferGeometry(); let next = 0;
  for (const n of ['position', 'color']) dg.setAttribute(n, new THREE.BufferAttribute(new Float32Array(DUST * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.028, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); dust.frustumCulled = false; dust.visible = false; scene.add(dust); // on any floor (k3.js)
  const puff = (n, make) => { for (let i = 0; i < n; i++) Object.assign(speck[next++ % DUST], { t: 0, fall: 0.35, c: [0.3, 0.26, 0.2] }, make()); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const offDoor = (k) => puff(Math.round(H.dust * k), () => { const top = Math.random() < 0.6; return { x: rnd(30.05, 32.95), y: top ? rnd(2.1, 2.22) : rnd(0.3, 2.1), z: 40.98, vx: rnd(-0.12, 0.12), vy: rnd(-0.25, 0.05), vz: -rnd(0.05, 0.55) * k, life: rnd(1.4, 3.4) }; });

  // ---------- the crew ----------
  const personOf = (id) => crew.people.find((p) => p.fig.id === id), here = () => ORDER.filter((id) => personOf(id));
  function order(form) { const all = here(), first = []; for (const any of LEAD[form] || []) { const id = any.find((p) => all.includes(p) && !first.includes(p)); if (id) first.push(id); } return [...first, ...all.filter((id) => !first.includes(id))]; }
  // At the counter you may stand anywhere: the other two take places from which they do not cover whoever is behind it, a little to the left of them (the buttons are on the right)
  const ROUND = [[37.3, 35.3], [37.3, 34.3], [37, 33.4], [36, 32.9], [36.3, 36.5], [35.2, 33.4], [34.6, 36.3]];
  function beside([hx, hz]) {
    const pl = player.state, to = (x, z) => Math.atan2(x - pl.x, z - pl.z), left = ([x, z]) => Math.atan2(Math.sin(to(x, z) - to(hx, hz)), Math.cos(to(x, z) - to(hx, hz)));
    const fit = (q) => (Math.hypot(q[0] - pl.x, q[1] - pl.z) < 1.1 ? 9 : Math.min(Math.abs(left(q) - 0.42), Math.abs(left(q) + 0.36) + 0.15)), all = [...ROUND].sort((a, b) => fit(a) - fit(b)), one = all[0];
    return [one, all.find((q) => Math.hypot(q[0] - one[0], q[1] - one[1]) > 1 && Math.abs(left(q) - left(one)) > 0.3) || all[1]];
  }
  const owner = () => personOf(bagOwner(here()));
  function gather(form, snap) {
    const near = form === 'desk' && Math.hypot(player.state.x - at('bag').x, player.state.z - at('bag').z) < 5.5 ? beside(PLACES.desk[0]) : null;
    order(form).forEach((id, i) => {
      if (form === 'in' && !snap && personOf(id).visible && personOf(id).busy) return; // on the way in through the door
      const p = personOf(id), [x, z, face] = near && i ? [...near[i - 1], 'bag'] : form === 'desk' && !i && !down() ? [...PUT, 'bag'] : PLACES[form][i], to = { x, z, f: GROUND };
      const from = !p.visible && form === 'in'; // they come in after you
      if (from && !snap) { enter(p, i, to); return; }
      if (snap || !p.visible) { crew.walk(p.role, to, to); p.path = []; p.goal = null; const q = at(face) || player.state; p.yaw = Math.atan2(p.x - q.x, p.z - q.z); }
      else if (Math.hypot(p.x - x, p.z - z) > 0.8 || p.f !== GROUND) crew.walk(p.role, to, undefined, null, H.pace + (FASTER[form] || 0) + i * 0.07);
      p.face = face === 'you' ? 'you' : at(face); p.push = 0; p.reach = null; p.busy = false;
    });
    aim();
  }
  // through the front door, one after another, out of the snow (the night is a picture just behind the sill)
  function enter(p, i, to) {
    plan(H.enter[0] + i * H.enter[1], () => {
      if (p.visible || s.form !== 'in') return; Object.assign(p, { x: [30.7, 32.4, 31.5][i], y: 0, z: 42.7, f: GROUND, yaw: 0, visible: true, busy: true, path: [], goal: null, face: null });
      tween(2.4 / H.pace, (k) => { p.z = 42.7 - 2.4 * k; p.gait = 1; p.walked += 0.03; }, () => { p.busy = false; crew.walk(p.role, to, undefined, null, H.pace); });
    });
  }
  // what their torches rest on; 'around' = each somewhere else, now and then on something new: gold, the chandelier, the curtains
  const AROUND = ['lamp', 'gold', 'G', 'stairs', 'carpet', 'window', 'high'];
  let change = 0;
  function aim() { for (const p of crew.people) p.aimAt = s.eyes === 'around' ? p.aimAt || at(AROUND[(p.i * 2) % AROUND.length]) : at(s.eyes) || null; change = 3; }

  // ---------- what can happen ----------
  const shake = (ahead, pitch, roll = 0) => { kick = { t: 0, ahead: ahead * H.shake, pitch: pitch * H.shake, roll: roll * H.shake }; };
  const leaves = (k) => { if (!door.want) door.turn(k); }; // only how it looks: level.js would shut it again at once
  function blow(p, hard, sound = 'blow') { // one shoulder against the door (p), and yours
    audio.hall[sound](at('door')); offDoor(hard); shake(0.3, -0.035, 0.03 * (p ? 1 : -1));
    tween(0.42, (k) => leaves(H.hit * hard * Math.exp(-k * 5) * Math.abs(Math.cos(k * 14))), () => leaves(0));
  }
  const ACTS = {
    // The door slams (flag front: false does the closing: level.js): one bang, the light of the night goes out, everybody jumps
    slam() { plan(0.1, () => { audio.hall.bang(at('door')); offDoor(0.4); shake(0.01, 0.008); plan(0.3, () => { offDoor(0.7); shake(0.03, 0.026, 0.008); }); for (const p of crew.people) { p.face = at('door'); p.aimAt = at('door'); p.around = null; } }); },
    // you come in: the last two steps over the threshold, out of the dark; dust hangs in the light of your torch
    step_in() { stepping = true; const y = player.state.y; api.dustAt({ x: 31.3, y: 1.3, z: 37.4 }, 26); tween(1.1, (k) => { const e = 1 - (1 - k) ** 2; player.carry = { x: mix(31.1, 31.4, e), y, z: mix(40.5, 38.7, e), yaw: 0, pitch: mix(-0.08, 0.02, e), steps: k < 0.85 }; }, () => { stepping = false; player.carry = null; }); },
    all_in() { for (const [i, id] of order('in').entries()) { const p = personOf(id), [x, z] = PLACES.in[i]; if (!p.visible || p.busy || p.z > 38.9) { p.busy = false; p.visible = false; crew.walk(p.role, { x, z, f: GROUND }); } } }, // nobody is left outside when it slams
    tug() { audio.hall.tug(at('door')); for (const [i, t] of audio.hall.pulls.entries()) plan(t, () => { const k = i % 3 ? 0.55 : 1;  shake(-0.09 * k, 0.012 * k); tween(0.16, (q) => leaves(0.006 * Math.sin(q * Math.PI)), () => leaves(0)); }); },
    grip() { ACTS.tug(); plan(0.9, () => { holding = true; }); }, // the first time: you stay at the door until ram_end
    // Together: you step aside, side by side; then a blow for every tap (ram1–ram3)
    ready() {
      const p = personOf(order('door')[0]); if (carried.holder !== p) return ACTS.side_by_side();
      p.busy = true; carried.go((function* () { yield* carried.put(p, { x: 29.75, y: p.y, z: 39.3, yaw: 0.2 }); ACTS.side_by_side(); })()); // both hands free: the bag on the floor first
    },
    side_by_side() {
      const p = personOf(order('door')[0]), pl = player.state, from = { x: pl.x, z: pl.z }, go = { x: 30.7, z: 38.9 }, hit = { x: 31.05, z: 40.62 }, you = { x: 32.4, z: 38.95 }, look = { yaw: pl.yaw, pitch: pl.pitch }, side = Math.PI - 0.62; // half to the door, half to the other one
      holding = true; p.busy = true; p.path = []; p.goal = null; const p0 = { x: p.x, z: p.z, yaw: p.yaw };
      const place = (x, z) => { p.x = x; p.z = z; }; let blows = 0;
      tween(0.9, (k) => { const e = ease(k); pl.x = mix(from.x, you.x, e); pl.z = mix(from.z, you.z, e); place(mix(p0.x, go.x, e), mix(p0.z, go.z, e)); p.yaw = p0.yaw + Math.atan2(Math.sin(RAM - p0.yaw), Math.cos(RAM - p0.yaw)) * e; p.gait = Math.sin(k * Math.PI) * 0.5; p.walked += 0.008; pl.yaw = look.yaw + Math.atan2(Math.sin(side - look.yaw), Math.cos(side - look.yaw)) * e; pl.pitch = mix(look.pitch, -0.08, e); });
      hit1 = () => {
        const n = ++blows; tween(0.45, (k) => { p.push = ease(k); place(go.x - 0.1 * ease(k), go.z - 0.3 * ease(k)); player.jolt.ahead = -0.12 * ease(k); }, () => /* back, to take a run */ tween(0.24, (k) => { const e = k * k; place(mix(go.x - 0.1, hit.x, e), mix(go.z - 0.3, hit.z, e)); p.gait = 1.4; p.walked += 0.05; p.push = 1; player.jolt.ahead = mix(-0.12, 0.42, e); }, () => {
          p.gait = 0; blow(p, [0.7, 1, 1.25][n - 1], ['blow', 'splinter', 'burst'][n - 1]);
          if (n === 3) { // …and it stands ajar. Nobody moves. Then it falls back
            const [open, hold] = H.crack; audio.silence(hold); tween(hold + 0.1, () => { gap = open; door.turn(open, 1); });
            plan(hold + 0.12, () => { audio.hall.settle(at('door')); tween(0.62, (k) => { gap = open * (1 - k * k); door.turn(gap, 1); }, () => { gap = 0; leaves(0); shake(0.02, 0.008); }); });
          }
          plan(n === 3 ? H.crack[1] : 0, () => tween(0.8, (k) => { const e = ease(k); place(mix(hit.x, go.x, e), mix(hit.z, go.z, e)); p.push = 1 - (n === 3 ? e : e * 0.4); })); // thrown back; the last time leaning there, waiting
        }));
      };
    },
    ram1() { hit1?.(); }, ram2() { hit1?.(); }, ram3() { hit1?.(); },
    ram_end() { const p = personOf(order('door')[0]); hit1 = null; holding = false; p.push = 0; p.busy = false; if (carried.at && !carried.at.c) carried.go(carried.take(p, 'L')); },
    shove() { kick = null; tween(0.2, (k) => { player.jolt.ahead = 0.24 * k * k; }, () => blow(null, 0.6)); }, // alone, once
    // The bag onto the counter, in front of your eyes; out of it: the tape recorder. The can comes out of a pocket and stays in the hand
    put_bag() {
      const p = owner(); if (down() || flags().bag_there || carried.holder !== p) return; flags().bag_there = true; p.path = []; p.goal = null; p.busy = true; const y0 = p.yaw, y1 = Math.atan2(p.x - B.x, p.z - B.z);
      tween(0.3, (k) => { p.yaw = y0 + Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0)) * ease(k); }, () => carried.go((function* () { yield* carried.put(p, SPOT, flags().ahead ? H.hurry[1] : 1); flags().bag_down = true; p.busy = false; p.face = 'you'; crew.walk(p.role, { x: PLACES.desk[0][0], z: PLACES.desk[0][1], f: GROUND }, undefined, null, 0.9); })()));
    },
    take_tape() { take(tape, on.tape, 1); },
    take_can() { const p = owner(); s.can = true; tween(0.7, (k) => { p.reach = [mix(-0.1, 1.25, ease(k)), mix(0.12, -0.2, k)]; }); audio.hall.shake(p); },
    play() { const p = personOf(order('desk')[0]); p.reach = [0.95, -0.16]; plan(0.35, () => { up = p; audio.hall.key(on.tape); stopSong = audio.hall.song({ ...on.tape }, { near: 2.2 }); shake(0, 0.004); }); },
    stop() { if (up) up.reach = null; up = null; set(); stopSong?.(); stopSong = null; audio.hall.key(on.tape); },
    // Whoever paints walks to the wall with the can; it begins when they are there and you can see it (or after a while anyway). Then flag sign_hall
    go_paint() { if (flags().sign_hall) return; s.paint = 'go'; s.wait = 0; },
    shake_can() { const p = personOf(order('wall')[0]); s.paint = 'ready'; p.reach = [0.7, 0.1]; audio.hall.shake(p); let i = 0; tween(0.6, (k) => { p.reach = [0.7 + 0.25 * Math.sin(k * 38), 0.1]; if (!i++) carry(); }); },
    // Stroke by stroke, without a thought
    paint() {
      const p = personOf(order('wall')[0]), tip = new THREE.Vector3(); s.paint = 'on'; p.busy = true; p.path = []; p.goal = null; let stroke = -1, z0 = p.z, x0 = p.x;
      tween(H.paint, (k) => {
        sign.draw(k); sign.tip(k, tip);
        const i = STROKE_ENDS.findIndex((e) => k < e), len = ((STROKE_ENDS[i] ?? 1) - (STROKE_ENDS[i - 1] || 0)) * H.paint;
        if (i !== stroke && i >= 0) { stroke = i; audio.hall.hiss({ x: H.sign.x + 0.3, y: 1.7, z: H.sign.z }, Math.max(0.15, len - 0.12)); }
        const near = ease(Math.min(1, k * 8)), z = mix(z0, clamp(tip.z + 0.12, H.sign.z - 0.35, H.sign.z + 0.5), near), w = Math.min(1, near); // the body sways after the hand
        p.x = mix(x0, 22.98, w); p.gait = Math.min(0.5, Math.abs(z - p.z) * 20); p.z += (z - p.z) * 0.12; p.walked += Math.abs(z - p.z) * 0.1;
        p.yaw = Math.PI / 2; const h = p.fig.height * 0.8, dx = p.x - tip.x, dz = tip.z - (p.z - 0.19), up = Math.atan2(tip.y - h, dx); p.reach = [Math.PI / 2 + up, clamp(-dz / dx, -0.7, 0.7)]; p.hp = up * 0.7;
        if (Math.random() < 0.7) puff(1, () => ({ x: tip.x + 0.04, y: tip.y + rnd(-0.04, 0.04), z: tip.z + rnd(-0.04, 0.04), vx: rnd(0.05, 0.3), vy: rnd(-0.05, 0.12), vz: rnd(-0.12, 0.12), life: rnd(0.4, 1), fall: 0.02, c: [0.34, 0.03, 0.03] }));
        carry();
      }, () => { p.reach = null; p.busy = false; s.paint = null; s.can = can.visible = false; flags().sign_hall = true; });
    },
    put_back() { const p = owner(); s.can = true; tween(0.7, (k) => { p.reach = [mix(1.25, -0.1, ease(k)), mix(-0.2, 0.12, k)]; }, () => { p.reach = null; s.can = can.visible = false; }); },
    // the walkie-talkies: one of them goes far enough away to be heard over the radio only
    step_away() {
      const p = personOf(flags().tester), pl = player.state, far = ([x, z]) => Math.hypot(x - pl.x, z - pl.z), [x, z] = BACK.find((q) => far(q) > 7.5) || [...BACK].sort((a, b) => far(b) - far(a))[0];
      if (p) { crew.walk(p.role, { x, z, f: GROUND }, undefined, null, 2.1); p.face = 'you'; }
    },
    divide() { crew.recast(); },
    release() { s.form = s.eyes = null; for (const p of crew.people) p.aimAt = p.face = null; }, // nobody keeps them together any more
    // Everybody goes to work. Whoever has the base takes the bag along, puts it on the desk there and goes up to the gallery with the first camera
    dismiss() {
      ACTS.release();
      const C = 'baza', p = crew.people.find((q) => q.role === C); crew.walk(C, { x: PUT[0], z: PUT[1], f: GROUND }, undefined, () => carried.go((function* () {
        p.yaw = Math.atan2(p.x - B.x, p.z - B.z); yield* carried.take(p, 'L');
        crew.walk(C, 'base_in', undefined, () => { unpack(); crew.walk(C, 'gallery', undefined, null, 2); }, H.pace);
      })()), H.pace);
    },
  };
  const unpack = () => { flags().packed = true; set(); }, down = () => !!(flags().bag_down || flags().tape_out); // tape_out alone: a cassette from before v0.20.5
  const hand = new THREE.Vector3(); let lift = 0;
  function carry() { const p = personOf(order('wall')[0]); can.visible = true; p.fig.handAt(hand); can.position.set(hand.x, hand.y - 0.06, hand.z); }
  function take(thing, to, side) {
    const p = personOf(order('desk')[0]); p.reach = [0.8, -0.1]; thing.visible = true; thing.position.set(B.x, TOP + 0.05, B.z);
    tween(0.75, (k) => { const e = ease(k); thing.position.set(mix(B.x, to.x, e), TOP + 0.05 * (1 - e) + Math.sin(Math.PI * Math.min(1, 0.25 + k * 0.75)) * 0.32, mix(B.z, to.z, e)); p.reach = [0.8 + 0.2 * Math.sin(k * Math.PI), mix(-0.1, 0.22 * side, e)]; }, () => { thing.position.set(to.x, to.y, to.z); audio.hall.thump(to); plan(0.25, () => { p.reach = null; }); });
  }
  // How the things look, from the flags alone: a cassette from any moment shows the right ones
  function set() {
    const f = flags(); kept.visible = !!f.packed; can.visible = !!s.can;
    if (f.packed) carried.set(null); else if (down() && !carried.at?.c) carried.set(SPOT); else if (!down() && !carried.at) carried.set({ c: owner(), side: 'L' }); // …and in between it is wherever they have it
    tape.visible = !!f.tape_out; if (f.tape_out) { tape.position.set(on.tape.x, on.tape.y, on.tape.z); tape.rotation.z = 0; }
    sign.draw(f.sign_hall ? 1 : 0);
  }

  const api = {
    acts: ACTS, sign, bag, tape, can,
    get still() { return s.form === 'in' ? crew.people.every((p) => p.visible && !p.busy && p.z < 38.9) : crew.people.every((p) => !p.visible || !p.path.length); }, // everybody has come to their place (or is inside at all)
    shake, // cellar.js, fear.js too
    first: (form, i = 0) => personOf(order(form)[i]), // whoever does it
    dustAt: (at, n, way = -1) => puff(n, () => ({ x: at.x + rnd(-0.5, 0.5), y: at.y + rnd(-0.3, 0.9), z: at.z + way * 0.06, vx: rnd(-0.1, 0.1), vy: rnd(-0.2, 0.05), vz: way * rnd(0.03, 0.3), life: rnd(1, 2.4) })),
    get holding() { return holding; }, // you are in the middle of it: no walking for a moment
    get state() { return { ...s, holding, sign: sign.done, bag: bag.visible, tape: tape.visible, can: can.visible, kept: kept.visible, carried: carried.state, gap, dust: dust.visible, playing: !!stopSong, light: lamps.lampPower.value[DOOR_LAMP] }; }, // tests
    stage(want) {
      if ('eyes' in want) s.eyes = want.eyes;
      if (want.crew) { const first = !s.form; s.form = want.crew; gather(want.crew, first && want.crew !== 'in' && want.crew !== 'paper'); } else aim();
      set();
    },
    act(name) { ACTS[name]?.(); },
    place() { carried.place(); }, // after the crew has moved: the bag in the hand
    save: () => ({ form: s.form, eyes: s.eyes }),
    load(d) {
      jobs++; tweens = []; if (stepping) { stepping = false; player.carry = null; } up = null; holding = false; kick = null; stopSong?.(); stopSong = null; hit1 = null; gap = 0; carried.set(null); for (const p of crew.people) { p.load = p.hands = null; p.low = p.bow = 0; } speck.forEach((q) => (q.t = q.life = 1)); Object.assign(player.jolt, { x: 0, y: 0, z: 0, ahead: 0, pitch: 0, roll: 0 });
      if (!down()) delete flags().bag_there; // saved while it was on its way down
      s = { ...start, form: PLACES[d?.form] ? d.form : null, eyes: d?.eyes || null };
      if (s.form) gather(s.form, false);
      if (flags().entrance && !flags().packed) { unpack(); if (flags().cellar) crew.walk('baza', 'gallery'); } // saved while the bag was on its way
      set(); lamps.lampPower.value[DOOR_LAMP] = 0;
    },
    update(dt) {
      time += dt;
      for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      if (kick) { kick.t += dt; const k = Math.exp(-kick.t * 7) * Math.cos(kick.t * 26); player.jolt.pitch = kick.pitch * k; player.jolt.roll = kick.roll * k; if (!holding && kick.t > 0) player.jolt.ahead = kick.ahead * Math.exp(-kick.t * 6); else player.jolt.ahead = mix(player.jolt.ahead, 0, Math.min(1, dt * 5)); if (kick.t > 1.2) { kick = null; if (!holding) player.jolt.ahead = 0; } }
      if (s.paint === 'go') { const p = personOf(order('wall')[0]), pl = player.state; carry(); s.wait += dt; if (!p.path.length && (Math.hypot(pl.x - H.sign.x, pl.z - H.sign.z) < 9 || s.wait > 16)) { ACTS.shake_can(); plan(0.9, ACTS.paint); } }
      if (s.form === 'desk' && !down()) { // whoever carries the bag puts it on the counter as soon as they are there. You run ahead: they hurry; stuck somewhere: they are there
        const p = owner(), pl = player.state, left = Math.hypot(p.x - PUT[0], p.z - PUT[1]); s.way = (s.way || 0) + dt;
        if (left > 1.5 && Math.hypot(pl.x - B.x, pl.z - B.z) < left - 0.3) { flags().ahead = true; p.pace = H.hurry[0]; } else p.pace = Math.max(p.pace, H.hurry[2]);
        if (s.way > 16 && left > 0.8 && !flags().bag_there) crew.walk(p.role, { x: PUT[0], z: PUT[1], f: GROUND }, { x: PUT[0], z: PUT[1], f: GROUND });
        if (left < 0.8) ACTS.put_bag();
      }
      if (up) { lift = Math.min(1, lift + dt * 3); up.reach = [mix(0.95, 1.5, ease(lift)), -0.16]; up.fig.handAt(hand); tape.position.set(mix(on.tape.x, hand.x - 0.04, lift), mix(on.tape.y, hand.y, lift), mix(on.tape.z, hand.z, lift)); tape.rotation.z = lift * 1.35; } else lift = 0; // its face to you
      carried.update(dt); if (s.can) { const p = owner(); can.visible = true; p.fig.handAt(hand); can.position.set(hand.x, hand.y - 0.06, hand.z); }
      if (s.eyes === 'around' && (change -= dt) <= 0) { change = 2.2; const p = crew.people[(Math.random() * 3) | 0]; p.aimAt = at(AROUND[(Math.random() * AROUND.length) | 0]); }
      lamps.lampPower.value[DOOR_LAMP] = door.want ? H.doorLight * door.angle : gap * 9; // cellar.js comes after and may use the same lamp
      if (door.want || gap) { lamps.lampAt.value[DOOR_LAMP].set(31.5, 1.7, 42.3); lamps.lampTint.value.set(0.36, 0.5, 0.8); }
      dust.visible = speck.some((q) => q.t < q.life);
      if (dust.visible) {
        const P = dg.attributes.position, C = dg.attributes.color;
        speck.forEach((q, i) => { if (q.t < q.life) { q.t += dt; q.vy -= q.fall * dt * 0.5; const drag = Math.exp(-dt * 1.6); q.vx *= drag; q.vz *= drag; q.x += q.vx * dt; q.y = Math.max(0.02, q.y + q.vy * dt); q.z += q.vz * dt; } const a = q.t < q.life ? (1 - q.t / q.life) * Math.min(1, q.t * 8) : 0; P.setXYZ(i, q.x, a ? q.y : -50, q.z); if (q.c) C.setXYZ(i, q.c[0] * a, q.c[1] * a, q.c[2] * a); else C.setXYZ(i, 0, 0, 0); });
        P.needsUpdate = C.needsUpdate = true;
      }
    },
  };
  return api;
}
