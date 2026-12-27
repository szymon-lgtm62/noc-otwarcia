import { T } from './tuning.js';
import * as THREE from 'three';
import { PL } from './content/pl.js';

// Procedural textures painted on 2D canvases, packed into three 512×512 atlases:
//  - two wall atlases: 64×168 px cells = 1 m wide × 3.5 m tall wall faces
//  - floor atlas: 64×64 px cells = floors, ceilings and props
// Everything is seeded, so the hotel looks the same on every load.

const SIZE = 512;
const PX = 48;          // wall texture pixels per metre (vertically)
const WAIN = PX;               // wainscot height: 1 m

export function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rgba = (hex, a = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const pick = (r, arr) => arr[(r() * arr.length) | 0];

export class Atlas {
  constructor(cw, ch, seed) {
    Object.assign(this, { cw, ch, cols: (SIZE / cw) | 0, rows: (SIZE / ch) | 0, used: [], cells: {}, todo: [] });
    this.r = mulberry32(seed);
    [this.c, this.e] = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }));
    this.g = this.c.getContext('2d', { willReadFrequently: true }); // grain() reads all of it back: from the graphics chip that takes longer than the painting
    this.ge = this.e.getContext('2d');
    this.ge.fillStyle = '#000';
    this.ge.fillRect(0, 0, SIZE, SIZE);
  }

  // draw(g, w, h, r) paints the colour map, glow(...) the emissive (light) map; the painting itself waits for textures()
  add(name, draw, glow, gw = 1, gh = 1) {
    const { cols, rows, used } = this;
    let slot = -1;
    for (let y = 0; y + gh <= rows && slot < 0; y++)
      for (let x = 0; x + gw <= cols && slot < 0; x++) {
        let free = true;
        for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) if (used[(y + j) * cols + x + i]) free = false;
        if (free) slot = y * cols + x;
      }
    if (slot < 0) throw new Error('Texture atlas full: ' + name);
    const cx = slot % cols, cy = (slot / cols) | 0;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) used[(cy + j) * cols + cx + i] = true;
    const x = cx * this.cw, y = cy * this.ch, w = gw * this.cw, h = gh * this.ch;
    const paint = (g, fn) => {
      g.save();
      g.translate(x, y);
      g.beginPath();
      g.rect(0, 0, w, h);
      g.clip();
      fn(g, w, h, this.r);
      g.restore();
    };
    this.todo.push(() => { paint(this.g, draw); if (glow) paint(this.ge, glow); });
    const i = 0.5 / SIZE; // half-texel inset against bleeding between cells
    this.cells[name] = { u0: x / SIZE + i, u1: (x + w) / SIZE - i, v0: 1 - (y + h) / SIZE + i, v1: 1 - y / SIZE - i };
  }

  *textures() {
    for (const paint of this.todo.splice(0)) { paint(); yield; }
    yield* grain(this.g, this.r);
    return [this.c, this.e].map((cv) => {
      const t = new THREE.CanvasTexture(cv);
      t.magFilter = t.minFilter = THREE.NearestFilter;
      t.generateMipmaps = false;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    });
  }
}

// Per-pixel grain over the whole atlas: breaks up flat colours, very PS1
function* grain(g, r) {
  yield;
  const img = g.getImageData(0, 0, SIZE, SIZE), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (i % (SIZE * 64) === 0) yield;
    const k = 0.88 + r() * 0.24;
    d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
  yield;
  g.putImageData(img, 0, 0);
}

// ---------- painting helpers ----------
export function blotches(g, w, h, r, n, color, alpha, size) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = size * (0.3 + r());
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, rgba(color, alpha * (0.4 + r() * 0.6)));
    grd.addColorStop(1, rgba(color, 0));
    g.fillStyle = grd;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
}
export function streaks(g, w, h, r, n, color, alpha) {
  for (let i = 0; i < n; i++) {
    const x = (r() * w) | 0, y0 = r() * h * 0.3, len = h * (0.2 + r() * 0.6);
    const grd = g.createLinearGradient(0, y0, 0, y0 + len);
    grd.addColorStop(0, rgba(color, alpha));
    grd.addColorStop(1, rgba(color, 0));
    g.fillStyle = grd;
    g.fillRect(x, y0, 1 + ((r() * 2) | 0), len);
  }
}
function vgrad(g, w, y0, y1, color, a0, a1) {
  const grd = g.createLinearGradient(0, y0, 0, y1);
  grd.addColorStop(0, rgba(color, a0));
  grd.addColorStop(1, rgba(color, a1));
  g.fillStyle = grd;
  g.fillRect(0, y0, w, y1 - y0);
}
export function blob(g, cx, cy, rad, r, n = 11) {
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = rad * (0.5 + r() * 0.7);
    g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
  }
  g.closePath();
}
export function cracks(g, w, h, r, n, color, alpha) {
  g.strokeStyle = rgba(color, alpha);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    let x = r() * w, y = r() * h;
    g.beginPath();
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) g.lineTo((x += (r() - 0.5) * 16), (y += (r() - 0.5) * 16));
    g.stroke();
  }
}
function diamond(g, x, y, s) {
  g.beginPath();
  g.moveTo(x, y - s); g.lineTo(x + s * 0.7, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.7, y);
  g.closePath();
  g.fill();
}
function woodGrain(g, w, h, r, base, n = 14) {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    g.fillStyle = rgba(pick(r, ['#000000', '#ffffff']), 0.06 + r() * 0.08);
    g.fillRect(0, (r() * h) | 0, w, 1 + ((r() * 2) | 0));
  }
}

