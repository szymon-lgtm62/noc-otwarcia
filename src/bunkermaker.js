import * as THREE from 'three';
import { box, cyl, ball, ring, place, plane, skin, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { makeSign } from './signs.js';
import { holdUp } from './fearmaker.js';
import { WARDROBE, glowMap, buildPrints, wetFloor } from './cellarmaker.js';
import { PL } from './content/pl.js';
import { FLOORS } from './legend.js';

// Shapes and pictures of the scenes 29–30 (docs/AKT-2.md): the many wet footprints in the storage, the tunnel, the bunker with everything in it, the
// photograph. What happens with them: bunker.js. Metres, in the world.
const PI = Math.PI, Y = FLOORS[0].y, TOP = 3.5;
const canvas = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
const picture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- wet feet from everywhere: from the way out, the boiler room, where she stood, the shelves. All of them end at the wardrobe ----------
const PATHS = [
  [[13.6, 32.7], [11.6, 31.7], [9.4, 31.1], [8.6, 29.4], [8.35, 27], [8.3, 24.75]],
  [[7.5, 34.6], [7.25, 32.2], [7.05, 29.4], [7.4, 27], [7.85, 24.7]],
  [[5.1, 32.2], [5.7, 31.1], [6.5, 29.9], [6.65, 28], [7.1, 26], [7.6, 24.8]],
  [[2.5, 27.2], [4.2, 26.7], [5.8, 26], [6.8, 25.3], [7.3, 24.6]],
  [[12.4, 25.6], [11, 25.5], [9.7, 25.2], [8.7, 24.6]],
];
export const TRAILS = PATHS.map((path) => {
  const c = new THREE.CatmullRomCurve3(path.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = Math.round(c.getLength() / 0.62), out = [];
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n), s = i % 2 ? 1 : -1; out.push([p.x - d.z * 0.11 * s, p.z + d.x * 0.11 * s, Math.atan2(-d.x, -d.z), s]); }
  return out;
});

// ---------- the tunnel: pipes and cables along both sides, wooden props, lamps that have been dead for years ----------
function buildTunnel(F) {
  const P = [], H = 2.2, rust = '#6e5140', grey = '#6a6c68';
  // along the first arm (x = 8.5, going north), then the second (z = 10.5, going east)
  for (const [y, rad, side, tint] of [[1.96, 0.055, 1, rust], [1.8, 0.035, 1, grey], [0.35, 0.05, -1, rust]]) {
    const d = side * (0.5 - rad - 0.015), x = 8.5 + d, z = 10.5 + d; // they turn the corner together
    P.push(cyl(rad, rad, 22.2 - z, 7, F.metal, { x, y: Y + y, z: (22.2 + z) / 2, rx: PI / 2 }, tint), cyl(rad, rad, 25 - x, 7, F.metal, { x: (25 + x) / 2, y: Y + y, z, rz: PI / 2 }, tint), ball(rad * 1.3, F.metal, { x, y: Y + y, z }, tint));
  }
  for (let i = 0; i < 10; i++) { // frames that hold the roof up
    const north = i < 4, x = north ? 8.5 : 10.4 + (i - 4) * 2.7, z = north ? 20.6 - i * 2.7 : 10.5, a = north ? 0 : PI / 2, lean = ((i * 7) % 5 - 2) * 0.008;
    P.push(...[box(0.96, 0.1, 0.12, F.wood, { y: H - 0.055 }, 0.5), ...[-1, 1].map((s) => box(0.075, H, 0.1, F.wood, { x: s * 0.46, y: H / 2, rz: s * lean }, 0.45))].map((g) => place(g, { x, y: Y, z, ry: a })));
  }
  for (const [x, z, a] of [[8.5, 19.2, 0], [8.5, 13.8, 0], [13, 10.5, PI / 2], [20, 10.5, PI / 2]]) P.push(...[box(0.12, 0.05, 0.22, F.metal, { x: -0.1, y: H - 0.03 }, 0.7), cyl(0.045, 0.055, 0.07, 10, F.sheet, { x: -0.1, y: H - 0.08 }, '#4e4a3c')].map((g) => place(g, { x, y: Y, z, ry: a })));
  return merge(P);
}

