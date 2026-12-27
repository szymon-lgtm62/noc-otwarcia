import * as THREE from 'three';
import { run } from './loader.js';
import { T } from './tuning.js';
import { mulberry32 } from './textures.js';
import { box, cyl, plane, ball, merge, skin, place } from './props.js';
import { withBaked } from './light.js';
import { paintStreet } from './streetskins.js';
import { makeHotel } from './hotelfront.js';

// Builds everything on the street that stands still (docs/ulica/ULICA-I-PLOT.md; what moves and what happens: street.js).
// Metres, the same as on the map of the ground floor: x to the east, z to the south, so the hotel outside fits the hotel inside.
// The road is one line with one corner. A place on it = (s, l): s metres from the start, l metres to the left of its middle.
export const ROAD = { x: -28.5, z: 61, turn: 60, gate: 120, half: 5 }; // the first straight runs south along x, the second east along z; half = how far to the side one can walk
export const FENCE = { x0: 4, x1: 67, z0: -6, z1: 56, gate: [29.8, 33.2], hole: [26, 27.5], side: [36.4, 39.4] }; // gate: x on the south side; hole and side (the delivery gate): z on the east side
export const DOORS = { x: 31.5, z: 42 };
export const at = (s, l = 0) => (s < ROAD.turn ? { x: ROAD.x + l, z: Math.min(ROAD.z - ROAD.turn + s, ROAD.z - l) } : { x: Math.max(ROAD.x + s - ROAD.turn, ROAD.x + l), z: ROAD.z - l });
export const along = (x, z) => { const a = x - ROAD.x, b = ROAD.z - z; return b > a ? { s: Math.min(ROAD.turn - b, ROAD.turn), l: a } : { s: ROAD.turn + Math.max(0, a), l: b }; };
// where one can walk: 1 m tiles, like in the hotel. grounds = inside the fence: from the gate to the front door, and along the east side of the hotel from the two other ways in
export const walkable = (x, z, grounds) => (grounds ? (x >= 18 && x < 57 && z >= 43 && z < 56 && (z >= 46 || (x >= 30 && x < 33))) || (x >= 61 && x < 66 && z >= 23 && z < 52) || (x >= 57 && x < 66 && z >= 46 && z < 52) || (x >= 60 && x < 66 && z >= 41 && z < 52)
  : ((x >= -34 && x < -23 && z >= 0 && z < 66) || (x >= -34 && x < 38 && z >= 57 && z < 66) || (x >= 30 && x < 33 && z >= 56)));

// The lamps: where the post stands (s, l), which way its arm reaches is always the road. on: false = the dead one, the last before the hotel
export const LAMPS = [{ s: 8, l: -6 }, { s: 24, l: 6 }, { s: 40, l: -6 }, { s: 54, l: 6 }, { s: 82, l: 5.9 }, { s: 104, l: -6, on: false }].map((p) => { const q = at(p.s, p.l), r = at(p.s, p.l - Math.sign(p.l) * 1.7); return { ...p, on: p.on !== false, x: q.x, z: q.z, hx: r.x, hz: r.z, y: 6.6 }; });
export const CANDLES = 20;
export const WATCHER = { x: ROAD.x, y: 5, z: 68.5 }; // the middle of the window on the first floor, straight ahead of the first part of the road