// ---------- walls ----------
const GOLD = '#c9a24a';
// Wooden wainscot, 1 m high, with a gilded rail on top and a thin one above the floor
function wainscot(g, w, h, color) {
  const top = h - WAIN;
  g.fillStyle = color;
  g.fillRect(0, top, w, WAIN);
  for (let x = 0; x < w; x += 32) { // two panels a metre
    g.strokeStyle = rgba('#000000', 0.55);
    g.strokeRect(x + 3.5, top + 7.5, 25, WAIN - 17);
    g.strokeStyle = rgba(GOLD, 0.35);
    g.strokeRect(x + 5.5, top + 9.5, 21, WAIN - 21);
  }
  g.fillStyle = GOLD;
  g.fillRect(0, top - 1, w, 3);
  g.fillRect(0, h - 3, w, 2);
  g.fillStyle = rgba('#000000', 0.6);
  g.fillRect(0, top + 2, w, 1);
}
// Striped wallpaper with little gold crowns, a gilded line under the ceiling
function wallpaper(g, w, h, { base, stripe, dado, motif = '#b8923c' }) {
  const b = h - WAIN;
  g.fillStyle = base;
  g.fillRect(0, 0, w, b);
  g.fillStyle = stripe;
  for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 14, b);
  g.fillStyle = rgba(motif, 0.6);
  for (let y = 12; y < b - 6; y += 18)
    for (let x = 23; x < w; x += 32)
      for (const [dx, dy, rx, ry, a] of [[0, 0, 2, 4.5, 0], [-4, 2, 1.5, 3, -0.6], [4, 2, 1.5, 3, 0.6]]) { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, a, 0, 7); g.fill(); }
  g.fillStyle = GOLD;
  g.fillRect(0, 0, w, 3);
  if (dado) wainscot(g, w, h, dado);
}
function concrete(g, w, h, r, color) {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 140; i++) { g.fillStyle = rgba(pick(r, ['#000000', '#000000', '#ffffff']), 0.05 + r() * 0.14); g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
}

const WALL_STYLES = {
  hall: (g, w, h) => wallpaper(g, w, h, { base: '#6e1626', stripe: '#571019', dado: '#3b1a12' }),       // burgundy and gold: ground floor and the whole hall
  green: (g, w, h) => wallpaper(g, w, h, { base: '#2c5a48', stripe: '#1f4436', dado: '#2e1d12' }),      // floor 1
  violet: (g, w, h) => wallpaper(g, w, h, { base: '#563468', stripe: '#432852', dado: '#20120c' }),     // floor 2, dark wood
  base: (g, w, h) => wallpaper(g, w, h, { base: '#7a6a48', stripe: '#685a3a', dado: '#4a2f1b' }),       // the room behind the reception
  soot(g, w, h, r) { // the burnt ballroom: what is left of the wallpaper, black flames going up
    wallpaper(g, w, h, { base: '#46302c', stripe: '#3a2826', motif: '#5a4a34' });
    g.fillStyle = rgba('#1c1614', 0.55);
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 9, '#0b0908', 0.8, 26);
    blotches(g, w, h, r, 4, '#6a5a4c', 0.35, 15);
    for (let i = 0; i < 3; i++) { // tongues of soot from the floor
      const x = r() * w, y = h * (0.1 + r() * 0.4), grd = g.createLinearGradient(0, h, 0, y);
      grd.addColorStop(0, rgba('#050403', 0.85));
      grd.addColorStop(1, rgba('#050403', 0));
      g.fillStyle = grd;
      g.beginPath(); g.moveTo(x - 20, h); g.quadraticCurveTo(x - 8, h * 0.6, x, y); g.quadraticCurveTo(x + 8, h * 0.6, x + 20, h); g.fill();
    }
    g.fillStyle = rgba('#6a5428', 0.4);
    g.fillRect(0, h - WAIN - 1, w, 2);
  },
  bar(g, w, h, r) { // dining room: brown wallpaper over boards
    wallpaper(g, w, h, { base: '#6b4a2a', stripe: '#5a3d22', dado: '#3b1f10' });
    blotches(g, w, h, r, 3, '#1a1008', 0.3, 14);
  },
  tiles(g, w, h, r) { // white tiles up to 2 m, dirty plaster above
    const top = h - 2 * PX, s = 16;
    g.fillStyle = '#77725f';
    g.fillRect(0, 0, w, top);
    g.fillStyle = '#56534a';
    g.fillRect(0, top, w, h - top);
    for (let y = top; y < h; y += s)
      for (let x = 0; x < w; x += s) {
        const missing = r() < 0.05;
        g.fillStyle = missing ? '#2e2c27' : pick(r, ['#aaa58f', '#a39e88', '#b0ab95']);
        g.fillRect(x + 1, y + 1, s - 2, s - 2);
        if (!missing && r() < 0.1) {
          g.strokeStyle = rgba('#3a3830', 0.8);
          g.beginPath();
          g.moveTo(x + 2 + r() * 12, y + 1);
          g.lineTo(x + 2 + r() * 12, y + s - 1);
          g.stroke();
        }
      }
    g.fillStyle = '#2f4a3c';
    g.fillRect(0, top, w, 4);
  },
  plaster(g, w, h, r) { // service stairs: whitewash over a PRL-style oil-paint dado
    concrete(g, w, h, r, '#8d8a80');
    const top = Math.round(h - 1.4 * PX);
    g.fillStyle = '#4a5248';
    g.fillRect(0, top, w, h - top);
    g.fillStyle = '#23291f';
    g.fillRect(0, top, w, 2);
    for (let k = 0; k < 6; k++) { g.fillStyle = '#74715f'; blob(g, r() * w, top + 4 + r() * (h - top - 8), 2 + r() * 3, r, 7); g.fill(); }
  },
  damp(g, w, h, r) { // cellar: wet plaster, mould creeping up from the floor
    concrete(g, w, h, r, '#7d7866');
    blotches(g, w, h, r, 6, '#3a3222', 0.55, 20);
    streaks(g, w, h, r, 6, '#2a2416', 0.55);
    vgrad(g, w, h * 0.5, h, '#1c2416', 0, 0.75);
    for (let k = 0; k < 24; k++) { g.fillStyle = rgba('#12180e', 0.5); g.fillRect(r() * w, h * (0.6 + r() * 0.4), 1 + r() * 3, 1 + r() * 2); }
  },
  bunker(g, w, h, r) { // raw concrete with the marks of the formwork
    concrete(g, w, h, r, '#6a6660');
    g.fillStyle = rgba('#000000', 0.35);
    for (let y = 20; y < h; y += 24) g.fillRect(0, y, w, 1);
    blotches(g, w, h, r, 4, '#2a2620', 0.5, 20);
    streaks(g, w, h, r, 3, '#3a2a1a', 0.4);
  },
  attic(g, w, h, r) { // upright boards
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = pick(r, ['#6e5236', '#63492f', '#785a3c']);
      g.fillRect(x, 0, 16, h);
      g.fillStyle = rgba('#000000', 0.7);
      g.fillRect(x, 0, 1, h);
      for (let k = 0; k < 6; k++) { g.fillStyle = rgba('#140b05', 0.4); g.fillRect((x + 2 + r() * 12) | 0, (r() * h) | 0, 1, (10 + r() * 30) | 0); }
    }
  },
};