// ---------- the bunker ----------
export const TABLE = { x: 34.4, z: 10.6, y: Y + 0.76 }, PHOTO = { x: 34.25, y: TABLE.y + 0.012, z: 10.62 }, CANDLE = { x: 34.62, y: TABLE.y + 0.1, z: 10.12 };
export const RAIL = { x0: 28.7, x1: 33.3, z: 6.14, ys: [1.62, 1.02] }; // twenty small hangers in two rows, at the height of children
const SACKS = [[28.3, 14.4, 1.25, 0.27], [29.7, 15.3, 1.5, 0.3], [32.8, 15.2, 1.35, 0.28], [34.2, 14.4, 1.6, 0.31], [35.6, 15.3, 1.2, 0.26], [36.5, 14.2, 1.45, 0.29], [36.6, 12.6, 1.3, 0.27], [27.2, 15.4, 1.1, 0.25]];
export const SWING = [31.3, 14.3, 1.42, 0.29]; // the one that still moves a little
// what one cannot walk through: tiles of the map
export const BLOCKED = [[34, 10], [37, 7], [37, 8], [37, 9], [37, 10], [25, 13], [25, 14], ...[...SACKS, SWING].map(([x, z]) => [Math.floor(x), Math.floor(z)])].map(([x, z]) => ({ f: 0, x, z }));
// A sack, hung up by its bottom end: heavy, tied twice. at 0,0,0 = the hook in the ceiling
function sack(F, long, r, seed) {
  const rnd = mulberry32(seed), rope = 0.55 + rnd() * 0.25, top = -rope, tint = ['#6f6049', '#645640', '#776850'][seed % 3];
  const line = [[0.02, 0], [0.05, 0.03], [0.045, 0.09], [r * 0.7, 0.2], [r * 0.92, 0.36 * long], [r, 0.62 * long], [r * 0.93, 0.8 * long], [r * 0.6, 0.94 * long], [0.02, long]].map(([a, y]) => new THREE.Vector2(a, -y));
  const g = new THREE.LatheGeometry(line, 11), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.09 * Math.sin(a * 3 + y * 5 + seed) + 0.06 * Math.sin(a * 5 - y * 9); p.setXYZ(i, x * k, y, z * k); }
  g.computeVertexNormals();
  return merge([skin(g.toNonIndexed(), F.cloth, tint).translate(0, top, 0), cyl(0.014, 0.014, rope + 0.06, 6, F.planks, { y: top / 2 }, 0.9), ring(0.052, 0.014, F.planks, { y: top - 0.06, rx: PI / 2 }, 1), ring(r * 0.99, 0.013, F.planks, { y: top - 0.6 * long, rx: PI / 2, rz: 0.1 }, 0.9), cyl(0.03, 0.03, 0.03, 8, F.metal, { y: -0.01 }, 0.7)].map((q) => (q.index ? q.toNonIndexed() : q)));
}
// a hanger for a child's coat: thick, painted once, light against the wall
const small = (F) => merge([ring(0.02, 0.006, F.metal, { y: -0.012 }, 1.6), cyl(0.005, 0.005, 0.05, 5, F.metal, { y: -0.05 }, 1.6), box(0.33, 0.02, 0.022, F.sheet, { y: -0.155 }, '#b79a6c'), ...[-1, 1].map((s) => box(0.185, 0.026, 0.024, F.sheet, { x: s * 0.084, y: -0.112, rz: -s * 0.48 }, '#c4a678'))]);
function* buildRoom(F) {
  const P = [], put = (g, at) => P.push(place(g, at)), steel = '#6d766e', dark = '#3d443f';
  // the table, two chairs of bent tube with a vinyl seat, a third one on its side
  put(merge([box(1.3, 0.035, 0.75, F.wood, { y: 0.74 }, '#a08a62'), box(1.32, 0.02, 0.77, F.metal, { y: 0.718 }, '#8a8c88'), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => cyl(0.018, 0.018, 0.72, 6, F.metal, { x: a * 0.58, y: 0.36, z: b * 0.31 }, '#8a8c88'))]), { x: TABLE.x, y: Y, z: TABLE.z, ry: PI / 2 });
  yield;
  const chair = () => merge([box(0.42, 0.05, 0.4, F.leather, { y: 0.45 }, '#5a2a20'), box(0.42, 0.24, 0.04, F.leather, { y: 0.78, z: 0.2, rx: 0.12 }, '#5a2a20'), ...[-1, 1].flatMap((s) => [cyl(0.012, 0.012, 0.9, 6, F.metal, { x: s * 0.2, y: 0.45, z: 0.2, rx: 0.06 }, '#90928e'), cyl(0.012, 0.012, 0.45, 6, F.metal, { x: s * 0.2, y: 0.22, z: -0.18 }, '#90928e'), cyl(0.012, 0.012, 0.4, 6, F.metal, { x: s * 0.2, y: 0.02, z: 0.01, rx: PI / 2 }, '#90928e')])]);
  yield;
  put(chair(), { x: 35.55, y: Y, z: 10.5, ry: PI / 2 - 0.2 }); put(chair(), { x: 34.7, y: Y, z: 9.3, ry: PI + 0.25 }); put(chair(), { x: 26.6, y: Y + 0.22, z: 8.2, rx: PI / 2, rz: 0.6 });
  // steel cabinets with dials and dead lamps: something was measured here
  for (let i = 0; i < 4; i++) {
    const z = 7.5 + i * 0.98, S = (g) => P.push(g);
    S(box(0.55, 2, 0.94, F.metal, { x: 37.7, y: Y + 1, z }, steel)); S(box(0.02, 1.86, 0.84, F.metal, { x: 37.42, y: Y + 1, z }, i % 2 ? dark : '#59625b'));
    if (i % 2) for (const [y, s] of [[1.62, 1], [1.62, -1], [1.3, 0]]) S(...[place(skin(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 14), F.sheet, '#b5ae94'), { x: 37.4, y: Y + y, z: z + s * 0.2, rz: PI / 2 })]), S(box(0.012, 0.075, 0.008, F.iron, { x: 37.38, y: Y + y + 0.025, z: z + s * 0.2 + 0.015, rx: 0.6 * (s || 0.4) }, 0.4));
    else for (let k = 0; k < 8; k++) S(ball(0.018, F.sheet, { x: 37.4, y: Y + 1.7 - (k % 2) * 0.13, z: z - 0.27 + (k >> 1) * 0.18 }, k === 5 ? '#6a1f18' : '#3f3a30'));
    S(box(0.03, 0.03, 0.14, F.metal, { x: 37.4, y: Y + 0.95, z: z + 0.3 }, 1.2));
  }
  // a desk of sheet iron, a telephone of the works without a dial, a folder
  put(merge([box(0.75, 0.04, 1.7, F.metal, { y: 0.76 }, '#767d74'), box(0.7, 0.72, 0.5, F.metal, { y: 0.38, z: -0.55 }, steel), box(0.7, 0.72, 0.5, F.metal, { y: 0.38, z: 0.55 }, steel), ...[-1, 1].flatMap((s) => [0.2, 0.44, 0.64].map((y) => box(0.02, 0.02, 0.16, F.iron, { x: 0.36, y, z: s * 0.55 }, 1.4))), box(0.2, 0.07, 0.17, F.metal, { x: 0.05, y: 0.815, z: -0.45 }, '#23211f'), cyl(0.018, 0.018, 0.2, 7, F.metal, { x: 0.05, y: 0.875, z: -0.45, rx: PI / 2 }, '#1a1917'), box(0.24, 0.02, 0.32, F.sheet, { x: 0.02, y: 0.79, z: 0.25, ry: 0.2 }, '#8a7a52')]), { x: 25.5, y: Y, z: 14.1 });
  // pipes and an air duct under the ceiling, a dead fluorescent lamp, one end of it hanging
  P.push(box(12.9, 0.34, 0.42, F.metal, { x: 31.5, y: Y + 3.28, z: 6.6 }, '#5d625c'), ...[28, 31.5, 35].map((x) => box(0.05, 0.4, 0.48, F.metal, { x, y: Y + 3.28, z: 6.6 }, '#4a4e49')), ...[[12.4, 0.07, '#6e5140'], [12.75, 0.04, '#6a6c68']].map(([z, r, t]) => cyl(r, r, 12.9, 8, F.metal, { x: 31.5, y: Y + 3.2, z, rz: PI / 2 }, t)));
  yield;
  put(merge([box(1.3, 0.06, 0.16, F.metal, {}, '#8e9089'), ...[-1, 1].map((s) => cyl(0.018, 0.018, 1.2, 7, F.sheet, { y: -0.045, z: s * 0.04, rz: PI / 2 }, '#a9a894'))]), { x: 33.3, y: Y + 2.75, z: 10.6, rz: 0.12, ry: 0.1 });
  yield;
  P.push(...[-0.6, 0.6].map((d) => cyl(0.004, 0.004, 0.75 - d * 0.12, 4, F.iron, { x: 33.3 + d, y: Y + 3.15 + d * 0.06, z: 10.6 - d * 0.1 }, 0.5)));
  // the clock over the desk: it stopped at midnight
  put(merge([cyl(0.19, 0.19, 0.05, 20, F.metal, { rx: PI / 2 }, '#4c504b'), cyl(0.165, 0.165, 0.052, 20, F.sheet, { rx: PI / 2, z: 0.003 }, '#b9b295'), box(0.012, 0.12, 0.004, F.iron, { x: 0.004, y: 0.055, z: 0.032 }, 0.3), box(0.016, 0.085, 0.004, F.iron, { x: -0.004, y: 0.04, z: 0.034 }, 0.3)]), { x: 25.04, y: Y + 2.15, z: 13.6, ry: PI / 2 });
  // two rails with small hangers
  for (const y of RAIL.ys) P.push(cyl(0.012, 0.012, RAIL.x1 - RAIL.x0 + 0.5, 7, F.metal, { x: (RAIL.x0 + RAIL.x1) / 2, y: Y + y, z: RAIL.z + 0.07, rz: PI / 2 }, 1.5), ...[RAIL.x0 - 0.2, (RAIL.x0 + RAIL.x1) / 2, RAIL.x1 + 0.2].map((x) => box(0.03, 0.03, 0.12, F.metal, { x, y: Y + y, z: RAIL.z - 0.06 + 0.04 }, 1.2)));
  yield;
  hung.forEach(({ x, y }, i) => P.push(small(F).rotateY(((i * 13) % 7 - 3) * 0.06).translate(x, y, RAIL.z + 0.07)));
  // wax: stumps on the points of the sign, puddles that have run together
  const r = mulberry32(8);
  yield;
  for (let i = 0; i < 11; i++) { const a = -PI / 2 + (i * 2 * PI) / 11, d = i % 2 ? 1.5 : 1.32, x = SIGN.x + Math.cos(a) * d, z = SIGN.z + Math.sin(a) * d, h = 0.02 + r() * 0.09; P.push(cyl(0.028, 0.034, h, 8, F.sheet, { x, y: Y + h / 2 + 0.006, z }, '#b8aa86'), cyl(0.05 + r() * 0.09, 0.07 + r() * 0.1, 0.012, 9, F.sheet, { x: x + (r() - 0.5) * 0.08, y: Y + 0.006, z: z + (r() - 0.5) * 0.08, ry: r() * 3 }, '#a89a78'), cyl(0.004, 0.004, 0.018, 4, F.iron, { x, y: Y + h + 0.012, z }, 0.3)); }
  yield;
  P.push(cyl(0.024, 0.027, 0.1, 9, F.sheet, { x: CANDLE.x, y: TABLE.y + 0.05, z: CANDLE.z }, '#d6c8a0'), cyl(0.075, 0.09, 0.012, 10, F.sheet, { x: CANDLE.x, y: TABLE.y + 0.006, z: CANDLE.z }, '#c8ba94'));
  yield;
  SACKS.forEach(([x, z, l, rad], i) => put(sack(F, l, rad, i + 1), { x, y: Y + TOP, z, ry: i * 1.3 }));
  yield;
  return merge(P.map((g) => (g.index ? g.toNonIndexed() : g)));
}
export const SIGN = { x: 30.6, z: 11, size: 5 };
const hung = Array.from({ length: 20 }, (_, i) => ({ x: RAIL.x0 + ((i % 10) * (RAIL.x1 - RAIL.x0)) / 9, y: Y + RAIL.ys[(i / 10) | 0] }));

