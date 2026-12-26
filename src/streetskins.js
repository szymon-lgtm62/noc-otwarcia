import * as THREE from 'three';
import { Atlas, blotches, streaks, cracks } from './textures.js';
import { PL } from './content/pl.js';

// Pictures of the street and of the hotel from outside (street.js), painted in code like all the others: one 512 px atlas (cells of 64 px), the mesh of the fences, a soft glow.
const fill = (g, w, h, c) => { g.fillStyle = c; g.fillRect(0, 0, w, h); };
const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };

// ---------- the flats: one concrete panel (3 × 2.7 m) with its window ----------
function panel(g, w, h, r, base = '#8b8780') {
  fill(g, w, h, base);
  blotches(g, w, h, r, 7, '#5d5a55', 0.3, 18); blotches(g, w, h, r, 4, '#aaa69c', 0.25, 14);
  streaks(g, w, h, r, 6, '#3d3a37', 0.34);
  for (let i = 0; i < 260; i++) rect(g, r() < 0.5 ? '#00000022' : '#ffffff18', r() * w, r() * h, 1, 1); // pebbles in the concrete
  g.fillStyle = '#2c2a28'; g.fillRect(0, 0, w, 1.6); g.fillRect(0, 0, 1.6, h); g.fillRect(w - 1, 0, 1, h); // the joints, sealed with tar
  g.fillStyle = '#5e5b56'; g.fillRect(1.6, 1.6, w, 1);
  if (r() < 0.6) { g.strokeStyle = '#33302d'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, h * (0.3 + r() * 0.5)); g.lineTo(3, h * 0.9); g.stroke(); } // where the tar has run
}
const WIN = [14, 15, 36, 31]; // the window on the panel, pixels
function frames(g, c = '#b9b4a8') {
  const [x, y, w, h] = WIN;
  g.strokeStyle = c; g.lineWidth = 2; g.strokeRect(x, y, w, h);
  g.fillStyle = c; g.fillRect(x + w * 0.6, y, 2, h); g.fillRect(x + w * 0.6, y + h * 0.3, w * 0.4, 1.4);
  rect(g, '#cdd3dc', x - 2, y + h + 1, w + 4, 2.6); // snow on the sill
  g.fillStyle = '#00000050'; g.fillRect(x - 1, y + h + 3.6, w + 2, 3);
}
const curtains = {
  net(g, x, y, w, h, c) { g.fillStyle = c; for (let i = 0; i < w; i += 3) { g.globalAlpha = 0.5 + 0.3 * Math.sin(i); g.fillRect(x + i, y, 2, h); } g.globalAlpha = 1; },
  drapes(g, x, y, w, h, c) { g.fillStyle = c; for (const [a, b] of [[0, 0.3], [0.7, 0.3]]) { g.fillRect(x + a * w, y, b * w, h); g.fillStyle = '#00000030'; for (let i = 0; i < 3; i++) g.fillRect(x + (a + 0.05 + i * 0.1) * w, y, 1.4, h); g.fillStyle = c; } },
  half(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y + h * 0.45, w, h * 0.55); },
  blind(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h * 0.7); g.fillStyle = '#00000035'; for (let i = 2; i < h * 0.7; i += 3) g.fillRect(x, y + i, w, 1); },
  plants(g, x, y, w, h, c) { curtains.net(g, x, y, w, h * 0.35, c); g.fillStyle = '#1d2a18'; for (const k of [0.2, 0.5, 0.8]) { g.beginPath(); g.ellipse(x + w * k, y + h * 0.8, 4, 6, 0, 0, 7); g.fill(); g.fillRect(x + w * k - 2, y + h - 4, 4, 4); } },
  none() {},
};
// one window: what hangs in it, the light behind it (null = dark)
const WINDOWS = {
  dark0: ['net', '#3d4450'], dark1: ['drapes', '#33302f'], dark2: ['half', '#3a4048'], dark3: ['blind', '#403c38'], dark4: ['none', '#000'],
  lit0: ['net', '#e8c98a', '#c98f42'], lit1: ['drapes', '#8a4a2c', '#d8a050'], lit2: ['plants', '#e6d6a8', '#cfa860'], lit3: ['half', '#d9d6b4', '#a8b48a'], tv: ['net', '#6f8fc4', '#38568c'],
};

