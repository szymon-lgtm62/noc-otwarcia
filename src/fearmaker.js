import * as THREE from 'three';
import { box, skin, merge } from './props.js';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';
import { hand } from './officemaker.js';
import { SKIN, NAIL, sleeve } from './cellarmaker.js';
import { PL } from './content/pl.js';

// Shapes and pictures of docs/AKT-1.md ch. 8–9; what happens with them: fear.js. Metres, in the world.
const PI = Math.PI, Y = -3.5; // Y = the floor of the cellar
const canvas = (w, h) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); return [c, c.getContext('2d', { willReadFrequently: true })]; };
const picture = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---------- the photograph: the children of the ball, the same costumes as the dolls (content/dolls.js), on the stage side of the ballroom, as for any other souvenir. Nothing is burning ----------
// [who, x, height of the chin, size, where they look (−1 … 1; null = straight into the lens)]
const KIDS = [
  ['angel', 34, 88, 0.86, 0.8], ['gnome', 92, 92, 0.8, 0.5], ['astronaut', 150, 84, 0.9, 1], ['witch', 236, 82, 0.94, -0.6], ['cowboy', 300, 88, 0.88, -1], ['fairy', 362, 86, 0.92, -0.9], ['devil', 436, 92, 0.82, -0.7],
  ['ladybird', 62, 142, 1.02, 0.6], ['princess', 124, 138, 1.08, 0.9], ['fireman', 198, 139, 1.32, null], ['knight', 270, 142, 1.1, 0.9], ['pirate', 342, 138, 1.06, -0.8], ['cat', 410, 146, 1, -0.5],
];
const COAT = { angel: '#cfcac0', gnome: '#565a48', astronaut: '#a8acb0', witch: '#2c2a2e', cowboy: '#7c7468', fairy: '#a79fb0', devil: '#4c2a26', ladybird: '#2f2c2a', princess: '#c4b2ae', fireman: '#34302c', knight: '#8c9298', pirate: '#8a8680', cat: '#2a2826' };
function* photograph(w, h) {
  const [c, g] = canvas(w, h), r = mulberry32(1999), poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }, disc = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  // the ballroom as on any other evening: the curtain of the stage, a gilded rail, paper chains, balloons; the flash lights only the front
  g.fillStyle = '#4a443e'; g.fillRect(0, 0, w, h);
  for (let x = -4; x < w; x += 17) { const f = g.createLinearGradient(x, 0, x + 17, 0); f.addColorStop(0, '#2c2825'); f.addColorStop(0.45, '#6a625a'); f.addColorStop(1, '#2c2825'); g.fillStyle = f; g.fillRect(x, 0, 17, h); } // folds of heavy velvet
  g.fillStyle = 'rgba(20,17,15,0.45)'; g.fillRect(0, 0, w, 14);
  for (let k = 0; k < 24; k++) disc(((k + 0.5) * w) / 24, 13, w / 44, 9, k % 2 ? '#8a8074' : '#776e63'); // the valance
  for (const [x0, x1] of [[0, 0.34], [0.33, 0.67], [0.66, 1]]) for (let k = 0; k <= 18; k++) { const u = k / 18; disc(w * (x0 + (x1 - x0) * u), 18 + Math.sin(u * PI) * 20, 4, 3, k % 2 ? '#f0eadc' : '#a59b8c'); } // chains of paper
  for (const [x, y, a, f] of [[14, 40, 11, '#cfc7b8'], [27, 52, 10, '#8f867a'], [w - 16, 42, 11, '#b9b0a2'], [w - 30, 54, 10, '#dcd5c6'], [w * 0.4, 50, 9, '#a89f92']]) { disc(x, y, a, a * 1.2, f); disc(x - a * 0.35, y - a * 0.4, 2.4, 3.4, '#fbf8f0'); g.strokeStyle = '#ddd6c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y + a * 1.2); g.quadraticCurveTo(x + 5, y + 30, x - 2, y + 60); g.stroke(); }
  for (const [who, x, y, s, look] of KIDS) { yield; kid(who, x, y, s * 1.08, look); }

  function kid(who, x, y, s, look) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const coat = COAT[who], stare = look === null, side = stare ? 0 : look * 3.4; // which way the head is turned
    if (who === 'angel') for (const k of [-1, 1]) for (let i = 0; i < 4; i++) disc(k * (24 + i * 2), 8 + i * 8, 14 - i * 2, 6, i % 2 ? '#d8d4ca' : '#f0ece2');
    poly([[-9, 0], [9, 0], [20, 9], [25, 44], [30, 90], [-30, 90], [-25, 44], [-20, 9]], coat); // shoulders, dress or coat
    poly([[-9, 4], [-20, 9], [-25, 44], [-30, 90], [-19, 90], [-14, 30]], 'rgba(0,0,0,0.3)');
    if (who === 'fireman') { for (const q of [22, 56]) { poly([[-27, q], [27, q], [28, q + 7], [-28, q + 7]], '#f2efe6'); } g.fillStyle = '#d8d4c8'; for (let i = 0; i < 4; i++) g.fillRect(-1.5, 6 + i * 13, 3, 3); }
    if (who === 'cowboy') { g.strokeStyle = '#4e463c'; g.lineWidth = 1.5; for (let i = -18; i < 20; i += 6) { g.beginPath(); g.moveTo(i, 8); g.lineTo(i, 80); g.stroke(); } poly([[-13, 0], [13, 0], [0, 15]], '#38302c'); }
    if (who === 'pirate') for (let i = 0; i < 6; i++) { g.fillStyle = '#36322e'; g.fillRect(-26, 12 + i * 12, 52, 5); }
    if (who === 'ladybird') for (const [a, b] of [[-15, 24], [14, 30], [-10, 52], [16, 58]]) disc(a, b, 5, 5, '#b8b0a4');
    if (who === 'astronaut') { g.fillStyle = '#e4e2dc'; g.fillRect(-11, 20, 22, 16); g.fillStyle = '#555'; g.fillRect(-8, 24, 6, 4); }
    if (who === 'knight') for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#b8bcc0' : '#73787e'; g.fillRect(-22, 14 + i * 12, 44, 5); }
    // the head: lit hard by the flash; everybody laughs, but one
    const hair = { angel: '#b8a888', cowboy: '#a89a78', fairy: '#c0b090', princess: '#8a6a4a', witch: '#6a665e' }[who] || '#332c28';
    if (!['fireman', 'knight', 'astronaut', 'cat', 'ladybird'].includes(who)) disc(0, -15, 16.5, 18, hair);
    disc(0, -13, 13, 15.5, '#eadfcf'); disc(-7, -9, 5, 8, 'rgba(90,70,56,0.25)');
    if (stare) { // he has stopped laughing. Two dark round eyes, wide open
      for (const k of [-1, 1]) { disc(k * 5.4, -14.5, 4.6, 5, '#8a7868'); disc(k * 5.4, -14.5, 4.1, 4.5, '#ffffff'); disc(k * 5.4, -14.5, 2.3, 2.5, '#000'); g.strokeStyle = '#5a4a40'; g.lineWidth = 1; g.beginPath(); g.moveTo(k * 2, -20.5); g.lineTo(k * 8.6, -20); g.stroke(); }
      g.strokeStyle = '#4a3630'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-3.6, -4.4); g.lineTo(3.6, -4.4); g.stroke();
    } else {
      g.strokeStyle = '#1c1614'; g.lineWidth = 1.7; for (const k of [-1, 1]) { g.beginPath(); g.arc(side + k * 4.6, -14, 2.6, PI * 1.1, PI * 1.9); g.stroke(); } // eyes screwed up with laughter
      disc(side, -5.5, 4.8, 3.1, '#2c1a18'); g.fillStyle = '#f4efe6'; g.fillRect(side - 3.2, -7.8, 6.4, 1.8);
    }
    const hat = (pts, f) => poly(pts, f);
    if (who === 'fireman') { disc(0, -23, 17, 5, '#8c847a'); poly([[-13, -24], [-11, -36], [0, -42], [11, -36], [13, -24]], '#a39a8e'); disc(0, -29, 4.4, 5, '#ece6d6'); poly([[-2, -45], [2, -45], [2.6, -36], [-2.6, -36]], '#d8d0c0'); }
    if (who === 'knight') { poly([[-15, -16], [-14, -32], [0, -39], [14, -32], [15, -16], [10, -20], [-10, -20]], '#c6cacd'); poly([[-1.6, -40], [1.6, -40], [6, -52], [-1, -50]], '#50545a'); }
    if (who === 'witch') { disc(0, -23, 21, 4.4, '#141214'); hat([[-12, -24], [12, -24], [9, -54], [2, -44]], '#1c1a1e'); }
    if (who === 'cowboy') { disc(0, -23, 22, 4.6, '#4c3e30'); hat([[-12, -24], [12, -24], [10, -36], [0, -33], [-10, -36]], '#5c4c3a'); }
    if (who === 'fairy') hat([[-10, -24], [10, -24], [3, -56]], '#b6aac0');
    if (who === 'gnome') hat([[-14, -20], [14, -20], [-6, -50]], '#6e3a32');
    if (who === 'princess') hat([[-10, -24], [10, -24], [12, -35], [6, -29], [0, -38], [-6, -29], [-12, -35]], '#e8ddb8');
    if (who === 'angel') { g.strokeStyle = '#efe6c8'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -37, 12, 3.6, 0, 0, 7); g.stroke(); }
    if (who === 'devil') for (const k of [-1, 1]) hat([[k * 3, -26], [k * 11, -24], [k * 13, -37]], '#7a3a30');
    if (who === 'cat') { disc(0, -18, 15.5, 13, '#2a2826'); disc(0, -11, 11, 11.5, '#eadfcf'); for (const k of [-1, 1]) hat([[k * 3, -28], [k * 14, -24], [k * 12, -40]], '#2a2826'); g.strokeStyle = '#1c1614'; g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.arc(side + k * 4.4, -13, 2.4, PI * 1.1, PI * 1.9); g.stroke(); g.beginPath(); g.moveTo(side + k * 5, -8); g.lineTo(side + k * 12, -9); g.stroke(); } disc(side, -5, 4, 2.8, '#2c1a18'); }
    if (who === 'ladybird') { disc(0, -21, 14, 9, '#2f2c2a'); g.strokeStyle = '#4a4642'; g.lineWidth = 1.6; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 5, -28); g.lineTo(k * 11, -42); g.stroke(); disc(k * 11, -43, 2.6, 2.6, '#7c746a'); } }
    if (who === 'astronaut') { g.strokeStyle = '#d6d8da'; g.lineWidth = 4.5; g.beginPath(); g.ellipse(0, -14, 17, 19, 0, 0, 7); g.stroke(); }
    if (who === 'pirate') { hat([[-14, -20], [14, -20], [11, -31], [-11, -31]], '#3a2c2a'); disc(side + 4.6, -14, 4, 3.4, '#14100e'); }
    g.restore();
  }
  // printed: grey, coarse dots of a cheap newspaper press, a little dirty
  yield;
  const im = g.getImageData(0, 0, w, h), d = im.data, paper = [199, 189, 162], ink = [27, 23, 20];
  for (let y = 0, i = 0; y < h; y++) { if (y % 32 === 31) yield; for (let x = 0; x < w; x++, i += 4) {
    const v = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255, u = (x + y) * 1.05, t = (x - y) * 1.05, dot = Math.sin(u) * Math.sin(t) * 0.17, k = Math.min(1, Math.max(0, ((v - 0.5) * 1.35 + 0.5 + dot + (r() - 0.5) * 0.13)));
    for (let n = 0; n < 3; n++) d[i + n] = ink[n] + (paper[n] - ink[n]) * k;
  } }
  g.putImageData(im, 0, 0);
  return c;
}

