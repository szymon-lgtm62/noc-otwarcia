import * as THREE from 'three';
import { box, cyl, ball, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { beamGeometry, beamMaterial } from './figure.js';
import { FLOORS } from './legend.js';
import { belonging } from './kidsmaker.js';
import { buildPrint } from './print.js';

// Shapes of the scenes 24–28 (docs/AKT-2.md): the broken railing, what is left on the landing, the smear that leads to the wardrobe,
// camera 4 taken down from its wall, the telephone of the reception. What happens with them: fall.js. Metres, in the world.
const PI = Math.PI, G0 = FLOORS[1].y, F1 = FLOORS[2].y, TOP = FLOORS[4].y, CELLAR = FLOORS[0].y;
export const RAIL = { x: 17.5, y: TOP, z: 31 }, LANDING = { x: 17.9, y: F1, z: 32.8 }, WALL = new THREE.Vector3(17, F1 + 1.4, 35.985), CRATE = { x: 6.6, y: CELLAR, z: 32.9 }, DOLL = { x: 5.75, z: 32.9 }; // she stands right in front of the lens, and looks into it

// ---------- the way: over the landing of floor 1, down the service stairs, through the storage, to the wardrobe. [x, z, y, yaw] every half a metre ----------
export const WAY = (() => {
  const out = [], put = (x, z, yaw, y) => out.push([x, z, y, yaw]);
  const walk = (pts, y) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.5)); for (let k = 0; k < n; k++) put(a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n, Math.atan2(a[0] - b[0], a[1] - b[1]), y); } };
  walk([[17.6, 32.6], [19, 32.3], [20, 31.2]], F1);
  for (const base of [G0, CELLAR]) {
    for (let i = 9; i >= 0; i--) put(20, 26.25 + i * 0.5, 0, base + 1.75 + (i + 0.5) * 0.175); // down along the east side…
    walk([[20, 25.9], [19.2, 25.1], [16.8, 25.1], [16, 25.9]], base + 1.75);
    for (let i = 9; i >= 0; i--) put(16, 30.75 - i * 0.5, PI, base + (i + 0.5) * 0.175); // …and the west side
    if (base === G0) walk([[16, 31.2], [17, 32.1], [19, 32.1], [20, 31.2]], base);
  }
  walk([[16, 31.2], [15.3, 32.4], [13.6, 32.9], [9, 32.3], [7.7, 31], [7.5, 27], [8, 24.35]], CELLAR);
  return out;
})();
function smear() { // four pieces of a smear, torn, darker at the edges where it has dried
  const c = Object.assign(document.createElement('canvas'), { width: 128, height: 64 }), g = c.getContext('2d'), r = mulberry32(41);
  for (let v = 0; v < 4; v++) for (let i = 0; i < 26; i++) {
    const x = v * 32 + 6 + r() * 20, w = 1 + r() * 2.6, from = r() < 0.6 ? 0 : r() * 40, to = r() < 0.6 ? 64 : from + 10 + r() * 24, a = 0.28 + r() * 0.5;
    for (let y = from; y < Math.min(64, to); y++) { if (r() < 0.12) continue; g.fillStyle = `rgba(${[34, 42, 26][i % 3]},${[5, 7, 4][i % 3]},${[5, 7, 4][i % 3]},${a})`; g.fillRect(x + Math.sin(y * 0.09 + v + i) * 1.2, y, w, 1); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
}
function buildSmear(bake) {
  const from = [0, 1, 2, 3, 4].map((i) => [WALL.x + 0.08 + i * 0.12, 35.6 - i * 0.55, F1, Math.atan2(-0.12, 0.55)]); // …from the wall with the hand (print.js)
  const r = mulberry32(6), parts = [...WAY, ...from].map(([x, z, y, yaw], i) => { const g = new THREE.PlaneGeometry(0.42 + 0.1 * r(), 0.52), uv = g.attributes.uv, v = (i * 3 + ((r() * 2) | 0)) % 4; for (let k = 0; k < 4; k++) uv.setX(k, (v + uv.getX(k)) / 4); return g.rotateX(-PI / 2).rotateY(yaw).translate(x + (r() - 0.5) * 0.08, y + 0.022, z); });
  const m = new THREE.Mesh(bake.geometry(merge(parts)), withBaked(new THREE.MeshPhongMaterial({ map: smear(), transparent: true, depthWrite: false, specular: 0x3a2220, shininess: 50, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))); m.renderOrder = 1; return m;
}

// ---------- the railing of the attic, broken ----------
function buildBroken(F) {
  const { x, y, z } = RAIL, raw = '#c9a070', W = F.darkWood;
  return merge([
    box(0.07, 0.62, 0.07, W, { x: x - 0.46, y: y + 0.31, z, rz: 0.05 }, 1.3), box(0.05, 0.12, 0.05, W, { x: x - 0.475, y: y + 0.66, z, rz: 0.35 }, raw),
    box(0.4, 0.06, 0.08, W, { x: x - 0.3, y: y + 0.84, z: z - 0.04, rz: -0.42, ry: 0.25 }, 1.3), box(0.12, 0.035, 0.05, W, { x: x - 0.09, y: y + 0.73, z: z - 0.09, rz: -0.6 }, raw),
    box(0.045, 0.7, 0.045, W, { x: x + 0.2, y: y - 0.12, z: z - 0.1, rz: 0.75, rx: 0.3 }, 1.3), box(0.04, 0.12, 0.03, W, { x: x - 0.04, y: y + 0.14, z: z - 0.16, rz: 0.9 }, raw),
    box(0.07, 0.4, 0.07, W, { x: x + 0.47, y: y + 0.2, z, rz: -0.12 }, 1.3), box(0.05, 0.12, 0.04, W, { x: x + 0.5, y: y + 0.45, z, rz: -0.3 }, raw),
  ]);
}

// ---------- on the landing: a torch that still burns, and a shoe ----------
export const TORCH = { x: LANDING.x + 0.1, y: F1 + 0.05, z: LANDING.z + 0.45, yaw: -PI / 2 + 0.35 }; // where it lies, and shines: along the landing, at the way they were taken
function buildLeft(F) {
  const torch = merge([cyl(0.024, 0.024, 0.17, 10, F.metal, { rx: PI / 2 }, '#33363a'), cyl(0.038, 0.026, 0.06, 12, F.metal, { z: -0.11, rx: PI / 2 }, '#4a4e54')]).rotateY(TORCH.yaw).translate(TORCH.x, TORCH.y, TORCH.z);
  const S = F.leather, shoe = merge([box(0.1, 0.028, 0.29, S, { y: 0.014 }, '#1a1512'), box(0.094, 0.06, 0.15, S, { y: 0.055, z: -0.06 }, '#5a4230'), ball(0.05, S, { y: 0.05, z: -0.125 }, '#5a4230'), box(0.092, 0.13, 0.12, S, { y: 0.09, z: 0.075 }, '#4e3828'), box(0.06, 0.02, 0.09, S, { y: 0.158, z: 0.075 }, '#0d0a08'), ...[0, 1, 2].map((i) => box(0.07, 0.008, 0.012, F.sheet, { y: 0.088 + i * 0.012, z: -0.05 + i * 0.035 }, '#cfc4ae'))]).rotateZ(1.35).rotateY(0.7).translate(LANDING.x + 1.05, F1 + 0.06, LANDING.z - 0.05);
  return { torch, shoe };
}

// ---------- on a recording only: a small arm that reaches up from the stairs. Its hand is at 0,0,0; it comes from +z ----------
function buildArm(F) { return merge([cyl(0.045, 0.062, 0.5, 8, F.sheet, { y: 0.03, z: 0.3, rx: PI / 2 - 0.1 }, '#c9b98f'), ball(0.062, F.sheet, { z: 0.02 }, '#e6d9b4'), ...[-0.045, -0.015, 0.018, 0.048].map((x) => cyl(0.014, 0.016, 0.1, 6, F.sheet, { x, y: 0.02, z: -0.065, rx: -PI / 2 + 0.4 }, '#e6d9b4'))]); }

// ---------- camera 4, taken down: on a tripod, its lens at the height of a child's face ----------
function buildTaken(F, cam) {
  const { x, y, z } = CRATE, top = y + 0.76, legs = [0, 2.1, 4.2].map((a) => { const g = cyl(0.014, 0.014, 0.84, 6, F.metal, { y: -0.4 }, 0.5); return g.rotateZ(0.34).rotateY(a).translate(x, top, z); }); // the tripod: nothing hides whoever stands behind it
  return merge([...legs, cyl(0.035, 0.035, 0.09, 8, F.metal, { x, y: top, z }, 0.5),
    cam.rotateY(PI / 2).translate(x - 0.02, y + 0.82, z), cyl(0.008, 0.008, 0.7, 5, F.leather, { x: x + 0.14, y: y + 0.45, z: z + 0.05, rz: 0.12 }, 0.35), cyl(0.008, 0.008, 0.6, 5, F.leather, { x: x + 0.45, y: y + 0.02, z: z + 0.15, rx: PI / 2, ry: 1 }, 0.35)]); // the cable, torn out
}

// ---------- the telephone on the counter: red like the one in the office. Its cord hangs over the edge, and ends there ----------
export const PHONE = { x: 38.47, y: 1.07, z: 34.3 };
function buildPhone(F) {
  const red = '#8e2b20', dark = '#4a140e', P = F.metal, wire = (pts) => pts.slice(1).map((b, i) => { const a = pts[i], d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), l = d.length(); return cyl(0.0055, 0.0055, l + 0.006, 5, P, {}, dark).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); });
  const turn = (g) => g.rotateY(-PI / 2 - 0.25).scale(1.25, 1.25, 1.25).translate(PHONE.x, PHONE.y, PHONE.z);
  const body = [box(0.2, 0.05, 0.18, P, { y: 0.025 }, red), box(0.17, 0.05, 0.12, P, { y: 0.07, z: -0.02 }, red), cyl(0.05, 0.054, 0.014, 20, P, { y: 0.068, z: 0.05, rx: 0.45 }, dark), cyl(0.03, 0.03, 0.006, 16, P, { y: 0.078, z: 0.054, rx: 0.45 }, '#d8cfb4'),
    ...Array.from({ length: 10 }, (_, i) => { const a = -0.6 + i * 0.5; return cyl(0.0065, 0.0065, 0.004, 6, P, { x: Math.sin(a) * 0.04, y: 0.077 + Math.cos(a) * 0.017, z: 0.053 - Math.cos(a) * 0.036, rx: 0.45 }, '#d8cfb4'); }), ...[-0.055, 0.055].map((x) => box(0.024, 0.03, 0.05, P, { x, y: 0.105, z: -0.03 }, dark))].map(turn);
  const cord = wire([[38.52, 1.082, 34.2], [38.4, 1.078, 34.0], [38.22, 1.078, 33.94], [38.08, 1.078, 33.9], [38.045, 1.04, 33.9], [38.035, 0.5, 33.92], [38.02, 0.06, 33.9], [37.93, 0.014, 33.86], [37.72, 0.012, 33.9], [37.6, 0.014, 33.99]]);
  const ends = [[-0.012, 0.004], [0.002, -0.008], [0.012, 0.007]].map(([a, b]) => cyl(0.004, 0.003, 0.07, 4, F.gold, { x: 37.575 + b, y: 0.016, z: 34.015 + a * 1.6, rx: PI / 2, ry: 0, rz: 0.7 + a * 20 }, 1.6)); // three bare wires
  const receiver = [cyl(0.0165, 0.0165, 0.17, 8, P, { y: 0.138, z: -0.03, rz: PI / 2 }, red), ...[-0.085, 0.085].map((x) => cyl(0.029, 0.026, 0.034, 12, P, { x, y: 0.126, z: -0.03 }, red))].map(turn);
  return { body: merge([...body, ...cord, ...ends]), receiver: merge(receiver) };
}

// ---------- the door between the hall and the service stairs: both leaves stand open against the wall, since always ----------
const LEAF = { x: 20.93, z: 34, w: 1.46 };
const buildLeaf = (F) => merge([box(0.045, 2.1, LEAF.w, F.darkWood, { y: 1.05, z: LEAF.w / 2 }, 1.5), ...[0.55, 1.5].map((y) => box(0.052, 0.7, LEAF.w - 0.34, F.wood, { y, z: LEAF.w / 2 }, 0.8)), ball(0.035, F.gold, { x: 0.05, y: 1.02, z: LEAF.w - 0.09 }, 1), ball(0.035, F.gold, { x: -0.05, y: 1.02, z: LEAF.w - 0.09 }, 1)]);

// the chair in front of the monitors, and how high one sits
const hungScarf = (F) => { // over the back of the chair: on the floor of the lift it lies in a loop, here it hangs
  const { x, z } = CHAIR, band = (h, y, dz, ends) => [box(0.15, h, 0.02, F.sheet, { x: x + 0.04, y: y - h / 2, z: z - 0.19 + dz }, '#c42420'), ...[0.1, 0.17].map((d) => box(0.152, 0.03, 0.023, F.sheet, { x: x + 0.04, y: y - h + d, z: z - 0.19 + dz }, '#6e0d0a')), ...[-0.06, -0.03, 0, 0.03, 0.06].map((d) => box(0.012, 0.07, 0.012, F.sheet, { x: x + 0.04 + d, y: y - h - 0.03, z: z - 0.19 + dz }, '#a81c18'))];
  return merge([...band(0.52, G0 + 0.985, -0.035), ...band(0.34, G0 + 0.985, 0.035), box(0.15, 0.02, 0.09, F.sheet, { x: x + 0.04, y: G0 + 0.985, z: z - 0.19 }, '#c42420')]);
};
export const CHAIR = { x: 45.5, z: 39.5, y: G0 + 0.472 };

export function* buildFall(level, cam) {
  const F = level.cells, g = level.groups, mat = level.floorMat, bake = (x) => level.bake.geometry(x), add = (group, m) => { group.add(m); m.visible = false; return m; };
  yield;
  const blood = add(g.stairs, buildSmear(level.bake)), broken = add(g.stairs, new THREE.Mesh(bake(buildBroken(F)), mat)), left = add(g.stairs, new THREE.Group()), L = buildLeft(F), torch = new THREE.Group();
  torch.position.set(TORCH.x, TORCH.y, TORCH.z); torch.add(new THREE.Mesh(bake(L.torch).translate(-TORCH.x, -TORCH.y, -TORCH.z), mat)); left.add(new THREE.Mesh(bake(L.shoe), mat), torch); // it still rolls a little when you come (fall.js)
  yield;
  const beam = new THREE.Mesh(beamGeometry(4), beamMaterial()); beam.position.set(-Math.sin(TORCH.yaw) * 0.12, 0, -Math.cos(TORCH.yaw) * 0.12); beam.rotation.set(0.36, TORCH.yaw, 0, 'YXZ'); torch.add(beam); // 0.36: the cone itself points down
  yield;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), new THREE.MeshBasicMaterial({ color: 0xfff2cc, fog: false })); lens.position.set(-Math.sin(TORCH.yaw) * 0.145, 0, -Math.cos(TORCH.yaw) * 0.145); lens.rotation.y = TORCH.yaw + PI; torch.add(lens);
  yield;
  const tel = buildPhone(F), phone = add(g[1], new THREE.Mesh(bake(tel.body), mat)), receiver = add(g[1], new THREE.Mesh(bake(tel.receiver), mat)); phone.visible = receiver.visible = true;
  yield;
  const leaves = [[LEAF.z, 1], [LEAF.z - 3, -1]].map(([z, s]) => { const m = add(g.stairs, new THREE.Mesh(bake(buildLeaf(F).rotateY(s < 0 ? PI : 0).translate(LEAF.x, G0, z)).translate(-LEAF.x, -G0, -z), mat)); m.position.set(LEAF.x, G0, z); m.visible = true; return m; }),
    leaf = { get shut() { return Math.abs(leaves[0].rotation.y) / PI; }, set shut(k) { leaves.forEach((m, i) => { m.rotation.y = (i ? 1 : -1) * PI * k; }); } };
  // what the one from the base has left on the chair
  const things = Object.fromEntries(['ewa', 'magda', 'tomek', 'zbyszek'].map((id) => [id, add(g[1], new THREE.Mesh(bake(id === 'ewa' ? hungScarf(F) : belonging(F, id, CHAIR).translate(0, CHAIR.y, 0)), mat))]));
  yield;
  const arm = add(g.stairs, new THREE.Mesh(buildArm(F).scale(1.35, 1.35, 1.35), new THREE.MeshBasicMaterial({ vertexColors: true, color: 0xc8c8c8 }))), taken = add(g[0], new THREE.Mesh(bake(buildTaken(F, cam)), mat));
  // the piece of railing that breaks: one of many equal ones
  let whole = null; const m = new THREE.Matrix4(), p = new THREE.Vector3();
  yield;
  g.stairs.traverse((o) => { if (o.isInstancedMesh && !whole) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); p.setFromMatrixPosition(m); if (Math.abs(p.x - RAIL.x) < 0.3 && Math.abs(p.z - RAIL.z) < 0.2 && Math.abs(p.y - RAIL.y) < 0.3) { whole = { mesh: o, i, at: m.clone() }; break; } } });
  yield;
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const print = add(g.stairs, buildPrint(level.bake, WALL)); yield; // the hand of the front door (print.js), on the wall where the smear begins
  return { print, blood, broken, left, torch, phone, receiver, leaf, things, arm, taken, whole, rail(on) { if (broken.visible === !on) return; broken.visible = !on; if (whole) { whole.mesh.setMatrixAt(whole.i, on ? whole.at : none); whole.mesh.instanceMatrix.needsUpdate = true; } } };
}
