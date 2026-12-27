import * as THREE from 'three';
import { T } from './tuning.js';
import { box, cyl, merge, skin, place } from './props.js';
import { bake, FENCE, DOORS } from './streetmaker.js';
import { cells } from './figuremaker.js';
import { holding, between } from './arms.js';
import { bagOwner, lasts, till } from './bag.js';

// The three ways through the fence (docs/ulica/ULICA-I-PLOT.md ch. 6): A over the gate, B through the mesh, C through the gate of the deliveries. Somebody opens the way,
// you go through with your own hands, the others come after you. Everything that happens is a small story (function*): each yield waits for the next step of the
// game; several run at the same time. A hand or a foot that holds on to something is fixed to a point of the world, the body moves past it (figure.js, arms.js).
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), span = (a, b, t) => ease(clamp((t - a) / (b - a)));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), UP = V(0, 1, 0);
// a value that changes with time: keys = [[second, number or list], …], softly from one to the next
const track = (t, keys) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const [t0, a] = keys[i], next = keys[i + 1]; if (!next || t <= t0) return a; const k = ease((t - t0) / (next[0] - t0)); return Array.isArray(a) ? a.map((v, j) => mix(v, next[1][j], k)) : mix(a, next[1], k); };
// a hand or a foot that goes from hold to hold: [[starts, arrives, x, y, z], …]; on the way it comes off the gate by `off` metres (z)
const hop = (t, from, keys, off) => { let p = from, held = true; for (const [a, b, ...q] of keys) { if (t >= b) { p = q; held = true; } else if (t > a) { const k = (t - a) / (b - a); return { p: [mix(p[0], q[0], ease(k)), mix(p[1], q[1], ease(k)), mix(p[2], q[2], ease(k)) + Math.sin(k * Math.PI) * off], held: false }; } else break; } return { p, held }; };

const Z = FENCE.z1, RAIL = [0.29, 1.29], TOP = 2.52, LANES = [32.01, 30.57], OUT = 0.08, INN = 0.2; // the gate: its rails, its upper edge; x between two bars where one climbs (a bar in the middle, one on each side at 0.24); the snow before and behind it
const G = FENCE.x1, [H0, H1] = FENCE.hole, [S0, S1] = FENCE.side, WIDE = H1 - H0, LEAF = S1 - S0 - 0.3; // the east side: the hole in the mesh, the gate of the deliveries
const BIG = 1.4; // the bolt cutters are half a metre long
const LOCK = V(G + 0.09, 1.15, S1 - 0.13), LAST = 7; // how many cut wires stick out of the post
export const LANDED = { A: { x: LANES[0], z: Z - 0.66, yaw: 0 }, B: { x: G - 1.7, z: 26.9, yaw: 2.2 }, C: { x: G - 1.9, z: 39.95, yaw: 2.3 } }; // where you stand afterwards
const WATCH = { B: { x: 68.5, z: 26.15, yaw: 2.36, pitch: -0.42 }, C: { x: 68.5, z: 38.25, yaw: 2.36, pitch: -0.34 } };

