import * as THREE from 'three';
import { PEOPLE } from './content/people.js';
import { BONES, NAMES, V, body, clamp, mix, figureMap, torchOnly } from './figuremaker.js';
import { bend } from './dollmaker.js';
import { log } from './log.js';

// The people of the crew, the same on the street (street.js) and in the hotel (crew.js): how they stand, walk and are afraid. What they are made of: figuremaker.js.
// One person = one mesh with bones = one draw call. Geometry and pictures are made once and kept for the whole game.
export { figureMap };

// How each one carries themselves:
//   stoop = the back bent forward, arms = what the arms do when nothing else, stride = metres of a step, swing = how far the legs go,
//   sway = how the weight rolls from leg to leg in walking, shift = seconds on one leg when standing, look = [seconds between glances, how far (radians)], breath = breaths a second, nerves = small jerks (0–1), cold = shivering (0–1)
const MANNER = {
  ewa: { stoop: 0.07, arms: 'huddle', stride: 0.6, swing: 0.4, sway: 0.7, shift: 5, look: [3.4, 0.22], breath: 0.3, nerves: 0.15, cold: 1 },
  magda: { stoop: 0.05, arms: 'restless', stride: 0.62, swing: 0.44, sway: 0.8, shift: 2.4, look: [1.3, 0.45], breath: 0.34, nerves: 1, cold: 0.2 },
  tomek: { stoop: 0.2, arms: 'pockets', stride: 0.76, swing: 0.44, sway: 1, shift: 6, look: [3, 0.25], breath: 0.26, nerves: 0.3, cold: 0.3 },
  zbyszek: { stoop: 0.08, arms: 'strap', stride: 0.62, swing: 0.36, sway: 1.7, shift: 9, look: [5.5, 0.3], breath: 0.2, nerves: 0, cold: 0 },
};
// Something that changes every so often and stays so in between: the same t gives the same answer (a recording on the monitor shows them again)
const chance = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const dart = (t, every, seed, quick = 0.3) => { const i = Math.floor(t / every), k = clamp((t / every - i) * every / quick, 0, 1); return mix(chance(i - 1 + seed), chance(i + seed), k * k * (3 - 2 * k)); };