function ageWall(g, w, h, r, damaged, tear = ['#5e5848', '#4e4a3e']) {
  const k = damaged ? 2 : 1;
  blotches(g, w, h, r, 4 * k, '#1a1208', 0.35, 14);
  streaks(g, w, h, r, 3 * k, '#22180c', 0.35);
  vgrad(g, w, h - 26, h, '#0c0906', 0, 0.45);
  if (damaged) {
    for (let i = 0; i < 2; i++) { // peeled wallpaper / fallen plaster
      const cx = 8 + r() * (w - 16), cy = 12 + r() * (h - WAIN - 34), rad = 7 + r() * 11;
      g.fillStyle = rgba('#000000', 0.4);
      blob(g, cx + 1, cy + 2, rad, r);
      g.fill();
      g.fillStyle = pick(r, tear);
      blob(g, cx, cy, rad, r);
      g.fill();
    }
    cracks(g, w, h, r, 2, '#0a0806', 0.6);
  }
}

function makeBoards(r) {
  return Array.from({ length: 3 + ((r() * 2) | 0) }, (_, i) => ({ y: 0.2 + i * 0.25 + (r() - 0.5) * 0.08, a: (r() - 0.5) * 0.5, c: pick(r, ['#5e4a30', '#4f3d26', '#6b5536']) }));
}
// from, to = metres above the floor; bars = an iron grille
function windowShape(g, w, h, glow, { boards, bars, from = 1, to = 2.7 } = {}) {
  const x = 11, ww = 42, y = Math.round(h - to * PX), hh = Math.round((to - from) * PX);
  if (!glow) {
    g.fillStyle = '#6a5426';
    g.fillRect(x - 3, y - 3, ww + 6, hh + 6);
    g.fillStyle = '#0b121b';
    g.fillRect(x, y, ww, hh);
    g.fillStyle = '#3a2a1c';
    g.fillRect(x - 5, y + hh + 1, ww + 10, 4);
  } else {
    const grd = g.createLinearGradient(0, y, 0, y + hh);
    grd.addColorStop(0, '#5a78a0');
    grd.addColorStop(1, '#2c3e58');
    g.fillStyle = grd;
    g.fillRect(x, y, ww, hh);
    for (let i = 0; i < 40; i++) { // dirt on the glass
      g.fillStyle = rgba('#000000', 0.3);
      g.fillRect(x + ((i * 37) % ww), y + ((i * 53) % hh), 2, 2);
    }
  }
  g.fillStyle = glow ? '#000' : '#1e140d';
  g.fillRect(x + ww / 2 - 1, y, 3, hh);
  g.fillRect(x, (y + hh * 0.4) | 0, ww, 3);
  if (bars) for (let k = 1; k < 6; k++) { g.fillStyle = glow ? '#000' : '#15120f'; g.fillRect(x + (ww * k) / 6 - 1, y - 2, 2, hh + 4); }
  for (const b of boards || []) {
    g.save();
    g.translate(w / 2, y + hh * b.y);
    g.rotate(b.a);
    g.fillStyle = glow ? '#000' : b.c;
    g.fillRect(-w * 0.55, -5, w * 1.1, 10);
    if (!glow) {
      g.fillStyle = rgba('#000000', 0.5);
      g.fillRect(-w * 0.55, 4, w * 1.1, 1);
      g.fillStyle = '#111';
      g.fillRect(-w * 0.4, -1, 2, 2);
      g.fillRect(w * 0.4, -1, 2, 2);
    }
    g.restore();
  }
}

// A door 2.2 m high over the whole width of a cell (what is above it is never seen: the leaf uses the lower part)
const DOOR_PX = Math.round(2.2 * PX);
function doorLeaf(g, w, h, r, color, line = '#000000') {
  const y = h - DOOR_PX;
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { g.fillStyle = rgba(pick(r, ['#000000', '#ffffff']), 0.03 + r() * 0.05); g.fillRect((r() * w) | 0, 0, 1 + r() * 2, h); }
  for (const [a, b] of [[0.06, 0.5], [0.57, 0.94]]) {
    g.strokeStyle = rgba('#000000', 0.5);
    g.strokeRect(9.5, y + DOOR_PX * a + 0.5, w - 19, DOOR_PX * (b - a));
    g.strokeStyle = rgba(line, 0.5);
    g.strokeRect(11.5, y + DOOR_PX * a + 2.5, w - 23, DOOR_PX * (b - a) - 4);
  }
}
const knob = (g, x, y, k = 3.5) => { g.fillStyle = '#3a2806'; g.beginPath(); g.arc(x, y + 1, k + 1, 0, 7); g.fill(); g.fillStyle = '#d8ac48'; g.beginPath(); g.arc(x, y, k, 0, 7); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(x - 2, y - 2, 2, 2); };

