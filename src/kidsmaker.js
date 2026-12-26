import * as THREE from 'three';
import { box, cyl, ball, plane, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { makeSign } from './signs.js';
import { buildPrints, wetFloor, glowMap } from './cellarmaker.js';
import { LIFT_H } from './dress.js';
import { FLOORS } from './legend.js';
import { PL } from './content/pl.js';
import { RADIO, radioParts } from './radiomaker.js';
import { T } from './tuning.js';

// Shapes and pictures of the scenes 17–23 (docs/AKT-2.md); what happens with them: kids.js. Metres, in the world.
const PI = Math.PI, F1 = FLOORS[2].y, F2 = FLOORS[3].y;
const canvas = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d')]; };
const picture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };

// ---------- signs that nobody has painted: [x, height above the floor, z, the way it faces, turned by, size, only when you had one painted yourself] ----------
// Each row appears at once, when nobody looks at any of its places. All of them are the one sign of signs.js
const N = [0, 0, -1], S = [0, 0, 1], E = [1, 0, 0], W = [-1, 0, 0], DOWN = [0, -1, 0];
export const SIGNS = {
  // the corridor you have just come through (seen from the window), its south wall and its north wall between the doors
  corridor: [[8.0, 1.5, 32.02, S, 0.12, 1.5], [6.4, 1.62, 33.98, N, -0.2, 1.35], [12.7, 1.45, 33.98, N, 0.3, 1.2, 1], [5.6, 3.47, 33, DOWN, 0.5, 1.6, 1], [10.2, 3.47, 33, DOWN, -0.9, 1.7, 1]],
  // the end with the window, once you have turned your back on it; and the room you have been in
  behind: [[2.6, 1.5, 33.98, N, 0.35, 1.45], [2.4, 1.7, 32.02, S, -0.3, 1.1, 1], [1.6, 3.47, 33, DOWN, 1.4, 1.5, 1], [3.5, 1.5, 24.02, S, -0.25, 1.5, 1], [3.6, 3.47, 28, DOWN, 0.2, 2, 1]],
  // the landing of the service stairs and the gallery
  landing: [[18.5, 1.55, 35.98, N, 0.2, 1.6], [16.6, 3.47, 33.4, DOWN, 0.7, 1.7, 1], [22.02, 1.6, 34.95, E, -0.15, 1.5, 1], [24.6, 1.6, 36.98, N, 0.25, 1.4, 1]],
};
// apartment 203: the bedroom
const BURNT = [[57.98, 1.55, 35.1, W, 0.1, 1.9], [54.2, 1.6, 33.02, S, -0.18, 1.7], [54.6, 1.55, 40.98, N, 0.3, 1.5], [54.4, 3.47, 37, DOWN, 0.4, 2.6]];
function signs(bake, list, sign, y) {
  const parts = list.map(([x, h, z, n, turn, size]) => { const s = makeSign({ size }); s.put([x, y + h, z], n, turn, bake); const g = s.mesh.geometry.clone(); s.dispose(); return g; });
  const m = new THREE.Mesh(merge(parts), sign.mesh.material); m.renderOrder = 1; m.visible = false;
  return m;
}

