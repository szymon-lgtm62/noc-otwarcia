import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { withBaked } from './light.js';
import { mulberry32 } from './textures.js';
import { figureMap } from './figuremaker.js';
import { makeArm, grip, THUMB } from './officemaker.js';
import { PEOPLE } from './content/people.js';
import { cast } from './cast.js';
import { createArms } from './arms.js';

// The hand on the front door (docs/AKT-1.md ch. 8, scene door_hand) and the same one on the landing after the fall (fall.js).
// It fits the one who stands beside you, because it is drawn from the very joints of the hand that is laid on it (OURS).
// Flags: blood_due (go and look), lead (who shines at it), blood_seen, at_door (you have come), try_hand (you have pressed ✋), tried, hand_fits, hand_print (all of it is over: it dries as soon as you have been in the boiler room)
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const flat = (spread, thumb) => grip([[0.05, 0.05, 0.03], [0.04, 0.05, 0.03], [0.05, 0.06, 0.03], [0.06, 0.07, 0.04]], spread, thumb, [0.04, 0.05]);
export const OURS = flat([0.26, 0.04, -0.13, -0.3], [0.86, 0.56, 0.16]); // …theirs: wide apart, somebody leant on it
const YOURS = flat([0.09, 0.01, -0.05, -0.1], [0.62, 0.76, -0.16]), LOOSE = grip([[0.2, 0.34, 0.2], [0.24, 0.38, 0.22], [0.3, 0.42, 0.26], [0.36, 0.46, 0.28]], [0.1, 0.01, -0.05, -0.12], [0.6, 0.7, -0.4], [0.15, 0.3]);
const CROOK = [0, -0.52, -0.2]; // the little finger: broken once, it points away from the others (radians, joint by joint)
export const SIZE = { ewa: 0.9, magda: 0.88, tomek: 1.12, zbyszek: 1.06 }; // your own hand = 1
const crook = (mesh, k) => CROOK.forEach((a, j) => mesh.skeleton.bones[10 + j].quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a * k)));

export const PRINT = V(31.12, 1.4, 40.944); // the middle of its palm, on the inside of the door, at the height of a shoulder
export const PALM = 0.045, SIDE = 0.32, MID = 0.075; // of the hand: from the wrist to the middle of the palm; the picture: metres across, its middle over the wrist