const SNOW = '#d3dae4', V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- light: worked out once and kept in the corners of the geometry. The same formula in the shader, for the people and the falling snow ----------
function lightsOf() {
  const L = T.street.light, sodium = new THREE.Color(L.color), wax = new THREE.Color('#ff7a2a');
  return [...LAMPS.filter((l) => l.on).map((l) => ({ at: [l.hx, l.y - 0.15, l.hz], c: sodium.toArray(), w: L.lamp * 44, down: 1 })), { at: [27, 0.55, 56.7], c: wax.toArray(), w: L.candles, down: 0 }];
}
export const LIT = `uniform vec4 lampAt[6]; uniform vec4 lampHow[6];
vec3 lampLight(vec3 p, vec3 n, float side) { vec3 s = vec3(0.0); for (int i = 0; i < 6; i++) { vec3 d = lampAt[i].xyz - p; float q = dot(d, d), up = d.y / sqrt(q); s += lampHow[i].rgb * lampAt[i].w / (q + 1.0) * mix(1.0, clamp(up * 1.6, 0.0, 1.0), lampHow[i].a) * max(0.0, dot(n, d) / sqrt(q) * (1.0 - side) + side); } return s; }`;
const litUniforms = (lights) => ({ lampAt: { value: lights.map((l) => new THREE.Vector4(...l.at, l.w)) }, lampHow: { value: lights.map((l) => new THREE.Vector4(...l.c, l.down)) } });
export const bake = (g, lights) => run(bakeSteps(g, lights));
export function* bakeSteps(g, lights) {
  const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    if (i % 1024 === 1023) yield;
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
    for (const l of lights) {
      const dx = l.at[0] - x, dy = l.at[1] - y, dz = l.at[2] - z, q = dx * dx + dy * dy + dz * dz;
      if (q > 900) continue;
      const d = Math.sqrt(q), k = (l.w / (q + 1)) * (l.down ? Math.min(1, Math.max(0, (dy / d) * 1.6)) : 1) * Math.max(0, ((nx * dx + ny * dy + nz * dz) / d) * 0.8 + 0.2) * (1 - q / 900);
      for (let c = 0; c < 3; c++) out[i * 3 + c] += l.c[c] * k;
    }
  }
  g.setAttribute('baked', new THREE.BufferAttribute(out, 3));
  return g;
}
// Baked light, and what glows does so in its own colour (the tint in the corners)
function outdoors(mat) {
  withBaked(mat);
  const f = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;'); };
  mat.customProgramCacheKey = () => 'outdoors';
  return mat;
}
// The hotel comes out of the fog by the way walked, not by the distance: veil 1 = all fog, 0 = as any other thing. night = how much of the light of the night
// lies on it (almost none from far away: a black shape against the sky); a torch lights it as it is. letter = the one letter of the sign that lights up once: where, how strong
export function veiled(mat, veil, { night, letter }) {
  outdoors(mat);
  const f = mat.onBeforeCompile;
  mat.onBeforeCompile = (s) => { f(s); s.uniforms.veil = veil; s.uniforms.night = night; s.uniforms.letter = letter;
    s.vertexShader = s.vertexShader.replace('void main() {', 'uniform vec4 letter; varying float vLetter;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\n\tvec3 toLetter = letter.xyz - (modelMatrix * vec4(transformed, 1.0)).xyz; float far2 = dot(toLetter, toLetter); vLetter = letter.w * (0.35 + 0.65 * max(0.0, dot(normalize(mat3(modelMatrix) * objectNormal), toLetter) / sqrt(far2 + 0.01))) / (far2 + 1.5);');
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float veil, night; varying float vLetter;\nvoid main() {')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n\treflectedLight.directDiffuse -= (1.0 - night) * saturate(dot(normal, directionalLights[0].direction)) * directionalLights[0].color * BRDF_Lambert(diffuseColor.rgb);\n\treflectedLight.indirectDiffuse *= night; totalEmissiveRadiance = totalEmissiveRadiance * min(1.0, night * 2.0) + diffuseColor.rgb * vec3(1.0, 0.66, 0.3) * vLetter;').replace('#include <fog_fragment>', '#include <fog_fragment>\n\tgl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, veil);'); };
  mat.customProgramCacheKey = () => 'veiled';
  return mat;
}

