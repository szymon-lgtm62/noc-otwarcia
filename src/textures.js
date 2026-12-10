import * as THREE from 'three';
import { PL } from './content/pl.js';

// Procedural textures painted on 2D canvases, packed into two 512×512 atlases:
//  - wall atlas: 64×168 px cells = 1 m wide × 3 m tall wall faces
//  - floor atlas: 64×64 px cells = floors, ceilings and props
// Everything is seeded, so the hotel looks the same on every load.

const SIZE = 512;
export const PX = 56;          // wall texture pixels per metre (vertically)
const WAIN = PX;               // wainscot height: 1 m

export function mulberry32(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rgba = (hex, a = 1) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const pick = (r, arr) => arr[(r() * arr.length) | 0];

export class Atlas {
  constructor(cw, ch, seed) {
    Object.assign(this, { cw, ch, cols: (SIZE / cw) | 0, rows: (SIZE / ch) | 0, used: [], cells: {} });
    this.r = mulberry32(seed);
    [this.c, this.e] = [0, 1].map(() => Object.assign(document.createElement('canvas'), { width: SIZE, height: SIZE }));
    this.g = this.c.getContext('2d');
    this.ge = this.e.getContext('2d');
    this.ge.fillStyle = '#000';
    this.ge.fillRect(0, 0, SIZE, SIZE);
  }

  // draw(g, w, h, r) paints the colour map, glow(...) the emissive (light) map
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
    paint(this.g, draw);
    if (glow) paint(this.ge, glow);
    const i = 0.5 / SIZE; // half-texel inset against bleeding between cells
    this.cells[name] = { u0: x / SIZE + i, u1: (x + w) / SIZE - i, v0: 1 - (y + h) / SIZE + i, v1: 1 - y / SIZE - i };
  }

  textures() {
    grain(this.g, this.r);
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
function grain(g, r) {
  const img = g.getImageData(0, 0, SIZE, SIZE), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const k = 0.88 + r() * 0.24;
    d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
  g.putImageData(img, 0, 0);
}

// ---------- painting helpers ----------
function blotches(g, w, h, r, n, color, alpha, size) {
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = r() * h, s = size * (0.3 + r());
    const grd = g.createRadialGradient(x, y, 0, x, y, s);
    grd.addColorStop(0, rgba(color, alpha * (0.4 + r() * 0.6)));
    grd.addColorStop(1, rgba(color, 0));
    g.fillStyle = grd;
    g.fillRect(x - s, y - s, s * 2, s * 2);
  }
}
function streaks(g, w, h, r, n, color, alpha) {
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
function blob(g, cx, cy, rad, r, n = 11) {
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = rad * (0.5 + r() * 0.7);
    g.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
  }
  g.closePath();
}
function cracks(g, w, h, r, n, color, alpha) {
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
function wainscot(g, w, h, color = '#2c1c12') {
  const top = h - WAIN;
  g.fillStyle = color;
  g.fillRect(0, top, w, WAIN);
  g.strokeStyle = rgba('#000000', 0.5);
  g.strokeRect(6.5, top + 9.5, w - 13, WAIN - 20);
  g.strokeStyle = rgba('#7a5638', 0.3);
  g.strokeRect(7.5, top + 10.5, w - 15, WAIN - 22);
  g.fillStyle = '#4a3220';
  g.fillRect(0, top - 3, w, 4);
  g.fillStyle = rgba('#000000', 0.5);
  g.fillRect(0, top + 1, w, 1);
  g.fillStyle = '#160e09';
  g.fillRect(0, h - 6, w, 6);
}

const WALL_STYLES = {
  hall(g, w, h) { // faded burgundy damask over dark wainscot
    const b = h - WAIN;
    g.fillStyle = '#4b2328';
    g.fillRect(0, 0, w, b);
    for (let y = 4, row = 0; y < b; y += 16, row++)
      for (let x = (row & 1) * 8; x < w + 8; x += 16) {
        g.fillStyle = '#5f3035';
        diamond(g, x, y, 6);
        g.fillStyle = rgba('#8a6a38', 0.5);
        g.fillRect(x - 1, y - 1, 2, 2);
      }
    wainscot(g, w, h);
  },
  corridor(g, w, h) { // sage stripes
    const b = h - WAIN;
    g.fillStyle = '#3b4636';
    g.fillRect(0, 0, w, b);
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = '#46523f';
      g.fillRect(x, 0, 8, b);
      g.fillStyle = rgba('#9a8f58', 0.35);
      g.fillRect(x + 11, 0, 1, b);
    }
    wainscot(g, w, h, '#2a1d14');
  },
  bar(g, w, h, r) { // dark wood boards full height
    for (let x = 0; x < w; x += 16) {
      g.fillStyle = pick(r, ['#3a2416', '#33200f', '#402818']);
      g.fillRect(x, 0, 16, h);
      g.fillStyle = rgba('#000000', 0.55);
      g.fillRect(x, 0, 1, h);
      for (let k = 0; k < 6; k++) {
        g.fillStyle = rgba('#140b05', 0.4);
        g.fillRect((x + 2 + r() * 12) | 0, (r() * h) | 0, 1, (10 + r() * 30) | 0);
      }
    }
    g.fillStyle = '#22150b';
    g.fillRect(0, h - WAIN - 3, w, 5);
    g.fillRect(0, 0, w, 6);
    g.fillStyle = '#160e09';
    g.fillRect(0, h - 6, w, 6);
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
  plaster(g, w, h, r) { // PRL-style oil-paint dado + whitewash
    const top = Math.round(h - 1.5 * PX);
    g.fillStyle = '#86836f';
    g.fillRect(0, 0, w, top);
    g.fillStyle = '#2e3d33';
    g.fillRect(0, top, w, h - top);
    g.fillStyle = '#1b241f';
    g.fillRect(0, top, w, 2);
    for (let k = 0; k < 6; k++) {
      g.fillStyle = '#5f5c50';
      blob(g, r() * w, top + 4 + r() * (h - top - 8), 2 + r() * 3, r, 7);
      g.fill();
    }
  },
};

function ageWall(g, w, h, r, damaged) {
  const k = damaged ? 2 : 1;
  blotches(g, w, h, r, 5 * k, '#1a1208', 0.4, 14);
  streaks(g, w, h, r, 3 * k, '#22180c', 0.4);
  vgrad(g, w, 0, 16, '#000000', 0.5, 0);
  vgrad(g, w, h - 26, h, '#0c0906', 0, 0.55);
  if (damaged) {
    for (let i = 0; i < 2; i++) { // peeled wallpaper / fallen plaster
      const cx = 8 + r() * (w - 16), cy = 12 + r() * (h - WAIN - 34), rad = 7 + r() * 11;
      g.fillStyle = rgba('#000000', 0.4);
      blob(g, cx + 1, cy + 2, rad, r);
      g.fill();
      g.fillStyle = pick(r, ['#5e5848', '#4e4a3e']);
      blob(g, cx, cy, rad, r);
      g.fill();
    }
    cracks(g, w, h, r, 2, '#0a0806', 0.6);
  }
}

function makeBoards(r) {
  return Array.from({ length: 3 + ((r() * 2) | 0) }, (_, i) => ({ y: 0.2 + i * 0.25 + (r() - 0.5) * 0.08, a: (r() - 0.5) * 0.5, c: pick(r, ['#5e4a30', '#4f3d26', '#6b5536']) }));
}
function windowShape(g, w, h, boards, glow) {
  const x = 11, ww = 42, y = Math.round(h - 2.6 * PX), hh = Math.round(1.6 * PX);
  if (!glow) {
    g.fillStyle = '#1e140d';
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

function doorPanels(g, x, y, w, h, color) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
  g.strokeStyle = rgba('#000000', 0.55);
  g.strokeRect(x + 4.5, y + 5.5, w - 9, h * 0.42);
  g.strokeRect(x + 4.5, y + h * 0.52 + 0.5, w - 9, h * 0.42);
  g.strokeStyle = rgba('#a07a50', 0.2);
  g.strokeRect(x + 5.5, y + 6.5, w - 11, h * 0.42 - 2);
}

function buildWallAtlas() {
  const A = new Atlas(64, 168, 101);
  for (const [name, paint] of Object.entries(WALL_STYLES)) {
    A.add(name + '0', (g, w, h, r) => { paint(g, w, h, r); ageWall(g, w, h, r, false); });
    A.add(name + '1', (g, w, h, r) => { paint(g, w, h, r); ageWall(g, w, h, r, true); });
    A.add(name + 'Win', (g, w, h, r) => { paint(g, w, h, r); windowShape(g, w, h, null, false); ageWall(g, w, h, r, false); },
      (g, w, h) => windowShape(g, w, h, null, true));
    const boards = makeBoards(A.r);
    A.add(name + 'Board', (g, w, h, r) => { paint(g, w, h, r); windowShape(g, w, h, boards, false); ageWall(g, w, h, r, true); },
      (g, w, h) => windowShape(g, w, h, boards, true));
  }
  // Heavy wooden door (entrance, basement)
  A.add('door', (g, w, h, r) => {
    woodGrain(g, w, h, r, '#24170f');
    const top = Math.round(h - 2.3 * PX);
    doorPanels(g, 5, top, w - 10, h - top, '#3a2617');
    g.fillStyle = '#0d0f12';
    g.fillRect(9, 10, w - 18, top - 20);
    g.fillStyle = '#24170f';
    g.fillRect(w / 2 - 1, 10, 2, top - 20);
    g.fillStyle = '#8a7238';
    g.fillRect(w - 15, h - 1.1 * PX, 4, 7);
    g.fillStyle = '#000';
    g.fillRect(w - 14, h - 1.1 * PX + 10, 2, 4);
    ageWall(g, w, h, r, false);
  });
  // Ballroom: ornate double door with a chain and padlock
  A.add('ballroom', (g, w, h, r) => {
    WALL_STYLES.hall(g, w, h, r);
    const top = Math.round(h - 2.7 * PX);
    g.fillStyle = '#7a6534';
    g.fillRect(1, top - 6, w - 2, h - top + 6);
    g.fillStyle = '#4a161a';
    g.fillRect(4, top, w - 8, h - top);
    g.fillStyle = '#1e0a0b';
    g.fillRect(w / 2 - 1, top, 2, h - top);
    for (const cx of [w * 0.28, w * 0.72]) { // tall narrow glass panes
      g.fillStyle = '#7a6534';
      g.fillRect(cx - 6, top + 10, 12, 1.1 * PX);
      g.fillStyle = '#07080b';
      g.fillRect(cx - 4, top + 12, 8, 1.1 * PX - 4);
    }
    const hy = h - 1.05 * PX;
    g.fillStyle = '#9a8040';
    g.fillRect(w / 2 - 7, hy - 8, 3, 16);
    g.fillRect(w / 2 + 4, hy - 8, 3, 16);
    g.strokeStyle = '#77756e';
    g.lineWidth = 2;
    for (let i = -6; i <= 6; i++) {
      g.beginPath(); g.ellipse(w / 2 + i * 3.4, hy + Math.abs(i) * 1.6 - 4, 2.4, 1.6, 0, 0, 7); g.stroke();
    }
    g.fillStyle = '#5a4a2a';
    g.fillRect(w / 2 - 4, hy + 6, 8, 8);
    g.strokeStyle = '#5a4a2a';
    g.beginPath(); g.arc(w / 2, hy + 6, 3, Math.PI, 0); g.stroke();
    g.lineWidth = 1;
    g.fillStyle = '#7a6534';
    g.beginPath(); g.moveTo(0, top - 6); g.lineTo(w / 2, top - 20); g.lineTo(w, top - 6); g.fill();
    ageWall(g, w, h, r, false);
  });
  A.add('ballroomSide', (g, w, h, r) => {
    WALL_STYLES.hall(g, w, h, r);
    g.fillStyle = '#6e5a32';
    g.fillRect(22, 0, 20, h);
    g.fillStyle = '#4b2328';
    g.fillRect(25, 10, 14, h - WAIN - 20);
    g.fillStyle = '#6e5a32';
    g.fillRect(18, h - WAIN - 6, 28, 6);
    ageWall(g, w, h, r, false);
  });
  A.add('elevator', (g, w, h, r) => {
    WALL_STYLES.hall(g, w, h, r);
    const top = Math.round(h - 2.35 * PX);
    g.fillStyle = '#2b302e';
    g.fillRect(3, top - 4, w - 6, h - top + 4);
    g.fillStyle = '#4d5752';
    g.fillRect(6, top, w - 12, h - top);
    g.fillStyle = '#1a1e1c';
    g.fillRect(w / 2 - 1, top, 2, h - top);
    for (let i = 0; i < 10; i++) {
      g.fillStyle = rgba('#a0a8a0', 0.25);
      g.fillRect(6 + r() * (w - 12), top + r() * (h - top), 1 + r() * 8, 1);
    }
    g.fillStyle = '#8a7238';
    g.beginPath(); g.arc(w / 2, top - 8, 9, Math.PI, 0); g.fill();
    g.strokeStyle = '#1a1208';
    g.beginPath(); g.moveTo(w / 2, top - 8); g.lineTo(w / 2 - 6, top - 13); g.stroke();
    g.fillStyle = '#c9c2a8'; // handwritten "out of order" note
    g.fillRect(w / 2 - 11, h - 1.6 * PX, 22, 16);
    g.fillStyle = '#2a2018';
    for (let i = 0; i < 3; i++) g.fillRect(w / 2 - 8 + (i % 2) * 2, h - 1.6 * PX + 3 + i * 4, 15 - i * 3, 1);
    ageWall(g, w, h, r, true);
  });
  return A;
}

// ---------- floors, ceilings, props ----------
const FLOORS = {
  ballroom(g, w, h, r) { // polished herringbone with an inlaid border, gone dull
    g.fillStyle = '#2a1a10';
    g.fillRect(0, 0, w, h);
    for (let y = -16; y < h + 16; y += 8)
      for (let x = 0; x < w; x += 16) {
        g.fillStyle = pick(r, ['#5e3c22', '#553620', '#684428']);
        g.save(); g.translate(x + ((y / 8) % 2 ? 8 : 0), y); g.rotate(0.785); g.fillRect(0, 0, 14, 5); g.restore();
      }
    g.strokeStyle = rgba('#8a6a3a', 0.5);
    g.strokeRect(2.5, 2.5, w - 5, h - 5);
    blotches(g, w, h, r, 2, '#c0a070', 0.1, 20); // old polish sheen
  },
  corridor(g, w, h, r) { // parquet
    for (let y = 0; y < h; y += 8) {
      let x = -((r() * 24) | 0);
      while (x < w) {
        const len = (16 + r() * 24) | 0;
        g.fillStyle = pick(r, ['#5a3a21', '#4f331d', '#634127', '#47301c']);
        g.fillRect(x, y, len, 8);
        g.fillStyle = rgba('#000000', 0.5);
        g.fillRect(x, y, 1, 8);
        x += len;
      }
      g.fillStyle = rgba('#000000', 0.5);
      g.fillRect(0, y + 7, w, 1);
    }
  },
  hall(g, w, h, r) { // worn marble checkerboard
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        const dark = (i + j) % 2;
        g.fillStyle = dark ? '#211f1c' : '#b1a991';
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
  carpet(g, w, h, r) { // worn hotel carpet runner
    g.fillStyle = '#3e1517';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16)
      for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) { g.fillStyle = '#4e2220'; diamond(g, x, y, 5); }
    g.fillStyle = '#6a5228';
    g.fillRect(3, 0, 2, h);
    g.fillRect(w - 5, 0, 2, h);
    blotches(g, w, h, r, 3, '#7a5a48', 0.25, 14); // worn path
    blotches(g, w, h, r, 3, '#0a0605', 0.5, 10);
  },
  plaster(g, w, h, r) { // cracked concrete
    g.fillStyle = '#4d4b45';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = rgba(pick(r, ['#000000', '#8a877c']), 0.3);
      g.fillRect(r() * w, r() * h, 1, 1);
    }
    cracks(g, w, h, r, 2, '#1a1916', 0.7);
    blotches(g, w, h, r, 2, '#2a2218', 0.5, 16);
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
  column(g, w, h, r) {
    g.fillStyle = '#8b8473';
    g.fillRect(0, 0, w, h);
    for (let x = 4; x < w; x += 8) { g.fillStyle = rgba('#000000', 0.25); g.fillRect(x, 0, 2, h); }
    blotches(g, w, h, r, 4, '#2a2016', 0.4, 12);
    streaks(g, w, h, r, 2, '#2a2016', 0.3);
  },
  runner(g, w, h, r) { // stair carpet runner
    woodGrain(g, w, h, r, '#3b2617');
    g.fillStyle = '#5a1a1c';
    g.fillRect(10, 0, 44, h);
    g.fillStyle = '#7a6232';
    g.fillRect(13, 0, 2, h);
    g.fillRect(49, 0, 2, h);
    blotches(g, w, h, r, 3, '#8a4a40', 0.25, 12);
    blotches(g, w, h, r, 3, '#0a0605', 0.5, 10);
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
      g.fillStyle = `rgb(${(70 * k + 20) | 0},${(12 * k + 6) | 0},${(14 * k + 8) | 0})`;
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
  poster(g, w, h, r) { // "Cyrk Nocy" — our own design
    g.fillStyle = '#a48c5e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#5b1a19';
    g.fillRect(0, 0, w, 50);
    g.textAlign = 'center';
    g.fillStyle = '#e0cfa0';
    g.font = 'bold 19px serif';
    g.fillText(PL.poster.title, w / 2, 24);
    g.font = 'bold 10px sans-serif';
    g.fillText(PL.poster.subtitle, w / 2, 42);
    // clown: pointed hat, chalk-white face, diamond eyes, thin smile, ruff
    const cx = w / 2, cy = 104;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#d8c8a0' : '#7a1c1a';
      g.beginPath(); g.moveTo(cx - 20 + i * 5, cy - 22 + i * -7); g.lineTo(cx + 20 - i * 5, cy - 22 + i * -7); g.lineTo(cx, cy - 56); g.fill();
    }
    g.fillStyle = '#e8e2cc';
    g.beginPath(); g.arc(cx, cy - 57, 4, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, cy, 20, 25, 0, 0, 7); g.fill();
    g.fillStyle = '#0d0b0a';
    diamond(g, cx - 8, cy - 4, 6);
    diamond(g, cx + 8, cy - 4, 6);
    g.fillRect(cx - 8.5, cy - 14, 1, 20);
    g.fillRect(cx + 7.5, cy - 14, 1, 20);
    g.strokeStyle = '#8a1c1a';
    g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy + 4, 11, 0.25, Math.PI - 0.25); g.stroke();
    g.lineWidth = 1;
    g.fillStyle = '#e0d6b8';
    g.beginPath();
    for (let i = 0; i <= 12; i++) g.lineTo(cx - 30 + i * 5, cy + 26 + (i % 2) * 9);
    g.lineTo(cx + 30, cy + 40); g.lineTo(cx - 30, cy + 40);
    g.fill();
    g.strokeStyle = '#3a2a1a';
    g.stroke();
    g.fillStyle = '#5b1a19';
    g.font = 'bold 17px serif';
    g.fillText(PL.poster.date, w / 2, 164);
    g.font = '8px sans-serif';
    g.fillText(PL.poster.place, w / 2, 178);
    // age: fade, stains, creases, torn corner
    g.fillStyle = rgba('#3a2a14', 0.18);
    g.fillRect(0, 0, w, h);
    blotches(g, w, h, r, 6, '#3a2410', 0.4, 22);
    g.fillStyle = rgba('#ffffff', 0.12);
    g.fillRect(0, h / 3, w, 1);
    g.fillRect(0, (2 * h) / 3, w, 1);
    g.fillStyle = '#100c08';
    g.beginPath(); g.moveTo(w, h - 34); g.lineTo(w, h); g.lineTo(w - 40, h); g.lineTo(w - 22, h - 14); g.fill();
  },
};

function buildFloorAtlas() {
  const A = new Atlas(64, 64, 202);
  for (const [name, paint] of Object.entries(FLOORS)) {
    A.add(name + '0', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); });
    A.add(name + '1', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); ageFloor(g, w, h, r); });
    A.add(name + 'Moon', (g, w, h, r) => { paint(g, w, h, r); ageFloor(g, w, h, r); }, moonGlow);
  }
  for (let v = 0; v < 3; v++) A.add('ceiling' + v, (g, w, h, r) => ceiling(g, w, h, r, v));
  for (const [name, paint] of Object.entries(PROPS)) if (name !== 'poster') A.add(name, paint);
  A.add('poster', PROPS.poster, null, 2, 3);
  // Camcorder battery: black block with a tiny green LED that glows in the dark
  A.add('battery', (g, w, h) => {
    g.fillStyle = '#18191a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8a7a3a'; g.fillRect(6, h / 2 - 6, w - 12, 12);
    g.fillStyle = '#101010'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.fillText('VHS-C', w / 2, h / 2 + 3);
    g.fillStyle = '#2a8a3a'; g.fillRect(w - 10, 4, 5, 5);
  }, (g, w) => { g.fillStyle = '#3aff5a'; g.fillRect(w - 10, 4, 5, 5); });
  return A;
}

