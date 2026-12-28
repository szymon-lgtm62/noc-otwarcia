import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Atlas, mulberry32, rgba, blotches, streaks, cracks } from './textures.js';
import { skin, place, box, cyl, plane, ring, merge } from './props.js';
import { tube, net } from './dollmaker.js';
import { PL } from './content/pl.js';
import { write } from './handwriting.js';
import { FLAT } from './streetskins.js';
import { TEAM } from './cast.js';
import { T } from './tuning.js';

// The office of TV.pl (docs/PROLOG-BIURO.md): shapes and pictures only; what happens in it: office.js.
// Metres. The player sits at (0, EYE, 0) and looks towards -z: the desk, behind it the wall with the door (left), the window on the right wall.
export const DESK = 0.76, ROOM = { l: -2, r: 1.75, back: -2.75, front: 0.4, h: 2.75 };
export const DOOR = { x0: -1.66, x1: -0.78, h: 2.06, glass: { x: 0.44, y: 1.5, w: 0.6, h: 0.86 } }; // glass: in the leaf, from its hinge
export const WINDOW = { z0: -2.2, z1: -0.95, y0: 0.98, y1: 2.2 };
const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;

// The dial: ten holes on a circle, "1" at the top right, then against the clock; it turns with the clock as far as the stop. Angles from the right, against the clock
export const DIAL = { r: 0.0285, stop: -0.44, hole: (n) => 0.96 + (n - 1) * 0.454, turn: (n) => 0.96 + (n - 1) * 0.454 + 0.44 - 0.2, at: V(0, 0.0905, 0.0248), tilt: -PI / 2 + 0.36 };

