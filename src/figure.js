import * as THREE from 'three';
import { run } from './loader.js';
import { Atlas, blotches, streaks, mulberry32 } from './textures.js';
import { PEOPLE } from './content/people.js';
import { box, ball, merge } from './props.js';
import { tube } from './dollmaker.js';

// The people of the crew, the same on the street (street.js) and in the hotel (crew.js): simple bodies, each known by the clothes (docs/ulica/ULICA-I-PLOT.md ch. 4).
// Faces stay in a scarf, a hood, a cap or the dark: only as much of them as does not look silly.
// One person = one mesh with bones = one draw call. Geometry and pictures are made once and kept for the whole game.
// Later: a model from PEOPLE[id].model (.glb) comes in here, in makeFigure(): the rest only calls pose().
// Inside: 1.75 m tall, feet at 0, x + = the right hand, z - = the front.
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const BONES = { hips: [null, 0, 0.93, 0], torso: ['hips', 0, 0.98, 0], head: ['torso', 0, 1.48, 0.01], mouth: ['head', 0, 1.553, -0.094], armL: ['torso', -0.19, 1.4, 0], foreL: ['armL', -0.215, 1.12, 0.01], armR: ['torso', 0.19, 1.4, 0], foreR: ['armR', 0.215, 1.12, 0.01], legL: ['hips', -0.095, 0.92, 0], shinL: ['legL', -0.095, 0.5, -0.005], legR: ['hips', 0.095, 0.92, 0], shinR: ['legR', 0.095, 0.5, -0.005], torch: ['foreR', 0.225, 0.83, 0] };
const NAMES = Object.keys(BONES), B = Object.fromEntries(NAMES.map((n, i) => [n, i]));