export function buildAtlases() {
  const wall = buildWallAtlas(), floor = buildFloorAtlas();
  return { wall: { cells: wall.cells, maps: wall.textures() }, floor: { cells: floor.cells, maps: floor.textures() } };
}

// ---------- clowns ----------
// Faces are painted for a SphereGeometry: u = 0.75 is the front (-z), so the face is centred at x = 0.75·w.
function face(kind) {
  return (g, w, h, r) => {
    const cx = w * 0.75, cy = h * 0.54, ey = cy - 6;
    g.fillStyle = kind === 'halny' ? '#bdb8ab' : '#bfb6a0'; // aged porcelain, not paper-white
    g.fillRect(0, 0, w, h);
    vgrad(g, w, 0, h * 0.4, '#4a3c26', 0.5, 0);   // dust settled on the head
    vgrad(g, w, h * 0.8, h, '#3a3020', 0, 0.4);
    blotches(g, w, h, r, 10, '#6a5a3a', 0.35, 10);
    if (kind === 'august' || kind === 'bombel') for (const hx of [cx - 30, cx + 30]) { // faded hair tufts at the sides
      g.fillStyle = kind === 'bombel' ? '#8a3a1a' : '#9a5a2a';
      for (let i = 0; i < 14; i++) g.fillRect(hx + (r() - 0.5) * 14, cy - 18 + r() * 16, 2, 4 + r() * 6);
    }
    if (kind === 'pierrot') { g.fillStyle = '#121212'; g.fillRect(0, 0, w, 15); }
    for (const sx of [-9, 9]) { // sockets around the glass eyes
      const grd = g.createRadialGradient(cx + sx, ey, 1, cx + sx, ey, 7);
      grd.addColorStop(0, rgba('#2a241c', kind === 'halny' ? 0.95 : 0.85));
      grd.addColorStop(1, rgba('#3a3226', 0));
      g.fillStyle = grd;
      g.fillRect(cx + sx - 8, ey - 8, 16, 16);
    }
    g.strokeStyle = rgba('#1a1410', 0.8);
    g.lineWidth = 1;
    if (kind !== 'halny') for (const sx of [-9, 9]) { g.beginPath(); g.arc(cx + sx, ey - 2, 6, Math.PI * 1.25, Math.PI * 1.75); g.stroke(); } // thin painted brows
    if (kind === 'august') {
      g.fillStyle = rgba('#121212', 0.8);
      for (const sx of [-9, 9]) { g.fillRect(cx + sx - 0.5, ey - 9, 1, 18); }
      g.fillStyle = rgba('#8a1e1e', 0.85); // wide grin, corners curling up
      g.beginPath(); g.moveTo(cx - 15, cy + 2); g.quadraticCurveTo(cx, cy + 17, cx + 15, cy + 2); g.quadraticCurveTo(cx, cy + 10, cx - 15, cy + 2); g.fill();
    }
    if (kind === 'pierrot') {
      g.fillStyle = '#101010';
      g.beginPath(); g.moveTo(cx + 9, ey + 4); g.quadraticCurveTo(cx + 12, ey + 11, cx + 9, ey + 13); g.quadraticCurveTo(cx + 6, ey + 11, cx + 9, ey + 4); g.fill();
      g.fillRect(cx - 3, cy + 9, 6, 2);
    }
    if (kind === 'maly') {
      g.fillStyle = rgba('#a04040', 0.45);
      for (const sx of [-12, 12]) { g.beginPath(); g.arc(cx + sx, cy + 5, 4, 0, 7); g.fill(); }
      g.fillStyle = rgba('#2a4a8a', 0.8);
      for (const sx of [-9, 9]) { g.beginPath(); g.moveTo(cx + sx - 4, ey - 6); g.lineTo(cx + sx + 4, ey - 6); g.lineTo(cx + sx, ey - 13); g.fill(); }
      g.fillStyle = '#8a1e1e';
      g.fillRect(cx - 3, cy + 9, 6, 3);
    }
    if (kind === 'bombel') {
      g.fillStyle = rgba('#2a4a8a', 0.8);
      for (const sx of [-9, 9]) { g.beginPath(); g.moveTo(cx + sx - 5, ey + 5); g.lineTo(cx + sx + 5, ey + 5); g.lineTo(cx + sx, ey + 13); g.fill(); }
      g.fillStyle = rgba('#9a1a1a', 0.9);
      g.beginPath(); g.ellipse(cx, cy + 10, 18, 6, 0, 0, Math.PI); g.fill();
      g.fillRect(cx - 18, cy + 8, 36, 3);
    }
    if (kind === 'halny') { // no smile at all
      g.strokeStyle = rgba('#5a5048', 0.9);
      g.beginPath(); g.moveTo(cx - 8, cy + 10); g.quadraticCurveTo(cx, cy + 8, cx + 8, cy + 11); g.stroke();
      g.strokeStyle = rgba('#2a2420', 0.8);
      g.beginPath(); g.moveTo(cx - 14, 6); g.lineTo(cx - 6, ey - 4); g.lineTo(cx - 9, cy + 4); g.lineTo(cx - 4, h - 6); g.stroke(); // long crack
    }
    cracks(g, w, h, r, 3, '#3a3228', 0.7);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#8f8878'; blob(g, cx + (r() - 0.5) * 40, cy + (r() - 0.5) * 30, 1.5 + r() * 2, r, 6); g.fill(); } // chipped glaze
  };
}
function fabric(base, draw) {
  return (g, w, h, r) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    draw?.(g, w, h, r);
    for (let i = 0; i < 5; i++) { // folds
      const x = r() * w, grd = g.createLinearGradient(x - 4, 0, x + 4, 0);
      grd.addColorStop(0, rgba('#000000', 0)); grd.addColorStop(0.5, rgba('#000000', 0.25)); grd.addColorStop(1, rgba('#000000', 0));
      g.fillStyle = grd; g.fillRect(x - 4, 0, 8, h);
    }
    blotches(g, w, h, r, 4, '#4a3c28', 0.35, 10); // dust and stains
    vgrad(g, w, 0, h * 0.3, '#5a4c36', 0.3, 0);
  };
}
function plaque(name) {
  return (g, w, h) => {
    g.fillStyle = '#6a5230'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a1e10'; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    g.fillStyle = '#140e08'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 14;
    do g.font = `bold ${size--}px serif`; while (g.measureText(name).width > w - 6 && size > 6);
    g.fillText(name, w / 2, h / 2 + 1);
  };
}

