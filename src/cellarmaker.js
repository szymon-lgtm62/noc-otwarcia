import * as THREE from 'three';
import { box, cyl, ball, place, skin, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { hand } from './officemaker.js';

// Shapes and pictures of the cellar scenes (docs/AKT-1.md ch. 6); what happens with them: cellar.js. Metres, in the world.
export const Y = -3.5; // the floor of the cellar
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- wet footprints of a child: from the middle of the storage, out of nowhere, to the wardrobe ----------
// [x, z, which way they walk (0 = north), 1 right / -1 left]; the last two stand side by side at its doors
const PATH = [[5.05, 32.25], [6.2, 31.35], [6.75, 29.6], [7.35, 27.9], [7.85, 26.3], [8.02, 24.9]], STEP = 0.66, APART = 0.115; // metres from one foot to the next, and how far off the line each of them comes down: from afar it has to be steps, not a crack in the floor
export const PRINTS = (() => {
  const curve = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => V(x, 0, z))), n = Math.round(curve.getLength() / STEP), out = [];
  for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), d = curve.getTangentAt(i / n), side = i % 2 ? 1 : -1; out.push([p.x + -d.z * APART * side, p.z + d.x * APART * side, Math.atan2(-d.x, -d.z), side]); }
  return [...out, [8.13, 24.42, -0.1, 1], [7.89, 24.4, 0.12, -1]];
})();
// One bare foot, a right one: the outline of the sole [across, along], toes towards -z, and the toes [across, along, half width, half length]
const SOLE = [[0, 0.112], [0.024, 0.1], [0.03, 0.074], [0.026, 0.045], [0.031, 0.012], [0.045, -0.022], [0.049, -0.047], [0.034, -0.062], [0.004, -0.07], [-0.026, -0.072], [-0.04, -0.056], [-0.036, -0.028], [-0.016, 0.004], [-0.008, 0.036], [-0.022, 0.066], [-0.025, 0.092]];
const TOES = [[-0.03, -0.099, 0.0155, 0.019], [-0.002, -0.106, 0.0105, 0.0135], [0.02, -0.099, 0.0098, 0.0125], [0.039, -0.086, 0.0092, 0.0112], [0.0555, -0.067, 0.0088, 0.01]], SIZE = 1.5; // larger than life by a third: on a phone it is a few pixels
export function buildPrints(prints = PRINTS) { // a print may have a fifth number: the height it lies at (left out: the floor of the cellar)
  const P = [], N = [], C = [], r = mulberry32(12), ripple = 0.8;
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
    patch(turn(oval(0.085, 0.155, 14)), at + 0.002, [1, 0.44], [1, 0], 0.55);
    patch(turn([...SOLE].reverse()), at + 0.005, [1, wet], [1, wet]);
    for (const [u, v, a, b] of TOES) patch(turn(oval(a, b).map(([p, q]) => [u + p, v + q])), at + 0.005, [1, wet], [1, wet], 0.7);
    for (let n = r() + 0.6 + 3.4 * fresh; n > 1; n--) { const u = (r() - 0.5) * 0.3, v = (r() - 0.5) * 0.42, a = 0.004 + r() * r() * 0.013; patch(turn(oval(a, a, 7).map(([p, q]) => [u + p, v + q])), at + 0.004, [1, wet], [1, wet], 0.6); } // what has dripped off beside it
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4));
  return g;
}

