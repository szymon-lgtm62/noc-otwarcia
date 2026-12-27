import * as THREE from 'three';
import { T } from './tuning.js';
import { cyl, merge } from './props.js';
import { withBaked } from './light.js';
import { figureMap } from './figure.js';
import { cells } from './figuremaker.js';
import { createArms, FACES } from './arms.js';
import { buildLighter, LIGHTER } from './officemaker.js';
import { POSES, HELD, LIPS, G, carry, turn } from './office.js';

// The cigarette in the cellar (docs/AKT-1.md ch. 6 g–h): the same two hands, the same lighter and the same way of doing it as in the office and on the street.
// One clock, everything is a function of it (T.cellar.smoke): the cigarette between the lips, the left hand with the lighter, a flame; he sees the wall and holds the
// light towards it; somebody breathes on it; two more turns of the wheel, only sparks, and the hand begins to shake.
const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
const span = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); }, LONG = 0.078;
const DOWN = V(-0.002, -0.009, 0.016), MOUTH = { ...POSES.mouth, at: POSES.mouth.at.clone().add(DOWN) }, TEETH = LIPS.p.clone().add(DOWN); // lower than in the office: its end is out of the picture, where his lips are

export function* createSmoke({ scene, camera, glow }) {
  const K = T.cellar.smoke, F = FACES(), mat = withBaked(new THREE.MeshLambertMaterial({ map: yield* figureMap(), vertexColors: true })); yield;
  const arms = yield* createArms({ scene, material: mat, cloth: mat, own: [] }), C = cells(), add = (g) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = m.visible = false; scene.add(m); return m; };
  const lighter = add(buildLighter(F)), cig = add(merge([cyl(0.0042, 0.0042, LONG * 0.68, 8, C.white, { y: LONG * 0.66 }, '#efe8d6'), cyl(0.0043, 0.0043, LONG * 0.32, 8, C.white, { y: LONG * 0.16 }, '#d9822e'), cyl(0.0036, 0.0036, 0.001, 8, C.white, { y: LONG + 0.0002 }, '#5a3a1c')])); cig.material = mat.clone(); cig.material.onBeforeCompile = mat.onBeforeCompile; cig.material.customProgramCacheKey = mat.customProgramCacheKey; cig.material.emissive.set(0x2b2722); // white paper also in the dark yield; // from the lips forward
  const flame = new THREE.Group(); flame.visible = false; scene.add(flame);
  for (const [w, h, c, y] of [[0.2, 0.24, 0x3a1605, 0.012], [0.026, 0.072, 0xff8a26, 0.016], [0.0125, 0.042, 0xffe9b0, 0.008], [0.011, 0.012, 0x3a62ff, -0.01]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glow, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.y = y; m.renderOrder = 21; flame.add(m); }
  // the lighter in the left hand: near the cigarette, held out to the wall, out of sight. Measured from the eyes
  const how = turn(Y, X, V(0.12, 0.98, 0.1), V(0.86, -0.12, -0.5)), held = (p) => carry('lighter', V(...p), how, G.fist, 1), AT = [held(K.near), held(K.out)], LOW = { ...AT[0], at: AT[0].at.clone().add(V(-0.13, -0.24, 0.1)) };
  const GONE = { g: G.open, at: V(0.2, -0.36, -0.12), q: MOUTH.q }, q1 = new THREE.Quaternion(), p1 = V(), Q = { x: new THREE.Quaternion() }, look = new THREE.Quaternion();
  const world = (p) => ({ g: p.g, at: p.at.clone().applyQuaternion(camera.quaternion).add(camera.position), q: camera.quaternion.clone().multiply(p.q) });
  const between = (a, b, k) => ({ at: a.at.clone().lerp(b.at, k), q: a.q.clone().slerp(b.q, k), g: a.g.map((v, i) => mix(v, b.g[i], k)) });
  const api = {
    t: -1, fire: 0, lean: 0, get on() { return api.t >= 0; }, flame,
    get state() { return { t: api.t, lighter: lighter.visible, cig: cig.visible, left: arms.shown('L'), right: arms.shown('R'), gap: lighter.visible ? +arms.palm('L').distanceTo(lighter.getWorldPosition(V())).toFixed(3) : 0 }; }, // tests
    start() { api.t = 0; },
    stop() { api.t = -1; api.fire = api.lean = 0; arms.hide(); lighter.visible = cig.visible = flame.visible = false; },
    // time = for the flicker; t is moved on by cellar.js
    place(time) {
      const t = api.t; if (t < 0) return; camera.updateMatrixWorld(); look.setFromEuler(new THREE.Euler(0, camera.rotation.y, 0));
      // the right hand puts the cigarette between his lips, and takes it away again at the end
      const r = t < 3 ? span(0.1, 0.8, t) * (1 - span(0.95, 1.5, t)) : span(K.end - 1.15, K.end - 0.6, t) * (1 - span(K.end - 0.5, K.end, t)), taken = t < 0.9 || t > K.end - 0.55;
      if (r > 0.01) arms.show('R', world(between(GONE, MOUTH, r)), camera.position, look); else arms.hide('R');
      cig.visible = taken ? r > 0.01 : true;
      if (taken) { const m = world(between(GONE, MOUTH, r)); cig.position.copy(HELD.cig.p).applyQuaternion(m.q).add(m.at); cig.quaternion.copy(m.q).multiply(HELD.cig.q); }
      else { const s = span(K.blow, K.blow + 1, t) * (1 - span(K.end - 1, K.end - 0.6, t)) * 0.0012; cig.position.copy(TEETH).add(V(0, Math.sin(time * 41) * s, 0)).applyQuaternion(camera.quaternion).add(camera.position); cig.quaternion.setFromUnitVectors(Y, LIPS.c).premultiply(camera.quaternion); } // his lips shake, too
      // the left hand
      const up = span(0.85, 1.75, t) * (1 - span(K.end - 1.1, K.end - 0.45, t)), hand = between(LOW, between(AT[0], AT[1], span(K.light + 0.8, K.light + 1.6, t)), up), fear = span(K.blow + 0.3, K.spark + 0.8, t);
      if (up > 0.01) {
        const shake = fear * K.shake; hand.at.add(p1.set(Math.sin(time * 53) + Math.sin(time * 37) * 0.7, Math.sin(time * 47 + 1) + Math.sin(time * 29) * 0.6, 0).multiplyScalar(shake)); hand.q.multiply(q1.setFromAxisAngle(X, Math.sin(time * 43) * shake * 9));
        const wheel = [K.light, K.spark, K.nothing].reduce((k, s) => k + Math.sin(clamp((t - s + 0.06) / 0.16) * Math.PI), 0); hand.g[19] += 0.3 * wheel; hand.g[20] += 0.35 * wheel; hand.q.multiply(q1.setFromAxisAngle(X, -0.05 * wheel)); // the thumb on the wheel
        const m = world(hand); arms.show('L', m, camera.position, look);
        lighter.visible = true; lighter.position.copy(HELD.lighter.p).applyQuaternion(m.q).add(m.at); lighter.quaternion.copy(m.q).multiply(HELD.lighter.q);
      } else { arms.hide('L'); lighter.visible = false; }
      // the flame: up, a little restless; then it lies down flat, as from a breath right beside it, and is gone. Twice more only a spark
      const lit = t - K.light - 0.07, blown = t - K.blow; api.lean = span(0, 0.34, blown); api.fire = lit > 0 && blown < K.lying ? Math.min(1, lit * 14) * (1 - 0.6 * api.lean) * (blown > K.lying - 0.12 ? clamp((K.lying - blown) / 0.12) : 1) : 0;
      if ([K.spark, K.nothing].some((s) => t > s && t < s + 0.08)) { api.fire = 0.14; api.lean = 0.2; }
      flame.visible = api.fire > 0;
      if (flame.visible) {
        flame.position.copy(LIGHTER).applyQuaternion(lighter.quaternion).add(lighter.position); flame.position.y += 0.012; flame.quaternion.copy(camera.quaternion).multiply(Q.x.setFromAxisAngle(V(0, 0, 1), -api.lean * 1.45 + Math.sin(time * 9) * 0.04 * (1 - api.lean) + Math.sin(time * 31) * 0.12 * api.lean));
        const s = Math.min(1, 0.2 + api.fire * 2.5); flame.scale.set((1 - 0.3 * api.lean) * s, (0.9 + 0.12 * Math.sin(time * 14)) * (0.45 + 0.55 * api.fire) * (1 + 0.35 * api.lean) * s, 1);
      }
    },
  };
  return api;
}