// ---------- what the children have drawn, on the wall of room 101 ----------
const wax = (g, r, pts, colour, w = 2, fill = false) => { // a crayon: a line that shakes and has holes in it
  g.fillStyle = colour;
  const dot = (x, y) => { if (r() < 0.86) g.fillRect(Math.round(x + r() * 1.6 - 0.8), Math.round(y + r() * 1.6 - 0.8), w, w); };
  for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let k = 0; k <= n; k++) dot(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n); }
  if (fill) { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; g.save(); g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.clip(); for (let d = x0 - (y1 - y0); d < x1; d += w + 1.5) wax(g, r, [[d, y1], [d + (y1 - y0), y0]], colour, w); g.restore(); }
};
const circle = (x, y, a, b = a, n = 14) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * 2 * PI) * a, y + Math.sin((i / n) * 2 * PI) * b]);
function child(g, r, x, y, k, dress, hair, hands = [[-9, 10], [9, 10]]) { // head, a triangle or a box, sticks
  wax(g, r, circle(x, y, 5 * k), '#5a4030', 1); wax(g, r, [[x - 2 * k, y - 1], [x - 2 * k, y]], '#222', 1); wax(g, r, [[x + 2 * k, y - 1], [x + 2 * k, y]], '#222', 1);
  wax(g, r, [[x - 2.4 * k, y + 1.6 * k], [x, y + 3 * k], [x + 2.4 * k, y + 1.6 * k]], '#a02020', 1); // smiling
  wax(g, r, [[x - 5 * k, y - 3 * k], [x, y - 6.5 * k], [x + 5 * k, y - 3 * k]], hair, 2);
  wax(g, r, [[x, y + 5 * k], [x - 7 * k, y + 19 * k], [x + 7 * k, y + 19 * k], [x, y + 5 * k]], dress, 2, true);
  for (const [dx, dy] of hands) wax(g, r, [[x, y + 9 * k], [x + dx * k, y + dy * k]], '#5a4030', 1);
  for (const s of [-3, 3]) wax(g, r, [[x + s * k, y + 19 * k], [x + s * k, y + 25 * k]], '#5a4030', 1);
}
const DRAWINGS = [
  // the ball: everybody hand in hand under paper chains
  [96, 68, (g, r) => { for (let i = 0; i < 6; i++) wax(g, r, circle(8 + i * 16, 6 + (i % 2) * 3, 6, 4, 9), ['#c03030', '#2a6ab0', '#d0a020', '#3a8a3a'][i % 4], 1); ['#c04070', '#3060b0', '#d0a020', '#409040', '#7a3a9a'].forEach((c, i) => child(g, r, 14 + i * 17, 26, 0.95, c, ['#5a3a1a', '#d0a040', '#222', '#8a3a1a', '#5a3a1a'][i])); }],
  // a knight with a red balloon
  [60, 76, (g, r) => { child(g, r, 24, 34, 1.3, '#8a94a0', '#8a94a0', [[-9, 12], [11, 0]]); wax(g, r, [[38, 35], [41, 27], [42, 22]], '#444', 1); wax(g, r, circle(43, 13, 8, 9), '#c81818', 2, true); wax(g, r, [[8, 40], [11, 60]], '#777', 2); }],
  // a princess
  [58, 74, (g, r) => { child(g, r, 29, 24, 1.5, '#d86a9a', '#d0a040'); wax(g, r, [[21, 15], [23, 8], [26, 13], [29, 6], [32, 13], [35, 8], [37, 15]], '#d0a020', 2); wax(g, r, circle(10, 58, 5, 3), '#409040', 1); }],
  // a house and those who wait there
  [92, 66, (g, r) => { wax(g, r, [[14, 60], [14, 32], [50, 32], [50, 60], [14, 60]], '#a05a2a', 2); wax(g, r, [[10, 32], [32, 12], [54, 32], [10, 32]], '#b02a20', 2, true); wax(g, r, [[27, 60], [27, 45], [37, 45], [37, 60]], '#5a3a1a', 2); wax(g, r, circle(80, 11, 7), '#e0b020', 2, true); child(g, r, 64, 34, 0.9, '#3060b0', '#5a3a1a'); child(g, r, 80, 41, 0.62, '#c04070', '#5a3a1a'); }],
];
function buildDrawings(bake) {
  const [c, g] = canvas(256, 256), r = mulberry32(77), parts = [], put = (x, y, u, v, w, h, size, turn, yaw = 0, at = [3.5, 24.015]) => {
    const p = new THREE.PlaneGeometry((w / 100) * size, (h / 100) * size, 3, 3), uv = p.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (u + uv.getX(i) * w) / 256, 1 - (v + (1 - uv.getY(i)) * h) / 256);
    parts.push(p.rotateZ(turn).rotateY(yaw).translate(at[0] + x, F1 + y, at[1]));
  };
  const sheet = (u, v, w, h, draw) => { g.save(); g.translate(u, v); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = '#d9d2bd'; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h * 0.12; i++) { g.fillStyle = r() < 0.5 ? '#cfc7b0' : '#e2dcc9'; g.fillRect((r() * w) | 0, (r() * h) | 0, 1, 1); } draw(g, r); g.fillStyle = '#b8c0c4'; g.globalAlpha = 0.55; g.fillRect(w / 2 - 6, 0, 12, 4); g.restore(); };
  let u = 0, v = 0, row = 0; const at = [];
  for (const [w, h, draw] of DRAWINGS) { if (u + w > 256) { u = 0; v += row + 2; row = 0; } sheet(u, v, w, h, draw); at.push([u, v, w, h]); u += w + 2; row = Math.max(row, h); }
  sheet(0, 160, 128, 92, (q, s) => { q.font = 'bold 25px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; PL.kids.letter.forEach((line, i) => { q.fillStyle = ['#1e3f8a', '#1e3f8a', '#a81e1e'][i]; q.save(); q.translate(64, 19 + i * 25); q.rotate((s() - 0.5) * 0.09); q.scale(Math.min(1, 116 / q.measureText(line).width), 1); q.fillText(line, 0, 0); q.restore(); }); wax(q, s, circle(12, 82, 4), '#c81818', 1, true); wax(q, s, circle(116, 82, 4), '#c81818', 1, true); });
  put(-0.72, 1.62, ...at[0], 0.62, 0.05); put(-0.1, 1.86, ...at[1], 0.62, -0.06); put(0.78, 1.72, ...at[2], 0.62, 0.04); put(-0.98, 1.05, ...at[3], 0.62, -0.03);
  put(0.18, 1.18, 0, 160, 128, 92, 0.66, 0.03);
  return new THREE.Mesh(bake.geometry(merge(parts)), withBaked(new THREE.MeshLambertMaterial({ map: picture(c) })));
}

// …and beside it, on their hooks, the bags the costumes came in: flat, open, empty
function buildBags(level) {
  const F = level.cells, y = F1 + 1.95, parts = [];
  [1.35, 1.95, 2.45, 5.05, 5.6, 6.3].forEach((x, i) => {
    const turn = [0.03, -0.05, 0.02, -0.03, 0.06, -0.02][i], tint = ['#8f98a2', '#a19a86', '#8d9aa4', '#a19a86', '#9aa39a', '#8f98a2'][i], one = [
      box(0.02, 0.05, 0.06, F.gold, { x: 0, y: 0, z: 0.03 }), cyl(0.006, 0.006, 0.1, 5, F.iron, { x: 0, y: -0.05, z: 0.05 }, 1.6), // the hook, the hanger
      ...[-1, 1].map((s) => box(0.24, 0.016, 0.016, F.wood, { x: s * 0.1, y: -0.13, z: 0.05, rz: -s * 0.4 })),
      ...[-1, 1].map((s) => box(0.2, 0.74 + 0.05 * s, 0.02, F.sheet, { x: s * 0.115, y: -0.55, z: 0.045 + 0.012 * s, rz: s * 0.035 }, tint)), // two flaps, the zip between them undone
      box(0.03, 0.7, 0.012, F.darkWood, { x: 0.004, y: -0.56, z: 0.036 }, 0.35), box(0.09, 0.055, 0.008, F.paper || F.sheet, { x: 0.11, y: -0.3, z: 0.07 }, '#e6dcc0'),
    ];
    parts.push(merge(one).rotateZ(turn).translate(x, y, 24.02));
  });
  return new THREE.Mesh(level.bake.geometry(merge(parts)), level.floorMat);
}

// ---------- the west window of the corridor: the fire ladder behind the glass, a grate in front of it ----------
const PANE = { x: [11 / 64, 53 / 64], y: [1, 2.7] }; // as in hallwindow.js
// The picture is 2 m wide and 1.7 m high, both panes side by side. The ladder stands whole in the right-hand one, cold and pale; the grate is dark, warm and thick: two things that never melt into one
function buildWindow(level) {
  const W = 256, H = 224, [c, g] = canvas(W, H), r = mulberry32(9), night = g.createLinearGradient(0, 0, 0, H), rect = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  night.addColorStop(0, '#0a1020'); night.addColorStop(0.65, '#1b2a44'); night.addColorStop(1, '#2c3d58'); g.fillStyle = night; g.fillRect(0, 0, W, H);
  // a roof across the yard with snow on it, one window lit far away; the snow on the sill outside
  rect('#0a0e18', 0, 150, 128, 74); rect('#8fa0ba', 0, 145, 128, 6); rect('#0a0e18', 34, 122, 14, 26); rect('#8fa0ba', 33, 118, 16, 5); rect('#b98a40', 78, 174, 7, 10);
  for (const [x, w, y] of [[0, 128, 206], [128, 128, 210]]) { g.fillStyle = '#c9d5e6'; g.beginPath(); g.moveTo(x, H); g.lineTo(x, y); for (let i = 0; i <= 8; i++) g.lineTo(x + (w * i) / 8, y + Math.sin(i * 1.7 + x) * 3); g.lineTo(x + w, H); g.fill(); }
  // the ladder: two rails, rungs with snow lying on them
  const L = 163, R = 221, rail = 8;
  for (let y = 14; y < H; y += 34) { rect('#05070c', L, y + 7, R - L, 4); rect('#7d8ea8', L, y, R - L, 7); rect('#f2f6fc', L + rail, y - 6, R - L - rail, 6); }
  for (const x of [L, R]) { rect('#05070c', x + rail, 0, 3, H); rect('#7d8ea8', x, 0, rail, H); rect('#dbe5f2', x, 0, 3, H); }
  for (let i = 0; i < 190; i++) { g.fillStyle = `rgba(222,232,246,${0.35 + r() * 0.5})`; const s = r() < 0.3 ? 3 : 2; g.fillRect((r() * W) | 0, (r() * H) | 0, s, s); }
  const parts = [], h = PANE.y[1] - PANE.y[0], w = PANE.x[1] - PANE.x[0];
  for (const i of [0, 1]) { const p = new THREE.PlaneGeometry(w, h), uv = p.attributes.uv, u0 = (1 - i) / 2 + PANE.x[0] / 2; for (let k = 0; k < uv.count; k++) uv.setX(k, u0 + uv.getX(k) * (w / 2)); parts.push(p.rotateY(PI / 2).translate(1.012, F1 + (PANE.y[0] + PANE.y[1]) / 2, 32.5 + i)); }
  const F = level.cells, bars = [], z0 = 32.06, z1 = 33.94, RUST = '#b8764c', N = 6;
  for (let i = 0; i <= N; i++) bars.push(box(0.045, 2.02, 0.045, F.iron, { x: 1.1, y: F1 + 1.85, z: z0 + ((z1 - z0) * i) / N, ry: PI / 4 }, RUST));
  for (const y of [0.88, 1.5, 2.14, 2.82]) bars.push(box(0.03, 0.075, z1 - z0 + 0.14, F.iron, { x: 1.115, y: F1 + y, z: 33 }, '#d08a56'));
  for (const y of [0.88, 2.82]) for (const z of [z0, 33, z1]) bars.push(box(0.05, 0.16, 0.14, F.iron, { x: 1.05, y: F1 + y, z }, RUST), ball(0.03, F.metal, { x: 1.135, y: F1 + y, z }, 0.9)); // welded to plates in the wall
  return { view: new THREE.Mesh(merge(parts), new THREE.MeshBasicMaterial({ map: picture(c), color: 0x8a8a8a })), grate: new THREE.Mesh(level.bake.geometry(merge(bars)), level.floorMat) };
}

// ---------- one thing that belonged to somebody, lying on the floor at { x, z }: a merged geometry ----------
const LARGER = { ewa: 1.25, magda: 1.6, tomek: 1.6, zbyszek: 1.55 };
export function belonging(F, id, at) {
  const things = {
    // one long band dropped in a loop, darker stripes and a fringe at both ends
    ewa: () => {
      const N = 44, on = (k) => { const a = -0.7 + k * 5.6; return [at.x + Math.sin(a) * 0.17 + (k - 0.5) * 0.1, at.z - 0.27 + k * 0.5 + Math.cos(a) * 0.09]; };
      return Array.from({ length: N }, (_, i) => { const [x0, z0] = on(i / N), [x1, z1] = on((i + 1) / N), turn = Math.atan2(x1 - x0, z1 - z0), end = i === 0 || i === N - 1, y = 0.022 + 0.02 * Math.sin((i / N) * PI) + 0.006 * Math.sin(i * 1.3);
        return [box(0.115, 0.02, Math.hypot(x1 - x0, z1 - z0) + 0.012, F.sheet, { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry: turn }, [3, 6, N - 4, N - 7].includes(i) ? '#6e0d0a' : '#c42420'),
          ...(end ? [-0.045, -0.022, 0, 0.022, 0.045].map((d) => { const s = i ? 1 : -1; return box(0.009, 0.01, 0.07, F.sheet, { x: (i ? x1 : x0) + Math.sin(turn) * s * 0.035 + Math.cos(turn) * d, y: 0.018, z: (i ? z1 : z0) + Math.cos(turn) * s * 0.035 - Math.sin(turn) * d, ry: turn }, '#a81c18'); }) : [])]; }).flat();
    },
    magda: () => [cyl(0.075, 0.075, 0.014, 18, F.gold, { x: at.x, y: 0.025, z: at.z }), cyl(0.056, 0.056, 0.018, 18, F.gold, { x: at.x, y: 0.026, z: at.z }, 0.55), box(0.05, 0.02, 0.012, F.gold, { x: at.x, y: 0.029, z: at.z }, 1.3)],
    tomek: () => [...Array.from({ length: 26 }, (_, i) => ball(0.0125, F.darkWood, { x: at.x + Math.cos(i * 0.2417) * (0.13 + 0.02 * Math.sin(i * 1.1)), y: 0.026, z: at.z + Math.sin(i * 0.2417) * (0.1 + 0.02 * Math.cos(i)) }, '#6a4024')), ...[0, 1, 2].map((i) => ball(0.0125, F.darkWood, { x: at.x - 0.15 - i * 0.035, y: 0.026, z: at.z + 0.01 * i }, '#6a4024')), box(0.11, 0.012, 0.018, F.metal, { x: at.x - 0.29, y: 0.024, z: at.z + 0.03 }, 1.4), box(0.018, 0.012, 0.07, F.metal, { x: at.x - 0.265, y: 0.024, z: at.z + 0.03 }, 1.4)],
    zbyszek: () => [box(0.13, 0.035, 0.19, F.metal, { x: at.x, y: 0.03, z: at.z, ry: 0.5 }, 1.25), cyl(0.02, 0.02, 0.04, 8, F.iron, { x: at.x + 0.055, y: 0.03, z: at.z + 0.105, rx: PI / 2, rz: 0.5 }, 1.6)],
  }, k = LARGER[id];
  return merge(things[id]()).translate(-at.x, -0.012, -at.z).scale(k, k, k).translate(at.x, 0.014, at.z);
}

// ---------- the lift: doors that slide, a cabin with a light, and what is left in it ----------
export const LIFT = { x: 41, z: 21.5, y: [FLOORS[1].y, F2] }; // the doorway; it stops on the ground floor and on floor 2
function* buildLift(level) {
  const F = level.cells, x = LIFT.x, z = LIFT.z, lit = new THREE.MeshBasicMaterial({ map: level.floorMaps[0], vertexColors: true });
  yield;
  const shade = (g, fn) => { const p = g.attributes.position, c = g.attributes.color; for (let i = 0; i < p.count; i++) { const k = fn(p.getX(i), p.getY(i), p.getZ(i)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * 0.86, c.getZ(i) * k * 0.62); } return g; };
  yield;
  const fall = (px, y, pz) => Math.min(1.05, 0.34 + 0.75 / (1 + 0.55 * ((px - x - 1.3) ** 2 + (y - 2.4) ** 2 + (pz - z) ** 2)));
  yield;
  const cabin = new THREE.Mesh(shade(merge([
    plane(2.3, 2, F.darkWood, { x: x + 1.2, y: 0.01, z, rx: -PI / 2 }, 1.25), plane(2.3, 2, F.marble, { x: x + 1.2, y: 2.43, z, rx: PI / 2 }, 0.8),
    plane(2, 2.44, F.wood, { x: x + 2.35, y: 1.22, z, ry: -PI / 2 }, 0.9), plane(2.3, 2.44, F.wood, { x: x + 1.2, y: 1.22, z: z - 1 }, 0.8), plane(2.3, 2.44, F.wood, { x: x + 1.2, y: 1.22, z: z + 1, ry: PI }, 0.8),
    box(0.03, 1.15, 1.25, F.glass, { x: x + 2.33, y: 1.6, z }, 0.9), ...[-0.68, 0.68].map((d) => box(0.05, 1.3, 0.07, F.gold, { x: x + 2.32, y: 1.6, z: z + d })), ...[0.99, 2.21].map((y) => box(0.05, 0.07, 1.42, F.gold, { x: x + 2.32, y, z })),
    ...[-0.93, 0.93].map((d) => cyl(0.02, 0.02, 1.9, 6, F.gold, { x: x + 1.2, y: 0.95, z: z + d, rz: PI / 2 })), box(0.03, 0.34, 0.16, F.gold, { x: x + 0.5, y: 1.25, z: z - 0.985, ry: PI / 2 }), ...[0, 1, 2, 3].map((i) => ball(0.017, F.iron, { x: x + 0.5, y: 1.14 + i * 0.07, z: z - 0.965 })),
  ]), fall), lit);
  yield;
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12).rotateX(PI / 2).translate(x + 1.2, 2.42, z), new THREE.MeshBasicMaterial({ color: 0xffdfa4, fog: false })); cabin.add(lamp);
  yield;
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3).rotateX(-PI / 2).translate(x - 1.2, 0.03, z), new THREE.MeshBasicMaterial({ map: glowMap(), color: 0xffb866, transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending })); cabin.add(pool);
  yield;
  const leaf = (s, y) => { const g = level.bake.geometry(merge([box(0.05, LIFT_H, 1, F.metal, { x: x - 0.02, y: y + LIFT_H / 2, z: z + s * 0.5 }, '#b89a5a'), box(0.02, LIFT_H - 0.3, 0.05, F.gold, { x: x - 0.05, y: y + LIFT_H / 2, z: z + s * 0.32 }, 0.5), box(0.02, LIFT_H, 0.02, F.iron, { x: x - 0.045, y: y + LIFT_H / 2, z: z + s * 0.01 }, 0.4)])); return new THREE.Mesh(g, level.floorMat); };
  yield;
  const doors = LIFT.y.map((y) => [leaf(-1, y), leaf(1, y)]);
  // on the floor of the cabin: a walkie-talkie and one thing that belonged to somebody (somewhat larger than life: it has to be known at a glance on a phone)
  const at = { x: x + 0.45, z: z + 0.1 }, left = Object.fromEntries(Object.keys(LARGER).map((id) => { const m = new THREE.Mesh(shade(belonging(F, id, at), () => 1.5), lit); m.visible = false; cabin.add(m); return [id, m]; }));
  yield;
  const radio = T.walkie.model ? [radioParts({ plastic: F.iron, rubber: F.iron, metal: F.metal, tape: F.sheet }).scale(1.6, 1.6, 1.6).rotateX(-PI / 2).rotateY(0.9).translate(at.x + 0.26, 0.035, at.z - 0.24), box(0.012, 0.01, 0.012, F.sheet, { x: at.x + 0.26 - Math.cos(0.9) * -RADIO.led[0] * 1.6 - Math.sin(0.9) * RADIO.led[1] * 1.6, y: 0.066, z: at.z - 0.24 - Math.sin(0.9) * RADIO.led[0] * 1.6 - Math.cos(0.9) * RADIO.led[1] * 1.6 }, '#ff2010')] : [box(0.075, 0.045, 0.2, F.iron, { x: at.x + 0.3, y: 0.035, z: at.z - 0.32, ry: 0.9 }, 1.5), cyl(0.008, 0.008, 0.16, 5, F.iron, { x: at.x + 0.43, y: 0.05, z: at.z - 0.44, rx: PI / 2, ry: 0.9 }, 1.2), box(0.05, 0.05, 0.05, F.metal, { x: at.x + 0.27, y: 0.037, z: at.z - 0.29, ry: 0.9 }, 0.8), box(0.02, 0.055, 0.02, F.sheet, { x: at.x + 0.36, y: 0.037, z: at.z - 0.36 }, '#ff2010')];
  yield;
  const box2 = new THREE.Mesh(shade(merge(radio), () => 1.7), lit); box2.visible = false; cabin.add(box2);
  return { cabin, doors, left, radio: box2, item: { ...at, y: 0.1 } };
}