// a panel with such a window: [its picture, its light or null] (the view from the office is made of them too: officemaker.js)
export const FLAT = Object.fromEntries(Object.entries(WINDOWS).map(([name, [hang, cloth, light]]) => {
  const [x, y, w0, h0] = WIN, inside = (g, r) => { if (light) { g.fillStyle = light; g.fillRect(x, y, w0, h0); g.save(); g.beginPath(); g.rect(x, y, w0, h0); g.clip(); g.translate(x, y); blotches(g, w0, h0, r, 4, '#000000', 0.25, 14); g.restore(); } else { g.fillStyle = '#12151b'; g.fillRect(x, y, w0, h0); } curtains[hang](g, x, y, w0, h0, cloth); };
  return [name, [(g, w, h, r) => { panel(g, w, h, r); inside(g, r); if (!light) { g.fillStyle = '#5d6f8a30'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y); g.lineTo(x + 4, y + h0); g.lineTo(x, y + h0); g.fill(); } frames(g); },
    light && ((g, w, h, r) => { inside(g, r); g.fillStyle = '#000'; g.fillRect(x + w0 * 0.6, y, 2, h0); g.fillRect(x + w0 * 0.6, y + h0 * 0.3, w0 * 0.4, 1.4); })]];
}));

function snow(g, w, h, r, dirt = 0) {
  fill(g, w, h, '#c9ced6');
  blotches(g, w, h, r, 12, '#9ea7b5', 0.4, 16); blotches(g, w, h, r, 10, '#e6e9ee', 0.5, 12);
  if (dirt) blotches(g, w, h, r, 16, '#6d6862', dirt, 11);
  for (let i = 0; i < 120; i++) rect(g, r() < 0.4 ? '#ffffff50' : '#6f7c9040', r() * w, r() * h, 1, 1);
}
function boards(g, w, h, r, base, n = 7) {
  fill(g, w, h, base);
  for (let i = 0; i < n; i++) { const x = (i / n) * w; g.fillStyle = r() < 0.5 ? '#00000022' : '#ffffff12'; g.fillRect(x, 0, w / n, h); g.fillStyle = '#00000080'; g.fillRect(x, 0, 1.3, h); }
  streaks(g, w, h, r, 8, '#1b1512', 0.3); blotches(g, w, h, r, 5, '#1a1410', 0.25, 12);
}
const noise = (g, w, h, r, n, a, b) => { for (let i = 0; i < n; i++) rect(g, r() < 0.5 ? a : b, r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); };
// dark glass with a pale reflection of the sky
function glass(g, w, h, r, c = '#11161e') { fill(g, w, h, c); const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#4b5a7055'); k.addColorStop(0.4, '#0000'); k.addColorStop(1, '#2a344444'); g.fillStyle = k; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 3, '#000000', 0.4, 18); }

export function* paintStreet() {
  const A = new Atlas(64, 64, 2000), add = (n, d, e) => A.add(n, d, e);
  // ---------- ground ----------
  add('snow', snow);
  add('snow2', (g, w, h, r) => { snow(g, w, h, r); g.strokeStyle = '#8d97a855'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { g.beginPath(); const y = r() * h; g.moveTo(0, y); g.quadraticCurveTo(w / 2, y + r() * 10 - 5, w, y + r() * 6 - 3); g.stroke(); } });
  add('trod', (g, w, h, r) => { // a pavement trodden by many boots
    snow(g, w, h, r, 0.12);
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.7); g.fillStyle = '#5f6776a0'; g.beginPath(); g.ellipse(0, 0, 2.6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#e3e6ea60'; g.fillRect(-2.6, 5, 5, 1.2); g.restore(); }
  });
  add('road', (g, w, h, r) => { snow(g, w, h, r, 0.22); streaks(g, w, h, r, 10, '#6d6a68', 0.2); });
  add('rut', (g, w, h, r) => { fill(g, w, h, '#77777c'); blotches(g, w, h, r, 12, '#4a4a52', 0.5, 11); blotches(g, w, h, r, 26, '#c8ccd4', 0.6, 8); for (let y = 0; y < h; y += 4) { g.fillStyle = '#24242a50'; g.fillRect(8 + (y % 8 ? 3 : 0), y, w - 20, 1.6); } });
  // ---------- flats ----------
  add('panel', (g, w, h, r) => panel(g, w, h, r));
  add('panel2', (g, w, h, r) => { panel(g, w, h, r, '#827d76'); cracks(g, w, h, r, 3, '#2a2725', 0.7); });
  for (const name in FLAT) add(name, ...FLAT[name]);
  const stairs = (light) => (g, w, h, r) => { panel(g, w, h, r, '#77736c'); g.fillStyle = light; g.fillRect(20, 0, 24, h); g.fillStyle = '#00000066'; for (let y = 0; y < h; y += 13) g.fillRect(20, y, 24, 2.2); g.fillRect(31, 0, 2, h); if (r() < 0.9) { g.fillStyle = '#00000088'; g.fillRect(21, 28, 10, 10); } };
  add('stairs', stairs('#1d222a')); add('stairsLit', stairs('#a79a63'), (g, w, h) => { g.fillStyle = '#7d7345'; g.fillRect(20, 0, 24, h); g.fillStyle = '#000'; for (let y = 0; y < h; y += 13) g.fillRect(20, y, 24, 2.2); g.fillRect(31, 0, 2, h); });
  add('plinth', (g, w, h, r) => { fill(g, w, h, '#4f4b48'); blotches(g, w, h, r, 8, '#2e2b29', 0.5, 14); rect(g, '#0c0d10', 20, 18, 24, 18); g.fillStyle = '#77736c'; for (let i = 0; i < 4; i++) g.fillRect(24 + i * 5, 18, 1.4, 18); });
  add('entry', (g, w, h, r) => { panel(g, w, h, r, '#5a564f'); rect(g, '#3a2f28', 14, 4, 36, 60); for (const x of [17, 34]) { rect(g, '#181d22', x, 8, 13, 26); rect(g, '#54443a', x, 38, 13, 22); } rect(g, '#c9b98a', 31, 34, 2, 6); g.fillStyle = '#b8b2a0'; g.fillRect(4, 22, 7, 10); });
  add('plate', (g, w, h, r) => { fill(g, w, h, '#a9a49a'); for (let i = 0; i < w; i += 5) rect(g, '#00000028', i, 0, 1.6, h); streaks(g, w, h, r, 8, '#5a4030', 0.35); blotches(g, w, h, r, 4, '#4f4a44', 0.3, 14); });
  add('roof', (g, w, h, r) => { fill(g, w, h, '#3b3936'); noise(g, w, h, r, 60, '#2a2826', '#4a4844'); });
  // ---------- small things of the street ----------
  add('metal', (g, w, h, r) => { fill(g, w, h, '#767b80'); streaks(g, w, h, r, 9, '#4c3a2e', 0.4); blotches(g, w, h, r, 5, '#3c4045', 0.4, 12); });
  add('concrete', (g, w, h, r) => { fill(g, w, h, '#8f8d88'); blotches(g, w, h, r, 9, '#5f5d59', 0.4, 12); streaks(g, w, h, r, 6, '#3f3d3a', 0.3); });
  add('garage', (g, w, h, r) => { fill(g, w, h, '#4d5a50'); for (let i = 0; i < 8; i++) rect(g, '#0000002c', i * 8, 0, 1.5, h); rect(g, '#1d211e', 31, 0, 2, h); streaks(g, w, h, r, 9, '#6b3f26', 0.5); blotches(g, w, h, r, 6, '#6b3f26', 0.4, 9); rect(g, '#22241f', 24, 30, 5, 7); });
  add('wood', (g, w, h, r) => boards(g, w, h, r, '#5b4c3d'));
  add('bark', (g, w, h, r) => { fill(g, w, h, '#2f2924'); streaks(g, w, h, r, 16, '#15110e', 0.6); streaks(g, w, h, r, 5, '#6d7078', 0.3); });
  add('hedge', (g, w, h, r) => { fill(g, w, h, '#2b2722'); for (let i = 0; i < 170; i++) { g.strokeStyle = r() < 0.5 ? '#6b5d4c' : '#463e34'; g.lineWidth = 1; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + r() * 12 - 6, y - r() * 12); g.stroke(); } blotches(g, w, h, r, 16, '#c4cbd6', 0.5, 5); });
  add('white', (g, w, h) => fill(g, w, h, '#ffffff'));
  add('shine', (g, w, h) => fill(g, w, h, '#ffffff'), (g, w, h) => fill(g, w, h, '#ffffff')); // a thing that glows in its own colour (the tint)
  add('phone', (g, w, h, r) => { fill(g, w, h, '#26496b'); g.fillStyle = '#e6e2d2'; g.font = 'bold 13px sans-serif'; g.textAlign = 'center'; g.fillText(PL.street.phone, w / 2, 14); rect(g, '#9fb0b8', 6, 20, w - 12, 34); rect(g, '#1a1c1f', 22, 26, 18, 24); rect(g, '#c0c4c4', 26, 30, 10, 8); }, (g, w, h) => { rect(g, '#39434a', 6, 20, w - 12, 34); });
  add('candle', (g, w, h, r) => { fill(g, w, h, '#7a1512'); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#d8a23a'); k.addColorStop(0.2, '#d8a23a'); k.addColorStop(0.21, '#a01c14'); k.addColorStop(1, '#5a0c0a'); g.fillStyle = k; g.fillRect(0, 0, w, h); }, (g, w, h) => { const k = g.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, w * 0.6); k.addColorStop(0, '#ff8a30'); k.addColorStop(0.5, '#b8260e'); k.addColorStop(1, '#2a0502'); g.fillStyle = k; g.fillRect(0, h * 0.2, w, h * 0.8); });
  add('fur', (g, w, h, r) => { fill(g, w, h, '#b8b4ac'); for (let i = 0; i < 300; i++) rect(g, r() < 0.5 ? '#00000030' : '#ffffff30', r() * w, r() * h, 1, 3); });
  add('tape', (g, w, h) => { for (let i = 0; i < 4; i++) { rect(g, i % 2 ? '#c9202a' : '#e8e6e0', i * 16, 0, 16, h); } });
  // ---------- the hotel ----------
  const plaster = (c) => (g, w, h, r) => { fill(g, w, h, c); blotches(g, w, h, r, 8, '#5d3a34', 0.24, 18); blotches(g, w, h, r, 6, '#e0b3a2', 0.2, 16); streaks(g, w, h, r, 6, '#3a2420', 0.24); if (r() < 0.8) cracks(g, w, h, r, 1, '#3f2824', 0.5); };
  add('pink', plaster('#a8766c')); add('pink2', plaster('#b58476'));
  add('cream', (g, w, h, r) => { fill(g, w, h, '#d3bd98'); blotches(g, w, h, r, 6, '#8d7a5c', 0.3, 14); streaks(g, w, h, r, 5, '#5f4f3a', 0.25); });
  add('tin', (g, w, h, r) => { fill(g, w, h, '#5c2c2e'); for (let i = 0; i < 4; i++) { rect(g, '#8a4a48', i * 16, 0, 1.5, h); rect(g, '#2c1315', i * 16 + 1.5, 0, 1.5, h); } streaks(g, w, h, r, 7, '#2a1212', 0.4); blotches(g, w, h, r, 5, '#7d4a3a', 0.3, 12); });
  add('gold', (g, w, h, r) => { fill(g, w, h, '#c2942e'); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#f0cf74'); k.addColorStop(0.45, '#b98822'); k.addColorStop(0.6, '#8a6016'); k.addColorStop(1, '#c99b3a'); g.fillStyle = k; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 5, '#5d3d0c', 0.35, 12); });
  add('mirror', (g, w, h, r) => { // golden mirror glass: a dull sky and one slanting gleam
    const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#8a6a26'); k.addColorStop(0.6, '#6a4e18'); k.addColorStop(1, '#4e380f'); g.fillStyle = k; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 5, '#2a1c06', 0.3, 20);
    for (const [x, d, c] of [[20, 17, '#d9b65a78'], [44, 5, '#d9b65a50']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + 16, 0); g.lineTo(x + 16 + d, 0); g.lineTo(x - 22 + d, h); g.lineTo(x - 22, h); g.fill(); }
  });
  add('glass', glass); add('glass2', (g, w, h, r) => { glass(g, w, h, r, '#0d1118'); g.fillStyle = '#4a1f2470'; g.fillRect(0, 0, w * 0.24, h); g.fillRect(w * 0.76, 0, w * 0.24, h); }); // heavy curtains behind it
  add('char', (g, w, h, r) => { fill(g, w, h, '#15120f'); blotches(g, w, h, r, 10, '#000000', 0.6, 16); blotches(g, w, h, r, 5, '#4a3a32', 0.35, 10); cracks(g, w, h, r, 5, '#060504', 0.9); noise(g, w, h, r, 30, '#2c2520', '#0a0807'); });
  add('sooty', (g, w, h, r) => { plaster('#5e4640')(g, w, h, r); const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#0a0807f0'); k.addColorStop(0.7, '#120e0cc0'); k.addColorStop(1, '#1a141070'); g.fillStyle = k; g.fillRect(0, 0, w, h); blotches(g, w, h, r, 8, '#000000', 0.5, 14); });
  add('planks', (g, w, h, r) => boards(g, w, h, r, '#6f5d48', 5));
  add('beam', (g, w, h, r) => { fill(g, w, h, '#1c1511'); for (let i = 0; i < 40; i++) rect(g, r() < 0.5 ? '#000' : '#33261d', r() * w, r() * h, 5, 3); });
  add('door', (g, w, h, r) => { fill(g, w, h, '#2b1512'); g.strokeStyle = '#b98a34'; g.lineWidth = 3; g.strokeRect(5, 5, w - 10, h * 0.5); g.strokeRect(5, h * 0.62, w - 10, h * 0.32); rect(g, '#0b0d11', 9, 9, w - 18, h * 0.5 - 8); blotches(g, w, h, r, 4, '#000', 0.4, 14); });
  const [map, glow] = yield* A.textures();

  // the mesh of a fence: wire crossed in diamonds; far away it melts into an even haze (mipmaps), so it does not flicker
  const net = document.createElement('canvas'); net.width = net.height = 64; const n = net.getContext('2d');
  n.strokeStyle = '#b8bec6'; n.lineWidth = 1.7; for (let i = -64; i < 128; i += 16) { n.beginPath(); n.moveTo(i, 0); n.lineTo(i + 64, 64); n.moveTo(i + 64, 0); n.lineTo(i, 64); n.stroke(); }
  const mesh = new THREE.CanvasTexture(net); mesh.wrapS = mesh.wrapT = THREE.RepeatWrapping; mesh.colorSpace = THREE.SRGBColorSpace; mesh.magFilter = THREE.LinearFilter; mesh.minFilter = THREE.LinearMipmapLinearFilter;
  return { cells: A.cells, map, glow, mesh, halo: haloTexture() };
}
// a soft round light
function haloTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [at, a] of [[0, 1], [0.12, 0.62], [0.3, 0.26], [0.6, 0.07], [1, 0]]) k.addColorStop(at, `rgba(255,255,255,${a})`);
  g.fillStyle = k; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
