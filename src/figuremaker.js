import * as THREE from 'three';
import { run } from './loader.js';
import { Atlas, blotches, streaks, mulberry32 } from './textures.js';
import { PEOPLE } from './content/people.js';
import { box, ball, merge, skin } from './props.js';
import { tube, net } from './dollmaker.js';

// What the people of TV.pl are made of: cloth, faces, hands and clothes (figure.js moves them). Everybody is one mesh with bones.
// Inside: 1.75 m tall, feet at 0, x + = the right hand, z - = the front. A head is one surface (headPoint) with everything on it: brow, sockets, nose, lips;
// the painted face (FACE) lies on it, so both have to use the same places: heights above the chin in metres.
export const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k), between = (a, b, v) => ease(clamp((v - a) / (b - a), 0, 1)), DEG = Math.PI / 180;
// name: [hangs on, x, y, z of the joint]. torch, fist and palm: in the right hand is either the torch in a fist or an open hand
export const BONES = { hips: [null, 0, 0.93, 0], torso: ['hips', 0, 0.98, 0], head: ['torso', 0, 1.48, 0.01], mouth: ['head', 0, 1.555, -0.092], armL: ['torso', -0.19, 1.4, 0], foreL: ['armL', -0.215, 1.12, 0.01], armR: ['torso', 0.19, 1.4, 0], foreR: ['armR', 0.215, 1.12, 0.01], legL: ['hips', -0.095, 0.92, 0], shinL: ['legL', -0.095, 0.5, -0.005], legR: ['hips', 0.095, 0.92, 0], shinR: ['legR', 0.095, 0.5, -0.005], palm: ['foreR', 0.225, 0.87, 0], fist: ['foreR', 0.225, 0.87, 0], torch: ['foreR', 0.214, 0.8, -0.004], torn: ['shinR', 0.095, 0.2, 0] };
export const NAMES = Object.keys(BONES), B = Object.fromEntries(NAMES.map((n, i) => [n, i]));
export const CHIN = 1.505, TOP = 0.235;

// ---------- faces ----------
// tone, brow = colours; age 0–1 (lines, hollows), stubble 0–1, tired 0–1 (under the eyes), wide = eyes further apart, long = a longer nose, jaw = a heavier jaw, thin = hollow cheeks, eye = colour
export const FACE = {
  ewa: { tone: '#b48a74', brow: '#38251b', lips: '#8a4a42', eye: '#4a3a28', age: 0.35, tired: 0.9, stubble: 0, wide: 0, long: 0.001, jaw: -0.003, thin: 0.5, freckles: 0.4 },
  magda: { tone: '#b8917e', brow: '#17110e', lips: '#7c453f', eye: '#3b4a46', age: 0.15, tired: 1, stubble: 0, wide: 0.0015, long: -0.002, jaw: -0.001, thin: 0.9, freckles: 0 },
  tomek: { tone: '#ab8570', brow: '#33241a', lips: '#80504a', eye: '#44505a', age: 0.2, tired: 0.6, stubble: 0.6, wide: -0.001, long: 0.005, jaw: 0.002, thin: 0.8, freckles: 0.2 },
  zbyszek: { tone: '#a2765f', brow: '#8f8a82', lips: '#7a4c42', eye: '#55606a', age: 1, tired: 0.8, stubble: 0.9, grey: true, wide: 0, long: 0.004, jaw: 0.006, thin: 0.2, freckles: 0 },
};
// mood: { wide: how far the eyes are open, up: the inner ends of the brows, open: the mouth (0–1) } – the pictures of the radio (faces.js)
export function paintFace(g, w, h, r, f, mood = {}) {
  const S = w / 128, X = (x) => w / 2 + (Math.asin(clamp(x / 0.0745, -1, 1)) / DEG / 200) * w, Y = (y) => h * (1 - y / TOP), { wide = 0, up = 0, open = 0 } = mood;
  const soft = (x, y, a, b, c, al, turn = 0) => { g.save(); g.translate(x, y); g.rotate(turn); g.scale(a * S, b * S); const k = g.createRadialGradient(0, 0, 0, 0, 0, 1); k.addColorStop(0, c + al); k.addColorStop(1, c + '00'); g.fillStyle = k; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const line = (c, lw, ...p) => { g.strokeStyle = c; g.lineWidth = lw * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); p.length === 6 ? g.quadraticCurveTo(p[2], p[3], p[4], p[5]) : g.lineTo(p[2], p[3]); g.stroke(); };
  g.fillStyle = f.tone; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 9, '#8a5142', 0.16, 22 * S); blotches(g, w, h, r, 6, '#d9b7a0', 0.12, 18 * S);
  for (let i = 0; i < 900 * S * S; i++) { g.fillStyle = r() < 0.5 ? '#3a1c1416' : '#ffe8d412'; g.fillRect(r() * w, r() * h, 1, 1); } // pores
  soft(w / 2, Y(0.17), 40, 15, '#dcb89f', '38'); soft(w / 2, Y(0.09), 6, 22, '#dcb8a2', '40'); soft(X(0), Y(0.079), 9, 7, '#a3463c', '50'); // the forehead, the nose red with frost
  if (f.stubble) { soft(w / 2, Y(0.022), 46, 24, f.grey ? '#8d877f' : '#3a302c', f.grey ? '50' : '68'); soft(w / 2, Y(0.06), 20, 6, f.grey ? '#8d877f' : '#3a302c', '60'); for (let i = 0; i < 520 * f.stubble * S; i++) { const a = (r() - 0.5) * 2, y = r() * 0.058; if (Math.abs(a) < 0.2 && y > 0.036 && y < 0.056) continue; g.fillStyle = f.grey ? (r() < 0.6 ? '#d0cac070' : '#4a403a60') : '#20181470'; g.fillRect(w / 2 + a * 48 * S, Y(y), 1, 1.4 * S); } }
  for (let i = 0; i < f.freckles * 70; i++) { g.fillStyle = '#7a452f40'; g.fillRect(w / 2 + (r() - 0.5) * 56 * S, Y(0.075 + r() * 0.04), 1.3 * S, 1.3 * S); }
  for (const s of [-1, 1]) {
    const x = X(s * (0.0315 + f.wide)), y = Y(0.1185), e = 1 + wide * 0.75;
    soft(X(s * 0.05), Y(0.093), 11, 8, '#a5483b', '3c'); soft(X(s * 0.054), Y(0.066), 12, 14, '#4a261c', f.thin > 0.6 ? '70' : '48', s * 0.5); // cheeks: red, and hollow under the bone
    soft(x, y - 1.5 * S, 15, 10, '#3f2118', 'a8'); soft(X(s * 0.017), y - 2 * S, 6, 9, '#331a13', '98'); // the socket, deepest by the nose
    soft(x + s * S, y + 7.5 * S, 11, 4.4, '#54303c', f.tired > 0.7 ? 'a0' : '68'); line('#4a282480', 0.9, x - 8 * S, y + 6 * S, x + s * S, y + 10.5 * S, x + 8 * S, y + 6.5 * S); // sleepless
    // the eye: ball, iris, a little light; the heavy upper lid and its shadow on the ball
    g.save(); g.beginPath(); g.moveTo(x - 8 * S, y + (s < 0 ? 0.4 : 1.2) * S); g.quadraticCurveTo(x, y - 6.4 * e * S, x + 8 * S, y + (s < 0 ? 1.2 : 0.4) * S); g.quadraticCurveTo(x, y + 5.2 * (1 + wide * 0.3) * S, x - 8 * S, y + 0.8 * S); g.clip();
    g.fillStyle = '#a3978c'; g.fillRect(x - 9 * S, y - 8 * S, 18 * S, 16 * S); soft(x - s * 7 * S, y, 4, 4, '#8a3a30', '90'); g.fillStyle = f.eye; g.beginPath(); g.arc(x, y - 0.6 * S, 3.2 * S, 0, 7); g.fill(); g.fillStyle = '#080606'; g.beginPath(); g.arc(x, y - 0.6 * S, 1.6 * S, 0, 7); g.fill(); g.fillStyle = '#d8d0c4'; g.fillRect(x - 1.8 * S, y - 2.2 * S, 1.2 * S, 1.2 * S);
    soft(x, y - 4.2 * e * S, 10, 3.6, '#1c0f0b', 'd0'); g.restore();
    line('#1c100c', 1.7, x - 8.4 * S, y + 0.8 * S, x, y - 6.6 * e * S, x + 8.4 * S, y + 0.8 * S); line('#6a3c30', 0.9, x - 7.4 * S, y + 1.6 * S, x, y + 5.4 * S, x + 7.4 * S, y + 1.6 * S); line('#4e2a20b0', 1.1, x - 8 * S, y - 3 * S, x, y - (8.6 + wide * 3) * S, x + 8 * S, y - 3 * S);
    // the brow: single hairs along an arch
    for (let i = 0; i < 46; i++) { const k = i / 45, bx = X(s * mix(0.0105, 0.053, k)), by = Y(0.1345 + Math.sin(k * 2.5) * 0.0045 - k * 0.0015 + wide * 0.004 + up * 0.006 * (1 - k)) + (r() - 0.5) * 3.2 * S * (1 - k * 0.6); line(f.brow + 'c8', 0.8, bx, by, bx + s * (1.6 + r() * 2) * S, by - (1.4 - k * 2.4) * S); }
    if (f.age > 0.1) { const al = Math.round(40 + f.age * 90).toString(16); line('#4a2a20' + al, 1.1, X(s * 0.0165), Y(0.077), X(s * 0.031), Y(0.067), X(s * 0.034), Y(0.044)); if (f.age > 0.3) for (const d of [-1, 0.6, 2.2]) line('#4a2a20' + al, 0.7, x + s * 9.5 * S, y + d * 1.6 * S, x + s * 14 * S, y + d * 3.4 * S); }
    soft(X(s * 0.0115), Y(0.092), 3.6, 14, '#4a271d', '66'); g.fillStyle = '#1a0c09'; g.beginPath(); g.ellipse(X(s * 0.0062), Y(0.0725), 2.5 * S, 1.3 * S, s * -0.35, 0, 7); g.fill(); soft(X(s * 0.0135), Y(0.0755), 3, 3.6, '#42211a', 'a0');
  }
  if (f.age > 0.5 || up) for (const y of [0.152, 0.161, 0.17]) line('#4e2e2468', 0.9, X(-0.036), Y(y - 0.002), w / 2 + (r() - 0.5) * 8, Y(y + 0.004), X(0.036), Y(y - 0.001));
  if (f.age > 0.1 || up) for (const s of [-1, 1]) line('#4a2a2080', 0.9, X(s * 0.0045), Y(0.128), X(s * 0.0055), Y(0.141));
  soft(w / 2, Y(0.066), 4, 5, '#5c342a', '58'); soft(w / 2, Y(0.0345), 14, 5, '#46241b', '90'); soft(w / 2, Y(0.016), 13, 8, '#d3ad95', '30'); // the groove, the shadow under the lip, the chin
  // lips: the upper one in shadow, the lower one thin and dry
  const m = Y(0.0505), a = 12.5 * S * (1 - open * 0.12), o = open * 10 * S;
  g.fillStyle = f.lips; g.beginPath(); g.moveTo(w / 2 - a, m + S); g.quadraticCurveTo(w / 2 - 5 * S, m - 5 * S, w / 2, m - 3.4 * S); g.quadraticCurveTo(w / 2 + 5 * S, m - 5 * S, w / 2 + a, m + S); g.quadraticCurveTo(w / 2, m + 7.6 * S + o * 1.9, w / 2 - a, m + S); g.fill(); soft(w / 2, m + 3.6 * S + o * 1.5, 8, 2, '#d09a8c', '60');
  if (open) { g.fillStyle = '#120605'; g.beginPath(); g.ellipse(w / 2, m + o * 0.72, a * 0.78, o * 0.86, 0, 0, 7); g.fill(); g.fillStyle = '#8f8676'; g.fillRect(w / 2 - a * 0.42, m - o * 0.02, a * 0.84, 1.7 * S); } // teeth, only just
  else line('#250f0c', 1.5, w / 2 - a, m + 1.6 * S, w / 2, m - 0.4 * S, w / 2 + a, m + 1.6 * S);
  for (const s of [-1, 1]) soft(w / 2 + s * (a + 1.5 * S), m + 2 * S, 3, 3, '#371a13', 'a8');
  const k = g.createLinearGradient(0, 0, w, 0); k.addColorStop(0, '#1c0f0bc0'); k.addColorStop(0.26, '#1c0f0b10'); k.addColorStop(0.74, '#1c0f0b10'); k.addColorStop(1, '#1c0f0bc0'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  const u = g.createLinearGradient(0, h * 0.84, 0, h); u.addColorStop(0, '#1c0f0b00'); u.addColorStop(1, '#1c0f0ba0'); g.fillStyle = u; g.fillRect(0, h * 0.84, w, h * 0.16);
}