// What the fire did to a leaf: the leather has cracked into scales, its edges are charred, soot licks up from the floor and out of the gap in the middle
function burnt(g, w, h, r, k, inside) {
  g.save(); g.globalAlpha = k;
  for (let i = 0; i < 620; i++) { // scales, close together at the bottom, fewer higher up
    const u = r() ** 1.9, y = h - h * (inside ? 0.95 : 0.66) * u, x = r() * w, s = (3.4 - 2.2 * u) * (0.7 + r() * 0.6); g.fillStyle = pick(r, ['#0b0605', '#160a08', '#24100d', '#070403']); g.beginPath(); for (let a = 0; a < 5; a++) g.lineTo(x + Math.cos(a * 1.26 + i) * s * (0.7 + r() * 0.5), y + Math.sin(a * 1.26 + i) * s * 0.8 * (0.7 + r() * 0.5)); g.closePath(); g.fill();
    if (u < 0.4 && r() < 0.35) { g.strokeStyle = rgba(pick(r, ['#5a4036', '#6e665c', '#4a1c12']), 0.45); g.stroke(); }
  }
  for (let i = 0; i < 11; i++) { // tongues
    const x = (i + r()) * w / 11, top = h * (inside ? 0.05 + 0.3 * r() : 0.2 + 0.45 * r()), wd = 5 + r() * 8, q = g.createLinearGradient(0, top, 0, h); q.addColorStop(0, rgba('#050302', 0)); q.addColorStop(0.35, rgba('#050302', 0.75)); q.addColorStop(1, rgba('#050302', 0.95));
    g.fillStyle = q; g.beginPath(); g.moveTo(x - wd, h); g.quadraticCurveTo(x - wd * 0.8, (top + h) / 2, x + wd * 0.5 * (r() - 0.5), top); g.quadraticCurveTo(x + wd, (top + h) / 2, x + wd, h); g.fill();
  }
  for (const side of [0, 1]) for (let y = 0; y < h; y += 2) { // charred edges with a thin rim of ash
    const d = 3 + 6 * Math.abs(Math.sin(y * 0.13 + side * 2) * Math.sin(y * 0.047 + 1)) + r() * 2.5 + 7 * (y / h) ** 2; g.fillStyle = '#040302'; g.fillRect(side ? w - d : 0, y, d, 2); g.fillStyle = rgba(pick(r, ['#8c8478', '#6a5648', '#3a1a10']), 0.7); g.fillRect(side ? w - d - 1 : d, y, 1, 2);
  }
  g.restore();
}
// One leaf of the ballroom gates (2.5 × 3.5 m): wine leather, sooty from the floor up. The gold on it is geometry (dress.js).
function gateLeaf(g, w, h, r, inside) {
  g.fillStyle = '#7a1a2a';
  g.fillRect(0, 0, w, h);
  blotches(g, w, h, r, 10, '#1a0408', 0.4, 26);
  for (const [a, b] of [[0.25, 1.15], [1.4, 3.25]]) { g.fillStyle = rgba('#3a0a14', 0.55); g.fillRect(w * 0.1, h - b * PX, w * 0.78, (b - a) * PX); }
  vgrad(g, w, h * (inside ? 0.05 : 0.4), h, '#040302', 0, inside ? 1 : 0.85);
  if (T.gates.fire) burnt(g, w, h, r, T.gates.fire, inside);
  if (!inside) return;
  blotches(g, w, h, r, 10, '#050403', 0.8, 30);
  for (let i = 0; i < 17 + 12 * T.gates.fire; i++) { // small hands wiped the soot off, at a child's height, then slid down
    const x = 12 + r() * (w - 24), y = h - (0.55 + r() * 0.85) * PX, a = (r() - 0.5) * 0.9, s = 0.85 + r() * 0.3;
    g.save();
    g.translate(x, y); g.rotate(a); g.scale(s, s);
    g.fillStyle = T.gates.fire ? rgba('#c98a70', 0.6 + 0.35 * r()) : rgba('#a8705c', 0.85);
    g.beginPath(); g.ellipse(0, 0, 3.4, 3.2, 0, 0, 7); g.fill();
    for (let k = 0; k < 4; k++) g.fillRect(-3.4 + k * 2, -8 + (k === 0 || k === 3 ? 1.5 : 0), 1.3, 6);
    g.fillRect(3, -3, 3, 1.4);
    g.restore();
    if (r() < 0.5) { const len = 8 + r() * 20, grd = g.createLinearGradient(0, y, 0, y + len); grd.addColorStop(0, rgba('#8a5648', 0.6)); grd.addColorStop(1, rgba('#8a5648', 0)); g.fillStyle = grd; for (let k = 0; k < 4; k++) g.fillRect(x - 3 + k * 2, y + 2, 1, len); }
  }
}

