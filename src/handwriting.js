// Writing by hand, drawn stroke by stroke: a font would look like a font. Used for the note of the daughter (officemaker.js) and for what
// somebody wrote in the files of the staff (computer.js). A new letter in one of these texts needs its strokes here (npm run check says which).
export const STROKES = { // in a box 1 wide, 1 high (0 = top); lower-case letters start at 0.4, tails go below 1
  T: [[0, 0.02, 1, 0], [0.5, 0, 0.45, 1]], a: [[0.9, 0.5, 0.5, 0.38, 0.1, 0.62, 0.2, 0.95, 0.6, 0.95, 0.88, 0.6], [0.9, 0.42, 0.95, 1]], t: [[0.45, 0.05, 0.4, 0.85, 0.75, 1], [0.05, 0.42, 0.85, 0.36]],
  o: [[0.5, 0.4, 0.1, 0.6, 0.2, 0.95, 0.6, 1, 0.9, 0.7, 0.75, 0.42, 0.45, 0.42]], ',': [[0.4, 0.9, 0.2, 1.25]], p: [[0.15, 0.42, 0.18, 1.45], [0.16, 0.6, 0.5, 0.38, 0.9, 0.6, 0.7, 0.95, 0.2, 0.92]],
  m: [[0.02, 0.42, 0.05, 1], [0.05, 0.6, 0.28, 0.4, 0.45, 0.6, 0.46, 1], [0.46, 0.6, 0.7, 0.4, 0.92, 0.6, 0.95, 1]], i: [[0.5, 0.5, 0.5, 1], [0.44, 0.1, 0.58, 0.16]], ę: [[0.12, 0.7, 0.88, 0.66, 0.7, 0.4, 0.3, 0.42, 0.1, 0.75, 0.4, 1, 0.85, 0.92], [0.65, 1, 0.5, 1.2, 0.8, 1.28]],
  s: [[0.85, 0.48, 0.4, 0.38, 0.2, 0.55, 0.75, 0.75, 0.7, 0.98, 0.12, 0.95]], z: [[0.1, 0.42, 0.88, 0.4, 0.12, 0.98, 0.92, 0.96]], ą: [[0.9, 0.5, 0.5, 0.38, 0.1, 0.62, 0.2, 0.95, 0.6, 0.95, 0.88, 0.6], [0.9, 0.42, 0.95, 1, 0.8, 1.2, 1.1, 1.28]],
  k: [[0.15, 0.02, 0.18, 1], [0.8, 0.42, 0.2, 0.7, 0.85, 1]], u: [[0.12, 0.42, 0.15, 0.85, 0.45, 1, 0.8, 0.8], [0.82, 0.42, 0.88, 1]], '?': [[0.15, 0.2, 0.5, 0, 0.85, 0.22, 0.5, 0.55, 0.48, 0.72], [0.48, 0.94, 0.5, 0.99]],
  n: [[0.1, 0.42, 0.13, 1], [0.13, 0.62, 0.45, 0.4, 0.78, 0.5, 0.84, 1]], e: [[0.12, 0.7, 0.88, 0.66, 0.7, 0.4, 0.3, 0.42, 0.1, 0.75, 0.4, 1, 0.88, 0.9]], b: [[0.15, 0, 0.18, 1], [0.18, 0.62, 0.55, 0.4, 0.9, 0.66, 0.65, 0.98, 0.2, 0.94]],
  r: [[0.15, 0.42, 0.18, 1], [0.18, 0.66, 0.4, 0.42, 0.78, 0.46]], j: [[0.6, 0.45, 0.6, 1.1, 0.35, 1.4, 0.02, 1.25], [0.55, 0.12, 0.68, 0.18]], d: [[0.85, 0.5, 0.5, 0.4, 0.12, 0.65, 0.25, 0.96, 0.6, 0.95, 0.85, 0.65], [0.9, 0, 0.92, 1]],
  g: [[0.85, 0.5, 0.5, 0.4, 0.12, 0.65, 0.25, 0.96, 0.6, 0.95, 0.85, 0.65], [0.88, 0.44, 0.86, 1.2, 0.5, 1.44, 0.1, 1.28]],
};
// r = random numbers 0–1 (mulberry32: every time the same hand); ink = a CSS colour; grown = an adult writes: slanted, in round lines, steadier
export function write(g, text, { x, y, size, r, ink, width, grown = false }) {
  const step = size * (grown ? 0.6 : 0.74), shake = grown ? 0.07 : 0.09;
  g.lineCap = g.lineJoin = 'round'; g.strokeStyle = ink;
  for (const ch of text) {
    const k = (n) => n + (r() - 0.5) * shake, tilt = grown ? 0.3 + (r() - 0.5) * 0.12 : (r() - 0.5) * 0.22, up = (r() - 0.5) * (grown ? size * 0.12 : 4), big = 0.92 + r() * 0.2;
    for (const s of STROKES[ch] || []) {
      const p = [];
      for (let i = 0; i < s.length; i += 2) { const px = k(s[i]) * size * 0.58 * big, py = k(s[i + 1]) * size * big; p.push([x + px - tilt * (py - size / 2), y + py + up]); }
      g.beginPath(); g.lineWidth = grown ? width * (0.75 + r() * 0.5) : width; g.moveTo(...p[0]);
      p.slice(1).forEach(([a, b], i) => { const n = p[i + 2]; grown && n ? g.quadraticCurveTo(a, b, (a + n[0]) / 2, (b + n[1]) / 2) : g.lineTo(a, b); });
      g.stroke();
    }
    x += 'i,'.includes(ch) ? step * 0.6 : ch === 'm' ? step * 1.1 : ch === ' ' ? step * 0.7 : step;
  }
}
