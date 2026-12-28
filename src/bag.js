import * as THREE from 'three';
import { T } from './tuning.js';
import { box, merge } from './props.js';

// The bag with the four cameras and the battery (docs/AKT-1.md ch. 3), on the street (street.js, fence.js) and in the hotel (hall.js). It is always in exactly one place:
// in somebody's hand, or lying somewhere. Whoever has it: createBag(mesh), then the stories below (function*, each yield waits for the next step of the game).
// People (c) are those of street.js and crew.js: x, y, z, yaw, fig; what the bag asks of their body: load, hands, low, bow, busy.
export const bagOwner = (ids) => ['zbyszek', 'magda'].find((id) => ids.includes(id)); // the tape recorder, the spray and the bag are theirs
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (k) => k * k * (3 - 2 * k), span = (a, b, t) => ease(clamp((t - a) / (b - a)));
const HIGH = 0.31; // from its bottom to the handles

// its bottom is at 0, it is long along z
export const bagShape = (cloth, metal, { x = 0, y = 0, z = 0 } = {}) => merge([box(0.3, 0.22, 0.56, cloth, { x, y: y + 0.11, z }, '#5c6048'), box(0.22, 0.05, 0.5, cloth, { x, y: y + 0.235, z }, '#484b3a'), box(0.03, 0.012, 0.44, metal, { x: x - 0.04, y: y + 0.264, z }, '#8c8c8c'), // canvas, a zip
  ...[-0.13, 0.13].map((dz) => box(0.315, 0.235, 0.035, cloth, { x, y: y + 0.12, z: z + dz }, '#211f1c')), ...[-0.06, 0.06].map((dx) => box(0.018, 0.018, 0.27, cloth, { x: x + dx, y: y + 0.31, z }, '#211f1c')), ...[-0.13, 0.13].flatMap((dz) => [-0.06, 0.06].map((dx) => box(0.018, 0.07, 0.018, cloth, { x: x + dx, y: y + 0.28, z: z + dz }, '#211f1c')))]);

export function* lasts(s, fn) { for (let t = 0; t < s;) { t += yield; fn?.(Math.min(t, s)); } }
export function* till(ok, max = 15) { for (let t = 0, dt = 0; !ok(dt) && t < max;) t += dt = yield; }