// ---------- the wall beside the way out: soot and nails, dragged from the door into the storage, as high as a child reaches ----------
export const MARKS = { x: 13.985, y: Y + 0.88, z: 30.78, w: 2.3, h: 0.86 };
function paintMarks() {
  const W = 480, H = 180, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), r = mulberry32(31);
  const spot = (x, y, a, w = 1, h = w) => { g.globalAlpha = Math.min(1, Math.max(0, a)); g.fillRect(Math.round(x), Math.round(y), w, h); };
  // a thick soft line of soot from one point to another
  const line = (x0, y0, x1, y1, w, a, tint = '#080605') => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; g.fillStyle = tint; for (let k = 0; k < w * 2.4; k++) { const q = r() * PI * 2, d = Math.sqrt(r()) * w * 0.5; spot(x + Math.cos(q) * d, y + Math.sin(q) * d, a); } } };
  // One hand: it takes hold with its palm at (x, y), fingers spread towards the door (right), and is torn away to the left over `long` pixels, sinking by `drop`
  function grab(x, y, long, drop, { turn = 0, k = 1, nails = 1, lens = [1, 1, 1, 1], fan = 1 } = {}) { // lens: how much of each finger has left a print; fan: how far they are spread
    const at = (u, v) => [x + (u * Math.cos(turn) - v * Math.sin(turn)) * k, y + (u * Math.sin(turn) + v * Math.cos(turn)) * k];
    const F = [[-10.5, 19, -0.34], [-3.6, 23, -0.1], [3.6, 22, 0.12], [10, 16.5, 0.36]].map(([v, len, a], i) => ({ v, len: len * (0.92 + r() * 0.16), a: a * fan + (r() - 0.5) * 0.16, print: lens[i], end: long * (0.45 + r() * 0.55), wave: r() * 6 })); // short and thick: a child's
    // what the fingers left while they slid: broad and black at first, then thinner…
    for (const f of F) {
      const [sx, sy] = at(8, f.v), path = (d) => sy + drop * (d / long) ** 1.4 + Math.sin(d * 0.04 + f.wave) * 3 + Math.sin(d * 0.013 + f.wave * 2) * 3.5 + f.v * 0.25 * (d / long);
      for (let d = 0; d < f.end; d++) { const p = d / f.end, w = 4.6 * (1 - p) + 1, y0 = path(d); g.fillStyle = '#080605'; for (let j = 0; j < w * 1.6; j++) spot(sx - d, y0 + (r() - 0.5) * w, 0.55 * (1 - p * 0.75)); }
      // …and where they bent and the nails went into the plaster: pale, sharp, down to where they broke off
      if (nails) { const from = f.end * (0.16 + r() * 0.12), to = f.end * (1 + r() * 0.12); for (let d = from; d < to; d++) { const y0 = path(d) + Math.sin(d * 0.6) * 0.4; g.fillStyle = '#efe6d0'; spot(sx - d, y0, 0.95 * nails); g.fillStyle = '#050403'; spot(sx - d, y0 + 1, 0.7 * nails); if (r() < 0.09) { g.fillStyle = '#e4dac2'; spot(sx - d, y0 + (r() < 0.5 ? -1 : 2), 0.8, 2, 1); } } }
    }
    // the hand itself, pressed on hard: palm, fingers in three pads, thumb
    for (const [u, v, w] of [[0, -5, 13], [0, 5, 13], [-6, 0, 15], [6, 0, 13], [4, -8, 8], [4, 8, 8]]) { const [px, py] = at(u, v); line(px, py, px + 0.5, py, w * k, 0.8); }
    for (const f of F) for (const [p0, p1] of [[0.3, 0.5], [0.58, 0.76], [0.85, 1]]) { if (p0 > f.print) continue; const c = Math.cos(f.a), s = Math.sin(f.a), [ax, ay] = at(6 + f.len * p0 * c, f.v + f.len * p0 * s), [bx, by] = at(6 + f.len * p1 * c, f.v + f.len * p1 * s); line(ax, ay, bx, by, (p0 > 0.8 ? 8 : 6.8) * k, 0.6 + r() * 0.3); }
    const [ax, ay] = at(-4, 11), [bx, by] = at(6, 20); line(ax, ay, bx, by, 7.4 * k, 0.8);
  }
  grab(424, 48, 190, 16, { turn: -0.3, fan: 1.25 });
  grab(438, 126, 262, 6, { turn: 0.22, lens: [1, 1, 1, 0.6], fan: 0.8 });
  grab(232, 62, 150, 40, { turn: 0.42, k: 0.94, lens: [0.5, 1, 1, 1] });
  grab(150, 132, 128, 12, { turn: -0.1, k: 0.96, lens: [1, 1, 0.55, 0.2], fan: 1.5 }); // the last one, and then nothing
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

