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
// One clock, everything is a function of it (T.cellar.smoke): the cigarette between the lips, the left hand with the lighter, the flame goes to it, he draws, its end glows, smoke; somebody blows the flame out;
// the ember stays, one more turn of the wheel gives only a spark; the ember shakes and is put out; when there is light again he takes the dead cigarette out of his mouth and throws it away.
const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0), Y = V(0, 1, 0), clamp = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k;
const span = (a, b, t) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); }, LONG = 0.078;
const DOWN = V(-0.002, -0.009, 0.016), MOUTH = { ...POSES.mouth, at: POSES.mouth.at.clone().add(DOWN) }, TEETH = LIPS.p.clone().add(DOWN); // lower than in the office: its end is out of the picture, where his lips are

export function* createSmoke({ scene, camera, glow }) {
  const K = T.cellar.smoke, F = FACES(), mat = withBaked(new THREE.MeshLambertMaterial({ map: yield* figureMap(), vertexColors: true })); yield;
  const arms = yield* createArms({ scene, material: mat, cloth: mat, own: [] }), C = cells(), add = (g) => { const m = new THREE.Mesh(g, mat); m.frustumCulled = m.visible = false; scene.add(m); return m; };
  const lighter = add(buildLighter(F)), cig = add(merge([cyl(0.0042, 0.0042, LONG * 0.68, 8, C.white, { y: LONG * 0.66 }, '#efe8d6'), cyl(0.0043, 0.0043, LONG * 0.32, 8, C.white, { y: LONG * 0.16 }, '#d9822e'), cyl(0.0036, 0.0036, 0.001, 8, C.white, { y: LONG + 0.0002 }, '#5a3a1c')])); cig.material = mat.clone(); cig.material.onBeforeCompile = mat.onBeforeCompile; cig.material.customProgramCacheKey = mat.customProgramCacheKey; cig.material.emissive.set(0x2b2722); // white paper also in the dark yield; // from the lips forward
  const flame = new THREE.Group(); flame.visible = false; scene.add(flame);
  for (const [w, h, c, y] of [[0.2, 0.24, 0x3a1605, 0.012], [0.026, 0.072, 0xff8a26, 0.016], [0.0125, 0.042, 0xffe9b0, 0.008], [0.011, 0.012, 0x3a62ff, -0.01]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: glow, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.position.y = y; m.renderOrder = 21; flame.add(m); }
  const coal = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 7, 5), new THREE.MeshBasicMaterial({ color: 0xff5a1e, fog: false })), halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xff3a0c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  coal.visible = halo.visible = false; coal.renderOrder = halo.renderOrder = 21; scene.add(coal, halo);
  const PUFFS = 16, cloud = new THREE.BufferGeometry(), puffs = new THREE.Points(cloud, new THREE.PointsMaterial({ map: glow, size: 0.17, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })), seeds = Array.from({ length: PUFFS }, (_, i) => [i * 0.07, Math.sin(i * 12.9), Math.sin(i * 7.7), 0.42 + 0.3 * Math.abs(Math.sin(i * 4.1))]);
  for (const k of ['position', 'color']) cloud.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(PUFFS * 3), 3)); puffs.visible = puffs.frustumCulled = false; puffs.renderOrder = 22; scene.add(puffs);
  // the lighter in the left hand: near the cigarette, held out to the wall, out of sight. Measured from the eyes
  const how = turn(Y, X, V(0.12, 0.98, 0.1), V(0.86, -0.12, -0.5)), held = (p) => carry('lighter', V(...p), how, G.fist, 1), AT = [held(K.near), held(K.out)], LOW = { ...AT[0], at: AT[0].at.clone().add(V(-0.13, -0.24, 0.1)) };
  const GONE = { g: G.open, at: V(0.2, -0.36, -0.12), q: MOUTH.q }, q1 = new THREE.Quaternion(), p1 = V(), Q = { x: new THREE.Quaternion() }, look = new THREE.Quaternion();
  const world = (p) => ({ g: p.g, at: p.at.clone().applyQuaternion(camera.quaternion).add(camera.position), q: camera.quaternion.clone().multiply(p.q) });
  const between = (a, b, k) => ({ at: a.at.clone().lerp(b.at, k), q: a.q.clone().slerp(b.q, k), g: a.g.map((v, i) => mix(v, b.g[i], k)) });
  const END = K.claws[2] + K.lasts + K.still + 0.3 + K.close + K.stay, AWAY = END + 0.75; // he takes it out of his mouth; it flies
  let mouth = null, thrown = null; // where his mouth was as he breathed out; where the cigarette left his fingers
  const api = {
    t: -1, fire: 0, lean: 0, spark: 0, ember: 0, tip: V(), get on() { return api.t >= 0; }, flame,
    get state() { return { t: api.t, lighter: lighter.visible, cig: cig.visible, left: arms.shown('L'), right: arms.shown('R'), gap: lighter.visible ? +arms.palm('L').distanceTo(lighter.getWorldPosition(V())).toFixed(3) : 0 }; }, // tests
    start() { api.t = 0; mouth = thrown = null; },
    stop() { api.t = -1; api.fire = api.lean = api.spark = api.ember = 0; arms.hide(); lighter.visible = cig.visible = flame.visible = coal.visible = halo.visible = puffs.visible = false; },
    // time = for the flicker; t is moved on by cellar.js
    place(time) {
      const t = api.t; if (t < 0) return; camera.updateMatrixWorld(); look.setFromEuler(new THREE.Euler(0, camera.rotation.y, 0));
      // the right hand puts the cigarette between his lips, and takes it away again at the end
      const r = t < 3 ? span(0.1, 0.8, t) * (1 - span(0.95, 1.5, t)) : span(END, END + 0.5, t) * (1 - span(AWAY - 0.1, AWAY + 0.4, t)), taken = t < 0.9 || t > END + 0.55, scared = span(K.claws[1], K.pinch, t);
      if (r > 0.01) arms.show('R', world(between(GONE, MOUTH, r)), camera.position, look); else arms.hide('R');
      cig.visible = taken ? r > 0.01 : true;
      if (t > AWAY) { // thrown away: forwards, and down to the floor
        thrown ??= { p: cig.position.clone(), v: V(0.35, 0.5, -1.7).applyQuaternion(look), q: cig.quaternion.clone() }; const s = t - AWAY;
        cig.visible = true; cig.position.copy(thrown.p).addScaledVector(thrown.v, s); cig.position.y -= 4.9 * s * s; cig.quaternion.copy(thrown.q).multiply(q1.setFromAxisAngle(X, s * 11));
      } else if (taken) { const m = world(between(GONE, MOUTH, r)); cig.position.copy(HELD.cig.p).applyQuaternion(m.q).add(m.at); cig.quaternion.copy(m.q).multiply(HELD.cig.q); }
      else { const s = (span(K.blow, K.blow + 1, t) + 2.2 * scared) * 0.001; cig.position.copy(TEETH).add(V(Math.sin(time * 33) * s * 0.6, Math.sin(time * 41) * s, 0)).applyQuaternion(camera.quaternion).add(camera.position); cig.quaternion.setFromUnitVectors(Y, LIPS.c).premultiply(camera.quaternion); } // his lips shake, too
      // the left hand
      const up = span(0.85, 1.75, t) * (1 - span(K.pinch + 0.05, K.pinch + 0.6, t)), hand = between(LOW, between(AT[0], AT[1], span(K.spark - 0.7, K.spark - 0.1, t)), up), fear = span(K.blow + 0.3, K.spark + 0.8, t); api.tip.set(0, LONG, 0).applyQuaternion(cig.quaternion).add(cig.position);
      if (up > 0.01) {
        const shake = fear * K.shake; hand.at.add(p1.set(Math.sin(time * 53) + Math.sin(time * 37) * 0.7, Math.sin(time * 47 + 1) + Math.sin(time * 29) * 0.6, 0).multiplyScalar(shake)); hand.q.multiply(q1.setFromAxisAngle(X, Math.sin(time * 43) * shake * 9));
        const wheel = [K.light, K.spark].reduce((k, s) => k + Math.sin(clamp((t - s + 0.06) / 0.16) * Math.PI), 0); hand.g[19] += 0.3 * wheel; hand.g[20] += 0.35 * wheel; hand.q.multiply(q1.setFromAxisAngle(X, -0.05 * wheel)); // the thumb on the wheel
        const m = world(hand), to = span(...K.touch, t) * (1 - span(K.drag[1] - 0.2, K.drag[1] + 0.5, t)); // the flame goes to the end of the cigarette
        if (to > 0) m.at.addScaledVector(p1.copy(LIGHTER).applyQuaternion(HELD.lighter.q).add(HELD.lighter.p).applyQuaternion(m.q).add(m.at).sub(api.tip).negate().add(V(0, -0.024, 0)), to);
        arms.show('L', m, camera.position, look);
        lighter.visible = true; lighter.position.copy(HELD.lighter.p).applyQuaternion(m.q).add(m.at); lighter.quaternion.copy(m.q).multiply(HELD.lighter.q);
      } else { arms.hide('L'); lighter.visible = false; }
      // the flame: up, a little restless; then it lies down flat, as from a breath right beside it, and is gone. Twice more only a spark
      const lit = t - K.light - 0.07, blown = t - K.blow; api.lean = span(0, 0.34, blown); api.fire = lit > 0 && blown < K.lying ? Math.min(1, lit * 14) * (1 - 0.6 * api.lean) * (blown > K.lying - 0.12 ? clamp((K.lying - blown) / 0.12) : 1) : 0;
      if (t > K.spark && t < K.spark + 0.08) { api.fire = 0.14; api.lean = 0.2; }
      api.spark = t > K.spark ? clamp(1 - (t - K.spark) / 0.16) : 0;
      // the ember: bright while he draws, then a red point, until somebody puts it out
      api.ember = span(K.touch[1] - 0.1, K.drag[0] + 0.7, t) * (1 - 0.62 * span(K.drag[1], K.drag[1] + 1.4, t)) * (1 - clamp((t - K.pinch) / 0.12)) * (0.93 + 0.07 * Math.sin(time * 2.3) + 0.12 * scared * Math.sin(time * 27));
      coal.visible = halo.visible = api.ember > 0.01;
      if (coal.visible) { coal.position.copy(api.tip); halo.position.copy(api.tip); coal.material.color.setRGB(Math.min(1, 0.35 + api.ember), 0.3 * api.ember, 0.05 * api.ember); halo.scale.setScalar(0.012 + 0.055 * api.ember ** 1.5); halo.material.opacity = Math.min(1, 0.4 + 0.6 * api.ember); }
      // the smoke he breathes out, as long as there is light on it
      const out = t - K.exhale; puffs.visible = out > 0 && out < 3.4;
      if (puffs.visible) {
        mouth ??= { p: V(0.01, -0.07, -0.16).applyQuaternion(camera.quaternion).add(camera.position), q: camera.quaternion.clone() }; const P = cloud.attributes.position, C2 = cloud.attributes.color;
        seeds.forEach(([late, side, up2, fast], i) => { const u = out - late, w = (1 - Math.exp(-1.3 * Math.max(0, u))) / 1.3, v = u < 0 ? 0 : clamp(u * 5) * clamp(1 - u / 2.6) * 0.1 * (0.06 + 0.94 * api.fire); p1.set((side * 0.34 + 0.05) * w, (0.14 + 0.24 * up2) * w, -fast * w).applyQuaternion(mouth.q).add(mouth.p); P.setXYZ(i, p1.x, p1.y, p1.z); C2.setXYZ(i, v, v, v * 0.95); });
        P.needsUpdate = C2.needsUpdate = true;
      }
      flame.visible = api.fire > 0;
      if (flame.visible) {
        flame.position.copy(LIGHTER).applyQuaternion(lighter.quaternion).add(lighter.position); flame.position.y += 0.012; flame.quaternion.copy(camera.quaternion).multiply(Q.x.setFromAxisAngle(V(0, 0, 1), -api.lean * 1.45 + Math.sin(time * 9) * 0.04 * (1 - api.lean) + Math.sin(time * 31) * 0.12 * api.lean));
        const s = Math.min(1, 0.2 + api.fire * 2.5); flame.scale.set((1 - 0.3 * api.lean) * s, (0.9 + 0.12 * Math.sin(time * 14)) * (0.45 + 0.55 * api.fire) * (1 + 0.35 * api.lean) * s, 1);
      }
    },
  };
  return api;
}