// ---------- the cabinet for the keys in the bedroom of 203: open, and nothing on its hooks ----------
function buildCabinet(level) {
  const F = level.cells, x = 51.03, z = 39.2, y = F2 + 1.5;
  return new THREE.Mesh(level.bake.geometry(merge([box(0.03, 0.62, 0.8, F.darkWood, { x, y, z }), ...[-0.4, 0.4].map((d) => box(0.1, 0.66, 0.03, F.wood, { x: x + 0.05, y, z: z + d })), ...[-0.32, 0.32].map((d) => box(0.1, 0.03, 0.83, F.wood, { x: x + 0.05, y: y + d, z })), box(0.8, 0.64, 0.025, F.wood, { x: x + 0.45, y, z: z - 0.5, ry: 0.35 }, 0.9), ...[0.17, -0.09].flatMap((h) => [0, 1, 2, 3, 4, 5].map((i) => box(0.05, 0.014, 0.014, F.gold, { x: x + 0.04, y: y + h, z: z - 0.3 + i * 0.12 }))), ...[0.17, -0.09].flatMap((h) => [0, 1, 2, 3, 4, 5].map((i) => box(0.008, 0.035, 0.07, F.darkWood, { x: x + 0.02, y: y + h + 0.06, z: z - 0.3 + i * 0.12 }, 0.6)))])), level.floorMat);
}

