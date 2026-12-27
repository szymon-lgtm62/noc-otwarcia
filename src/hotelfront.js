import * as THREE from 'three';
import { T } from './tuning.js';
import { box, cyl, plane, ball, merge, skin, place } from './props.js';
import { bake, bakeSteps, veiled, fence, FENCE, CANDLES } from './streetmaker.js';

// Hotel X from outside: the picture is docs/ulica/hotel-front.png, the plan docs/hotel-projekt-C/plany/1-parter.png (the same metres as the map of the
// ground floor). Every room of the map fits inside: the front door on x = 31.5, the burnt ballroom x 21–42, z 0–19 at the back, the dining room with its
// two windows and the delivery door on the east side. The front with the turrets is symmetrical (x 14–49), the kitchen wing goes on to x = 59.
const AX = 31.5, FRONT = 42, SIDE = 41.4, FLOORS = [0.7, 4.2, 7.7, 11.1], SNOW = '#d3dae4';

export function* makeHotel({ S, C, lights, own, mesh, r }) {
  const front = [], hall = [], sign = [], V2 = (x, y) => new THREE.Vector2(x, y);
  // a wall of w × h metres in pieces (so that the light has corners to sit in), looking to +z before the turn; its lower left corner at (x, y)
  const wall = (out, w, h, cell, { x = 0, y = 0, z = 0, ry = 0 }, tint = 1) => { const nx = Math.max(1, Math.round(w / 2.4)), ny = Math.max(1, Math.round(h / 2.4)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) out.push(place(plane(w / nx, h / ny, C[cell], { x: (i + 0.5) * (w / nx) - w / 2, y: (j + 0.5) * (h / ny) }, tint * (0.95 + r() * 0.08)), { x, y, z, ry })); };
  const flat = (shape, cell, at, tint) => { const g = new THREE.ShapeGeometry(shape, 10).toNonIndexed(); g.computeBoundingBox(); const b = g.boundingBox, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - b.min.x) / (b.max.x - b.min.x), (uv.getY(i) - b.min.y) / (b.max.y - b.min.y)); return place(skin(g, C[cell], tint), at); };
  const arc = (rad, tube, cell, at, a = Math.PI, tint) => place(skin(new THREE.TorusGeometry(rad, tube, 5, a > 4 ? 18 : 10, a), C[cell], tint), at);

  // ---------- windows: a frame that stands out of the wall, dark glass deep in it, a sill and a cornice with snow. kind: 'rect', 'arch', 'round' ----------
  function win(kind, w, h, frame = 'cream', bars) {
    const g = [], n = r() < 0.45 ? 'glass2' : 'glass', d = 0.24;
    if (kind === 'round') return [place(skin(new THREE.CircleGeometry(w / 2, 14), C[n]), { z: 0.03 }), arc(w / 2 + 0.07, 0.13, frame, { z: 0.08 }, Math.PI * 2), box(0.06, w, 0.06, C[frame], { z: 0.06 }), box(w, 0.06, 0.06, C[frame], { z: 0.06 })];
    const body = kind === 'arch' ? h - w / 2 : h;
    g.push(plane(w, body, C[n], { y: body / 2, z: 0.03 }), box(0.07, body, 0.08, C[frame], { y: body / 2, z: 0.06 }), box(w, 0.07, 0.08, C[frame], { y: body * 0.62, z: 0.06 }));
    for (const s of [-1, 1]) g.push(box(0.19, body, d, C[frame], { x: s * (w / 2 + 0.09), y: body / 2, z: d / 2 }));
    g.push(box(w + 0.62, 0.13, 0.36, C[frame], { y: -0.07, z: 0.18 }), box(w + 0.6, 0.1, 0.34, C.snow, { y: 0.03, z: 0.19 }, SNOW));
    if (kind === 'arch') g.push(place(skin(new THREE.CircleGeometry(w / 2, 10, 0, Math.PI), C[n]), { y: body, z: 0.03 }), arc(w / 2 + 0.09, 0.12, frame, { y: body, z: 0.1 }), box(0.26, 0.36, 0.34, C[frame], { y: h + 0.1, z: 0.16 }));
    else g.push(box(w + 0.5, 0.18, 0.3, C[frame], { y: h + 0.09, z: 0.15 }), box(w + 0.5, 0.07, 0.3, C.snow, { y: h + 0.21, z: 0.15 }, SNOW));
    if (bars) for (let i = 1; i < 6; i++) g.push(box(0.035, h, 0.035, C.metal, { x: (i / 6 - 0.5) * w, y: h / 2, z: 0.2 }, 0.45));
    return g;
  }
  const hang = (out, parts, at) => out.push(...parts.map((g) => place(g, at)));
  const cornice = (out, w, y, at, k = 1) => { for (const [h, d, dy] of [[0.16, 0.2, -0.14], [0.2, 0.36, 0.04]]) out.push(place(box(w, h * k, d * k, C.cream, { y: y + dy * k, z: (d * k) / 2 }), at)); out.push(place(box(w, 0.07, 0.34 * k, C.snow, { y: y + 0.17 * k, z: 0.18 * k }, SNOW), at)); };

  // ---------- the wings between the turrets and the middle ----------
  for (const s of [-1, 1]) {
    const x = AX + s * 10, w = 8.4;
    wall(front, w, 10.6, 'pink', { x, y: 0.6, z: SIDE }); front.push(box(w, 0.75, 0.3, C.concrete, { x, y: 0.35, z: SIDE + 0.05 }, 0.7));
    for (const f of FLOORS.slice(1, 3)) cornice(front, w, f, { x, z: SIDE }, 0.7);
    cornice(front, w, 11.1, { x, z: SIDE }, 1.5);
    for (const dx of [8.1, 11.7]) { hang(front, win('rect', 1.4, 2.05), { x: AX + s * dx, y: 1.45, z: SIDE }); hang(front, win('rect', 1.4, 2.05), { x: AX + s * dx, y: 5.05, z: SIDE }); hang(front, win('arch', 1.5, 2.25), { x: AX + s * dx, y: 8.3, z: SIDE }); }
    // the roof: a steep strip of dark red tin, snow lying on its upper half
    front.push(box(w, 0.16, 2.9, C.tin, { x, y: 12.5, z: SIDE - 1, rx: 0.98 }), box(w, 0.26, 1.35, C.snow, { x, y: 13.35, z: SIDE - 1.45, rx: 0.9 }, SNOW), plane(w + 1, 11.5, C.snow, { x, y: 13.75, z: SIDE - 7.4, rx: -Math.PI / 2 }, SNOW));
    for (const dx of [8.6, 11.4]) front.push(box(0.9, 0.9, 0.7, C.pink2, { x: AX + s * dx, y: 12.5, z: SIDE - 0.35 }), place(skin(new THREE.CircleGeometry(0.28, 10), C.glass), { x: AX + s * dx, y: 12.55, z: SIDE + 0.02 }), box(1.15, 0.14, 1, C.snow, { x: AX + s * dx, y: 13.02, z: SIDE - 0.4 }, SNOW)); // little dormers with round windows
  }

  // ---------- the corner turrets: eight sides, pointed helmets of tin, a golden ball ----------
  for (const s of [-1, 1]) {
    const x = AX + s * 16, z = 40.6, R = 2.35, side = 2 * R * Math.tan(Math.PI / 8);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; wall(front, side, 12.9, 'pink2', { x: x + Math.sin(a) * R, y: 0.3, z: z + Math.cos(a) * R, ry: a }); }
    for (const [y, h, e] of [[0.5, 0.7, 0.14], [4.25, 0.22, 0.14], [7.75, 0.22, 0.14], [11.15, 0.24, 0.16], [13.1, 0.5, 0.34]]) front.push(cyl((R + e) / Math.cos(Math.PI / 8), (R + e * 0.7) / Math.cos(Math.PI / 8), h, 8, C[y < 1 ? 'concrete' : 'cream'], { x, y, z, ry: Math.PI / 8 }, y < 1 ? 0.7 : 1));
    front.push(cyl(2.8, 2.9, 0.09, 8, C.snow, { x, y: 13.4, z, ry: Math.PI / 8 }, SNOW));
    front.push(cyl(1.75, 3.05, 2.6, 8, C.tin, { x, y: 14.7, z, ry: Math.PI / 8 }), cyl(0.05, 1.75, 3.9, 8, C.tin, { x, y: 17.95, z, ry: Math.PI / 8 }));
    { const g = skin(new THREE.CylinderGeometry(0.1, 1.75, 3.5, 16, 1, true), C.snow, SNOW), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getX(i), p.getZ(i)), low = Math.sin(a * 4 + 1) * 0.5 - 0.2; p.setY(i, p.getY(i) + low); const q = 1 - low * 0.26; p.setX(i, p.getX(i) * q); p.setZ(i, p.getZ(i) * q); } front.push(place(g, { x, y: 18.2, z })); } // snow on the helmet, its edge has slid
    front.push(cyl(0.05, 0.05, 0.9, 5, C.gold, { x, y: 20.1, z }), ball(0.42, C.gold, { x, y: 20.75, z }));
    for (const a of s < 0 ? [0, -Math.PI / 2] : [0, Math.PI / 2]) { const p = (y) => ({ x: x + Math.sin(a) * R, y, z: z + Math.cos(a) * R, ry: a }); hang(front, win('rect', 1.05, 1.8), p(1.5)); hang(front, win('rect', 1.05, 1.8), p(5.1)); hang(front, win('arch', 1.05, 1.9), p(8.4)); hang(front, win('round', 1, 1), p(12.1)); }
  }

  // ---------- the middle: golden mirror glass over the entrance, a gable with a round window ----------
  const W = 11.8, TOP = 12, PEAK = 17.4;
  yield;
  for (const s of [-1, 1]) { wall(front, 4.5, 3.2, 'pink2', { x: AX + s * 3.65, y: 0.6, z: FRONT }); front.push(box(4.4, 0.75, 0.3, C.concrete, { x: AX + s * 3.75, y: 0.35, z: FRONT + 0.05 }, 0.7)); wall(front, 0.6, TOP, 'pink2', { x: AX + (s * W) / 2, z: FRONT - 0.3, ry: (s * Math.PI) / 2 }); }
  yield;
  wall(front, W, TOP - 3.7, 'pink2', { x: AX, y: 3.7, z: FRONT });
  yield;
  front.push(flat(new THREE.Shape([V2(-W / 2, 0), V2(W / 2, 0), V2(0, PEAK - TOP)]), 'pink2', { x: AX, y: TOP, z: FRONT }));
  yield;
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) front.push(box(0.5, 0.34, 0.3, C.cream, { x: AX + s * (W / 2 - 0.1), y: 1 + k * 1.42, z: FRONT + 0.03 })); // corner stones
  { const L = Math.hypot(W / 2, PEAK - TOP) + 0.9, a = Math.atan2(PEAK - TOP, W / 2); for (const s of [-1, 1]) { const at = (o, z) => ({ x: AX + s * (W / 4 + 0.16 + Math.sin(a) * o), y: (TOP + PEAK) / 2 - 0.14 + Math.cos(a) * o, z, rz: -s * a }); front.push(box(L, 0.26, 0.5, C.cream, at(0.02, FRONT + 0.16)), box(L, 0.2, 5, C.tin, at(0.2, FRONT - 1.9)), box(L + 0.1, 0.3, 5.1, C.snow, at(0.43, FRONT - 1.85), SNOW)); } }
  yield;
  cornice(front, 2.6, 11.3, { x: AX - 4.5, z: FRONT }, 1.1); cornice(front, 2.6, 11.3, { x: AX + 4.5, z: FRONT }, 1.1);
  yield;
  hang(front, win('round', 1.7, 1.7, 'gold'), { x: AX, y: 14.1, z: FRONT });
  const gw = 5.9, gh = 7.5, gy = 4.4;
  yield;
  front.push(plane(gw, gh, C.mirror, { x: AX, y: gy + gh / 2, z: FRONT + 0.05 })); // one reflection of the sky across all the panes
  yield;
  for (let i = 0; i <= 3; i++) front.push(box(i % 3 ? 0.1 : 0.26, gh + 0.2, i % 3 ? 0.14 : 0.3, C.gold, { x: AX + (i - 1.5) * (gw / 3), y: gy + gh / 2, z: FRONT + 0.1 }));
  yield;
  for (let j = 0; j <= 4; j++) front.push(box(gw + 0.3, j % 4 ? 0.1 : 0.26, j % 4 ? 0.14 : 0.3, C.gold, { x: AX, y: gy + (j * gh) / 4, z: FRONT + 0.1 }));

  // the half-round golden roof over the entrance, on plaster columns
  { const half = [-Math.PI / 2, Math.PI], disc = (a, b, h, y, cell, tint) => place(skin(new THREE.CylinderGeometry(a, b, h, 18, 1, false, ...half), C[cell], tint), { x: AX, y, z: FRONT });
    front.push(disc(4.25, 4.2, 0.62, 3.98, 'gold'), disc(4.4, 4.4, 0.12, 4.33, 'gold'), disc(4.4, 4.25, 0.12, 3.66, 'gold'));
    front.push(place(skin(new THREE.SphereGeometry(4.25, 16, 4, Math.PI, Math.PI, 0, Math.PI / 2).scale(1, 0.24, 1), C.snow, SNOW), { x: AX, y: 4.36, z: FRONT, ry: Math.PI }));
    for (const a of [-1.2, -0.6, 0.6, 1.2]) { const x = AX + Math.sin(a) * 3.75, z = FRONT + Math.cos(a) * 3.75; front.push(cyl(0.21, 0.26, 2.9, 10, C.cream, { x, y: 1.9, z }), box(0.66, 0.3, 0.66, C.cream, { x, y: 0.35, z }), cyl(0.36, 0.22, 0.3, 10, C.cream, { x, y: 3.45, z }), box(0.7, 0.08, 0.7, C.snow, { x, y: 0.52, z }, SNOW)); } }
  // the way in: a dark vestibule behind two doors left ajar
  front.push(box(3.4, 0.14, 1.5, C.concrete, { x: AX, y: 0.14, z: FRONT + 0.5 }, 0.9));
  yield;
  for (const s of [-1, 1]) front.push(box(0.2, 3.3, 0.4, C.gold, { x: AX + s * 1.48, y: 1.85, z: FRONT + 0.05 }), plane(3, 3.6, C.char, { x: AX + s * 1.4, y: 1.7, z: FRONT - 1.5, ry: (-s * Math.PI) / 2 }, 0.3));
  yield;
  front.push(box(3.2, 0.24, 0.4, C.gold, { x: AX, y: 3.4, z: FRONT + 0.05 }), plane(3, 3.6, C.char, { x: AX, y: 1.7, z: FRONT - 3 }, 0.12), plane(3, 3, C.char, { x: AX, y: 3.3, z: FRONT - 1.5, rx: Math.PI / 2 }, 0.2), plane(3, 3, C.tin, { x: AX, y: 0.2, z: FRONT - 1.5, rx: -Math.PI / 2 }, 0.45));
  const leaf = (s) => merge([box(1.36, 3.05, 0.09, C.door, { x: -s * 0.68, y: 1.53 }), ball(0.095, C.gold, { x: -s * 1.2, y: 1.35, z: 0.13 }), cyl(0.05, 0.05, 0.12, 6, C.gold, { x: -s * 1.2, y: 1.35, z: 0.06, rx: Math.PI / 2 })]);

  // ---------- behind the front: the hall, the service stairs, the kitchen wing ----------
  for (const [w, h, x, z, ry] of [[12.8, 13.5, 14, 34.4, -Math.PI / 2], [12.8, 13.5, 49, 34.4, Math.PI / 2], [35, 13.5, AX, 28, Math.PI], [9, 8, 21, 23.5, -Math.PI / 2], [9, 4.3, 14, 23.5, -Math.PI / 2], [7, 4.3, 17.5, 19, Math.PI]]) { wall(front, w, h, 'pink', { x, z, ry }, 0.92); cornice(front, w, h - 0.25, { x, z, ry }); }
  yield;
  front.push(plane(35, 13.2, C.snow, { x: AX, y: 13.6, z: 34.6, rx: -Math.PI / 2 }, SNOW), plane(21, 9, C.snow, { x: AX, y: 8, z: 23.5, rx: -Math.PI / 2 }, SNOW), plane(7, 9, C.snow, { x: 17.5, y: 4.3, z: 23.5, rx: -Math.PI / 2 }, SNOW));
  yield;
  for (const z of [30.5, 34.2]) for (const [y, k] of [[1.45, 'rect'], [5.05, 'rect'], [8.3, 'arch']]) hang(front, win(k, 1.4, 2.1), { x: 14, y, z, ry: -Math.PI / 2 });
  yield;
  for (const f of FLOORS.slice(1, 3)) cornice(front, 12.8, f, { x: 14, z: 34.4, ry: -Math.PI / 2 }, 0.7);
  { const h = 7.8; wall(front, 10, h, 'pink2', { x: 54, z: 41.8 }); wall(front, 20, h, 'pink2', { x: 59, z: 31.8, ry: Math.PI / 2 }, 1.1);
    front.push(plane(10, 20, C.snow, { x: 54, y: h + 0.05, z: 31.8, rx: -Math.PI / 2 }, SNOW));
    cornice(front, 10, h - 0.1, { x: 54, z: 41.8 }, 1.3); cornice(front, 20, h - 0.1, { x: 59, z: 31.8, ry: Math.PI / 2 }, 1.3); cornice(front, 10, 4.2, { x: 54, z: 41.8 }, 0.7); cornice(front, 20, 4.2, { x: 59, z: 31.8, ry: Math.PI / 2 }, 0.7);
    for (const x of [52.4, 56.2]) { hang(front, win('rect', 1.3, 1.9), { x, y: 1.5, z: 41.8 }); hang(front, win('arch', 1.3, 2), { x, y: 5, z: 41.8 }); }
    for (const z of [26.5, 29.5]) hang(front, win('rect', 1.5, 2.1, 'cream', true), { x: 59, y: 1.3, z, ry: Math.PI / 2 }); // the barred windows of the dining room
    { // the yard of the kitchen: a rubbish container, a stack of crates, a few boards, under eleven winters of snow
      front.push(box(1.1, 1.05, 1.5, C.metal, { x: 59.72, y: 0.75, z: 33.2, ry: 0.06 }, '#c3d2bb'), box(1.2, 0.07, 1.6, C.metal, { x: 59.72, y: 1.3, z: 33.2, ry: 0.06, rz: -0.07 }, '#a9b8a4'), box(1.16, 0.16, 1.54, C.snow, { x: 59.72, y: 1.41, z: 33.2, ry: 0.06, rz: -0.07 }, SNOW));
      for (const [x, y, z, r] of [[59.5, 0.38, 35.3, 0.1], [59.56, 0.75, 35.34, -0.12], [59.5, 0.36, 40.4, 0.3]]) front.push(box(0.62, 0.36, 0.84, C.wood, { x, y, z, ry: r }, '#ffffff')); front.push(box(0.6, 0.12, 0.8, C.snow, { x: 59.56, y: 0.98, z: 35.34, ry: -0.12 }, SNOW), box(0.6, 0.12, 0.82, C.snow, { x: 59.5, y: 0.59, z: 40.4, ry: 0.3 }, SNOW));
      for (const [z, r] of [[31.3, 0.2], [31.55, 0.26], [31.8, 0.17]]) front.push(box(0.05, 2.1, 0.16, C.wood, { x: 59.25, y: 1.2, z, rz: r }, '#ffffff')); }
    for (const z of [25, 29, 33, 37]) hang(front, win('arch', 1.2, 1.9), { x: 59, y: 5, z, ry: Math.PI / 2 });
    hang(front, [box(1.9, 2.5, 0.1, C.garage, { y: 1.35, z: 0.03 }, '#b8b8b0'), box(2.3, 0.14, 1.3, C.concrete, { y: 2.85, z: 0.6 }), box(2.3, 0.13, 1.3, C.snow, { y: 2.98, z: 0.6 }, SNOW), box(2.2, 0.3, 1.2, C.concrete, { y: 0.15, z: 0.6 }, 0.8)], { x: 59, z: 37.5, ry: Math.PI / 2 }); } // deliveries

  // ---------- the burnt ballroom: black walls broken off at the top, no roof, beams, boarded windows with soot above them ----------
  function ruin(x0, z0, x1, z1, holes) {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 1.4), ry = Math.atan2(-(z1 - z0), x1 - x0); let top = 11 + r() * 2;
    for (let i = 0; i < n; i++) {
      const w = len / n, next = Math.max(9, Math.min(15, top + (r() - 0.5) * 3.6)), k = (i + 0.5) / n, g = new THREE.BoxGeometry(w, 1, 0.5, 1, 3, 1), p = g.attributes.position;
      for (let v = 0; v < p.count; v++) p.setY(v, (p.getY(v) + 0.5) * (p.getX(v) < 0 ? top : next));
      hall.push(place(skin(g, C[r() < 0.35 ? 'sooty' : 'char'], 0.9), { x: x0 + (x1 - x0) * k, z: z0 + (z1 - z0) * k, ry }), place(box(Math.hypot(w, next - top), 0.13, 0.46, C.snow, { rz: Math.atan2(next - top, w) }, 0.62), { x: x0 + (x1 - x0) * k, y: (top + next) / 2 + 0.05, z: z0 + (z1 - z0) * k, ry }));
      top = next;
    }
    for (const k of holes) { const at = { x: x0 + (x1 - x0) * k, y: 1.3, z: z0 + (z1 - z0) * k, ry }; hang(hall, [plane(1.7, 3, C.char, { y: 1.5, z: 0.27 }, 0.25), place(skin(new THREE.CircleGeometry(0.85, 10, 0, Math.PI), C.char, 0.25), { y: 3, z: 0.27 }), arc(0.95, 0.11, 'sooty', { y: 3, z: 0.3 }, Math.PI, 1.6), box(0.2, 3, 0.2, C.sooty, { x: -0.95, y: 1.5, z: 0.3 }, 1.6), box(0.2, 3, 0.2, C.sooty, { x: 0.95, y: 1.5, z: 0.3 }, 1.6), ...[0.4, 1.15, 1.9, 2.7, 3.3].map((y, i) => box(2.5 - (i % 2) * 0.3, 0.27, 0.07, C.planks, { x: (r() - 0.5) * 0.2, y, z: 0.38, rz: (r() - 0.5) * 0.24 }, 1.1)), plane(2.1, 2.6, C.char, { y: 5, z: 0.265 }, 0.12)], at); }
  }
  yield;
  ruin(21, 0, 21, 19, [0.16, 0.42, 0.68, 0.9]); ruin(42, 19, 42, 0, [0.3, 0.7]); ruin(42, 0, 21, 0, [0.25, 0.75]);
  // (0.5 m thick, the outer side is the one the windows are on: west, east, north)
  for (let i = 0; i < 9; i++) { const x = 22.5 + r() * 16, z = 1.5 + i * 1.9, h = 14 + r() * 5; hall.push(box(0.3, h, 0.26, C.beam, { x, y: h / 2 + 0.4, z, rz: (r() - 0.5) * 0.7, rx: (r() - 0.5) * 0.35 })); }
  yield;
  for (let i = 0; i < 6; i++) hall.push(box(9 + r() * 5, 0.28, 0.26, C.beam, { x: 25 + r() * 9, y: 11 + r() * 2.6, z: 2 + i * 2.9, rz: 0.2 + r() * 0.45, ry: (r() - 0.5) * 0.5 })); // trusses that have come down on one side

  // ---------- the sign on the roof: dead, rusty, snow on every letter. One letter can light up once (street.js) ----------
  const NY = 20.3, letter = (name, x) => { const b = 0.23, H = 2.1, w = 1.25, q = (W0, h, dx, dy, rz = 0) => [W0, h, dx, dy, rz]; const L = { H: [q(b, H, -w / 2, 0), q(b, H, w / 2, 0), q(w, b, 0, 0)], O: [q(b, H - 0.5, -w / 2, 0), q(b, H - 0.5, w / 2, 0), q(w - 0.4, b, 0, H / 2 - b / 2), q(w - 0.4, b, 0, -H / 2 + b / 2), ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, c]) => q(0.4, b, a * (w / 2 - 0.13), c * (H / 2 - 0.24), -a * c * 0.8))], T: [q(b, H, 0, 0), q(w + 0.1, b, 0, H / 2 - b / 2)], E: [q(b, H, -w / 2, 0), ...[-1, 0, 1].map((k) => q(w - (k ? 0 : 0.2), b, k ? 0 : -0.1, k * (H / 2 - b / 2)))], L: [q(b, H, -w / 2, 0), q(w, b, 0, -H / 2 + b / 2)], X: [q(b, H * 1.12, 0, 0, 0.53), q(b, H * 1.12, 0, 0, -0.53)] }[name]; return (cell, tint, z) => L.map(([W0, h, dx, dy, rz]) => box(W0, h, 0.14, C[cell], { x: AX + x + dx, y: NY + dy, z, rz }, tint)); };
  const NAME = [['H', -5.1], ['O', -3.1], ['T', -1.2], ['E', 0.75], ['L', 2.55], ['X', 5]], rust = ['#c08a68', '#a88a72', '#c48058', '#b0906c', '#b88462', '#a47e66'];
  yield;
  sign.push(box(13.2, 3, 0.22, C.metal, { x: AX, y: NY, z: 40.7 }, '#2b2a2c'), ...[-1, 1].flatMap((s) => [box(13.4, 0.12, 0.3, C.gold, { x: AX, y: NY + s * 1.52, z: 40.72 }, 0.8), box(0.12, 3.1, 0.3, C.gold, { x: AX + s * 6.65, y: NY, z: 40.72 }, 0.8), cyl(0.09, 0.09, 6, 6, C.metal, { x: AX + s * 4.4, y: 16.6, z: 40.6 }, 0.5), box(0.08, 5, 0.08, C.metal, { x: AX + s * 4.4, y: 16.5, z: 39.6, rx: 0.4 }, 0.5)]), box(13.4, 0.2, 0.42, C.snow, { x: AX, y: NY + 1.66, z: 40.72 }, SNOW));
  yield;
  NAME.forEach(([n, x], i) => { sign.push(...letter(n, x)('metal', rust[i], 40.9)); for (const [dx, w, y] of { H: [[-0.62, 0.3, 1.05], [0.62, 0.3, 1.05], [0, 1, 0.115]], O: [[0, 1, 1.05], [0, 0.8, -0.82]], T: [[0, 1.4, 1.05]], E: [[0, 1.3, 1.05], [0, 0.9, 0.115], [0.05, 1.1, -0.82]], L: [[-0.62, 0.3, 1.05], [0.1, 1.1, -0.82]], X: [[-0.52, 0.34, 1.02], [0.52, 0.34, 1.02], [0, 0.4, 0.16]] }[n]) sign.push(box(w, 0.1 + r() * 0.09, 0.2, C.snow, { x: AX + x + dx, y: NY + y + 0.05, z: 40.92, rz: (r() - 0.5) * 0.08 }, SNOW)); }); // snow lies on every bar

  // ---------- on the ground: the fence, the gate on its chain, candles and toys in the snow ----------
  const posts = [], nets = [], F = FENCE, h = 2.5;
  yield;
  fence(C, posts, nets, [F.x0, F.z1], [F.gate[0], F.z1], h, 0.1); fence(C, posts, nets, [F.gate[1], F.z1], [F.x1, F.z1], h, 0.1); fence(C, posts, nets, [F.x0, F.z0], [F.x0, F.z1], h, 0.1);
  yield;
  fence(C, posts, nets, [F.x1, F.z1], [F.x1, F.side[1]], h, 0.1); fence(C, posts, nets, [F.x1, F.side[0]], [F.x1, F.hole[1]], h, 0.1); fence(C, posts, nets, [F.x1, F.hole[0]], [F.x1, F.z0], h, 0.1);
  { const [a, b] = F.hole, w = b - a, g = new THREE.PlaneGeometry(w, h - 1.6, 1, 1).toNonIndexed(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.7, uv.getY(i) * (h - 1.6) * 1.7); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3)); nets.push(place(g, { x: F.x1, y: 0.1 + 1.6 + (h - 1.6) / 2, z: (a + b) / 2, ry: Math.PI / 2 })); posts.push(box(0.022, 0.022, w, C.metal, { x: F.x1, y: h + 0.24, z: (a + b) / 2 })); } // above the place that will be cut
  const bars = (w, x0) => { const g = []; for (let i = 0; i <= Math.round(w / 0.24); i++) g.push(box(0.04, h - 0.2, 0.04, C.metal, { x: x0 + i * 0.24, y: h / 2 + 0.15 }, 0.42)); for (const y of [0.25, h * 0.5, h]) g.push(box(w, 0.08, 0.06, C.metal, { x: x0 + w / 2, y }, 0.42)); g.push(box(0.09, h, 0.08, C.metal, { x: x0, y: h / 2 + 0.1 }, 0.4), box(0.09, h, 0.08, C.metal, { x: x0 + w, y: h / 2 + 0.1 }, 0.4), box(w, 0.06, 0.09, C.snow, { x: x0 + w / 2, y: h + 0.07 }, SNOW)); return g; };
  const post = (x, z) => [box(0.24, 3.1, 0.24, C.metal, { x, y: 1.55, z }, 0.4), box(0.3, 0.12, 0.3, C.snow, { x, y: 3.15, z }, SNOW)];
  yield;
  posts.push(...post(F.gate[0], F.z1), ...post(F.gate[1], F.z1), ...post(F.x1, F.side[0]), ...post(F.x1, F.side[1]));
  yield;
  posts.push(...[...bars(1.62, -1.65), ...bars(1.62, 0.03)].map((g) => place(g, { x: AX, z: F.z1 })));
  yield;
  { // barbed wire: from the eastern post down to the gate, twice round its upper edge, there it has been torn off. Whoever goes over holds on beside its end
    const pts = [[33.12, 3.02, 0], [32.86, 2.78, 0.02], [32.62, 2.67, 0.04]]; for (let i = 0; i <= 16; i++) { const a = i * 0.8; pts.push([32.58 - i * 0.0215, 2.535 + Math.cos(a) * 0.085, Math.sin(a) * 0.07]); } pts.push([32.21, 2.67, 0.05], [32.24, 2.73, 0.09]);
    const v = pts.map(([x, y, z]) => new THREE.Vector3(x, y, F.z1 + z)), rod = (a, b, w) => { const d = b.clone().sub(a), g = skin(new THREE.CylinderGeometry(w, w, d.length(), 3, 1, true), C.metal, '#8d7466'); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(0.5); posts.push(g.translate(m.x, m.y, m.z)); };
    for (let i = 1; i < v.length; i++) rod(v[i - 1], v[i], 0.006); for (let i = 1; i < v.length; i += i < 3 ? 1 : 2) for (const s of [-1, 1]) rod(v[i].clone().add(new THREE.Vector3(-0.012, -0.028 * s, 0.02)), v[i].clone().add(new THREE.Vector3(0.012, 0.028 * s, -0.02)), 0.004);
  }
  yield;
  for (let i = 0; i < 15; i++) { const k = i / 14, x = (k - 0.5) * 0.9, y = 1.42 - Math.sin(k * Math.PI) * 0.3; for (const e of [0, 0.13]) posts.push(place(skin(new THREE.TorusGeometry(0.045, 0.014, 4, 7), C.metal, '#c8ccd2'), { x: AX + x, y: y - e, z: F.z1 + 0.09, ry: i % 2 ? 1.2 : 0.3 })); } // the chain, twice round
  const lock = (tint = 1) => merge([box(0.2, 0.2, 0.07, C.gold, {}, tint), arc(0.065, 0.016, 'metal', { y: 0.1 }, Math.PI, 1.3)]);
  yield;
  posts.push(place(lock(), { x: AX, y: 0.92, z: F.z1 + 0.13 }));
  yield;
  const flames = [], mound = place(skin(new THREE.SphereGeometry(1, 14, 5, 0, 7, 0, 1.5), C.snow, SNOW).scale(2.05, 0.3, 0.62), { x: 27, y: 0, z: F.z1 + 0.55 });
  yield;
  posts.push(mound);
  yield;
  for (let i = 0; i < CANDLES; i++) { // twenty, as many as there were children. Nobody says so
    const row = i % 3, x = 25.35 + (i / (CANDLES - 1)) * 3.3 + (r() - 0.5) * 0.14, z = F.z1 + 0.34 + row * 0.23 + (r() - 0.5) * 0.08, y = 0.16 + 0.17 * Math.max(0, 1 - ((x - 27) / 2) ** 2) - row * 0.035, t = 0.17 + r() * 0.08;
    posts.push(cyl(0.05, 0.06, t, 7, C.candle, { x, y: y + t / 2, z }), cyl(0.056, 0.056, 0.025, 7, C.gold, { x, y: y + t + 0.01, z })); flames.push([x, y + t * 0.75, z]);
  }
  const toy = (x, y, z, ry, color, k, ears, lean = 0) => { const f = (rad, px, py, pz, sy = 1, tint = color) => place(skin(new THREE.SphereGeometry(rad, 8, 6).scale(1, sy, 1), C.fur, tint), { x: px, y: py, z: pz }), g = [f(0.17, 0, 0.15, 0, 1.1), f(0.135, 0, 0.42, 0.02), f(0.05, 0, 0.39, 0.13, 0.8, '#d8c8ac'), f(0.07, -0.13, 0.06, 0.13), f(0.07, 0.13, 0.06, 0.13), f(0.05, -0.17, 0.22, 0.06, 1.5), f(0.05, 0.17, 0.22, 0.06, 1.5), f(0.016, -0.05, 0.45, 0.135, 1, '#101010'), f(0.016, 0.05, 0.45, 0.135, 1, '#101010'), f(0.018, 0, 0.41, 0.175, 0.8, '#181210'), place(skin(new THREE.SphereGeometry(0.12, 8, 3, 0, 7, 0, 1.2), C.snow, SNOW), { y: 0.46, z: 0 })]; for (const s of [-1, 1]) g.push(ears ? f(0.035, s * 0.06, 0.62, 0, 3.4) : f(0.05, s * 0.105, 0.52, 0)); posts.push(...g.map((q) => place(place(q.scale(k, k, k), { rz: lean }), { x, y, z, ry }))); };
  yield;
  toy(26.3, 0.2, F.z1 + 0.62, 0.15, '#7d5a3c', 1, false); toy(27.75, 0.2, F.z1 + 0.66, -0.25, '#a8a29c', 0.85, true); toy(28.75, 0.08, F.z1 + 0.72, 0.5, '#b08a5a', 0.7, false, 0.5);

  yield;
  // ---------- put together ----------
  const veil = { hall: { value: 1 }, shape: { value: 1 } }, night = { value: 0 }, letterAt = { value: new THREE.Vector4(AX - 1.2, NY - 1.3, 42.3, 0) }, mats = {}, base = { map: S.map, emissiveMap: S.glow, emissive: 0xffffff, vertexColors: true };
  yield;
  for (const k in veil) own.push((mats[k] = veiled(new THREE.MeshLambertMaterial(base), veil[k], { night, letter: letterAt })));
  const lit = (parts, m) => { const x = bake(merge(parts.map((p) => (p.index ? p.toNonIndexed() : p))), lights); own.push(x); return new THREE.Mesh(x, m); };
  const group = new THREE.Group(), doors = [-1, 1].map((s) => { const m = lit([leaf(s)], mats.shape); m.position.set(AX + s * 1.38, 0.2, FRONT - 0.12); return m; });
  const T0 = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }); own.push(T0); const spark = lit(letter('T', -1.2)('white', '#ffffff', 41), T0); spark.visible = false; // the T when it glows
  const parts = {}; yield;
  for (const [name, list] of Object.entries({ front, hall, sign })) { const flat = list.map((p) => (p.index ? p.toNonIndexed() : p)); yield; const g = merge(flat); yield; own.push(yield* bakeSteps(g, lights)); parts[name] = new THREE.Mesh(g, mats[name === 'hall' ? 'hall' : 'shape']); yield; }
  group.add(parts.front, parts.hall, parts.sign, ...doors, spark);
  return { group, veil, night, letter: { at: letterAt.value, mesh: spark }, parts, doors, posts, nets, flames, lit, lock, bars, F, h };
}
