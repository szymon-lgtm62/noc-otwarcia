import * as THREE from 'three';
import { T } from './tuning.js';
import { cyl, merge } from './props.js';
import { makeArm, buildArm, buildSleeve, buildLighter, grip, ELBOW, LIGHTER } from './officemaker.js';
import { G, turn } from './office.js';
import { cells } from './figuremaker.js';

// The lighter on the street (docs/ulica/ULICA-I-PLOT.md ch. 5): it goes from your hand into theirs, lights a cigarette and comes back; the cigarette is smoked on the way.
// One clock, everything is a function of it: 'come' (they walk up to you, a cigarette out of the pocket) → 'do' (AT below) → the cigarette alone.
const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1), clamp = (v) => Math.max(0, Math.min(1, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const span = (a, b, t) => ease(clamp((t - a) / (b - a)));
const HELD = { p: V(-0.018, 0.074, -0.031), q: turn(Y, Z, V(-1, 0.12, 0), V(0, 0.2, -1)) }; // the lighter in your fist: standing up beside the forefinger
const SHUT = grip([[0.95, 1.3, 0.75], [1.25, 1.5, 1.0], [1.4, 1.55, 1.05], [1.5, 1.55, 1.05]], [0.03, 0, -0.02, -0.04], [0.52, 0.72, -0.62], [0.1, 0.62]); // the three lower fingers folded into the palm
const SHOULDER = V(0.2, -0.3, 0.05), LONG = 0.066; // from the eyes; how long the cigarette is
// seconds from the moment they stand in front of you
const AT = { take: 0.5, taken: 0.68, mouth: [0.72, 1.32], spark: [1.35, 1.69], flame: [1.77, 3.1], ember: [2.15, 2.7], back: [3.0, 3.55], give: 3.62, given: 3.8, down: [3.9, 4.5], end: 4.55, say: 3.45 };

export function* createFire({ scene, people, cloth, uniforms, own, player, audio, allowed, puff }) {
  const C = cells(), F = { skin: C.skin, knit: C.wool, plain: C.white, plastic: C.white, tint: '#e4cfc4', nails: '#ffe6d6', wool: '#4d5145' }; // the sleeve of his coat: as in the hotel
  yield;
  const geo = (g) => (own.push(g), g), arm = makeArm(geo(buildArm(F, 1)), people, 1); own.push(arm.mesh.skeleton); yield;
  const mesh = (g) => { const m = new THREE.Mesh(geo(g), cloth); m.frustumCulled = false; return m; }, sleeve = mesh(buildSleeve(F)), lighter = mesh(buildLighter(F));
  const cig = mesh(merge([cyl(0.0046, 0.0046, LONG * 0.68, 7, C.white, { y: LONG * 0.16 }, '#f2ecdc'), cyl(0.0048, 0.0048, LONG * 0.32, 7, C.white, { y: -LONG * 0.34 }, '#b0733a')])), all = [arm.mesh, sleeve, lighter, cig];
  all.forEach((m) => { m.visible = false; m.castShadow = m.receiveShadow = false; scene.add(m); });
  const last = uniforms.lampAt.value.length - 1, lamp = uniforms.lampAt.value[last], how = uniforms.lampHow.value[last], candles = [lamp.clone(), how.clone()]; // the flame borrows the light of the candles: they are out of sight round the corner. ponytail: one flame at a time, no light of its own

  let f = null, smoke = null; // f = the lighter goes round; smoke = the cigarette: { c: who, at: 'lips' | 'hand' | 'snow', … }
  const p1 = V(), p2 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const lips = (c, p, q) => { const h = c.fig.bones.head; c.fig.mouthAt(p); q.setFromUnitVectors(Y, V(0.12, -0.22, -1).normalize()).premultiply(h.getWorldQuaternion(new THREE.Quaternion())); return p.addScaledVector(V(0, 1, 0).applyQuaternion(q), LONG * 0.42); };
  const fingers = (c, p, q) => { c.fig.fingersAt(p); q.setFromUnitVectors(Y, V(0.15, 0.35, -1).normalize()).premultiply(c.fig.mesh.quaternion); return p; };
  const tip = (out) => out.set(0, LONG / 2, 0).applyQuaternion(cig.quaternion).add(cig.position);
  const side = (c, x, y, z) => V(x, y, z).multiplyScalar(c.fig.height / 1.75).applyQuaternion(c.fig.mesh.quaternion).add(c.fig.mesh.position); // a place measured from their feet

  // your arm: up = 0 out of sight … 1 held out to them; grip = 0 closed round the lighter … 1 open
  function mine(up, open) {
    const on = up > 0.001; arm.mesh.visible = sleeve.visible = on; if (!on) return;
    const { fwd, right, eye, meet } = f, q = turn(Y, Z, fwd.clone().multiplyScalar(0.86).add(V(0, 0.3, 0)).addScaledVector(right, -0.36), right.clone().multiplyScalar(0.9).add(V(0, 0.32, 0)).addScaledVector(fwd, 0.2));
    const at = meet.clone().sub(HELD.p.clone().applyQuaternion(q)), low = eye.clone().addScaledVector(fwd, 0.26).addScaledVector(right, 0.3).add(V(0, -0.72, 0)); at.lerpVectors(low, at, up); at.y += Math.sin(up * Math.PI) * 0.03;
    arm.mesh.position.copy(at); arm.mesh.quaternion.copy(q); arm.set(SHUT.map((v, i) => mix(v, G.reach[i], open)));
    const a = sleeve.position.copy(ELBOW).applyQuaternion(q).add(at), end = SHOULDER.clone().applyQuaternion(f.turn).add(eye).sub(a); sleeve.scale.set(1, Math.max(0.05, end.length()), 1); sleeve.quaternion.setFromUnitVectors(V(0, -1, 0), end.normalize());
  }
  const free = () => { lamp.copy(candles[0]); how.copy(candles[1]); };

  return {
    meshes: all, get holding() { return !!f; }, get still() { return !f || f.t >= AT.say; }, get who() { return f?.c || null; }, get smoker() { return smoke?.c || null; },
    get state() { return { on: !!f, t: f?.t ?? -1, holder: !f ? 'pocket' : f.with, hand: arm.mesh.visible, lighter: lighter.visible, flame: f?.flame || 0, cig: smoke ? smoke.at : null, shown: cig.visible, heat: smoke?.heat || 0 }; }, // tests
    // c: whoever has asked. They come to you wherever you look, as long as one can stand there
    give(c) {
      smoke = null; const p = player.state, to = Math.atan2(p.x - c.x, p.z - c.z), off = Math.atan2(Math.sin(to - p.yaw), Math.cos(to - p.yaw)); let yaw = p.yaw + Math.max(-0.5, Math.min(0.5, off));
      const R = T.street.lighter.reach, spot = (a) => ({ x: p.x - Math.sin(a) * R, z: p.z - Math.cos(a) * R }); for (const a of [yaw, to, 0, 1, 2, 3, 4, 5]) if (allowed(spot(a).x, spot(a).z)) { yaw = a; break; }
      f = { c, t: -1, come: 0, up: 0, with: 'me', flame: 0, yaw, set: false }; c.goal = { ...spot(yaw), face: p }; c.look = 'you';
    },
    aim() { // you have stopped: from here on nothing of it moves with your head
      const p = player.state; f.turn = new THREE.Quaternion().setFromAxisAngle(Y, f.yaw); f.fwd = V(0, 0, -1).applyQuaternion(f.turn); f.right = V(1, 0, 0).applyQuaternion(f.turn); f.eye = V(p.x, p.y + T.eyeHeight, p.z);
      f.meet = f.eye.clone().addScaledVector(f.fwd, T.street.lighter.far).add(V(0, -T.street.lighter.low, 0)); f.set = true;
    },
    // before the people are posed: where their hands have to be
    update(dt) {
      if (f) {
        const c = f.c, p = player.state, d = Math.hypot(c.goal.x - c.x, c.goal.z - c.z); if (!f.set && Math.hypot(p.vx, p.vz) < 0.05) { this.aim(); Object.assign(c.goal, { x: f.eye.x + f.fwd.x * T.street.lighter.reach, z: f.eye.z + f.fwd.z * T.street.lighter.reach }); player.lookAt({ x: c.goal.x, y: p.y + 1.42, z: c.goal.z }, 0.9); }
        const near = f.set && d < 1.6;
        if (f.t < 0) { // they come; a cigarette out of the pocket and between the lips
          f.come += dt; const n = f.come; if (near) f.up = Math.min(1, f.up + dt / 0.6);
          if (n > 0.32 && !smoke) { smoke = { c, at: 'hand', k: 0, heat: 0, next: 0, drag: 0 }; }
          const pocket = side(c, -0.17, 0.92, -0.2), mouth = c.fig.mouthAt(p1).clone().add(side(c, -0.03, -0.045, -0.07)).sub(c.fig.mesh.position);
          c.hands = { L: [pocket.lerp(mouth, span(0.36, 0.78, n)), span(0, 0.3, n) * (1 - span(0.86, 1.2, n))] };
          if (smoke) smoke.k = span(0.7, 0.86, n);
          if (n > 0.86 && smoke) smoke.at = 'lips';
          if ((d < 0.2 && c.v < 0.45 && n > 1.2 && f.up === 1 && f.set) || (n > 10 && f.set)) { f.t = 0; f.up = 1; c.busy = 'lighter'; }
          f.open = 0;
        } else {
          const was = f.t, t = (f.t += dt), at = (s) => was < s && t >= s; let tipAt = null;
          f.up = t < 2 ? 1 - span(0.76, 1.25, t) : span(2.9, 3.5, t) * (1 - span(...AT.down, t)); f.open = t < AT.give ? span(0.58, 0.76, t) : 1 - span(AT.give, 3.86, t);
          f.with = t < AT.take || t >= AT.given ? 'me' : 'them'; f.pass = t < 2 ? span(AT.take, AT.taken, t) : 1 - span(AT.give, AT.given, t);
          lips(c, p1, q1); tipAt = V(0, LONG / 2, 0).applyQuaternion(q1).add(p1); f.tip = tipAt;
          const lit = tipAt.clone().add(V(0, -0.058, 0)), toMouth = span(...AT.mouth, t) * (1 - span(...AT.back, t)), R = f.meet.clone().add(V(0, 0.022, 0)).lerp(lit, toMouth); R.y -= Math.sin(toMouth * Math.PI) * 0.05;
          const cup = tipAt.clone().add(side(c, -0.065, -0.045, -0.035)).sub(c.fig.mesh.position), hold = tipAt.clone().add(side(c, -0.02, -0.055, 0.015)).sub(c.fig.mesh.position), low = side(c, -0.24, 1.02, -0.24);
          c.hands = { R: [R, span(0, 0.48, t) * (1 - span(3.84, 4.35, t))], L: [cup.lerp(hold, span(3.02, 3.26, t)).lerp(low, span(3.8, 4.45, t)), span(0.95, 1.4, t) * (1 - span(3.95, 4.5, t))] }; c.fist = f.pass > 0.5;
          smoke.at = t < 3.3 ? 'lips' : 'hand'; smoke.k = 1 - span(3.28, 3.42, t); smoke.heat = span(...AT.ember, t) * (1 + 0.7 * (1 - span(2.8, 3.4, t)));
          f.flame = t > AT.flame[0] && t < AT.flame[1] ? Math.min(1, (t - AT.flame[0]) * 7) * clamp((AT.flame[1] - t) * 9) : 0; f.spark = AT.spark.some((s) => t > s && t < s + 0.08);
          c.nod = 0.2 * span(1.1, 1.5, t) * (1 - span(2.9, 3.3, t));
          if (at(AT.spark[0])) audio.office.lighter();
          for (let i = 0; i < 5; i++) if (at(3.42 + i * 0.13)) puff(c.fig.mouthAt(p2), Math.sin(c.yaw + c.hy), Math.cos(c.yaw + c.hy), 0.36, 2.8); // the first smoke, together with the breath
          if (t >= AT.end) { c.busy = c.goal = c.hands = null; c.fist = false; c.look = null; c.nod = 0; smoke.next = T.street.lighter.drag[0]; f = null; free(); }
        }
        if (f?.flame && Math.hypot(f.eye.x - candles[0].x, f.eye.z - candles[0].z) > 40) { const w = 0.88 + Math.random() * 0.24; lamp.set(f.tip.x, f.tip.y + 0.03, f.tip.z, T.street.lighter.light * f.flame * w); how.set(1, 0.5, 0.16, 0); } else if (f) free();
      } else if (smoke && smoke.at === 'hand') { // on the way: up to the lips now and then, out in the snow before the corner
        const c = smoke.c, was = smoke.drag;
        if ((smoke.next -= dt) <= 0 && !smoke.drag && !smoke.end) smoke.drag = 0.001;
        if (smoke.drag) {
          const t = (smoke.drag += dt), k = span(0, 0.6, t) * (1 - span(1.5, 2.1, t)); lips(c, p1, q1); c.hands = { L: [p1.clone().add(side(c, -0.02, -0.055, 0.015)).sub(c.fig.mesh.position), k] }; smoke.k = span(0.45, 0.65, t) * (1 - span(1.45, 1.65, t)); smoke.heat = 1 + 0.8 * span(0.65, 1, t) * (1 - span(1.2, 1.6, t));
          for (let i = 0; i < 4; i++) if (was < 1.9 + i * 0.15 && t >= 1.9 + i * 0.15) puff(c.fig.mouthAt(p2), Math.sin(c.yaw + c.hy), Math.cos(c.yaw + c.hy), 0.45, 2.6);
          if (t > 2.6) { smoke.drag = 0; smoke.k = 0; c.hands = null; smoke.next = mix(...T.street.lighter.drag, Math.random()); }
        }
      }
    },
    sure() { if (smoke && !f) smoke.sure = true; }, // the scene is over
    out() { // dropped into the snow: it stays there
      if (!smoke || smoke.at !== 'hand' || smoke.drag || f) return false;
      const c = smoke.c; Object.assign(smoke, { at: 'snow', from: cig.position.clone(), q: cig.quaternion.clone(), t: 0, to: V(cig.position.x - Math.sin(c.yaw) * 0.12, c.y + 0.035, cig.position.z - Math.cos(c.yaw) * 0.12) }); return true;
    },
    // after they are posed: the things lie in the hands
    place(dt) {
      lighter.visible = !!f?.set && f.up + (f.pass || 0) > 0.001; mine(f?.set ? f.up : 0, f?.open || 0);
      if (lighter.visible) {
        const k = f.pass || 0; q1.copy(arm.mesh.quaternion).multiply(HELD.q); p1.copy(HELD.p).applyQuaternion(arm.mesh.quaternion).add(arm.mesh.position);
        if (k > 0) { q2.setFromAxisAngle(Y, f.c.yaw + 0.5).multiply(new THREE.Quaternion().setFromAxisAngle(Z, 0.16)); f.c.fig.handAt(p2).add(V(0, -0.028, 0)); if (k === 1 || !arm.mesh.visible) { p1.copy(p2); q1.copy(q2); } else { p1.lerp(p2, k); q1.slerp(q2, k); } }
        lighter.position.copy(p1); lighter.quaternion.copy(q1);
      }
      cig.visible = !!smoke; if (!smoke) return;
      if (smoke.at === 'snow') {
        if (smoke.t === undefined) return; smoke.t += dt; const k = clamp(smoke.t / 0.45); if (k < 1) { cig.position.lerpVectors(smoke.from, smoke.to, k); cig.position.y = mix(smoke.from.y, smoke.to.y, k * k); cig.quaternion.copy(smoke.q).multiply(q1.setFromAxisAngle(V(1, 0, 0), k * 5)); } else { cig.position.copy(smoke.to); cig.quaternion.setFromUnitVectors(Y, V(0.7, 0.35, 0.6).normalize()); }
        if (k === 1 && !smoke.hiss) { smoke.hiss = true; audio.street.hiss(smoke.to); } smoke.heat = 1 - span(0.45, 1.1, smoke.t);
        return;
      }
      fingers(smoke.c, p1, q1); if (smoke.k > 0) { lips(smoke.c, p2, q2); p1.lerp(p2, smoke.k); q1.slerp(q2, smoke.k); } cig.position.copy(p1); cig.quaternion.copy(q1);
    },
    // what glows of it: the flame on the lighter, the tip of the cigarette
    glow(put) {
      if (f?.flame || f?.spark) { p1.copy(LIGHTER).applyQuaternion(lighter.quaternion).add(lighter.position); const w = f.flame ? f.flame * (0.85 + Math.random() * 0.3) : 0; if (f.spark) put(p1.x, p1.y, p1.z, 0.035, 1, 0.75, 0.4, 0.9); if (w) { for (const [y, r, g, b, k, s] of [[0.004, 0.5, 0.6, 1, 0.5, 0.02], [0.012, 1, 0.8, 0.45, 1, 0.03], [0.022, 1, 0.66, 0.25, 0.9, 0.026], [0.032, 1, 0.5, 0.14, 0.7, 0.018]]) put(p1.x, p1.y + y * w, p1.z, s, r, g, b, k); put(p1.x, p1.y + 0.015, p1.z, 0.5, 1, 0.5, 0.16, 0.2 * w); } }
      if (smoke?.heat > 0.02) { tip(p1); put(p1.x, p1.y, p1.z, 0.02, 1, 0.42, 0.12, Math.min(1, smoke.heat)); put(p1.x, p1.y, p1.z, 0.1, 1, 0.3, 0.08, 0.28 * smoke.heat); }
    },
    // the cassette: nothing while the lighter goes round or its scene still goes on (it begins again), otherwise the cigarette in the hand or where it lies
    save: () => (!smoke?.sure || f ? undefined : smoke.at === 'snow' ? [+smoke.to.x.toFixed(2), +smoke.to.y.toFixed(3), +smoke.to.z.toFixed(2)] : 'hand'),
    load(d, c) {
      this.reset(); if (d === 'hand' && c) smoke = { c, at: 'hand', k: 0, heat: 1, next: T.street.lighter.drag[0], drag: 0, sure: true };
      if (Array.isArray(d) && d.length === 3 && d.every(Number.isFinite)) { smoke = { c, at: 'snow', heat: 0, sure: true, to: V(...d), t: 9, hiss: true, from: V(...d), q: new THREE.Quaternion() }; }
    },
    reset() { f = smoke = null; free(); all.forEach((m) => { m.visible = false; }); },
  };
}
