import { Atlas, rgba, blotches, streaks, blob, cracks } from './textures.js';
import { DOLLS } from './content/dolls.js';

// Everything the dolls are made of, painted on one 512×512 atlas of 64×64 cells (as in textures.js): 20 faces, one for each
// doll, and the cloth, foil, cardboard and crepe paper their costumes were made of at home. The second picture of the atlas
// (elsewhere: light) says here what shines: buttons and foil.
// Materials are painted pale and grey: the colour comes from the vertices (dollmaker.js).

const LINEN = '#837a6b', DARK = '#1c1713', THREAD = '#241c16';
const HEAD = 0.32, FACE_R = 0.124; // the head: height, half its width (dollmaker.js)

const line = (g, pts, color, w = 1) => { g.strokeStyle = color; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const fill = (g, w, h, color) => { g.fillStyle = color; g.fillRect(0, 0, w, h); };
function weave(g, w, h, r, k = 0.1, step = 2) { // threads, uneven
  for (let x = 0; x < w; x += step) { g.fillStyle = `rgba(0,0,0,${k * r()})`; g.fillRect(x, 0, 1, h); }
  for (let y = 0; y < h; y += step) { g.fillStyle = `rgba(0,0,0,${k * r()})`; g.fillRect(0, y, w, 1); }
}
// a hand-sewn seam: one thread along, short ones across
function seam(g, x0, y0, x1, y1, r, { every = 5, len = 3, w = 1, color = THREAD } = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
  line(g, [[x0, y0], [x1, y1]], color, w);
  for (let t = every / 2; t < L; t += every * (0.75 + r() * 0.5)) {
    const a = len * (0.7 + r() * 0.6), s = (r() - 0.5) * 1.6, x = x0 + ux * t, y = y0 + uy * t;
    line(g, [[x - uy * a + ux * s, y + ux * a + uy * s], [x + uy * a - ux * s, y - ux * a - uy * s]], color, w);
  }
}
const linen = (g, w, h, r) => { fill(g, w, h, LINEN); weave(g, w, h, r, 0.16); blotches(g, w, h, r, 7, '#3c2f22', 0.4, w * 0.3); blotches(g, w, h, r, 3, '#a89a80', 0.25, w * 0.25); };

// The front half of the head, laid flat. Where the eyes are: painted from the same numbers as the buttons are sewn on.
function face({ face: f }) {
  return (g, w, h, r) => {
    const k = w / 64, X = (x) => w * (0.5 - Math.asin(Math.max(-1, Math.min(1, x / FACE_R))) / Math.PI), Y = (y) => h * (1 - y / HEAD);
    linen(g, w, h, r);
    const top = g.createLinearGradient(0, 0, 0, h * 0.4); top.addColorStop(0, rgba('#14100c', 0.55)); top.addColorStop(1, rgba('#14100c', 0)); g.fillStyle = top; g.fillRect(0, 0, w, h); // smoke from above
    blotches(g, w, h, r, Math.round(6 + f.soot * 9), '#17120d', 0.4 + f.soot * 0.3, w * 0.2);
    streaks(g, w, h, r, 3 + Math.round(f.soot * 4), '#0f0b08', 0.4);
    seam(g, w * 0.5, 0, w * (0.5 + (r() - 0.5) * 0.04), h, r, { every: 6 * k, len: 1.6 * k, w: 0.8 * k, color: rgba(THREAD, 0.55) }); // the head is sewn of two pieces
    [1, -1].forEach((s, i) => {
      const x = X(s * f.gap), kind = f.eyes[i], y = Y(f.y + (i ? 0.004 : 0));
      const socket = g.createRadialGradient(x, y, 0, x, y, 10 * k); // the cloth sinks in, and it is dirtiest there
      socket.addColorStop(0, rgba('#0c0906', 0.85)); socket.addColorStop(0.45, rgba('#120d09', 0.5)); socket.addColorStop(1, rgba('#120d09', 0));
      g.fillStyle = socket; g.fillRect(x - 10 * k, y - 10 * k, 20 * k, 20 * k);
      for (let n = 0; n < 3; n++) { // wet soot has run down from under the button
        const sx = x + (r() - 0.5) * 5 * k, len = (6 + r() * 16) * k * (0.6 + f.soot * 0.6), run = g.createLinearGradient(0, y, 0, y + len);
        run.addColorStop(0, rgba('#0b0b0c', 0.65)); run.addColorStop(1, rgba('#0b0b0c', 0)); g.fillStyle = run; g.fillRect(sx, y, (0.8 + r()) * k, len);
      }
      if (kind === 'none' || kind === 'hang') for (const a of [0.7, 2.3]) { const c = Math.cos(a) * 3 * k, q = Math.sin(a) * 3 * k; line(g, [[x - c, y - q], [x + c, y + q]], '#b0a080', 0.9 * k); } // the thread that is left
    });
    const [half, slant, my] = f.mouth, a = X(half), b = X(-half), m = Y(my); // a slit sewn shut
    g.fillStyle = rgba('#0c0906', 0.35); g.fillRect(a - k, m - 2 * k, b - a + 2 * k, 4 * k);
    const c = (a + b) / 2 + slant * 20 * k, down = 1.3 * k; // the ends hang a little: whatever the light does, it must not turn into a smile
    seam(g, a, m + down, c, m, r, { every: 3.6 * k, len: 2.4 * k, w: 1.1 * k, color: '#0d0907' }); seam(g, c, m, b, m + down, r, { every: 3.6 * k, len: 2.4 * k, w: 1.1 * k, color: '#0d0907' });
  };
}

const folds = (g, w, h, r, n, a = 0.3) => { for (let i = 0; i < n; i++) { const x = r() * w, ww = 2 + r() * 5; g.fillStyle = `rgba(0,0,0,${a * (0.4 + r() * 0.6)})`; g.fillRect(x, 0, ww, h); g.fillStyle = `rgba(255,255,255,${a * 0.25})`; g.fillRect(x + ww, 0, 1.5, h); } };
// what the fire did to it: small holes, brown at the edge and black inside
const scorch = (g, w, h, r, n = 4) => { for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 1.5 + r() ** 2 * 6; for (const [k, c, a] of [[1.9, '#3a2413', 0.4], [1.35, '#1c120b', 0.55], [0.8, '#0a0706', 0.85]]) { g.fillStyle = rgba(c, a); blob(g, x, y, s * k, r, 13); g.fill(); } } };
const old = (g, w, h, r) => { blotches(g, w, h, r, 7, '#17120e', 0.5, w * 0.3); streaks(g, w, h, r, 5, '#0e0a08', 0.4); scorch(g, w, h, r); };
const cloth = (base = '#a8a29a') => (g, w, h, r) => { fill(g, w, h, base); weave(g, w, h, r, 0.18); folds(g, w, h, r, 5); old(g, w, h, r); };
// front of a coat: x = 1/4 of the cell is the middle of the chest, 3/4 the middle of the back
const front = (base, draw) => (g, w, h, r) => { cloth(base)(g, w, h, r); draw(g, w, h, r); blotches(g, w, h, r, 3, '#17110b', 0.4, w * 0.2); };
const buttons = (g, x, n, h, color) => { for (let i = 0; i < n; i++) { g.fillStyle = '#0008'; g.fillRect(x - 1, h * (0.12 + (i * 0.8) / n), 3, 3); g.fillStyle = color; g.fillRect(x - 1, h * (0.12 + (i * 0.8) / n) - 1, 2, 2); } };
const crumple = (g, w, h, r, lo, hi, n = 46) => { // crushed kitchen foil: small bright and dark facets
  fill(g, w, h, lo);
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = 3 + r() * 9; g.fillStyle = r() < 0.5 ? rgba(hi, 0.15 + r() * 0.5) : rgba('#000000', r() * 0.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 2); g.lineTo(x + (r() - 0.5) * s * 2, y + (r() - 0.5) * s * 2); g.fill(); }
};

