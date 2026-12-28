import * as THREE from 'three';
import { box, cyl, ball, place, skin, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { hand } from './officemaker.js';

// Shapes and pictures of the cellar scenes (docs/AKT-1.md ch. 6); what happens with them: cellar.js. Metres, in the world.
export const Y = -3.5; // the floor of the cellar
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- wet footprints of a child: somebody has stood right behind you while you had your hands on the cable, and has gone to the wardrobe ----------
// [x, z, which way they point (0 = north), 1 right / -1 left]; the first one points its toes at your heels; the very last one is half under its doors
const PATH = [[2.75, 33.2], [3.9, 32.75], [5.05, 32.1], [6.2, 31.2], [6.75, 29.6], [7.35, 27.9], [7.85, 26.3], [8.02, 24.9]], STEP = [0.46, 1.02], APART = 0.115; // metres from one foot to the next: small steps at first, then longer and longer, and how far off the line each of them comes down: from afar it has to be steps, not a crack in the floor
export const PRINTS = (() => {
  const curve = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => V(x, 0, z))), len = curve.getLength(), at = [0], out = []; let far = 0;
  while (far < len) at.push((far += Math.min(STEP[1], STEP[0] + 0.09 * at.length)));
  for (const [i, m] of at.entries()) { const u = m / far, p = curve.getPointAt(u), d = curve.getTangentAt(u), side = i % 2 ? 1 : -1; out.push([p.x + -d.z * APART * side, p.z + d.x * APART * side, Math.atan2(-d.x, -d.z), side]); }
  return [[2.2, 33.42, 2.42, 1], ...out.slice(1), [8.13, 24.45, -0.1, 1], [7.89, 24.13, 0.08, -1]];
})();
// One bare foot, a right one: the outline of the sole [across, along], toes towards -z, and the toes [across, along, half width, half length]
const SOLE = [[0, 0.112], [0.024, 0.1], [0.03, 0.074], [0.026, 0.045], [0.031, 0.012], [0.045, -0.022], [0.049, -0.047], [0.034, -0.062], [0.004, -0.07], [-0.026, -0.072], [-0.04, -0.056], [-0.036, -0.028], [-0.016, 0.004], [-0.008, 0.036], [-0.022, 0.066], [-0.025, 0.092]];
const TOES = [[-0.03, -0.099, 0.0155, 0.019], [-0.002, -0.106, 0.0105, 0.0135], [0.02, -0.099, 0.0098, 0.0125], [0.039, -0.086, 0.0092, 0.0112], [0.0555, -0.067, 0.0088, 0.01]], LARGE = 1.5; // larger than life by a third: on a phone it is a few pixels
export function buildPrints(prints = PRINTS, SIZE = LARGE) { // userData.ends: how many corners belong to the first one, the first two…; a print may have a fifth number: the height it lies at (left out: the floor of the cellar)
  const P = [], N = [], C = [], ends = [], r = mulberry32(12), ripple = 0.45;
  // a thin film of water: dark, never quite flat, so that the light of the torch breaks up in it; its rim stands up and glints on the side towards you.
  // Round it the concrete has drunk some of it
  const patch = (pts, y, inner, outer, k0 = 0.82) => {
    const m = pts.reduce((o, [x, z]) => [o[0] + x / pts.length, o[1] + z / pts.length], [0, 0]), n = pts.length, at = (i, k) => { const [x, z] = pts[i % n]; return [m[0] + (x - m[0]) * k, y, m[1] + (z - m[1]) * k]; };
    const v = (p, [s, a], out) => { P.push(...p); N.push(out ? out[0] * 0.8 : (r() - 0.5) * ripple, out ? 0.6 : 1, out ? out[1] * 0.8 : (r() - 0.5) * ripple); C.push(s, s, s, a); };
    for (let i = 0; i < n; i++) {
      const j = i + 1, o = [i, j].map((q) => { const [x, z] = pts[q % n], l = Math.hypot(x - m[0], z - m[1]) || 1; return [(x - m[0]) / l, (z - m[1]) / l]; });
      v([m[0], y, m[1]], inner); v(at(j, k0), inner); v(at(i, k0), inner);
      v(at(i, k0), inner); v(at(j, k0), inner); v(at(j, 1), outer, o[1]); v(at(i, k0), inner); v(at(j, 1), outer, o[1]); v(at(i, 1), outer, o[0]);
    }
  };
  const oval = (a, b, n = 9) => Array.from({ length: n }, (_, i) => { const q = (i / n) * PI * 2; return [Math.cos(q) * a, Math.sin(q) * b]; });
  for (const [i, [x, z, yaw, side, at = Y]] of prints.entries()) {
    const fresh = (i + 1) / prints.length, wet = 0.76 + 0.18 * fresh, // the last ones have not begun to dry
      c = Math.cos(yaw), s = Math.sin(yaw), k = SIZE * (0.96 + r() * 0.08), put = ([u, v]) => { u *= side * k; v *= k; return [x + u * c + v * s, z - u * s + v * c]; };
    const turn = (list) => (side > 0 ? list : [...list].reverse()).map(put); // a left foot is a mirrored right one: the other way round, so that it still faces up
    patch(turn(oval(0.085, 0.155, 14)), at + 0.002, [1, 0.26], [1, 0], 0.55);
    patch(turn([...SOLE].reverse()), at + 0.005, [1, wet], [1, wet]);
    for (const [u, v, a, b] of TOES) patch(turn(oval(a, b).map(([p, q]) => [u + p, v + q])), at + 0.005, [1, wet], [1, wet], 0.7);
    for (let n = r() + 0.6 + 3.4 * fresh; n > 1; n--) { const u = (r() - 0.5) * 0.3, v = (r() - 0.5) * 0.42, a = 0.004 + r() * r() * 0.013; patch(turn(oval(a, a, 7).map(([p, q]) => [u + p, v + q])), at + 0.004, [1, wet], [1, wet], 0.6); } // what has dripped off beside it
    ends.push(P.length / 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.userData.ends = ends;
  return g;
}

// ---------- the wall on the left of the way out: four nails dragged from the door into the storage, as high as the shoulder of a child ----------
export const MARKS = { x: 13.985, y: Y + 0.98, z: 30.78, w: 2.3, h: 0.62 };
// How deep they go along the way = how loud the recording is (docs/DZWIEKI.md, pazury): a long pull, a catch, a second one, and at the end three short jerks
const DEEP = [[0, 0.5], [0.04, 1], [0.16, 1], [0.22, 0.75], [0.27, 0.35], [0.3, 0.12], [0.36, 0.55], [0.42, 0.35], [0.47, 0.75], [0.62, 0.65], [0.66, 0.25], [0.7, 0], [0.72, 0.6], [0.76, 0.6], [0.77, 0], [0.8, 0.5], [0.84, 0.5], [0.85, 0], [0.9, 0.35], [0.93, 0.3], [0.94, 0]];
const deep = (p) => { if (p >= 0.94) return 0; const i = Math.max(1, DEEP.findIndex(([q]) => q >= p)), [a, u] = DEEP[i - 1], [b, v] = DEEP[i]; return u + (v - u) * Math.min(1, (p - a) / (b - a || 1)); };
function paintMarks() {
  const W = 512, H = 138, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), r = mulberry32(31);
  const dot = (x, y, color, a, w = 1, h = 1) => { g.globalAlpha = Math.max(0, Math.min(1, a)); g.fillStyle = color; g.fillRect(Math.round(x), Math.round(y), w, h); };
  // [height, where it begins, how far it gets (1 = to the end), how deep]: four fingers of one small hand, the little one lets go first
  for (const [y0, x0, far, k, bow] of [[38, 494, 0.97, 1, 5], [60, 503, 1, 1.15, 8], [83, 499, 0.86, 1.05, 10], [103, 488, 0.5, 0.75, 9]]) {
    const wave = r() * 6, path = (p) => y0 + 14 * p ** 1.3 + bow * Math.sin(p * 2.6) * 0.6 + Math.sin(p * 11 + wave) * 1.6 + Math.sin(p * 37 + wave) * 0.7;
    for (let d = 0; d < 470 * far; d++) {
      const p = d / 470, n = deep(p) * k * (0.85 + 0.3 * r()), x = x0 - d, y = path(p); if (n < 0.06) continue;
      const w = Math.max(1, Math.round(1 + 5.5 * n)); // broad where it was torn open first
      dot(x, y - w / 2 - 1.5, '#0b0907', 0.85 * n + 0.2, 1, 3); // the edge above it throws a shadow into the groove
      for (let j = 0; j < w; j++) dot(x, y - w / 2 + 0.5 + j, r() < 0.25 ? '#5c503c' : j < w * 0.45 ? '#6e6149' : '#a89b7e', 0.8 + 0.3 * n);
      dot(x, y + w / 2 + 0.5, '#c9bd9f', 0.5 * n); if (r() < 0.16 * n) dot(x + r() * 3, y + (r() < 0.5 ? -1 : 1) * (w / 2 + 1 + r() * 3), '#b3a688', 0.9, 1 + (r() * 3) | 0, 1 + (r() * 2) | 0); // plaster chipped off at the sides
    }
    for (let i = 0; i < 26 * k; i++) dot(x0 - r() * 330, y0 + 20 + r() * 30, '#a89b7e', 0.35 * r()); // dust that has stuck below
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  return t;
}

// ---------- the wardrobe: empty, an ordinary back, a few hangers ----------
export const WARDROBE = { x: 8, z0: 23.42, z1: 24.1, y: Y + 1.86 };
const hanger = (F) => merge([ // hangs from the middle of its hook, along x
  cyl(0.004, 0.004, 0.07, 5, F.metal, { y: -0.055 }, 2), cyl(0.004, 0.004, 0.05, 5, F.metal, { x: 0.02, y: -0.004, rz: PI / 2 }, 2),
  ...[-1, 1].map((s) => box(0.225, 0.026, 0.017, F.wood, { x: s * 0.104, y: -0.122, rz: -s * 0.3 }, 1.7)), cyl(0.006, 0.006, 0.37, 5, F.wood, { y: -0.152, rz: PI / 2 }, 1.5),
]);
const BACK = [0, 1, 2, 3].map((i) => (F) => box(0.494, 2.16, 0.02, F.wood, { x: WARDROBE.x - 0.735 + i * 0.49 , y: Y + 1.12, z: WARDROBE.z0 - (i % 2) * 0.006 }, 0.34 + ((i * 7) % 5) * 0.035));
export const HINGE = { x: WARDROBE.x + 0.98, z: WARDROBE.z0 }; // the other two can be pushed inwards (bunker.js)
function buildInside(F, bake) {
  const { x, z0, z1, y } = WARDROBE, d = z1 - z0, zc = (z0 + z1) / 2, parts = [];
  parts.push(...BACK.slice(0, 2).map((b) => b(F))); // its back: four plain boards, two of them fixed
  for (const s of [-1, 1]) parts.push(box(0.025, 2.2, d, F.wood, { x: x + s * 0.985, y: Y + 1.1, z: zc }, 0.4));
  parts.push(box(2, 0.06, d, F.wood, { x, y: Y + 0.07, z: zc }, 0.5), box(2, 0.03, d, F.wood, { x, y: Y + 2.02, z: zc }, 0.4), cyl(0.013, 0.013, 1.96, 7, F.metal, { x, y, z: zc, rz: PI / 2 }, 1.8));
  for (const [dx, a] of [[-0.62, 0.95], [-0.5, 1.25], [0.55, 0.75]]) parts.push(hanger(F).rotateY(a).translate(x + dx, y, zc));
  return bake.geometry(merge(parts));
}

// ---------- the bulb over the stairs; the camera K4 in its corner and its cable ----------
export const BULB = V(15.42, -1.02, 29.35), CABLE = V(1.13, Y + 1.12, 34.86);
// camera 4 itself, its lens towards -z: on the wall, and later somewhere else (fallmaker.js)
export const camera4 = (F) => merge([box(0.1, 0.11, 0.24, F.metal, {}, '#3c3e40'), box(0.085, 0.03, 0.2, F.metal, { y: 0.07 }, '#2a2b2d'), cyl(0.034, 0.038, 0.09, 10, F.metal, { z: -0.155, rx: PI / 2 }, '#1c1d1f'), box(0.05, 0.04, 0.05, F.leather, { y: 0, z: 0.14 }, 0.25)]);
const K4 = V(1.2, -0.38, 34.72);
function buildFixtures(F, bake) {
  const k = K4, C = CABLE, wire = (a, b, rad = 0.007, tint = 0.35) => { const m = a.clone().add(b).multiplyScalar(0.5), len = a.distanceTo(b), g = skin(new THREE.CylinderGeometry(rad, rad, len, 5), F.leather, tint); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); return g.translate(m.x, m.y, m.z); };
  const sag = [V(k.x - 0.06, k.y - 0.05, k.z + 0.1), V(1.06, Y + 1.95, 34.93), V(1.05, Y + 1.5, 34.95), V(1.1, C.y + 0.1, 34.94)], along = [V(1.14, C.y - 0.09, 34.95), V(1.2, Y + 0.6, 34.96), V(1.5, Y + 0.07, 34.95), V(6.9, Y + 0.03, 34.95)];
  return bake.geometry(merge([cyl(0.014, 0.014, 0.3, 6, F.metal, { x: k.x - 0.03, y: k.y + 0.16, z: k.z + 0.08, rx: 0.5 }, 1.2), box(0.1, 0.1, 0.02, F.metal, { x: k.x - 0.05, y: k.y + 0.28, z: 34.98 }, 1.2),
    ...[sag, along].flatMap((l) => l.slice(1).map((b, i) => wire(l[i], b))),
    box(0.1, 0.13, 0.06, F.metal, { x: C.x, y: C.y, z: 34.96 }, '#b8b2a0'), // the socket on the wall
    cyl(0.006, 0.006, 0.36, 5, F.iron, { x: BULB.x - 0.2, y: BULB.y + 0.24, z: BULB.z, rz: PI / 2 }, 1.5), box(0.03, 0.12, 0.09, F.metal, { x: 15.02, y: BULB.y + 0.24, z: BULB.z }, 1), cyl(0.004, 0.004, 0.14, 4, F.leather, { x: BULB.x, y: BULB.y + 0.17, z: BULB.z }, 0.3), cyl(0.021, 0.018, 0.055, 8, F.leather, { x: BULB.x, y: BULB.y + 0.07, z: BULB.z }, 0.3),
  ]));
}

// ---------- in front of your eyes: a hand that reaches for the doors ----------
export const SKIN = '#c79f86', NAIL = '#d9b6a2', WOOL = '#4d5145';
export function sleeve(F) { return merge([cyl(0.041, 0.036, 0.05, 12, F.cloth, { y: -0.075 }, WOOL), cyl(0.05, 0.062, 0.36, 12, F.cloth, { y: -0.27 }, WOOL)]); }
export const dark = (g) => { g.setAttribute('baked', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; }; // no light painted on it
export function buildHands(F) {
  const open = merge([...hand(F.sheet, { curl: [[0.02, 0.12, 0.08], [-0.04, 0.08, 0.08], [0.02, 0.12, 0.08], [0.1, 0.18, 0.12]], spread: [0.1, 0.01, -0.05, -0.14], thumb: { at: [0.036, 0.03, -0.012], dir: [0.6, 0.72, -0.35], bend: [0.15, 0.3] }, tint: SKIN, nails: NAIL }), sleeve(F)]);
  return { open: dark(open) };
}
// A soft round spot of light, for the flame and the bulb
export function glowMap() {
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), g = c.getContext('2d'), d = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  for (const [k, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]]) d.addColorStop(k, `rgba(255,255,255,${a})`);
  g.fillStyle = d; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

// Everything that lies or hangs in the cellar, in the group of its floor
export const wetFloor = (specular = 0x8e9aa2) => new THREE.MeshPhongMaterial({ color: 0x07090b, vertexColors: true, specular, shininess: 55, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export function* buildCellar(level) {
  const F = level.cells, bake = level.bake, group = level.groups[0], add = (m) => { group.add(m); return m; };
  yield;
  const prints = add(new THREE.Mesh(buildPrints(PRINTS, 1.88), wetFloor(0x3c444a)));
  yield;
  const M = MARKS, plane = bake.geometry(new THREE.PlaneGeometry(M.w, M.h, 6, 3).rotateY(-PI / 2).translate(M.x, M.y, M.z));
  yield;
  const marks = add(new THREE.Mesh(plane, withBaked(new THREE.MeshLambertMaterial({ map: paintMarks(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))));
  yield;
  const inside = add(new THREE.Mesh(buildInside(F, bake), level.floorMat));
  yield;
  const back = add(new THREE.Mesh(bake.geometry(merge(BACK.slice(2).map((b) => b(F)))).translate(-HINGE.x, 0, -HINGE.z), level.floorMat)); back.position.set(HINGE.x, 0, HINGE.z);
  yield;
  const swing = add(new THREE.Mesh(bake.geometry(hanger(F).rotateY(0.6).translate(8.12, WARDROBE.y, 23.76)).translate(-8.12, -WARDROBE.y, -23.76), level.floorMat)); swing.position.set(8.12, WARDROBE.y, 23.76);
  yield;
  add(new THREE.Mesh(buildFixtures(F, bake), level.floorMat));
  yield;
  const cam = add(new THREE.Mesh(bake.geometry(camera4(F).rotateX(-0.18).rotateY(-0.9).translate(K4.x, K4.y, K4.z)), level.floorMat)); // looks into the room (content/cameras.js: k4)
  yield;
  const map = glowMap(), bulb = add(new THREE.Mesh(new THREE.SphereGeometry(0.03, 9, 7).scale(1, 1.25, 1), new THREE.MeshBasicMaterial({ color: 0x2a2520 }))), halo = add(new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xffa95a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })));
  bulb.position.copy(BULB); halo.position.copy(BULB); halo.scale.setScalar(0.75);
  yield;
  for (const m of [prints, marks, swing]) m.renderOrder = 1;
  const gap = add(new THREE.Mesh(new THREE.PlaneGeometry(1.94, 2.1), new THREE.MeshBasicMaterial({ color: 0, fog: false }))); gap.position.set(WARDROBE.x, Y + 1.1, WARDROBE.z1 - 0.1); gap.visible = false; // ajar on camera 4: black, whatever its lamp reaches (cellar.js: offTape)
  return { cam, gap, prints, marks, inside, back, swing, bulb, halo, glow: map };
}