function buildWallAtlases() {
  const A = new Atlas(64, 168, 101), B = new Atlas(64, 168, 303); // the rooms of the hotel; service rooms, cellar, attic, bunker
  const wall = (at, name, damaged, shape) => at.add(name + (shape ? shape.id : damaged ? '1' : '0'),
    (g, w, h, r) => { WALL_STYLES[name](g, w, h, r); if (shape) windowShape(g, w, h, false, shape); ageWall(g, w, h, r, damaged, name === 'soot' ? ['#2e2822', '#26211c'] : undefined); },
    shape && ((g, w, h) => windowShape(g, w, h, true, shape)));
  for (const name of ['hall', 'green', 'violet', 'base', 'soot', 'bar']) { wall(A, name, false); wall(A, name, true); }
  for (const name of ['tiles', 'plaster', 'damp', 'bunker', 'attic']) { wall(B, name, false); wall(B, name, true); }
  for (const name of ['hall', 'green', 'bar']) wall(A, name, false, { id: 'Win' });
  wall(A, 'hall', false, { id: 'Tall', from: 0.6, to: 2.95 }); // high over the front door
  { let boards; wall(A, 'bar', true, { id: 'Board', bars: true, get boards() { return (boards ??= makeBoards(A.r).slice(0, 2)); } }); } // chosen when the cell before it has been painted: the same boards every time
  A.add('gate', (g, w, h, r) => gateLeaf(g, w, h, r, false), null, 2);
  A.add('gateIn', (g, w, h, r) => gateLeaf(g, w, h, r, true), null, 2);
  A.add('door', (g, w, h, r) => { doorLeaf(g, w, h, r, '#4a1a14', GOLD); knob(g, w - 6, h - 1.05 * PX); ageWall(g, w, h, r, false); }); // front door, balcony
  A.add('room', (g, w, h, r) => { doorLeaf(g, w, h, r, '#8f8468'); blotches(g, w, h, r, 4, '#2a2010', 0.35, 14); }); // rooms: old cream paint
  A.add('sealed', (g, w, h, r) => { // the closed wing: a door behind crossed tape
    WALL_STYLES.green(g, w, h, r);
    g.save(); g.beginPath(); g.rect(5, h - DOOR_PX, w - 10, DOOR_PX); g.clip(); doorLeaf(g, w, h, r, '#3a2617', GOLD); g.restore();
    knob(g, w - 13, h - 1.05 * PX);
    for (const [a, b] of [[1.7, 0.7], [0.6, 1.6]]) { g.strokeStyle = '#c8c4b4'; g.lineWidth = 4; g.beginPath(); g.moveTo(1, h - a * PX); g.lineTo(w - 1, h - b * PX); g.stroke(); }
    g.lineWidth = 1;
    ageWall(g, w, h, r, false);
  });
  B.add('wardrobe', (g, w, h, r) => { doorLeaf(g, w, h, r, '#6e4e30'); knob(g, w - 6, h - 1.05 * PX); });
  B.add('boiler', (g, w, h, r) => { // the boiler room: sheet iron, two bars across, rust from the floor up
    doorLeaf(g, w, h, r, '#201d1b'); const y = h - DOOR_PX; g.fillStyle = '#25211e'; g.fillRect(1, y + 2, w - 2, DOOR_PX - 2);
    for (const k of [0.18, 0.5, 0.82]) { g.fillStyle = '#2b2723'; g.fillRect(2, y + DOOR_PX * k + 5, w - 4, 2); g.fillStyle = '#3a342e'; g.fillRect(2, y + DOOR_PX * k, w - 4, 5); for (let x = 6; x < w; x += 12) { g.fillStyle = '#12100e'; g.fillRect(x, y + DOOR_PX * k + 1, 2, 2); } }
    blotches(g, w, h, r, 14, '#6b3a1c', 0.4, 12); vgrad(g, w, h - 40, h, '#2a160a', 0, 0.7); g.fillStyle = '#4c463c'; g.fillRect(w - 14, h - 1.08 * PX, 10, 4);
  });
  B.add('delivery', (g, w, h, r) => { // kitchen: steel door on a chain
    WALL_STYLES.tiles(g, w, h, r); ageWall(g, w, h, r, true);
    const y = h - DOOR_PX, m = w / 2, c = h - PX;
    g.fillStyle = '#3d4642'; g.fillRect(3, y, w - 6, DOOR_PX);
    g.fillStyle = '#1a1e1c'; g.fillRect(m - 1, y, 2, DOOR_PX);
    for (const s of [-1, 1]) { g.fillStyle = '#20262a'; g.fillRect(m + s * 13 - 3, c - 11, 6, 24); g.fillStyle = '#99a19c'; g.fillRect(m + s * 13 - 1.5, c - 9, 3, 20); } // two handles…
    for (const [y0, sag] of [[c - 4, 1.5], [c + 5, 2.5]]) for (let i = -7; i <= 7; i++) { const x = m + i * 2.3, q = y0 + sag * (1 - (i / 7) ** 2); g.fillStyle = '#141715'; g.fillRect(x - 1.6, q - 1.6, 3.6, 4); g.fillStyle = i % 2 ? '#c8c4b4' : '#7d7a6e'; g.fillRect(x - 1.3, q - (i % 2 ? 1.3 : 0.6), 2.6, i % 2 ? 2.6 : 1.3); } // …with a chain twice round them
    g.strokeStyle = '#b9b5a6'; g.lineWidth = 1.6; g.beginPath(); g.arc(m, c + 13, 3, Math.PI, 0); g.stroke(); g.lineWidth = 1;
    g.fillStyle = '#9a8040'; g.fillRect(m - 5, c + 13, 10, 8); g.fillStyle = '#1c1608'; g.fillRect(m - 1, c + 15, 2, 4); // and a padlock
  });
  return [A, B];
}