// ---------- ground ----------
const lumps = (x, z) => Math.sin(x * 1.7 + z * 0.6) * 0.5 + Math.sin(z * 2.1 - x * 0.8) * 0.3 + Math.sin(x * 4.3 + z * 3.7) * 0.2;
// across the road: how high the snow lies l metres from its middle, s metres along it
function height(s, l) {
  const a = Math.abs(l), p = at(s, l), k = lumps(p.x, p.z), fence = s > 92 && l > 0;
  if (a < 3.2) return a > 0.5 && a < 1.15 ? -0.035 : 0.01 * k;
  if (a < 3.8) return 0.13 + 0.06 * k;
  if (a < 5.2) return 0.03 + 0.015 * k;
  if (fence) return 0.12 + 0.08 * k;
  return (a < 6 ? 0.5 : a < 7.3 ? 0.95 : 0.5) + 0.24 * k;
}
const ACROSS = [-11, -9, -7.7, -6.6, -5.7, -5.2, -4.4, -3.75, -3.4, -3.1, -2, -1.15, -0.8, -0.5, 0, 0.5, 0.8, 1.15, 2, 3.1, 3.4, 3.75, 4.4, 5.2, 5.7, 6.6, 7.7, 9, 11];
function ground(C, r) {
  const pos = [], uv = [], col = [], out = [];
  const quad = (a, b, c, d, cell, size, tint) => { // a b / d c seen from above
    const u = r() * (1 - size[0]), v = r() * (1 - size[1]), U = (x) => cell.u0 + (u + x * size[0]) * (cell.u1 - cell.u0), W = (y) => cell.v0 + (v + y * size[1]) * (cell.v1 - cell.v0);
    for (const [p, x, y] of [[a, 0, 0], [d, 0, 1], [b, 1, 0], [b, 1, 0], [d, 0, 1], [c, 1, 1]]) { pos.push(p.x, p.y, p.z); uv.push(U(x), W(y)); col.push(tint, tint, tint * 1.02); }
  };
  const cellOf = (a) => (a > 0.5 && a < 1.15 ? 'rut' : a < 3.4 ? 'road' : a < 5.2 && a > 3.7 ? 'trod' : r() < 0.6 ? 'snow' : 'snow2');
  // both parts of the road, strip by strip; they meet along the diagonal of the corner
  const STEP = 1.5;
  for (const part of [0, 1]) for (let i = 0; i < ACROSS.length - 1; i++) {
    const l0 = ACROSS[i], l1 = ACROSS[i + 1], mid = Math.abs(l0 + l1) / 2, cell = C[cellOf(mid)], tint = mid > 5.2 ? 1 : mid < 0.4 ? 0.9 : 0.96;
    const from = part ? [l0, l1].map((l) => ROAD.turn + l) : [-14, -14], to = part ? [152, 152] : [l0, l1].map((l) => ROAD.turn - l), n = part ? 62 : 50; // the same for every strip: neighbours share their points, no gaps between them
    const pt = (l, k, e) => { const s = from[e] + ((to[e] - from[e]) * k) / n, x = part ? ROAD.x + s - ROAD.turn : ROAD.x + l, z = part ? ROAD.z - l : ROAD.z - ROAD.turn + s; return V(x, height(s, l), z); };
    for (let k = 0; k < n; k++) part ? quad(pt(l1, k, 1), pt(l1, k + 1, 1), pt(l0, k + 1, 0), pt(l0, k, 0), cell, [STEP / 2, Math.min(1, (l1 - l0) / 2)], tint) : quad(pt(l0, k, 0), pt(l1, k, 1), pt(l1, k + 1, 1), pt(l0, k + 1, 0), cell, [Math.min(1, (l1 - l0) / 2), STEP / 2], tint);
  }
  // all the rest: wide snow under the houses, the gardens and the grounds of the hotel
  const wide = (x0, z0, x1, z1, step, y, bump = 0.14, cell) => { for (let x = x0; x < x1 - 0.01; x += step) for (let z = z0; z < z1 - 0.01; z += step) { const p = (a, b) => V(a, y + bump * lumps(a * 0.6, b * 0.6), b); quad(p(x, z), p(x + step, z), p(x + step, z + step), p(x, z + step), C[cell || (r() < 0.5 ? 'snow' : 'snow2')], [1, 1], 0.97); } };
  wide(-60, -20, -39, 90, 5, 0.3); wide(-18, -20, 4, 51, 5, 0.3); wide(-40, 71, 60, 96, 5, 0.3);
  wide(4, -12, 80, 52, 3, 0.1, 0.08); // the grounds
  wide(30, 42, 33, 56, 1.5, 0.21, 0.02, 'trod'); wide(68, 18, 71, 46, 1.5, 0.21, 0.03, 'trod'); // the way to the front door; a track outside the fence, on the east side
  // …and the way from there: the road of the deliveries, inside the fence, along the side of the hotel and round its corner to the front door
  const trail = (pts, w) => { const N = 10, c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => V(x, 0.2, z))), n = Math.round(c.getLength() / 1.6), at = (i, o) => { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), q = V(p.x - t.z * o, 0, p.z + t.x * o); q.y = 0.205 - 0.13 * Math.max(0, (Math.abs(o) / w - 0.32) * 5.5) + 0.012 * lumps(q.x, q.z); return q; };
    for (let i = 0; i < n; i++) for (const [a, b, cell] of [[-0.5, -0.32, 'snow'], [-0.32, 0, 'trod'], [0, 0.32, 'trod'], [0.32, 0.5, 'snow']]) quad(at(i, b * w), at(i + 1, b * w), at(i + 1, a * w), at(i, a * w), C[cell], [0.8, Math.min(1, ((b - a) * w) / 2)], 0.97); };
  trail([[33.4, 46.4], [44, 47], [55, 47.6], [60.4, 46], [62.4, 41.5], [63, 34], [63.2, 28.5], [63.2, 23.5]], 3.4);
  trail([[69.5, 26.75], [66.6, 26.8], [64.4, 27.8]], 2); trail([[69.5, 38.4], [67, 38.6], [64.4, 39.8]], 2.6); // through the hole and through the gate of the deliveries
  const g = new THREE.BufferGeometry();
  for (const [name, list, n] of [['position', pos, 3], ['uv', uv, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  g.computeVertexNormals(); out.push(g);
  return out;
}
// soft shading for a surface without shared points
function smooth(g) { const p = g.attributes.position, sum = new Map(), key = (i) => `${p.getX(i).toFixed(2)}|${p.getZ(i).toFixed(2)}`; g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { const v = sum.get(key(i)) || V(0, 0, 0); v.add(new THREE.Vector3().fromBufferAttribute(g.attributes.normal, i)); sum.set(key(i), v); } for (let i = 0; i < p.count; i++) { const v = sum.get(key(i)).clone().normalize(); g.attributes.normal.setXYZ(i, v.x, v.y, v.z); } }
// a heap of snow across the road: nobody has cleared any further
function heap(C, x, z, w, d, h, r) {
  const nx = Math.max(6, Math.round(w)), nz = Math.max(6, Math.round(d)), g = skin(new THREE.PlaneGeometry(w, d, nx, nz).toNonIndexed(), C.snow), p = g.attributes.position; g.rotateX(-Math.PI / 2);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w * 2, b = p.getZ(i) / d * 2, k = Math.max(0, 1 - b * b) ** 0.7 * Math.max(0, 1 - a ** 6); p.setY(i, h * k * (0.85 + 0.2 * lumps(p.getX(i) * 0.6 + x, p.getZ(i) * 0.6 + z)) - 0.05); }
  smooth(g); g.translate(x, 0, z);
  { const uv = g.attributes.uv, Q = [[0, 1], [0, 0], [1, 1], [0, 0], [1, 0], [1, 1]], c = C.snow; for (let i = 0; i < uv.count; i++) { const [a, b] = Q[i % 6]; uv.setXY(i, c.u0 + a * (c.u1 - c.u0), c.v0 + b * (c.v1 - c.v0)); } } // every metre has the whole picture of snow
  const clods = Array.from({ length: 12 }, () => { const s = 0.18 + r() * 0.32; return box(s * 1.4, s, s, C.snow2, { x: x + (r() - 0.5) * w * 0.85, y: 0.12 + r() * h * 0.5, z: z + (r() - 0.5) * d * 0.75, ry: r() * 3, rz: r() - 0.5 }, 0.85); });
  return [g, ...clods];
}

// ---------- flats of big concrete panels. Built with the front towards +z, then turned (ry) and put in place ----------
const FLOOR = 2.7, PANEL = 3, BASE = 0.9;
function flats(C, { x, z, ry, cols, floors = 5, d = 11, style, tint = 1, paint = '#c8b488', lit = {}, r, skip, far }) {
  const out = [], w = cols * PANEL, f = d / 2, add = (...g) => out.push(...g), H = BASE + floors * FLOOR, dark = () => 'dark' + ((r() * 5) | 0), light = () => 'lit' + ((r() * 4) | 0);
  for (let i = 0; i < cols; i++) {
    const cx = (i + 0.5) * PANEL - w / 2, stairs = style === 'stairs' && i % 4 === 1, open = style === 'balcony' && i % 3 !== 1;
    add(plane(PANEL, BASE, C.plinth, { x: cx, y: BASE / 2, z: f }, tint));
    for (let j = 0; j < floors; j++) {
      const cy = BASE + (j + 0.5) * FLOOR, name = lit[`${i},${j}`] || (stairs ? (r() < 0.25 ? 'stairsLit' : 'stairs') : r() < 0.13 ? light() : dark());
      if (skip === `${i},${j}`) continue; // this window is a real one (the watcher)
      if (stairs && j === 0) { // the door, a step, a little roof with snow and a lamp under it
        add(plane(PANEL, FLOOR + BASE, C.entry, { x: cx, y: (FLOOR + BASE) / 2, z: f + 0.01 }, tint), box(2.6, 0.14, 1.5, C.concrete, { x: cx, y: 2.75, z: f + 0.75 }), box(2.6, 0.12, 1.5, C.snow, { x: cx, y: 2.87, z: f + 0.75 }), box(2.4, 0.2, 1.4, C.concrete, { x: cx, y: 0.32, z: f + 0.7 }), box(0.34, 0.1, 0.2, C.shine, { x: cx, y: 2.62, z: f + 0.2 }, '#b98d4a'));
        continue;
      }
      add(plane(PANEL, FLOOR, C[name], { x: cx, y: cy, z: f }, tint * (0.93 + r() * 0.1)));
      if (open && !far) { // a balcony: a slab, a front of painted plates, snow on the rail
        const y = cy - FLOOR / 2, own = r();
        add(box(2.86, 0.13, 1.15, C.concrete, { x: cx, y, z: f + 0.57 }), box(2.86, 0.92, 0.05, C.plate, { x: cx, y: y + 0.56, z: f + 1.13 }, own < 0.2 ? '#8f8f8c' : paint), box(0.05, 0.92, 1.1, C.plate, { x: cx - 1.42, y: y + 0.56, z: f + 0.57 }, paint), box(0.05, 0.92, 1.1, C.plate, { x: cx + 1.42, y: y + 0.56, z: f + 0.57 }, paint), box(2.9, 0.07, 0.12, C.snow, { x: cx, y: y + 1.06, z: f + 1.13 }));
        if (own > 0.86) add(place(skin(new THREE.SphereGeometry(0.38, 8, 3, 0, Math.PI * 2, 0, 0.9), C.metal, '#d8d8d4'), { x: cx + 0.8, y: y + 1.3, z: f + 1.2, rx: 1.9, rz: -0.4 })); // a dish
        else if (own > 0.7) for (let k = 0; k < 4; k++) add(box(0.05, 1.7, 0.05, C.wood, { x: cx - 1.1 + k * 0.09, y: y + 0.95, z: f + 0.9, rz: 0.06 * k })); // skis and sticks
        else if (own > 0.62) for (let k = 0; k < 9; k++) add(box(0.07, 0.07, 0.07, C.shine, { x: cx - 1.2 + k * 0.3, y: y + 0.98 - Math.sin((k % 4) * 1.05) * 0.12, z: f + 1.18 }, ['#c23a28', '#3f8f4a', '#c99a2e', '#3a58b0'][k % 4])); // Christmas lights nobody has taken down
      }
      if (j === floors - 1 && !far) add(box(PANEL, 0.35, 0.3, C.concrete, { x: cx, y: H + 0.17, z: f - 0.05 }, tint * 0.9), box(PANEL, 0.12, 0.42, C.snow, { x: cx, y: H + 0.4, z: f - 0.05 }));
    }
  }
  if (!far) for (const s of [-1, 1]) for (let k = 0; k < Math.round(d / PANEL); k++) for (let j = 0; j < floors; j++) { const wd = d / Math.round(d / PANEL); add(plane(wd, FLOOR, C[r() < 0.5 ? 'panel' : 'panel2'], { x: (s * w) / 2, y: BASE + (j + 0.5) * FLOOR, z: -f + (k + 0.5) * wd, ry: (s * Math.PI) / 2 }, tint * 0.95)); if (!j) add(plane(wd, BASE, C.plinth, { x: (s * w) / 2, y: BASE / 2, z: -f + (k + 0.5) * wd, ry: (s * Math.PI) / 2 }, tint)); }
  if (!far) {
    add(plane(w, d, C.snow, { y: H + 0.3, rx: -Math.PI / 2 }), box(3.4, 2, 3, C.panel, { x: w * 0.18, y: H + 1.2, z: -1 }, 0.8), box(3.5, 0.14, 3.1, C.snow, { x: w * 0.18, y: H + 2.25, z: -1 }));
    for (let k = 0; k < 6; k++) { const ax = (r() - 0.5) * w * 0.9, az = f - 1 - r() * 3, h = 1.8 + r() * 1.8; add(cyl(0.035, 0.035, h, 4, C.metal, { x: ax, y: H + h / 2, z: az }, 0.5)); for (let q = 0; q < 4; q++) add(box(0.9 - q * 0.14, 0.03, 0.03, C.metal, { x: ax, y: H + h - 0.1 - q * 0.17, z: az, ry: 0.5 }, 0.5)); } // aerials
    for (const q of [-0.5, 0.5]) add(cyl(0.06, 0.06, H, 5, C.metal, { x: q * w - q * 0.4, y: H / 2, z: f + 0.08 }, 0.6)); // drainpipes
  }
  return out.map((g) => place(g, { x, z, ry }));
}

function tree(C, x, z, h, r) {
  const out = [], branch = (a, dir, len, rad, depth) => {
    const b = a.clone().addScaledVector(dir, len), g = skin(new THREE.CylinderGeometry(rad * 0.55, rad, len, depth ? 3 : 5, 1, true), C.bark, 1);
    g.translate(0, len / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir)); g.translate(a.x, a.y, a.z); out.push(g);
    if (depth < 3) for (let k = 0, n = depth ? 2 + (r() < 0.5) : 5; k < n; k++) branch(a.clone().addScaledVector(dir, len * (0.55 + 0.45 * r())), dir.clone().add(V(r() - 0.5, 0.1 + r() * 0.4, r() - 0.5).multiplyScalar(1.6)).normalize(), len * (0.45 + r() * 0.25), rad * 0.5, depth + 1);
  };
  branch(V(x, 0, z), V((r() - 0.5) * 0.15, 1, (r() - 0.5) * 0.15).normalize(), h * 0.45, h * 0.022, 0);
  return out;
}
const hedge = (C, x0, z0, x1, z1, r) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.9), out = []; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k, h = 1.15 + r() * 0.35, y = r() * 0.6; out.push(box(1.15, h, 1, C.hedge, { x, y: 0.4 + h / 2, z, ry: y }), place(skin(new THREE.SphereGeometry(0.8, 8, 3, 0, 7, 0, 1.5), C.snow).scale(1, 0.42 + (i % 3) * 0.06, 0.9), { x, y: 0.33 + h, z, ry: y })); } return out; };
// a mesh fence from a to b: posts and two wires on top; the mesh itself goes into another list (it is see-through)
export function fence(C, solid, nets, [x0, z0], [x1, z1], h, y0 = 0) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3)), ry = Math.atan2(-(z1 - z0), x1 - x0), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  for (let i = 0; i <= n; i++) solid.push(cyl(0.045, 0.05, h + 0.25, 5, C.metal, { x: x0 + ((x1 - x0) * i) / n, y: y0 + (h + 0.25) / 2, z: z0 + ((z1 - z0) * i) / n }), ball(0.075, C.snow, { x: x0 + ((x1 - x0) * i) / n, y: y0 + h + 0.27, z: z0 + ((z1 - z0) * i) / n }));
  for (const y of [h + 0.14, h - 0.02, 0.1]) solid.push(box(len, 0.022, 0.022, C.metal, { x: mx, y: y0 + y, z: mz, ry }));
  const g = new THREE.PlaneGeometry(len, h, n, 2).toNonIndexed(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len * 1.7, uv.getY(i) * h * 1.7);
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3));
  nets.push(place(g, { x: mx, y: y0 + h / 2, z: mz, ry }));
}