export function* createFence({ scene, k, cloth, own, arms, player, audio, puff, bag }) {
  const geo = (g) => (own.push(g), g), hotel = k.hotel, C = k.C, P = cells(), add = (m, still) => { m.matrixAutoUpdate = !still; m.updateMatrix(); scene.add(m); return m; };
  // ---------- the mesh that is cut and bent back, the gate of the deliveries with the snow it pushes along, the lock, the blood ----------
  const NX = 6, NY = 7, fg = new THREE.PlaneGeometry(WIDE, 1.6, NX, NY).toNonIndexed(), fu = fg.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) * WIDE * 1.7, fu.getY(i) * 1.6 * 1.7);
  fg.translate(WIDE / 2, 0, 0).setAttribute('color', new THREE.BufferAttribute(new Float32Array(fu.count * 3).fill(1), 3)); geo(bake(fg, [])); const flat = fg.attributes.position.array.slice();
  const flap = new THREE.Mesh(fg, k.net); flap.position.set(G, 0.9, H0); flap.rotation.y = -Math.PI / 2; flap.frustumCulled = false; add(flap, true); yield;
  const side = new THREE.Mesh(geo(bake(merge(hotel.bars(LEAF, 0)), [])), k.solid); side.position.set(G, 0.1, S0 + 0.15); side.rotation.y = -Math.PI / 2; add(side);
  const drift = new THREE.Mesh(geo(bake(merge([place(skin(new THREE.SphereGeometry(1, 12, 5, 0, 7, 0, 1.5), C.snow, '#d3dae4').scale(1.25, 0.3, 0.34), { x: LEAF * 0.56, z: 0.12 }), ...[0.7, 1.2, 1.8, 2.3].map((x, i) => box(0.2, 0.13, 0.16, C.snow2, { x, y: 0.12 + (i % 2) * 0.05, z: 0.3, ry: i, rz: 0.4 * i }, 0.9))]), [])), k.solid); side.add(drift); yield;
  const lock = add(new THREE.Mesh(geo(bake(hotel.lock(1.3), [])), k.solid));
  const red = [], KNEE = { x: 30.75, z: Z - 1.5 }; // where the hurt one gets down on a knee, behind the gate
  // where the leg was caught: on the snow of the upper rail, on the rail, a rag on the wire; a short trickle down the bar beside your right hand
  for (const [x, y, w, tall, d, c] of [[0.31, 2.575, 0.055, 0.03, 0.047, '#1c0202'], [0.265, 2.57, 0.03, 0.05, 0.048, '#260303'], [0.29, 2.505, 0.035, 0.08, 0.032, '#1c0202'], [0.335, 2.5, 0.014, 0.1, 0.032, '#260303'], [0.244, 2.38, 0.022, 0.2, 0.0225, '#2c0302'], [0.235, 2.22, 0.01, 0.26, 0.0228, '#3a0403'], [0.25, 2.08, 0.007, 0.16, 0.0228, '#2c0302'], [0.35, 2.59, 0.028, 0.05, 0.075, '#28303e'], [0.33, 2.565, 0.012, 0.05, 0.08, '#2c0302']]) for (const e of [-1, 1]) red.push(place(skin(new THREE.PlaneGeometry(w, tall), C.white, c), { x: LANES[0] + x, y, z: Z + e * d, ry: e < 0 ? Math.PI : 0, rz: w > 0.045 ? 0.15 : 0 }));
  const blood = add(new THREE.Mesh(geo(bake(merge(red), [])), k.solid), true); yield;

  // ---------- tools: bolt cutters (two halves on one bolt), and everything as thin as a wire: the cut ends that stick out, the two picks ----------
  const half = geo(merge([box(0.016, 0.052, 0.012, P.white, { x: -0.007, y: 0.036, rz: -0.12 }, '#5e6167'), cyl(0.013, 0.013, 0.018, 8, P.white, { rx: Math.PI / 2 }, '#8a8d92'), box(0.014, 0.12, 0.01, P.white, { x: 0.017, y: -0.055, rz: 0.28 }, '#5e6167'), cyl(0.016, 0.014, 0.17, 7, P.white, { x: 0.04, y: -0.185, rz: 0.05 }, '#c2331f')]));
  const cutters = [0, 1].map(() => { const m = new THREE.Mesh(half, cloth); m.scale.setScalar(BIG); m.frustumCulled = false; m.visible = false; scene.add(m); return m; });
  const WIRES = LAST * 3 + 4, wg = geo(new THREE.BufferGeometry()); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WIRES * 6), 3).setUsage(THREE.DynamicDrawUsage)); wg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(WIRES * 6).map((_, i) => (i < LAST * 18 ? [0.33, 0.35, 0.38] : [0.75, 0.78, 0.82])[i % 3]), 3));
  const line = new THREE.LineBasicMaterial({ vertexColors: true }); own.push(line); const wires = new THREE.LineSegments(wg, line); wires.frustumCulled = false; scene.add(wires); yield;

  const last = k.uniforms.lampAt.value.length - 1, lamp = k.uniforms.lampAt.value[last], how = k.uniforms.lampHow.value[last], candles = [lamp.clone(), how.clone()];
  let o = null, tasks = [], f = null; // f = what goes on: { way, on: from the choice until you stand inside, still, me: what your hands do }
  const now = { cut: 0, bend: 0, ajar: 0, fall: 0, ring: 0, rung: 9, wires: Array(LAST).fill(9), picks: null };
  const go = (g) => tasks.push(g), crew = () => o.crew;

  // ---------- how the fence looks ----------
  const tmp = V(), Rx = (h) => 0.75 - h * 0.3;
  function edge(u, h, out = V()) { // a place on the loose mesh: u 0–1 from where it still hangs to the cut, h = metres from its middle
    const low = clamp((now.cut * 1.7 - 0.85 - h) * 2.2), kk = now.bend + now.ring * Math.exp(-now.rung * 3.2) * Math.sin(now.rung * 21), a = Math.max(kk * 2.1 * Rx(h) * u, low * 0.3 * u * u), r = u * WIDE * (1 - 0.18 * kk * u);
    return out.set(G + Math.sin(a) * r, 0.9 + h - kk * u * u * 0.16, H0 + Math.cos(a) * r);
  }
  function setFlap() { const p = flap.geometry.attributes.position; for (let i = 0; i < p.count; i++) { edge(flat[i * 3] / WIDE, flat[i * 3 + 1], tmp); p.setXYZ(i, tmp.z - H0, tmp.y - 0.9, G - tmp.x); } p.needsUpdate = true; }
  const leaf = (x, off = 0) => { const a = -Math.PI / 2 - now.ajar * 0.62; return V(G + Math.cos(a) * x - Math.sin(a) * off, 0, S0 + 0.15 - Math.sin(a) * x - Math.cos(a) * off); }; // a place on the gate of the deliveries, x from the hinge; off = metres outwards from it
  function setSide() { side.rotation.y = -Math.PI / 2 - now.ajar * 0.62; drift.visible = now.ajar > 0.01; drift.scale.set(1, 0.25 + 0.75 * now.ajar, 0.2 + 0.8 * now.ajar); }
  function setLock() { const q = now.fall, y = mix(LOCK.y, 0.25, clamp(q) ** 2); lock.position.set(LOCK.x + clamp(q) * 0.28, y, LOCK.z - clamp(q) * 0.1); lock.rotation.set(-clamp(q) * 1.5, Math.PI / 2 - clamp(q) * 0.7, now.slip || 0); }
  function setWires() {
    const p = wg.attributes.position; let n = 0; const seg = (a, b) => { p.setXYZ(n++, a.x, a.y, a.z); p.setXYZ(n++, b.x, b.y, b.z); };
    for (let i = 0; i < LAST; i++) { // before they are cut they lie in the mesh and are not seen on their own
      const t = now.wires[i], y = 0.26 + (i / (LAST - 1)) * 1.32, s = i % 2 ? 1 : -1, open = t < 0 ? 0 : 1 - Math.exp(-t * 14) * Math.cos(t * 34), a = V(G, y, H1 - 0.015), b = a.clone().add(V(0.05 * open, 0.028 * s, -0.045)), c = b.clone().add(V(0.05 * open, 0.03 * s * (1 - open * 0.4), -0.03 + 0.035 * open)), d = c.clone().add(V(0.02 * open, -0.012 * s * open, 0.012));
      if (t < 0) { b.copy(a); c.copy(a); d.copy(a); } seg(a, b); seg(b, c); seg(c, d);
    }
    for (let i = 0; i < 2; i++) { const q = now.picks?.[i]; if (q) { seg(q[0], q[1]); seg(q[1], q[2]); } else { seg(LOCK, LOCK); seg(LOCK, LOCK); } }
    p.needsUpdate = true; wires.visible = !!now.picks || now.wires.some((t) => t >= 0);
  }
  const bleed = (on) => { blood.visible = on; };
  const draw = () => { setFlap(); setSide(); setLock(); setWires(); };
  // what each way in has left behind for good; null = nobody has been here yet
  function marks(way) { Object.assign(now, { cut: way === 'B' ? 1 : 0, bend: way === 'B' ? 1 : 0, ajar: way === 'C' ? 1 : 0, fall: way === 'C' ? 1 : 0, slip: 0, ring: 0, rung: 9, picks: null }); now.wires.fill(way === 'B' ? 9 : -1); bleed(way === 'A'); draw(); }

  // ---------- the people ----------
  const at = (c, x, y, z) => V(x, y, z).multiplyScalar(c.fig.height / 1.75).applyAxisAngle(UP, c.yaw).add(V(c.x, c.y + (c.up || 0), c.z)); // a place measured from their feet
  const belt = (c) => at(c, 0.21, 0.98, 0.02), free = (c) => Object.assign(c, { busy: null, up: 0, hands: null, feet: null, fist: false, low: 0, bow: 0, push: 0, goal: null, free: false });
  const near = (x, z) => Math.hypot(player.state.x - x, player.state.z - z);
  // the torch goes to the belt, or comes from there: the hand covers it
  function* torch(c, on) { if (c.torch === on) return; const h0 = c.hands || {}; yield* lasts(0.45, (t) => { c.hands = { ...h0, R: [belt(c), span(0, 0.2, t) * (1 - span(0.25, 0.45, t))] }; if (t > 0.21 && c.torch !== on) { c.torch = on; audio.street.click(c); } }); c.hands = c.hands && Object.keys(h0).length ? h0 : null; }
  function* walk(c, pts, max = 9) { c.free = true; for (const [i, [x, z, face]] of pts.entries()) { const end = i === pts.length - 1; c.goal = { x, z, face }; yield* till(() => Math.hypot(c.x - x, c.z - z) < (end ? 0.17 : 0.4), max); } }
  function own1(c) { c.busy = 'own'; c.goal = null; c.v = c.vx = c.vz = 0; }
  const inside = (c) => { free(c); c.y = INN; c.zone = 'grounds'; if (f && !f.on) c.zone = null; };

  // over the gate, by the bars between which x lies: hands, feet and body from hold to hold. cut = this one's trouser leg catches on the wire
  const S = () => T.street.fence;
  function* climb(c, X, { cut = false, wait = null, astride = null } = {}) {
    const K = c.fig.height / 1.75, side = (x, y, z) => V(X + x, y, Z + z), from = { x: c.x, z: c.z, yaw: c.yaw }; let t = 0;
    yield* torch(c, false); own1(c); from.x = c.x; from.z = c.z; from.yaw = c.yaw; c.y = OUT; c.act = 'climb';
    const F0 = { L: [-0.1 * K, OUT, 0.46], R: [0.1 * K, OUT, 0.46] }, hits = [0.35, 0.45, 1.3, 1.5, 2.6], pose = (L, R, fl, fr, kh = 1, kf = 1) => { c.held = { L: L.held && kh === 1, R: R.held && kh === 1, X }; c.hands = { L: [side(...L.p), kh], R: [side(...R.p), kh] }; c.fist = R.held && kh === 1; c.feet = { L: [side(...fl.p), kf, 0.75], R: [side(...fr.p), kf, 0.75] }; };
    const far = K < 1 ? (1 - K) * 1.9 : 0; // the shorter ones take hold lower
    // up: one foot on the lower rail, a pull; hands higher, the other rail, a second pull that nearly does not come
    const L1 = [[0, 0.35, -0.24, 1.6, 0], [1.05, 1.3, -0.24, 2 - far * 0.6, 0], [2.4, 2.65, -0.24, TOP, 0]], R1 = [[0.1, 0.45, 0.24, 1.8, 0], [1.25, 1.5, 0.24, 2.1 - far, 0], [2.55, 2.8, 0.12, TOP, 0]], hand0 = { L: [-0.25, 0.9 * K, 0.4], R: [0.25, 0.9 * K, 0.4] };
    const FL1 = [[0.8, 1.02, -0.12, RAIL[0], 0.1], [2.05, 2.35, -0.12, RAIL[1], 0.1]], FR1 = [[0.4, 0.65, 0.12, RAIL[0], 0.1], [1.48, 1.8, 0.12, RAIL[1], 0.1]];
    yield* lasts(2.85 / S().climb, (s) => {
      const was = t; t = s * S().climb; for (const h of hits) if (was < h && t >= h) audio.street.rattle(side(0, h > 1 ? 2 : 1.2, 0));
      const b = span(0, 0.35, t); c.x = mix(from.x, X, b); c.yaw = from.yaw + wrap(0 - from.yaw) * b; c.z = mix(from.z, Z + 0.46, b); if (t > 0.35) c.z = Z + track(t, [[0.35, 0.46], [0.7, 0.42], [1.15, 0.38], [1.7, 0.4], [2.45, 0.4]]);
      c.up = track(t, [[0.65, OUT], [1, 0.24], [1.72, 0.24], [2.02, 0.84], [2.14, 0.79], [2.45, 1.19]]) - c.y; c.bow = track(t, [[0, 0], [0.6, 0.12], [1.7, 0.02], [2.5, 0.26]]);
      pose(hop(t, hand0.L, L1, 0.07), hop(t, hand0.R, R1, 0.07), hop(t, F0.L, FL1, 0.08), hop(t, F0.R, FR1, 0.08), span(0, 0.3, t), span(0, 0.25, t));
      if (t > 0.45) c.held.R = hop(t, hand0.R, R1, 0).held; else c.held.L = c.held.R = false;
    });
    const L2 = [-0.24, TOP, 0], R2 = [0.12, TOP, 0];
    if (wait) yield* till(wait, 20);
    // over: one leg, astride for a moment, the other leg; the face towards the gate again, down the other side
    const SIT = 2.64 - 0.92 * K, W = 2.85, speed = S().climb * 0.92, SNAG = 0.66; let w = 0, down = false, pull = null; // pull = the foot hangs on the wire: how far it is torn at, how far the body drops
    const ride = (s0) => (s) => {
      const was = w; w = (s0 + s) * speed; for (const h of [0.5, 0.95, 1.5, 1.8]) if (was < h && w >= h) audio.street.rattle(side(0, 2.3, 0));
      c.up = -c.y + track(w, [[0, 1.19], [0.2, 1.14], [0.7, SIT + 0.05], [0.95, SIT], [1.15, SIT], [1.65, 1.17], [1.8, 1.1]]); if (w > 1.8) c.up = -c.y + mix(1.1, INN, clamp((w - 1.8) / 0.42) ** 2);
      c.z = Z + track(w, [[0, 0.4], [0.45, 0.3], [0.9, 0], [1.15, 0], [1.65, -0.42], [1.8, -0.46], [2.22, -0.66]]); c.yaw = track(w, [[0.1, 0], [0.95, Math.PI / 2], [1.15, Math.PI / 2], [1.65, Math.PI]]);
      const R = hop(w, R2, [[0.12, 0.42, -0.08, TOP, 0], [1.35, 1.6, -0.24, 2.3, 0]], w < 1 ? 0.05 : -0.05), L = hop(w, L2, [[1.15, 1.45, 0.12, TOP, 0]], -0.04);
      const fr = track(w, [[0.05, [0.12, RAIL[1], 0.1]], [0.35, [0.34, 2.05, 0.34]], [0.62, [0.38, 2.74, 0.1]], [0.8, [0.2, 2.6, -0.24]], [1, [0.02, SIT + 0.12, -0.25]], [1.2, [0, SIT + 0.12, -0.24]], [1.5, [-0.12, RAIL[1], -0.1]]]), fl = track(w, [[0.3, [-0.12, RAIL[1], 0.1]], [0.7, [-0.05, SIT + 0.1, 0.24]], [1.1, [0.02, SIT + 0.12, 0.26]], [1.28, [0.36, 2.5, 0.28]], [1.42, [0.38, 2.76, 0]], [1.6, [0.22, 2, -0.3]], [1.75, [0.12, RAIL[1], -0.1]]]);
      if (pull) { fr[0] = 0.33; fr[1] = 2.68 + pull.foot * 0.5; fr[2] = 0.04 - pull.foot; c.up -= pull.drop; c.yaw += pull.foot * 1.6; }
      const off = 1 - span(1.8, 1.98, w); pose(L, R, { p: fl }, { p: fr }, off, off); if (w > 1.78) c.fist = false;
      c.low = track(w, [[1.75, 0], [2, 0.08], [2.2, 0.1], [2.34, 0.36], [2.46, 0.34], [2.85, 0]]); c.bow = track(w, [[0, 0.26], [0.35, 0.5], [0.95, 0.54], [1.2, 0.3], [1.7, 0.1], [2.2, 0.15], [2.36, 0.55], [2.85, 0]]) + (pull ? pull.drop * 2.4 : 0);
      if (w >= 1.8) c.y = INN; if (w >= 2.22 && !down) { down = true; c.up = 0; audio.street.land(c); for (let i = 0; i < 4; i++) puff(V(c.x + (i - 1.5) * 0.14, INN + 0.1, c.z), (i - 1.5) * 0.8, i % 2 ? 0.6 : -0.6, 0.6, 0.8); } if (down) c.up = 0;
    };
    if (cut) { // …the wire. The leg stops in the middle of the swing, tears at it, the cloth gives and so does the skin
      const at0 = SNAG / speed, still = ride(at0), wire = side(0.3, 2.6, 0); let torn = false; yield* lasts(at0, ride(0)); audio.street.rattle(wire); audio.street.spring(wire, 0.8); c.nod = 0.3; f.snag = wire;
      if (f.on && player.carry) { const q = { ...player.carry }; go(lasts(0.8, (t) => { const e = span(0, 0.8, t); if (player.carry) carry(mix(q.x, 30.95, e), q.y, mix(q.z, 58.05, e), mix(q.yaw, 0, e), mix(q.pitch, 0.42, e), true); })); } // you step closer and look up
      yield* lasts(1, (s) => {
        pull = { foot: s < 0.6 ? 0.05 * Math.sin(s * 21) * span(0, 0.12, s) : 0.1 * (1 - span(0.6, 0.95, s)), drop: 0.07 * span(0, 0.1, s) * (1 - span(0.72, 1, s)) }; still(0);
        if (s > 0.34 && !torn) { torn = true; c.torn = true; c.limp = 1; audio.street.tear(wire); audio.street.rattle(wire); audio.street.gasp(c.fig.mouthAt(V())); bleed(true); f.still = true; for (let i = 0; i < 9; i++) puff(V(wire.x + (Math.random() - 0.5) * 0.3, wire.y, wire.z + 0.1), 0, 0, 0.8, 0.8, 0.5 + Math.random()); }
      });
      pull = null; c.nod = 0; audio.street.tear(wire); yield* lasts((1.05 - SNAG) / speed, ride(at0));
    } else yield* lasts(1.05 / speed, ride(0));
    if (astride) yield* astride(); yield* lasts((W - 1.05) / speed, ride(1.05 / speed)); // astride: the bag is handed over up there
    c.act = c.held = null; free(c); inside(c); if (!f?.on) c.zone = null; if (!cut) yield* torch(c, true);
  }

  // ---------- you ----------
  // your hands: a pose for each, or null = out of the picture; a new one is reached in `s` seconds
  const HAND = { L: { cur: null, from: null, to: null, t: 1, s: 1 }, R: { cur: null, from: null, to: null, t: 1, s: 1 } }, back = V(0, 0.2, 1);
  const look = new THREE.Quaternion(), eye = V(), away = (q) => { const s = q === 'R' ? 1 : -1, d = V(-0.25 * s, 0.35, -1).applyQuaternion(look), n = V(0.35 * s, 1, 0.3).applyQuaternion(look), p = holding(V(0.26 * s, -0.78, -0.16).applyQuaternion(look).add(eye), d, n); return p; };
  const grab = (q, to, s = 0.3) => { const h = HAND[q]; h.from = h.cur ? () => h.last : () => away(q); h.last = h.cur; h.to = to || (() => away(q)); h.gone = !to; h.t = 0; h.s = s; if (!h.cur) h.cur = away(q); };
  function hands(dt) {
    const on = f?.on && player.carry; eye.copy(player.state).y += T.eyeHeight; look.setFromAxisAngle(UP, player.carry ? player.carry.yaw : player.state.yaw); back.set(0, 0.35, 1).applyQuaternion(look);
    for (const q in HAND) { const h = HAND[q]; if (!h.to || !on) { if (h.to || h.cur) { h.to = h.cur = null; arms.hide(q); } continue; } h.t += dt; const k = clamp(h.t / h.s); h.cur = between(h.from(), h.to(), k, back); if (k === 1 && h.gone) { h.to = h.cur = null; arms.hide(q); continue; } arms.show(q, h.cur, eye, look); }
  }
  const onBar = (x, y) => { const s = x < LANES[0] ? -1 : 1, p = holding(V(x, y, Z), V(-0.12 * s, 0.5, -0.86), V(s, 0.12, 0.16)); return () => p; }, onRail = (x) => { const p = holding(V(x, TOP - 0.01, Z), V(x < LANES[0] ? 0.12 : -0.12, 0.12, -1), V(0, 1, 0.12)); return () => p; };
  const carry = (x, y, z, yaw, pitch, steps) => { player.carry = { x, y, z, yaw, pitch, steps }; };
  // you walk to a place, softly turning towards yaw and pitch
  function* step(x, z, yaw, pitch, y0, speed = 1.5) { const p = player.state, q0 = player.carry || p, a = { x: p.x, z: p.z, yaw: q0.yaw, pitch: q0.pitch }, s = Math.max(0.5, Math.hypot(x - a.x, z - a.z) / speed); yield* lasts(s, (t) => { const q = t / s, e = q < 0.2 ? q * q * 2.8 : q > 0.8 ? 1 - (1 - q) ** 2 * 2.2 : mix(0.112, 0.912, (q - 0.2) / 0.6), r = ease(q); carry(mix(a.x, x, e), y0, mix(a.z, z, e), a.yaw + wrap(yaw - a.yaw) * r, mix(a.pitch, pitch, r), true); }); }
  function arrived() { player.carry = null; f.on = false; f.still = true; o.s.where = 'grounds'; for (const c of crew()) if (c.zone === 'grounds' && !c.stay) { c.zone = null; if (c.waits) { c.goal = c.face = null; c.free = c.waits = false; } } }

  function* overYou() {
    const X = LANES[0]; yield* step(X, Z + 0.6, 0, 0.06, 0);
    const does = [[0, () => grab('R', onBar(X + 0.24, 1.74), 0.4)], [0.12, () => grab('L', onBar(X - 0.24, 1.56), 0.4)], [0.42, 1], [0.85, () => grab('R', onBar(X + 0.24, 2.14), 0.3)], [1.15, () => grab('L', onBar(X - 0.24, 2.02), 0.3)], [1.2, 1], [2.2, () => grab('R', onRail(X + 0.13), 0.32)], [2.35, () => grab('L', onRail(X - 0.24), 0.32)], [2.45, 1], [3.05, 1], [3.8, () => { grab('L', null, 0.3); grab('R', null, 0.34); }]]; let last = -1;
    yield* lasts(4.85, (t) => {
      for (const [s, fn] of does) if (last < s && t >= s) { if (fn !== 1) fn(); audio.street.rattle(null); } if (last < 4.2 && t >= 4.2) { audio.street.land(null); } last = t; f.t = t;
      if (t > 2.9 && !f.top) { f.top = f.still = true; }
      carry(X, track(t, [[0.4, 0], [0.8, 0.2], [1.45, 0.22], [1.78, 0.7], [1.9, 0.66], [2.3, 1.16], [3.1, 1.18], [3.55, 1.56], [3.72, 1.55], [4.2, INN], [4.36, -0.08], [4.85, INN]]), Z + track(t, [[0.4, 0.6], [2.3, 0.54], [3.1, 0.52], [3.72, -0.08], [4.2, -0.66]]), 0, track(t, [[0, 0.06], [0.7, 0.2], [1.5, 0.3], [2.2, -0.05], [2.5, -0.38], [2.75, -0.38], [3.15, 0.1], [3.6, -0.08], [4.2, -0.24], [4.85, 0]]), false);
    });
    arrived();
  }
  function* throughYou() { // the mesh: bent down, one hand on it, the coat catches
    yield* step(G + 1.5, 26.62, 1.62, -0.12, INN, 1.1); const onMesh = () => holding(edge(0.62, 0.12), V(-0.42, 0.88, -0.2), V(0.25, 0.1, 0.96), true); let last = -1;
    yield* lasts(3.5, (t) => {
      const on = (s, fn) => { if (last < s && t >= s) fn(); }; on(0.1, () => { grab('R', onMesh, 0.45); }); on(0.55, () => { now.ring = -0.05; now.rung = 0; audio.street.spring(flap.position, 0.6); }); on(1.5, () => grab('R', null, 0.4)); on(1.62, () => { audio.street.tear(null); now.ring = 0.07; now.rung = 0; audio.street.spring(flap.position, 0.8); }); on(2.05, () => audio.street.tear(null)); last = t; f.t = t;
      carry(track(t, [[0.35, G + 1.42], [1.62, G - 0.1], [2, G - 0.14], [3.4, LANDED.B.x]]), INN - track(t, [[0, 0], [0.75, 0.68], [2.3, 0.68], [3.2, 0]]), track(t, [[0.3, 26.62], [1.7, 26.7], [3.4, LANDED.B.z]]), track(t, [[0, 1.62], [2.2, 1.6], [3.5, LANDED.B.yaw]]), track(t, [[0, -0.12], [0.8, -0.2], [1.66, -0.12], [1.78, -0.2], [2.1, -0.12], [3.3, 0.02]]), t < 1.6 || t > 2);
      player.jolt.roll = 0.028 * span(1.62, 1.75, t) * (1 - span(1.95, 2.25, t));
    });
    player.jolt.roll = 0; arrived();
  }
  function* pushYou() { // the gate of the deliveries has stopped half way: the last bit is yours
    yield* step(G + 0.75, 39.02, 1.5, -0.08, INN, 1.3); const onLeaf = () => { const p = leaf(2.36, 0.03).setY(1.36), n = leaf(2.36, 1).sub(leaf(2.36)); return holding(p, V(-0.45, 0.55, -0.5), n, true); }; let last = -1; const from = now.ajar;
    yield* lasts(3.6, (t) => {
      const on = (s, fn) => { if (last < s && t >= s) fn(); }; on(0.15, () => grab('R', onLeaf, 0.45)); on(0.85, () => { audio.street.hinge(side.position); audio.street.scrape(leaf(2), 0.9); }); on(2.2, () => grab('R', null, 0.4)); last = t; f.t = t;
      now.ajar = mix(from, 1, track(t, [[0.8, 0], [1.2, 0.3], [1.35, 0.34], [1.9, 1]]));
      carry(track(t, [[0.1, G + 0.75], [0.9, G - 0.12], [1.25, G - 0.16], [2.1, G - 0.62], [3.5, LANDED.C.x]]), INN, track(t, [[0.1, 39.02], [1.2, 39], [2.1, 39.18], [3.5, LANDED.C.z]]), track(t, [[0, 1.5], [0.9, 1.36], [1.9, 1.42], [3.4, LANDED.C.yaw]]), track(t, [[0, -0.08], [0.8, -0.2], [2, -0.12], [3.2, 0.02]]), true);
    });
    arrived();
  }

  // the front door of the hotel: your hand on the golden knob, the leaf resists, gives; snow comes down from the lintel; over the threshold into the dark. then() = you are in
  const ENTRY = hotel.doors[0];
  function* throughDoor(then) {
    const D = T.street.door, p = player.state, a0 = ENTRY.rotation.y, x = DOORS.x - 0.4, z = DOORS.z + 0.82, away2 = Math.hypot(p.x - x, p.z - z); let on = false, last = -1;
    const knob = () => ENTRY.localToWorld(V(1.2, 1.35, 0.17)), onKnob = () => { const k = knob(), d = k.clone().sub(eye), far = d.length(); if (far > 0.86) k.copy(eye).addScaledVector(d, 0.86 / far).y -= 0.1 * Math.min(1, far - 0.86); return holding(k, V(-0.5, 0.62, -0.6), V(0.42, 0.74, 0.52), true); };
    carry(p.x, INN, p.z, p.yaw, p.pitch, true); grab('R', onKnob, 0.4); yield* step(x, z, -0.05, -0.12, INN, Math.max(1.5, away2 / 0.9)); yield* till(() => HAND.R.t >= D.grab, 1);
    audio.file('klamka', knob(), { wet: 0.1 }) || audio.street.click(knob()); yield* lasts(0.24);
    yield* lasts(D.stuck + D.open, (t) => {
      const does = (s, fn) => { if (last < s && t >= s) fn(); };
      does(0, () => { audio.file('drzwi-skrzyp', knob(), { wet: 0.35 }) || audio.street.hinge(knob()); audio.street.scrape(knob(), 0.5); }); does(D.stuck * 0.5, () => { for (let i = 0; i < 20; i++) puff(V(DOORS.x + (Math.random() - 0.5) * 2.7, 3.25 + Math.random() * 0.2, DOORS.z + 0.1 + Math.random() * 0.3), 0, 0, 0.9, 1.1, 0.6 + Math.random()); }); does(D.stuck, () => audio.street.scrape(knob(), 0.9));
      does(D.stuck + D.open * 0.55, () => grab('R', null, 0.35)); does(D.stuck + D.open * 0.6, () => { for (let i = 0; i < 8; i++) puff(V(x + (Math.random() - 0.5) * 1.4, 1 + Math.random(), DOORS.z - 1.4 - Math.random()), 0, 0, 0.25, 2, 0.02); }); does(D.stuck + D.open * 0.62, () => then(false)); last = t; f.t = t;
      const k = t - D.stuck; ENTRY.rotation.y = a0 + (t < D.stuck ? 0.09 * span(0, D.stuck * 0.6, t) : 0.09 + 1.2 * ease(clamp(k / (D.open * 0.8))) ** 1.15);
      carry(x + 0.12 * span(0.3, D.open, k), INN, z - track(k, [[-D.stuck, 0], [0, 0.1], [D.open * 0.35, 0.34], [D.open, 2]]), -0.05 * (1 - span(0, 1, k)), -0.12 + 0.1 * span(0, D.open, k), k > 0.1);
    });
    then(true);
  }

  // ---------- the bag comes along ----------
  const owner = () => crew().find((c) => c.id === bagOwner(crew().map((q) => q.id)));
  function* hands2(c, s, from, to2) { yield* lasts(s, (t) => { const k = span(0, s, t); c.hands = { L: [from.L.clone().lerp(to2.L, k), 1], R: [from.R.clone().lerp(to2.R, k), 1] }; }); } // both hands from one place to another
  const pair = (x, y, z) => ({ L: V(x - 0.17, y, z), R: V(x + 0.17, y, z) }), mirror = (p) => ({ L: p.R, R: p.L }); // under the bag, for somebody who faces the gate from the street; from inside: the other way round
  // over the gate: b lifts it from the street, c sits astride and swings it over, h takes it from below
  function* underIt(b, c, X) {
    const x = X - 0.32; if (bag.holder && bag.holder !== b) yield* till(() => !bag.holder, 4);
    if (!bag.holder) { const g = bag.at; yield* walk(b, [[g.x - 0.05, g.z + 0.42, g]], 5); yield* bag.take(b, 'L', 0.7); }
    yield* walk(b, [[x, Z + 0.62, { x, z: Z - 3 }]], 6); yield* torch(b, false); yield* till(() => f.seat || !c.act, 14); own1(b); b.y = OUT; b.yaw = 0;
    const reachUp = Math.min(2.02, 2 * b.fig.height / 1.75), p0 = { L: b.fig.palmAt('L', V()), R: b.fig.palmAt('R', V()) }, chest = pair(x, 1.05, Z + 0.28), up = pair(x, reachUp, Z + 0.3);
    yield* lasts(0.4, (t) => { const k = span(0, 0.4, t); b.hands = { L: [p0.L.clone().lerp(chest.L, k), k], R: [p0.R.clone().lerp(chest.R, k), k] }; b.load = { side: 'L', k: 1 - k }; }); b.load = null; bag.to({ c: b, over: true });
    yield* hands2(b, 0.85, chest, up); f.lifted = true; yield* till(() => bag.holder !== b, 6); yield* lasts(0.4, (t) => { const q = 1 - span(0, 0.4, t); for (const s of ['L', 'R']) b.hands[s] = [b.hands[s][0], q]; }); free(b); b.zone = 'road';
  }
  function* swing(c, X) { // astride on the gate, the face to the west: the left hand is the one outside
    const x = X - 0.32, rail = V(X - 0.1, TOP, 0.02 + Z), on = (L, R) => { c.hands = { L: [L, 1], R: [R, 1] }; }; f.seat = c; yield* till(() => f.lifted, 14); if (!f.lifted) return;
    const h0 = { L: c.hands.L[0].clone(), R: c.hands.R[0].clone() }, bow0 = c.bow, B = () => bag.mesh.position.clone().add(V(0, 0.31, 0)), move = function* (s, a, b, arc = 0) { yield* lasts(s, (t) => { const k = span(0, s, t), p = a.clone().lerp(b, k); p.y += Math.sin(k * Math.PI) * arc; on(p, h0.R); }); };
    if (c.held) c.held.L = false; yield* lasts(0.45, (t) => { const k = span(0, 0.45, t); c.bow = mix(bow0, 0.85, k); on(h0.L.clone().lerp(B(), k), h0.R); });
    bag.to({ c, side: 'L' }); const g = B(), top = V(x, 2.96, Z), low = V(x, 2.36, Z - 0.3); c.bow = 0.85; yield* move(0.55, g, top); audio.street.rattle(top); yield* move(0.6, top, low); f.lowered = true; yield* till(() => bag.holder !== c, 6);
    yield* lasts(0.4, (t) => { const k = span(0, 0.4, t); c.bow = mix(0.85, bow0, k); on(low.clone().lerp(h0.L, k), h0.R); }); if (c.held) c.held.L = true; yield* till(() => f.clear, 3);
  }
  function* below(h, X) { // inside, under them
    const x = X - 0.32; yield* till(() => f.seat, 25); if (!f.seat) return; h.waits = false; h.zone = 'grounds'; yield* walk(h, [[x, Z - 0.62, { x, z: Z + 3 }]], 6); yield* torch(h, false); own1(h); h.y = INN; h.yaw = Math.PI;
    const up = mirror(pair(x, Math.min(2.1, 1.92 * h.fig.height / 1.75 + 0.1), Z - 0.32)), chest = mirror(pair(x, 1.1, Z - 0.34)), rest = { L: h.fig.palmAt('L', V()), R: h.fig.palmAt('R', V()) }; yield* till(() => f.lifted, 12);
    yield* lasts(0.6, (t) => { const k = span(0, 0.6, t); h.hands = { L: [rest.L.clone().lerp(up.L, k), k], R: [rest.R.clone().lerp(up.R, k), k] }; }); yield* till(() => f.lowered, 6); bag.to({ c: h, over: true });
    yield* hands2(h, 0.7, up, chest); bag.to({ c: h, side: 'L' }); yield* lasts(0.4, (t) => { const q = 1 - span(0, 0.4, t); for (const s of ['L', 'R']) h.hands[s] = [h.hands[s][0], q]; h.load = { side: 'L', k: 1 - q }; }); free(h); h.zone = 'grounds'; h.load = { side: 'L', k: 1 };
    f.clear = true; yield* walk(h, [[x - 0.95, Z - 1.5, { x: X, z: Z }]], 4); go(torch(h, true)); yield* give();
  }
  function* give() { // whoever has brought it in gives it back to its owner
    const a = bag.holder, b = owner(); if (!a || a === b) { if (a) { a.goal = null; a.free = false; a.zone = null; } return; } a.free = b.free = true; const face = () => { a.goal = { x: a.x, z: a.z, face: b }; }; face();
    yield* till(() => !b.act && b.busy !== 'own' && b.y === INN && (!b.zone || b.zone === 'grounds') && (f.way !== 'B' || b.x < G - 0.6), 20); b.free = true; b.zone = 'grounds';
    yield* till(() => { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1; face(); b.goal = { x: a.x + (dx / d) * 0.72, z: a.z + (dz / d) * 0.72, face: a }; return d < 0.95 && b.v < 0.35; }, 7);
    if (Math.hypot(a.x - b.x, a.z - b.z) < 1.3) yield* bag.pass(a, b); for (const c of [a, b]) { c.goal = null; c.free = false; c.zone = null; }
  }

  // ---------- A ----------
  function* first(c) { // the one who goes first (flag hurt)
    c.zone = 'road'; if (bag.holder) { const h = bag.holder; yield* bag.put(h, { x: h.x + 0.35, y: h.y, z: h.z + 0.1, yaw: 0.3 }); h.busy = null; } // from a cassette: it is still in the hand
    yield* walk(c, [[LANES[0], Z + 0.5, { x: LANES[0], z: Z - 3 }]], 5);
    yield* climb(c, LANES[0], { cut: true }); c.stay = true; c.zone = 'grounds';
    yield* walk(c, [[KNEE.x, KNEE.z, { x: KNEE.x, z: Z + 3 }]], 5); yield* ankle(c);
    go((function* () { yield* below(c, LANES[1]); if (!c.torch) go(torch(c, true)); c.stay = false; if (!bag.holder || bag.holder !== c) { free(c); c.goal = c.face = null; c.free = c.waits = false; if (!f?.on) c.zone = null; } })()); // stays near the gate until the bag is over
  }
  function* ankle(c) { // on the left knee, both hands round the right ankle, until you are over as well
    own1(c); c.y = INN; const foot = at(c, 0.12, 0, -0.32), knee = at(c, -0.12, 0.03, 0.34), hold = [at(c, 0.03, 0.2, -0.27), at(c, 0.19, 0.17, -0.25)];
    const down = (q, t = 0) => { c.low = 0.4 * q; c.bow = 0.66 * q + 0.03 * Math.sin(t * 2.3) * q; c.nod = 0.35 * q; c.feet = q ? { R: [foot, q, 0.35], L: [knee, q, 0, true] } : null; c.hands = q ? { L: [hold[0], q], R: [hold[1], q] } : null; };
    yield* lasts(0.7, (t) => down(span(0, 0.7, t))); f.down = f.still = true; let s = 0; yield* till((dt) => { down(1, s += dt); return !f?.on; }, 60); yield* lasts(0.8, (t) => down(1 - span(0, 0.8, t))); free(c); c.nod = 0; c.zone = 'grounds';
  }
  const pairOf = (hurt) => { const others = crew().filter((c) => c !== hurt), old = others.find((c) => c.id === 'zbyszek'); return { boost: !!old, order: old ? [old, others.find((c) => c !== old)] : others }; };
  function* closer(hurt) { // while everybody looks up at the first one: the other two come nearer, and the bag with them
    yield* till(() => hurt.act === 'climb', 9); const list = pairOf(hurt).order, face = { x: LANES[0], z: Z }, g = bag.at; list.forEach((c) => { c.zone = 'road'; }); if (!g || g.c) return;
    const far = (c) => Math.hypot(c.x - g.x, c.z - g.z), b = far(list[0]) < far(list[1]) ? list[0] : list[1], a = list.find((c) => c !== b), spot = (c) => (c === list[0] ? [29.35, 58.55, face] : [28.75, 57.6, face]);
    go(walk(a, [spot(a)])); yield* walk(b, [[g.x + ((b.x - g.x) / (far(b) || 1)) * 0.42, g.z + ((b.z - g.z) / (far(b) || 1)) * 0.42, g]], 6); yield* bag.take(b, 'L'); yield* walk(b, [[29.5, 57.45, { x: 29.7, z: Z }]], 8); yield* bag.put(b, { x: 30, y: OUT, z: 57.02, yaw: 0.25 }); yield* walk(b, [spot(b)], 4);
  }
  const lane = () => LANES.slice().reverse().find((x) => !crew().some((c) => c.lane === x) && near(x, Z - 0.66) > 1.05); // is there room to come down behind the gate?
  function* rest(hurt) {
    let { order, boost } = pairOf(hurt); order.forEach((c) => { c.zone = 'road'; });
    yield* till(() => f.t > 0.2); yield* till(() => !bag.holder, 6);
    for (const c of order) {
      const one = c === order[0]; let X; if (!one) yield* till(() => bag.holder !== c, 20); yield* till(() => (X = lane()), 25); X ??= LANES[1]; c.lane = X; // the last one where you have climbed, if you have gone on: the other lane is still taken
      go((function* () { c.look = null; yield* walk(c, [[X, Z + 0.55, { x: X, z: Z - 3 }]], 6); yield* climb(c, X, { wait: () => near(X, Z - 0.66) > 0.8, astride: one ? () => swing(c, X) : null }); c.lane = null; })());
      if (one) { if (boost) { boost = false; yield* lift(order[1], c); } yield* underIt(order[1], c, X); }
    }
  }
  function* lift(b, c) { // “give granddad a leg up”: both hands under him until he is on the upper rail
    yield* torch(b, false); yield* walk(b, [[c.lane, Z + 1.35, c]], 5); yield* till(() => c.act === 'climb', 4); own1(b); b.y = OUT; let k = 0;
    yield* till((dt) => { k = Math.min(1, k + dt * 5); const up = clamp((c.y + c.up - OUT) / 1.1), z = Z + mix(1.02, 0.92, up); const go = clamp(z - b.z, -dt * 1.2, dt * 1.2); b.z += go; b.walked += Math.abs(go); b.yaw += wrap(0 - b.yaw) * Math.min(1, dt * 9); b.bow = 0.32 * (1 - up) * k; b.low = 0.18 * (1 - up) * k; b.look = c; b.hands = { L: [V(c.x - 0.13, Math.min(1.9, c.y + c.up + 0.84), c.z + 0.13), k], R: [V(c.x + 0.13, Math.min(1.9, c.y + c.up + 0.84), c.z + 0.13), k] }; return c.y + c.up > 1.12; }, 6);
    const h = b.hands; yield* lasts(0.35, (t) => { const q = 1 - t / 0.35; b.hands = { L: [h.L[0], q], R: [h.R[0], q] }; b.bow *= q; b.low *= q; }); free(b); b.zone = 'road'; b.look = null;
  }

  // ---------- B ----------
  const DIR = V(-0.94, 0, -0.34).normalize(), ACROSS = V(0.34, 0, -0.94).normalize(); // which way the cutters point; to the right hand
  function tool(tip, open) { const pivot = tip.clone().addScaledVector(DIR, -0.055 * BIG), a = 0.03 + 0.2 * open; cutters.forEach((m, i) => { const s = i ? -1 : 1, x = ACROSS.clone().multiplyScalar(s), y = DIR.clone(); m.visible = true; m.position.copy(pivot); m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a)); }); return [-1, 1].map((s) => pivot.clone().addScaledVector(DIR, -0.2 * BIG).addScaledVector(ACROSS, s * BIG * (0.045 + 0.19 * open * 0.42))); }
  function* cutting(c) {
    own1(c); c.y = INN; c.zone = 'side'; c.look = V(G, 0.7, H1); const n = S().cuts, s1 = S().cut, base = { x: c.x, z: c.z }, wire = (i) => V(G + 0.004, 0.3 + (i / (n - 1)) * 1.24, H1 - 0.03), kneel = (l) => { c.low = l; const q = clamp((l - 0.12) / 0.2); c.feet = q ? { L: [at({ ...c, up: 0 }, -0.13, 0, -0.24), q, 0.25], R: [at({ ...c, up: 0 }, 0.12, 0.03, 0.4), q, 0, true] } : null; };
    let tip = at(c, 0.05, 0.85, -0.4), open = 0;
    // down on one knee, the torch away, the cutters out
    yield* lasts(0.75, (t) => { kneel(0.42 * span(0, 0.7, t)); c.bow = 0.35 * span(0, 0.7, t); const k = span(0, 0.22, t); c.hands = { R: [belt(c), k * (1 - span(0.45, 0.75, t))] }; if (t > 0.24 && c.torch) { c.torch = false; audio.street.click(c); } if (t > 0.3) { c.fist = true; tip = belt(c).lerp(wire(0).add(V(0.12, 0.04, 0.05)), span(0.38, 0.75, t)); const h = tool(tip, 0.2); c.hands = { R: [h[1], 1], L: [h[0], span(0.42, 0.72, t)] }; } });
    for (let i = 0; i < n; i++) {
      const a = tip.clone(), b = wire(i), low0 = c.low, low1 = clamp(0.42 - ((b.y - 0.3) * 0.42) / 0.75, 0, 0.42), bow0 = c.bow, bow1 = mix(0.42, 0.16, i / (n - 1)); let snapped = false;
      yield* lasts(s1, (t) => {
        const q = t / s1, m = span(0, 0.42, q); tip = a.clone().lerp(b, m); tip.x += Math.sin(m * Math.PI) * 0.05; open = q < 0.42 ? span(0, 0.36, q) : q < 0.7 ? 1 - 0.55 * span(0.42, 0.52, q) - 0.45 * span(0.6, 0.7, q) : 0.35 * span(0.8, 1, q);
        kneel(mix(low0, low1, m)); c.bow = mix(bow0, bow1, m) + 0.05 * span(0.42, 0.7, q) * (1 - span(0.7, 0.85, q)); const h = tool(tip, open); c.hands = { L: [h[0], 1], R: [h[1], 1] };
        if (q > 0.7 && !snapped) { snapped = true; audio.street.snip(b); now.wires[i] = 0; if (i === n - 1) now.wires[LAST - 1] = 0; now.cut = (i + 1) / n; now.ring = 0.02; now.rung = 0; }
      });
    }
    // the cutters away; both hands into the edge of the mesh, and back with it: it gives, springs, gives
    const h0 = c.hands, e0 = [edge(1, 0.3), edge(1, -0.05)]; yield* lasts(0.55, (t) => { const b = span(0, 0.28, t); if (t < 0.3) { tip = tip.lerp(belt(c), 0.25); const h = tool(tip, 0.1); c.hands = { R: [h[1], 1], L: [h0.L[0].clone().lerp(e0[0], span(0, 0.35, t)), 1] }; } else { cutters.forEach((m) => { m.visible = false; }); c.hands = { R: [belt(c).lerp(e0[1], span(0.3, 0.55, t)), 1], L: [e0[0], 1] }; } kneel(c.low * (1 - b)); c.bow = mix(c.bow, 0.2, b); });
    cutters.forEach((m) => { m.visible = false; }); c.act = 'mesh'; c.held = { mesh: true };
    const hold = (k) => { const a = now.bend * 1.6, e = edge(1, 0.1), r = V(Math.sin(a), 0, Math.cos(a)), n2 = V(Math.cos(a), 0, -Math.sin(a)), x = e.x + r.x * 0.12 + n2.x * 0.42, z = e.z + r.z * 0.12 + n2.z * 0.42, b = k; const nx = mix(base.x, x, b), nz = mix(base.z, z, b), d = Math.hypot(nx - c.x, nz - c.z); c.walked -= d; c.gait += (Math.min(0.5, d * 14) - c.gait) * 0.2; c.x = nx; c.z = nz; const to = Math.atan2(c.x - e.x, c.z - e.z); c.yaw += wrap(to - c.yaw) * 0.3; c.hands = { L: [edge(1, 0.3), 1], R: [edge(1, -0.05), 1] }; c.fist = true; };
    go(step(G + 2.5, 26.3, 1.95, -0.2, INN, 0.9)); // you take a step back: the mesh comes your way
    audio.street.spring(flap.position); let half2 = false; yield* lasts(1.7, (t) => { now.bend = track(t, [[0, 0], [0.55, 0.42], [0.8, 0.33], [1.45, 1.05], [1.7, 1]]); c.bow = 0.2 + 0.22 * span(0.1, 0.5, t) * (1 - span(1.3, 1.7, t)); if (t > 0.8 && !half2) { half2 = true; audio.street.spring(flap.position, 1.2); audio.street.scrape(c, 0.5); } hold(span(0, 0.5, t)); });
    now.ring = 0.05; now.rung = 0; c.bow = 0.12; f.still = true; f.open = true;
    yield* till(() => { hold(1); return f.passed; }, 60); // holds it for all of you
    c.act = c.held = null; now.ring = 0.12; now.rung = 0; audio.street.spring(flap.position); yield* lasts(0.3, (t) => { const q = 1 - t / 0.3; for (const s of ['L', 'R']) c.hands[s] = [c.hands[s][0], q]; }); free(c); c.zone = 'side'; go(torch(c, true)); yield* duck(c);
  }
  function* duck(c) { c.zone = 'side'; yield* walk(c, [...(c.x > G + 1.4 ? [[G + 1.7, 26.75]] : []), [G + 0.7, 26.72], [G - 0.85, 27.15], [G - 1.45, 27.95]], 6); inside(c); }

  // the bag through the hole: the first of them stands inside already, the second hands it in and comes after it
  function* holeAfter(list) {
    const [a, b] = list; list.forEach((c) => { c.zone = 'side'; });
    go((function* () { yield* lasts(0.6); const g = bag.at; if (!g || g.c) return; yield* walk(b, [[G + 3.1, 27.3], [g.x + 0.42, g.z + 0.05, g]], 5); yield* bag.take(b, 'L'); yield* walk(b, [[G + 1.35, 27.85, { x: G - 2, z: 26.72 }]], 4); yield* till(() => a.x < G + 0.35, 20); yield* walk(b, [[G + 0.72, 26.72, { x: G - 2, z: 26.72 }]], 6); b.ready = true; })()); // behind you already: the bag in the hand
    go((function* () { yield* till(() => f.t > 1.7, 12); if (f.on) yield* walk(a, [[G + 1.8, 27.05, { x: G - 2, z: 26.72 }]], 4); })()); // …and the next one stands ready behind you
    yield* till(() => player.state.x < G - 0.8 && player.carry === null || !f.on, 20); list.forEach((c) => { c.look = null; });
    a.free = true; yield* walk(a, [[G + 1.7, 26.75], [G + 0.7, 26.72], [G - 0.7, 26.85, { x: G + 2, z: 26.75 }]], 7); a.y = INN; yield* till(() => b.ready, 14); b.ready = false;
    if (bag.holder === b) yield* bag.pass(b, a, 'L', V(G + 0.02, 0.74, 26.78)); go((function* () { yield* walk(a, [[G - 2, 28.3, { x: G, z: 27 }]], 5); a.zone = null; yield* give(); })()); yield* lasts(0.7); yield* duck(b); f.passed = true;
  }

  // ---------- C ----------
  function* picking(c) {
    own1(c); c.y = INN; c.zone = 'side'; const u = V(c.x - LOCK.x, 0, c.z - LOCK.z).normalize(), r = V(u.z, 0, -u.x), key = LOCK.clone().add(V(0.04, -0.05, 0.02)); let out = 0;
    const spots = (t) => { const j = (a, b, k) => Math.sin(t * a + b) * k + Math.sin(t * a * 1.7 + b * 2) * k * 0.6, R = key.clone().addScaledVector(u, 0.16).addScaledVector(r, 0.035).add(V(0, 0.015 + j(9, 0, 0.007), 0)).addScaledVector(r, j(7, 1, 0.006)), L = key.clone().addScaledVector(u, 0.15).addScaledVector(r, -0.045).add(V(0, -0.035 + j(3, 2, 0.003), 0)); return { R, L }; };
    const hold = (t, k, picks = true) => { const { R, L } = spots(t); const chest = { R: at(c, 0.1, 1.08, -0.26), L: at(c, -0.1, 1.05, -0.26) }; R.lerp(chest.R, 1 - k); L.lerp(chest.L, 1 - k); c.hands = { R: [R, 1], L: [L, 1] }; now.picks = picks ? [R, L].map((h, i) => { const tip = key.clone().lerp(h.clone().addScaledVector(u, -0.15), 1 - k); return [h.clone().addScaledVector(u, 0.02), h.clone().lerp(tip, 0.55).add(V(0, i ? -0.008 : 0.012, 0)), tip]; }) : null; };
    c.act = 'lock'; c.look = LOCK; yield* torch(c, false); yield* lasts(0.5, (t) => { const k = span(0, 0.5, t); c.low = 0.14 * k; c.bow = 0.42 * k; hold(0, k, t > 0.12); }); audio.street.pick(LOCK);
    let t = 0; yield* till((dt) => { t += dt; hold(time, 1); if (t > 2.1) { t = 0; audio.street.pick(LOCK); } return f.unlock; }, 40);
    // the wires are out of it and away already; only then does it give, by itself
    yield* lasts(0.55, (s) => { const k = 1 - span(0, 0.5, s); hold(time, k, s < 0.42); c.bow = 0.42 - 0.2 * (1 - k); }); now.picks = null; const h = c.hands; yield* lasts(0.5, (s) => { const q = 1 - span(0, 0.45, s); c.hands = { L: [h.L[0], q], R: [h.R[0], q] }; c.low = 0.14 * q; c.bow = 0.22 * q; }); c.hands = null; c.act = null; c.look = LOCK;
    yield* lasts(0.35); audio.street.click(LOCK); yield* lasts(0.3, (s) => { now.slip = 0.3 * span(0, 0.12, s); }); const low = LOCK.clone().setY(0.25); for (const q of crew()) q.look = low; yield* lasts(0.4, (s) => { now.fall = s / 0.4; }); audio.street.step(low); f.fell = true; free(c);
    yield* till(() => f.push === false, 20); yield* lasts(2); c.look = null;
    // the shoulder against the gate: it moves, stops, moves, pushes the snow in front of it, and stays half open
    const spot = () => leaf(2.02, 0.4), a0 = spot(); yield* walk(c, [[a0.x, a0.z, { x: a0.x, z: a0.z + 3 }]], 4); yield* till(() => f.push, 20); own1(c); c.y = INN; const from = { x: c.x, z: c.z, yaw: c.yaw }; c.act = 'gate'; let last = -1;
    yield* lasts(2.75, (s) => { const on = (x, fn) => { if (last < x && s >= x) fn(); }; on(0.4, () => { audio.street.rattle(side.position); }); on(0.6, () => { audio.street.hinge(side.position); audio.street.scrape(leaf(2), 0.5); }); on(1.25, () => audio.street.scrape(leaf(2), 0.4)); on(1.75, () => { audio.street.hinge(side.position); audio.street.scrape(leaf(2), 0.8); }); on(2.4, () => audio.street.land(leaf(2))); last = s;
      now.ajar = track(s, [[0.4, 0], [0.5, 0.02], [0.58, 0.015], [1.05, 0.2], [1.25, 0.21], [1.6, 0.36], [1.8, 0.37], [2.4, 0.64], [2.6, 0.62]]); const p = spot(), b = span(0, 0.35, s), yaw = Math.PI - now.ajar * 0.62, d = Math.hypot(p.x - c.x, p.z - c.z); c.walked += d; c.gait += (Math.min(0.45, d * 26) - c.gait) * 0.2; c.x = mix(from.x, p.x, b); c.z = mix(from.z, p.z, b); c.yaw = from.yaw + wrap(yaw - from.yaw) * b; c.push = 0.8 * span(0.05, 0.4, s) * (1 - span(2.45, 2.75, s)); });
    c.act = null; free(c); c.zone = 'side'; go(torch(c, true)); f.still = true; f.open = true;
    yield* walk(c, [[G - 0.35, 39.15], [G - 1.6, 39.75], [G - 3.2, 41.4, { x: G - 1, z: 39.4 }]], 6); if (f?.on) { c.zone = 'grounds'; c.waits = true; } else inside(c);
  }
  function* bringIt(c) { yield* till(() => bag.holder === c, 25); yield* till(() => !c.zone, 12); yield* give(); } // whoever opened the gate had no hand for it
  function* slip(c) { c.zone = 'side'; const g = bag.at; if (g && !g.c) { yield* walk(c, [[g.x + 0.05, g.z - 0.42, g]], 5); yield* bag.take(c, 'L'); } yield* walk(c, [[G + 0.8, 39.05], [G - 0.15, 39.08], [G - 0.95, 39.6], [G - 1.15, 40.9]], 6); inside(c); }
  // whoever holds the light: at the hands of the one who works, now and then over the shoulder
  function* watcher(c, spot) { while (f?.on) { c.look = f.open ? null : spot; yield* lasts(1.6 + Math.random()); if (f.way === 'C' && !f.open) { c.look = V(c.x + 6, 1.5, c.z + 3 + Math.random() * 3); yield* lasts(0.9); } } c.look = null; }
  function* after(list, how, gone) { list.forEach((c) => { c.zone = 'side'; }); yield* till(() => player.state.x < G - 0.8 && player.carry === null || !f.on, 20); list.forEach((c) => { c.look = null; }); for (const c of list) { go(how(c)); yield* till(() => c.x < G - 0.5 || !c.zone, 8); } yield* till(() => list.every((c) => !c.zone || c.x < G - 0.6), 8); gone?.(); }

  let time = 0;
  const people = () => { const w = crew().find((c) => c.id === o.s.worker) || crew()[0]; return [w, ...crew().filter((c) => c !== w)]; };
  const start = (way) => { f = { way, on: true, still: false, t: 0 }; o.s.entry = way; };
  const ACTS = {
    climb(hurt) { start('A'); bleed(false); const c = f.hurt = hurt; o.crew.forEach((q) => { q.look = q === c ? null : c; q.face = q === c ? null : { x: LANES[0], z: Z }; }); go(first(c)); go(closer(c)); { const p = player.state; go(step(30.75, 59.1, -0.32, 0.12, 0, Math.max(1.2, Math.hypot(p.x - 30.75, p.z - 59.1) / 4))); } /* four seconds at most, from wherever you are */ },
    caught() { f.still = !!f.down; const q = player.carry; go(lasts(1.2, (t) => { if (player.carry) { const e = span(0, 1.2, t); carry(mix(q.x, 30.15, e), q.y, mix(q.z, 58.1, e), mix(q.yaw, -0.16, e), mix(q.pitch, -0.25, e), true); } })); }, // up to the bars, your eyes go down with them
    door(then) { f = Object.assign(f || { way: o.s.entry, still: true, t: 0, open: true }, { on: true }); go(throughDoor(then)); },
    over() { f.still = false; f.over = true; for (const q of crew()) q.look = null; go((function* () { yield* lasts(0.2); yield* overYou(); })()); go(rest(f.hurt)); },
    land() { f.still = !f.on; },
    cut() { start('B'); const [c, h] = people(); go(cutting(c)); go(watcher(h, V(G + 0.1, 0.9, H1))); },
    through() { f.still = false; const [c, ...others] = people(); if (f.way === 'B') { go(throughYou()); go(holeAfter(others)); } else { go(pushYou()); go(after(others, slip)); if (!bag.holder) go(bringIt(others[0])); } void c; },
    pick() { start('C'); const [c, h] = people(); go(picking(c)); go(watcher(h, LOCK)); },
    unlock() { f.unlock = true; },
    go() { f.push = false; }, // to the gate, while somebody is still talking
    push() { f.still = false; f.push = true; },
  };

  return {
    shown() { if (f) f.snag = null; }, acts: ACTS, marks, KNEE: V(KNEE.x, 0.4, KNEE.z + 0.3), meshes: [flap, side, drift, lock, blood, wires, ...cutters], flap, side, lock, blood, WATCH,
    get snag() { return f?.snag; }, get on() { return !!f?.on; }, get acting() { return !!f; }, get still() { return !f || f.still; }, // on: the scene holds you; the cassette remembers only that you are at the gate
    get allIn() { return !o || o.crew.every((c) => !c.zone || (c.act === 'climb' && c.z < Z)); },
    // where they stand beside the fence when a scene there begins: whoever works, whoever holds the light, the third one looks about
    places(way) { return way === 'B' ? [{ x: G + 0.46, z: H1 + 0.24, face: { x: G, z: H1 - 0.05 } }, { x: G + 1.25, z: 28.75, face: { x: G + 0.1, z: H1 } }, { x: G + 3.1, z: 24.9, face: { x: G + 6, z: 20 } }] : [{ x: G + 0.5, z: LOCK.z + 0.44, face: LOCK }, { x: G + 1.3, z: 40.75, face: LOCK }, { x: G + 3.1, z: 37.1, face: { x: G + 6, z: 34 } }]; },
    spot: (way) => (way === 'B' ? { x: G + 0.8, z: 29.4, yaw: 0.3 } : { x: G + 0.75, z: 41.6, yaw: 0.4 }), // where the bag stands meanwhile, if nobody has a hand for it
    enter(place) { this.stop(); o = place; },
    stop() { tasks = []; f = null; now.picks = null; cutters.forEach((m) => { m.visible = false; }); lamp.copy(candles[0]); how.copy(candles[1]); if (o) { for (const c of o.crew) { free(c); c.zone = c.lane = c.act = c.held = null; c.waits = c.stay = false; c.torch = true; } if (player.carry) { player.carry = null; player.jolt.roll = 0; } arms.hide(); } for (const q in HAND) HAND[q].to = HAND[q].cur = null; },
    leave() { this.stop(); o = null; },
    update(dt) {
      if (!o || !dt) return; time += dt; const old = tasks; tasks = []; for (const g of old) { if (!o || !f) return; if (!g.next(dt).done) tasks.push(g); }
      if (!f) return; const busy = now.rung < 2 || f.on || tasks.length; now.rung += dt; for (let i = 0; i < LAST; i++) if (now.wires[i] >= 0) now.wires[i] += dt; if (busy) draw();
      if (f.way !== 'A') { const lit = f.open ? 0 : 1; f.lamp = (f.lamp ?? 0) + (lit - (f.lamp ?? 0)) * Math.min(1, dt * 3); const w = people()[0], h = w.hands?.R?.[0]; if (h) (f.lampAt ??= h.clone()).lerp(h, Math.min(1, dt * 6)); if (f.lamp > 0.01 && f.lampAt) { lamp.set(f.lampAt.x + 0.35, f.lampAt.y + 0.25, f.lampAt.z + 0.3, S().torch * f.lamp); how.set(1, 0.86, 0.62, 0); } else { lamp.copy(candles[0]); how.copy(candles[1]); } }
    },
    hands,
    // how far through the low hole somebody is: bent down under the upper wire
    ducks: (c) => (o && now.bend > 0.5 && c.z > H0 - 0.6 && c.z < H1 + 0.7 ? 1 - span(0.45, 1.25, Math.abs(c.x - G)) : 0),
    get state() { return { on: !!f?.on, way: f?.way, still: !f || f.still, t: f?.t ?? 0, ...now, picks: !!now.picks, wires: now.wires.filter((t) => t >= 0).length, cutters: cutters[0].visible, blood: blood.visible, lamp: lamp.w, tasks: tasks.length, hands: ['L', 'R'].filter((q) => arms.shown(q)), mine: f?.way === 'A' && !o.s.leaving ? ['L', 'R'].filter((q) => HAND[q].cur && !HAND[q].gone && HAND[q].t >= HAND[q].s).map((q) => +gap(arms.palm(q), LANES[0]).toFixed(3)) : [], theirs: o ? o.crew.filter((c) => c.act === 'climb' && c.held).flatMap((c) => ['L', 'R'].filter((q) => c.held[q]).map((q) => +gap(c.fig.palmAt(q, V()), c.held.X).toFixed(3))) : [] }; }, // tests
  };
  // metres from a hand to the nearest bar or rail of the gate
  function gap(p, X) { const bars = [-0.24, 0, 0.24].map((d) => Math.hypot(p.x - X - d, p.z - Z) + Math.max(0, p.y - 2.55)); return Math.max(0, Math.min(...bars, Math.hypot(p.y - 2.5, p.z - Z) - 0.02) - 0.02); }
}