// ---------- cloth, hair and faces ----------
let skins = null;
function* paintCloth() {
  if (skins) return skins;
  const A = new Atlas(64, 64, 41), add = (n, d) => A.add(n, d), fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  const grain = (g, w, h, r, n, a, b, x = 1, y = 1) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? a : b; g.fillRect(r() * w, r() * h, x, y); } };
  add('wool', (g, w, h, r) => { fill(g, w, h, '#dedad2'); blotches(g, w, h, r, 8, '#8f8a80', 0.3, 16); grain(g, w, h, r, 500, '#00000018', '#ffffff20', 2, 1); });
  add('canvas', (g, w, h, r) => { fill(g, w, h, '#d6d6d0'); blotches(g, w, h, r, 10, '#6f6f68', 0.4, 14); streaks(g, w, h, r, 7, '#54544c', 0.35); grain(g, w, h, r, 260, '#00000020', '#ffffff14', 1, 3); });
  add('nylon', (g, w, h, r) => { fill(g, w, h, '#d4d8e0'); for (let i = 0; i < 9; i++) { const x = r() * w; g.strokeStyle = '#00000030'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + r() * 8 - 4, h); g.stroke(); } const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0.2, '#0000'); k.addColorStop(0.4, '#ffffff60'); k.addColorStop(0.6, '#0000'); g.fillStyle = k; g.fillRect(0, 0, w, h); });
  add('suede', (g, w, h, r) => { fill(g, w, h, '#dcd2c0'); blotches(g, w, h, r, 14, '#7c6a4c', 0.35, 12); blotches(g, w, h, r, 6, '#fff4de', 0.3, 10); grain(g, w, h, r, 200, '#00000022', '#ffffff16'); });
  add('fleece', (g, w, h, r) => { fill(g, w, h, '#d8cfbb'); for (let i = 0; i < 150; i++) { g.fillStyle = r() < 0.5 ? '#8c826c60' : '#fffaee70'; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 2, 0, 7); g.fill(); } });
  add('knit', (g, w, h, r) => { fill(g, w, h, '#d8d8d8'); for (let x = 0; x < w; x += 5) { g.fillStyle = '#00000048'; g.fillRect(x, 0, 1.5, h); } for (let y = 0; y < h; y += 3) { g.fillStyle = '#00000018'; g.fillRect(0, y, w, 1); } });
  add('denim', (g, w, h, r) => { fill(g, w, h, '#c4c8d0'); streaks(g, w, h, r, 14, '#4a5060', 0.4); blotches(g, w, h, r, 4, '#eef0f4', 0.3, 14); });
  add('leather', (g, w, h, r) => { fill(g, w, h, '#b4b0ac'); blotches(g, w, h, r, 9, '#3c3a38', 0.5, 12); blotches(g, w, h, r, 3, '#ffffff', 0.35, 7); });
  add('hair', (g, w, h, r) => { fill(g, w, h, '#b8b4b0'); for (let i = 0; i < 70; i++) { g.fillStyle = r() < 0.6 ? '#00000050' : '#ffffff28'; g.fillRect(r() * w, 0, 1.4, h); } });
  add('skin', (g, w, h, r) => { fill(g, w, h, '#b98f78'); blotches(g, w, h, r, 5, '#8c5c4a', 0.25, 14); });
  add('dark', (g, w, h) => fill(g, w, h, '#4a241e')); add('white', (g, w, h) => fill(g, w, h, '#ffffff'));
  // the front half of a head, chin at the bottom: hollows, not features
  const face = (id, { tone = '#b98f78', brow = '#2a1d15', low = 0, age = 0, stubble = 0, lips = '#7d4a40' }) => add('face-' + id, (g, w, h, r) => {
    fill(g, w, h, tone); blotches(g, w, h, r, 4, '#8a5644', 0.22, 16);
    const soft = (x, y, a, b, c, al) => { g.save(); g.translate(x, y); g.scale(a, b); const k = g.createRadialGradient(0, 0, 0, 0, 0, 1); k.addColorStop(0, c + al); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (const s of [-1, 1]) {
      soft(32 + s * 8, 31, 8, 6, '#3a1f18', 'd0'); soft(32 + s * 14, 40, 7, 6, '#a8483c', '70'); // the hollow of the eye, a cheek red with frost
      g.fillStyle = '#120c0a'; g.fillRect(32 + s * 8 - 2.6, 30.4, 5.2, 2.2); g.fillStyle = '#8f8078'; g.fillRect(32 + s * 8 - 2.6 * s - (s < 0 ? 1.2 : 0), 30.8, 1.2, 1.2);
      g.strokeStyle = brow; g.lineWidth = 2; g.beginPath(); g.moveTo(32 + s * 3.6, 26.8); g.lineTo(32 + s * 12.5, 26 + low); g.stroke();
      if (age) { g.strokeStyle = '#5a352a70'; g.lineWidth = 1; g.beginPath(); g.moveTo(32 + s * 5, 38); g.lineTo(32 + s * 8, 46); g.moveTo(32 + s * 5, 34.5); g.lineTo(32 + s * 11, 35.5); g.stroke(); }
    }
    soft(32, 40.5, 5, 2.6, '#5a2e24', 'c0'); soft(32, 49, 8, 2.2, lips, 'd0'); g.fillStyle = '#4a221c'; g.fillRect(27, 48, 10, 1.2);
    if (stubble) soft(32, 54, 24, 14, '#40342e', '78');
    const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#2a1812a0'); k.addColorStop(0.3, '#2a181200'); k.addColorStop(0.7, '#2a181200'); k.addColorStop(1, '#2a1812a0'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  });
  face('ewa', { brow: '#3a261c', lips: '#8a4640' }); face('magda', { tone: '#c09a86', brow: '#14100e', low: 1.5 }); face('tomek', { tone: '#b08a74', brow: '#3a2a1e', low: 2, stubble: 1 }); face('zbyszek', { tone: '#a97e68', brow: '#8a8680', low: 1, age: 1, stubble: 1 });
  const [map, glow] = yield* A.textures(); glow.dispose();
  return (skins = { map, C: A.cells });
}
const cloth = () => run(paintCloth()); // painted already by whoever has asked for the map first
export function* figureMap() { return (yield* paintCloth()).map; }

// ---------- bodies ----------
const HEAD = [[0, 0.03, 0.036, -0.026], [0.014, 0.05, 0.06, -0.018], [0.05, 0.067, 0.084, -0.006], [0.1, 0.076, 0.096, 0], [0.15, 0.079, 0.1, 0.004], [0.2, 0.07, 0.088, 0.006], [0.232, 0.045, 0.056, 0.006]], CHIN = 1.505;
const made = {};
function body(id) {
  if (made[id]) return made[id];
  const { C } = cloth(), parts = [], P = PEOPLE[id], col = (n) => '#' + new THREE.Color(n).getHexString();
  // hang a piece on a bone, or let fn(x, y, z) → [[bone, weight], …] share it between several
  const add = (g, bone) => {
    g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4), p = g.attributes.position;
    for (let i = 0; i < n; i++) (typeof bone === 'string' ? [[bone, 1]] : bone(p.getX(i), p.getY(i), p.getZ(i))).forEach(([b, w], k) => { I[i * 4 + k] = B[b]; W[i * 4 + k] = w; });
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); parts.push(g);
  };
  const T = (rings, cell, tint, bone, o = {}) => add(tube(rings, C[cell], tint, { n: 10, lump: 0.02, ...o }), bone);
  // the skirts of a coat go along with the thighs
  const coat = (x, y) => { const up = clamp((y - 0.9) / 0.14, 0, 1), k = clamp((0.92 - y) / 0.45, 0, 1) * 0.8, s = clamp(x / 0.22 + 0.5, 0, 1); return up > 0 ? [['torso', up], ['hips', 1 - up]] : [['hips', 1 - k], ['legR', k * s], ['legL', k * (1 - s)]]; };
  const both = (fn) => [-1, 1].forEach((s) => fn(s, s < 0 ? 'L' : 'R'));
  const legs = (cell, tint, fat = 1) => both((s, q) => {
    const x = s * 0.095; T([[V(x, 0.95, 0), 0.092 * fat], [V(x, 0.72, 0), 0.09 * fat], [V(x, 0.48, -0.005), 0.073 * fat]], cell, tint, 'leg' + q, { n: 8 }); T([[V(x, 0.53, -0.005), 0.073 * fat], [V(x, 0.34, 0.005), 0.071 * fat], [V(x, 0.12, 0.005), 0.062 * fat]], cell, tint, 'shin' + q, { n: 8 });
  });
  const boots = (cell, tint, high = 0.14) => both((s, q) => { const x = s * 0.095; T([[V(x, high, 0.005), 0.062], [V(x, 0.07, 0.005), 0.056]], cell, tint, 'shin' + q, { n: 8, caps: [0, 0] }); T([[V(x, 0.045, 0.055), 0.046, 0.044], [V(x, 0.045, -0.05), 0.05, 0.042], [V(x + s * 0.008, 0.035, -0.15), 0.042, 0.03]], cell, tint, 'shin' + q, { n: 8 }); add(box(0.1, 0.022, 0.24, C.leather, { x: x + s * 0.003, y: 0.011, z: -0.045 }, '#0d0c0b'), 'shin' + q); });
  const sleeves = (cell, tint, fat, shade) => both((s, q) => { T([[V(s * 0.125, 1.425, 0), 0.04 * fat], [V(s * 0.165, 1.4, 0), 0.062 * fat], [V(s * 0.198, 1.33, 0), 0.07 * fat], [V(s * 0.215, 1.1, 0.01), 0.06 * fat]], cell, tint, 'arm' + q, { n: 8, shade: [0.85, 0.95, 1, 0.9] }); T([[V(s * 0.215, 1.14, 0.01), 0.06 * fat], [V(s * 0.222, 1, 0.004), 0.06 * fat], [V(s * 0.225, 0.875, 0), 0.053 * fat]], cell, tint, 'fore' + q, { n: 8, shade }); });
  const hands = (cell, tint) => both((s, q) => { T([[V(s * 0.225, 0.89, 0), 0.03, 0.034], [V(s * 0.224, 0.83, -0.004), 0.026, 0.045], [V(s * 0.22, 0.765, -0.012), 0.019, 0.034]], cell, tint, 'fore' + q, { n: 7 }); T([[V(s * 0.212, 0.86, -0.03), 0.014], [V(s * 0.2, 0.81, -0.05), 0.011]], cell, tint, 'fore' + q, { n: 5 }); });
  const head = () => {
    const at = HEAD.map(([y, a, b, z]) => [V(0, CHIN + y, z), a, b]); T([[V(0, 1.42, 0.012), 0.055], [V(0, 1.55, 0.008), 0.05]], 'skin', '#c9b8b0', 'head', { n: 8, caps: [0, 0] });
    T(at, 'face-' + id, '#ffffff', 'head', { n: 14, from: 0.5, arc: 0.5, lump: 0, shade: [0.7, 0.85, 1] }); T(at, 'skin', '#e8d8d0', 'head', { n: 8, arc: 0.5, lump: 0 });
    T([[V(0, CHIN + 0.128, -0.095), 0.009, 0.008], [V(0, CHIN + 0.092, -0.111), 0.0135, 0.014], [V(0, CHIN + 0.078, -0.1), 0.014, 0.008]], 'skin', '#e8c8bc', 'head', { n: 6 }); // the nose
    add(new THREE.SphereGeometry(1, 8, 5).scale(0.019, 0.009, 0.008).translate(0, CHIN + 0.047, -0.0885), 'mouth'); dark(parts[parts.length - 1]);
  };
  const dark = (g, k = 1) => { const uv = g.attributes.uv, c = C.dark; for (let i = 0; i < uv.count; i++) uv.setXY(i, (c.u0 + c.u1) / 2, (c.v0 + c.v1) / 2); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(k), 3)); };
  // something soft over the head: from height y1 down to y0 (over the chin), an opening of ± open turns for the face
  const over = (cell, tint, { y0, y1 = 0.232, open = 0, more = 0.012, sag = 0, shade, bone = 'head', n = 12 }) => { const R = [], N = 6, prof = (y) => { let i = 0; while (i < HEAD.length - 2 && HEAD[i + 1][0] < y) i++; const [a, b] = [HEAD[i], HEAD[i + 1]], k = clamp((y - a[0]) / (b[0] - a[0]), 0, 1); return [mix(a[1], b[1], k), mix(a[2], b[2], k)]; }; for (let i = 0; i <= N; i++) { const y = mix(y1, y0, i / N), [a, b] = prof(Math.max(0.09, y)); R.push([V(0, CHIN + y + more * 0.7, 0.006 + sag * (i / N)), a + more, b + more]); } T(R, cell, tint, bone, { n, from: 0.75 + open, arc: 1 - 2 * open, caps: [1, 0], shade: shade || R.map(() => 1) }); };
  const J = col(P.jacket), hair = P.hair[0];
  head();

  const OUTFIT = {
    ewa() { // a long light coat, a red scarf with one end down the back
      legs('denim', '#2a2628', 0.85); boots('leather', '#2a1c18', 0.36); hands('leather', '#3c2620');
      T([[V(0, 0.34, 0.005), 0.215, 0.185], [V(0, 0.55, 0.004), 0.205, 0.17], [V(0, 0.78, 0), 0.188, 0.148], [V(0, 0.93, 0), 0.172, 0.13], [V(0, 1.07, 0), 0.15, 0.112], [V(0, 1.24, 0), 0.172, 0.122], [V(0, 1.37, 0), 0.182, 0.112], [V(0, 1.44, 0.004), 0.12, 0.085], [V(0, 1.48, 0.008), 0.065, 0.065]], 'wool', J, coat, { n: 14, caps: [0, 1], shade: [0.8, 0.9, 1, 0.95, 0.8, 1, 1, 0.9, 0.5] });
      T([[V(0, 1.045, 0), 0.154, 0.117], [V(0, 1.085, 0), 0.153, 0.116]], 'wool', J, 'torso', { n: 14, caps: [0, 0], shade: [0.62, 0.62] }); // the belt
      add(box(0.012, 0.86, 0.012, C.wool, { x: 0.02, y: 0.82, z: -0.142 }, '#7d735f'), coat); for (const y of [0.92, 1.14, 1.24]) add(ball(0.014, C.leather, { x: 0.05, y, z: -0.13 }, '#4a3a2a'), 'torso');
      sleeves('wool', J, 1, [0.9, 1, 0.75]);
      T([[V(0, 1.415, 0.002), 0.1, 0.098], [V(0, 1.46, -0.004), 0.122, 0.118], [V(0, 1.525, -0.008), 0.116, 0.118], [V(0, 1.568, -0.01), 0.1, 0.106]], 'knit', P.scarf, (x, y) => [['torso', y > 1.5 ? 0.4 : 1], ['head', y > 1.5 ? 0.6 : 0]], { n: 12, caps: [0, 0], shade: [0.6, 0.95, 1, 0.75], lump: 0.06 });
      for (const [x, z, len, rx] of [[0.055, -0.135, 0.34, -0.05], [-0.04, 0.125, 0.46, 0.03]]) add(box(0.085, len, 0.022, C.knit, { x, y: 1.43 - len / 2, z, rx, rz: x > 0 ? 0.05 : -0.04 }, P.scarf), 'torso'), add(box(0.085, 0.05, 0.012, C.knit, { x: x * 1.1, y: 1.41 - len, z: z * 1.03, rz: x > 0 ? 0.05 : -0.04 }, '#6a1212'), 'torso');
      over('hair', hair, { y0: 0.03, open: 0.2, more: 0.011 }); T([[V(0, CHIN + 0.226, -0.028), 0.05, 0.042], [V(0, CHIN + 0.186, -0.074), 0.066, 0.028]], 'hair', hair, 'head', { n: 9 }); add(ball(0.046, C.hair, { y: CHIN + 0.17, z: 0.125 }, hair), 'head'); // a bun
    },
    magda() { // an army jacket too big for her, the hood up, short hair under it
      legs('denim', '#3a4458', 0.92); boots('leather', '#1c1a19', 0.26); hands('skin', '#ffffff');
      T([[V(0, 0.7, 0.004), 0.208, 0.168], [V(0, 0.74, 0.004), 0.218, 0.176], [V(0, 0.98, 0.002), 0.206, 0.158], [V(0, 1.03, 0), 0.196, 0.146], [V(0, 1.12, 0), 0.216, 0.156], [V(0, 1.3, 0), 0.216, 0.146], [V(0, 1.4, 0.002), 0.2, 0.124], [V(0, 1.455, 0.006), 0.125, 0.095], [V(0, 1.49, 0.01), 0.075, 0.075]], 'canvas', J, coat, { n: 14, caps: [0, 1], shade: [0.55, 0.85, 1, 0.75, 1, 1, 1, 0.9, 0.5] });
      for (const s of [-1, 1]) { add(box(0.12, 0.13, 0.03, C.canvas, { x: s * 0.095, y: 1.26, z: -0.142, ry: s * -0.16 }, J), 'torso'); add(box(0.124, 0.04, 0.036, C.canvas, { x: s * 0.095, y: 1.31, z: -0.145, ry: s * -0.16 }, '#39402a'), 'torso'); add(box(0.13, 0.16, 0.03, C.canvas, { x: s * 0.105, y: 0.87, z: -0.15, ry: s * -0.2 }, J), 'hips'); }
      add(box(0.02, 0.66, 0.014, C.canvas, { y: 1.06, z: -0.156 }, '#2e3422'), 'torso'); add(box(0.075, 0.05, 0.008, C.white, { x: -0.1, y: 1.37, z: -0.132, ry: 0.12 }, '#a89c70'), 'torso');
      sleeves('canvas', J, 1.24, [0.9, 1, 0.8]); both((s, q) => T([[V(s * 0.225, 0.9, 0), 0.07], [V(s * 0.225, 0.835, -0.002), 0.066]], 'canvas', J, 'fore' + q, { n: 8, caps: [0, 0], shade: [0.8, 0.55] })); // sleeves down over the hands
      over('canvas', J, { y0: -0.055, open: 0.145, more: 0.042, sag: 0.02, y1: 0.236, shade: [1, 1, 1, 1, 0.95, 0.85, 0.7], n: 14 });
      { const g = new THREE.SphereGeometry(1, 12, 8).scale(0.114, 0.16, 0.03).translate(0, CHIN + 0.1, -0.012); add(g, 'head'); dark(parts[parts.length - 1], 0.16); } // the dark inside of the hood
      { const E = []; for (let i = 0; i <= 12; i++) { const a = (i / 12 - 0.5) * 2, up = Math.cos(a * Math.PI * 0.5); E.push([V(Math.sin(a * Math.PI * 0.62) * 0.098, CHIN - 0.04 + up * 0.292, -0.062 - 0.036 * up), 0.019, 0.022]); } T(E, 'fleece', '#6a624e', 'head', { n: 6 }); } // the edge of the hood
      over('hair', hair, { y0: 0.1, open: 0.12, more: 0.006, y1: 0.226 }); T([[V(-0.045, CHIN + 0.2, -0.082), 0.02, 0.016], [V(0.015, CHIN + 0.192, -0.1), 0.026, 0.014], [V(0.055, CHIN + 0.172, -0.086), 0.014, 0.012]], 'hair', hair, 'head', { n: 7 });
    },
    tomek() { // tall and stooping, a navy down jacket, a cap
      legs('denim', '#5a6680', 0.95); boots('leather', '#4a3a2c', 0.2); hands('knit', '#33353a');
      const Q = [], S = []; for (let i = 0; i <= 16; i++) { const y = mix(0.8, 1.44, i / 16), k = i % 4, puff = [0, 0.022, 0.028, 0.022][k], w = mix(0.19, 0.2, i / 16) - (i > 12 ? (i - 12) * 0.018 : 0); Q.push([V(0, y, 0), w + puff, w * 0.74 + puff]); S.push(k ? 1 : 0.45); }
      T(Q, 'nylon', J, coat, { n: 14, caps: [0, 1], shade: S, lump: 0.03 }); T([[V(0, 1.42, 0), 0.115, 0.1], [V(0, 1.48, -0.006), 0.104, 0.106], [V(0, 1.57, -0.014), 0.098, 0.108]], 'nylon', J, 'torso', { n: 12, caps: [0, 0], shade: [0.6, 1, 0.8] }); add(box(0.014, 0.68, 0.014, C.leather, { y: 1.12, z: -0.17 }, '#39435e'), 'torso');
      both((s, q) => { for (const [bone, y0, y1, x0, x1] of [['arm', 1.425, 1.1, 0.14, 0.222], ['fore', 1.14, 0.88, 0.222, 0.232]]) { const R = [], sh = []; for (let i = 0; i <= 8; i++) { const k = i % 4; R.push([V(s * mix(x0, x1, Math.min(1, (i / 8) * 1.6)), mix(y0, y1, i / 8), 0.005), 0.066 + [0, 0.018, 0.022, 0.018][k] - (bone === 'arm' && i < 2 ? 0.03 - i * 0.012 : 0)]); sh.push(k ? 1 : 0.5); } T(R, 'nylon', J, bone + q, { n: 8, shade: sh }); } });
      over('knit', P.cap, { y0: 0.155, more: 0.017, y1: 0.236 }); { const [y, a, b] = [CHIN + 0.176, 0.095, 0.115]; T([[V(0, y - 0.026, 0.006), a, b], [V(0, y + 0.026, 0.006), a - 0.001, b - 0.001]], 'knit', P.cap, 'head', { n: 14, caps: [0, 0], shade: [0.7, 0.75] }); } over('hair', hair, { y0: 0.04, y1: 0.16, open: 0.27, more: 0.006 });
      T([[V(0, CHIN + 0.262, 0.004), 0.02], [V(0, CHIN + 0.285, 0.004), 0.03], [V(0, CHIN + 0.305, 0.004), 0.016]], 'fleece', '#c8c4bc', 'head', { n: 8 });
    },
    zbyszek() { // an old sheepskin, grey hair, the bag of a cameraman on the shoulder
      legs('denim', '#4a3e34', 1); boots('leather', '#241c17', 0.18); hands('leather', '#4c3626');
      T([[V(0, 0.6, 0), 0.222, 0.186], [V(0, 0.8, 0), 0.214, 0.172], [V(0, 1.0, -0.004), 0.206, 0.166], [V(0, 1.18, -0.006), 0.208, 0.164], [V(0, 1.34, 0), 0.208, 0.142], [V(0, 1.42, 0.004), 0.17, 0.112], [V(0, 1.47, 0.008), 0.08, 0.08]], 'suede', J, coat, { n: 14, caps: [0, 1], shade: [0.8, 0.95, 1, 1, 1, 0.9, 0.5] });
      T([[V(0, 0.565, 0), 0.226, 0.19], [V(0, 0.6, 0), 0.24, 0.202], [V(0, 0.635, 0), 0.224, 0.186]], 'fleece', '#e8dcc0', coat, { n: 14, caps: [0, 0], shade: [0.6, 1, 0.9] }); T([[V(0.02, 0.62, -0.188), 0.026, 0.02], [V(0.02, 0.9, -0.172), 0.026, 0.02], [V(0.01, 1.2, -0.166), 0.026, 0.02], [V(0, 1.4, -0.112), 0.03, 0.02]], 'fleece', '#e8dcc0', coat, { n: 6 });
      T([[V(0, 1.4, 0.004), 0.142, 0.122], [V(0, 1.45, 0.004), 0.156, 0.136], [V(0, 1.5, 0.01), 0.128, 0.12], [V(0, 1.53, 0.014), 0.1, 0.1]], 'fleece', '#e8dcc0', 'torso', { n: 12, caps: [0, 0], shade: [0.7, 1, 1, 0.6], lump: 0.07 }); // the collar turned up
      sleeves('suede', J, 1.12, [0.9, 1, 0.9]); both((s, q) => T([[V(s * 0.225, 0.915, 0), 0.064], [V(s * 0.225, 0.885, 0), 0.074], [V(s * 0.225, 0.855, 0), 0.062]], 'fleece', '#e8dcc0', 'fore' + q, { n: 8, caps: [0, 0], shade: [0.8, 1, 0.6] }));
      over('hair', '#dcdcdc', { y0: 0.03, open: 0.19, more: 0.02 }); T([[V(-0.05, CHIN + 0.212, -0.062), 0.03, 0.022], [V(0.01, CHIN + 0.222, -0.078), 0.036, 0.022], [V(0.06, CHIN + 0.2, -0.056), 0.022, 0.02]], 'hair', '#e4e4e4', 'head', { n: 7 }); T([[V(-0.035, CHIN + 0.064, -0.088), 0.008, 0.007], [V(0, CHIN + 0.0665, -0.099), 0.012, 0.012], [V(0.035, CHIN + 0.064, -0.088), 0.008, 0.007]], 'hair', '#e0ded8', 'head', { n: 6 }); // a moustache
      add(box(0.17, 0.25, 0.36, C.leather, { x: -0.31, y: 0.86, z: 0.03, rz: -0.05 }, '#4a4440'), 'hips'); add(box(0.18, 0.05, 0.37, C.leather, { x: -0.312, y: 0.975, z: 0.03, rz: -0.05 }, '#2c2826'), 'hips'); add(box(0.012, 0.09, 0.2, C.leather, { x: -0.402, y: 0.83, z: 0.03, rz: -0.05 }, '#6a625c'), 'hips'); add(box(0.014, 0.035, 0.09, C.white, { x: -0.41, y: 0.85, z: 0.03, rz: -0.05 }, '#b8b0a0'), 'hips');
      for (const z of [-1, 1]) { const a = V(0.13, 1.42, z * 0.115), m = V(-0.03, 1.2, z * (z < 0 ? 0.172 : 0.172)), b = V(-0.25, 0.98, z * 0.13); T([[a, 0.02, 0.008], [m, 0.02, 0.008], [b, 0.02, 0.008]], 'leather', '#221e1c', 'torso', { n: 5 }); } T([[V(0.13, 1.42, -0.115), 0.02, 0.009], [V(0.135, 1.455, 0), 0.02, 0.009], [V(0.13, 1.42, 0.115), 0.02, 0.009]], 'leather', '#221e1c', 'torso', { n: 5 }); // the strap across the back and the chest
    },
  };
  OUTFIT[id]();
  T([[V(0.225, 0.87, -0.02), 0.021], [V(0.225, 0.74, -0.02), 0.021], [V(0.225, 0.72, -0.02), 0.031], [V(0.225, 0.68, -0.02), 0.033]], 'leather', '#3c3c40', 'torch', { n: 8 }); T([[V(0.225, 0.679, -0.02), 0.027], [V(0.225, 0.676, -0.02), 0.027]], 'white', '#ffe9b8', 'torch', { n: 8 });
  const g = merge(parts.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight'].includes(k)) q.deleteAttribute(k); return q; }));
  return (made[id] = g);
}