// The front page, folded in half: what one holds in front of one's eyes
export const PAGE = { w: 0.45, h: 0.352 };
function* frontPage() {
  const W = 512, H = 400, [c, g] = canvas(W, H), r = mulberry32(31), ink = '#1d1915', smear = (x, y, w, h, a) => { g.fillStyle = `rgba(29,25,21,${a})`; g.fillRect(x, y, w, h); };
  g.fillStyle = '#c9bfa3'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,74,44' : '236,228,204'},${r() * 0.12})`; g.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
  // where the name of the paper should be: the ink has run. Nobody knows who printed it
  for (let i = 0; i < 200; i++) { const x = 20 + r() * 470, y = 5 + r() * 11; smear(x, y + Math.sin(x * 0.05) * 3, 4 + r() * 34, 1 + r() * 2.4, 0.08 + r() * 0.24); }
  smear(16, 22, W - 32, 1.5, 0.9); smear(16, 59, W - 32, 1.5, 0.9);
  g.fillStyle = ink; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  g.font = 'bold 34px Georgia, "Times New Roman", serif'; g.fillText(PL.newspaper.date, W / 2, 52); // the date is what they will all look at
  g.font = 'bold 46px Georgia, "Times New Roman", serif'; g.fillText(PL.newspaper.head, W / 2, 101, W - 28);
  yield; const p = yield* photograph(480, 226); yield; g.drawImage(p, 16, 113); g.strokeStyle = ink; g.lineWidth = 1.5; g.strokeRect(16, 113, 480, 226);
  g.font = 'italic bold 19px Georgia, "Times New Roman", serif'; g.fillText(PL.newspaper.caption, W / 2, 358, W - 36);
  for (let y = 368; y < H - 4; y += 6) for (let k = 0; k < 4; k++) smear(18 + k * 121, y, 104 + r() * 9 - (r() < 0.12 ? 50 : 0), 2, 0.55);
  // folds, damp, the shadow of two hands at the edges
  for (const x of [W / 2]) { smear(x, 0, 1, H, 0.25); g.fillStyle = 'rgba(255,250,232,0.22)'; g.fillRect(x + 1, 0, 2, H); }
  for (const [x, y, a] of [[60, 380, 90], [470, 40, 80], [260, 230, 60]]) { const s = g.createRadialGradient(x, y, 4, x, y, a); s.addColorStop(0, 'rgba(84,62,30,0.16)'); s.addColorStop(1, 'rgba(84,62,30,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H); }
  const v = g.createRadialGradient(W / 2, H * 0.48, 130, W / 2, H * 0.48, 330); v.addColorStop(0, 'rgba(10,8,6,0)'); v.addColorStop(1, 'rgba(10,8,6,0.62)'); g.fillStyle = v; g.fillRect(0, 0, W, H); // the light of the torch falls in the middle
  return picture(c);
}
// Two hands and the paper between them; the origin = the middle of the page, x right, y up, z towards you
// Hands beside a page that shines by itself: their light is painted on them, too, or the torch right behind them burns one and leaves the other black
function lit(g) { const n = g.attributes.normal, c = g.attributes.color; for (let i = 0; i < n.count; i++) { const k = 0.1 + 0.52 * Math.max(0, n.getY(i) * 0.45 + n.getZ(i) * 0.75 + 0.2); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * 0.95, c.getZ(i) * k * 0.88); } return g; }
export function* buildPage(F, map) { const front = yield* frontPage(); yield; return holdUp(F, map, front, PAGE); }
// anything flat that is held up in both hands (also the photograph in the bunker)
export function holdUp(F, map, front, PAGE, bulge = 1) {
  const group = new THREE.Group(), geo = new THREE.PlaneGeometry(PAGE.w, PAGE.h, 16, 6), P = geo.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setZ(i, bulge * (-0.022 * (1 - (x / PAGE.w * 2) ** 2) - Math.max(0, y / PAGE.h) ** 2 * 0.05 + Math.sin(x * 34 + y * 11) * 0.0014)); } // it bulges, and the upper edge falls away
  const page = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: front, color: 0xd8d2c4, fog: false, side: THREE.DoubleSide }));
  const grip = (side) => { // palms behind the page, the thumbs over its edges
    const g = merge([...hand(F.sheet, { side, curl: [[0.5, 0.5, 0.3], [0.55, 0.5, 0.3], [0.6, 0.5, 0.3], [0.65, 0.5, 0.3]], spread: [0.06, 0, -0.04, -0.09], thumb: { at: [0.036, 0.03, 0.004], dir: [0.42, 0.85, 0.36], bend: [0.12, 0.2] }, tint: SKIN, nails: NAIL }), sleeve(F)]);
    return lit(g.rotateY(side * 0.35).rotateZ(side * 0.62).translate(side * (PAGE.w / 2 + 0.034), -PAGE.h / 2 + 0.03, -0.012));
  };
  const hands = new THREE.Mesh(merge([grip(1), grip(-1)]), new THREE.MeshBasicMaterial({ map, vertexColors: true, fog: false, side: THREE.DoubleSide }));
  group.add(page, hands); page.renderOrder = 20;
  return group;
}