// ---------- wet feet up the service stairs, one on every step, to the door of the attic ----------
export const STEPS = (() => {
  const out = []; let side = 1;
  const step = (x, z, yaw, y) => { side = -side; const off = 0.12 * side; out.push([x + Math.cos(yaw) * off, z - Math.sin(yaw) * off, yaw, side, y]); };
  const walk = (pts, y) => { for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.62)); for (let k = 0; k < n; k++) step(a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n, Math.atan2(a[0] - b[0], a[1] - b[1]), y); } };
  const Y0 = FLOORS[1].y;
  for (const f of [0, 1]) {
    const y = Y0 + f * 3.5;
    walk(f ? [[20, 31.2], [18.9, 32.3], [16.8, 32.1], [16, 31.1]] : [[20.6, 32.6], [18, 32.7], [16.3, 32], [16, 31.1]], y);
    for (let i = 0; i < 10; i++) step(16, 30.75 - i * 0.5, 0, y + (i + 0.5) * 0.175); // up along the west side…
    walk([[16, 25.9], [16.8, 25.1], [19.2, 25.1], [20, 25.9]], y + 1.75);
    for (let i = 0; i < 10; i++) step(20, 26.25 + i * 0.5, PI, y + 1.75 + (i + 0.5) * 0.175); // …and back along the east side
  }
  walk([[20, 31.2], [18.8, 32.4], [17, 33], [15.4, 33.1]], F2);
  out.push([15.32, 32.96, PI / 2, 1, F2], [15.34, 33.22, PI / 2, -1, F2]); // side by side in front of the door
  return out;
})();