export function buildClownAtlas(names) {
  const A = new Atlas(64, 64, 303);
  for (const k of ['august', 'pierrot', 'maly', 'bombel', 'halny']) A.add('face_' + k, face(k), null, 2, 1);
  A.add('cost_august', fabric('#5a2a26', (g, w, h) => {
    for (let y = 0; y < h + 16; y += 16) for (let x = 0; x < w + 16; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#2e4632' : '#6e2a26'; diamond(g, x + ((y / 16) % 2) * 8, y, 9); }
  }));
  A.add('cost_pierrot', fabric('#bdb6a2'));
  A.add('cost_maly', fabric('#a68e48', (g, w, h) => { g.fillStyle = '#2e4a7a'; for (let y = 4; y < h; y += 12) for (let x = (y / 12) % 2 ? 10 : 4; x < w; x += 12) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); } }));
  A.add('cost_bombel', fabric('#7e2220', (g, w, h) => { g.fillStyle = '#c8bea6'; for (let y = 5; y < h; y += 14) for (let x = (y / 14) % 2 ? 12 : 4; x < w; x += 16) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }));
  A.add('cost_frak', fabric('#151517', (g, w) => { // tailcoat: shirt front + bow tie at u = 0.5 (cylinder front)
    g.fillStyle = '#bfb8a6'; g.beginPath(); g.moveTo(w / 2 - 9, 0); g.lineTo(w / 2 + 9, 0); g.lineTo(w / 2, 40); g.fill();
    g.fillStyle = '#0a0a0a'; g.fillRect(w / 2 - 6, 2, 12, 4);
    g.fillStyle = '#2a2a2a'; for (const y of [14, 22, 30]) g.fillRect(w / 2 - 1, y, 2, 2);
  }));
  A.add('ruff', fabric('#d0c9b6', (g, w, h) => { g.strokeStyle = rgba('#6a6050', 0.6); for (let x = 0; x < w; x += 6) { g.beginPath(); g.arc(x, h / 2, 3, 0, Math.PI); g.stroke(); } }));
  A.add('glove', fabric('#cdc6b2'));
  A.add('felt', fabric('#19181b'));
  A.add('cone', fabric('#c2b490', (g, w, h) => { g.fillStyle = '#7a1c1a'; for (let i = -h; i < w; i += 16) { g.save(); g.translate(i, 0); g.rotate(0.5); g.fillRect(0, -10, 8, h * 2); g.restore(); } }));
  A.add('shoe', (g, w, h) => { g.fillStyle = '#1a1210'; g.fillRect(0, 0, w, h); g.fillStyle = rgba('#ffffff', 0.12); g.fillRect(0, h * 0.3, w, 3); });
  A.add('porcelain', fabric('#d2cbb7', (g, w, h, r) => cracks(g, w, h, r, 3, '#3a3228', 0.6)));
  A.add('red', (g, w, h, r) => { g.fillStyle = '#8a1414'; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 3, '#c04040', 0.4, 12); });
  A.add('black', fabric('#101010'));
  for (const n of names) A.add('plaque_' + n, plaque(n));
  return { cells: A.cells, maps: A.textures() };
}