// ---------- the picture: 256 × 256, the hand of OURS pressed flat, wet ----------
let picture = null;
function drawPrint() {
  if (picture) return picture;
  const N = 256, c = Object.assign(document.createElement('canvas'), { width: N, height: N }), g = c.getContext('2d', { willReadFrequently: true }), r = mulberry32(7), U = N / SIDE;
  const { mesh, set } = makeArm(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), -1); set(OURS); crook(mesh, 1); mesh.updateMatrixWorld(true);
  const at = (i, y = 0, along = V(0, 1, 0)) => { const p = mesh.skeleton.bones[i].localToWorld(along.clone().multiplyScalar(y)); return [N / 2 + p.x * U, N / 2 - (p.y - MID) * U]; }, xy = (x, y) => [N / 2 + x * U, N / 2 - (y - MID) * U];
  g.lineCap = 'round'; const ink = (k) => `rgba(255,255,255,${k})`;
  // from joint to joint; pressed: how far the pad touches short of both ends, so that the creases stay paler
  const pad = (a, b, w, k, in0, in1) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], [p, q] = [P(in0 / l), P(1 - in1 / l)]; g.strokeStyle = ink(k); g.lineWidth = w; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); };
  const LEN = [[0.044, 0.027, 0.021], [0.047, 0.031, 0.022], [0.044, 0.029, 0.021], [0.034, 0.021, 0.019]], RAD = [0.0092, 0.0094, 0.009, 0.0079];
  for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) { const a = at(1 + f * 3 + j), b = at(1 + f * 3 + j, LEN[f][j]), w = RAD[f] * 2 * U * [0.98, 0.98, 1.1][j]; pad(a, b, w * 0.86, 0.86, 0, 0); pad(a, b, w, 0.95, w * [0.5, 0.45, 0.42][j], w * [0.45, 0.42, 0.42][j]); }
  { const a = at(13), b = at(14), e = at(14, 0.026, THUMB.dir), w = 0.0112 * 2 * U; pad(xy(0.018, 0.02), a, w * 1.2, 0.85, 0, 0); pad(a, b, w * 0.9, 0.86, 0, 0); pad(a, b, w, 0.95, w * 0.4, w * 0.45); pad(b, e, w * 1.14, 0.97, w * 0.45, w * 0.35); }
  const blot = (x, y, a, b, turn, k) => { g.fillStyle = ink(k); g.beginPath(); g.ellipse(...xy(x, y), a * U, b * U, turn, 0, 7); g.fill(); };
  blot(0.001, 0.046, 0.036, 0.043, 0, 0.78); // the hollow of the palm hardly touched
  blot(-0.022, 0.026, 0.0185, 0.034, 0.1, 0.94); blot(0.02, 0.018, 0.018, 0.029, 0.35, 0.94); blot(0.001, 0.002, 0.024, 0.0125, 0, 0.92); // the two balls and the heel
  for (const [x, y, a] of [[0.028, 0.076, 0.0135], [0.0095, 0.08, 0.0125], [-0.0105, 0.077, 0.0125], [-0.028, 0.069, 0.0125]]) blot(x, y, a, 0.0125, 0, 0.94); // under the fingers
  g.globalCompositeOperation = 'destination-out'; g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 2.2; // the lines of the palm
  for (const [a, b, e] of [[[0.034, 0.05], [0.006, 0.05], [0.002, 0.004]], [[0.034, 0.058], [0, 0.06], [-0.026, 0.038]], [[-0.036, 0.056], [-0.01, 0.054], [0.012, 0.07]]]) { g.beginPath(); g.moveTo(...xy(...a)); g.quadraticCurveTo(...xy(...b), ...xy(...e)); g.stroke(); }
  g.globalCompositeOperation = 'source-over';
  // it ran down from the heel and from two fingertips, before anybody came
  for (const [x, y, l, w] of [[-0.03, 0.0, 0.05, 2.6], [-0.012, -0.008, 0.062, 3.4], [0.012, -0.006, 0.034, 2.4], [0.026, 0.0, 0.052, 2.8]]) { const [a, b] = xy(x, y); g.strokeStyle = ink(0.92); g.lineWidth = w; g.beginPath(); g.moveTo(a, b - 6); g.lineTo(a + 0.6, b + l * U); g.stroke(); g.fillStyle = ink(1); g.beginPath(); g.ellipse(a + 0.6, b + l * U, w * 0.8, w * 1.25, 0, 0, 7); g.fill(); }
  // the colour: darker and thicker where it was pushed out to the edge, thin in the middle of a pad, with the grain of the wood in it
  const d = g.getImageData(0, 0, N, N), A = Uint8ClampedArray.from({ length: N * N }, (_, i) => d.data[i * 4 + 3]), a = (x, y) => A[clamp(y, 0, N - 1) * N + clamp(x, 0, N - 1)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x; if (!A[i]) continue;
    const around = (a(x - 4, y) + a(x + 4, y) + a(x, y - 4) + a(x, y + 4) + a(x - 3, y - 3) + a(x + 3, y - 3) + a(x - 3, y + 3) + a(x + 3, y + 3)) / 8, rim = clamp((A[i] - around) / 130), grain = 0.5 + 0.5 * Math.sin(x * 0.9 + Math.sin(y * 0.05) * 3), dry = r() < 0.05 ? 0.45 : 1;
    d.data[i * 4] = mix(33 - 9 * grain, 11, rim) * (0.92 + 0.16 * r()); d.data[i * 4 + 1] = mix(1, 0, rim); d.data[i * 4 + 2] = mix(2, 1, rim); // almost black: the door itself is red
    if (rim > 0.35 && a(x - 2, y - 2) < 40 && Math.sin(x * 0.21 + y * 0.13) > 0.15) { d.data[i * 4] = 150; d.data[i * 4 + 1] = 62; d.data[i * 4 + 2] = 54; } // wet: the thick edge catches the light from above
    d.data[i * 4 + 3] = A[i] * mix(0.92 + 0.06 * (1 - grain), 1, rim) * dry;
  }
  g.putImageData(d, 0, 0); picture = new THREE.CanvasTexture(c); picture.colorSpace = THREE.SRGBColorSpace; return picture;
}
export const wet = (map) => withBaked(new THREE.MeshPhongMaterial({ map, transparent: true, depthWrite: false, specular: 0x030101, shininess: 90, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
export const dried = (m, on) => { m.color.setHex(on ? 0x8a8078 : 0xffffff); m.specular.setHex(on ? 0 : 0x030101); };
// on a wall that looks to −z; at = the middle of the palm. scale: SIZE of whom it belongs to
export function buildPrint(bake, at) { const m = new THREE.Mesh(bake.geometry(new THREE.PlaneGeometry(SIDE, SIDE).translate(0, MID - PALM, 0).rotateY(PI).translate(at.x, at.y, at.z)).translate(-at.x, -at.y, -at.z), wet(drawPrint())); m.position.copy(at); m.renderOrder = 1; m.visible = false; return m; }
export const sizeOf = (flags) => SIZE[cast(flags).pietro] || 1;

// ---------- on the door: from the hand down to the handle, and the handle itself. 400 pixels = 1 metre; the handle is at (54, 140) of 160 × 240 ----------
function drawSlide() {
  const c = Object.assign(document.createElement('canvas'), { width: 320, height: 480 }), g = c.getContext('2d'), r = mulberry32(12), ink = (k) => `rgba(${18 + r() * 12},${r() * 2},2,${k})`; g.scale(2, 2); g.lineCap = 'round';
  const bar = (x0, y0, x1, y1, w, k) => { g.strokeStyle = ink(k); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const blot = (x, y, a, b, k, turn = 0) => { g.fillStyle = ink(k); g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); };
  // the slide: the heel of the hand and four fingers, thinner and thinner, with gaps where the wood is not even
  for (const [f, w, end, k] of [[0.12, 9, 0.95, 0.5], [0.36, 12, 0.7, 0.55], [0.6, 10, 1, 0.5], [0.84, 9, 0.55, 0.45]]) for (let u = 0; u < end; u += 0.02) blot(88 + f * 34 + (42 + f * 22 - 88 - f * 34) * u ** 1.25, 84 + 52 * u, w * 0.5 * (1 - 0.5 * u) * (0.8 + 0.4 * r()), w * 0.4, k * (1 - 0.6 * u / end) * 0.6, -0.8); // wiped flat first…
  for (let i = 0; i < 46; i++) { // …and hair-thin streaks, side by side: none is whole, and they run dry on the way
    const f = (i + r()) / 46, w = 0.5 + r() * 1.5, from = r() * 0.12, to = r() < 0.45 ? 1 : 0.3 + r() * 0.6, P = (u) => [88 + f * 34 + (42 + f * 22 - 88 - f * 34) * u ** 1.25, 84 + 52 * u + Math.sin(u * 5 + i) * 0.8];
    for (let u = from; u < to; u += 0.02) if (r() > 0.1) bar(...P(u), ...P(u + 0.024), w * (1 - 0.35 * u), (0.85 - 0.35 * Math.sin(u * PI)) * (0.5 + 0.5 * Math.abs(Math.sin(i * 2.7))));
  }
  // the handle: smeared by the fingers that held it; only at the top a little gold is left
  for (let i = 0; i < 260; i++) { const q = r() * PI * 2, d = Math.sqrt(r()) * 13.5, x = Math.cos(q) * d, y = Math.sin(q) * d; if (y > -3 + x * 0.45 + r() * 4) blot(54 + x, 140 + y, 1.6 + r() * 2.2, 1.4 + r() * 1.6, 0.9); }
  for (const [x, y, l, w] of [[44, 148, 30, 2], [52, 152, 74, 2.8], [59, 150, 46, 2.3], [66, 146, 18, 1.9]]) { bar(x, y, x + 0.5, y + l, w, 0.88); blot(x + 0.5, y + l, w * 0.85, w * 1.3, 0.97); } // it ran down
  for (const [x, y] of [[36, 170], [71, 188], [82, 158]]) blot(x, y, 1.4, 1.9, 0.9);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const winding = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setX(i, p.getX(i) * (0.7 + 0.3 * Math.sin(y * 23)) + 0.0022 * Math.sin(y * 9) * Math.sin(y * PI)); } return g; }; // blood never runs dead straight
const finish = (g) => { let s; while (!(s = g.next()).done); return s.value; };
export const facing = (camera, level, q, far, wide) => { const d = V(q.x, q.y, q.z).sub(camera.position), l = d.length(); return l < far && d.divideScalar(l).dot(camera.getWorldDirection(V())) > Math.cos(wide) && level.lineOfSight(camera.position, q); }; // you look straight at it

export function* createPrint({ scene, camera, level, player, audio, crew, hall, flags }) {
  const K = T.fear.hand, up = level.groups[1], bake = level.bake, add = (m) => { m.visible = false; m.renderOrder = 1; up.add(m); return m; };
  const print = add(buildPrint(bake, PRINT)); yield;
  const slide = add(new THREE.Mesh(bake.geometry(new THREE.PlaneGeometry(0.8, 1.2).rotateY(PI).translate(31.24, 1.165, 40.943)), wet(drawSlide()))); yield;
  const blood = wet(null); blood.color.set(0x1a0102); blood.transparent = false; blood.depthWrite = true; // one drop is still on its way down, on a track of its own
  const TOP = { x: PRINT.x + 0.03, y: PRINT.y - 0.1 }, drop = add(new THREE.Mesh(bake.geometry(new THREE.SphereGeometry(1, 10, 8).scale(0.0042, 0.0065, 0.0026).translate(TOP.x, TOP.y, 40.943)).translate(0, -TOP.y, 0), blood)), track = add(new THREE.Mesh(bake.geometry(winding(new THREE.PlaneGeometry(0.0055, 1, 1, 12).translate(0, -0.5, 0)).rotateY(PI).translate(TOP.x, TOP.y, 40.9425)).translate(0, -TOP.y, 0), blood)); track.position.y = TOP.y; yield;
  const cloth = withBaked(new THREE.MeshLambertMaterial({ map: yield* figureMap(), vertexColors: true })), sets = {}, lit = cloth.onBeforeCompile; // held right in front of the torch: strong light is held back, as on faces (crew.js)
  cloth.onBeforeCompile = (s) => { lit(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `	outgoingLight /= 1.0 + ${T.crew.glare.toFixed(2)} * dot(outgoingLight, vec3(0.3, 0.59, 0.11));\n#include <opaque_fragment>`); };
  // your arm and theirs: made when the scene begins, a different sleeve for everybody. who = null: you
  const arms = (who) => (sets[who] ??= finish(createArms({ scene, material: cloth, cloth, own: [], sides: 'L', wool: who && '#' + new THREE.Color(PEOPLE[who].jacket).getHexString() })));
  let tweens = [], jobs = 0, holding = null, closing = 0, waited = 0, age = 0, away = null, theirs = null, size = 0, last = null, turns = 0; // theirs = who has their hand on it, away = where the view is moved to
  const tween = (seconds, fn, done, over = ((j) => () => j !== jobs)(jobs)) => tweens.push({ t: 0, seconds, fn, done, over }), plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); };
  const near = () => { const p = player.state; return p.f === 1 && Math.hypot(PRINT.x - p.x, PRINT.z - p.z) < K.near; }, mate = () => crew.people.find((q) => q.role === 'pietro');

  // the view goes to E and looks at Q; nothing = back into your own head. Whoever stands further off only turns that way
  function view(E, Q, seconds) {
    const p = player.state, J = player.jolt, from = V(J.x, J.y, J.z), eye = V(p.x, p.y + T.eyeHeight, p.z);
    if (E && !away && !near()) { if (p.f === 1 && Math.hypot(Q.x - p.x, Q.z - p.z) < 12) player.lookAt(Q, seconds); return; }
    if (!E && !away) return; away = E; const n = ++turns; const to = E ? E.clone().sub(eye) : V();
    if (E) { holding = { yaw: null, pitch: null }; const s = Q.clone().sub(to); player.lookAt({ x: s.x, y: s.y, z: s.z }, seconds); }
    tween(seconds, (k) => { const v = from.clone().lerp(to, ease(k)); Object.assign(J, { x: v.x, y: v.y, z: v.z }); }, () => { if (!E) holding = null; }, () => n !== turns); // on its own: whatever the hands do, it always comes back
  }
  // ---------- a hand in the world: at = the middle of the palm, front = away from the back of the hand, up = where the fingers point ----------
  const FACE = (yaw, tilt = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0, 'YXZ')), ON = FACE(PI), qw = new THREE.Quaternion();
  const between = (a, b, k) => ({ at: a.at.clone().lerp(b.at, k), q: a.q.clone().slerp(b.q, k), g: a.g.map((v, i) => mix(v, b.g[i], k)), bent: mix(a.bent || 0, b.bent || 0, k) });
  function lay(who, pose, shoulder) {
    const s = who ? SIZE[who] : 1, A = arms(who), wrist = pose.at.clone().sub(V(0, PALM, -0.0165).multiplyScalar(s).applyQuaternion(pose.q)), down = shoulder.clone().sub(wrist).normalize().add(V(0, -0.55, 0)).applyQuaternion(qw.copy(pose.q).invert()).normalize();
    down.y = Math.min(down.y, -0.3); // a wrist does not bend further
    A.show('L', { at: wrist, q: pose.q, g: pose.g, w: new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), down.normalize()), size: s, shoulder }); if (pose.bent) crook(A.meshes[0], pose.bent);
  }
  const drops = (who) => sets[who]?.hide(), shoulderOf = (p) => p.fig.bones.torso.localToWorld(p.fig.bones.armL.position.clone().add(V(0.075, -0.045, 0.02))), armOf = (p, on) => p.fig.bones.armL?.scale.setScalar(on ? 1 : 0.0001);
  let live = {}; // who → the pose their hand has now, drawn anew in every picture (they breathe)

  const ACTS = {
    // whoever has not been hurt goes to the door and holds the light on it; the other two come after
    to_blood() {
      const who = cast(flags); flags.lead = flags.hurt === who.baza ? 'piwnica' : 'baza'; flags.blood_due = true; closing = waited = 0;
      const go = (role, x, z, aim) => { const p = crew.people.find((q) => q.role === role); if (!p?.visible) return; crew.walk(role, { x, z, f: 1 }, undefined, () => { p.face = PRINT; if (aim) p.aimAt = { x: PRINT.x + 0.1, y: PRINT.y - 0.12, z: PRINT.z }; }, K.walk); };
      go(flags.lead, 32.6, 39.7, true); plan(0.9, () => go(flags.lead === 'baza' ? 'piwnica' : 'baza', 33.5, 37.7)); plan(1.7, () => go('pietro', 29.6, 38.9, true));
    },
    // ✋: your own hand, almost on it. It is another one
    hand_try() {
      jobs++; const E = K.eye.try, shoulder = V(E[0] + 0.17, E[1] - 0.24, E[2] - 0.12); view(V(...E), PRINT.clone().add(V(0, 0.02, 0)), 1);
      const LOW = { at: V(E[0] + 0.2, E[1] - 0.5, E[2] + 0.22), q: FACE(PI + 0.4, 0.5), g: LOOSE }, OVER = { at: PRINT.clone().add(V(0, -0.012, -K.gap)), q: ON, g: YOURS };
      const me = (pose) => { live.you = [null, pose, () => shoulder]; };
      plan(0.7, () => tween(K.reach, (k) => me(between(LOW, OVER, 1 - (1 - k) ** 2.4)), () => tween(K.over, (k) => me({ ...OVER, at: OVER.at.clone().add(V(Math.sin(k * 5) * 0.0012, Math.sin(k * 8) * 0.0015, 0)) }), () => tween(0.9, (k) => me(between(OVER, LOW, k * k)), () => { delete live.you; drops(null); flags.tried = true; }))));
    },
    // nobody has asked them to: slowly, finger by finger. It fits
    hand_fits() {
      jobs++; delete live.you; drops(null); const p = mate(), who = p.fig.id, a = { x: p.x, z: p.z, yaw: p.yaw }, to = { x: 30.56, z: 40.44, yaw: PI - 0.42 }, turn = Math.atan2(Math.sin(to.yaw - a.yaw), Math.cos(to.yaw - a.yaw)), far = Math.hypot(to.x - a.x, to.z - a.z); theirs = p; arms(who);
      Object.assign(p, { busy: true, path: [], goal: null, face: null, aimAt: null });
      const walk = clamp(far / 1.1, 0.5, 2.4); tween(walk, (k) => { const e = ease(k), x = mix(a.x, to.x, e), z = mix(a.z, to.z, e); p.walked += Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; p.yaw = a.yaw + turn * e; p.gait = 0.6 * Math.sin(k * PI); });
      plan(Math.max(0, walk - 1.2), () => view(V(...K.eye.fits), PRINT.clone().add(V(-0.02, 0.01, 0)), 1.6));
      const LOW = { at: V(to.x + 0.24, 0.98, to.z + 0.2), q: FACE(PI - 0.5, 0.35), g: LOOSE, bent: 1 }, OVER = { at: PRINT.clone().add(V(0, 0, -0.03)), q: FACE(PI, -0.1), g: OURS.map((v, i) => (i < 12 ? v + 0.12 : v)), bent: 1 }, DOWN = { at: PRINT.clone(), q: ON, g: OURS, bent: 1 };
      const it = (pose) => { live.they = [who, pose, () => shoulderOf(p)]; };
      plan(walk + 0.2, () => { armOf(p, false); tween(K.slow, (k) => it(between(LOW, OVER, ease(k))), () => tween(K.last, (k) => it(between(OVER, DOWN, ease(k))), () => {
        audio.fear.touch(PRINT); audio.lull(true); audio.silence(K.still); crew.frozen = true; // no wind, and not one torch moves
        plan(K.still, () => { crew.frozen = false; flags.hand_fits = true; });
      })); });
    },
    // off the door and into the light: there is nothing on it
    hand_turn() {
      const p = theirs; if (!p) return; const who = p.fig.id, from = live.they?.[1]; if (!from) return; const OUT = { at: PRINT.clone().add(V(-0.03, -0.02, -0.17)), q: ON, g: OURS, bent: 1 }, OPEN = { at: PRINT.clone().add(V(-0.06, -0.02, -0.22)), q: FACE(0.14, 0.1), g: LOOSE.map((v, i) => (i < 12 ? v * 0.3 : v)), bent: 1 };
      view(V(...K.eye.turn), OPEN.at.clone().add(V(0, 0.03, 0)), 1.4); const it = (pose) => { live.they = [who, pose, () => shoulderOf(p)]; };
      tween(0.7, (k) => it(between(from, OUT, ease(k))), () => tween(1.1, (k) => it(between(OUT, OPEN, ease(k)))));
    },
    // they step back; the hand goes down
    hand_down() {
      const p = theirs, now = live.they?.[1]; view(null, null, 1.3); if (!p) return; const a = { x: p.x, z: p.z }, LOW = { at: V(p.x + 0.12, 0.95, p.z - 0.1), q: FACE(PI - 0.6, 0.35), g: LOOSE, bent: 1 };
      if (now) tween(0.8, (k) => { live.they = [p.fig.id, between(now, LOW, ease(k)), () => shoulderOf(p)]; }, release);
      plan(0.3, () => tween(1.2, (k) => { const x = mix(a.x, 30.1, ease(k)), z = mix(a.z, 39.3, ease(k)); p.walked -= Math.hypot(x - p.x, z - p.z); p.x = x; p.z = z; p.gait = 0.5 * Math.sin(k * PI); }, () => { p.busy = false; p.gait = 0; p.face = PRINT; theirs = null; }));
    },
  };
  function release() { if (live.they) drops(live.they[0]); delete live.they; for (const c of crew.people) armOf(c, true); }

  // The blood: from close by the view leans towards it by itself, and back. Whoever does not come is told all the same (K.wait)
  function stain(dt) {
    if (!flags.blood_due || flags.blood_seen || closing) return;
    if (!near()) { if ((waited += dt) > K.wait) flags.blood_seen = true; return; }
    closing = 1; flags.at_door = true; view(V(...K.eye.see), V(31.2, 1.3, PRINT.z), K.turn); plan(K.turn, () => { flags.blood_seen = true; plan(K.stay, () => view(null, null, K.turn)); });
  }
  function looks() {
    const on = !!flags.window_boarded, dry = !!(flags.hand_print && (flags.fire_out || flags.gates));
    print.visible = slide.visible = track.visible = on; drop.visible = on && !dry; if (!on) return;
    const s = sizeOf(flags); if (s !== size) { size = s; print.scale.setScalar(s); }
    if (last !== dry) { last = dry; dried(print.material, dry); dried(slide.material, dry); blood.color.set(dry ? 0x120604 : 0x1a0102); blood.specular.setHex(dry ? 0 : 0x030101); }
    const q = clamp(age / K.drop), l = dry ? K.run : K.run * clamp(q + 0.035 * Math.sin(q * 40)); drop.position.y = TOP.y - l; track.scale.y = Math.max(0.01, l); // it stops, and goes on
  }

  const api = {
    acts: ACTS, parts: { print, slide, drop, track }, points: [PRINT, V(31.4, 1.05, 40.95)], get holding() { return holding; },
    get state() { return { on: print.visible, size, holding: !!holding, drop: drop.position.y, lead: flags.lead, live: Object.fromEntries(Object.entries(live).map(([k, [, pose]]) => [k, pose.at.distanceTo(PRINT)])), hand: live.they ? sets[live.they[0]].meshes[0] : null, frozen: crew.frozen }; }, // tests
    // in the middle of it: nothing has happened yet, the scene begins again
    load() { jobs++; tweens = []; closing = waited = 0; if (away) Object.assign(player.jolt, { x: 0, y: 0, z: 0 }); away = holding = theirs = null; live = {}; for (const k in sets) sets[k].hide(); for (const c of crew.people) armOf(c, true); crew.frozen = false; last = null; if (!flags.hand_print) for (const k of ['blood_due', 'blood_seen', 'at_door', 'lead', 'try_hand', 'tried', 'hand_fits']) delete flags[k]; looks(); },
    update(dt) {
      if (tweens.length) for (const w of tweens.splice(0)) { if (w.over()) continue; w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      if (print.visible && (flags.blood_seen || flags.hand_print)) age += dt;
      stain(dt); looks(); for (const k in live) { const [who, pose, shoulder] = live[k]; lay(who, pose, shoulder()); }
    },
  };
  return api;
}
