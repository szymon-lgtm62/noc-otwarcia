import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T } from './tuning.js';
import { mulberry32 } from './textures.js';
import { FLOORS, WALL_H, GROUND, WALLS } from './legend.js';
import { withBaked } from './light.js';
import { liftStops } from './dress.js';

// What time, water and the fire have done to the walls (docs/STRACH.md, "Zniszczone ściany"): sixteen shapes in one 512 px picture, laid over the clean
// wallpaper. Every one has a reason: water comes from the ceiling, damp from corners and windows, hands have worn the paper by the doors, somebody has taken
// pictures down, soot lies high and thicker near the ballroom. Long clean stretches, then a cluster. Nothing twice in one view. One draw call for each part of the hotel.
const N = 128, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, soft = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974634777)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function noise(x, y, s) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(hash(i, j, s), hash(i + 1, j, s), a), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), a), b); }
const fbm = (x, y, s) => noise(x, y, s) * 0.53 + noise(x * 2.1, y * 2.1, s + 7) * 0.27 + noise(x * 4.3, y * 4.3, s + 13) * 0.13 + noise(x * 8.7, y * 8.7, s + 29) * 0.07;

// ---------- the shapes: u, v = 0 … 1 from the upper left corner; each gives [r, g, b, a] ----------
const WATER = [58, 40, 20], TIDE = [40, 26, 12], MOULD = [22, 26, 18], PLASTER = [150, 142, 124], OLDER = [112, 100, 70], EDGE = [196, 184, 156], SOOT = [10, 8, 7];
const stain = (f, a = 0.62, c = WATER) => { // f: > 0 inside; a darker line where the water stopped
  if (f <= 0) return [0, 0, 0, 0]; const line = soft(0, 0.02, f) * (1 - soft(0.03, 0.09, f)); return [...c.map((v, i) => mix(v, TIDE[i], line)), Math.min(0.92, a * (soft(0, 0.03, f) * 0.75 + line * 0.7 + soft(0.05, 0.6, f) * 0.4))]; };
const leak = (s, drips, lean = 0) => (u, v) => { // from above: a wide patch under the ceiling, narrower and narrower runs below it
  const w = fbm(u * 5, v * 3, s), x = u + lean * v; let f = 0.62 - v * 1.7 - Math.abs(x - 0.5) * 0.95 + (w - 0.5) * 0.9;
  for (const [at, wide, long] of drips) f = Math.max(f, Math.min(0.3, (wide * (1 - (v / long) * 0.65) - Math.abs(x - at + (noise(v * 6, at * 40, s) - 0.5) * 0.035)) * 9, (long - v) * 3 + (w - 0.5) * 0.5));
  return stain(Math.min(f, v * 8 + 0.08)); };
// torn paper: ragged, an older wallpaper or bare plaster under it, a pale torn edge, a shadow below the edge that stands off
const tear = (s, inside, bare) => (u, v) => {
  const rag = (fbm(u * 7, v * 7, s) - 0.5) * 0.32 + (noise(u * 34, v * 34, s) - 0.5) * 0.05, f = inside(u, v) + rag, above = inside(u - 0.015, v - 0.035) + rag;
  if (f <= 0) return f > -0.035 ? [0, 0, 0, 0.35 * (1 + f / 0.035)] : [0, 0, 0, 0];
  if (f < 0.03) return [...EDGE, 1]; if (above < 0.05) return [26, 22, 16, 0.96];
  const old = noise(u * 9, v * 9, s + 3) > bare, stripe = Math.floor(u * 22) % 2, k = 0.72 + 0.42 * fbm(u * 12, v * 12, s + 5) - (noise(u * 60, v * 3, s) > 0.8 ? 0.12 : 0);
  return [...(old ? OLDER.map((c) => c * (stripe ? 0.86 : 1)) : PLASTER).map((c) => c * k), 1]; };