export function createBag(mesh, { sound = () => {} } = {}) {
  let at = null, tasks = [], k = 1, time = 0; // at = { c, side } in a hand | { x, y, z, yaw } lying | { c, over: true } on both hands held up; k = 0 … 1: how far it has come there from where it was
  const was = { p: V(), q: new THREE.Quaternion() }, p = V(), q = new THREE.Quaternion(), h = V(), tilt = new THREE.Quaternion(), X = V(1, 0, 0);
  const handle = (o = at) => V(o.x, o.y + HIGH, o.z);
  function where() { // where it has to be now
    if (!at.c) { q.setFromAxisAngle(UP, at.yaw); return p.set(at.x, at.y, at.z); }
    const { c, side } = at, f = c.fig, yaw = f.mesh.rotation.y;
    if (at.over) { f.palmAt('L', p); f.palmAt('R', h); q.setFromAxisAngle(UP, yaw + Math.PI / 2); return p.add(h).multiplyScalar(0.5).add(V(0, 0.02, 0)); }
    f.palmAt(side, h); // it hangs from the fingers and swings a little with every step
    q.setFromAxisAngle(UP, yaw + (at.turn || 0)).multiply(tilt.setFromAxisAngle(X, Math.sin((c.walked / f.stride) * Math.PI + 0.6) * T.bag.swing * Math.min(1, c.gait) + Math.sin(time * 1.3) * 0.01));
    return p.set(0, -HIGH + 0.02, 0).applyQuaternion(q).add(h);
  }
  // to another holder: from this moment on it belongs there; the last centimetres it glides
  function to(o) { was.p.copy(mesh.position); was.q.copy(mesh.quaternion); if (at?.c && at.c !== o.c) at.c.load = null; at = o; k = 0; }
  const stoop = (y) => clamp((0.72 - y) / 0.5); // how far one has to bend for a handle at this height over one's feet
  const bend = (c, b, lean = 0) => { c.bow = 0.62 * b + lean; c.low = 0.34 * b; }; // lean = over a counter: only the back
  const load = (c, side, v) => { c.load = v > 0 ? { side, k: v } : null; };
  const other = (c) => (c.hands ? { ...c.hands } : {}), reach = (c, side, point, v) => { c.hands = { ...other(c), [side]: [point, v] }; }, let_go = (c, side) => { const o = other(c); delete o[side]; c.hands = Object.keys(o).length ? o : null; };
  const stand = (c) => { c.busy = c.busy || 'bag'; c.v = c.vx = c.vz = 0; }, free = (c) => { if (c.busy === 'bag') c.busy = null; };

  const api = {
    mesh, get at() { return at; }, get busy() { return tasks.length > 0; }, get holder() { return at?.c || null; }, handle, to,
    go(g) { tasks.push(g); },
    // at once, without a story: what a cassette or a jump starts from
    set(o) { api.stop(); at = o; k = 1; if (o?.c) load(o.c, o.side, 1); mesh.visible = !!o; if (o) { where(); mesh.position.copy(p); mesh.quaternion.copy(q); } },
    stop() { tasks = []; if (at?.c) { bend(at.c, 0); free(at.c); } if (at?.c) at.c.load = null; },
    // somebody who stands beside it picks it up
    *take(c, side, hurry = 1) {
      stand(c); const o = at, b = stoop(o.y + HIGH - c.y), s = T.bag.take * hurry, grip = handle(o);
      const lean = o.lean || 0;
      yield* lasts(s, (t) => { bend(c, b * span(0, s, t), lean * span(0, s, t)); reach(c, side, grip, span(s * 0.15, s * 0.9, t)); });
      sound('lift', grip); to({ c, side });
      yield* lasts(s, (t) => { bend(c, b * (1 - span(0, s, t)), lean * (1 - span(0, s, t))); reach(c, side, grip.clone().lerp(c.fig.palmAt(side, V()), 0.5), 1 - span(0, s * 0.7, t)); load(c, side, span(0, s * 0.8, t)); });
      let_go(c, side); load(c, side, 1); bend(c, 0); free(c);
    },
    // …puts it down there: o = { x, y, z, yaw, lean }
    *put(c, o, hurry = 1) {
      stand(c); const side = at.side, b = stoop(o.y + HIGH - c.y), s = T.bag.take * hurry, grip = handle(o), from = c.fig.palmAt(side, V()), high = Math.max(0, o.y + HIGH + 0.1 - from.y);
      yield* lasts(s * 1.1, (t) => { const e = span(0, s * 1.1, t), way = from.clone().lerp(grip, e); way.y += Math.sin(e * Math.PI) * high * 0.35; bend(c, b * e, (o.lean || 0) * e); reach(c, side, way, span(0, s * 0.3, t)); load(c, side, 1 - e); });
      to(o); sound('down', grip);
      yield* lasts(s * 0.8, (t) => { const e = 1 - span(0, s * 0.8, t); bend(c, b * e, (o.lean || 0) * e); reach(c, side, grip, e); });
      let_go(c, side); load(c, side, 0); bend(c, 0); free(c);
    },
    // from hand to hand, between two who stand close to each other
    *pass(a, b, side = 'L', point = null) {
      stand(a); stand(b); const s = T.bag.pass, from = at.side, mid = () => point || V((a.x + b.x) / 2, Math.min(a.y, b.y) + 0.86, (a.z + b.z) / 2);
      yield* lasts(s, (t) => { reach(a, from, mid(), span(0, s, t)); reach(b, side, mid(), span(s * 0.2, s, t)); load(a, from, 1 - span(0, s, t)); for (const [c, d] of [[a, b], [b, a]]) if (c.fig && !point) c.yaw += Math.atan2(Math.sin(Math.atan2(c.x - d.x, c.z - d.z) - c.yaw), Math.cos(Math.atan2(c.x - d.x, c.z - d.z) - c.yaw)) * 0.12; });
      sound('lift', mid()); to({ c: b, side });
      yield* lasts(s, (t) => { reach(a, from, mid(), 1 - span(0, s * 0.8, t)); reach(b, side, mid(), 1 - span(0, s, t)); load(b, side, span(0, s, t)); });
      let_go(a, from); let_go(b, side); load(b, side, 1); free(a); free(b);
    },
    // before the people are posed
    update(dt) { if (!dt) return; time += dt; const old = tasks; tasks = []; for (const g of old) if (!g.next(dt).done) tasks.push(g); k = Math.min(1, k + dt / 0.22); },
    // …and after it
    place() { mesh.visible = !!at && at.c?.visible !== false; if (!mesh.visible) return; where(); if (k < 1) { const e = ease(k); p.lerpVectors(was.p, p, e); q.slerpQuaternions(was.q, q.clone(), e); } mesh.position.copy(p); mesh.quaternion.copy(q); },
    // tests: which place it is in, and how far from the hand that should hold it
    get state() { return { who: at?.c?.fig.id || (at ? 'down' : null), over: !!at?.over, side: at?.side, x: mesh.position.x, y: mesh.position.y, z: mesh.position.z, seen: mesh.visible, busy: tasks.length }; },
  };
  return api;
}