// ---------- floors, ceilings, props ----------
// Hotel carpet: two gold diamonds a metre
function diamonds(g, w, h, color, line = '#b08d3a') {
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = line;
  g.lineWidth = 2;
  for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) {
    g.beginPath(); g.moveTo(x + 16, y + 3); g.lineTo(x + 29, y + 16); g.lineTo(x + 16, y + 29); g.lineTo(x + 3, y + 16); g.closePath(); g.stroke();
    g.fillRect(x + 14, y + 14, 4, 4);
  }
  g.lineWidth = 1;
}
function rough(g, w, h, r, color) { // concrete
  concrete(g, w, h, r, color);
  cracks(g, w, h, r, 2, '#1a1916', 0.25); // faint: in the cellar nothing on the floor may look like a trail
  blotches(g, w, h, r, 2, '#2a2218', 0.4, 16);
}
const FLOORS = {
  ballroom(g, w, h, r) { // brick-laid parquet, dull with soot
    for (let y = 0; y < h; y += 8)
      for (let x = (y / 8) % 2 ? -8 : 0; x < w; x += 16) {
        g.fillStyle = pick(r, ['#5a3c28', '#4b3222', '#432b1d', '#644430']);
        g.fillRect(x, y, 16, 8);
        g.fillStyle = rgba('#000000', 0.55);
        g.fillRect(x, y, 1, 8); g.fillRect(x, y + 7, 16, 1);
      }
    blotches(g, w, h, r, 4, '#080605', 0.5, 16);
  },
  green: (g, w, h) => diamonds(g, w, h, '#1f5340'),   // floor 1
  violet: (g, w, h) => diamonds(g, w, h, '#4e2d66'),  // floor 2
  red: (g, w, h) => diamonds(g, w, h, '#64121f'),     // cloakroom
  base: (g, w, h) => diamonds(g, w, h, '#6b4a22', '#a98842'),
  hall(g, w, h, r) { // worn marble checkerboard
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const dark = (i + j) % 2;
        g.fillStyle = dark ? '#2a1a1a' : '#cbbfa6';
        g.fillRect(i * 32, j * 32, 32, 32);
        g.strokeStyle = rgba(dark ? '#5a5650' : '#6d6656', 0.5);
        g.beginPath();
        g.moveTo(i * 32 + r() * 32, j * 32);
        g.quadraticCurveTo(i * 32 + r() * 32, j * 32 + r() * 32, i * 32 + r() * 32, j * 32 + 32);
        g.stroke();
      }
    g.fillStyle = rgba('#000000', 0.6);
    g.fillRect(0, 31, w, 1); g.fillRect(31, 0, 1, h); g.fillRect(0, 63, w, 1); g.fillRect(63, 0, 1, h);
    cracks(g, w, h, r, 1, '#000000', 0.6);
  },
  tiles(g, w, h, r) { // terracotta kitchen tiles
    g.fillStyle = '#2d221c';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8)
      for (let x = 0; x < w; x += 8) {
        g.fillStyle = r() < 0.03 ? '#1a1410' : pick(r, ['#74392a', '#6a3326', '#7d4330']);
        g.fillRect(x + 1, y + 1, 7, 7);
      }
  },
  bar(g, w, h, r) { // dark planks
    for (let x = 0; x < w; x += 10) {
      g.fillStyle = pick(r, ['#3b2717', '#34210f', '#41291a']);
      g.fillRect(x, 0, 10, h);
      g.fillStyle = rgba('#000000', 0.6);
      g.fillRect(x, 0, 1, h);
      const j = (r() * h) | 0;
      g.fillRect(x, j, 10, 1);
      g.fillStyle = '#1a1a1a';
      g.fillRect(x + 4, (j + 3) % h, 1, 1);
    }
  },
  plaster: (g, w, h, r) => rough(g, w, h, r, '#6b6861'),
  damp(g, w, h, r) { // wet cellar floor
    rough(g, w, h, r, '#5e5a4e');
    blotches(g, w, h, r, 3, '#14140e', 0.6, 20);
  },
  bunker: (g, w, h, r) => rough(g, w, h, r, '#55514b'),
  attic(g, w, h, r) { // wide old boards
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = pick(r, ['#7a5a3a', '#6a4c30', '#705234']);
      g.fillRect(x, 0, 16, h);
      g.fillStyle = rgba('#000000', 0.7);
      g.fillRect(x, 0, 1, h);
      const j = (r() * h) | 0;
      g.fillRect(x, j, 16, 1);
      g.fillStyle = '#1a1a1a';
      g.fillRect(x + 3, (j + 3) % h, 1, 1); g.fillRect(x + 12, (j + 3) % h, 1, 1);
    }
  },
};
function ageFloor(g, w, h, r) {
  blotches(g, w, h, r, 4, '#0d0a06', 0.45, 14);
  blotches(g, w, h, r, 2, '#9a927c', 0.12, 18); // dust
}
function moonGlow(g, w, h) {
  for (let k = 0; k < 4; k++) {
    g.fillStyle = rgba('#3a5070', 0.22);
    g.fillRect(12 - k * 2, 6 - k * 2, 40 + k * 4, 52 + k * 4);
  }
  g.fillStyle = '#000';
  g.fillRect(31, 4, 3, 56);
  g.fillRect(8, 26, 48, 3);
}
function ceiling(g, w, h, r, v) {
  g.fillStyle = '#5e5a50';
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = rgba('#000000', 0.2);
    g.fillRect(r() * w, r() * h, 1, 1);
  }
  if (v === 1) { // water stain rings
    const cx = 16 + r() * 32, cy = 16 + r() * 32;
    for (let k = 3; k > 0; k--) {
      g.fillStyle = rgba('#4a3a24', 0.3);
      blob(g, cx, cy, k * 9, r);
      g.fill();
      g.strokeStyle = rgba('#2e2214', 0.5);
      g.stroke();
    }
  }
  if (v === 2) { // fallen plaster, lath showing
    g.fillStyle = '#0c0a08';
    blob(g, 32, 32, 14, r);
    g.fill();
    g.fillStyle = '#3a2a1a';
    for (let y = 22; y < 44; y += 5) g.fillRect(20, y, 24, 2);
    cracks(g, w, h, r, 3, '#1a1612', 0.7);
  }
  blotches(g, w, h, r, 3, '#2a2016', 0.4, 18);
}