const oval = (x, y, w, h) => (u, v) => 1 - Math.hypot((u - x) / w, (v - y) / h), most = (...f) => (u, v) => Math.max(...f.map((g) => g(u, v))), scaled = (f, k) => (u, v) => f(u, v) * k;
const pale = (w, h) => (u, v) => { // a picture used to hang here: behind it the paper has kept its colour; dust along its edges, one nail
  const d = Math.max(Math.abs(u - 0.5) - w, Math.abs(v - 0.5) - h), nail = Math.hypot(u - 0.5, v - (0.5 - h + 0.035)); if (nail < 0.009) return [14, 12, 10, 1]; if (nail < 0.02 && v > 0.5 - h + 0.035) return [20, 14, 10, 0.5];
  if (d > 0.07) return [0, 0, 0, 0]; if (d > 0) return [20, 14, 9, (v < 0.5 ? 0.5 : 0.28) * (1 - d / 0.07) * (0.6 + 0.6 * noise(u * 30, v * 30, 5))]; return [214, 176, 138, 0.2 + 0.05 * noise(u * 14, v * 14, 6)]; };
const soot = (s, k) => (u, v) => { const f = 1 - v * 1.15 - (Math.abs(u - 0.5) * 2) ** 2.4 + (fbm(u * 6, v * 2.2, s) - 0.5) * 1.1; return [...SOOT, k * soft(0, 0.8, f) * Math.min(1, (0.5 - Math.abs(u - 0.5)) * 7)]; };
const SHAPES = {
  leakA: leak(11, [[0.3, 0.022, 0.72], [0.44, 0.03, 0.95], [0.63, 0.018, 0.6]]), leakB: leak(23, [[0.52, 0.026, 0.98], [0.58, 0.014, 0.7]], 0.05), leakC: leak(37, [[0.2, 0.03, 0.8], [0.26, 0.016, 0.98], [0.7, 0.014, 0.45]], -0.12),
  dampA: (u, v) => stain(v * 1.5 - 1.02 + (fbm(u * 4, v * 4, 41) - 0.5) * 1.3 - (Math.abs(u - 0.5) * 2) ** 4 * 0.6, 0.6, [44, 36, 20]),
  mould: (u, v) => { const near = 1 - Math.hypot(u - 0.42, v - 0.5) * 2.1, a = noise(u * 38, v * 38, 3), b = noise(u * 17, v * 17, 9); return [...MOULD, clamp(near * 1.6) * (soft(0.62, 0.8, a) * 0.6 + soft(0.6, 0.85, b) * 0.5 + 0.1 * soft(0.2, 0.7, near))]; },
  tearA: tear(51, scaled(most(oval(0.45, 0.42, 0.3, 0.34), oval(0.62, 0.66, 0.16, 0.24)), 0.7), 0.5),
  tearB: tear(67, (u, v) => Math.min(0.5, (0.13 + 0.05 * Math.sin(v * 7) - Math.abs(u - 0.5)) * 2.6, v * 6, (0.93 - v) * 3), 0.72),
  tearC: tear(79, scaled(most(oval(0.32, 0.3, 0.17, 0.13), oval(0.64, 0.48, 0.12, 0.2), oval(0.4, 0.76, 0.1, 0.09)), 0.55), 0.3),
  worn: (u, v) => { const f = 1 - Math.hypot((u - 0.5) / 0.42, (v - 0.5) / 0.46) + (fbm(u * 7, v * 7, 83) - 0.5) * 0.7, rub = noise(u * 5, v * 50, 4); return f > 0.5 && rub > 0.62 ? [150, 130, 100, 0.3 * soft(0.5, 0.8, f)] : [26, 17, 10, 0.5 * soft(0, 0.7, f)]; }, // thousands of hands: greasy, then rubbed through
  paleA: pale(0.24, 0.32), paleB: pale(0.36, 0.22),
  sootA: soot(91, 0.86), sootB: (u, v) => { const x = u + (noise(v * 4, 2, 95) - 0.5) * 0.25; let f = 0; for (const [at, w, l] of [[0.25, 0.09, 0.7], [0.47, 0.14, 1], [0.74, 0.08, 0.55]]) f = Math.max(f, (1 - Math.abs(x - at) / w) * soft(l, l * 0.3, v)); return [...SOOT, 0.75 * soft(0.05, 0.9, f * (0.6 + fbm(u * 9, v * 5, 96)))]; }, // the flames licked up here
  // twice or three times in the whole hotel, and nobody ever says so
  figure: (u, v) => { const body = Math.max(1 - Math.hypot((u - 0.52) / 0.12, (v - 0.24) / 0.09), 1 - Math.hypot((u - 0.5) / (0.21 - 0.05 * soft(0.5, 0.9, v)), (v - 0.64) / 0.32)), run = v > 0.8 ? (noise(u * 26, 1, 103) - 0.45) * 0.5 * (1.05 - v) * 5 : -1; return stain(Math.max(body * 0.6, run) + (fbm(u * 6, v * 6, 101) - 0.5) * 0.75, 0.7, [36, 26, 15]); },
  face: tear(113, (u, v) => { const head = (1 - Math.hypot((u - 0.5) / 0.27, (v - 0.48) / 0.36)) * 0.55 + (fbm(u * 5, v * 5, 117) - 0.5) * 0.7, hole = Math.max(1 - Math.hypot((u - 0.39) / 0.062, (v - 0.41) / 0.05), 1 - Math.hypot((u - 0.6) / 0.056, (v - 0.43) / 0.046), 1 - Math.hypot((u - 0.51) / 0.07, (v - 0.67) / 0.055)); return hole > 0 ? Math.min(head, 0.06 - hole * 0.5) : head; }, 0.25),
  paper: (u, v) => { const k = 0.78 + 0.3 * fbm(u * 6, v * 9, 121); return [168 * k, 154 * k, 124 * k, 1]; }, // the back of a strip that hangs down
};
const NAMES = Object.keys(SHAPES), GROUPS = { leak: ['leakA', 'leakB', 'leakC'], damp: ['dampA', 'mould'], tear: ['tearA', 'tearB', 'tearC'], pale: ['paleA', 'paleB'], soot: ['sootA', 'sootB'], worn: ['worn'] };