// One person in a scene. material: a Lambert one with map: figureMap() and vertexColors
// PEOPLE[id].model = a real model: it takes the place of this one as soon as it has loaded; no such file: everything stays as it is. plain = never a model
export function makeFigure(id, material, plain = false) {
  const root = new THREE.Group(), mesh = new THREE.SkinnedMesh(body(id), material), b = {}, M = MANNER[id], k = PEOPLE[id].height / 1.75, seed = id.charCodeAt(0) * 3.7;
  for (const n of NAMES) { const [up, x, y, z] = BONES[n], q = (b[n] = new THREE.Bone()), u = up ? BONES[up] : [0, 0, 0, 0]; q.position.set(x - u[1], y - u[2], z - u[3]); (up ? b[up] : mesh).add(q); }
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(NAMES.map((n) => b[n])), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(V(0, 0.95, 0), 1.35);
  mesh.scale.setScalar(k); root.add(mesh);
  let real = null, gone = false, last = {};
  const rest = Object.fromEntries(NAMES.map((n) => [n, b[n].position.clone()]));
  // fwd = the upper arm forward, out = away from the body, bend = the elbow, turn = the forearm in front of the body
  const arm = (q, fwd, out, bend, turn = 0) => { const s = q === 'L' ? 1 : -1; b['arm' + q].rotation.set(fwd, 0, -s * out, 'XZY'); b['fore' + q].rotation.set(bend, 0, s * turn, 'XZY'); };
  // a hand goes to a point of the world, as far as the arm is long; k = how much of the way from what the arm does by itself
  const REST = { L: [V(-0.025, -0.28, 0.01).normalize(), V(0.001, -0.32, -0.014).normalize()], R: [V(0.025, -0.28, 0.01).normalize(), V(-0.001, -0.32, -0.014).normalize()] }, qa = new THREE.Quaternion(), qf = new THREE.Quaternion();
  const stretch = (q, p, k) => limb('arm' + q, 'fore' + q, 'torso', REST[q], 0.281, 0.32, [q === 'L' ? -0.7 : 0.7, -1, 0.35], p, k);
  // …and a foot: p = where the sole stands, out = how far the knee goes to the side instead of forward (0–1), down = the knee rests on the ground
  const LEG = [V(0, -0.42, -0.005).normalize(), V(0, -0.44, 0.011).normalize()], step = (q, p, k, out = 0, down = false) => limb('leg' + q, 'shin' + q, 'hips', LEG, 0.42, 0.44, down ? [0, -0.75, -0.65] : [(q === 'L' ? -1 : 1) * out, 0.1, -1 + out * 0.6], p.clone().add(V(0, 0.06, 0)), k);
  const limb = (up, low, from, rest, l1, l2, hint, p, k) => {
    if (!(k > 0)) return; b[from].updateWorldMatrix(true, false); const [a, e, h] = bend(b[up].position, b[from].worldToLocal(p.clone()), l1, l2, hint);
    qa.setFromUnitVectors(rest[0], e.clone().sub(a).normalize()); qf.setFromUnitVectors(rest[1], h.sub(e).normalize()); b[low].quaternion.slerp(qf.premultiply(qa.clone().invert()), k); b[up].quaternion.slerp(qa, k);
  };
  const api = {
    id, mesh: root, get bones() { return real?.bones || b; }, height: PEOPLE[id].height, stride: M.stride * k, get model() { return real && { clips: real.clips, faces: real.faces }; },
    // put a model on: the name of a file in public/assets/, or a list: the model and more files with one movement each
    async wear(file) {
      try {
        const { modelFigure } = await import('./model.js'), m = await modelFigure(id, [file].flat().map((f) => (import.meta.env?.BASE_URL ?? '/') + 'assets/' + f), material, { height: api.height, stride: api.stride, torch: new THREE.Mesh(torchOnly(), material) });
        if (gone) return m.dispose();
        m.pose(last); real?.dispose(); real = m; mesh.visible = false; root.add(m.mesh);
      } catch (e) { log('model', `${id}: nie ma albo nie działa ${file} (${e?.message || e}); zostaje postać z kodu`); }
    },
    // walked = metres, gait = 0 standing … 1 walking … 1.6 running, yaw / pitch of the head, talk = how open the mouth is (0–1), torch = lit and in the hand,
    // wave (0–1), t = time (breathing), aim = how high the torch points (radians), both = waves with both arms, fear = 0 calm … 1 terrified,
    // push = the right shoulder against something (0–1), reach = [forward, out]: the right arm stretched there (radians from hanging down),
    // hands = { L: [point, k], R: … }: a hand at a point of the world (k 0–1), whatever else the arm does; fist = the right one is closed round something;
    // load = { side, k }: something heavy hangs from that hand (0–1): the arm straight down, the body leans away from it
    // limp = the right ankle hurts (0–1): a short, quick step on it, the body falls over that side; standing, the weight stays on the left. torn = that trouser leg is torn
    // low = the hips so many metres lower, the knees bent; bow = bent forward (radians); feet = { L: [point, k, out, down], R: … }: a foot stands there (step() above)
    pose(how = {}) {
      last = how; if (real) { mesh.visible = false; return real.pose(how); } // (render.js shows everything for a moment while the hotel is prepared)
      const { walked = 0, gait = 0, yaw = 0, pitch = 0, talk = 0, torch = false, aim = -0.5, wave = 0, both = false, low = 0, bow = 0, feet = null, push = 0, reach = null, load: heavy = null, fear = 0, t = 0, still = false, hands = null, fist = false, limp = 0, torn = false } = how;
      const go = Math.min(1, gait), idle = (1 - go) * (1 - push), w0 = (walked / (M.stride * k)) * Math.PI, w = w0 - 0.5 * limp * Math.sin(w0), sore = limp * go * Math.max(0, -Math.cos(w)), a = M.swing * Math.min(1.5, gait) * (1 - fear * 0.15), sin = Math.sin(w), cos = Math.cos(w);
      // breathing: slow, in the shoulders and the chest; fear makes it quick and shallow
      const breath = (k) => Math.sin(t * Math.PI * 2 * M.breath * k + seed), air = mix(breath(1), breath(1.9), fear), shiver = (M.cold * 0.35 * (1 - fear) + fear) * (Math.sin(t * 47 + seed) + Math.sin(t * 61)) * 0.0045;
      // standing: the weight rests on one leg, then on the other; the hips go there, the back answers, the free knee gives
      const side = mix(clamp(dart(t, M.shift, seed, 0.9) * 2.2, -1, 1) * (1 - fear * 0.4), -1, limp) * idle, load = (l) => Math.max(0, -side * l);
      // a step: the foot falls, the body sinks onto it, the hips roll over the leg that carries
      const carry = -cos * go * M.sway, kneeR = 0.05 + 0.08 * fear + Math.max(0, Math.sin(w + 1.25)) * 1.45 * a + Math.max(0, Math.sin(w - 0.9)) * 0.28 * a, kneeL = 0.05 + 0.08 * fear + Math.max(0, -Math.sin(w + 1.25)) * 1.45 * a + Math.max(0, -Math.sin(w - 0.9)) * 0.28 * a;
      const bent = 0.16 * load(1), bentL = 0.16 * load(-1);
      b.legR.rotation.set(sin * a + 0.02 + kneeR * 0.32 * go + bent * 0.6 + 0.04 * fear, 0, 0); b.legL.rotation.set(-sin * a + 0.02 + kneeL * 0.32 * go + bentL * 0.6 + 0.04 * fear, 0, 0);
      b.shinR.rotation.set(-kneeR - bent, 0, 0); b.shinL.rotation.set(-kneeL - bentL, 0, 0); // all three: a foot that stood somewhere (step) has turned the knee
      if (limp) { b.legR.rotation.x *= 1 - 0.35 * limp; b.shinR.rotation.x -= 0.22 * limp * idle; b.legR.rotation.x += 0.16 * limp * idle; }
      if (low) { const h = Math.acos(clamp(1 - low / 0.92, 0, 1)); for (const q of ['L', 'R']) { b['leg' + q].rotation.x += h; b['shin' + q].rotation.x -= 2 * h; } }
      const over = 0.016 * carry + 0.032 * side, roll = 0.035 * carry + 0.05 * side;
      b.hips.position.set(over, rest.hips.y - (1 - Math.cos(a * 0.9)) * 0.42 + Math.abs(cos) * 0.028 * go - 0.006 * Math.abs(side) - 0.02 * fear - low - 0.045 * sore, 0); b.hips.rotation.set(0, sin * 0.09 * gait, roll);
      b.legL.rotation.z = -over / 0.9 - roll - 0.03 * idle; b.legR.rotation.z = -over / 0.9 - roll + 0.03 * idle; // the feet stay where they stand
      const lean = M.stoop + 0.04 * gait + 0.17 * fear + bow, nod = M.nerves * 0.03 * dart(t, 0.9, seed + 7) * idle;
      b.torso.rotation.set(-lean - 0.1 * sore + air * (0.008 + 0.006 * fear), -sin * 0.14 * gait + 0.05 * side + shiver * 0.6, -roll * 1.35 - 0.17 * sore + shiver);
      // shoulders: up with every breath, pulled up in the cold and in fear
      const up = 0.004 * air * (1 + fear) + 0.012 * M.cold * (1 - fear) + 0.03 * fear; b.armL.position.y = rest.armL.y + up + 0.006 * side; b.armR.position.y = rest.armR.y + up - 0.006 * side; b.armL.position.z = b.armR.position.z = rest.armL.z - 0.018 * (fear + M.cold * 0.5);
      // the head stays level; now and then they look about by themselves: Magda all the time, everybody when afraid
      const [every, far] = M.look, glance = mix(dart(t, every, seed + 3, 0.45) * far, dart(t, 1.1, seed + 3, 0.18) * 0.5, fear) * /* two rhythms, mixed: a rhythm that changes would throw the head about */ (talk > 0.05 ? 0.25 : 1) * (1 - push) * (still ? 0 : 1);
      b.head.rotation.set(clamp(pitch + 0.05 * dart(t, every * 1.7, seed + 5) - 0.03 * go * Math.abs(cos), -0.7, 0.75) + lean * 0.8 + talk * 0.05 + nod, clamp(yaw + glance, -1.25, 1.25) + sin * 0.05 * gait, -roll * 0.2 + 0.04 * dart(t, every * 2.3, seed + 9, 0.7) - shiver, 'YXZ');
      b.head.position.z = rest.head.z - 0.012 * fear;
      b.mouth.scale.set(1 - talk * 0.15, 0.12 + talk * 1.15 + fear * 0.12, 1);
      // arms
      const sw = sin * 0.42 * gait, lag = Math.sin(w - 0.5) * 0.16 * gait, tight = 0.03 - 0.05 * fear;
      if (M.arms === 'pockets') { arm('L', -0.26 - sw * 0.14, 0.12 + tight, 0.86, 0.42); arm('R', -0.26 + sw * 0.14, 0.12 + tight, 0.86, 0.42); }
      else { arm('L', sw + 0.03, 0.06 + tight, 0.2 + 0.1 * gait + Math.max(0, lag) + 0.5 * fear, 0.12 + 0.2 * fear); arm('R', -sw + 0.03, 0.06 + tight, 0.2 + 0.1 * gait + Math.max(0, -lag) + 0.5 * fear, 0.12 + 0.2 * fear); }
      if (M.arms === 'huddle') { arm('L', 0.42 + sw * 0.15, -0.12, 1.55, 1.12); arm('R', 0.5 - sw * 0.15, -0.1, 1.72, 1.0); } // arms round herself, one hand under the other elbow
      if (M.arms === 'restless') { const f = Math.max(0, dart(t, 1.7, seed + 13, 0.35)) * idle, h = Math.max(0, dart(t, 2.3, seed + 17, 0.3) - 0.35) * 1.5 * idle; arm('L', sw + 0.1 + 0.35 * f + 0.5 * h, 0.05, 0.3 + 0.85 * f + 1.1 * h, 0.15 + 0.5 * f + 0.2 * h); arm('R', -sw - 0.2, 0.13, 0.35 + 0.5 * (1 - go), 0.3); } // the left hand never rests: the sleeve, the hood
      if (M.arms === 'strap') arm('R', 0.5, 0.14, 2.02, 0.62);
      if (fear > 0.5 && !torch && M.arms !== 'huddle' && M.arms !== 'strap') { const e = (fear - 0.5) * 2; arm('L', mix(0.1, 0.55, e), -0.05, mix(0.7, 1.75, e), mix(0.3, 0.75, e)); }
      if (push) { b.legL.rotation.z = -0.5 * push; b.legR.rotation.z = 0.06 * push; } // wide apart: the left one pushes off
      if (torch) arm('R', 0.02 - sw * 0.16 + clamp(aim * 0.4 + 0.2, -0.2, 0.8), 0.08 + tight, 0.72 + clamp(aim * 0.5 + 0.25, -0.2, 0.7) + 0.25 * fear, 0.16);
      if (reach) arm('R', reach[0] + M.stoop + 0.17 * fear, reach[1], 0.12);
      if (push) { b.torso.rotation.x -= 0.12 * push; b.torso.rotation.z = -0.52 * push; b.head.rotation.z = 0.36 * push; b.hips.position.y -= 0.1 * push; arm('R', 0.25 * push, -0.12, 2.2 * push + 0.2, 0.7); arm('L', 0.4 * push, -0.1, 1.75 * push + 0.2, 0.9); } // both arms held tight to the chest
      if (wave > 0) arm('L', 0, 2.6 + 0.45 * Math.sin(wave * 4.6), 0.1);
      if (wave > 0 && both) { arm('R', 0, 2.6 - 0.45 * Math.sin(wave * 4.6), 0.1); b.hips.rotation.z = Math.sin(wave * 4.6) * 0.09; b.head.rotation.z = -Math.sin(wave * 4.6) * 0.16; } // like at a wedding
      if (heavy?.k > 0) { const { side: q, k: l } = heavy, s = q === 'L' ? 1 : -1, A = b['arm' + q], E = b['fore' + q], a0 = A.quaternion.clone(), e0 = E.quaternion.clone(); b.torso.rotation.z -= s * 0.075 * l; arm(q, lean + (q === 'L' ? 1 : -1) * sin * 0.07 * gait, 0.2, 0.05); A.quaternion.slerpQuaternions(a0, A.quaternion.clone(), l); E.quaternion.slerpQuaternions(e0, E.quaternion.clone(), l); A.position.y -= 0.012 * l; }
      if (hands) for (const q in hands) stretch(q, ...hands[q]);
      if (feet) for (const q in feet) step(q, ...feet[q]);
      // the torch lies in the fist and shines where it is aimed, whatever the arm does
      b.torch.rotation.set(Math.PI / 2 + aim - (b.armR.rotation.x + b.foreR.rotation.x + b.torso.rotation.x) + shiver * 3 * (fear + 0.2), 0, 0);
      b.torch.scale.setScalar(torch ? 1 : 0.0001); const shut = torch || fist; b.torn.scale.setScalar(torn ? 1 : 0.0001); b.fist.scale.setScalar(shut ? 1 : 0.0001); b.palm.scale.setScalar(shut ? 0.0001 : 1);
    },
    mouthAt(out = V()) { return real ? real.mouthAt(out) : b.mouth.getWorldPosition(out); },
    fingersAt(out = V()) { return b.foreL.localToWorld(out.set(0.022, -0.355, -0.045)); }, // of the left hand
    palmAt(q, out = V()) { return b['fore' + q].localToWorld(out.set(q === 'L' ? 0.001 : -0.001, -0.32, -0.014)); }, soleAt(q, out = V()) { return b['shin' + q].localToWorld(out.set(0, -0.5, 0.012)); }, // tests, and things that lie in a hand
    handAt(out = V()) { return real ? real.handAt(out) : b.torch.getWorldPosition(out); },
    dispose() { gone = true; real?.dispose(); mesh.skeleton.dispose(); root.removeFromParent(); }, // the body itself is kept
  };
  if (PEOPLE[id].model && !plain) api.wear(PEOPLE[id].model);
  return api;
}

// The beam of a torch: a narrow cone, bright at the lamp and fading out (added light, no real lamp: phone budget). Its origin: the hand
export function beamGeometry(L, k0 = 0.03) {
  const g = new THREE.CylinderGeometry(0.03, 0.26, L, 10, 1, true).translate(0, -L / 2, 0).rotateX(Math.PI / 2 - 0.36), pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const b = k0 * Math.max(0, 1 + pos.getZ(i) / L) ** 3; col.set([b, b * 0.9, b * 0.7], i * 3); } // faint, fading fast: dust in the light, not a solid cone
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export const beamMaterial = () => Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { onBeforeCompile: (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvColor.rgb *= smoothstep(1.2, 3.5, -mvPosition.z);'); } }); // fades out close to your eyes: a beam that passes by must not lie across the whole picture; no fog: it would add its own colour to added light and turn the beams into solid wedges