// How each one carries themselves: stoop (forward lean of the back), what the arms do when nothing else, how long the step is
const MANNER = { ewa: { stoop: 0.03, arms: 'swing', stride: 0.62, swing: 0.42 }, magda: { stoop: 0.05, arms: 'pockets', stride: 0.6, swing: 0.4 }, tomek: { stoop: 0.2, arms: 'pockets', stride: 0.76, swing: 0.44 }, zbyszek: { stoop: 0.06, arms: 'strap', stride: 0.64, swing: 0.36 } };

// One person in a scene. material: a Lambert one with map: figureMap() and vertexColors
export function makeFigure(id, material) {
  const mesh = new THREE.SkinnedMesh(body(id), material), b = {}, M = MANNER[id], k = PEOPLE[id].height / 1.75;
  for (const n of NAMES) { const [up, x, y, z] = BONES[n], q = (b[n] = new THREE.Bone()), u = up ? BONES[up] : [0, 0, 0, 0]; q.position.set(x - u[1], y - u[2], z - u[3]); (up ? b[up] : mesh).add(q); }
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(NAMES.map((n) => b[n])), new THREE.Matrix4());
  mesh.boundingSphere = new THREE.Sphere(V(0, 0.95, 0), 1.35);
  mesh.scale.setScalar(k);
  const arm = (q, fwd, out, bend, turn = 0) => { const s = q === 'L' ? 1 : -1; b['arm' + q].rotation.set(fwd, 0, -s * out, 'XZY'); b['fore' + q].rotation.set(bend, 0, s * turn, 'XZY'); };
  return {
    id, mesh, bones: b, height: PEOPLE[id].height, stride: M.stride * k,
    // walked = metres, gait = 0 standing … 1 walking … 1.6 running, yaw / pitch of the head, talk = how open the mouth is (0–1), torch = lit and in the hand,
    // wave / climb / work / give (0–1), t = time (breathing), aim = how high the torch points (radians), both = waves with both arms,
    // push = the right shoulder against something (0–1), reach = [forward, out]: the right arm stretched there (radians from hanging down)
    pose({ walked = 0, gait = 0, yaw = 0, pitch = 0, talk = 0, torch = false, aim = -0.5, wave = 0, both = false, climb = 0, work = 0, give = 0, push = 0, reach = null, t = 0 } = {}) {
      const w = (walked / (M.stride * k)) * Math.PI, a = M.swing * Math.min(1.5, gait), legR = Math.sin(w) * a, breath = Math.sin(t * 1.7 + k * 9) * 0.012;
      b.legR.rotation.x = legR; b.legL.rotation.x = -legR; b.shinR.rotation.x = -(0.06 + Math.max(0, Math.cos(w)) * 1.5 * a); b.shinL.rotation.x = -(0.06 + Math.max(0, -Math.cos(w)) * 1.5 * a);
      b.hips.position.y = BONES.hips[2] - (1 - Math.cos(a * 0.9)) * 0.42 + Math.abs(Math.cos(w)) * 0.03 * Math.min(1, gait); b.hips.rotation.set(0, Math.sin(w) * 0.07 * gait, 0);
      b.torso.rotation.set(-M.stoop - 0.04 * gait + breath - 0.14 * work, -Math.sin(w) * 0.13 * gait, 0);
      b.head.rotation.set(clamp(pitch, -0.7, 0.75) + M.stoop * 0.75 + talk * 0.05, clamp(yaw, -1.25, 1.25), 0, 'YXZ');
      b.mouth.scale.set(1 - talk * 0.12, 0.15 + talk * 1.1, 1);
      const sw = Math.sin(w) * 0.42 * gait;
      if (M.arms === 'pockets') { arm('L', -0.3 - sw * 0.12, 0.14, 0.95, 0.5); arm('R', -0.3 + sw * 0.12, 0.14, 0.95, 0.5); } else { arm('L', sw, 0.07, 0.18 + 0.12 * gait); arm('R', -sw, 0.07, 0.18 + 0.12 * gait); }
      if (M.arms === 'strap') arm('R', 0.55, 0.16, 2.0, 0.55);
      b.legL.rotation.z = -0.5 * push; b.legR.rotation.z = 0.06 * push; // wide apart: the left one pushes off
      if (torch) arm('R', 0.05 - sw * 0.2 + clamp(aim + 0.5, -0.3, 1.5), 0.1, 1.02, 0.1);
      if (reach) arm('R', reach[0] + M.stoop, reach[1], 0.12);
      if (push) { b.torso.rotation.x -= 0.12 * push; b.torso.rotation.z = -0.52 * push; b.head.rotation.z = 0.36 * push; b.hips.position.y -= 0.1 * push; arm('R', 0.25 * push, -0.12, 2.2 * push + 0.2, 0.7); arm('L', 0.4 * push, -0.1, 1.75 * push + 0.2, 0.9); } // both arms held tight to the chest
      if (give) arm('L', mix(0, 1.1, give), 0.05, mix(0.2, 0.5, give));
      if (work) { const j = Math.sin(t * 5) * 0.08; arm('L', 0.75 + j, -0.12, 0.9, 0.2); arm('R', 0.75 - j, -0.12, 0.9, 0.2); }
      if (climb) { arm('L', 2.3 + Math.sin(t * 3) * 0.3, 0.1, 0.7); arm('R', 2.3 - Math.sin(t * 3) * 0.3, 0.1, 0.7); b.legR.rotation.x = 0.7 + Math.sin(t * 3) * 0.5; b.legL.rotation.x = 0.7 - Math.sin(t * 3) * 0.5; b.shinL.rotation.x = b.shinR.rotation.x = -1; }
      if (wave > 0) arm('L', 0, 2.6 + 0.45 * Math.sin(wave * 4.6), 0.1);
      if (wave > 0 && both) { arm('R', 0, 2.6 - 0.45 * Math.sin(wave * 4.6), 0.1); b.hips.rotation.z = Math.sin(wave * 4.6) * 0.09; b.head.rotation.z = -Math.sin(wave * 4.6) * 0.16; } else b.hips.rotation.z = 0; // like at a wedding
      b.torch.scale.setScalar(torch ? 1 : 0.0001);
    },
    mouthAt(out = V()) { return b.mouth.getWorldPosition(out); },
    handAt(out = V()) { return b.torch.getWorldPosition(out); },
    dispose() { mesh.skeleton.dispose(); mesh.removeFromParent(); }, // the body itself is kept
  };
}

// The beam of a torch: a narrow cone, bright at the lamp and fading out (added light, no real lamp: phone budget). Its origin: the hand
export function beamGeometry(L, k0 = 0.03) {
  const g = new THREE.CylinderGeometry(0.03, 0.26, L, 10, 1, true).translate(0, -L / 2, 0).rotateX(Math.PI / 2 - 0.36), pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const b = k0 * Math.max(0, 1 + pos.getZ(i) / L) ** 3; col.set([b, b * 0.9, b * 0.7], i * 3); } // faint, fading fast: dust in the light, not a solid cone
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
export const beamMaterial = () => Object.assign(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), { onBeforeCompile: (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n\tvColor.rgb *= smoothstep(1.2, 3.5, -mvPosition.z);'); } }); // fades out close to your eyes: a beam that passes by must not lie across the whole picture; no fog: it would add its own colour to added light and turn the beams into solid wedges