export function* buildKids(level) {
  const g = level.groups, add = (group, m) => { group.add(m); return m; }, fresh = makeSign({ size: 1, seed: 8 }).draw(1), burnt = makeSign({ size: 1, burnt: true, seed: 11 }).draw(1);
  yield;
  const rows = {}; for (const [id, list] of Object.entries(SIGNS)) rows[id] = { few: add(id === 'landing' ? g.stairs : g[2], signs(level.bake, list.filter((s) => !s[6]), fresh, F1)), many: add(g[2], signs(level.bake, list.filter((s) => s[6]), fresh, F1)) };
  yield;
  const { view, grate } = buildWindow(level); yield; const lift = yield* buildLift(level);
  add(g[2], view); add(g[2], grate); grate.visible = false;
  yield;
  add(g[1], lift.cabin); lift.cabin.visible = false;
  yield;
  lift.doors[0].forEach((m) => add(g[1], m)); lift.doors[1].forEach((m) => add(g[3], m));
  yield;
  const black = add(g[3], signs(level.bake, BURNT, burnt, F2)), up = add(g.stairs, new THREE.Mesh(buildPrints(STEPS), wetFloor())); up.renderOrder = 1; up.visible = false;
  yield;
  add(g[2], buildDrawings(level.bake)); yield; add(g[2], buildBags(level)); yield; add(g[3], buildCabinet(level));
  return { rows, grate, black, up, lift };
}