// ---------- cloth ----------
let skins = null;
function* paintCloth() {
  if (skins) return skins;
  const A = new Atlas(128, 128, 41), add = (n, d) => A.add(n, d), fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
  const grain = (g, w, h, r, n, a, b, x = 1, y = 1) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? a : b; g.fillRect(r() * w, r() * h, x, y); } };
  add('wool', (g, w, h, r) => { fill(g, w, h, '#d6d1c8'); blotches(g, w, h, r, 14, '#8f8a80', 0.3, 26); for (let x = 0; x < w; x += 8) for (let y = 0; y < h; y += 4) { g.fillStyle = '#0000000e'; g.fillRect(x + ((y / 4) % 2 ? 4 : 0), y, 4, 2); } grain(g, w, h, r, 1800, '#00000018', '#ffffff1c', 2, 1); });
  add('canvas', (g, w, h, r) => { fill(g, w, h, '#d2d2cb'); blotches(g, w, h, r, 18, '#6f6f68', 0.36, 24); streaks(g, w, h, r, 12, '#54544c', 0.3); for (let y = 0; y < h; y += 2) { g.fillStyle = '#00000012'; g.fillRect(0, y, w, 1); } grain(g, w, h, r, 900, '#00000020', '#ffffff14', 1, 3); });
  add('nylon', (g, w, h, r) => { fill(g, w, h, '#ccd0d8'); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; g.strokeStyle = r() < 0.6 ? '#0000002c' : '#ffffff2c'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 16 - 8, y + 10 + r() * 26); g.stroke(); } blotches(g, w, h, r, 8, '#70747c', 0.25, 20); });
  add('suede', (g, w, h, r) => { fill(g, w, h, '#d4c9b5'); blotches(g, w, h, r, 26, '#75623f', 0.32, 20); blotches(g, w, h, r, 10, '#fff4de', 0.22, 16); streaks(g, w, h, r, 8, '#5a4a30', 0.25); grain(g, w, h, r, 900, '#00000022', '#ffffff14'); });
  add('fleece', (g, w, h, r) => { fill(g, w, h, '#cfc5b0'); for (let i = 0; i < 620; i++) { g.fillStyle = r() < 0.5 ? '#80765f60' : '#fff6e260'; g.beginPath(); g.arc(r() * w, r() * h, 2 + r() * 2.4, 0, 7); g.fill(); } });
  add('knit', (g, w, h, r) => { fill(g, w, h, '#d0d0d0'); for (let x = 0; x < w; x += 8) { g.fillStyle = '#00000044'; g.fillRect(x, 0, 2, h); for (let y = 0; y < h; y += 5) { g.strokeStyle = '#0000002c'; g.beginPath(); g.moveTo(x + 2, y); g.lineTo(x + 5, y + 3); g.lineTo(x + 8, y); g.stroke(); } } blotches(g, w, h, r, 6, '#707070', 0.25, 22); });
  add('denim', (g, w, h, r) => { fill(g, w, h, '#bcc0c8'); streaks(g, w, h, r, 26, '#4a5060', 0.36); blotches(g, w, h, r, 8, '#eef0f4', 0.22, 24); for (let i = 0; i < 120; i++) { g.fillStyle = '#0000000e'; g.fillRect(0, r() * h, w, 1); } });
  add('leather', (g, w, h, r) => { fill(g, w, h, '#a8a4a0'); blotches(g, w, h, r, 20, '#3c3a38', 0.45, 20); for (let i = 0; i < 40; i++) { const x = r() * w, y = r() * h; g.strokeStyle = '#00000038'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 12 - 6, y + r() * 6 - 3); g.stroke(); } blotches(g, w, h, r, 5, '#ffffff', 0.25, 12); });
  add('hair', (g, w, h, r) => { fill(g, w, h, '#d8d4d0'); for (let i = 0; i < 260; i++) { g.strokeStyle = r() < 0.62 ? '#00000058' : '#ffffff26'; g.lineWidth = 1 + r(); const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + r() * 10 - 5, h / 2, x + r() * 12 - 6, h); g.stroke(); } });
  add('skin', (g, w, h, r) => { fill(g, w, h, '#b48a74'); blotches(g, w, h, r, 10, '#8c5444', 0.22, 24); grain(g, w, h, r, 700, '#3a1c1418', '#ffe8d414'); for (let i = 0; i < 9; i++) { g.fillStyle = '#5a2e2630'; g.fillRect(0, r() * h, w, 1); } });
  add('dark', (g, w, h) => fill(g, w, h, '#2c1310')); add('white', (g, w, h) => fill(g, w, h, '#ffffff'));
  for (const id in FACE) add('face-' + id, (g, w, h, r) => paintFace(g, w, h, r, FACE[id]));
  const [map, glow] = yield* A.textures(); glow.dispose();
  return (skins = { map, C: A.cells });
}
// the same picture with other faces: moods of the pictures on the radio (faces.js)
export function moodMap(mood) {
  const { map, C } = cloth(), c = document.createElement('canvas'), S = (c.width = c.height = map.image.width), g = c.getContext('2d'); g.drawImage(map.image, 0, 0);
  for (const id in FACE) { const q = C['face-' + id], x = Math.floor(q.u0 * S), y = Math.floor((1 - q.v1) * S), w = Math.round((q.u1 - q.u0) * S) + 1; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, w); g.clip(); paintFace(g, w, w, mulberry32(7), FACE[id], mood); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t;
}
export const CREW = Object.keys(FACE);
const cloth = () => run(paintCloth()); // painted already by whoever has asked for the map first
export const cells = () => cloth().C; // for the walkie-talkie (faces.js)
export function* figureMap() { return (yield* paintCloth()).map; }