// twenty cards, typed: a list somebody has kept in order
function buildCards(bake) {
  const [c, g] = canvas(512, 320), r = mulberry32(20), W = 128, H = 64, parts = [];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  PL.bunker.names.forEach((name, i) => {
    const x = (i % 4) * W, y = ((i / 4) | 0) * H; g.fillStyle = ['#a39a7c', '#9a9073', '#aaa184'][i % 3]; g.fillRect(x, y, W, H);
    for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(84,62,30,${r() * 0.16})`; g.fillRect(x + r() * W, y + r() * H, 1 + r() * 5, 1 + r() * 2); }
    g.fillStyle = '#1b1714'; g.font = 'bold 34px "Courier New", Courier, monospace'; g.fillText(name, x + W / 2 + (r() - 0.5) * 6, y + H * 0.56 + (r() - 0.5) * 5, W - 10);
    g.beginPath(); g.arc(x + W / 2, y + 6, 3, 0, 7); g.fill();
    const geo = new THREE.PlaneGeometry(0.3, 0.15), uv = geo.attributes.uv, at = hung[i];
    for (let k = 0; k < 4; k++) uv.setXY(k, (x + 1 + uv.getX(k) * (W - 2)) / 512, 1 - (y + 1 + (1 - uv.getY(k)) * (H - 2)) / 320);
    parts.push(place(geo, { x: at.x, y: at.y - 0.33, z: RAIL.z + 0.1, rz: (r() - 0.5) * 0.14, rx: -0.05 }));
  });
  return new THREE.Mesh(bake.geometry(merge(parts)), withBaked(new THREE.MeshLambertMaterial({ map: picture(c), emissive: 0x2a2822, side: THREE.DoubleSide })));
}

// ---------- the photograph: the opening of the hotel. A colour film of those years; where his face should be, the flash has burnt a hole ----------
export const SHOT = { w: 0.36, h: 0.27 };
function* photograph() {
  const W = 512, H = 384, [c, top] = canvas(W, H), [far, soft] = canvas(W / 4, H / 4), [mid, near] = canvas(W / 2, H / 2), r = mulberry32(77), B = 16, F = 44; // a white edge, wider below
  soft.scale(0.25, 0.25); near.scale(0.5, 0.5); let g = soft; // what is far from the lens is drawn small and comes out blurred, the hand is sharp
  const poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }, disc = (x, y, a, b, f, t = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
  top.fillStyle = '#d9d2bd'; top.fillRect(0, 0, W, H); top.save(); top.beginPath(); top.rect(B, B, W - 2 * B, H - B - F); top.clip(); top.imageSmoothingQuality = 'high';
  // the front of the hotel: burgundy, gold, the big door
  g.fillStyle = '#5b2a26'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 34) { g.fillStyle = 'rgba(20,6,6,0.28)'; g.fillRect(x, 0, 4, H); }
  g.fillStyle = '#2b1614'; g.fillRect(150, 70, 212, 300); g.fillStyle = '#b48a3c'; g.fillRect(144, 62, 224, 9); g.fillRect(144, 62, 7, 320); g.fillRect(361, 62, 7, 320);
  g.fillStyle = '#d0a548'; g.font = 'bold 36px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.fillText(PL.bunker.hotel, W / 2, 52);
  yield;
  // guests on both sides: suits, perms, all of them look at the ribbon
  const guest = (x, y, s, suit, skin2, hair, side) => { g.save(); g.translate(x, y); g.scale(s, s); poly([[-10, 0], [10, 0], [30, 14], [36, 150], [-36, 150], [-30, 14]], suit); poly([[-7, 0], [7, 0], [0, 40]], '#cfc7b0'); disc(0, -20, 17, 20, hair); disc(side * 3, -16, 12.5, 16, skin2); g.fillStyle = 'rgba(50,28,20,0.6)'; for (const k of [-1, 1]) g.fillRect(side * 6 + k * 5 - 1.5, -19, 3, 2); g.fillRect(side * 6 - 3, -7, 6, 1.5); g.restore(); };
  for (const q of [[52, 168, 0.95, '#3c4038', '#b98d70', '#2e2018', 1], [112, 156, 0.9, '#6a5a3e', '#c0967a', '#54361e', 1], [402, 158, 0.92, '#33383e', '#b88c70', '#241a14', -1], [464, 172, 1, '#7a3a34', '#c69c80', '#6a4422', -1]]) guest(...q);
  const night = g.createRadialGradient(256, 190, 60, 256, 190, 300); night.addColorStop(0, 'rgba(14,6,4,0)'); night.addColorStop(1, 'rgba(14,6,4,0.82)'); g.fillStyle = night; g.fillRect(0, 0, W, H); // the flash does not reach the edges
  yield;
  top.drawImage(far, 0, 0, W, H); g = near;
  for (const [x, y, s, side] of [[52, 168, 0.95, 1], [112, 156, 0.9, 1], [402, 158, 0.92, -1], [464, 172, 1, -1]]) { // they have faces: only he has not
    const X = x + side * 5 * s, e = (a, b, w, h, f) => { g.fillStyle = f; g.fillRect(X + a * s - (w * s) / 2, y + b * s, w * s, h * s); };
    for (const k of [-1, 1]) { e(k * 5.5, -20, 4.4, 3.4, '#1d120e'); e(k * 5.5, -24.5, 7, 1.8, 'rgba(40,24,16,0.8)'); } e(0, -16, 2.4, 7, 'rgba(90,50,34,0.55)'); e(0, -6.5, 10, 2.6, '#5e2a22'); e(0, -4, 7, 1.4, 'rgba(255,230,210,0.4)');
  }
  // the man in the middle, larger than all of them: the suit, the tie and the handkerchief of an office you have been in today
  poly([[232, 158], [280, 158], [334, 184], [356, 330], [366, 384], [146, 384], [156, 330], [178, 184]], '#57524c'); poly([[178, 184], [156, 330], [146, 384], [176, 384], [190, 230]], 'rgba(0,0,0,0.25)');
  yield;
  poly([[236, 156], [276, 156], [256, 270]], '#b9b4a2'); poly([[249, 164], [263, 164], [268, 246], [256, 262], [244, 246]], '#6b2420'); poly([[232, 158], [214, 190], [250, 290], [256, 268]], '#3f3a36'); poly([[280, 158], [298, 190], [262, 290], [256, 268]], '#3f3a36'); poly([[292, 214], [318, 211], [318, 217], [293, 220]], '#cfc8b4');
  yield;
  disc(256, 122, 33, 42, '#30261e'); disc(256, 130, 25, 34, '#b98d72');
  for (const [x0, x1] of [[150, 250], [366, 268]]) { const s = g.createLinearGradient(x0, 0, x1, 0); s.addColorStop(0, 'rgba(8,5,4,0.75)'); s.addColorStop(1, 'rgba(8,5,4,0)'); poly([[x0, 384], [x0 + (x1 - x0) * 0.25, 180], [x1, 158], [x1, 384]], s); } // round shoulders
  yield;
  top.drawImage(mid, 0, 0, W, H); g = top;
  yield;
  // the ribbon across, his hand with the scissors in front of everything
  poly([[0, 300], [W, 286], [W, 306], [0, 322]], '#a3201c'); poly([[0, 300], [W, 286], [W, 290], [0, 305]], '#c8443a');
  const skin1 = '#c39a7d', edge = '#8a6048';
  for (const [tip, a, b, tint] of [[[150, 276], [256, 292], [252, 308], '#30363a'], [[156, 326], [256, 290], [260, 304], '#4a5156']]) { poly([tip, a, b], tint); g.strokeStyle = 'rgba(214,222,226,0.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...tip); g.lineTo(...a); g.stroke(); } disc(208, 299, 4, 4, '#c8ccce'); // the scissors
  // his arm comes down from the shoulder and bends at the elbow
  poly([[318, 186], [340, 190], [372, 262], [380, 316], [356, 336], [304, 322], [304, 284], [336, 280]], '#5d5851'); poly([[372, 262], [380, 316], [356, 336], [304, 322], [306, 310], [350, 316]], 'rgba(10,7,5,0.45)');
  g.strokeStyle = 'rgba(16,11,9,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(318, 196); g.lineTo(336, 280); g.lineTo(304, 284); g.stroke(); poly([[296, 285], [308, 284], [308, 321], [297, 321]], '#c9c4b2');
  yield;
  g.save(); g.translate(300, 303); g.scale(0.78, 0.78); g.translate(-312, -300); // the hand
  yield;
  poly([[312, 276], [312, 326], [270, 334], [246, 318], [250, 282], [276, 266]], skin1); poly([[312, 312], [312, 326], [270, 334], [248, 320]], 'rgba(96,54,34,0.4)');
  for (const [x, y, l, t, w] of [[262, 278, 34, -0.2, 10], [252, 292, 37, -0.08, 10.5], [252, 307, 36, 0.06, 10.5], [258, 321, 30, 0.2, 9]]) { disc(x, y, l, w + 1.6, edge, t); disc(x, y - 1, l, w, skin1, t); disc(x + 2, y + w * 0.45, l * 0.8, w * 0.42, 'rgba(96,54,34,0.28)', t); disc(x - l + 6, y - 2, 4.5, 3.4, '#d9b79c', t); }
  g.restore();
  // …and on it the signet: a band of gold, a round face, a dark square standing on its corner (officemaker.js: buildBoss)
  const X = 252, Z = 303; g.strokeStyle = '#7c5614'; g.lineWidth = 9; g.beginPath(); g.ellipse(X, Z + 2, 5, 11, 0.06, 0, 7); g.stroke(); g.strokeStyle = '#e8b84a'; g.lineWidth = 6; g.beginPath(); g.ellipse(X, Z + 2, 5, 11, 0.06, 0, 7); g.stroke();
  yield;
  disc(X, Z + 1, 17.5, 16.5, '#6e4a10'); disc(X, Z, 15.6, 14.6, '#e8b84a'); disc(X, Z, 12.8, 12, '#dcae4c');
  g.strokeStyle = '#3a2408'; g.lineWidth = 3.4; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(X, Z - 8); g.lineTo(X + 7.6, Z); g.lineTo(X, Z + 8); g.lineTo(X - 7.6, Z); g.closePath(); g.stroke();
  yield;
  disc(X - 6.5, Z - 6.5, 4, 2.2, '#fff2c4', -0.6);
  // the flash, thrown back by the glass of the door exactly where his face is
  const f = g.createRadialGradient(256, 124, 6, 256, 124, 92); for (const [k, a] of [[0, 1], [0.34, 0.98], [0.52, 0.55], [1, 0]]) f.addColorStop(k, `rgba(255,248,226,${a})`); g.fillStyle = f; g.fillRect(150, 20, 212, 212);
  g.strokeStyle = 'rgba(255,248,226,0.35)'; g.lineWidth = 3; for (const a of [0.35, 1.9, 3.5, 5]) { g.beginPath(); g.moveTo(256, 124); g.lineTo(256 + Math.cos(a) * 120, 124 + Math.sin(a) * 120); g.stroke(); }
  yield;
  // the colours have gone the way of that film: reddish shadows, a yellow veil
  g.fillStyle = 'rgba(196,140,70,0.13)'; g.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '30,12,8' : '255,236,200'},${r() * 0.1})`; g.fillRect(r() * W, r() * H, 2, 2); }
  g.restore();
  g.fillStyle = '#2a2420'; g.font = 'bold 21px "Courier New", Courier, monospace'; g.textAlign = 'center'; g.fillText(PL.bunker.caption, W / 2, H - 16);
  g.fillStyle = 'rgba(90,66,30,0.3)'; for (const [x, y, a] of [[8, 372, 30], [500, 14, 26]]) { g.beginPath(); g.arc(x, y, a, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(400, 0); g.lineTo(452, 60); g.lineTo(512, 88); g.stroke(); // a crease
  return picture(c);
}

export function* buildBunker(level) {
  const F = level.cells, bake = level.bake, g = level.groups.under, mat = level.floorMat, add = (m) => { g.add(m); return m; };
  yield;
  const wet = wetFloor(); wet.color.set(0x1d262e); wet.shininess = 5; const trails = TRAILS.map((t) => { const m = new THREE.Mesh(buildPrints(t), wet); m.visible = false; level.groups[0].add(m); return m; });
  yield;
  const tunnel = buildTunnel(F); yield;
  add(new THREE.Mesh(yield* bake.steps(tunnel), mat)); yield;
  const room = yield* buildRoom(F); yield;
  add(new THREE.Mesh(yield* bake.steps(room), mat)); yield;
  add(buildCards(bake));
  yield;
  const sign = makeSign({ size: SIGN.size, old: true, seed: 9 }).put([SIGN.x, Y + 0.012, SIGN.z], [0, 1, 0], 0.4, bake).draw(1); add(sign.mesh);
  yield;
  const [sx, sz, long, rad] = SWING, swing = add(new THREE.Mesh(bake.geometry(sack(F, long, rad, 12).translate(sx, Y + TOP, sz)).translate(-sx, -Y - TOP, -sz), mat)); swing.position.set(sx, Y + TOP, sz);
  // the candle: the only light down here that is not yours
  const map = glowMap(), glow = (w, h, color, y) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.scale.set(w, h, 1); m.position.set(CANDLE.x, CANDLE.y + y, CANDLE.z); return add(m); };
  yield;
  const halo = glow(1.1, 1.1, 0x8a4414, 0.03), flame = glow(0.06, 0.14, 0xffd890, 0.05);
  // the photograph on the table, and in your hands
  const shot = yield* photograph(); yield; const photo = add(new THREE.Mesh(bake.geometry(new THREE.PlaneGeometry(SHOT.w * 0.62, SHOT.h * 0.62).rotateX(-PI / 2).rotateY(-PI / 2 + 0.25).translate(PHOTO.x, PHOTO.y, PHOTO.z)), withBaked(new THREE.MeshLambertMaterial({ map: shot, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }))));
  const held = holdUp(F, mat.map, shot, SHOT, 0.25); held.visible = false;
  // dust that trickles from the roof of the tunnel
  const N = 60, dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3).fill(-99), 3).setUsage(THREE.DynamicDrawUsage));
  yield;
  const dust = add(new THREE.Points(dg, new THREE.PointsMaterial({ size: 0.02, color: 0x8a8070, transparent: true, opacity: 0.55, depthWrite: false }))); dust.frustumCulled = false;
  // the black slit where two boards of the back have come loose
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 2.14).translate(WARDROBE.x + 0.02, Y + 1.12, WARDROBE.z0 + 0.014), new THREE.MeshBasicMaterial({ color: 0, fog: false })); slit.visible = false; level.groups[0].add(slit);
  return { trails, slit, sign, swing, halo, flame, photo, held, dust };
}