const PROPS = {
  sheet(g, w, h, r) {
    g.fillStyle = '#8e8a7e';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { // folds
      const x = r() * w;
      const grd = g.createLinearGradient(x - 4, 0, x + 4, 0);
      grd.addColorStop(0, rgba('#000000', 0));
      grd.addColorStop(0.5, rgba(pick(r, ['#000000', '#ffffff']), 0.15));
      grd.addColorStop(1, rgba('#000000', 0));
      g.fillStyle = grd;
      g.fillRect(x - 4, 0, 8, h);
    }
    blotches(g, w, h, r, 4, '#4a3a22', 0.35, 10);
  },
  cloth(g, w, h, r) {
    g.fillStyle = '#8a8270';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = rgba('#5a5244', 0.6);
    g.strokeRect(3.5, 3.5, w - 7, h - 7);
    blotches(g, w, h, r, 5, '#3a2a18', 0.35, 10);
  },
  wood: (g, w, h, r) => woodGrain(g, w, h, r, '#5a3a22'),
  darkWood: (g, w, h, r) => woodGrain(g, w, h, r, '#2e1d12'),
  leather(g, w, h, r) {
    g.fillStyle = '#4a1a18';
    g.fillRect(0, 0, w, h);
    cracks(g, w, h, r, 4, '#1a0806', 0.6);
  },
  metal(g, w, h, r) {
    g.fillStyle = '#5b605e';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = rgba('#ffffff', r() * 0.06); g.fillRect(0, y, w, 1); }
    blotches(g, w, h, r, 4, '#5a3a20', 0.6, 8);
  },
  iron(g, w, h, r) {
    g.fillStyle = '#1f1e1c';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 5, '#4a2a14', 0.5, 9);
  },
  brass(g, w, h, r) {
    g.fillStyle = '#7a6232';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 6, '#2d3a22', 0.5, 10);
  },
  runner(g, w, h, r) { // stair carpet: the gilded rod lies at the front edge of every step
    g.fillStyle = '#7e1422';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 3, '#0a0605', 0.4, 12);
    g.fillStyle = '#c9a24a';
    g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
    g.fillRect(0, h - 8, w, 8);
  },
  axis(g, w, h, r) { // the long red carpet from the front door to the gates (2 × 2 m), gold borders
    g.fillStyle = '#961828';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 3, '#c05048', 0.2, 16); // worn in the middle
    blotches(g, w, h, r, 4, '#2a0508', 0.4, 14);
    g.fillStyle = '#c9a24a';
    g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h);
  },
  gold(g, w, h, r) {
    g.fillStyle = '#d2a03a';
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 5, '#5a3c0c', 0.4, 12);
  },
  marble(g, w, h, r) {
    g.fillStyle = '#c8bda8';
    g.fillRect(0, 0, w, h);
    cracks(g, w, h, r, 4, '#8a7f6c', 0.5);
    blotches(g, w, h, r, 3, '#6a5e4a', 0.3, 16);
  },
  glass(g, w, h) { g.fillStyle = '#e4ecf4'; g.fillRect(0, 0, w, h); },
  tape(g, w, h) { // police tape, stretched: one cell = 1.2 m of it
    g.fillStyle = '#d8d8d0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c3f8f';
    g.fillRect(0, 0, 7, h);
    g.save(); g.translate(11, h * 0.8); g.scale(1, 4.4); g.font = 'bold 12px sans-serif'; g.fillText(PL.signs.police, 0, 0, w - 13); g.restore();
  },
  guard(g, w, h, r) { // the plate beside the door of the security room
    g.fillStyle = '#b9b19a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a2620'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#231f1a';
    g.save(); g.translate(7, h * 0.68); g.scale(1, 2.7); g.font = 'bold 13px sans-serif'; g.fillText(PL.signs.guard, 0, 0, w - 14); g.restore();
    blotches(g, w, h, r, 3, '#5a4a34', 0.35, 14);
  },
  paper(g, w, h, r) { // the front page of a newspaper
    g.fillStyle = '#c4baa0';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c1814';
    g.fillRect(4, 4, w - 8, 7);
    g.fillRect(4, 14, w - 8, 1);
    g.fillRect(8, 18, w - 16, 22);
    g.fillStyle = '#7a705e';
    for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(13 + k * 6.4, 30 + (k % 3) * 2, 2, 0, 7); g.fill(); } // children in a row
    g.fillStyle = '#4a4234';
    for (let y = 44; y < h - 4; y += 3) for (const x of [4, w / 2 + 2]) g.fillRect(x, y, w / 2 - 8 - r() * 6, 1);
  },
  portrait(g, w, h, r) { // a dark oil painting: somebody you cannot quite make out
    g.fillStyle = '#b08a36';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#5a4216';
    g.fillRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#17110c';
    g.fillRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#2c2018';
    g.beginPath(); g.ellipse(w / 2, h - 10, 17, 16, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#8a6e54';
    g.beginPath(); g.ellipse(w / 2, 27, 6.5, 8.5, 0, 0, 7); g.fill();
    g.fillStyle = '#120c08';
    g.fillRect(w / 2 - 4, 25, 3, 2); g.fillRect(w / 2 + 1, 25, 3, 2);
    blotches(g, w, h, r, 4, '#000000', 0.5, 12);
  },
  planks(g, w, h, r) {
    woodGrain(g, w, h, r, '#6b5235', 20);
    g.fillStyle = '#111';
    g.fillRect(4, h / 2, 2, 2);
    g.fillRect(w - 6, h / 2, 2, 2);
  },
  pages(g, w, h, r) { // open guest book
    g.fillStyle = '#b9ae8c';
    g.fillRect(0, 0, w, h);
    vgrad(g, w, 0, h, '#000000', 0, 0);
    g.fillStyle = rgba('#000000', 0.35);
    g.fillRect(w / 2 - 2, 0, 4, h);
    g.fillStyle = '#2a2018';
    for (let y = 6; y < h - 4; y += 5)
      for (const x0 of [4, w / 2 + 4]) {
        let x = x0;
        while (x < x0 + 22) { const l = 2 + r() * 5; g.fillRect(x, y, l, 1); x += l + 1 + r() * 2; }
      }
  },
  cabinet(g, w, h, r) {
    g.fillStyle = '#6a675a';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = rgba('#000000', 0.5);
    g.strokeRect(4.5, 8.5, w / 2 - 7, h - 14);
    g.strokeRect(w / 2 + 2.5, 8.5, w / 2 - 7, h - 14);
    g.fillStyle = '#2a2a28';
    g.fillRect(w / 2 - 6, h / 2, 2, 6);
    g.fillRect(w / 2 + 4, h / 2, 2, 6);
    blotches(g, w, h, r, 5, '#2a2010', 0.5, 10);
  },
  oven(g, w, h, r) {
    g.fillStyle = '#1e1d1b';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#2c2a27';
    g.fillRect(6, 12, w - 12, h - 18);
    g.fillStyle = '#7a6232';
    g.fillRect(10, 6, w - 20, 3);
    blotches(g, w, h, r, 5, '#4a2a14', 0.6, 8);
  },
  bottle(g, w, h) {
    g.fillStyle = '#1f3a26';
    g.fillRect(0, 0, w, h);
    g.fillStyle = rgba('#a0c0a0', 0.3);
    g.fillRect(w * 0.2, 0, 4, h);
    g.fillStyle = '#b8ad8a';
    g.fillRect(0, h * 0.45, w, h * 0.25);
  },
  curtain(g, w, h, r) { // heavy red velvet, folds and a gold fringe
    for (let x = 0; x < w; x++) {
      const k = 0.55 + 0.45 * Math.sin((x / w) * Math.PI * 6);
      g.fillStyle = `rgb(${(150 * k + 24) | 0},${(18 * k + 6) | 0},${(24 * k + 8) | 0})`;
      g.fillRect(x, 0, 1, h);
    }
    g.fillStyle = '#7a6232';
    g.fillRect(0, h - 5, w, 5);
    for (let x = 0; x < w; x += 3) g.fillRect(x, h - 5, 1, 5 + (x % 2) * 2);
    blotches(g, w, h, r, 5, '#000000', 0.35, 12);
    blotches(g, w, h, r, 3, '#6a5a4a', 0.2, 10); // dust
  },
  stage(g, w, h, r) { // worn stage boards
    for (let y = 0; y < h; y += 8) { g.fillStyle = pick(r, ['#4a3420', '#3f2c1a', '#523a24']); g.fillRect(0, y, w, 8); g.fillStyle = rgba('#000000', 0.5); g.fillRect(0, y + 7, w, 1); }
    blotches(g, w, h, r, 4, '#0a0705', 0.5, 12);
  },
  wax(g, w, h, r) {
    g.fillStyle = '#a59c80';
    g.fillRect(0, 0, w, h);
    streaks(g, w, h, r, 3, '#6a604a', 0.5);
  },
  keys(g, w, h, r) { // key board behind reception
    woodGrain(g, w, h, r, '#3a2616');
    g.strokeStyle = '#1e140c';
    g.strokeRect(1.5, 1.5, w - 3, h - 3);
    for (let row = 0; row < 3; row++)
      for (let c = 0; c < 6; c++) {
        const x = 6 + c * 10, y = 8 + row * 19;
        g.fillStyle = '#8a7238';
        g.fillRect(x, y, 2, 2);
        if (r() < 0.75) {
          g.fillRect(x, y + 2, 2, 6);
          g.fillStyle = '#c4b896';
          g.fillRect(x - 1, y + 8, 4, 6);
          g.fillStyle = '#6a1a18';
          g.fillRect(x - 1, y + 10, 4, 1);
        }
      }
  },
  clock(g, w, h) { // stopped at 23:58
    g.fillStyle = '#2a1a10';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c4b893';
    g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill();
    g.fillStyle = '#2a2018';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      g.fillRect(32 + Math.sin(a) * 22 - 1, 32 - Math.cos(a) * 22 - 1, 3, 3);
    }
    const hand = (a, len, wd) => {
      g.lineWidth = wd;
      g.strokeStyle = '#120c08';
      g.beginPath(); g.moveTo(32, 32); g.lineTo(32 + Math.sin(a) * len, 32 - Math.cos(a) * len); g.stroke();
    };
    hand(((11 + 58 / 60) / 12) * Math.PI * 2, 13, 3);
    hand((58 / 60) * Math.PI * 2, 20, 2);
    g.lineWidth = 1;
    g.strokeStyle = rgba('#ffffff', 0.35);
    g.beginPath(); g.moveTo(14, 20); g.lineTo(46, 48); g.stroke();
  },
};