// ---------- pictures ----------
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const text = (g, s, x, y, size, color, { font = 'monospace', bold = true, align = 'left' } = {}) => { g.font = `${bold ? 'bold ' : ''}${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y); };

function paintRoom() {
  const A = new Atlas(64, 64, 7);
  A.add('wall', (g, w, h, r) => { // 1.9 × 2.75 m: grey distemper with damp stains above, old mustard oil paint below
    const m = h / 2.75, dado = h - 1.32 * m;
    fill(g, w, h, '#8b887c');
    blotches(g, w, dado, r, 26, '#5d5a50', 0.35, 34); blotches(g, w, dado, r, 16, '#a9a595', 0.3, 26);
    for (const [x, y, s] of [[w * 0.7, 6, 34], [w * 0.2, 14, 20]]) { // damp: a pale middle and a brown edge
      const d = g.createRadialGradient(x, y, s * 0.3, x, y, s); d.addColorStop(0, rgba('#7b7460', 0.5)); d.addColorStop(0.8, rgba('#5e4d2c', 0.6)); d.addColorStop(1, rgba('#5e4d2c', 0));
      g.fillStyle = d; g.fillRect(x - s, 0, s * 2, y + s);
    }
    streaks(g, w, dado, r, 30, '#4a463b', 0.3); cracks(g, w, dado, r, 3, '#3c3930', 0.5);
    const oil = g.createLinearGradient(0, dado, 0, h); oil.addColorStop(0, '#8d6d25'); oil.addColorStop(0.6, '#7a5c1e'); oil.addColorStop(1, '#4d3a14');
    g.fillStyle = oil; g.fillRect(0, dado, w, h - dado);
    blotches(g, w, h, r, 0, '#000000', 0, 1);
    g.save(); g.beginPath(); g.rect(0, dado, w, h); g.clip(); g.translate(0, dado);
    blotches(g, w, h - dado, r, 18, '#3a2c0e', 0.35, 22); blotches(g, w, h - dado, r, 10, '#b08c3c', 0.22, 26); streaks(g, w, h - dado, r, 7, '#2e220b', 0.22);
    { const low = g.createLinearGradient(0, h - dado - 26, 0, h - dado); low.addColorStop(0, rgba('#1a1206', 0)); low.addColorStop(1, rgba('#1a1206', 0.65)); g.fillStyle = low; g.fillRect(0, 0, w, h - dado); } // decades of mops and shoes
    for (let i = 0; i < 5; i++) { g.fillStyle = rgba('#6d6040', 0.8); g.beginPath(); g.ellipse(r() * w, r() * (h - dado), 1 + r() * 3, 1 + r() * 2, r() * 3, 0, 7); g.fill(); } // chipped
    g.restore();
    g.fillStyle = '#3d2c10'; g.fillRect(0, dado - 2, w, 3); g.fillStyle = rgba('#d2ab54', 0.35); g.fillRect(0, dado + 1, w, 1);
  }, null, 3, 4);
  A.add('door', (g, w, h, r) => { // the leaf: the glass has its own mesh
    fill(g, w, h, '#5b4630');
    for (let i = 0; i < 40; i++) { g.fillStyle = rgba(r() < 0.5 ? '#2c2013' : '#7d6345', 0.18); g.fillRect((r() * w) | 0, 0, 1 + r() * 2, h); }
    const gl = DOOR.glass, sx = w / (DOOR.x1 - DOOR.x0), sy = h / DOOR.h;
    const frame = (x, y, ww, hh) => { g.strokeStyle = '#2a1e11'; g.lineWidth = 3; g.strokeRect(x, y, ww, hh); g.strokeStyle = rgba('#a08560', 0.5); g.lineWidth = 1; g.strokeRect(x + 2.5, y + 2.5, ww - 2, hh - 2); };
    frame((gl.x - gl.w / 2) * sx, h - (gl.y + gl.h / 2) * sy, gl.w * sx, gl.h * sy);
    frame(w * 0.16, h * 0.56, w * 0.68, h * 0.36);
    blotches(g, w, h, r, 14, '#20160b', 0.35, 20);
    blotches(g, w * 0.25, h * 0.2, r, 0, '#000000', 0, 1);
    const hand = g.createRadialGradient(w * 0.9, h * 0.52, 2, w * 0.9, h * 0.52, 20); hand.addColorStop(0, rgba('#1a120a', 0.7)); hand.addColorStop(1, rgba('#1a120a', 0)); g.fillStyle = hand; g.fillRect(0, 0, w, h); // decades of hands
  }, null, 2, 4);
  A.add('glass', (g, w, h, r) => { // frosted, a net of little bumps
    fill(g, w, h, '#c9c6a8');
    for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const k = r(); g.fillStyle = rgba(k < 0.5 ? '#ffffff' : '#7f7b5e', 0.1 + k * 0.12); g.fillRect(x + (y % 8 ? 2 : 0), y, 2, 2); }
    blotches(g, w, h, r, 12, '#857c58', 0.35, 18);
    const e = g.createLinearGradient(0, 0, w, 0); e.addColorStop(0, rgba('#4c452c', 0.7)); e.addColorStop(0.14, rgba('#4c452c', 0)); e.addColorStop(0.86, rgba('#4c452c', 0)); e.addColorStop(1, rgba('#4c452c', 0.7)); g.fillStyle = e; g.fillRect(0, 0, w, h);
  }, null, 1, 2);
  A.add('hall', (g, w, h, r) => { // the wall of the corridor behind the door
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#c7c59c'); l.addColorStop(0.5, '#a5a37c'); l.addColorStop(0.52, '#5f6b4c'); l.addColorStop(1, '#39422f'); g.fillStyle = l; g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 16, '#34351f', 0.3, 24);
    g.fillStyle = '#4b3a28'; g.fillRect(w * 0.56, h * 0.26, w * 0.3, h * 0.74); g.strokeStyle = '#241a10'; g.lineWidth = 2; g.strokeRect(w * 0.6, h * 0.31, w * 0.22, h * 0.3); // another door
    g.fillStyle = '#e8e2c4'; g.fillRect(w * 0.66, h * 0.37, w * 0.1, h * 0.04);
  }, null, 2, 2);
  A.add('floor', (g, w, h, r) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#4a4032' : '#3a3228'; g.fillRect((x * w) / 4, (y * h) / 4, w / 4 - 1, h / 4 - 1); } blotches(g, w, h, r, 12, '#15110b', 0.5, 14); });
  A.add('white', (g, w, h, r) => { fill(g, w, h, '#b7b2a0'); blotches(g, w, h, r, 12, '#6e6856', 0.4, 12); cracks(g, w, h, r, 5, '#5c5646', 0.6); streaks(g, w, h, r, 8, '#6a6250', 0.4); });
  A.add('metal', (g, w, h, r) => { fill(g, w, h, '#83857c'); streaks(g, w, h, r, 10, '#3c3a30', 0.4); blotches(g, w, h, r, 8, '#5a4530', 0.4, 10); });
  A.add('plain', (g, w, h, r) => { fill(g, w, h, '#e8e8e8'); blotches(g, w, h, r, 10, '#b0b0b0', 0.4, 16); });
  A.add('cloth', (g, w, h, r) => { fill(g, w, h, '#bdbdbd'); for (let y = 0; y < h; y++) for (let x = y % 2; x < w; x += 2) { g.fillStyle = rgba('#6a6a6a', 0.25 + r() * 0.3); g.fillRect(x, y, 1, 1); } for (let x = 0; x < w; x += 9) { g.fillStyle = rgba('#e8e8e8', 0.14); g.fillRect(x, 0, 1, h); } blotches(g, w, h, r, 6, '#707070', 0.3, 18); });
  A.add('calendar', (g, w, h, r) => { // January 2000, the red frame on Friday the 14th
    fill(g, w, h, '#cfc9b2');
    g.fillStyle = '#5d6f63'; g.fillRect(0, 0, w, h * 0.4); g.fillStyle = '#92a08c'; g.fillRect(0, 0, w, h * 0.2);
    g.fillStyle = '#39493c'; for (let i = 0; i < 9; i++) { const x = r() * w; g.beginPath(); g.moveTo(x - 8, h * 0.34); g.lineTo(x, h * (0.12 + r() * 0.1)); g.lineTo(x + 8, h * 0.34); g.fill(); }
    text(g, PL.office.month, w / 2, h * 0.455, 9, '#7a1f18', { align: 'center' });
    for (let d = 1; d <= 31; d++) { const c = (d + 4) % 7, y = Math.floor((d + 4) / 7), px = 5 + c * 8, py = h * 0.54 + y * 9; g.fillStyle = c > 4 ? '#93301f' : '#35332c'; g.fillRect(px, py, 4, 4); if (d === 14) { g.strokeStyle = '#c22417'; g.lineWidth = 1.5; g.strokeRect(px - 2.5, py - 2.5, 9, 9); } }
  }, null, 1, 2);
  A.add('drawers', (g, w, h, r) => { fill(g, w, h, '#6d6f66'); for (let i = 0; i < 4; i++) { const y = (i * h) / 4; g.strokeStyle = '#33342e'; g.lineWidth = 2; g.strokeRect(3, y + 3, w - 6, h / 4 - 5); g.fillStyle = '#c9c3ab'; g.fillRect(w * 0.36, y + 7, w * 0.28, 5); g.fillStyle = '#23231f'; g.fillRect(w * 0.34, y + 17, w * 0.32, 3); } blotches(g, w, h, r, 10, '#4c3a26', 0.4, 14); }, null, 1, 2);
  return A;
}

function paintDesk() {
  const A = new Atlas(64, 64, 11);
  A.add('top', (g, w, h, r) => { // veneer, 1.8 × 0.8 m: rings of mugs, burns of cigarettes, a worn front edge
    fill(g, w, h, '#6b4a2b');
    for (let i = 0; i < 150; i++) { g.fillStyle = rgba(r() < 0.55 ? '#3a2413' : '#93693e', 0.1 + r() * 0.12); g.fillRect(0, (r() * h) | 0, w, 1 + r() * 2); }
    blotches(g, w, h, r, 20, '#2a190c', 0.3, 40);
    g.lineWidth = 2;
    for (const [x, y, s, a] of [[0.33, 0.62, 13, 0.55], [0.36, 0.68, 13, 0.3], [0.2, 0.75, 12, 0.35], [0.74, 0.5, 13, 0.3]]) { g.strokeStyle = rgba('#241408', a); g.beginPath(); g.arc(x * w, y * h, s, r() * 6, 5 + r() * 1.2 + r() * 6); g.stroke(); }
    for (const [x, y, a] of [[0.71, 0.66, 0.5], [0.6, 0.56, 1.9]]) for (const [k, c, o] of [[2, '#2c1709', 0.5], [1, '#0f0804', 0.95]]) { g.fillStyle = rgba(c, o); g.beginPath(); g.ellipse(x * w, y * h, 3.4 * k, 1.1 * k, a, 0, 7); g.fill(); } // two burns of cigarettes
    for (let i = 0; i < 60; i++) { g.fillStyle = rgba('#b9b2a4', 0.3 + r() * 0.3); g.fillRect(w * (0.56 + r() * 0.2), h * (0.45 + r() * 0.3), 1, 1); } // ash
  }, null, 8, 3);
  A.add('chart', (g, w, h, r) => { // "słupki": the re-run beats the news
    const P = PL.office.chart;
    fill(g, w, h, '#d8d3c0'); blotches(g, w, h, r, 6, '#b3aa8c', 0.35, 30);
    text(g, P.title, 8, 12, 13, '#2b2a26'); text(g, P.sub, 8, 26, 8, '#55524a', { bold: false });
    g.fillStyle = '#2b2a26'; g.fillRect(8, 34, w - 16, 1);
    P.rows.forEach(([name, v, own], i) => { const y = 46 + i * 27; text(g, name, 8, y, 9, '#2b2a26'); g.fillStyle = own ? '#a5342a' : '#5d5b52'; g.fillRect(8, y + 7, v * 5.2, 9); text(g, String(v).replace('.', ',') + '%', 12 + v * 5.2, y + 12, 8, '#2b2a26'); });
    g.strokeStyle = '#b3261a'; g.lineWidth = 2; g.beginPath(); g.ellipse(w * 0.46, 104, w * 0.45, 17, -0.05, 0, 6.6); g.stroke(); // somebody circled our row with a red pen
    text(g, P.pen, w - 8, h - 14, 13, '#b3261a', { font: 'cursive', align: 'right' });
  }, null, 2, 3);
  A.add('note', paintNote, null, 2, 2);
  A.add('folder', (g, w, h, r) => { fill(g, w, h, '#a58b5c'); blotches(g, w, h, r, 16, '#6c5530', 0.4, 26); g.strokeStyle = '#4b3a1e'; g.lineWidth = 2; g.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8); text(g, PL.office.folder, w / 2, h * 0.36, 17, '#3b2c14', { font: 'serif', align: 'center' }); for (let i = 0; i < 3; i++) { g.fillStyle = '#4b3a1e'; g.fillRect(w * 0.22, h * (0.52 + i * 0.1), w * 0.56, 1); } g.strokeStyle = '#d9cfae'; g.beginPath(); g.moveTo(w * 0.5, h); g.bezierCurveTo(w * 0.42, h * 0.9, w * 0.62, h * 0.9, w * 0.5, h * 0.8); g.stroke(); }, null, 2, 2);
  A.add('sheet', (g, w, h, r) => { fill(g, w, h, '#d2cdbb'); blotches(g, w, h, r, 5, '#a69d80', 0.35, 24); g.fillStyle = '#34322c'; g.fillRect(8, 8, 26, 2); for (let y = 20, n = 0; y < h - 14; y += 6) { if (++n % 6 === 0) continue; let x = n % 6 === 1 ? 14 : 8; const end = n % 6 === 5 ? w * (0.4 + r() * 0.3) : w - 8; while (x < end - 3) { const l = 3 + r() * 8; g.fillStyle = rgba('#34322c', 0.62); g.fillRect(x, y, Math.min(l, end - x), 1.6); x += l + 2; } } }, null, 1, 2);
  A.add('dial', (g, w, h) => { // under the disc of the telephone: a pale plate with ten numbers
    const c = w / 2; fill(g, w, h, '#d5cdb6'); for (let n = 1; n <= 10; n++) { const a = DIAL.hole(n), k = (DIAL.r / 0.043) * c; text(g, String(n % 10), c + Math.cos(a) * k, c - Math.sin(a) * k + 0.5, 8, '#1d1a16', { font: 'sans-serif', align: 'center' }); }
  });
  A.add('radio', (g, w, h, r) => { // the front: a grille on the left, a lit scale on the right
    fill(g, w, h, '#3b2a1b'); blotches(g, w, h, r, 8, '#1d130a', 0.4, 20);
    g.fillStyle = '#17120c'; g.fillRect(6, 7, 62, h - 14); for (let x = 7; x < 67; x += 3) { g.fillStyle = '#8f7d58'; g.fillRect(x, 8, 1.6, h - 16); }
    g.fillStyle = '#c9a75a'; g.fillRect(75, 9, 47, 20); g.fillStyle = '#4b3512'; for (let i = 0; i < 9; i++) g.fillRect(78 + i * 5, 12, 1, i % 2 ? 4 : 7); text(g, PL.signs.band, 78, 24, 6, '#4b3512'); g.fillStyle = '#b8301e'; g.fillRect(101, 9, 1.5, 20);
    text(g, PL.signs.stereo, 100, 38, 6, '#b7a376', { font: 'serif', align: 'center' });
  }, (g) => { g.fillStyle = '#7a5a20'; g.fillRect(75, 9, 47, 20); g.fillStyle = '#ff4a2a'; g.fillRect(101, 9, 1.5, 20); }, 2, 1);
  A.add('mug', (g, w, h, r) => { fill(g, w, h, '#c4bda8'); blotches(g, w, h, r, 10, '#8b7c5c', 0.35, 16); text(g, PL.signs.station, w * 0.25, h * 0.54, 18, '#8e2a20', { font: 'sans-serif', align: 'center' }); text(g, PL.signs.station, w * 0.75, h * 0.54, 18, '#8e2a20', { font: 'sans-serif', align: 'center' }); for (let i = 0; i < 6; i++) { g.fillStyle = rgba('#3b2210', 0.65); g.fillRect(r() * w, 0, 1.5, h * (0.15 + r() * 0.5)); } g.fillStyle = rgba('#3b2210', 0.7); g.fillRect(0, 0, w, 3); }, null, 2, 1);
  A.add('coffee', (g, w, h, r) => { fill(g, w, h, '#1d1008'); blotches(g, w, h, r, 14, '#4a2f18', 0.6, 14); cracks(g, w, h, r, 6, '#0a0502', 0.9); });
  A.add('plastic', (g, w, h, r) => { fill(g, w, h, '#cfc19a'); blotches(g, w, h, r, 9, '#a8935e', 0.2, 26); });
  A.add('plain', (g, w, h, r) => { fill(g, w, h, '#e8e8e8'); blotches(g, w, h, r, 10, '#b0b0b0', 0.35, 16); });
  A.add('skin', (g, w, h, r) => { fill(g, w, h, '#b59380'); blotches(g, w, h, r, 18, '#86604f', 0.3, 12); blotches(g, w, h, r, 12, '#cfae9b', 0.3, 10); for (let i = 0; i < 40; i++) { g.fillStyle = rgba('#5f4034', 0.2); g.fillRect(r() * w, r() * h, 3 + r() * 5, 1); } });
  A.add('knit', (g, w, h, r) => { fill(g, w, h, '#a5a5a5'); for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 4) { g.fillStyle = rgba('#3c3c3c', 0.16 + r() * 0.16); g.fillRect(x + (y % 6 ? 2 : 0), y, 2, 2); g.fillStyle = rgba('#e0e0e0', 0.12); g.fillRect(x + (y % 6 ? 0 : 2), y, 2, 1); } blotches(g, w, h, r, 8, '#4a4a4a', 0.35, 14); });
  A.add('butt', (g, w, h, r) => { fill(g, w, h, '#ded8c8'); g.fillStyle = '#b0713a'; g.fillRect(0, h * 0.62, w, h * 0.38); for (let i = 0; i < 30; i++) { g.fillStyle = rgba('#6d3f18', 0.5); g.fillRect(r() * w, h * (0.62 + r() * 0.36), 2, 2); } g.fillStyle = '#4a4742'; g.fillRect(0, 0, w, h * 0.1); });
  A.add('ash', (g, w, h, r) => { fill(g, w, h, '#4b4945'); for (let i = 0; i < 500; i++) { g.fillStyle = rgba(r() < 0.5 ? '#8d8a83' : '#1c1b19', 0.7); g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } });
  return A;
}

// The note of a daughter, eight years old, in crayon
function paintNote(g, w, h, r) {
  fill(g, w, h, '#e6dfa8'); blotches(g, w, h, r, 6, '#c2b66c', 0.3, 30);
  g.strokeStyle = rgba('#7f9db0', 0.35); g.lineWidth = 1; for (let y = 14; y < h; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 1); g.stroke(); } // torn out of an exercise book
  PL.office.note.forEach((line, row) => write(g, line, { x: [18, 7, 9][row], y: [20, 51, 82][row], size: [25, 17.5, 18][row], r, ink: rgba('#233f86', 0.9), width: 2.6 }));
  g.strokeStyle = rgba('#c0392b', 0.85); g.lineWidth = 2.2; g.beginPath(); g.moveTo(108, 38); g.bezierCurveTo(94, 25, 102, 18, 108, 26); g.bezierCurveTo(115, 18, 122, 26, 108, 38); g.stroke(); // a heart
}

const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); draw(g, w, h); return { c, g }; };
const texture = (c, smooth) => Object.assign(new THREE.CanvasTexture(c), { magFilter: smooth ? THREE.LinearFilter : THREE.NearestFilter, minFilter: smooth ? THREE.LinearFilter : THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.SRGBColorSpace });

// Outside: the street everybody will walk later tonight, from the first floor: the same flats (streetskins.js), the same lamps and the same fog (tuning.js), no cars.
// One picture, painted in perspective: `far` metres away one metre is OUT.f / far pixels
export const OUT = { w: 512, h: 320, x: 256, y: 222, f: 500, eye: 5.5, lamps: [[-5.4, 47], [5.4, 66], [-5.4, 92], [5.4, 124]] }; // where the street ends, how high the window is, the lamps [sideways, how far]
export const lampAt = ([x, far]) => [OUT.x + (x * 0.82 * OUT.f) / far, OUT.y + ((OUT.eye - 8) * OUT.f) / far, OUT.f / far]; // of the picture; pixels a metre
function* outside() {
  const S = T.street, r = mulberry32(5), hex = (c) => '#' + c.toString(16).padStart(6, '0'), fog = new THREE.Color(S.fog.from[0]), sodium = new THREE.Color(S.light.color), small = (w, h, draw) => canvas(w, h, draw).c;
  // one long wall of flats, four floors and a basement: dark concrete, and on top of it the few windows with a light
  const names = Object.keys(FLAT), lit = names.filter((n) => FLAT[n][1]), dark = names.filter((n) => !FLAT[n][1]), PW = 32, PH = 29, N = 12, cell = (n, k) => small(64, 64, (g, w, h) => FLAT[n][k](g, w, h, r)), D = dark.map((n) => cell(n, 0)), L = lit.map((n) => cell(n, 1));
  yield;
  const wall = (seed, few) => small(N * PW, 5 * PH, (g, w, h) => {
    const q = mulberry32(seed), at = []; for (let y = 0; y < 5; y++) for (let x = 0; x < N; x++) { g.drawImage(D[(q() * D.length) | 0], x * PW, y * PH, PW, PH); if (q() < few) at.push([x, y, L[(q() * L.length) | 0]]); }
    g.globalCompositeOperation = 'multiply'; fill(g, w, h, '#75697a'); g.globalCompositeOperation = 'source-over';
    for (const [x, y, c] of at) g.drawImage(c, 14, 15, 36, 31, x * PW + 7, y * PH + 7, 18, 14);
  });
  const walls = [wall(3, 0.16), wall(8, 0.2), wall(21, 0.2)];
  yield;
  const { c } = canvas(OUT.w, OUT.h, (g, w, h) => {
    const X = OUT.x, Y = OUT.y, F = OUT.f, sky = g.createLinearGradient(0, 0, 0, Y); sky.addColorStop(0, '#121016'); sky.addColorStop(0.6, '#1c181d'); sky.addColorStop(1, '#3a2b25'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    blotches(g, w, Y * 0.8, r, 14, '#08070a', 0.4, 80);
    const mist = (far) => 1 - Math.exp(-far * 0.006), block = (img, x, far, wide) => { const m = F / far, W = wide * m, y = Y - 8.2 * m; g.drawImage(img, X + x * m - W / 2, y, W, 13.7 * m); g.fillStyle = rgba('#c9ced6', 0.35); g.fillRect(X + x * m - W / 2, y - 1, W, 1.4); g.fillStyle = rgba(hex(S.fog.from[0]), mist(far)); g.fillRect(X + x * m - W / 2, y - 1, W, 14.7 * m); };
    block(walls[0], -34, 140, 50); block(walls[1], 40, 150, 50); block(walls[2], 2.5, 84, 37);
    for (const [s, near, till] of [[-1, 24, 60], [1, 30, 66]]) { // the two sides of the street: column by column
      const img = walls[s < 0 ? 0 : 1], side = 14.5; for (let px = 0; px < w; px++) { const far = (side * F) / ((px + 0.5 - X) * s); if (!(far > near && far < till)) continue; const m = F / far, u = (((far * 1.0) / 3) * PW) % img.width; g.drawImage(img, u | 0, 0, 1, img.height, px, Y - 8.2 * m, 1, 13.7 * m); g.fillStyle = rgba(hex(S.fog.from[0]), mist(far)); g.fillRect(px, Y - 8.2 * m - 1, 1, 13.7 * m + 2); g.fillStyle = 'rgba(190,196,208,.4)'; g.fillRect(px, Y - 8.2 * m - 1, 1, 1.5); }
    }
    // the ground: trodden snow with two ruts, a bank on both sides, light only where the lamps reach
    const top = Y + 14, d = g.getImageData(0, top, w, h - top), base = new THREE.Color('#c9ced6'), o = new THREE.Color();
    for (let y = 0; y < h - top; y++) { const far = (F * OUT.eye) / (y + 0.5 + top - Y), m = F / far, k = mist(far); for (let px = 0; px < w; px++) {
      const x = (px - X) / m, ax = Math.abs(x + Math.sin(far * 0.4) * 0.12), i = (y * w + px) * 4; if (ax > 14.5) continue;
      let v = 0.17 + r() * 0.03; if (Math.abs(ax - 0.95) < 0.36) v *= 0.4; else if (ax > 3.4 && ax < 6.4) v *= 1.35 + 0.5 * Math.sin(far * 1.3 + x * 2) * Math.sin(far * 0.37 + (x > 0 ? 2 : 0)); else if (ax > 6.4) v *= 0.75;
      let light = 0; for (const [lx, lf] of OUT.lamps) light += 1 / (1 + (((x - lx * 0.7) ** 2 + (far - lf) ** 2) / 34)) ** 1.6;
      o.copy(base).multiplyScalar(v * 0.32); const q = v * light * 3.2; o.r += sodium.r * q; o.g += sodium.g * q; o.b += sodium.b * q; o.lerp(fog, k * 0.7).convertLinearToSRGB(); d.data.set([o.r * 255, o.g * 255, o.b * 255, 255], i);
    } }
    g.putImageData(d, 0, top);
    const twig = (x, y, a, len, wide) => { const x1 = x + Math.sin(a) * len, y1 = y - Math.cos(a) * len; g.lineWidth = wide; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (len > 5) for (const s of [-1, 1]) twig(x1, y1, a + s * (0.25 + r() * 0.35), len * (0.62 + r() * 0.16), Math.max(0.7, wide * 0.62)); };
    g.strokeStyle = '#17120f'; for (const [x, far] of [[8.5, 100], [-9, 74], [9.5, 56]]) { const m = F / far; twig(X + x * m, Y + OUT.eye * m, (r() - 0.5) * 0.1, 2.1 * m, 0.3 * m); }
    const far = [...OUT.lamps].reverse(), glow = (x, y, s, ...stops) => { const k = g.createRadialGradient(x, y, 0, x, y, s); stops.forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.fillRect(x - s, y - s, s * 2, s * 2); }, na = hex(S.light.color);
    for (const l of far) { const [x, y, m] = lampAt(l), foot = X + l[0] * m; g.fillStyle = '#141115'; g.fillRect(foot - 0.08 * m, y, 0.17 * m, 8 * m); g.fillRect(Math.min(x, foot), y - 0.05 * m, Math.abs(foot - x), 0.13 * m); g.fillStyle = '#ffe2b4'; g.fillRect(x - 0.4 * m, y, 0.8 * m, 0.2 * m + 0.6); }
    g.globalCompositeOperation = 'lighter';
    for (const l of far) { const [x, y, m] = lampAt(l); glow(x, y + 0.1 * m, 5.2 * m, [0, rgba(na, 0.5)], [0.2, rgba(na, 0.17)], [1, rgba(na, 0)]); glow(x, y + 0.1 * m, 0.9 * m, [0, '#fff0d0'], [0.4, rgba('#ffb060', 0.7)], [1, rgba(na, 0)]); }
    g.globalCompositeOperation = 'source-over';
  });
  return { view: texture(c, true) };
}

// The picture on the monitor: 0 the programme of the day, 1 the staff on duty (P3)
// The program on the monitor. Close up it is index.html: #computer; the same numbers there: the height of the glass = 22 u.
// staff = the rows of the list [name, post, word, 'on' | 'going' | 'off'] (computer.js) or null = the plan of the day
export function paintScreen(g, w, h, staff, clock) {
  const P = PL.office.screen, bar = '#aeb9cc', blue = '#13236b', u = h / 22, W = w / u, rows = staff || P.rows.map(([a, b]) => [a, '', b, b === 'ok' ? '' : 'on']), hour = `${Math.floor(clock / 3600)}:${String(Math.floor(clock / 60) % 60).padStart(2, '0')}`;
  const put = (s, x, y, size, c, o) => text(g, s, x * u, y * u, size * u, c, o), block = (x, y, bw, bh, c) => { g.fillStyle = c; g.fillRect(x * u, y * u, bw * u, bh * u); }, frame = (d) => g.strokeRect((0.5 + d) * u, (2.45 + d) * u, (W - 1 - 2 * d) * u, (17.65 - 2 * d) * u);
  block(0, 0, W, 22, blue); block(0.5, 0.35, W - 1, 1.6, bar); put(staff ? P.staff : P.plan, 0.9, 1.2, 1.15, blue); put(hour, W - 0.9, 1.2, 1.15, blue, { align: 'right' });
  if (staff) { put(`/ ${P.pick}`, 9.6, 1.2, 0.8, blue); put(`${P.team} ${rows.filter((r) => r[3] === 'going').length}/${TEAM}`, W - 4.8, 1.2, 0.95, '#8a1a12', { align: 'right' }); }
  g.strokeStyle = '#8fa2dc'; g.lineWidth = u * 0.12; frame(0); frame(0.28);
  if (staff) { block(1.4, 2, P.duty.length * 0.62 + 0.8, 1, blue); put(P.duty, 1.8, 2.55, 1, '#f0dc84'); }
  rows.forEach(([name, post, word, kind], i) => {
    const y = 2.95 + i * 3.4, m = y + 1.75, on = kind === 'on'; if (on) block(1, y + 0.1, W - 2, 3.2, bar); if (kind === 'going') block(1, y + 0.1, W - 2, 3.2, '#1f6b4c');
    g.globalAlpha = kind === 'off' ? 0.5 : 1; put(name, 1.5, m, staff ? 1.9 : 1.75, on ? blue : '#e2e8f4'); put(post, 10.4, m, 1.45, on ? '#33437f' : '#a9b7de'); put(kind === 'going' ? '√ ' + word : word, W - 1.5, m, staff ? 1.3 : 1.6, on ? '#8a1a12' : staff ? '#ffe27a' : '#93a4d0', { align: 'right' }); g.globalAlpha = 1;
  });
  let x = 0.5; for (const key of (staff ? P.keys2 : P.keys).split(/ {2,}/)) { const [k, ...v] = key.split(' '); put(k, x + 0.2, 21, 1.05, '#e2e8f4'); x += k.length * 0.65 + 0.4; const l = v.join(' ').length * 0.65 + 0.5; block(x, 20.4, l, 1.25, bar); put(v.join(' '), x + 0.25, 21, 1.05, blue); x += l + 0.8; }
}

// ---------- shapes ----------
const rounded = (w, h, d, r, cell, at, tint) => place(skin(new RoundedBoxGeometry(w, h, d, 2, r), cell, tint), at);
const soft = (g) => (g.index ? g.toNonIndexed() : g);
// A wall between two points of its floor line, y0 to y1, with the picture where it belongs (u = metres from the left end + shift); darker in the corners and under the ceiling
function wall(cell, [ax, az], [bx, bz], y0, y1, shift = 0, dim = () => 1) {
  const len = Math.hypot(bx - ax, bz - az), nx = Math.max(1, Math.round(len / 0.3)), ny = Math.max(1, Math.round((y1 - y0) / 0.3));
  return soft(net(Array.from({ length: ny + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_, k) => V(ax + ((bx - ax) * k) / nx, y0 + ((y1 - y0) * i) / ny, az + ((bz - az) * k) / nx))), cell, '#ffffff', {
    flip: true, uv: (u, v) => { const m = ((shift + u * len) / 1.9) % 2; return [m > 1 ? 2 - m : m, (y0 + v * (y1 - y0)) / ROOM.h]; },
    shade: (i, k) => { const x = ax + ((bx - ax) * k) / nx, z = az + ((bz - az) * k) / nx, y = y0 + ((y1 - y0) * i) / ny; return dim(x, y, z); },
  }));
}
const corner = (x, y, z) => // darker in the corners, under the ceiling and by the floor
  { const d = Math.min(x - ROOM.l, ROOM.r - x > 0.001 ? ROOM.r - x : 9, z - ROOM.back > 0.001 ? z - ROOM.back : 9, ROOM.h - y, y + 0.1); return 0.34 + 0.66 * Math.min(1, Math.max(0, d) / 0.6) ** 0.8; };

function buildRoom(F) {
  const { l, r, back, front, h } = ROOM, W = WINDOW, D = DOOR, w = (a, b, y0, y1, s) => wall(F.wall, a, b, y0, y1, s, corner);
  const parts = [
    w([l, back], [D.x0, back], 0, h, 0), w([D.x0, back], [D.x1, back], D.h, h, 0.34), w([D.x1, back], [0.24, back], 0, h, 0.88), w([0.24, back], [r, back], 0, h, 1.9),
    w([l, front], [l, back], 0, h, 0.4),
    w([r, back], [r, W.z0], 0, h, 0.3), w([r, W.z0], [r, W.z1], 0, W.y0, 0.85), w([r, W.z0], [r, W.z1], W.y1, h, 0.85), w([r, W.z1], [r, front], 0, h, 0.2),
    plane(r - l, front - back, F.floor, { x: (l + r) / 2, z: (front + back) / 2, rx: -PI / 2 }, 0.8),
    plane(r - l, front - back, F.white, { x: (l + r) / 2, y: h, z: (front + back) / 2, rx: PI / 2 }, 0.42),
    // the door frame and the skirting board
    box(0.07, D.h + 0.05, 0.06, F.white, { x: D.x0 - 0.03, y: D.h / 2, z: back + 0.02 }, 0.6), box(0.07, D.h + 0.05, 0.06, F.white, { x: D.x1 + 0.03, y: D.h / 2, z: back + 0.02 }, 0.6), box(D.x1 - D.x0 + 0.14, 0.07, 0.06, F.white, { x: (D.x0 + D.x1) / 2, y: D.h + 0.04, z: back + 0.02 }, 0.6),
    // the window: two casements, a deep sill, the handle
    ...[W.z0, (W.z0 + W.z1) / 2, W.z1].map((z, i) => box(0.05, W.y1 - W.y0, i === 1 ? 0.09 : 0.06, F.white, { x: r - 0.01, y: (W.y0 + W.y1) / 2, z })),
    ...[W.y0, W.y0 + 0.86, W.y1].map((y, i) => box(0.05, i === 1 ? 0.05 : 0.07, W.z1 - W.z0, F.white, { x: r - 0.012, y, z: (W.z0 + W.z1) / 2 })),
    box(0.24, 0.035, W.z1 - W.z0 + 0.16, F.white, { x: r - 0.09, y: W.y0 - 0.03, z: (W.z0 + W.z1) / 2 }, 0.95),
    box(0.03, 0.09, 0.02, F.metal, { x: r - 0.05, y: 1.5, z: (W.z0 + W.z1) / 2 }), box(0.02, 0.02, 0.09, F.metal, { x: r - 0.07, y: 1.53, z: (W.z0 + W.z1) / 2 + 0.03 }),
    // the radiator under it and its pipes
    ...Array.from({ length: 13 }, (_, i) => rounded(0.11, 0.6, 0.065, 0.025, F.white, { x: r - 0.1, y: 0.5, z: W.z0 + 0.1 + i * 0.085 }, 0.75)),
    cyl(0.022, 0.022, h, 8, F.white, { x: r - 0.06, y: h / 2, z: back + 0.1 }, 0.72), cyl(0.022, 0.022, h, 8, F.white, { x: r - 0.13, y: h / 2, z: back + 0.07 }, 0.66),
    // a metal cabinet with binders on it
    box(0.62, 1.24, 0.42, F.metal, { x: 0.98, y: 0.62, z: back + 0.22 }, 0.8), plane(0.6, 1.22, F.drawers, { x: 0.98, y: 0.62, z: back + 0.435 }),
    ...[0.76, 0.84, 0.915, 1.01, 1.085].map((x, i) => box(0.066, 0.3, 0.24, F.cloth, { x, y: 1.39, z: back + 0.24, rz: i === 3 ? 0.12 : 0 }, ['#5d2c22', '#3c4a3a', '#6b6146', '#2f3a4c', '#5d2c22'][i])),
    plane(0.3, 0.44, F.calendar, { x: -0.36, y: 1.6, z: back + 0.012, rz: 0.015 }, 0.95),
    // on the walls: a diploma, a coat on a hook; by the window a switchboard list and a socket
    box(0.02, 0.34, 0.46, F.door, { x: l + 0.012, y: 1.68, z: -1.35 }, 0.8), plane(0.4, 0.28, F.white, { x: l + 0.024, y: 1.68, z: -1.35, ry: PI / 2 }, 1), plane(0.26, 0.02, F.plain, { x: l + 0.026, y: 1.75, z: -1.35, ry: PI / 2 }, '#5a2a22'), ...[1.69, 1.66, 1.63].map((y) => plane(0.3, 0.008, F.plain, { x: l + 0.026, y, z: -1.35, ry: PI / 2 }, '#6b6654')),
    box(0.02, 0.05, 0.3, F.door, { x: l + 0.012, y: 1.78, z: -2.3 }, 0.9), ...[-2.4, -2.2].map((z) => cyl(0.008, 0.008, 0.07, 6, F.metal, { x: l + 0.05, y: 1.77, z, rz: PI / 2 - 0.4 }, 0.8)),
    tube([[V(l + 0.09, 1.76, -2.4), 0.03, 0.05], [V(l + 0.11, 1.68, -2.4), 0.06, 0.1], [V(l + 0.12, 1.55, -2.4), 0.08, 0.15], [V(l + 0.12, 1.1, -2.4), 0.09, 0.17], [V(l + 0.12, 0.72, -2.4), 0.1, 0.23]], F.cloth, '#6a6756', { n: 18, lump: 0.16, turns: 2, shade: [0.5, 1, 0.8, 1, 0.65] }),
    ...[-0.17, 0.17].map((d) => tube([[V(l + 0.12, 1.66, -2.4 + d * 0.8), 0.05, 0.05], [V(l + 0.15, 1.5, -2.4 + d * 1.15), 0.055, 0.055], [V(l + 0.17, 1.15, -2.4 + d * 1.25), 0.05, 0.05], [V(l + 0.18, 1.02, -2.4 + d * 1.2), 0.055, 0.05]], F.cloth, '#615e4e', { n: 9, lump: 0.12, shade: [0.8, 1, 0.85, 0.7] })), tube([[V(l + 0.13, 1.73, -2.49), 0.028, 0.03], [V(l + 0.18, 1.7, -2.4), 0.03, 0.035], [V(l + 0.13, 1.73, -2.31), 0.028, 0.03]], F.cloth, '#4c493c', { n: 7, lump: 0.05 }), // its sleeves and collar
    // a shelf of tapes with their labels; by the window a board with papers
    box(0.17, 0.025, 1.3, F.door, { x: l + 0.085, y: 1.29, z: -1.2 }, 1), ...[-1.7, -0.7].map((z) => box(0.13, 0.1, 0.02, F.door, { x: l + 0.07, y: 1.235, z }, 0.6)),
    ...Array.from({ length: 30 }, (_, i) => i).filter((i) => ![7, 8, 19].includes(i)).flatMap((i) => { const z = -1.8 + i * 0.0405, lean = i === 9 || i === 20 ? 0.16 : 0, tall = 0.19 - [0, 0.004, 0, 0.03, 0.012, 0.002, 0.022][i % 7]; return [box(0.105, tall, 0.03, F.plain, { x: l + 0.075 + (i % 4) * 0.004, y: 1.302 + tall / 2, z: z + lean * 0.07, rx: lean }, ['#23211f', '#3a332c', '#2a3038', '#5a2f24', '#23211f', '#4d4a3a'][(i * 7) % 6]), plane(0.02, 0.1, F.plain, { x: l + 0.1285 + (i % 4) * 0.004, y: 1.302 + tall / 2, z: z + lean * 0.07, ry: PI / 2 }, ['#b8b09a', '#a69a7c', '#b8b09a', '#8f6a58'][(i * 3) % 4])]; }),
    box(0.02, 0.5, 0.68, F.door, { x: r - 0.01, y: 1.6, z: -0.5 }, 1.1), plane(0.63, 0.45, F.cloth, { x: r - 0.0215, y: 1.6, z: -0.5, ry: -PI / 2 }, '#7d5f3c'), plane(0.15, 0.2, F.white, { x: r - 0.023, y: 1.65, z: -0.3, ry: -PI / 2, rz: -0.06 }, 1), plane(0.12, 0.09, F.plain, { x: r - 0.023, y: 1.47, z: -0.34, ry: -PI / 2, rz: 0.1 }, '#b9a24e'), plane(0.1, 0.14, F.calendar, { x: r - 0.023, y: 1.5, z: -0.7, ry: -PI / 2, rz: 0.04 }, 0.8),
    plane(0.21, 0.297, F.white, { x: r - 0.023, y: 1.63, z: -0.56, ry: -PI / 2, rz: 0.02 }, 1.1), ...Array.from({ length: 9 }, (_, i) => plane(0.15 - (i % 3) * 0.02, 0.006, F.plain, { x: r - 0.025, y: 1.73 - i * 0.025, z: -0.56, ry: -PI / 2 }, '#55524a')),
    box(0.02, 0.08, 0.08, F.white, { x: r - 0.01, y: 0.95, z: -0.72 }, 1.1),
    // the fluorescent lamp: its housing (the tube shines by itself)
    box(0.16, 0.06, 1.24, F.white, { x: 0.1, y: h - 0.04, z: -1.7 }, 0.6),
    // a switch and its cable by the door
    box(0.075, 0.075, 0.02, F.white, { x: D.x1 + 0.16, y: 1.25, z: back + 0.01 }, 1.1), box(0.012, 1.4, 0.01, F.white, { x: D.x1 + 0.16, y: 1.98, z: back + 0.006 }, 0.8),
  ];
  return merge(parts.map(soft));
}

// A sheet of paper that has lain about: a little warped
const sheet = (w, h, cell, at, warp = 0.004, seed = 0, tint = 1) => { const g = new THREE.PlaneGeometry(w, h, 4, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(i * 1.7 + seed) + 1) * warp * (Math.abs(p.getX(i)) / w + Math.abs(p.getY(i)) / h)); g.computeVertexNormals(); return place(skin(g, cell, tint), { ...at, rx: -PI / 2 + (at.rx || 0) }); };

export const AT = { monitor: V(0, DESK, -0.98), keys: V(0.01, DESK, -0.6), radio: V(-0.6, DESK, -0.94), knob: V(-0.51, DESK + 0.195, -0.94), phone: V(0.7, DESK, -0.88), tray: V(0.3, DESK, -0.74), chart: V(-0.3, DESK + 0.012, -0.6), lamp: V(0.33, DESK, -1.03), head: V(0.25, 1.19, -0.9) };
export const SCREEN = { w: 0.285, h: 0.216, y: 0.225, z: -0.806 }; // the glass: its middle, y above the desk

function buildDesk(F) {
  const r = mulberry32(3), parts = [], add = (...g) => parts.push(...g), at = (p, o = {}) => ({ x: p.x + (o.x || 0), y: p.y + (o.y || 0), z: p.z + (o.z || 0), rx: o.rx, ry: o.ry, rz: o.rz });
  const beige = '#ecd596', y = DESK;
  add(place(skin(new THREE.PlaneGeometry(1.9, 0.86), F.top), { x: 0.02, y, z: -0.72, rx: -PI / 2 }), box(1.9, 0.035, 0.012, F.top, { x: 0.02, y: y - 0.018, z: -1.15 }, 0.5));
  for (const x of [-0.91, 0.95]) add(box(0.03, DESK - 0.02, 0.84, F.top, { x, y: (DESK - 0.02) / 2, z: -0.73 }, 0.42)); // the sides of the desk
  add(box(1.86, 0.5, 0.02, F.top, { x: 0.02, y: 0.45, z: -1.1 }, 0.3), box(1.9, 0.034, 0.012, F.top, { x: 0.02, y: y - 0.017, z: -0.292 }, 0.8), box(0.012, 0.034, 0.86, F.top, { x: 0.968, y: y - 0.017, z: -0.72 }, 0.7));
  // the monitor: a deep beige box, a sunken glass, buttons, a grille, the label of the inventory
  const m = AT.monitor, S = SCREEN, cy = y + S.y, fz = S.z + 0.012;
  add(rounded(0.385, 0.335, 0.12, 0.018, F.plastic, { x: 0, y: cy - 0.012, z: fz - 0.062 - 0.006 }, beige));
  const tail = new THREE.BoxGeometry(0.35, 0.3, 0.26); for (let i = 0, p = tail.attributes.position; i < p.count; i++) if (p.getZ(i) < 0) p.setXYZ(i, p.getX(i) * 0.66, p.getY(i) * 0.7 - 0.015, p.getZ(i)); tail.computeVertexNormals();
  add(place(skin(tail, F.plastic, '#b8ab88'), { x: 0, y: cy, z: fz - 0.25 }));
  for (const [w, h, x, dy, rz] of [[S.w + 0.03, 0.02, 0, S.h / 2 + 0.006, 0], [S.w + 0.03, 0.02, 0, -S.h / 2 - 0.006, PI], [S.h + 0.03, 0.02, S.w / 2 + 0.006, 0, -PI / 2], [S.h + 0.03, 0.02, -S.w / 2 - 0.006, 0, PI / 2]]) { // the slanted inner frame, in shadow
    const g = new THREE.PlaneGeometry(w, h), p = g.attributes.position; for (let i = 0; i < 2; i++) p.setZ(i + 2, -0.014); p.setX(2, p.getX(2) + 0.018); p.setX(3, p.getX(3) - 0.018); g.computeVertexNormals();
    add(place(skin(g, F.plastic, rz === 0 ? '#5f5743' : '#8a7f62'), { x, y: cy + dy, z: fz + 0.001, rz }));
  }
  add(...[0, 1, 2, 3].map((i) => rounded(0.016, 0.008, 0.006, 0.002, F.plastic, { x: 0.03 + i * 0.022, y: cy - 0.143, z: fz }, '#9d9172')), rounded(0.022, 0.014, 0.008, 0.003, F.plastic, { x: 0.146, y: cy - 0.143, z: fz }, '#a89b7a'));
  add(plane(0.05, 0.018, F.plain, { x: -0.13, y: cy - 0.143, z: fz + 0.0012 }, '#8d2f25'), plane(0.044, 0.005, F.plain, { x: -0.13, y: cy - 0.143, z: fz + 0.0018 }, '#e0d8c0'));
  add(plane(0.026, 0.036, F.plain, { x: -0.1755, y: cy - 0.055, z: fz + 0.0012, rz: 0.05 }, '#cfc7ad'), plane(0.026, 0.008, F.plain, { x: -0.1748, y: cy - 0.041, z: fz + 0.0016, rz: 0.05 }, '#8d2f25'), ...[0, 1, 2, 4, 5].map((i) => plane(0.002 + (i % 2) * 0.0014, 0.013, F.plain, { x: -0.184 + i * 0.0036, y: cy - 0.062, z: fz + 0.0016, rz: 0.05 }, '#2a2620'))); // the sticker of the inventory
  add(cyl(0.0052, 0.0052, 0.003, 10, F.plain, { x: 0.1755, y: cy - 0.075, z: fz + 0.001, rx: PI / 2 }, '#4a4432'), cyl(0.0036, 0.0036, 0.005, 10, F.plain, { x: 0.1755, y: cy - 0.075, z: fz + 0.001, rx: PI / 2 }, '#9dff7a')); // the lamp: it is on
  add(cyl(0.09, 0.105, 0.035, 18, F.plastic, { x: 0, y: y + 0.028, z: m.z + 0.02 }, '#a89b7a'), rounded(0.27, 0.022, 0.25, 0.01, F.plastic, { x: 0, y: y + 0.011, z: m.z + 0.02 }, '#b8ab88'));
  // the keyboard: every key by itself, so that the lamp finds its edges
  const K = AT.keys, tilt = 0.09, kb = [];
  kb.push(rounded(0.43, 0.022, 0.155, 0.008, F.plastic, { y: 0.012 }, '#bfb28e'));
  for (let row = 0; row < 5; row++) for (let i = 0; i < 18; i++) {
    if (i === 14) continue; const z = -0.052 + row * 0.025, x = -0.196 + i * 0.0225 + (i > 14 ? -0.004 : 0), space = row === 4 && i > 3 && i < 10;
    if (space && i !== 6) continue;
    const dark = i === 0 || i === 13 || (row === 0 && i % 4 === 1) || i > 16;
    kb.push(rounded(space ? 0.132 : 0.0195, 0.012, 0.021, 0.0035, F.plastic, { x: space ? x + 0.011 : x, y: 0.0255 + (r() - 0.5) * 0.0012, z }, dark ? '#7f7a68' : '#d6caa8'));
    if (!space) kb.push(place(skin(new THREE.PlaneGeometry(0.003 + r() * 0.003, 0.0045), F.plain, dark ? '#b3ac96' : '#6a6350'), { x: x - 0.003, y: 0.0327, z: z - 0.002, rx: -PI / 2 }));
  }
  add(...kb.map((g) => place(soft(g), { ...at(K), rx: tilt, ry: 0.05 })));
  // the radio, with the wheel for the volume on its top
  const R = AT.radio, ry = 0.2, turn = (g) => place(soft(g), { ...at(R), ry });
  add(turn(rounded(0.31, 0.175, 0.095, 0.012, F.plain, { y: 0.0885 }, '#3a2a1c')), turn(plane(0.296, 0.155, F.radio, { y: 0.0885, z: 0.0482 })), turn(cyl(0.0028, 0.0028, 0.24, 6, F.plain, { x: -0.17, y: 0.27, z: -0.03, rz: 0.6 }, '#9a9a98')), turn(cyl(0.004, 0.004, 0.016, 6, F.plain, { x: -0.238, y: 0.37, z: -0.03, rz: 0.6 }, '#c0c0bc')));
  add(...[0, 1].map((i) => cyl(0.019 - i * 0.004, 0.019 - i * 0.002, 0.012, 16, F.plain, { x: AT.knob.x, y: AT.knob.y - 0.012 + i * 0.008, z: AT.knob.z }, i ? '#2a231c' : '#1c1712'))); // the volume
  // the telephone (the handset and its cord lie apart), red as they were
  const P = AT.phone, red = '#8e2b20', tr = (g) => place(soft(g), { ...at(P), ry: -0.42 });
  const shell = new RoundedBoxGeometry(0.2, 0.085, 0.17, 3, 0.02); for (let i = 0, p = shell.attributes.position; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * 0.82, p.getY(i) * (p.getZ(i) > 0 ? 0.35 : 1.25), p.getZ(i) * 0.92); shell.computeVertexNormals();
  add(tr(place(skin(shell, F.plain, red), { y: 0.045 })), tr(place(skin(new THREE.CylinderGeometry(0.044, 0.05, 0.012, 24), F.plain, '#5e1a13'), { y: 0.083, z: 0.022, rx: 0.36 })), tr(place(skin(new THREE.CircleGeometry(0.043, 24), F.dial), { y: 0.0895, z: 0.0245, rx: DIAL.tilt })), tr(box(0.016, 0.0035, 0.004, F.plain, { x: Math.cos(DIAL.stop) * 0.036, y: 0.0935 + Math.sin(DIAL.stop) * 0.036 * Math.sin(0.36), z: 0.0255 - Math.sin(DIAL.stop) * 0.036 * Math.cos(0.36), ry: -0.44, rx: 0.36 }, '#c9c6bc')));
  for (const x of [-0.055, 0.055]) add(tr(rounded(0.022, 0.03, 0.05, 0.006, F.plain, { x, y: 0.105, z: -0.045 }, red)));
  // the mug and the coffee nobody finished
  const mug = [new THREE.LatheGeometry([[0, 0], [0.034, 0], [0.038, 0.01], [0.04, 0.09], [0.0375, 0.09], [0.035, 0.05]].map(([x, yy]) => new THREE.Vector2(x, yy)), 20)], M = V(-0.235, y, -0.775);
  { const g = mug[0], u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, Math.min(1, g.attributes.position.getY(i) / 0.09)); }
  add(soft(place(skin(mug[0], F.mug), { ...at(M), ry: 0.5 })), place(skin(new THREE.CircleGeometry(0.036, 18), F.coffee), { ...at(M, { y: 0.056 }), rx: -PI / 2 }), place(skin(new THREE.TorusGeometry(0.024, 0.0055, 6, 14, PI * 1.15), F.mug, 0.9), { ...at(M, { x: -0.04, y: 0.046, z: 0.012 }), rz: PI * 0.42, ry: 0.35 }));
  // the ashtray, full
  const A = AT.tray;
  add(place(skin(new THREE.LatheGeometry([[0, 0.006], [0.045, 0.008], [0.055, 0.03], [0.062, 0.032], [0.066, 0.026], [0.058, 0], [0, 0]].map(([x, yy]) => new THREE.Vector2(x, yy)), 22), F.plain, '#5a4a34'), at(A)), place(skin(new THREE.CircleGeometry(0.049, 16), F.ash), { ...at(A, { y: 0.016 }), rx: -PI / 2 }));
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, d = 0.008 + r() * 0.03, l = 0.022 + r() * 0.012; add(cyl(0.0042, 0.0042, l, 7, F.butt, { ...at(A, { x: Math.cos(a) * d, y: 0.021 + (i % 4) * 0.005, z: Math.sin(a) * d }), rz: PI / 2 + (r() - 0.5) * 0.7, ry: r() * 6.28 }, 0.55 + r() * 0.2)); }
  for (const a of [0.6, 2.7]) add(cyl(0.0042, 0.0042, 0.036, 7, F.butt, { ...at(A, { x: Math.cos(a) * 0.05, y: 0.035, z: Math.sin(a) * 0.05 }), rz: PI / 2 + 0.25, ry: -a }));
  // papers: the chart on the top, piles and folders
  const pile = (x, z, n, cell, w, h, ry0, spread = 0.12) => { for (let i = 0; i < n; i++) add(sheet(w, h, cell === 'folder' ? F.folder : F.sheet, { x: x + (r() - 0.5) * 0.02, y: y + 0.003 + i * (cell === 'folder' ? 0.011 : 0.0035), z: z + (r() - 0.5) * 0.02, ry: ry0 + (r() - 0.5) * spread }, 0.003, i, 0.8 + r() * 0.2)); };
  const slab = (x, z, w, d, h, y0, ryy, tint, cell = 'folder') => add(place(skin(new THREE.BoxGeometry(w, h, d), F.sheet, tint), { x, y: y0 + h / 2, z, ry: ryy }), sheet(w * 1.0, d * 1.0, F[cell], { x, y: y0 + h + 0.0008, z, ry: ryy }, 0.001, 1, 0.92)); // a folder: thick, with its lid
  [[0.014, 0.16, '#e0d8c0'], [0.004, 0.02, '#9c8350'], [0.011, 0.3, '#d8cdb0'], [0.003, 0.1, '#8a5a44'], [0.008, 0.2, '#e0d8c0'], [0.004, 0.27, '#76806c'], [0.012, 0.12, '#dcd2b8'], [0.003, 0.24, '#9c8350'], [0.007, 0.17, '#e0d8c0']].reduce((h, [t, a, tint], i) => { slab(-0.66 + (i % 2) * 0.015, -0.62 - (i % 3) * 0.006, 0.235, 0.32, t, h, a, tint); if (i % 2 === 0) add(sheet(0.21, 0.31, F.sheet, { x: -0.655, y: h + t + 0.003, z: -0.612, ry: a - 0.07 }, 0.001, i, 0.9)); return h + t + (i % 2 ? 0.001 : 0.005); }, y);
  slab(0.68, -0.56, 0.235, 0.32, 0.03, y, -0.3, '#a89d80'); slab(0.67, -0.57, 0.235, 0.32, 0.018, y + 0.031, -0.16, '#8f7a50'); slab(0.69, -0.565, 0.21, 0.297, 0.02, y + 0.05, -0.36, '#cfc9b6', 'sheet');
  pile(-0.36, -0.66, 4, 'sheet', 0.21, 0.297, 0.42, 0.3); add(...[[-0.62, 0.02], [0.1, -0.01], [-0.2, 0.01]].map(([ry, dx], i) => sheet(0.21, 0.297, F.sheet, { x: 0.69 + dx, y: y + 0.073 + i * 0.002, z: -0.57 + dx, ry }, 0.0008, i, 0.86 + i * 0.07)));
  add(sheet(0.21, 0.297, F.chart, { x: AT.chart.x, y: y + 0.021, z: AT.chart.z, ry: 0.16 }, 0.001, 2));
  add(place(skin(new THREE.CylinderGeometry(0.0042, 0.0042, 0.14, 6), F.plain, '#a3271b'), { x: -0.165, y: y + 0.006, z: -0.545, rz: PI / 2, ry: 0.9 })); // the red pen
  // the lamp: foot, arm, shade (inside it shines by itself: office.js)
  const L = AT.lamp, H = AT.head, el = V(0.43, 1.12, -1.09);
  add(cyl(0.075, 0.085, 0.022, 20, F.plain, at(L, { y: 0.011 }), '#2f3b33'));
  add(soft(tube([[V(L.x, y + 0.02, L.z), 0.007], [el, 0.009]], F.plain, '#3c4238', { n: 6, lump: 0 })), soft(tube([[el, 0.007], [V(H.x + 0.03, H.y + 0.06, H.z - 0.03), 0.009]], F.plain, '#3c4238', { n: 6, lump: 0 })), place(skin(new THREE.SphereGeometry(0.014, 8, 6), F.plain, '#77796f'), { x: el.x, y: el.y, z: el.z }));
  const shade = new THREE.LatheGeometry([[0.018, 0.075], [0.03, 0.07], [0.045, 0.045], [0.082, 0]].map(([x, yy]) => new THREE.Vector2(x, yy)), 20);
  add(place(skin(shade, F.plain, '#34463b'), { x: H.x, y: H.y - 0.01, z: H.z, rz: 0.22, rx: 0.12 }));
  // cables of the monitor and the lamp, behind everything
  add(soft(tube([[V(0.09, y + 0.12, -1.18), 0.006], [V(0.13, y + 0.02, -1.14), 0.006], [V(0.2, y + 0.005, -1.1), 0.006], [V(0.3, y + 0.005, -1.13), 0.006]], F.plain, '#24221e', { n: 5, lump: 0 })));
  return merge(parts.map((g) => soft(g)));
}
// The dark just under things, where no light gets: soft spots lying on the desk [x, z, width, depth, turn]
const buildContact = () => merge([[0, -0.96, 0.42, 0.42, 0], [0.01, -0.6, 0.52, 0.25, 0.05], [-0.6, -0.94, 0.42, 0.2, 0.2], [0.7, -0.88, 0.32, 0.3, -0.42], [-0.235, -0.775, 0.14, 0.14, 0], [0.3, -0.74, 0.2, 0.2, 0], [-0.66, -0.62, 0.36, 0.44, 0.12], [0.68, -0.56, 0.36, 0.44, -0.25], [-0.32, -0.62, 0.34, 0.42, 0.25], [0.33, -1.03, 0.25, 0.25, 0]].map(([x, z, w, d, ry]) => soft(new THREE.PlaneGeometry(w * 1.25, d * 1.25)).rotateX(-PI / 2).rotateY(ry).translate(x, DESK + 0.0012, z)));

// ---------- hands ----------
// Inside a hand: the wrist at the origin, y towards the fingertips, z = the back of the hand; side 1 = a right hand seen with its back to you
// and the fingers up has the thumb on the left (−x), −1 = a left hand. curl: how far every finger is bent at its three joints (radians), spread: sideways
const FINGERS = [[0.029, 0.086, [0.044, 0.027, 0.021], 0.0092], [0.0095, 0.091, [0.047, 0.031, 0.022], 0.0094], [-0.0105, 0.087, [0.044, 0.029, 0.021], 0.009], [-0.029, 0.078, [0.034, 0.021, 0.019], 0.0079]];
export function hand(cell, { side = 1, curl, spread = [0.05, 0, -0.04, -0.1], thumb = { at: [0.034, 0.03, -0.012], dir: [0.55, 0.75, -0.35], bend: [0.25, 0.5] }, tint = '#d8bca9', nails = '#ecd3c4', crease = 0.55 }) {
  const X = -side, parts = [], opt = { n: 9, lump: 0.012 };
  const palm = tube([[V(0, -0.05, 0), 0.0265, 0.019], [V(0, -0.012, 0), 0.0265, 0.0185], [V(X * 0.002, 0.02, 0.001), 0.034, 0.0185], [V(X * 0.002, 0.052, 0.002), 0.0405, 0.0165], [V(X * 0.001, 0.078, 0.001), 0.041, 0.0135], [V(0, 0.09, -0.002), 0.038, 0.0105]], cell, tint, { ...opt, n: 12, shade: [0.7, 0.85, 1, 1, 0.98, 0.85] });
  parts.push(palm);
  const finger = (base, dir, side0, segs, rad, bends, first) => {
    const pts = [base.clone().addScaledVector(dir, -0.012), base.clone()], rs = [rad * 0.98, rad * 1.1], sh = [0.8, 1]; let d = dir.clone(), p = base.clone();
    segs.forEach((len, i) => {
      d.applyAxisAngle(side0, bends[i]); const mid = p.clone().addScaledVector(d, len * 0.5); p = p.clone().addScaledVector(d, len);
      pts.push(mid, p.clone()); rs.push(rad * (0.93 - i * 0.07), rad * (i === segs.length - 1 ? 0.7 : 1.02 - i * 0.07)); sh.push(1.04, i === segs.length - 1 ? 1.04 : crease); // the skin over a joint is darker
    });
    parts.push(tube(pts.map((q, i) => [q, rs[i]]), cell, tint, { ...opt, shade: sh }));
    const back = d.clone().cross(side0).normalize(); // the nail, on the back of the last joint
    const N = new THREE.SphereGeometry(1, 8, 5), q = new THREE.Matrix4().makeBasis(side0.clone().normalize(), d.clone().normalize(), back.clone()).scale(V(rad * 0.62, rad * 0.95, rad * 0.22)).setPosition(p.clone().addScaledVector(d, -segs[segs.length - 1] * 0.3).addScaledVector(back, rad * (first ? 0.72 : 0.7)));
    parts.push(skin(N, cell, nails).applyMatrix4(q));
  };
  FINGERS.forEach(([x, y, segs, rad], i) => { const a = spread[i], dir = V(X * Math.sin(a), Math.cos(a), 0); finger(V(X * x, y, 0.001), dir, V(-1, 0, 0).applyAxisAngle(V(0, 0, 1), -X * a), segs, rad, curl[i], false); });
  { const { at, dir, bend } = thumb, d = V(X * dir[0], dir[1], dir[2]).normalize(), ax = V(0, 0, 1).cross(d).normalize().lerp(V(-X * 0, -0.2, 1).normalize(), 0.65).normalize(); parts.push(tube([[V(X * 0.012, 0.008, -0.004), 0.017, 0.0145], [V(X * at[0] * 0.8, at[1] * 0.85, at[2]), 0.0165, 0.0145], [V(X * at[0], at[1], at[2]).addScaledVector(d, 0.02), 0.0125]], cell, tint, { ...opt, shade: [0.85, 0.95, 1] })); finger(V(X * at[0], at[1], at[2]).addScaledVector(d, 0.016), d, ax.multiplyScalar(X), [0.03, 0.026], 0.0112, bend, true); }
  return parts.map(soft);
}

export const SMOKE = { at: V(-0.0215, 0.122, -0.002), dir: V(-0.3, 0.62, 0.8).normalize() }; // where a cigarette sits in the right hand (between two fingers) and where it points
// An arm of the player, from the elbow (−y) to the fingers: one skin with a bone in every joint, made with straight fingers; office.js bends them
export const THUMB = { at: V(0.033, 0.03, -0.014), dir: V(0.42, 0.8, -0.5).normalize(), base: 0.016, segs: [0.03, 0.026] };
const BONES = [null, ...FINGERS.flatMap((_, i) => [0, 1, 2].map((j) => [i, j])), [4, 0], [4, 1], 'sleeve']; // 0 = the wrist, then finger by finger, the thumb, last the sleeve: it bends at the wrist (print.js), straight for everybody else
export function buildArm(F, side) { // F: the pictures (cells); F.tint, F.nails, F.wool: other colours than in the office
  const X = -side, zero = [0, 0, 0], parts = hand(F.skin, { side, curl: [zero, zero, zero, zero], spread: zero.concat(0), thumb: { at: THUMB.at.toArray(), dir: [0.42, 0.8, -0.5], bend: [0, 0] }, tint: F.tint, nails: F.nails, crease: 0.8 });
  // every point belongs to the bone it lies along, at a joint half to each of the two; first: the bone of the first joint, till: how far from a joint both have a say
  const p = V(), bones = (g, from, dir, joints, first, till = 0.005) => {
    const a = g.attributes.position, n = a.count, I = new Uint8Array(n * 4), B = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const t = from ? p.fromBufferAttribute(a, i).sub(from).dot(dir) : 0; let bone = first, k = 1; if (joints) { bone = 0; k = 0; joints.forEach((J, j) => { const s = Math.min(1, Math.max(0, (t - J) / (2 * till) + 0.5)); if (s > 0) { bone = first + j; k = s; } }); } I.set([bone, bone === first || !bone ? 0 : bone - 1, 0, 0], i * 4); B.set([k, 1 - k, 0, 0], i * 4); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(B, 4)); return g;
  };
  const up = V(0, 1, 0), d = THUMB.dir.clone(), at = THUMB.at.clone(); d.x *= X; at.x *= X; const base = at.clone().addScaledVector(d, THUMB.base);
  bones(parts[0], null, null, null, 0);
  FINGERS.forEach(([x, y, segs], i) => { bones(parts[1 + i * 2], V(X * x, y, 0.001), up, [0, segs[0], segs[0] + segs[1]], 1 + i * 3); bones(parts[2 + i * 2], null, null, null, 3 + i * 3); });
  bones(parts[9], base, d, [0], 13, 0.014); bones(parts[10], base, d, [0, THUMB.segs[0]], 13); bones(parts[11], null, null, null, 14);
  const wool = F.wool || '#5b5f52', cuff = tube([[V(0, -0.075, 0), 0.036, 0.03], [V(0, -0.04, 0), 0.037, 0.031], [V(0, -0.022, 0), 0.035, 0.029], [V(0, -0.02, 0), 0.03, 0.024]], F.knit, wool, { n: 12, lump: 0.02, caps: [0, 0], shade: [0.9, 1, 1, 0.35] });
  const sleeve = tube([[V(0, -0.4, -0.02), 0.054, 0.052], [V(0.003, -0.31, -0.016), 0.052, 0.048], [V(-0.003, -0.23, -0.01), 0.049, 0.043], [V(0.002, -0.16, -0.004), 0.044, 0.038], [V(-0.002, -0.115, 0), 0.044, 0.038], [V(0, -0.08, 0), 0.039, 0.033], [V(0, -0.066, 0), 0.035, 0.029]], F.knit, wool, { n: 14, lump: 0.045, shade: [0.8, 0.9, 0.82, 1, 0.82, 1, 0.7], turns: 2 });
  return merge([...parts, ...[cuff, sleeve].map((g) => bones(soft(g), null, null, null, 15))]);
}
// How a hand holds something: 21 numbers (three joints of four fingers, how far they are spread, where the thumb points, its two joints), so that one grip can go over into another
export const grip = (curl, spread, dir, bend) => [...curl.flat(), ...spread, ...V(...dir).normalize().toArray(), ...bend];
export function makeArm(geometry, material, side) {
  const X = -side, bones = BONES.map(() => new THREE.Bone()), mesh = new THREE.SkinnedMesh(geometry, material), out = V(-1, 0, 0), z = V(0, 0, 1), q = new THREE.Quaternion(), to = V();
  BONES.forEach((b, i) => {
    if (!b) return mesh.add(bones[0]);
    if (b === 'sleeve') { bones[0].add(bones[i]); bones[i].position.copy(WRIST); return; }
    const [f, j] = b; (j ? bones[i - 1] : bones[0]).add(bones[i]);
    if (f < 4) j ? bones[i].position.set(0, FINGERS[f][2][j - 1], 0) : bones[i].position.set(X * FINGERS[f][0], FINGERS[f][1], 0.001);
    else { const d = THUMB.dir.clone(); d.x *= X; bones[i].position.copy(j ? d.multiplyScalar(THUMB.segs[0]) : d.multiplyScalar(THUMB.base).add(V(X * THUMB.at.x, THUMB.at.y, THUMB.at.z))); }
  });
  mesh.updateMatrixWorld(true); mesh.bind(new THREE.Skeleton(bones), new THREE.Matrix4()); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true;
  const d0 = THUMB.dir.clone(); d0.x *= X; const ax = V(0, 0, 1).cross(d0).normalize().lerp(V(0, -0.2, 1).normalize(), 0.65).normalize().multiplyScalar(X);
  return { mesh, set(g) {
    for (let f = 0; f < 4; f++) for (let j = 0; j < 3; j++) { const b = bones[1 + f * 3 + j].quaternion; if (j) b.setFromAxisAngle(out, g[f * 3 + j]); else b.setFromAxisAngle(z, -X * g[12 + f]).multiply(q.setFromAxisAngle(out, g[f * 3])); }
    bones[13].quaternion.setFromUnitVectors(d0, to.set(X * g[16], g[17], g[18]).normalize()).multiply(q.setFromAxisAngle(ax, g[19])); bones[14].quaternion.setFromAxisAngle(ax, g[20]);
  } };
}
// Where the tip of the forefinger is in a grip (its spread left out: small)
export function fingertip(side, g) { const [x, y, segs] = FINGERS[0], p = V(-side * x, y, 0.001); let a = 0; segs.forEach((len, j) => { a += g[j]; p.y += Math.cos(a) * len; p.z -= Math.sin(a) * len; }); return p; }
// An ordinary gas lighter from a kiosk, worn: its bottom at 0, y up, the wheel at the back (−z), the flame comes out at LIGHTER
export const LIGHTER = V(0, 0.078, 0.004);
export const buildLighter = (F) => { const c = '#2f6f63'; return merge([rounded(0.025, 0.06, 0.0125, 0.004, F.plastic, { y: 0.03 }, c), box(0.0256, 0.0015, 0.013, F.plain, { y: 0.052 }, '#8f8d84'), rounded(0.022, 0.017, 0.0115, 0.002, F.plain, { y: 0.0685, z: 0.0005 }, '#9b9a94'), box(0.012, 0.0008, 0.006, F.plain, { y: 0.0774, z: 0.003 }, '#141210'), place(skin(new THREE.CylinderGeometry(0.0042, 0.0042, 0.008, 10), F.plain, '#4a4844'), { y: 0.0755, z: -0.0045, rz: PI / 2 }), box(0.012, 0.003, 0.007, F.plain, { y: 0.066, z: -0.0085, rx: 0.3 }, '#a3301f'),
  plane(0.012, 0.022, F.plain, { x: 0.001, y: 0.026, z: 0.00635 }, '#c9c3ae'), plane(0.009, 0.003, F.plain, { x: 0.001, y: 0.03, z: 0.0065 }, '#8e2a20'), ...[[-0.006, 0.043, 0.7], [0.007, 0.01, -0.4], [-0.008, 0.014, 1.1]].map(([x, y, rz]) => plane(0.007, 0.0006, F.plain, { x, y, z: 0.0064, rz }, '#a9c0b4'))].map(soft)); }; // the rest of a label, scratches
// The disc that turns: ten holes, a cap in the middle; made lying in the x-y plane
function buildDisc(F) {
  const s = new THREE.Shape(); s.absarc(0, 0, 0.0405, 0, PI * 2); for (let n = 1; n <= 10; n++) { const a = DIAL.hole(n), h = new THREE.Path(); h.absarc(Math.cos(a) * DIAL.r, Math.sin(a) * DIAL.r, 0.0062, 0, PI * 2, true); s.holes.push(h); }
  return merge([place(skin(new THREE.ExtrudeGeometry(s, { depth: 0.0016, bevelEnabled: false, curveSegments: 7 }), F.plain, '#54170f'), {}), place(skin(new THREE.CylinderGeometry(0.0145, 0.0155, 0.0022, 18), F.plain, '#cfc6ae'), { z: 0.0022, rx: PI / 2 })].map(soft));
}
// The cord: a coil round a line through five points; lay it again whenever the receiver has moved. Plain numbers and arrays: it is done in every picture of a call
const CORD = { n: 336, turns: 56, r: 0.007, wire: 0.0029, sides: 3 }, ROUND = Array.from({ length: CORD.sides + 1 }, (_, k) => [Math.cos((k / CORD.sides) * PI * 2), Math.sin((k / CORD.sides) * PI * 2)]);
export function layCord(g, points) {
  const P = g.attributes.position.array, M = g.attributes.normal.array, n = CORD.n, last = points.length - 1, L = layCord.line;
  for (let i = 0; i <= n; i++) { // Catmull–Rom
    const u = (i / n) * last, k = Math.min(last - 1, Math.floor(u)), t = u - k, b = points[k], c = points[k + 1], a = points[k - 1] || b, d = points[k + 2] || c;
    for (let x = 0; x < 3; x++) { const [A, B, C, D] = x === 0 ? [a.x, b.x, c.x, d.x] : x === 1 ? [a.y, b.y, c.y, d.y] : [a.z, b.z, c.z, d.z], m = (C - A) / 2, o = (D - B) / 2; L[i * 3 + x] = B + t * (m + t * (3 * (C - B) - 2 * m - o + t * (2 * (B - C) + m + o))); }
  }
  for (let i = 0, v = 0; i <= n; i++) {
    const j = Math.min(i, n - 1) * 3; let tx = L[j + 3] - L[j], ty = L[j + 4] - L[j + 1], tz = L[j + 5] - L[j + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    const h = Math.hypot(tx, tz) || 1e-6, nx = -tz / h, nz = tx / h, bx = ty * nz, by = tz * nx - tx * nz, bz = -ty * nx, w = (i / n) * CORD.turns * PI * 2, c = Math.cos(w), q = Math.sin(w), x = nx * c + bx * q, y = by * q, z = nz * c + bz * q; // outwards from the line
    for (let k = 0; k <= CORD.sides; k++, v += 3) { const e = ROUND[k][0], f = ROUND[k][1]; M[v] = x * e + tx * f; M[v + 1] = y * e + ty * f; M[v + 2] = z * e + tz * f; P[v] = L[i * 3] + x * CORD.r + M[v] * CORD.wire; P[v + 1] = L[i * 3 + 1] + y * CORD.r + M[v + 1] * CORD.wire; P[v + 2] = L[i * 3 + 2] + z * CORD.r + M[v + 2] * CORD.wire; }
  }
  g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
}
layCord.line = new Float32Array((CORD.n + 1) * 3);
// The rest of his arm, one metre long: office.js puts it between the elbow and the shoulder, so that the sleeve never ends in the air
export const ELBOW = V(0, -0.4, -0.02), WRIST = V(0, -0.03, 0);
export const buildSleeve = (F) => merge([0, 1, 2, 3].map((i) => soft(tube([[V(0, -i / 4, 0), 0.054 + i * 0.006, 0.052 + i * 0.006], [V(0, -(i + 1) / 4, 0), 0.06 + i * 0.006, 0.058 + i * 0.006]], F.knit, F.wool || '#5b5f52', { n: 14, lump: 0, turns: 2, caps: [i ? 0 : 1, 0], shade: i ? [0.85, 0.85] : [0.8, 0.82, 0.85] })))); // in four pieces, so that the knit keeps its size

// ---------- the boss: a jacket, a tie, no face ----------
export const BOSS = { shoulder: V(0.178, 1.355, -0.012), upper: 0.29, fore: 0.27, neck: 1.5 };
function buildBoss(R, D) {
  const suit = '#57524c', dark = '#3b3733', P = [];
  const body = tube([[V(0, 0.62, 0), 0.2, 0.15], [V(0, 0.8, 0.005), 0.21, 0.165], [V(0, 0.98, 0.015), 0.215, 0.18], [V(0, 1.14, 0.012), 0.218, 0.165], [V(0, 1.28, 0.002), 0.222, 0.145], [V(0, 1.36, -0.006), 0.208, 0.125], [V(0, 1.42, -0.012), 0.16, 0.1], [V(0, 1.47, -0.014), 0.092, 0.078], [V(0, 1.49, -0.014), 0.07, 0.066]], R.cloth, suit, { n: 20, lump: 0.012, turns: 4, shade: [0.7, 0.85, 1, 1, 1, 1, 0.95, 0.8] });
  P.push(soft(body));
  const front = (x, y) => { const g = [[0.62, 0.2, 0.15, 0], [0.8, 0.21, 0.165, 0.005], [0.98, 0.215, 0.18, 0.015], [1.14, 0.218, 0.165, 0.012], [1.28, 0.222, 0.145, 0.002], [1.36, 0.208, 0.125, -0.006], [1.42, 0.16, 0.1, -0.012], [1.47, 0.092, 0.078, -0.014], [1.51, 0.07, 0.066, -0.014]]; let i = 0; while (i < g.length - 2 && g[i + 1][0] < y) i++; const k = Math.min(1, Math.max(0, (y - g[i][0]) / (g[i + 1][0] - g[i][0]))), m = (n) => g[i][n] + (g[i + 1][n] - g[i][n]) * k; return m(3) + m(2) * Math.sqrt(Math.max(0.05, 1 - (x / m(1)) ** 2)); };
  // a flat piece of cloth lying on the front of the body: rows of [y, x from, x to]
  const on = (rows, cell, tint, lift) => { const pts = []; for (let i = 0; i < rows.length - 1; i++) for (let k = 0; k < 4; k++) pts.push(rows[i].map((v, n) => v + ((rows[i + 1][n] - v) * k) / 4)); pts.push(rows[rows.length - 1]); return soft(net(pts.map(([y, a, b]) => Array.from({ length: 5 }, (_, k) => { const x = a + ((b - a) * k) / 4; return V(x, y, front(x, y) + lift); })), cell, tint, { flip: true })); };
  P.push(on([[1.09, -0.003, 0.003], [1.3, -0.058, 0.058], [1.44, -0.068, 0.068], [1.478, -0.05, 0.05]], R.plain, '#a9a596', 0.004)); // the shirt
  P.push(on([[1.08, -0.018, 0.018], [1.2, -0.03, 0.03], [1.42, -0.018, 0.018], [1.45, -0.022, 0.022], [1.475, -0.016, 0.016]], R.cloth, '#5e2320', 0.012)); // the tie
  for (const s of [-1, 1]) { // lapels and the edge of the jacket
    const q = (rows) => rows.map(([y, a, b]) => (s > 0 ? [y, a, b] : [y, -b, -a]));
    P.push(on(q([[1.06, -0.004, 0.01], [1.22, 0.026, 0.09], [1.33, 0.052, 0.128], [1.345, 0.055, 0.1], [1.36, 0.058, 0.118], [1.46, 0.075, 0.096], [1.5, 0.07, 0.08]]), R.cloth, dark, 0.013));
    P.push(soft(tube([[V(s * 0.062, 1.49, -0.005), 0.009, 0.022], [V(s * 0.048, 1.485, 0.038), 0.009, 0.02], [V(s * 0.018, 1.462, 0.068), 0.006, 0.014]], R.plain, '#b3ae9e', { n: 6, lump: 0 }))); // the collar of the shirt
  }
  P.push(on([[0.64, -0.006, 0.0], [1.06, -0.006, 0.0]], R.cloth, '#262320', 0.004));
  for (const y of [1.02, 0.9]) P.push(place(skin(new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 10), R.plain, '#7a7264'), { x: 0.012, y, z: front(0.012, y) + 0.004, rx: PI / 2 }));
  P.push(on([[1.255, 0.085, 0.15], [1.27, 0.083, 0.15]], R.cloth, dark, 0.006)); P.push(on([[1.262, 0.095, 0.142], [1.285, 0.1, 0.13]], R.plain, '#8f8a7c', 0.009)); // the breast pocket, a handkerchief
  P.push(soft(tube([[V(0, 1.44, -0.012), 0.06, 0.058], [V(0, 1.49, -0.008), 0.057, 0.058], [V(0, 1.54, -0.002), 0.0585, 0.064], [V(0, 1.57, 0.01), 0.066, 0.078]], R.plain, '#8d6753', { n: 14, lump: 0.02, shade: [0.55, 0.9, 0.7, 0.1] }))); // the neck, black under the jaw
  // his right arm hangs, the hand in the pocket
  P.push(soft(tube([[V(-0.165, 1.375, -0.01), 0.058, 0.066], [V(-0.215, 1.29, -0.012), 0.06, 0.064], [V(-0.243, 1.12, -0.015), 0.054, 0.058], [V(-0.25, 0.99, 0.01), 0.053, 0.053], [V(-0.212, 0.87, 0.09), 0.048, 0.048], [V(-0.165, 0.8, 0.135), 0.046, 0.04]], R.cloth, suit, { n: 12, lump: 0.03, shade: [0.95, 1, 0.9, 1, 0.85, 0.6] })));
  for (const s of [-1, 1]) P.push(soft(tube([[V(s * 0.095, 0.66, 0), 0.1, 0.11], [V(s * 0.1, 0.4, 0), 0.08, 0.09], [V(s * 0.1, 0.02, 0), 0.075, 0.085]], R.cloth, '#3a3632', { n: 10, lump: 0.02 })));
  const head = merge([tube([[V(0, 1.555, 0.004), 0.062, 0.072], [V(0, 1.575, 0.012), 0.069, 0.083], [V(0, 1.65, 0.008), 0.08, 0.1], [V(0, 1.73, 0), 0.078, 0.098], [V(0, 1.785, -0.005), 0.05, 0.065]], R.plain, '#ffffff', { n: 12, lump: 0.01 }), ...[-1, 1].map((s) => tube([[V(s * 0.08, 1.63, 0), 0.008, 0.015], [V(s * 0.086, 1.675, -0.004), 0.007, 0.018]], R.plain, '#ffffff', { n: 6, lump: 0 }))].map(soft));
  // the arm that turns up the radio: upper arm and forearm hang from their joints along −y
  const upper = soft(tube([[V(-0.02, 0.03, 0), 0.05], [V(0, -0.01, 0), 0.062], [V(0, -0.1, 0), 0.057], [V(0, -0.2, 0), 0.052], [V(0, -BOSS.upper, 0), 0.05]], R.cloth, suit, { n: 12, lump: 0.03, shade: [0.95, 1, 1, 0.88, 0.95] }));
  const fore = soft(tube([[V(0, 0.01, 0), 0.05], [V(0.003, -0.07, 0), 0.048, 0.046], [V(-0.002, -0.14, 0), 0.043], [V(0, -0.225, 0), 0.041, 0.036], [V(0, -0.235, 0), 0.036, 0.031]], R.cloth, suit, { n: 12, lump: 0.03, shade: [0.95, 0.85, 1, 0.95, 0.4] }));
  const cuff = soft(tube([[V(0, -0.225, 0), 0.0345, 0.0285], [V(0, -0.252, 0), 0.0345, 0.0285], [V(0, -0.253, 0), 0.029, 0.023]], R.plain, '#b5b1a2', { n: 12, lump: 0.01, caps: [0, 0], shade: [0.8, 1, 0.4] }));
  const skinny = hand(D.skin, { side: -1, tint: '#cfa58c', curl: [[0.5, 0.75, 0.4], [0.55, 0.8, 0.45], [0.6, 0.8, 0.5], [0.65, 0.85, 0.5]], spread: [0.1, 0.02, -0.05, -0.14], thumb: { at: [0.036, 0.03, -0.014], dir: [0.45, 0.7, -0.7], bend: [0.3, 0.4] } });
  // the signet ring: a gold band and a flat face with a dark sign, on the first joint of the ring finger
  const gold = '#e8b84a', rx = -0.0104, ry = 0.0985, rz = -0.0075;
  const sig = [place(skin(new THREE.TorusGeometry(0.0098, 0.0024, 7, 20), D.plain, gold), { x: rx, y: ry, z: rz, rx: PI / 2 - 0.6 }), place(skin(new THREE.CylinderGeometry(0.0078, 0.0092, 0.005, 10), D.plain, '#dcae4c'), { x: rx, y: ry + 0.0064, z: rz + 0.0093, rx: PI / 2 - 0.6 }), place(skin(new THREE.RingGeometry(0.0022, 0.0042, 4), D.plain, '#3a2408'), { x: rx, y: ry + 0.0081, z: rz + 0.0118, rx: -0.6 })];
  const palm = merge([...skinny, ...sig].map(soft)).scale(1, 1.16, 1);
  return { body: merge(P), head, upper, fore: merge([fore, cuff]), palm };
}

// the free lower corners of a note stand off
const curled = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 0.056, y = Math.max(0, 0.4 - p.getY(i) / 0.056) / 1.4; p.setZ(i, y * y * (0.01 + 0.012 * Math.max(0, x))); } g.computeVertexNormals(); return g; };

// ---------- all of it ----------
export function* makeOffice() {
  const roomAtlas = paintRoom(), deskAtlas = paintDesk(), [roomMap, roomGlow] = yield* roomAtlas.textures(), [deskMap, deskGlow] = yield* deskAtlas.textures(), R = roomAtlas.cells, D = deskAtlas.cells;
  roomGlow.dispose(); // nothing in the room's picture shines
  yield;
  const out = yield* outside(), glow = texture(canvas(64, 64, (g) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#ffffff'); d.addColorStop(0.25, '#8a8a8a'); d.addColorStop(0.6, '#262626'); d.addColorStop(1, '#000000'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); }).c, true);
  yield;
  const shadow = texture(canvas(64, 128, (g) => { // a man behind frosted glass, white where he covers the light
    g.fillStyle = '#ffffff'; 
    for (let i = 0; i < 9; i++) { // turned a little, one shoulder lower; drawn many times, further aside each time: dark in the middle, no edge (Safari has no ctx.filter)
      const a = i * 2.4, far = i * 0.42; g.globalAlpha = i ? 0.2 : 0.45; g.save(); g.translate(33 + Math.cos(a) * far - 3, 60 + Math.sin(a) * far * 1.3); g.rotate(-0.055); g.translate(-33, -60);
      g.beginPath(); g.ellipse(33, 27, 5, 7.6, 0.1, 0, 7); g.fill();
      g.beginPath(); g.moveTo(30.6, 31); g.lineTo(30.2, 43); g.quadraticCurveTo(26, 47.5, 15.5, 50.5); g.quadraticCurveTo(11.5, 53, 11, 62); g.lineTo(8.5, 92); g.lineTo(9, 128); g.lineTo(54, 128); g.lineTo(54.5, 94); g.lineTo(52, 65); g.quadraticCurveTo(51.5, 55, 47, 52.5); g.quadraticCurveTo(38, 49.5, 35.4, 44); g.lineTo(35.2, 31); g.fill(); g.restore();
    }
    g.globalAlpha = 1; { const d = g.createLinearGradient(0, 46, 0, 128); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,.22)'); g.fillStyle = d; g.fillRect(0, 0, 64, 128); } // fainter downwards: his coat stands further from the glass
    { const n = mulberry32(3); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${n() * 0.28})`; g.fillRect(n() * 64, n() * 128, 1, 1); } } // the bumps of the glass
  }).c, true);
  yield;
  const screen = canvas(512, 388, (g, w, h) => paintScreen(g, w, h, null, T.office.clock[0] * 3600)), screenMap = texture(screen.c, true);
  yield;
  const room = new THREE.MeshLambertMaterial({ map: roomMap, vertexColors: true }), desk = new THREE.MeshPhongMaterial({ map: deskMap, emissiveMap: deskGlow, emissive: 0xffffff, vertexColors: true, specular: 0x2a2620, shininess: 34, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }), flesh = new THREE.MeshLambertMaterial({ map: deskMap, vertexColors: true });
  yield;
  const roomGeometry = buildRoom(R); yield; const deskGeometry = buildDesk(D); yield;
  const geometry = { room: roomGeometry, desk: deskGeometry, contact: buildContact(), right: buildArm(D, 1), left: buildArm(D, -1), lighter: buildLighter(D), disc: buildDisc(D), sleeve: buildSleeve(D), ...Object.fromEntries(Object.entries(buildBoss(R, D)).map(([k, g]) => ['boss_' + k, g])),
    leaf: merge([box(DOOR.x1 - DOOR.x0, DOOR.h, 0.04, R.door, { x: (DOOR.x1 - DOOR.x0) / 2, y: DOOR.h / 2 }), box(0.03, 0.03, 0.1, R.metal, { x: 0.8, y: 1.02, z: 0.03 }), box(0.11, 0.022, 0.022, R.metal, { x: 0.755, y: 1.02, z: 0.075 }), box(0.045, 0.19, 0.012, R.metal, { x: 0.8, y: 0.98, z: 0.024 })].map(soft)),
    note: skin(curled(new THREE.PlaneGeometry(0.112, 0.112, 8, 8)), D.note),
    handset: merge([soft(tube([[V(-0.088, -0.004, 0), 0.017, 0.013], [V(-0.06, 0.016, 0), 0.0145, 0.012], [V(0, 0.026, 0), 0.0135, 0.0125], [V(0.06, 0.016, 0), 0.0145, 0.012], [V(0.088, -0.004, 0), 0.017, 0.013]], D.plain, '#96301f', { n: 10, lump: 0 })), ...[-0.086, 0.086].map((x) => cyl(0.0265, 0.023, 0.03, 16, D.plain, { x, y: -0.012 }, '#8b2a1c'))].map(soft)),
    cord: skin(new THREE.TubeGeometry(new THREE.LineCurve3(V(), V(0, 1, 0)), CORD.n, CORD.wire, CORD.sides), D.plain, '#6e2016') };
  yield;
  return { R, D, geometry, mats: { room, desk, flesh }, tex: { roomMap, deskMap, deskGlow, ...out, glow, shadow, screenMap }, screen,
    dispose() { for (const o of [...Object.values(geometry), room, desk, flesh, ...Object.values(this.tex)]) o.dispose(); } };
}