// ---------- the boiler room: light under the shut door, frost on the little door of the furnace, ash, and what lies in it ----------
export const FURNACE = { x: 7.5, y: Y + 1, z: 39.04 }, ASH = { x: 7.62, y: Y + 0.18, z: 38.72 }, DOOR = { x: 7.5, y: Y + 1.1, z: 35.06 };
function crown(F) { // cut out of gilded paper by a child; one side of it has burnt away
  const n = 18, R = 0.115, pos = [], uv = [], col = [], r = mulberry32(5), gold = [0.43, 0.38, 0.26], char = [0.05, 0.04, 0.035];
  const at = (i, k) => { const a = (i / n) * PI * 2, burnt = Math.max(0, Math.cos(a - 0.6)), tip = (i % 2 ? 0.05 : 0.112) * (1 - burnt * 0.72), y = k * tip, q = R * (1 + y * 0.9) + Math.sin(i * 2.3) * 0.003; return { p: [Math.cos(a) * q, y, Math.sin(a) * q], c: gold.map((v, j) => v + (char[j] - v) * Math.min(1, burnt * (0.55 + k * 0.7) + (k ? 0.12 + r() * 0.1 : 0))) }; };
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 1)];
    for (const tri of [[a, c, b], [a, d, c], [a, b, c], [a, c, d]]) for (const v of tri) { pos.push(...v.p); uv.push(0.5, 0.5); col.push(...v.c); } // both sides
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  skin(g, F.sheet); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g.rotateZ(0.34).rotateY(0.5).translate(ASH.x, ASH.y + 0.028, ASH.z);
}
function frost() { // the little iron door: two hinges, a latch, air slots; ice has grown over it from the edges and out onto the furnace
  const [c, g] = canvas(144, 112), r = mulberry32(77), line = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  line(30, 20, 84, 68, 'rgba(20,17,15,0.96)'); line(33, 23, 78, 62, 'rgba(52,44,39,0.96)'); line(36, 26, 72, 56, 'rgba(38,32,29,0.96)');
  for (let i = 0; i < 6; i++) line(46 + i * 9, 62, 5, 13, '#050404'); // the slots: nothing glows behind them
  for (const y of [32, 68]) line(24, y, 16, 7, 'rgba(70,60,52,0.98)'); line(100, 46, 18, 6, 'rgba(92,80,68,0.98)'); line(112, 42, 5, 14, 'rgba(92,80,68,0.98)');
  const ice = (x, y, a) => { const s = g.createRadialGradient(x, y, 1, x, y, a); s.addColorStop(0, 'rgba(142,166,184,0.16)'); s.addColorStop(1, 'rgba(142,166,184,0)'); g.fillStyle = s; g.fillRect(0, 0, 144, 112); };
  for (let i = 0; i < 26; i++) { const e = i % 4, u = r(); ice(e < 2 ? 26 + u * 92 : e === 2 ? 30 : 114, e === 0 ? 20 : e === 1 ? 90 : 18 + u * 74, 9 + r() * 15); }
  for (let i = 0; i < 120; i++) { const e = i % 4, u = r(); let x = e < 2 ? 26 + u * 92 : e === 2 ? 28 : 116, y = e === 0 ? 17 : e === 1 ? 91 : 16 + u * 76, a = Math.atan2(54 - y, 72 - x) + (r() - 0.5) * 1.4 + (r() < 0.35 ? PI : 0); for (let k = 0; k < 15; k++) { g.fillStyle = `rgba(120,146,168,${0.42 - k * 0.026})`; g.fillRect(x | 0, y | 0, 1, 1); if (k % 3 === 0) for (const s of [-1, 1]) g.fillRect((x + s * Math.sin(a) * 2) | 0, (y - s * Math.cos(a) * 2) | 0, 1, 1); x += Math.cos(a) * 1.4; y += Math.sin(a) * 1.4; a += (r() - 0.5) * 0.3; } }
  const t = picture(c); t.magFilter = THREE.NearestFilter; return t;
}
function smearOfBlood() { // a wet hand came down on the leaf beside the handle, slid down to it, closed round it and let go. 200 pixels = 1 metre; the handle is at (54, 140)
  const [c, g] = canvas(160, 240), r = mulberry32(12), ink = (k) => `rgba(${18 + r() * 14},0,2,${k})`; g.lineCap = 'round';
  const bar = (x0, y0, x1, y1, w, k) => { g.strokeStyle = ink(k); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  const blot = (x, y, a, b, k, turn = 0) => { g.fillStyle = ink(k); g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); };
  // the slide: four fingers and the heel of the hand, from the print down to the handle, thinner and thinner, with gaps
  for (let f = 0; f < 5; f++) for (let k = 0; k < 60; k++) { const u = k / 60, x = 84 + f * 9 + (54 - 9 + f * 4.5 - 84 - f * 9) * u ** 1.25, y = 66 + (134 - 66) * u; if (r() < 0.1 + 0.25 * Math.sin(u * PI)) continue; blot(x + (r() - 0.5) * 1.5, y, 3.6 - 1.2 * Math.sin(u * PI), 2.2, 0.34 + 0.2 * r()); }
  // the hand itself: a palm, four fingers apart, the thumb
  blot(103, 62, 17, 19, 0.93, 0.25); blot(96, 72, 12, 12, 0.9);
  for (const [x0, y0, x1, y1, x2, y2] of [[91, 50, 82, 27, 79, 14], [100, 45, 97, 20, 97, 6], [109, 46, 113, 23, 116, 9], [117, 52, 127, 35, 133, 24]]) { bar(x0, y0, x1, y1, 8.2, 0.9); bar(x1, y1, x2, y2, 7.6, 0.93); blot(x2, y2, 4.6, 5.2, 0.95); }
  bar(90, 72, 74, 62, 9, 0.9); bar(74, 62, 66, 52, 8, 0.93);
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { const q = r() * 7, d = Math.sqrt(r()) * 34; g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(102 + Math.cos(q) * d, 50 + Math.sin(q) * d * 1.2, 1.4, 1.4); } g.globalCompositeOperation = 'source-over'; // the wood was not quite even
  // the handle: smeared all over by the fingers that held it; only at the top a little gold is left
  for (let i = 0; i < 70; i++) { const q = r() * PI * 2, d = Math.sqrt(r()) * 13, x = Math.cos(q) * d, y = Math.sin(q) * d; if (y > -4 + x * 0.35) blot(54 + x, 140 + y, 2.4 + r() * 2.4, 2 + r() * 1.6, 0.9); }
  for (const [x, y, w] of [[60, 136, 26], [63, 142, 30], [61, 148, 24]]) bar(x - 14, y + 3, x + w / 2 + 4, y - 5, 3.6, 0.85); // …which slipped off to the side
  // and it ran down
  for (const [x, y, l, w] of [[44, 148, 30, 2.6], [52, 152, 74, 3.6], [59, 150, 46, 3], [66, 146, 18, 2.4], [98, 78, 40, 2.8], [110, 76, 22, 2.4], [116, 70, 58, 2.6]]) { bar(x, y, x + 0.5, y + l, w, 0.9); blot(x + 0.5, y + l, w * 0.85, w * 1.2, 0.97); }
  for (const [x, y] of [[36, 170], [71, 188], [82, 158], [128, 92]]) blot(x, y, 1.8, 2.4, 0.9);
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(214,120,104,0.75)'; for (const [x, y, w, h] of [[93, 50, 7, 2], [96, 53, 3, 1.4], [80, 24, 1.6, 9], [96, 14, 1.6, 10], [113, 16, 1.6, 9], [52, 160, 1.2, 26], [52, 222, 1.6, 5], [59, 190, 1.4, 6], [116, 100, 1.2, 22], [116, 125, 1.6, 4], [98, 112, 1.5, 5], [44, 130, 7, 1.6]]) g.fillRect(x, y, w, h); // still wet: it shines
  return picture(c);
}
function fan() { // light that falls out from under a door
  const [c, g] = canvas(32, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const v = 1 - y / 31, s = Math.max(0, 1 - Math.abs(x - 15.5) / (9 + y * 0.22)) ** 0.6; g.fillStyle = `rgba(255,255,255,${v * v * s})`; g.fillRect(x, y, 1, 1); }
  return new THREE.CanvasTexture(c);
}