// ---------- in front of your eyes: a hand that reaches for the doors; the same hand with a lighter; the cigarette in your mouth ----------
export const SKIN = '#c79f86', NAIL = '#d9b6a2', WOOL = '#4d5145';
export const LIGHTER = V(-0.03, 0.15, -0.045); // the top of the lighter in the fist: there the flame stands
export function sleeve(F) { return merge([cyl(0.041, 0.036, 0.05, 12, F.cloth, { y: -0.075 }, WOOL), cyl(0.05, 0.062, 0.36, 12, F.cloth, { y: -0.27 }, WOOL)]); }
export const dark = (g) => { g.setAttribute('baked', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); return g; }; // no light painted on it
export function buildHands(F) {
  const open = merge([...hand(F.sheet, { curl: [[0.02, 0.12, 0.08], [-0.04, 0.08, 0.08], [0.02, 0.12, 0.08], [0.1, 0.18, 0.12]], spread: [0.1, 0.01, -0.05, -0.14], thumb: { at: [0.036, 0.03, -0.012], dir: [0.6, 0.72, -0.35], bend: [0.15, 0.3] }, tint: SKIN, nails: NAIL }), sleeve(F)]);
  const fist = merge([...hand(F.sheet, { curl: [[0.95, 1.25, 0.7], [1.1, 1.3, 0.75], [1.2, 1.3, 0.8], [1.25, 1.3, 0.8]], spread: [0.04, 0, -0.02, -0.05], thumb: { at: [0.036, 0.042, -0.02], dir: [0.12, 0.82, -0.55], bend: [0.1, 0.35] }, tint: SKIN, nails: NAIL }), sleeve(F),
    box(0.022, 0.1, 0.036, F.metal, { x: LIGHTER.x, y: LIGHTER.y - 0.07, z: LIGHTER.z }, '#a9aab0'), box(0.0225, 0.003, 0.0365, F.metal, { x: LIGHTER.x, y: LIGHTER.y - 0.032, z: LIGHTER.z }, '#4a4b50'), box(0.018, 0.022, 0.028, F.metal, { x: LIGHTER.x, y: LIGHTER.y - 0.012, z: LIGHTER.z - 0.002 }, '#6b6d72'), cyl(0.008, 0.008, 0.014, 8, F.iron, { x: LIGHTER.x, y: LIGHTER.y - 0.003, z: LIGHTER.z + 0.014, rz: PI / 2 }, 2.4)]);
  const cig = merge([cyl(0.0042, 0.0042, 0.06, 8, F.sheet, { y: 0.043 }, '#efe8d6'), cyl(0.0043, 0.0043, 0.026, 8, F.sheet, {}, '#b0733a')]);
  return { open: dark(open), fist: dark(fist), cig: dark(cig) };
}
// A soft round spot of light, for the flame and the bulb
export function glowMap() {
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), g = c.getContext('2d'), d = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  for (const [k, a] of [[0, 1], [0.25, 0.62], [0.55, 0.2], [1, 0]]) d.addColorStop(k, `rgba(255,255,255,${a})`);
  g.fillStyle = d; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}

// Everything that lies or hangs in the cellar, in the group of its floor
export const wetFloor = () => new THREE.MeshPhongMaterial({ color: 0x07090b, vertexColors: true, specular: 0x8e9aa2, shininess: 55, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export function* buildCellar(level) {
  const F = level.cells, bake = level.bake, group = level.groups[0], add = (m) => { group.add(m); return m; };
  yield;
  const prints = add(new THREE.Mesh(buildPrints(), wetFloor()));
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