// ---------- the head ----------
// height above the chin: [half width, front, back]
const PROFILE = [[-0.03, 0.03, 0.02, 0.03], [-0.012, 0.034, 0.046, 0.044], [0, 0.036, 0.071, 0.052], [0.012, 0.042, 0.078, 0.058], [0.03, 0.053, 0.0795, 0.066], [0.05, 0.0605, 0.082, 0.076], [0.075, 0.0665, 0.084, 0.086], [0.1, 0.0705, 0.0855, 0.095], [0.12, 0.0728, 0.0865, 0.1], [0.14, 0.0742, 0.0905, 0.104], [0.165, 0.0745, 0.0885, 0.105], [0.19, 0.0705, 0.0785, 0.099], [0.21, 0.06, 0.063, 0.084], [0.224, 0.045, 0.046, 0.063], [0.232, 0.026, 0.026, 0.036], [TOP, 0.0005, 0.0005, 0.0005]];
const SKIN = '#e9dfda'; // the skin is painted in its colour already
const HEIGHTS = [-0.03, -0.012, 0, 0.008, 0.016, 0.025, 0.033, 0.039, 0.044, 0.048, 0.051, 0.055, 0.06, 0.066, 0.0715, 0.075, 0.08, 0.087, 0.095, 0.102, 0.108, 0.113, 0.118, 0.123, 0.128, 0.134, 0.14, 0.148, 0.16, 0.175, 0.192, 0.208, 0.221, 0.231, TOP];
const bump = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2) / 2);
// a point of the head of f at the angle a (radians, 0 = the front) and height y; more = that much above the skin (hair, a cap)
function headPoint(f, a, y, more = 0, open = 0) {
  let i = 0; while (i < PROFILE.length - 2 && PROFILE[i + 1][0] < y) i++;
  const p = PROFILE[i], q = PROFILE[i + 1], k = clamp((y - p[0]) / (q[0] - p[0]), 0, 1), s = Math.sin(a), c = Math.cos(a);
  let rx = mix(p[1], q[1], k) + f.jaw * bump(0, y, 0, 0.025, 1, 0.022), x = s * (rx + more), z = -c * (mix(p[c > 0 ? 2 : 3], q[c > 0 ? 2 : 3], k) + more), out = 0;
  if (c > 0 && !more) {
    const m = Math.abs(x), man = f.stubble ? 1 : 0.4;
    const nose = between(0.0695, 0.0745, y) * (1 - between(0.078, 0.134, y)) * (0.0235 + f.long), w = mix(0.0098, 0.0062, between(0.078, 0.11, y));
    out += Math.max(nose, 0.0055 * between(0.1, 0.12, y) * (1 - between(0.13, 0.142, y))) * Math.exp(-((x / w) ** 2) / 2) + 0.0062 * bump(m, y, 0.0125, 0.0755, 0.0042, 0.005); // the ridge of the nose, its wings
    out -= 0.0105 * bump(m, y, 0.0315 + f.wide, 0.12, 0.0135, 0.0098) + 0.004 * bump(m, y, 0.0165, 0.1215, 0.0055, 0.0085); out += 0.0052 * bump(m, y, 0.0315 + f.wide, 0.1185, 0.0085, 0.0062); // sockets, and the balls in them
    out += (0.0025 + 0.0028 * man) * bump(m, y, 0.029, 0.1375, 0.02, 0.0062) + 0.0038 * bump(m, y, 0.047, 0.0985, 0.013, 0.0105) - 0.0055 * f.thin * bump(m, y, 0.046, 0.064, 0.0125, 0.017); // brow, cheekbones, hollows
    out += 0.0052 * bump(x, y, 0, 0.056, 0.0165, 0.0046) + 0.0056 * bump(x, y, 0, 0.0455, 0.0145, 0.0044) - 0.0028 * bump(x, y, 0, 0.0508, 0.017, 0.0017) - 0.0044 * bump(x, y, 0, 0.034, 0.016, 0.0052) + 0.0058 * bump(x, y, 0, 0.013, 0.0165, 0.0105); // lips, the hollow under them, the chin
    out -= 0.0024 * f.age * bump(m, y, 0.03 + (0.066 - y) * 0.2, 0.06, 0.0035, 0.016) - 0.003 * f.age * bump(m, y, 0.041, 0.034, 0.011, 0.014); // lines from the nose down, cheeks that hang
    if (open) { const lower = 1 - between(0.03, 0.052, y); y -= open * 0.021 * lower * bump(m, 0, 0, 0, 0.055, 1); out -= open * 0.017 * bump(x, y, 0, 0.0405, 0.0125, 0.0085); } // a jaw that drops
  }
  return V(x, CHIN + y, z - out * Math.min(1, c * 2.5) + 0.002);
}
const ANGLES = Array.from({ length: 29 }, (_, i) => { const k = i / 14 - 1; return Math.sign(k) * Math.abs(k) ** 1.3 * 100 * DEG; });
export function headParts(id, C, open = 0) {
  const f = FACE[id], row = (list) => HEIGHTS.map((y) => list.map((a) => headPoint(f, a, y, 0, open))), at = (uv) => ({ uv });
  const front = net(row(ANGLES), C['face-' + id], '#ffffff', { ...at((u, _, i) => [0.5 + ANGLES[Math.round(u * 28)] / (200 * DEG), clamp(HEIGHTS[i] / TOP, 0, 1)]), shade: (i) => (HEIGHTS[i] < 0 ? 0.45 : 1) });
  const back = net(row(Array.from({ length: 9 }, (_, i) => (100 + 20 * i) * DEG)), C.skin, SKIN, { ...at((u, v) => [u, v]), shade: () => 0.75 });
  const ears = [-1, 1].map((s) => { const g = new THREE.SphereGeometry(1, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]; p.setXYZ(i, s * (0.0735 + x * 0.006 + (z > 0 ? 0.007 : 0)), CHIN + 0.1 + y * 0.03 - z * 0.004, 0.014 + z * (0.016 + y * 0.004)); } g.computeVertexNormals(); return paint(g, C.skin, SKIN, 0.85); });
  return [front, back, ...ears];
}
// a plain geometry in one cell and colour
export function paint(g, c, tint, k = 1) { const uv = g.attributes.uv, q = new THREE.Color(tint), n = uv.count, col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { uv.setXY(i, c.u0 + uv.getX(i) * (c.u1 - c.u0), c.v0 + uv.getY(i) * (c.v1 - c.v0)); col.set([q.r * k, q.g * k, q.b * k], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; }
// Something that lies on the head from the top down to low(angle): hair, a cap, a hood. more = how thick (a number or a function of angle and 0–1 downwards), locks = how much it parts into strands, back = moved backwards
export function cover(id, C, cell, tint, { low, more = 0.012, locks = 0, back = 0, turns = 3, shade = () => 1, cols = 40, rows = 10, tuck = 0.3 }) {
  const P = [], A = Array.from({ length: cols + 1 }, (_, i) => (i / cols) * 2 * Math.PI - Math.PI);
  for (let i = 0; i <= rows; i++) { const k = i / rows; P.push(A.map((a) => { const y = mix(TOP + 0.001, low(Math.abs(a), a), k ** 0.8), m = (typeof more === 'function' ? more(a, k) : more) * (1 + locks * (Math.sin(a * 13 + k * 3) * 0.6 + Math.sin(a * 29 - k * 5) * 0.4)) * (i === rows ? tuck : 1), p = headPoint(FACE[id], a, Math.max(y, 0.07), Math.max(0.0005, m)); p.y += y - Math.max(y, 0.07) + (typeof more === 'function' ? more(a, 0) : more) * (1 - k) * 0.9; p.z += back * k; return p; })); }
  return net(P, C[cell], tint, { closed: true, flip: true, uv: (u, v) => [Math.abs(((u * turns * 2) % 2) - 1), 1 - v], shade: (i, k) => shade(i / rows, A[k]) * (1 + (locks ? 0.22 * Math.sin(A[k] * 13 + (i / rows) * 3) : 0)) });
}

// ---------- bodies ----------
const made = {};
// Creases: rounded swellings with sharp valleys between them. at = [[height, spread, depth, how close together, how far they wind round]], drape = [from this height down, depth, how many]: a skirt falling in folds; cx = the middle of the tube
const crease = (a) => 2 * Math.abs(Math.sin(a / 2)) ** 0.75 - 1;
function fold(g, n, { cx = 0, at = [], drape }) {
  const p = g.attributes.position, N = g.attributes.normal, c = g.attributes.color, cols = n + 1, rows = p.count / cols;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x - cx); let d = 0, s = 0;
    for (const [y0, spread, deep, close, wind] of at) { const k = Math.exp(-(((y - y0) / spread) ** 2) / 2), v = crease(y * close + a * wind + 1.3 * Math.sin(a * 2 + y * 7)); d += k * deep * v; s += k * v * clamp(deep * 34, 0, 0.42); }
    if (drape) { const k = clamp((drape[0] - y) / 0.5, 0, 1), v = crease(a * drape[2] + 0.9 * Math.sin(y * 5 + a)); d += k * drape[1] * v; s += k * v * 0.24; }
    p.setXYZ(i, x + N.getX(i) * d, y + N.getY(i) * d * 0.3, z + N.getZ(i) * d); c.setXYZ(i, c.getX(i) * (1 + s), c.getY(i) * (1 + s), c.getZ(i) * (1 + s));
  }
  g.computeVertexNormals();
  for (let r = 0, a = V(), b = V(); r < rows; r++) { const i = r * cols, j = i + n; a.fromBufferAttribute(N, i).add(b.fromBufferAttribute(N, j)).normalize(); N.setXYZ(i, a.x, a.y, a.z); N.setXYZ(j, a.x, a.y, a.z); }
  return g;
}
// more rings between the given ones, along a smooth curve
function finer(rings, shade, m) {
  const R = rings.map(([p, a, b = a], i) => [p.x, p.y, p.z, a, b, shade?.[i] ?? 1]), out = [];
  for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < m; k++) { const t = k / m, [a, b, c, d] = [R[Math.max(0, i - 1)], R[i], R[i + 1], R[Math.min(R.length - 1, i + 2)]]; out.push(b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j]))))); }
  out.push(R[R.length - 1]);
  return [out.map((q) => [V(q[0], q[1], q[2]), Math.max(0.001, q[3]), Math.max(0.001, q[4])]), out.map((q) => q[5])];
}