export function* makeStreet() {
  const S = yield* paintStreet(), C = S.cells, r = mulberry32(114), lights = lightsOf(), uniforms = litUniforms(lights);
  const left = [], right = [], ahead = [], small = [], posts = [], nets = [], cones = [];

  // ---------- the first part: flats on both sides, the block straight ahead ----------
  left.push(...flats(C, { x: -43, z: 8, ry: Math.PI / 2, cols: 9, style: 'balcony', paint: '#c9a86a', r, lit: { '1,1': 'tv', '4,0': 'lit0', '7,2': 'lit2', '4,3': 'lit1', '2,2': 'lit3' } })); yield; left.push(...flats(C, { x: -43, z: 40, ry: Math.PI / 2, cols: 8, style: 'balcony', paint: '#8fa39a', r, lit: { '1,2': 'lit1', '4,1': 'lit0', '6,3': 'lit2' } }));
  yield;
  right.push(...flats(C, { x: -14, z: 6, ry: -Math.PI / 2, cols: 9, style: 'stairs', tint: 0.95, r, lit: { '2,1': 'lit2', '6,2': 'lit0', '4,4': 'tv', '7,0': 'lit1' } })); yield; right.push(...flats(C, { x: -14, z: 33, ry: -Math.PI / 2, cols: 6, style: 'stairs', tint: 1.02, r, lit: { '3,1': 'lit3', '4,2': 'lit0' } }));
  const none = Object.fromEntries(Array.from({ length: 35 }, (_, k) => [`${k % 7},${(k / 7) | 0}`, k % 7 === 2 ? 'stairs' : 'dark' + (k * 7 + 3) % 5])); // the only light in this wall is his
  yield;
  ahead.push(...flats(C, { x: ROAD.x, z: WATCHER.z + 5.5, ry: Math.PI, cols: 7, style: 'plain', r, skip: '3,1', lit: none }));
  yield;
  for (const [x, z, ry, cols, floors] of [[-78, 24, Math.PI / 2, 14, 10], [-52, 92, Math.PI, 12, 8], [-6, -30, 0, 14, 8]]) ahead.push(...flats(C, { x, z, ry, cols, floors, r, far: true, tint: 0.7 })); // more of the same in the fog
  yield;
  left.push(...hedge(C, -35.6, 1, -35.6, 20, r)); yield; left.push(...hedge(C, -35.6, 29, -35.6, 50, r)); right.push(...hedge(C, -21.2, 27, -21.2, 41, r));
  for (const [x, z, h, to] of [[-36.6, 24.2, 7, left], [-35.9, 52.5, 8.5, left], [-20.6, 22, 7.5, right], [-20.8, 43.6, 6.5, right], [-37, 63, 8, ahead], [-20.5, 1, 6.5, right], [-16.5, 66.6, 6, ahead]]) { to.push(...tree(C, x, z, h, r)); yield; }
  // the frame for beating carpets, the phone box, a litter bin, a bench, a car that has been under the snow since Christmas
  small.push(...[-1.1, 1.1].map((k) => cyl(0.05, 0.05, 2.4, 5, C.metal, { x: -36.2, y: 1.2, z: 25.9 + k }, 0.7)), ...[1.5, 2.35].map((y) => box(0.07, 0.07, 2.3, C.metal, { x: -36.2, y, z: 25.9 }, 0.7)), box(0.12, 0.07, 2.3, C.snow, { x: -36.2, y: 2.42, z: 25.9 }));
  small.push(box(1, 2.3, 1, C.phone, { x: -35.5, y: 1.55, z: 22.6 }), box(1.1, 0.16, 1.1, C.snow, { x: -35.5, y: 2.78, z: 22.6 }), box(1.1, 0.5, 1.1, C.concrete, { x: -35.5, y: 0.3, z: 22.6 }));
  small.push(cyl(0.24, 0.19, 0.75, 8, C.metal, { x: -22.6, y: 0.95, z: 14 }, 0.75), cyl(0.25, 0.25, 0.12, 8, C.snow, { x: -22.6, y: 1.36, z: 14 }), box(0.5, 0.08, 1.7, C.wood, { x: -21.9, y: 1.05, z: 11.6 }), box(0.5, 0.12, 1.7, C.snow, { x: -21.9, y: 1.14, z: 11.6 }), box(0.08, 0.5, 1.7, C.wood, { x: -21.65, y: 1.35, z: 11.6 }));
  { const car = [box(1.6, 0.6, 3.7, C.metal, { y: 0.75 }, '#5a6f86'), box(1.4, 0.5, 1.9, C.glass, { y: 1.22, z: 0.1 }), place(skin(new THREE.SphereGeometry(1, 10, 5, 0, 7, 0, 1.5), C.snow).scale(0.85, 0.32, 1.15), { y: 1.38, z: 0.1 }), place(skin(new THREE.SphereGeometry(1, 10, 5, 0, 7, 0, 1.5), C.snow).scale(0.86, 0.3, 1.95), { y: 0.95 }), box(2.2, 0.7, 4.4, C.snow2, { y: 0.2 })]; small.push(...car.map((g) => place(g, { x: -20.9, z: 17.6, ry: 0.04 }))); }
  small.push(...heap(C, ROAD.x, -1.6, 16, 4.6, 2.7, r)); yield; small.push(...heap(C, 42.4, ROAD.z, 5.6, 15, 2.1, r)); yield; // behind the start, and where the road ends
    small.push(...heap(C, 15.4, 50, 5, 13.5, 1.5, r)); yield; small.push(...heap(C, 62, 54.6, 9.6, 4.6, 1.4, r)); yield; small.push(...heap(C, 21.7, 44, 8.8, 3.2, 0.75, r)); yield; small.push(...heap(C, 46.8, 44, 21, 3.2, 0.75, r)); yield; // shovelled aside inside the fence, on both sides of the front; slid off the roof, along the wall
    small.push(...heap(C, 70, 18.4, 8, 4, 1.7, r)); yield; small.push(...heap(C, 70, 46.6, 8, 4, 1.7, r)); yield; small.push(...heap(C, 73, 32.5, 4, 27, 1.4, r)); // …and outside, by the two eastern ways in
    small.push(...heap(C, 64, 20.4, 9, 4.4, 1.5, mulberry32(20))); // nobody has cleared any further behind the hotel

  yield;
  // ---------- the second part: garages, a hedge, gardens with empty huts ----------
  for (let i = 0; i < 3; i++) { const x = -17.6 + i * 3.3, h // three, as on the plan: the burnt hall has to be seen past them
      = 2.5 + (i % 2) * 0.12; small.push(box(3.3, h, 6, C.concrete, { x, y: h / 2 + 0.2, z: 48 }, 0.75), box(2.5, 2.05, 0.08, C.garage, { x, y: 1.2, z: 51.02 }, ['#9fb0a4', '#a08a78', '#8e98a8', '#9fb0a4', '#a89a80'][i]), box(3.3, 0.26, 6.2, C.snow, { x, y: h + 0.33, z: 48.05 }), box(3.2, 0.12, 0.14, C.roof, { x, y: h + 0.14, z: 51.1 })); }
  small.push(...hedge(C, -1, 53.4, 3.4, 53.4, r)); yield; small.push(...tree(C, 0.8, 50, 7, r));
  fence(C, posts, nets, [-15, 67.5], [40, 67.5], 1.5, 0.75);
  for (const [x, z, ry, w, paint] of [[-9, 73, 0.12, 3.4, '#8a9a86'], [3.5, 75, -0.1, 4, '#a08c70'], [16.5, 72.6, 0.06, 3.2, '#8796a0'], [29, 75.5, 0.2, 3.8, '#9a8a80']]) {
    const hut = [box(w, 2.2, 3, C.wood, { y: 1.3 }, paint), box(0.9, 0.7, 0.06, C.planks, { x: -w * 0.22, y: 1.6, z: -1.53 }), box(0.85, 1.8, 0.06, C.wood, { x: w * 0.25, y: 1.15, z: -1.53 }, 0.6)];
    for (const s of [-1, 1]) hut.push(box(w * 0.62, 0.1, 3.5, C.roof, { x: s * w * 0.27, y: 2.75, rz: -s * 0.42 }), box(w * 0.62, 0.17, 3.5, C.snow, { x: s * w * 0.27, y: 2.88, rz: -s * 0.42 }));
    small.push(...hut.map((g) => place(g, { x, z, ry })));
  }
  for (const [x, z, h] of [[-13, 70.5, 4.5], [-3.5, 71, 4], [9.5, 71.5, 4.6], [22.5, 70.6, 4.2], [35, 72, 5]]) { small.push(...tree(C, x, z, h, r)); yield; }
  small.push(cyl(0.3, 0.3, 0.9, 9, C.metal, { x: 6.8, y: 0.8, z: 71 }, '#5a7890'), cyl(0.31, 0.31, 0.14, 9, C.snow, { x: 6.8, y: 1.3, z: 71 }));

  yield;
  // ---------- street lamps ----------
  for (const l of LAMPS) {
    const dx = l.hx - l.x, dz = l.hz - l.z, ry = Math.atan2(-dz, dx), len = Math.hypot(dx, dz), mx = (l.x + l.hx) / 2, mz = (l.z + l.hz) / 2;
    small.push(cyl(0.07, 0.13, 6.6, 7, C.concrete, { x: l.x, y: 3.3, z: l.z }), box(len, 0.07, 0.07, C.metal, { x: mx, y: 6.68, z: mz, ry }), box(0.75, 0.13, 0.3, C.metal, { x: l.hx, y: 6.68, z: l.hz, ry }), box(0.72, 0.06, 0.28, C.snow, { x: l.hx, y: 6.78, z: l.hz, ry }), box(0.6, 0.07, 0.22, l.on ? C.shine : C.glass, { x: l.hx, y: 6.58, z: l.hz, ry }, l.on ? '#ffc070' : 1));
    if (!l.on) continue;
    const g = new THREE.CylinderGeometry(0.25, 3.7, 6.5, 14, 4, true).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color(T.street.light.color); // the cone of light in the snowy air
    for (let i = 0; i < p.count; i++) { const v = T.street.light.cone * (0.5 + p.getY(i) / 6.5) ** 1.7; c.set([k.r * v, k.g * v, k.b * v], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); cones.push(g.translate(l.hx, 3.3, l.hz));
  }

  const own = [S.map, S.glow, S.mesh, S.halo], mat = (m) => (own.push(m), m), geo = (g) => (own.push(g), g);
  const solid = mat(outdoors(new THREE.MeshLambertMaterial({ map: S.map, emissiveMap: S.glow, emissive: 0xffffff, vertexColors: true })));
  const net = mat(withBaked(new THREE.MeshLambertMaterial({ map: S.mesh, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true })));
  const air = mat(new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, // the cones: no hard edge, thinner far away
    vertexShader: 'attribute vec3 color; varying vec3 vC; void main() { vec4 v = modelViewMatrix * vec4(position, 1.0); float k = abs(dot(normalize((normalMatrix * normal).xz), normalize(v.xz))); vC = color * k * k * k * exp(v.z * 0.016) * smoothstep(0.5, 5.0, -v.z); gl_Position = projectionMatrix * v; }',
    fragmentShader: 'varying vec3 vC; void main() { gl_FragColor = vec4(vC, 1.0); }' }));
  yield;
  function* meshes(parts, m = solid) { const flat = []; for (const [i, g] of parts.entries()) { if (i % 64 === 63) yield; flat.push(g.index ? g.toNonIndexed() : g); } yield; const g = m === air ? merge(parts) : merge(flat); yield; return new THREE.Mesh(geo(m === air ? g : yield* bakeSteps(g, lights)), m); }
  const mesh = (parts, m = solid) => new THREE.Mesh(geo(m === air ? merge(parts) : bake(merge(parts.map((g) => (g.index ? g.toNonIndexed() : g))), lights)), m);
  const group = new THREE.Group();
  const land = ground(C, r); yield;
  for (const [p, m] of [[land], [left], [right], [ahead], [small], [posts], [nets, net], [cones, air]]) { group.add(yield* meshes(p, m)); yield; }
  const hotel = yield* makeHotel({ S, C, lights, own, mesh, solid, net, r: mulberry32(1999) });
  group.add(mesh(hotel.posts), mesh(hotel.nets, net));
  return { S, C, lights, uniforms, group, hotel, solid, net, air, mesh, mat, geo, own };
}