function* paint() {
  const c = Object.assign(document.createElement('canvas'), { width: N * 4, height: N * 4 }), g = c.getContext('2d');
  for (const [i, name] of NAMES.entries()) {
    const img = g.createImageData(N, N), d = img.data, f = SHAPES[name];
    for (let y = 0; y < N; y++, y % 12 || (yield)) for (let x = 0; x < N; x++) { const [r, gg, b, a] = f((x + 0.5) / N, (y + 0.5) / N), o = (y * N + x) * 4, edge = name === 'paper' ? 1 : clamp(Math.min(x, N - 1 - x) / 3) * (name.startsWith('soot') || name.startsWith('leak') ? 1 : clamp(y / 3)); d[o] = r; d[o + 1] = gg; d[o + 2] = b; d[o + 3] = 255 * clamp(a) * edge; }
    g.putImageData(img, (i % 4) * N, ((i / 4) | 0) * N); if (i % 2) yield;
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}

// A square on a wall: p = its middle, n = the way the wall faces, w × h metres; flip = mirrored; cut = [from, to] of its height (0 top … 1 bottom)
function patch(name, [x, y, z], [nx, nz], w, h, { flip = false, off = 0.006, tint = 1, bend } = {}) {
  const i = NAMES.indexOf(name), e = 1.5 / (N * 4), u0 = (i % 4) / 4 + e, u1 = u0 + 0.25 - 2 * e, v1 = 1 - ((i / 4) | 0) / 4 - e, v0 = v1 - 0.25 + 2 * e, rows = bend ? 6 : 1, pos = [], uv = [], nor = [], rx = nz, rz = -nx; // r: to the right for whoever looks at the wall
  const at = (s, k) => { const o = bend ? bend(k) : [0, 0]; return [x + rx * s * w / 2 + nx * (off + o[0]), y + h / 2 - k * h + o[1], z + rz * s * w / 2 + nz * (off + o[0])]; };
  for (let r = 0; r < rows; r++) { const a = r / rows, b = (r + 1) / rows, L = flip ? u1 : u0, R = flip ? u0 : u1, q = [[at(-1, b), L, mix(v1, v0, b)], [at(1, b), R, mix(v1, v0, b)], [at(1, a), R, mix(v1, v0, a)], [at(-1, a), L, mix(v1, v0, a)]];
    for (const j of bend ? [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) { pos.push(...q[j][0]); uv.push(q[j][1], q[j][2]); nor.push(nx, 0, nz); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(tint), 3)); return g;
}

// map, bake: level.js; partAt(f, x, z) → which group (T.stains: how much of everything)
export function* buildStains(map, bake, groups, partAt) {
  const S = T.stains, r = mulberry32(2707), wallAt = (f, x, z) => WALLS.includes(map.shape(f, x, z)), used = [], out = {}, gates = map.find('G')[0];
  const mat = withBaked(new THREE.MeshLambertMaterial({ map: yield* paint(), transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const pick = (kind, f, x, z) => { // the shape that has not been used for the longest way around here
    const far = (name) => Math.min(...used.filter((u) => u.name === name && u.f === f).map((u) => Math.hypot(u.x - x, u.z - z)), 99), list = GROUPS[kind].map((name) => [far(name) + r() * 3, name]).sort((a, b) => b[0] - a[0])[0]; return list[0] > S.apart ? list[1] : null; };
  const ash = (f, x, z) => (f === GROUND || f === 2) && z < gates.z && x > 20 && x < 42; // the ballroom: even what is under the paper is black with smoke
  function add(kind, f, x, z, [dx, dz], along, y, size, opts = {}) { // x, z: the open tile in front of the wall; along = metres to the right of its middle; y = the height of the middle
    const name = SHAPES[kind] ? kind : pick(kind, f, x, z); if (!name) return false;
    const px = x + 0.5 - dx * 0.5, pz = z + 0.5 - dz * 0.5, wx = px + dz * along, wz = pz - dx * along, Y = FLOORS[f].y; if (S.keep.some(([kf, kx, kz, kr]) => kf === f && Math.hypot(kx - wx, kz - wz) < kr + size[0] * 0.4)) return false;
    used.push({ name, f, x, z, at: [wx, y, wz], n: [dx, dz] }); (out[partAt(f, x, z)] ??= []).push(patch(name, [wx, Y + y, wz], [dx, dz], ...size, { flip: r() < 0.5, ...opts, tint: (opts.tint || 1) * (ash(f, x, z) ? 0.4 : 1) })); return name; }
  const flap = (f, x, z, n, along, y, w, h) => { // a strip that has come off at the top and hangs down in a curl, with its shadow on the wall
    add('sootA', f, x, z, n, along + 0.03, y - 0.05, [w * 1.3, h * 1.1], { tint: 0.5, off: 0.004 }); add('paper', f, x, z, n, along, y, [w, h], { off: 0.01, bend: (k) => [0.02 + 0.16 * Math.sin((1 - k) * 2.6) ** 2 * (1 - k * 0.6), -0.1 * (1 - k) ** 2 * h] }); };
  // how far the wall goes on beside this tile, without a corner, a door or a window: [to the left, to the right]
  const lifts = liftStops(map), whole = (f, x, z, ox, oz) => map.shape(f, x + ox, z + oz) === '#' && !'PT'.includes(map.at(f, x, z)) // a picture still hangs here, or the keys
    && !lifts.some((t) => t.f === f && t.x === x + ox && Math.abs(t.z - z) < 2) && !(f === 3 && oz > 0 && x >= 28 && x <= 34 && x % 2 === 0); // the doorway of the lift; the high windows of the hall (level.js)
  const run = (f, x, z, [dx, dz]) => [-1, 1].map((s) => { let n = 0; for (; n < 5; n++) { const a = x + dz * s * (n + 1), b = z - dx * s * (n + 1); if (wallAt(f, a, b) || !whole(f, a, b, -dx, -dz)) break; } return n; });
  for (const [f] of FLOORS.entries()) for (let z = 1; z < map.h - 1; z++, yield) for (let x = 1; x < map.w - 1; x++) {
    if (wallAt(f, x, z) || map.shape(f, x, z) === 'D' || 'uU'.includes(map.base(f, x, z))) continue;
    for (const [ox, oz] of DIRS) { // the wall on this side
      if (whole(f, x, z, ox, oz)) {
        const n = [-ox, -oz], [L, R] = run(f, x, z, n), damp = fbm(x * 0.13 + f * 9, z * 0.13, 5), dry = damp < S.damp - ('.,'.includes(map.base(f, x, z)) ? S.often : 0), side = r() < 0.5 ? -1 : 1, wide = Math.min(L, R) * 2 + 1, corner = (L === 0 && wallAt(f, x - n[1], z + n[0])) || (R === 0 && wallAt(f, x + n[1], z - n[0])), burnt = f === GROUND || f === 2 ? clamp(1 - Math.hypot(x - gates.x - 1.5, z - gates.z) / S.soot) : 0;
        const door = [-1, 1].find((s) => map.shape(f, x + ox + n[1] * s, z + oz - n[0] * s) === 'D'), glass = [-1, 1].find((s) => 'OF'.includes(map.shape(f, x + ox + n[1] * s, z + oz - n[0] * s)));
        if (burnt && r() < burnt * 0.75) { const h = 1 + burnt * 1.5; add('soot', f, x, z, n, 0, WALL_H - h / 2, [Math.min(1.5, wide), h], { tint: 0.6 }); }
        if (door && r() < S.worn) add('worn', f, x, z, n, door * 0.22, 1.12, [0.5, 0.75]);
        if (glass && !dry && r() < 0.6) add('damp', f, x, z, n, 0, 0.6, [1, 1.2]);
        if (corner && r() < (dry ? 0.06 : 0.55)) add(r() < 0.6 ? 'leak' : 'damp', f, x, z, n, 0, r() < 0.7 ? WALL_H - 1 : 0.6, [1, r() < 0.5 ? 1.2 : 1.9]);
        else if (!dry && !door && !glass && wide >= 1) { // a cluster: one big thing, and what belongs to it
          const k = r(), w = Math.min(wide, 1.1 + r() * 1.1);
          if (k < 0.3) add('leak', f, x, z, n, 0, WALL_H - w * 0.62, [w, w * 1.24]);
          else if (k < 0.52) { const s = 0.8 + r() * 0.9, y = Math.max(1 + r() * 1.5, f === 0 || f === 4 ? 0 : 1.12 + s / 2); /* paper, not the wooden panels below it */ if (add('tear', f, x, z, n, 0, y, [Math.min(s, wide), s]) && s > 1 && r() < 0.7) flap(f, x, z, n, side * 0.12, y - s * 0.12, s * 0.26, s * 0.52); }
          else if (k < 0.62) add('damp', f, x, z, n, 0, 0.55, [w, 1.1]);
        } else if (dry && wide >= 3 && r() < S.pale && f !== 0 && f !== 4) add('pale', f, x, z, n, 0, 1.75 + r() * 0.15, [0.9 + r() * 0.35, 1 + r() * 0.3]);
      }
    }
  }
  for (const { f, x, z, n, name, y, size } of S.odd) add(name, f, x, z, n, 0, y, size, { flip: false });
  for (const [part, list] of Object.entries(out)) { yield; const g = mergeGeometries(list), m = new THREE.Mesh(yield* bake.steps(g), mat); m.renderOrder = -1; /* under every sign, scratch and wet print */ groups[part].add(m); }
  return { used, mat };
}