const SKINS = {
  linen: [linen],
  limb: [(g, w, h, r) => { linen(g, w, h, r); seam(g, w * 0.75, 0, w * 0.75, h, r, { every: 6, len: 2 }); streaks(g, w, h, r, 5, '#17110b', 0.4); }],
  cloth: [cloth()],
  knit: [(g, w, h, r) => { fill(g, w, h, '#a09a92'); for (let y = 0; y < h; y += 3) for (let x = (y / 3) % 2; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${0.12 + r() * 0.3})`; g.fillRect(x, y, 1, 2); } old(g, w, h, r); blob(g, w * 0.4, h * 0.7, 3, r); g.fillStyle = '#1a140f'; g.fill(); }],
  bee: [(g, w, h, r) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#1c1814' : '#6c5c34'; g.fillRect(0, (i * h) / 6, w, h / 6 + 1); } for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${r() * 0.35})`; g.fillRect(x, y, 1, 2); } old(g, w, h, r); }],
  sailor: [(g, w, h, r) => { for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#28303e' : '#8c8678'; g.fillRect(0, (i * h) / 9, w, h / 9 + 1); } weave(g, w, h, r, 0.2); old(g, w, h, r); }],
  plaid: [(g, w, h, r) => { fill(g, w, h, '#6c3a2e'); g.fillStyle = 'rgba(20,18,20,.55)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 3, 0, 6, h); g.fillRect(0, i * 16 + 3, w, 6); } g.fillStyle = 'rgba(170,150,110,.4)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16 + 12, 0, 1, h); g.fillRect(0, i * 16 + 12, w, 1); } weave(g, w, h, r, 0.2); old(g, w, h, r); }],
  dots: [(g, w, h, r) => { fill(g, w, h, '#5c2c22'); for (const [x, y, s] of [[14, 14, 6], [48, 12, 5], [32, 30, 7], [12, 44, 5], [52, 42, 7], [32, 56, 5]]) { blob(g, x, y, s, r); g.fillStyle = '#17120f'; g.fill(); } cracks(g, w, h, r, 4, '#c0a890', 0.4); old(g, w, h, r); }],
  foil: [(g, w, h, r) => { crumple(g, w, h, r, '#3a3b3e', '#b0b2b4', 90); old(g, w, h, r); }, (g, w, h, r) => { crumple(g, w, h, r, '#0c0c0c', '#8c8c8c'); blotches(g, w, h, r, 5, '#000000', 0.8, w * 0.25); }],
  bag: [(g, w, h, r) => { crumple(g, w, h, r, '#24242a', '#484852', 30); folds(g, w, h, r, 6, 0.4); }, (g, w, h, r) => crumple(g, w, h, r, '#0a0a0a', '#686868', 22)], // a bin liner
  card: [(g, w, h, r) => { fill(g, w, h, '#a0907a'); g.fillStyle = 'rgba(0,0,0,.09)'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); blotches(g, w, h, r, 5, '#584630', 0.4, 18); cracks(g, w, h, r, 5, '#2c2218', 0.6); old(g, w, h, r); }],
  crepe: [(g, w, h, r) => { fill(g, w, h, '#a69ea2'); for (let x = 0; x < w; x += 1.5) { g.fillStyle = r() < 0.5 ? `rgba(0,0,0,${r() * 0.35})` : `rgba(255,255,255,${r() * 0.16})`; g.fillRect(x, 0, 1.2, h); } old(g, w, h, r); }],
  lace: [(g, w, h, r) => { fill(g, w, h, '#8e887e'); g.fillStyle = 'rgba(40,34,28,.38)'; for (let y = 0; y < h; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < w; x += 4) g.fillRect(x, y, 2, 2); const grd = g.createLinearGradient(0, h * 0.3, 0, h); grd.addColorStop(0, 'rgba(20,14,10,0)'); grd.addColorStop(1, 'rgba(20,14,10,.9)'); g.fillStyle = grd; g.fillRect(0, 0, w, h); old(g, w, h, r); }],
  felt: [(g, w, h, r) => { fill(g, w, h, '#98928a'); blotches(g, w, h, r, 14, '#4c463e', 0.35, 12); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.3})`; g.fillRect(r() * w, r() * h, 2, 1); } old(g, w, h, r); }],
  yarn: [(g, w, h, r) => { fill(g, w, h, '#6e665a'); for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.4})`; g.fillRect(x, 0, 1, h); g.fillStyle = `rgba(255,255,255,${r() * 0.16})`; g.fillRect(x + 1, 0, 1, h); } old(g, w, h, r); }],
  wool: [(g, w, h, r) => { fill(g, w, h, '#8e867a'); blotches(g, w, h, r, 26, '#4a4238', 0.4, 8); blotches(g, w, h, r, 14, '#b4ac9c', 0.35, 7); old(g, w, h, r); }], // cotton wool
  paper: [(g, w, h, r) => { fill(g, w, h, '#a49c8c'); folds(g, w, h, r, 9, 0.2); blotches(g, w, h, r, 8, '#5a4226', 0.35, 14); cracks(g, w, h, r, 4, '#4c4234', 0.4); }],
  char: [(g, w, h, r) => { fill(g, w, h, '#17130f'); blotches(g, w, h, r, 12, '#3a322a', 0.35, 9); cracks(g, w, h, r, 9, '#000000', 0.8); }],
  shoe: [(g, w, h, r) => { fill(g, w, h, '#2a2724'); blotches(g, w, h, r, 8, '#5c5448', 0.4, 12); g.fillStyle = '#7e7464'; g.fillRect(0, h * 0.8, w, h * 0.2); old(g, w, h, r); }], // gym shoes
  coatFire: [front('#524835', (g, w, h) => { g.fillStyle = '#17120c'; g.fillRect(w * 0.25 - 1, 0, 2, h); buttons(g, w * 0.25 + 4, 4, h, '#a8a090'); g.fillStyle = '#3e3e3a'; g.fillRect(0, h * 0.44, w, 9); g.fillStyle = '#5a5a54'; g.fillRect(0, h * 0.44 + 1, w, 6); }), (g, w, h, r) => { g.save(); g.beginPath(); g.rect(0, h * 0.44 + 1, w, 6); g.clip(); crumple(g, w, h, r, '#383838', '#8c8c8c', 60); g.restore(); }], // strips of silver tape
  coatWhite: [front('#9c968a', (g, w, h) => { line(g, [[w * 0.25 - 7, 0], [w * 0.25, h * 0.35], [w * 0.25 + 7, 0]], '#3c362e', 1.2); line(g, [[w * 0.25, h * 0.35], [w * 0.25, h]], '#4a443a'); buttons(g, w * 0.25 + 3, 3, h, '#4a4238'); g.strokeStyle = '#5a5246'; g.strokeRect(w * 0.36, h * 0.3, 8, 9); })],
  apron: [front('#6c727c', (g, w, h) => { g.fillStyle = '#9c968a'; g.fillRect(w * 0.08, h * 0.12, w * 0.34, h); g.fillStyle = '#5c4238'; g.fillRect(w * 0.25 - 2, h * 0.16, 3, 9); g.fillRect(w * 0.25 - 5, h * 0.16 + 3, 9, 3); g.fillStyle = '#4a443a'; g.fillRect(w * 0.5, h * 0.8, w * 0.5, 3); })],
  uniform: [front('#2c3444', (g, w, h) => { line(g, [[w * 0.25, 0], [w * 0.25, h]], '#0c0e14'); buttons(g, w * 0.25 + 3, 4, h, '#a89a64'); g.fillStyle = '#8e887c'; g.fillRect(0, h * 0.74, w, 6); }), (g, w, h) => { g.fillStyle = '#909090'; for (let i = 0; i < 4; i++) g.fillRect(w * 0.25 + 2, h * (0.12 + i * 0.2) - 1, 2, 2); }],
  coatBlack: [front('#25211e', (g, w, h) => { line(g, [[w * 0.25, 0], [w * 0.25, h]], '#050404'); for (const y of [0.15, 0.4, 0.65]) { g.fillStyle = '#5c5236'; g.fillRect(w * 0.25 - 4, h * y, 2, 2); g.fillRect(w * 0.25 + 3, h * y, 2, 2); } }), (g, w, h) => { g.fillStyle = '#404040'; for (const y of [0.15, 0.4, 0.65]) { g.fillRect(w * 0.25 - 4, h * y, 2, 2); g.fillRect(w * 0.25 + 3, h * y, 2, 2); } }],
  box: [(g, w, h, r) => { fill(g, w, h, '#8c8474'); g.fillStyle = 'rgba(0,0,0,.1)'; for (let x = 0; x < w; x += 4) g.fillRect(x, 0, 1, h); for (const [x, y, c] of [[16, 18, '#4a4038'], [32, 18, '#6a5a34'], [48, 18, '#38424c']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } g.strokeStyle = '#2c241c'; g.lineWidth = 2; g.strokeRect(12, 32, 40, 20); line(g, [[32, 50], [42, 36]], '#2c241c', 2); old(g, w, h, r); }], // knobs drawn with a felt pen
  // buttons: dark shiny plastic, four holes, a cross of thread
  button: [(g, w, h) => { fill(g, w, h, '#0a0908'); g.strokeStyle = '#2c2824'; g.lineWidth = 4; g.beginPath(); g.arc(32, 32, 24, 0, 7); g.stroke(); line(g, [[23, 23], [41, 41]], '#8a7c62', 4); line(g, [[41, 23], [23, 41]], '#8a7c62', 4); }, (g, w, h) => { fill(g, w, h, '#ffffff'); line(g, [[23, 23], [41, 41]], '#202020', 4); line(g, [[41, 23], [23, 41]], '#202020', 4); }],
  buttonPale: [(g, w, h) => { fill(g, w, h, '#7c705c'); g.strokeStyle = '#453c30'; g.lineWidth = 5; g.beginPath(); g.arc(32, 32, 22, 0, 7); g.stroke(); line(g, [[23, 23], [41, 41]], '#0c0a08', 6); line(g, [[41, 23], [23, 41]], '#0c0a08', 6); }, (g, w, h) => fill(g, w, h, '#a0a0a0')],
};

export function* buildDollSkins() {
  const A = new Atlas(64, 64, 1931);
  for (const d of DOLLS) A.add('face-' + d.id, face(d), null, ...(d.id === 'knight' ? [2, 2] : [])); // the closest one is painted finer
  for (const [name, [draw, shine]] of Object.entries(SKINS)) A.add(name, draw, shine);
  return { cells: A.cells, maps: yield* A.textures() };
}