export function* buildFear(level) {
  const F = level.cells, bake = level.bake, down = level.groups[0], up = level.groups[1];
  yield;
  const add = (group, geo, mat) => { const m = new THREE.Mesh(geo, mat); m.visible = false; group.add(m); return m; };
  yield;
  const decal = (map) => withBaked(new THREE.MeshLambertMaterial({ map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  yield;
  const blood = add(up, bake.geometry(new THREE.PlaneGeometry(0.8, 1.2).rotateY(PI).translate(31.24, 1.165, 40.945)), decal(smearOfBlood()));
  yield;
  const cold = add(down, bake.geometry(new THREE.PlaneGeometry(1.24, 0.96).rotateY(PI).translate(FURNACE.x, Y + 0.74, FURNACE.z - 0.012)), decal(frost()));
  yield;
  const heap = (x, z, a, h, tint) => skin(new THREE.SphereGeometry(1, 12, 6), F.sheet, tint).scale(a, h, a * 0.8).translate(x, Y + 0.05, z);
  yield;
  const ash = add(down, bake.geometry(merge([box(0.62, 0.02, 0.46, F.iron, { x: 7.55, y: Y + 0.03, z: 38.72 }, 1.6), ...[-1, 1].map((s) => box(0.02, 0.1, 0.46, F.iron, { x: 7.55 + s * 0.3, y: Y + 0.07, z: 38.72 }, 1.6)), box(0.62, 0.1, 0.02, F.iron, { x: 7.55, y: Y + 0.07, z: 38.5 }, 1.6),
    heap(7.55, 38.74, 0.29, 0.13, '#767b80'), heap(7.4, 38.66, 0.17, 0.12, '#666a6e'), heap(7.72, 38.62, 0.14, 0.1, '#5a5d61'), ...Array.from({ length: 16 }, (_, i) => heap(7.55 + Math.sin(i * 2.4) * (0.06 + i * 0.014), 38.47 - (i % 5) * 0.03 + Math.cos(i * 1.7) * 0.03, 0.022 + (i % 3) * 0.02, 0.012, '#5f6367').translate(0, -0.045, 0)), crown(F)])), level.floorMat);
  yield;
  const light = (map, geo, color) => add(down, geo, new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  yield;
  const strip = light(null, new THREE.PlaneGeometry(0.96, 0.05).rotateY(PI).translate(DOOR.x, Y + 0.026, DOOR.z - 0.05), 0xff7a22), pool = light(fan(), new THREE.PlaneGeometry(1.7, 1.5).rotateX(-PI / 2).rotateY(PI).translate(DOOR.x, Y + 0.012, DOOR.z - 0.78), 0xff6a1c);
  return { blood, cold, ash, strip, pool };
}