// Things that shine in the dark: colour map and light map are painted by the same function
const LIT = {
  exit(g, w, h, r, glow) { // the emergency exit sign, still on its battery
    g.fillStyle = glow ? '#0e4a26' : '#0c2a18';
    g.fillRect(0, 0, w, h);
    g.fillStyle = glow ? '#6cc088' : '#8ab89a';
    g.save(); g.translate(5, h * 0.72); g.scale(1, 2.6); g.font = 'bold 15px sans-serif'; g.fillText(PL.signs.exit, 0, 0, w - 10); g.restore();
  },
  terminal(g, w, h, r, glow) { // the computer in the base: green letters
    g.fillStyle = glow ? '#04140a' : '#081a10';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#4be080';
    for (const [y, a, b] of [[6, 22, 10], [16, 10, 20], [23, 14, 26], [30, 14, 26], [37, 14, 26], [44, 14, 26], [54, 26, 3]]) { for (let x = 5; x < 5 + a; x += 3) g.fillRect(x, y, 2, 3); for (let x = 5 + a + 4; x < 5 + a + 4 + b; x += 3) g.fillRect(x, y, 2, 3); }
  },
  glass(g, w, h, r, glow) { // a screen that is off
    g.fillStyle = glow ? '#000' : '#141a1a';
    g.fillRect(0, 0, w, h);
    if (glow) return;
    g.fillStyle = '#2a3332';
    g.beginPath(); g.moveTo(w * 0.1, h * 0.1); g.lineTo(w * 0.45, h * 0.1); g.lineTo(w * 0.15, h * 0.7); g.fill(); // a pale reflection
  },
};

function buildFloorAtlas() {
  const A = new Atlas(64, 64, 202), moon = ['hall', 'green', 'bar']; // floors with a window over them
  for (const [name, paint] of Object.entries(FLOORS)) {
    A.add(name + '0', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); });
    A.add(name + '1', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); ageFloor(g, w, h, r); });
    if (moon.includes(name)) A.add(name + 'Moon', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); }, moonGlow);
  }
  for (let v = 0; v < 3; v++) A.add('ceiling' + v, (g, w, h, r) => ceiling(g, w, h, r, v));
  A.add('sootCeiling', (g, w, h, r) => { concrete(g, w, h, r, '#221d1a'); blotches(g, w, h, r, 5, '#000000', 0.7, 20); });
  A.add('roof', (g, w, h, r) => { woodGrain(g, w, h, r, '#4e3a26', 20); g.fillStyle = rgba('#000000', 0.7); for (let y = 0; y < h; y += 13) g.fillRect(0, y, w, 1); });
  for (const [name, paint] of Object.entries(PROPS)) A.add(name, paint);
  for (const [name, paint] of Object.entries(LIT)) A.add(name, (g, w, h, r) => paint(g, w, h, r, false), (g, w, h, r) => paint(g, w, h, r, true));
  return A;
}

// Cells of both wall atlases in one list; page = which of the two a cell is on
export function* buildAtlases() {
  const walls = buildWallAtlases(), floor = buildFloorAtlas(), cells = {};
  walls.forEach((A, page) => { for (const k in A.cells) cells[k] = { ...A.cells[k], page }; });
  const maps = []; for (const A of walls) maps.push(yield* A.textures());
  return { wall: { cells, maps }, floor: { cells: floor.cells, maps: yield* floor.textures() } };
}
