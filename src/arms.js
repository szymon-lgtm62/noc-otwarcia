import * as THREE from 'three';
import { makeArm, buildArm, buildSleeve, grip, ELBOW, WRIST } from './officemaker.js';
import { G, turn } from './office.js';
import { cells } from './figuremaker.js';

// The player's own two arms on the street: the hands of the office with the sleeve of a winter coat. Used by the lighter (lighter.js) and the fence (fence.js).
const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0), Z = V(0, 0, 1), mix = (a, b, k) => a + (b - a) * k;
export const FACES = () => { const C = cells(); return { skin: C.skin, knit: C.wool, plain: C.white, plastic: C.white, tint: '#e4cfc4', nails: '#ffe6d6', wool: '#4d5145' }; };
export const GRIPS = {
  open: G.open, reach: G.reach,
  bar: grip([[0.86, 1.3, 0.7], [0.9, 1.34, 0.72], [0.94, 1.34, 0.72], [1.02, 1.34, 0.72]], [0.03, 0, -0.02, -0.04], [0.3, 0.62, -0.78], [0.5, 0.75]), // closed round a bar as thick as a thumb
  flat: grip([[0.12, 0.18, 0.1], [0.14, 0.2, 0.12], [0.16, 0.22, 0.12], [0.2, 0.24, 0.14]], [0.12, 0.02, -0.06, -0.14], [0.75, 0.6, -0.3], [0.1, 0.2]), // pushing
};
const BAR = V(0, 0.094, -0.03), FLAT = V(0, 0.07, -0.02); // in the hand: the middle of a bar it holds; the middle of the palm

export function* createArms({ scene, material, cloth, own, sides = 'RL', wool }) { // wool: a sleeve of another colour
  const F = { ...FACES(), ...(wool && { wool }) }, geo = (g) => (own.push(g), g), sleeveG = geo(buildSleeve(F)); yield;
  const arms = {}; for (const [q, side] of [['R', 1], ['L', -1]].filter(([q]) => sides.includes(q))) { const arm = makeArm(geo(buildArm(F, side)), material, side), sleeve = new THREE.Mesh(sleeveG, cloth); own.push(arm.mesh.skeleton); arms[q] = { side, arm, sleeve }; for (const m of [arm.mesh, sleeve]) { m.visible = m.castShadow = m.receiveShadow = false; m.frustumCulled = false; scene.add(m); } yield; }
  const p = V(), end = V();
  return {
    meshes: Object.values(arms).flatMap((a) => [a.arm.mesh, a.sleeve]),
    shown: (q) => arms[q].arm.mesh.visible,
    hide(q) { for (const k of q ? [q] : Object.keys(arms)) arms[k].arm.mesh.visible = arms[k].sleeve.visible = false; },
    // at = the wrist, q = how the hand is turned (y to the fingertips, z = its back), g = the fingers; eye, look = where the head is and which way the body faces: the sleeve goes to the shoulder.
    // Or, for somebody else's arm: shoulder = where it is, w = how the forearm is bent at the wrist, size = of the whole hand
    show(which, { at, q, g, w, size = 1, shoulder }, eye, look) {
      const { side, arm, sleeve } = arms[which]; arm.mesh.visible = sleeve.visible = true;
      arm.mesh.position.copy(at); arm.mesh.quaternion.copy(q); arm.mesh.scale.setScalar(size); arm.set(g); p.copy(ELBOW); if (w) { arm.mesh.skeleton.bones[15].quaternion.copy(w); p.sub(WRIST).applyQuaternion(w).add(WRIST); }
      p.multiplyScalar(size).applyQuaternion(q).add(at); (shoulder ? end.copy(shoulder) : end.set(0.2 * side, -0.3, 0.05).applyQuaternion(look).add(eye)).sub(p); sleeve.position.copy(p); sleeve.scale.set(size, Math.max(0.05, end.length()), size); sleeve.quaternion.setFromUnitVectors(p.set(0, -1, 0), end.normalize());
    },
    palm(which, out = V()) { const m = arms[which].arm.mesh; return out.copy(BAR).applyQuaternion(m.quaternion).add(m.position); }, // tests: where a held bar goes through the hand
  };
}
// a pose: the hand closed round a bar (or laid flat on something) at the point p; dir = where the fingers point, back = where the back of the hand looks
export const holding = (p, dir, back, flat = false) => { const q = turn(Y, Z, dir, back); return { at: p.clone().sub((flat ? FLAT : BAR).clone().applyQuaternion(q)), q, g: flat ? GRIPS.flat : GRIPS.bar }; };
// from one pose to another: the fingers open on the way, the hand comes off towards you (away) and does not slide along
export const between = (a, b, k, away) => {
  if (k <= 0) return a; if (k >= 1) return b; const e = k * k * (3 - 2 * k), up = Math.sin(k * Math.PI);
  return { at: a.at.clone().lerp(b.at, e).addScaledVector(away, up * 0.05), q: a.q.clone().slerp(b.q, e), g: a.g.map((v, i) => mix(mix(v, b.g[i], e), GRIPS.open[i], Math.min(1, up * 1.4))) };
};