export function body(id) {
  if (made[id]) return made[id];
  const { C } = cloth(), parts = [], P = PEOPLE[id], f = FACE[id], col = (n) => '#' + new THREE.Color(n).getHexString();
  // hang a piece on a bone, or let fn(x, y, z) → [[bone, weight], …] share it between several
  const add = (g, bone) => {
    const p = g.attributes.position, n = p.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4); if (!g.index) g.setIndex([...Array(n).keys()]);
    for (let i = 0; i < n; i++) (typeof bone === 'string' ? [[bone, 1]] : bone(p.getX(i), p.getY(i), p.getZ(i))).forEach(([b, w], k) => { I[i * 4 + k] = B[b]; W[i * 4 + k] = w; });
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', 'skinIndex', 'skinWeight'].includes(k)) g.deleteAttribute(k);
    parts.push(g);
  };
  const T = (rings, cell, tint, bone, { more = 1, folds, shade, n = 10, ...o } = {}) => { if (more > 1) [rings, shade] = finer(rings, shade, more); const g = tube(rings, C[cell], tint, { n, lump: 0.02, shade, ...o }); add(folds ? fold(g, n, folds) : g, bone); };
  const both = (fn) => [-1, 1].forEach((s) => fn(s, s < 0 ? 'L' : 'R'));
  // cloth that goes over a joint is shared by the two bones around it
  const blend = (a, b, y0, y1) => (x, y) => { const k = between(y0, y1, y); return k <= 0 ? [[b, 1]] : k >= 1 ? [[a, 1]] : [[a, k], [b, 1 - k]]; };
  const coat = (x, y) => { const up = between(0.88, 1.04, y), k = clamp((0.94 - y) / 0.3, 0, 1) * 0.92, s = between(-0.09, 0.09, x); return up > 0 ? [['torso', up], ['hips', 1 - up]] : [['hips', 1 - k], ['legR', k * s], ['legL', k * (1 - s)]]; }; // the skirts of a coat go along with the thighs
  // top = where they begin: what a coat always covers is not there, or a knee comes through it in walking
  const legs = (cell, tint, fat, top) => both((s, q) => { const x = s * 0.095; T([[V(x, top, 0.002), 0.088 * fat, 0.094 * fat], ...(top > 0.7 ? [[V(x, 0.64, 0), 0.078 * fat, 0.082 * fat]] : []), [V(x, 0.5, -0.007), 0.068 * fat, 0.071 * fat], [V(x, 0.36, 0.012), 0.067 * fat, 0.073 * fat], [V(x, 0.2, 0.012), 0.06 * fat, 0.066 * fat], [V(x, 0.07, 0.006), 0.062 * fat, 0.07 * fat]], cell, tint, blend('leg' + q, 'shin' + q, 0.46, 0.55), { n: 11, more: 4, folds: { cx: x, at: [[0.5, 0.06, 0.007, 95, 1], [0.13, 0.06, 0.008, 120, 1], [0.8, 0.1, 0.004, 60, 2]] } }); });
  const boots = (cell, tint, high = 0.14) => both((s, q) => {
    const x = s * 0.1, b = 'shin' + q; T([[V(x, high, 0.008), 0.056, 0.062], [V(x, high * 0.6 + 0.03, 0.008), 0.05, 0.056], [V(x, 0.075, 0.004), 0.047, 0.058]], cell, tint, b, { n: 9, caps: [0, 0], more: 2, folds: { cx: x, at: [[0.1, 0.04, 0.004, 150, 1]] }, shade: [0.7, 1, 0.9] });
    T([[V(x, 0.05, 0.066), 0.036, 0.034], [V(x, 0.056, 0.03), 0.043, 0.047], [V(x, 0.056, -0.03), 0.043, 0.05], [V(x + s * 0.004, 0.044, -0.09), 0.047, 0.036], [V(x + s * 0.006, 0.037, -0.145), 0.042, 0.027], [V(x + s * 0.004, 0.034, -0.172), 0.026, 0.018]], cell, tint, b, { n: 9, more: 2, shade: [0.9, 1, 1, 1, 0.95, 0.8] });
    T([[V(x, 0.011, 0.075), 0.034, 0.011], [V(x, 0.011, 0.03), 0.041, 0.012], [V(x, 0.011, -0.03), 0.038, 0.012], [V(x + s * 0.006, 0.011, -0.1), 0.05, 0.012], [V(x + s * 0.005, 0.012, -0.165), 0.034, 0.012]], 'leather', '#1c1a18', b, { n: 8, more: 2 }); // the sole
  });
  // from the neck over the shoulder to the cuff in one piece; elbow = where it creases most
  const shoulder = (q) => (x, y) => { const m = Math.abs(x), k = between(0.12, 0.185, m), e = between(1.075, 1.165, y); return k < 1 && y > 1.25 ? [['torso', 1 - k], ['arm' + q, k]] : e <= 0 ? [['fore' + q, 1]] : [['arm' + q, e], ['fore' + q, 1 - e]]; };
  const sleeves = (cell, tint, fat, { shade = [0.7, 0.9, 1, 1, 0.92, 1, 0.8], deep = 1, end = 0.875, folds = true } = {}) => both((s, q) => T([[V(s * 0.09, 1.418, 0.006), 0.022 * fat, 0.044 * fat], [V(s * 0.14, 1.402, 0.004), 0.036 * fat, 0.054 * fat], [V(s * 0.18, 1.355, 0.002), 0.05 * fat, 0.061 * fat], [V(s * 0.203, 1.24, 0.004), 0.052 * fat, 0.06 * fat], [V(s * 0.215, 1.12, 0.012), 0.052 * fat, 0.055 * fat], [V(s * 0.221, 1, 0.006), 0.05 * fat, 0.053 * fat], [V(s * 0.225, end, 0), 0.043 * fat, 0.047 * fat]], cell, tint, shoulder(q), { n: 11, more: 4, shade, folds: folds && { cx: s * 0.21, at: [[1.12, 0.055, 0.008 * deep, 105, s], [0.93, 0.05, 0.006 * deep, 130, s], [1.33, 0.06, 0.005 * deep, 70, s * 2]] } }));
  // fingers: a hanging hand half closed (both sides), and on the right a fist round the torch
  const hands = (cell, tint, fat = 1) => {
    const H = (rings, bone, n = 6, o = {}) => T(rings, cell, tint, bone, { n, more: 2, lump: 0, ...o });
    both((s, q) => {
      const b = s < 0 ? 'foreL' : 'palm', x = (d) => s * (0.225 - d);
      H([[V(x(0), 0.905, 0), 0.023 * fat, 0.029 * fat], [V(x(0), 0.87, 0), 0.02 * fat, 0.029 * fat], [V(x(0.001), 0.835, -0.001), 0.019 * fat, 0.041 * fat], [V(x(0.004), 0.795, 0), 0.0155 * fat, 0.041 * fat]], b, 9, { shade: [0.6, 0.9, 1, 0.95] });
      [[-0.031, 0], [-0.0105, 0.007], [0.0105, 0.003], [0.03, -0.012]].forEach(([z, l], i) => H([[V(x(0.004), 0.802, z), 0.0098 * fat], [V(x(0.008), 0.768 - l * 0.5, z * 1.02), 0.0092 * fat], [V(x(0.02 + i * 0.002), 0.742 - l, z), 0.0085 * fat], [V(x(0.037 + i * 0.002), 0.733 - l * 0.8, z * 0.95), 0.0072 * fat]], b, 5, { shade: [0.8, 1, 0.95, 0.85] }));
      H([[V(x(0.006), 0.862, -0.026), 0.0135 * fat], [V(x(0.014), 0.832, -0.047), 0.0115 * fat], [V(x(0.021), 0.802, -0.055), 0.0092 * fat]], b, 5);
    });
    H([[V(0.225, 0.905, 0), 0.023 * fat, 0.029 * fat], [V(0.228, 0.865, 0), 0.02 * fat, 0.031 * fat], [V(0.24, 0.825, 0), 0.017 * fat, 0.04 * fat], [V(0.243, 0.792, 0), 0.013 * fat, 0.041 * fat]], 'fist', 9, { shade: [0.6, 0.9, 1, 1] });
    [-0.031, -0.0105, 0.0105, 0.031].forEach((z) => H([[V(0.243, 0.797, z), 0.0098 * fat], [V(0.234, 0.768, z), 0.0098 * fat], [V(0.207, 0.763, z), 0.0095 * fat], [V(0.187, 0.783, z), 0.009 * fat], [V(0.193, 0.807, z), 0.0075 * fat]], 'fist', 5, { shade: [1, 1, 0.9, 0.85, 0.7] }));
    H([[V(0.226, 0.86, -0.024), 0.0135 * fat], [V(0.208, 0.837, -0.036), 0.0115 * fat], [V(0.19, 0.82, -0.028), 0.0095 * fat]], 'fist', 5);
  };
  const neck = (x, y) => { const k = between(1.45, 1.53, y); return [['head', k], ['torso', 1 - k]]; };
  const on = (cell, tint, o) => add(cover(id, C, cell, tint, o), 'head');
  const J = col(P.jacket), hair = P.hair[0], front = (a) => 1 - between(50 * DEG, 78 * DEG, a);
  T([[V(0, 1.39, 0.02), 0.066, 0.062], [V(0, 1.46, 0.016), 0.054, 0.056], [V(0, 1.52, 0.012), 0.05, 0.053], [V(0, 1.56, 0.014), 0.052, 0.054]], 'skin', SKIN, neck, { n: 10, caps: [0, 0], more: 2, shade: [0.55, 0.7, 0.62, 0.45] });
  const face = parts.reduce((n, g) => n + g.attributes.position.count, 0); headParts(id, C).forEach((g) => add(g, 'head'));
  add(paint(new THREE.SphereGeometry(1, 10, 6).scale(0.0155, 0.0085, 0.006).translate(0, 1.5552, -0.0868), C.dark, '#ffffff', 0.5), 'mouth');
  const lock = (tint, bone, ...rings) => T(rings, 'hair', tint, bone, { n: 5, more: 2 });

  const OUTFIT = {
    ewa() { // a long light coat, a red scarf with one end down the back
      legs('denim', '#2a2628', 0.8, 0.6); boots('leather', '#2a1c18', 0.36); hands('leather', '#3c2620');
      T([[V(0, 0.34, 0.006), 0.222, 0.192], [V(0, 0.55, 0.005), 0.207, 0.174], [V(0, 0.78, 0.002), 0.19, 0.152], [V(0, 0.93, 0), 0.172, 0.132], [V(0, 1.065, 0), 0.142, 0.108], [V(0, 1.24, -0.004), 0.162, 0.122], [V(0, 1.35, 0), 0.166, 0.112], [V(0, 1.42, 0.004), 0.135, 0.092], [V(0, 1.475, 0.01), 0.07, 0.068]], 'wool', J, coat, { n: 26, caps: [0, 1], more: 4, shade: [0.75, 0.9, 1, 0.95, 0.72, 1, 1, 0.9, 0.5], folds: { drape: [0.95, 0.012, 9], at: [[1.0, 0.06, 0.006, 90, 3], [1.14, 0.05, 0.005, 95, 2]] } });
      T([[V(0, 1.045, 0), 0.149, 0.114], [V(0, 1.085, 0), 0.149, 0.114]], 'wool', J, 'torso', { n: 18, caps: [0, 0], shade: [0.6, 0.62] }); add(box(0.05, 0.05, 0.016, C.leather, { x: 0.035, y: 1.065, z: -0.114 }, '#5a4a36'), 'torso'); // the belt, its buckle
      T([[V(0.02, 0.36, -0.198), 0.006], [V(0.02, 0.78, -0.154), 0.006], [V(0.02, 1.04, -0.112), 0.006], [V(0.02, 1.24, -0.125), 0.006], [V(0.01, 1.4, -0.1), 0.006]], 'wool', '#786d58', coat, { n: 4, more: 3 }); for (const y of [0.92, 1.14, 1.24]) add(ball(0.013, C.leather, { x: 0.055, y, z: y < 1 ? -0.133 : -0.121 }, '#4a3a2a'), 'torso');
      both((s) => T([[V(s * 0.03, 1.2, -0.126), 0.014, 0.008], [V(s * 0.065, 1.33, -0.118), 0.042, 0.009], [V(s * 0.07, 1.43, -0.07), 0.034, 0.01]], 'wool', J, 'torso', { n: 7, more: 3, shade: [0.85, 1, 0.8] })); // lapels
      sleeves('wool', J, 0.94); both((s, q) => T([[V(s * 0.225, 0.93, 0), 0.049, 0.053], [V(s * 0.225, 0.882, 0), 0.049, 0.053]], 'wool', J, 'fore' + q, { n: 11, caps: [0, 0], shade: [0.7, 0.85] }));
      T([[V(0, 1.4, 0.004), 0.102, 0.098], [V(0, 1.435, -0.006), 0.118, 0.116], [V(0, 1.465, -0.002), 0.106, 0.106], [V(0, 1.49, -0.01), 0.112, 0.114], [V(0, 1.528, -0.004), 0.093, 0.1]], 'knit', P.scarf, (x, y) => [['torso', y > 1.48 ? 0.5 : 1], ['head', y > 1.48 ? 0.5 : 0]], { n: 20, caps: [0, 0], more: 3, shade: [0.5, 1, 0.6, 1, 0.6], folds: { at: [[1.46, 0.07, 0.008, 60, 2]] } });
      for (const [x, z, len, back] of [[0.055, -0.128, 0.36, 0], [-0.045, 0.118, 0.48, 1]]) T([[V(x, 1.44, z * 0.8), 0.04, 0.014], [V(x * 1.05, 1.36, z * 1.04), 0.046, 0.013], [V(x * 1.15, 1.44 - len * 0.6, z * (back ? 1.16 : 1.05)), 0.043, 0.011], [V(x * 1.2, 1.44 - len, z * (back ? 1.16 : 1.03)), 0.047, 0.009]], 'knit', P.scarf, 'torso', { n: 8, more: 3, shade: [0.6, 1, 1, 0.75], folds: { cx: x, at: [[1.2, 0.2, 0.004, 70, 1]] } });
      on('hair', hair, { low: (a) => mix(0.06, 0.192 - 0.026 * (a / 0.9) ** 2 + 0.003 * Math.sin(a * 31), front(a)), more: (a, k) => (Math.abs(a) < 0.09 ? 0.005 : 0.01) + 0.007 * k * (1 - front(Math.abs(a))), locks: 0.45, tuck: 0.15, shade: (k, a) => 0.7 + 0.3 * k - (Math.abs(a) < 0.09 ? 0.35 : 0) });
      T([[V(0, CHIN + 0.2, 0.098), 0.028, 0.026], [V(0.003, CHIN + 0.178, 0.128), 0.046, 0.038], [V(0, CHIN + 0.146, 0.13), 0.036, 0.03]], 'hair', hair, 'head', { n: 11, more: 3, folds: { at: [[CHIN + 0.18, 0.04, 0.005, 60, 5]] } }); // a bun, coming loose
      lock(hair, 'head', [V(-0.066, CHIN + 0.17, -0.056), 0.009, 0.007], [V(-0.076, CHIN + 0.12, -0.046), 0.007, 0.005], [V(-0.071, CHIN + 0.062, -0.052), 0.003]); lock(hair, 'head', [V(0.066, CHIN + 0.168, -0.054), 0.007, 0.006], [V(0.077, CHIN + 0.125, -0.04), 0.005, 0.004], [V(0.074, CHIN + 0.088, -0.044), 0.002]);
    },
    magda() { // an army jacket too big for her, the hood up, short hair under it
      legs('denim', '#3a4458', 0.92, 0.84); boots('leather', '#1c1a19', 0.09); hands('skin', SKIN, 0.92);
      T([[V(0, 0.7, 0.004), 0.205, 0.166], [V(0, 0.75, 0.004), 0.219, 0.178], [V(0, 0.98, 0.002), 0.205, 0.158], [V(0, 1.04, 0), 0.188, 0.142], [V(0, 1.13, 0), 0.208, 0.156], [V(0, 1.28, 0), 0.204, 0.148], [V(0, 1.38, 0.002), 0.186, 0.126], [V(0, 1.44, 0.006), 0.13, 0.098], [V(0, 1.49, 0.012), 0.075, 0.075]], 'canvas', J, coat, { n: 26, caps: [0, 1], more: 4, shade: [0.5, 0.85, 1, 0.66, 1, 1, 1, 0.85, 0.45], folds: { drape: [0.98, 0.009, 7], at: [[1.05, 0.05, 0.012, 85, 2], [1.24, 0.08, 0.007, 60, 3], [0.76, 0.04, 0.007, 90, 4]] } });
      for (const s of [-1, 1]) { add(box(0.11, 0.12, 0.022, C.canvas, { x: s * 0.092, y: 1.265, z: -0.141, ry: s * -0.2 }, J), 'torso'); add(box(0.114, 0.038, 0.028, C.canvas, { x: s * 0.092, y: 1.312, z: -0.14, ry: s * -0.2, rx: 0.08 }, '#454d32'), 'torso'); add(box(0.12, 0.15, 0.026, C.canvas, { x: s * 0.108, y: 0.87, z: -0.147, ry: s * -0.24 }, J), 'hips'); add(box(0.124, 0.04, 0.032, C.canvas, { x: s * 0.108, y: 0.94, z: -0.147, ry: s * -0.24 }, '#454d32'), 'hips'); }
      T([[V(0, 0.72, -0.18), 0.012, 0.005], [V(0, 0.98, -0.163), 0.012, 0.005], [V(0, 1.13, -0.16), 0.012, 0.005], [V(0, 1.28, -0.152), 0.012, 0.005], [V(0, 1.42, -0.108), 0.012, 0.005]], 'canvas', '#2e3422', coat, { n: 5, more: 3 }); add(box(0.07, 0.03, 0.006, C.white, { x: -0.095, y: 1.355, z: -0.132, ry: 0.2, rx: 0.2 }, '#8f8560'), 'torso');
      sleeves('canvas', J, 1.26, { deep: 1.5, end: 0.85, shade: [0.7, 0.9, 1, 1, 0.9, 1, 0.55] }); // sleeves down over the hands
      const E = (a) => mix(-0.062, 0.212, 1 - between(38 * DEG, 66 * DEG, a)); // the edge of the hood
      on('canvas', J, { low: E, more: (a, k) => 0.026 + 0.018 * k + 0.008 * Math.abs(Math.sin(a * 3 + k * 4)) * k, back: 0.018, rows: 12, cols: 48, tuck: 1, shade: (k, a) => (Math.abs(a) > 2.6 ? 0.85 : 1) * (1 - 0.35 * k ** 4) });
      { const g = new THREE.SphereGeometry(1, 12, 8).scale(0.088, 0.14, 0.03).translate(0, CHIN + 0.08, 0.0); add(paint(g, C.dark, '#ffffff', 0.12), 'head'); } // the dark inside of the hood
      { const R = []; for (let i = 0; i <= 22; i++) { const a = (i / 22 - 0.5) * 2 * 68 * DEG, y = E(Math.abs(a)), p = headPoint(f, a, Math.max(y, 0.07), 0.046); p.y += y - Math.max(y, 0.07); p.z -= 0.004; R.push([p, 0.012, 0.014]); } T(R, 'fleece', '#6a624e', 'head', { n: 6, shade: R.map((_, i) => 0.75 + 0.25 * Math.abs(Math.sin(i * 1.7))) }); }
      T([[V(0, 1.405, 0.02), 0.13, 0.112], [V(0, 1.45, 0.028), 0.126, 0.118], [V(0, 1.5, 0.03), 0.104, 0.1]], 'canvas', J, neck, { n: 18, caps: [0, 0], more: 3, shade: [0.6, 1, 0.8], folds: { at: [[1.45, 0.04, 0.009, 100, 2]] } }); // …and where it lies on the shoulders
      on('hair', hair, { low: (a) => mix(0.075, 0.172, front(a)), more: 0.007, locks: 0.5 });
      for (const [x, y, dx, l] of [[-0.05, 0.19, -0.012, 0.05], [-0.024, 0.199, -0.01, 0.054], [0.004, 0.2, 0.006, 0.045], [0.03, 0.195, 0.014, 0.05], [0.054, 0.182, 0.008, 0.046]]) lock(hair, 'head', [V(x, CHIN + y, -0.079 + Math.abs(x) * 0.35), 0.013, 0.007], [V(x + dx * 0.6, CHIN + y - l * 0.55, -0.093 + Math.abs(x) * 0.4), 0.01, 0.005], [V(x + dx, CHIN + y - l, -0.092 + Math.abs(x) * 0.45), 0.003]); // a fringe cut at home
    },
    tomek() { // tall and stooping, a navy down jacket, a cap
      legs('denim', '#5a6680', 0.95, 0.93); boots('leather', '#4a3a2c', 0.09); hands('knit', '#33353a', 1.12);
      const Q = [], S = []; for (let i = 0; i <= 32; i++) { const y = mix(0.79, 1.45, i / 32), k = (i % 8) / 8, puff = 0.028 * Math.sin(k * Math.PI) ** 0.6, w = mix(0.182, 0.166, i / 32) - (i > 20 ? ((i - 20) / 12) ** 1.5 * 0.085 : 0); Q.push([V(0, y, 0), w + puff, w * 0.74 + puff]); S.push(k ? 0.8 + 0.25 * Math.sin(k * Math.PI) : 0.34); }
      T(Q, 'nylon', J, coat, { n: 28, caps: [0, 1], shade: S, folds: { at: [[1.0, 0.5, 0.0045, 40, 6], [0.95, 0.4, 0.003, 30, 11]] } });
      T([[V(0, 1.42, 0), 0.118, 0.102], [V(0, 1.46, -0.004), 0.108, 0.108], [V(0, 1.5, -0.008), 0.104, 0.112], [V(0, 1.54, -0.01), 0.094, 0.104]], 'nylon', J, 'torso', { n: 20, caps: [0, 0], more: 3, shade: [0.5, 1, 0.6, 1], folds: { at: [[1.49, 0.06, 0.005, 80, 5]] } }); T([[V(0, 0.8, -0.146), 0.006], [V(0, 1.1, -0.163), 0.006], [V(0, 1.4, -0.118), 0.006], [V(0, 1.52, -0.118), 0.006]], 'leather', '#39435e', 'torso', { n: 4, more: 3 });
      both((s, q) => { const R = [], sh = []; for (let i = 0; i <= 40; i++) { const t = i / 40, y = mix(1.41, 0.875, t), x = mix(0.09, 0.224, Math.min(1, t * 3) ** 0.75), k = (i % 7) / 7, w = 0.048 + 0.008 * Math.min(1, t * 5) - 0.008 * t; R.push([V(s * x, y, 0.004 + 0.008 * Math.sin(t * 3)), (w + 0.015 * Math.min(1, t * 6) * Math.sin(k * Math.PI) ** 0.6) * (t < 0.2 ? 0.5 + t * 2.5 : 1)]); sh.push(k ? 0.8 + 0.25 * Math.sin(k * Math.PI) : 0.36); } T(R, 'nylon', J, shoulder(q), { n: 13, shade: sh, folds: { cx: s * 0.21, at: [[1.1, 0.25, 0.004, 50, 4]] } }); T([[V(s * 0.226, 0.89, 0), 0.043], [V(s * 0.226, 0.86, 0), 0.04]], 'knit', '#23283a', 'fore' + q, { n: 10, caps: [0, 0], shade: [0.7, 0.9] }); });
      on('knit', P.cap, { low: () => 0.15, more: (a, k) => 0.02 - 0.006 * k + 0.004 * Math.sin(a * 2 + 1) * (1 - k), turns: 5, tuck: 1, shade: (k) => 0.8 + 0.2 * k }); on('hair', hair, { low: (a) => mix(0.045, 0.162, front(a)), more: 0.008, locks: 0.4 });
      { const R = []; for (let i = 0; i <= 4; i++) { const y = mix(0.139, 0.184, i / 4); R.push(Array.from({ length: 41 }, (_, k) => headPoint(f, (k / 40) * 2 * Math.PI - Math.PI, y, 0.018 + 0.006 * Math.sin((i / 4) * Math.PI)))); } add(net(R, C.knit, P.cap, { closed: true, uv: (u, v) => [Math.abs(((u * 12) % 2) - 1), v], shade: (i) => [0.45, 0.95, 1, 0.95, 0.5][i] }), 'head'); } // the turned-up edge
      T([[V(0, CHIN + 0.252, 0.004), 0.018], [V(0.002, CHIN + 0.276, 0.006), 0.031], [V(0, CHIN + 0.298, 0.004), 0.016]], 'fleece', '#c8c4bc', 'head', { n: 10, more: 2, lump: 0.16 });
    },
    zbyszek() { // an old sheepskin, grey hair, the bag of a cameraman on the shoulder
      legs('denim', '#4a3e34', 1, 0.76); boots('leather', '#241c17', 0.09); hands('leather', '#4c3626', 1.1);
      T([[V(0, 0.6, 0), 0.228, 0.192], [V(0, 0.8, 0), 0.214, 0.176], [V(0, 1.0, -0.008), 0.203, 0.172], [V(0, 1.18, -0.008), 0.198, 0.166], [V(0, 1.31, 0), 0.196, 0.144], [V(0, 1.39, 0.004), 0.176, 0.12], [V(0, 1.44, 0.006), 0.12, 0.096], [V(0, 1.475, 0.012), 0.075, 0.075]], 'suede', J, coat, { n: 26, caps: [0, 1], more: 4, shade: [0.75, 0.95, 1, 1, 1, 1, 0.85, 0.5], folds: { drape: [0.9, 0.008, 6], at: [[1.05, 0.07, 0.009, 70, 2], [1.24, 0.06, 0.005, 80, 3]] } });
      const wool = '#d6cab0'; T([[V(0, 0.572, 0), 0.226, 0.19], [V(0, 0.6, 0), 0.24, 0.204], [V(0, 0.632, 0), 0.226, 0.189]], 'fleece', wool, coat, { n: 26, caps: [0, 0], more: 2, shade: [0.55, 1, 0.8], lump: 0.05 }); T([[V(0.02, 0.62, -0.196), 0.024, 0.014], [V(0.02, 0.9, -0.177), 0.024, 0.014], [V(0.01, 1.2, -0.166), 0.024, 0.014], [V(0, 1.4, -0.116), 0.028, 0.016]], 'fleece', wool, coat, { n: 7, more: 4, lump: 0.12 });
      T([[V(0, 1.4, 0.006), 0.138, 0.118], [V(0, 1.44, 0.004), 0.15, 0.134], [V(0, 1.485, 0.01), 0.126, 0.122], [V(0, 1.52, 0.016), 0.098, 0.1]], 'fleece', wool, 'torso', { n: 20, caps: [0, 0], more: 3, shade: [0.6, 1, 1, 0.5], lump: 0.07 }); // the collar turned up
      sleeves('suede', J, 1.14, { deep: 1.2 }); both((s, q) => T([[V(s * 0.225, 0.915, 0), 0.054, 0.058], [V(s * 0.225, 0.885, 0), 0.063, 0.067], [V(s * 0.225, 0.857, 0), 0.054, 0.058]], 'fleece', wool, 'fore' + q, { n: 12, caps: [0, 0], more: 2, shade: [0.7, 1, 0.5], lump: 0.08 }));
      on('hair', '#cfcfcf', { low: (a) => mix(0.05, 0.2 + 0.01 * Math.cos(a * 6), front(a)), more: (a, k) => 0.004 + 0.012 * k * (1 - front(Math.abs(a))), locks: 0.45, shade: (k) => 0.8 + 0.2 * k }); for (const [x, dx] of [[-0.03, 0.05], [0, 0.045], [0.028, 0.035]]) lock('#d4d4d4', 'head', [V(x - 0.02, CHIN + 0.222, -0.03), 0.012, 0.005], [V(x + dx * 0.4, CHIN + 0.232, -0.036), 0.012, 0.005], [V(x + dx, CHIN + 0.216, -0.038), 0.005]); // combed over
      T([[V(-0.03, CHIN + 0.0565, -0.077), 0.005], [V(-0.015, CHIN + 0.0635, -0.0905), 0.0075, 0.006], [V(0, CHIN + 0.0655, -0.0945), 0.0065, 0.005], [V(0.015, CHIN + 0.0635, -0.0905), 0.0075, 0.006], [V(0.03, CHIN + 0.0565, -0.077), 0.005]], 'hair', '#b8b4ac', 'head', { n: 6, more: 3, lump: 0.12 }); // a moustache
      add(box(0.15, 0.24, 0.35, C.leather, { x: -0.315, y: 0.86, z: 0.03, rz: -0.05 }, '#4a4440'), 'hips'); add(box(0.162, 0.07, 0.36, C.leather, { x: -0.316, y: 0.965, z: 0.03, rz: -0.05 }, '#2c2826'), 'hips'); add(box(0.014, 0.1, 0.2, C.leather, { x: -0.396, y: 0.83, z: 0.03, rz: -0.05 }, '#5a524c'), 'hips'); add(box(0.016, 0.03, 0.08, C.white, { x: -0.402, y: 0.855, z: 0.03, rz: -0.05 }, '#a09888'), 'hips'); for (const z of [-0.07, 0.13]) add(box(0.018, 0.1, 0.022, C.leather, { x: -0.402, y: 0.92, z, rz: -0.05 }, '#1c1816'), 'hips');
      for (const z of [-1, 1]) T([[V(0.13, 1.425, z * 0.1), 0.02, 0.006], [V(0.06, 1.32, z * 0.152), 0.02, 0.006], [V(-0.06, 1.16, z * 0.18), 0.02, 0.006], [V(-0.18, 1.04, z * 0.15), 0.02, 0.006], [V(-0.27, 0.97, z * 0.11), 0.02, 0.006]], 'leather', '#221e1c', 'torso', { n: 6, more: 2 }); T([[V(0.13, 1.425, -0.1), 0.02, 0.008], [V(0.132, 1.468, 0), 0.02, 0.008], [V(0.13, 1.425, 0.1), 0.02, 0.008]], 'leather', '#221e1c', 'torso', { n: 6, more: 2 }); // the strap across the body
    },
  };
  OUTFIT[id]();
  { const x = 0.214, z = -0.004, t = (rings, c, tint) => T(rings.map(([y, a]) => [V(x, y, z), a]), c, tint, 'torch', { n: 10 }); t([[0.865, 0.017], [0.86, 0.02], [0.74, 0.02], [0.728, 0.021], [0.708, 0.031], [0.672, 0.033]], 'leather', '#3c3c40'); t([[0.671, 0.028], [0.669, 0.028]], 'white', '#ffe9b8'); }
  { // the right trouser leg torn open above the ankle (fence.js: the wire): the cloth hangs down in rags, blood under it. Hidden until it happens (figure.js: torn)
    const wrap = (r, y, h, mid, wide, cell, tint) => add(skin(new THREE.CylinderGeometry(r, r * 0.96, h, 5, 1, true, mid - wide / 2, wide).scale(1, 1, 1.08).translate(0.095, y, 0.01), cell, tint), 'torn'), M = 2.35, w = id === 'ewa' ? 0.066 : 0.071;
    wrap(w, 0.235, 0.17, M, 0.85, C.white, '#1c0302'); wrap(w + 0.001, 0.2, 0.1, M + 0.05, 0.4, C.white, '#6e0d09'); for (const [d, y, h, b] of [[-0.12, 0.13, 0.09, 0.1], [0.1, 0.105, 0.14, 0.13], [0.3, 0.14, 0.06, 0.08]]) wrap(w + 0.002, y, h, M + d, b, C.white, '#6e0d09');
    for (const [d, y, tilt, s] of [[-0.55, 0.29, 0.5, 0.05], [0.5, 0.27, -0.55, 0.06], [0.05, 0.155, 0.2, 0.05], [0.42, 0.165, -0.3, 0.045]]) { const g = skin(new THREE.PlaneGeometry(s, s * 1.7).rotateZ(tilt).rotateX(-0.35).rotateY(M + d).translate(0.095 + Math.sin(M + d) * (w + 0.012), y, 0.01 + Math.cos(M + d) * (w + 0.012)), C.denim, id === 'magda' ? '#3a4458' : id === 'tomek' ? '#5a6680' : '#2a2628'); add(g, 'torn'); }
  }
  made[id] = merge(parts); made[id].userData.face = face; // where the front of the head begins (setMouth)
  return made[id];
}
// the jaw drops: only for pictures (faces.js), afterwards back to 0
export function setMouth(id, open) { const g = body(id), p = g.attributes.position; HEIGHTS.forEach((y, i) => ANGLES.forEach((a, k) => { const q = headPoint(FACE[id], a, y, 0, open); p.setXYZ(g.userData.face + i * ANGLES.length + k, q.x, q.y, q.z); })); p.needsUpdate = true; }
// a torch alone, for a hand that is not ours (model.js)
export function torchOnly() { const { C } = cloth(), t = (rings, c, tint) => tube(rings.map(([y, a]) => [V(0, y, 0), a]), C[c], tint, { n: 10, lump: 0.02 }); return merge([t([[0.065, 0.017], [0.06, 0.02], [-0.06, 0.02], [-0.072, 0.021], [-0.092, 0.031], [-0.128, 0.033]], 'leather', '#3c3c40'), t([[-0.129, 0.028], [-0.131, 0.028]], 'white', '#ffe9b8')]); }
