import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from './textures.js';

// Sews one rag doll (data: content/dolls.js, cloth: dollskins.js). Everything is a soft tube drawn through a few rings, so that
// nothing on it is a perfect ball or stick. Inside a doll: x + = its right, y up from the floor, z - = in front of it.
// make(doll) → { body, head, neck }: two geometries (the head can be turned on its own, around the neck) and the point between them.

const HEAD_SIZE = 0.88; // of the sizes below: only a little too large for the body, or it turns into a toy
const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z), vec = (p) => (p.isVector3 ? p : V(...p)), lerp = (a, b, k) => a + (b - a) * k;
const SIZE = { thigh: 0.25, shin: 0.25, upper: 0.23, fore: 0.225, hand: 0.1, torso: 0.36, shoulder: 0.108 };
let r = Math.random, sewn = 0; // r: seeded for each doll; sewn: buttons so far, each gets a number (dolls.js makes them grow with the distance)

// A net of points P[row][column] → geometry; shade(row, column) = brightness; closed = the last column lies on the first
export function net(P, cell, tint, { uv = (u, v) => [u, v], shade = () => 1, closed = false, flip = false } = {}) {
  const rows = P.length, cols = P[0].length, pos = [], uvs = [], col = [], index = [], c = new THREE.Color(tint);
  P.forEach((row, i) => row.forEach((p, k) => {
    const [u, v] = uv(k / (cols - 1), i / (rows - 1), i), s = shade(i, k);
    pos.push(p.x, p.y, p.z); col.push(c.r * s, c.g * s, c.b * s);
    uvs.push(cell.u0 + u * (cell.u1 - cell.u0), cell.v0 + v * (cell.v1 - cell.v0));
    if (i < rows - 1 && k < cols - 1) { const a = i * cols + k; flip ? index.push(a, a + 1, a + cols, a + 1, a + cols + 1, a + cols) : index.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1); }
  }));
  const g = new THREE.BufferGeometry().setIndex(index);
  for (const [name, list, n] of [['position', pos, 3], ['uv', uvs, 2], ['color', col, 3]]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
  g.computeVertexNormals();
  if (closed) for (let i = 0, N = g.attributes.normal, a = V(), b = V(); i < rows; i++) { // no crease where the tube closes
    const x = i * cols, y = x + cols - 1;
    a.fromBufferAttribute(N, x).add(b.fromBufferAttribute(N, y)).normalize();
    N.setXYZ(x, a.x, a.y, a.z); N.setXYZ(y, a.x, a.y, a.z);
  }
  return g;
}

// A tube through rings [centre, rx, rz = rx, twist]. n = corners, from / arc = the part of the circle (in turns: 0.25 = back, 0.75 = front, 0 = its right),
// caps [start, end], lump = how uneven, ragged = how torn the last ring is (m; it is burnt too), wave = a floppy brim, shade = brightness of each ring
export function tube(rings, cell, tint, { n = 7, from = 0, arc = 1, caps = [1, 1], lump = 0.07, ragged = 0, wave = 0, shade = [], burn = ragged ? 0.12 : 1, turns = 1 } = {}) {
  let list = rings.map(([p, a, b = a, w = 0], i) => ({ p: vec(p).clone(), a, b, w, s: shade[i] ?? 1 }));
  const dir = (i) => { const d = list[Math.min(i + 1, list.length - 1)].p.clone().sub(list[Math.max(i - 1, 0)].p); return d.lengthSq() < 1e-10 ? V(0, 1, 0) : d.normalize(); };
  if (burn < 1) list[list.length - 1].s *= burn;
  const T = list.map((_, i) => dir(i)), axis = [V(1, 0, 0), V(0, 0, 1), V(0, 1, 0)].map((a) => [a, Math.max(...T.map((t) => Math.abs(t.dot(a))))]).sort((a, b) => (a[1] < 0.85 ? 0 : a[1]) - (b[1] < 0.85 ? 0 : b[1]))[0][0];
  const end = (i, s) => { const q = list[i]; return { ...q, p: q.p.clone().addScaledVector(T[i], s * Math.min(q.a, q.b) * 0.45), a: 0.001, b: 0.001 }; };
  if (caps[0]) { const e = end(0, -1); list = [e, ...list]; T.unshift(T[0]); }
  if (caps[1]) { const e = end(list.length - 1, 1); list = [...list, e]; T.push(T[T.length - 1]); }
  const down = list[list.length - 1].p.y < list[0].p.y; // the front stays in front whichever way it is drawn
  const P = list.map(({ p, a, b, w }, i) => {
    const t = T[i], s = axis.clone().addScaledVector(t, -axis.dot(t)).normalize(), f = down ? V().crossVectors(t, s) : V().crossVectors(s, t), last = i === list.length - 1;
    if (w) { const c = Math.cos(w), q = Math.sin(w), s0 = s.clone(); s.multiplyScalar(c).addScaledVector(f, -q); f.multiplyScalar(c).addScaledVector(s0, q); }
    const row = [], big = Math.max(a, b);
    for (let k = 0; k <= n; k++) {
      if (k === n && arc === 1) { row.push(row[0].clone()); break; }
      const g = (from + (arc * k) / n) * TAU, m = 1 + lump * (r() - 0.5) * 2;
      row.push(p.clone().addScaledVector(s, Math.cos(g) * a * m).addScaledVector(f, Math.sin(g) * b * m).addScaledVector(t, (last && ragged ? (k % 2 ? -1 : 0.6) * ragged * (0.4 + r()) : 0) + (wave ? Math.sin(g * 2 + 1) * wave * big : 0)));
    }
    return row;
  });
  const L = [0]; list.forEach((q, i) => i && L.push(L[i - 1] + Math.hypot(q.p.distanceTo(list[i - 1].p), q.a - list[i - 1].a)));
  const all = L[L.length - 1] || 1;
  return net(P, cell, tint, { closed: arc === 1, flip: down, shade: (i) => list[i].s, uv: (u, _, i) => [Math.abs((((1 - u) * turns + 1) % 2) - 1) || 0, down ? 1 - L[i] / all : L[i] / all] });
}
// A thing cut out of cardboard: a flat strip along points [x, y, z] with the half-width given for each, wide in the direction `side`
const strip = (points, side, cell, tint, shade) => { const S = vec(side); return net(points.map(([p, w]) => [-1, 0, 1].map((k) => vec(p).clone().addScaledVector(S, k * w))), cell, tint, { shade: shade && ((i) => shade[i] ?? 1) }); };

// Two bones from a to a point as near to `to` as they reach, the joint pushed towards `hint`
export function bend(a, to, l1, l2, hint) {
  const d = to.clone().sub(a), len = Math.min(Math.max(d.length(), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.003);
  d.normalize();
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), side = vec(hint).clone().addScaledVector(d, -vec(hint).dot(d));
  side.lengthSq() < 1e-8 ? side.set(0, 0, 1) : side.normalize();
  return [a.clone(), a.clone().addScaledVector(d, x).addScaledVector(side, h), a.clone().addScaledVector(d, len)];
}

// The head: a small sack tied at the neck. Height, half its width, half its depth
const HEAD = [[0, 0.034, 0.034], [0.014, 0.062, 0.056], [0.05, 0.096, 0.086], [0.1, 0.115, 0.102], [0.165, 0.124, 0.11], [0.23, 0.116, 0.105], [0.28, 0.086, 0.08], [0.308, 0.045, 0.042]];
const headAt = (y) => { let i = 0; while (i < HEAD.length - 2 && HEAD[i + 1][0] < y) i++; const [a, b] = [HEAD[i], HEAD[i + 1]], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0]))); return [lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; };
const faceZ = (x, y) => { const [a, b] = headAt(y); return -b * Math.sqrt(Math.max(0, 1 - (x / a) ** 2)); };

export function make(d, F) {
  r = mulberry32([...d.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0);
  const sits = d.tile && !d.at, body = [], head = [], S = SIZE;
  const hip = vec(d.hip || [0, 0.55, 0.05]), lean = d.lean || [0, 0], turn = d.turn || 0;
  const neck = hip.clone().add(V(lean[0], Math.sqrt(Math.max(0.02, S.torso ** 2 - lean[0] ** 2 - lean[1] ** 2)), lean[1])), up = neck.clone().sub(hip).normalize();
  const along = (k) => hip.clone().lerp(neck, k), turned = (x, y, z) => V(x, y, z).applyAxisAngle(V(0, 1, 0), turn);
  const feet = (d.feet || [[0.085, 0.16, -0.17], [-0.07, 0.12, -0.13]]).map(vec), toes = d.toes || [0.2, 0.3], elbows = d.elbows || [[0.7, -0.5, 0.7], [-0.7, -0.5, 0.7]];
  const legs = [1, -1].map((s, i) => bend(hip.clone().add(V(s * 0.06, -0.02, 0)), feet[i], S.thigh, S.shin, [s * 0.12, 0.3, -1]));
  const arms = [1, -1].map((s, i) => bend(neck.clone().addScaledVector(up, -0.055).add(turned(s * S.shoulder, 0, 0)), vec(d.hands[i]), S.upper, S.fore, elbows[i]));
  const mid = (a, b, k = 0.5) => a.clone().lerp(b, k);

  const k = {
    d, F, sits, hip, neck, up, turn, legs, arms, along, turned, body, head, r: () => r(),
    add: (...g) => body.push(...g), wear: (...g) => head.push(...g),
    torso(cell, tint, { fat = 1, low = 0.07, collar = 1 } = {}) {
      const R = [[-low / S.torso, 0.105, 0.085], [0.05, 0.118, 0.094], [0.35, 0.112, 0.092], [0.7, 0.118, 0.086], [0.88, 0.098, 0.068], [0.97, 0.045 * collar, 0.043 * collar]];
      body.push(tube(R.map(([h, a, b]) => [along(h), a * fat, b * fat, turn * Math.max(0, h)]), F[cell], tint, { n: 10, shade: [0.7, 0.9, 1, 1, 0.9, 0.45] }));
    },
    // sleeves reach `to` of the forearm; what is left is bare cloth of the doll
    sleeves(cell, tint, { to = 0.7, fat = 1, ragged = 0.012, only } = {}) {
      arms.forEach(([a, b, c], i) => (only === undefined || only === i) && body.push(tube([[a, 0.046 * fat], [mid(a, b), 0.045 * fat], [b, 0.036 * fat], [mid(b, c, to * 0.55), 0.042 * fat], [mid(b, c, to), 0.041 * fat]], F[cell], tint, { caps: [1, 0], ragged, burn: ragged ? 0.35 : 1, lump: 0.12, shade: [0.8, 1, 0.75, 1, 1] })));
    },
    trousers(cell, tint, { to = 0.75, fat = 1, ragged = 0.015 } = {}) {
      body.push(tube([[along(-0.24), 0.085 * fat, 0.075 * fat], [along(-0.12), 0.122 * fat, 0.1 * fat], [along(0.12), 0.12 * fat, 0.1 * fat]], F[cell], tint, { n: 9, caps: [1, 0], shade: [0.5, 0.8, 1] }));
      legs.forEach(([a, b, c]) => body.push(tube([[a, 0.066 * fat], [mid(a, b), 0.057 * fat], [b, 0.043 * fat], [mid(b, c, to * 0.6), 0.05 * fat], [mid(b, c, to), 0.048 * fat]], F[cell], tint, { caps: [1, 0], ragged, burn: 0.3, lump: 0.1, shade: [0.8, 1, 0.75, 1, 1] })));
    },
    // from the waist down; on a seated doll it lies on the thighs and hangs over the knees
    skirt(cell, tint, { len = 0.32, wide = 0.2, ragged = 0.035, from = 0.12, shade = [0.6, 0.85, 1, 0.85, 1], turns = 1 } = {}) {
      const w = along(from), knees = mid(legs[0][1], legs[1][1]), feetAt = mid(legs[0][2], legs[1][2]);
      const rings = sits ? [[w, 0.105, 0.09], [hip.clone().add(V(0, 0, -0.03)), 0.14, 0.105], [mid(hip, knees, 0.6), 0.155, 0.1], [knees.clone().add(V(0, 0, -0.03)), 0.16, 0.085], [knees.clone().add(V(0, -len * 0.45, -0.045)), 0.165, 0.07]]
        : [0, 0.25, 0.5, 0.78, 1].map((h) => { const c = w.clone().add(V(0, -h * (len + from * S.torso), 0)); const drift = Math.min(1, h * 0.7); c.x = lerp(c.x, feetAt.x, drift); c.z = lerp(c.z, feetAt.z, drift); const out = [lerp(0.105, wide, h ** 0.8), lerp(0.088, wide * 0.88, h ** 0.8)];
          if (h) for (const leg of legs) for (let q = 0; q <= 8; q++) { const p = q < 4 ? leg[0].clone().lerp(leg[1], q / 4) : leg[1].clone().lerp(leg[2], (q - 4) / 4); if (Math.abs(p.y - c.y) < 0.09) { out[0] = Math.max(out[0], Math.abs(p.x - c.x) + 0.06); out[1] = Math.max(out[1], Math.abs(p.z - c.z) + 0.07); } }
          return [c, ...out]; });
      body.push(tube(rings, F[cell], tint, { n: 14, caps: [0, 0], ragged, lump: 0.09, shade, turns }));
    },
    shoes(cell = 'shoe', tint = '#ffffff') {
      legs.forEach(([, , c], i) => { const a = (i ? -1 : 1) * toes[i], f = V(-Math.sin(a), 0, -Math.cos(a)); if (sits) f.y = -0.35; body.push(tube([[c.clone().addScaledVector(f, -0.03).add(V(0, -0.012, 0)), 0.03, 0.03], [c.clone().addScaledVector(f, 0.03).add(V(0, -0.016, 0)), 0.036, 0.034], [c.clone().addScaledVector(f, 0.09).add(V(0, -0.025, 0)), 0.034, 0.024]], F[cell], tint, { n: 6 })); });
    },
    // a soft cap of cloth, hair, foil… over the head from height y0 up. open = half of the opening for the face (turns), over = how far off the head
    hood(cell, tint, { y0 = 0.02, y1 = 0.315, open = 0.17, over = 0.012, ragged = 0.02, lump = 0.06, shade = 1, rows = 5, turns = 1, n = 11, brow = 0.232 } = {}) {
      const rings = []; for (let i = 0; i <= rows; i++) { const y = lerp(y1, y0, i / rows), [a, b] = headAt(Math.max(0.07, Math.min(0.3, y))); rings.push([[0, y + over * 0.8, 0], a + over, b + over]); }
      if (open && y1 > 0.3) { const [a, b] = headAt(0.29), [c, e] = headAt(0.25), o = over + 0.003; head.push(tube([[[0, y1 + over, 0], a * 0.6, b * 0.6], [[0, 0.29 + over * 0.8, 0], a + o, b + o], [[0, brow, 0], c + o, e + o]], F[cell], tint, { n, ragged: ragged && 0.012, burn: ragged ? 0.5 : 0.8, lump, turns, shade: [shade, shade, shade * 0.8] })); }
      head.push(tube(rings, F[cell], tint, { n, from: 0.75 + open, arc: 1 - 2 * open, caps: [1, 0], ragged, burn: ragged ? 0.4 : 1, lump, shade: Array(6).fill(shade), turns }));
    },
    hat(rings, cell, tint, opts = {}) { head.push(tube(rings.map(([y, a, x = 0, z = 0, b = a]) => [[x, y, z], a, b]), F[cell], tint, { n: 12, lump: 0.05, ...opts })); },
    string: (pts, w, tint, cell = 'char') => tube(pts.map((p) => [p, w]), F[cell], tint, { n: 3, caps: [0, 0], lump: 0 }),
    button(at, normal, size, cell) {
      const g = new THREE.SphereGeometry(size, 9, 3, 0, TAU, 0, Math.PI / 2), p = g.attributes.position, uv = g.attributes.uv, C = F[cell];
      for (let i = 0; i < p.count; i++) uv.setXY(i, lerp(C.u0, C.u1, 0.5 + (p.getX(i) / size) * 0.48), lerp(C.v0, C.v1, 0.5 + (p.getZ(i) / size) * 0.48));
      g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)).setAttribute('sewn', new THREE.Float32BufferAttribute(new Float32Array(p.count).fill(cell === 'foil' ? 0 : ++sewn), 1));
      for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * 0.42); // flat, but it catches the light like a dome
      return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), vec(normal).clone().normalize())).translate(...vec(at).toArray());
    },
  };

  // ---------- the doll itself ----------
  arms.forEach(([a, b, c], i) => {
    const f = c.clone().sub(b).normalize(), w = f.clone().add(V(0, -0.25, 0)).normalize(), side = V(i ? 1 : -1, 0.3, -0.6);
    body.push(tube([[b, 0.026], [mid(b, c), 0.03], [c, 0.018], [c.clone().addScaledVector(w, S.hand * 0.45), 0.032, 0.019], [c.clone().addScaledVector(w, S.hand), 0.021, 0.013]], F.limb, '#a8a6a0', { lump: 0.08, shade: [1, 1, 0.5, 0.9, 0.6] }));
    body.push(tube([[c.clone().addScaledVector(w, S.hand * 0.3), 0.011], [c.clone().addScaledVector(w, S.hand * 0.62).addScaledVector(side, 0.034), 0.009]], F.limb, '#8c8a84', { n: 5 }));
  });
  legs.forEach(([, b, c]) => body.push(tube([[b, 0.03], [mid(b, c), 0.036], [c, 0.022]], F.limb, '#9c9a94', { lump: 0.08 })));
  body.push(tube([[along(0.93), 0.034], [neck.clone().addScaledVector(up, 0.02), 0.03]], F.limb, '#6c645a', { n: 6, caps: [0, 0] }));
  const skull = HEAD.map(([y, a, b]) => [[0, y, 0], a, b]), front = tube(skull, F['face-' + d.id], '#ffffff', { n: 12, from: 0.5, arc: 0.5, lump: 0.02, shade: [0.45, 0.6, 0.9] });
  const p = front.attributes.position, { gap, y: ey, eyes, mouth } = d.face;
  for (let i = 0; i < p.count; i++) { // pressed in where the eyes and the mouth are sewn
    const x = p.getX(i), y = p.getY(i), near = (a, b, s) => Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (s * s));
    p.setZ(i, p.getZ(i) + 0.016 * (near(gap, ey, 0.032) + near(-gap, ey, 0.032)) + 0.008 * near(0, mouth[2], 0.035));
  }
  front.computeVertexNormals();
  head.push(front, tube(skull, F.linen, '#c4bcb0', { n: 8, arc: 0.5, lump: 0.04, shade: [0.45, 0.6, 0.9] }));
  [1, -1].forEach((s, i) => {
    const kind = eyes[i], x = s * gap, y = ey + (i ? 0.004 : 0), z = faceZ(x, y) + 0.007, n = V(x * 5, 0.05, -0.9);
    if (kind === 'none') return;
    if (kind !== 'hang') return head.push(k.button([x, y, z], n, kind === 'big' ? 0.0255 : 0.0195, kind === 'pale' ? 'buttonPale' : 'button'));
    const x1 = x + s * 0.008, y1 = y - 0.062;
    head.push(k.button([x1, y1, faceZ(x1, y1) - 0.009], n.clone().add(V(s * 0.25, -0.35, 0)), 0.0195, 'button'), k.string([[x, y, z - 0.004], [x + s * 0.007, y - 0.03, faceZ(x, y - 0.03) - 0.007], [x1, y1 + 0.012, faceZ(x1, y1) - 0.01]], 0.0022, '#a89878', 'linen'));
  });

  COSTUMES[d.id](k);

  // ---------- together: head on the neck, soot from the floor up, the size of the child ----------
  for (const g of [...head, ...body]) if (!g.attributes.sewn) g.setAttribute('sewn', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count), 1));
  const H = mergeGeometries(head), B = mergeGeometries(body), look = lookOf(d), at = V();
  const C = B.attributes.color, Q = B.attributes.position;
  for (let i = 0; i < Q.count; i++) { const h = (Q.getY(i) + (Math.sin(Q.getX(i) * 31) + Math.sin(Q.getZ(i) * 37)) * 0.035) / 0.62, s = 0.2 + 0.8 * Math.min(1, Math.max(0, h)) ** 1.1; C.setXYZ(i, C.getX(i) * s, C.getY(i) * s, C.getZ(i) * s); }
  H.scale(HEAD_SIZE, HEAD_SIZE, HEAD_SIZE).applyQuaternion(look).translate(...at.copy(neck).addScaledVector(up, 0.012).toArray());
  for (const { color: c } of [H.attributes, B.attributes]) for (let i = 0; i < c.count; i++) { // faded: a third of the way to grey-brown
    const x = c.getX(i), y = c.getY(i), z = c.getZ(i), l = x * 0.3 + y * 0.59 + z * 0.11, f = 0.38, k = 1.4; // k: seen from afar; close to the flashlight the material holds it back
    c.setXYZ(i, lerp(x, l * 1.03, f) * k, lerp(y, l, f) * k, lerp(z, l * 0.9, f) * k);
  }
  const size = (d.size || 1) * 1.04;
  return { body: B.scale(size, size, size), head: H.scale(size, size, size), neck: at.multiplyScalar(size).clone(), hands: arms.map((a) => a[2].clone().multiplyScalar(size)) };
}
// which way the head is turned: [turn, nod, tilt] of the data
export const lookOf = ({ look: [turn, nod, tilt] }) => new THREE.Quaternion().setFromEuler(new THREE.Euler(nod, turn, tilt, 'XYZ'));

// ---------- the costumes, made at home of what there was ----------
const HAIR = { dark: '#5a4a40', fair: '#a8926a', red: '#8a5238', grey: '#8a8278' };
const tail = (k, pts, w, tint, cell = 'cloth') => k.add(tube(pts.map((p, i) => [p, w * (1 - i * 0.08)]), k.F[cell], tint, { n: 5 }));
// hair: hanks of wool, uneven, shorter where it has burnt
const hair = (k, tint, o = {}) => k.hood('yarn', tint, { y0: 0.03, open: 0.19, over: 0.014, ragged: 0.035, lump: 0.09, turns: 1, ...o });
// a wing on its back, cut out of cardboard feather by feather: side 1 = right; keep = how much of it the fire has left
function wing(k, side, cell, tint, { span = 0.4, keep = 1, open = 0.5 } = {}) {
  const root = k.along(0.72).add(k.turned(side * 0.03, 0, 0.1)), n = 7;
  for (let i = 0; i < n; i++) {
    const v = i / (n - 1), a = 0.95 - v * 2.2, len = span * (1 - v * 0.42) * keep * (keep < 1 ? 0.7 + k.r() * 0.6 : 0.95 + k.r() * 0.1);
    const out = (d, y) => root.clone().add(k.turned(side * d * Math.cos(open), y, d * Math.sin(open) + i * 0.004)), c = Math.cos(a), q = Math.sin(a);
    k.add(strip([0, 0.35, 0.75, 1].map((u, j) => [out(len * u * c + 0.02, len * u * q + 0.05 - u * u * 0.05), [0.03, 0.044, 0.04, 0.008][j]]), k.turned(-side * q * Math.cos(open), c, -q * Math.sin(open)), k.F[cell], tint, keep < 1 ? [0.8, 0.5, 0.15, 0.05] : [0.7, 0.9, 1, 0.8].map((x) => x * (i % 2 ? 0.8 : 1))));
  }
}

export const COSTUMES = {
  knight(k) {
    const { F } = k;
    k.torso('knit', '#7c8288'); k.sleeves('knit', '#7c8288', { to: 0.9 }); k.trousers('knit', '#565a62', { to: 0.8 }); k.shoes();
    k.skirt('cloth', '#46546c', { len: 0.15, wide: 0.15, from: 0.86, ragged: 0.05, shade: [0.8, 0.95, 0.75, 0.9, 1] }); k.add(tube([[k.along(0.12), 0.142, 0.118], [k.along(0.17), 0.14, 0.116]], F.yarn, '#a89c84', { n: 10, caps: [0, 0], lump: 0.06 })); // tabard: a pillowcase with holes
    k.arms.forEach(([a, b]) => k.add(tube([[a.clone().add(V(0, 0.022, 0)), 0.058], [a.clone().lerp(b, 0.35), 0.066], [a.clone().lerp(b, 0.5), 0.05]], F.foil, '#c8ccd0', { lump: 0.16, caps: [1, 0] })));
    k.add(tube([[k.along(0.8), 0.112, 0.088], [k.along(0.98), 0.062, 0.058]], F.foil, '#b0b4b8', { n: 9, caps: [0, 0], lump: 0.12 }));
    k.hood('foil', '#ccd0d4', { y0: 0.0, open: 0.125, over: 0.02, ragged: 0.02, lump: 0.09, shade: 0.9, rows: 6 });
    k.hat([[0.226, 0.14, 0, 0, 0.128], [0.246, 0.138, 0, 0, 0.126]], 'foil', '#8c9094', { caps: [0, 0], lump: 0.05 }); // the rim over the eyes
    k.wear(strip([[[0, 0.245, -0.128], 0.013], [[0, 0.19, -0.128], 0.012], [[0.002, 0.135, -0.124], 0.01]], [1, 0, 0], F.foil, '#a8acb0'));
    k.wear(strip([[[0, 0.25, -0.13], 0.004], [[0, 0.315, -0.09], 0.02], [[0, 0.352, 0], 0.024], [[0, 0.32, 0.09], 0.02], [[0, 0.2, 0.135], 0.014], [[0, 0.08, 0.125], 0.008]], [1, 0, 0], F.foil, '#6c6e72'));
    const [, , w] = k.arms[1], g = w.clone().add(V(-0.01, -0.05, -0.02)); // the sword hangs from the other hand, bent
    k.add(strip([[g.clone().add(V(0, 0.1, 0.05)), 0.012], [g, 0.014], [g.clone().add(V(-0.01, -0.02, -0.01)), 0.055], [g.clone().add(V(-0.01, -0.045, -0.02)), 0.022], [g.clone().add(V(-0.03, -0.2, -0.09)), 0.022], [g.clone().add(V(-0.09, -0.29, -0.12)), 0.018], [g.clone().add(V(-0.13, -0.32, -0.12)), 0.004]], [0.5, 0, 0.86], F.card, '#b8a888', [1, 1, 1, 1, 0.6, 0.15, 0.05]));
  },
  fireman(k) {
    const { F } = k;
    k.torso('coatFire', '#e6e2d8', { fat: 1.03 }); k.skirt('coatFire', '#d8d2c6', { len: 0.19, wide: 0.16, ragged: 0.05 }); k.sleeves('coatFire', '#e6e2d8', { to: 0.85, fat: 1.12 }); k.trousers('cloth', '#4c4844'); k.shoes('shoe', '#c8c8c8');
    const red = '#4e2a22';
    k.hood('card', red, { y0: 0.2, open: 0, over: 0.03, ragged: 0, lump: 0.03, rows: 3, n: 12 });
    k.hat([[0.226, 0.158, 0, 0.012, 0.155], [0.242, 0.146, 0, 0.012, 0.14], [0.264, 0.12, 0, 0.004, 0.11]], 'card', red, { caps: [0, 0], wave: 0.012, lump: 0.1, shade: [0.3, 0.9] });
    k.wear(strip([[[0, 0.25, -0.145], 0.012], [[0, 0.35, -0.09], 0.02], [[0, 0.375, 0], 0.024], [[0, 0.345, 0.09], 0.02], [[0, 0.24, 0.15], 0.012]], [1, 0, 0], F.char, '#8a7a5a'));
    k.hood('cloth', '#48423c', { y0: 0.0, y1: 0.21, open: 0.24, over: 0.022, ragged: 0.03 }); // the flap over the neck
    const h = k.arms[1][2].clone().add(V(-0.01, -0.07, 0)); // a toy bucket, empty
    k.add(tube([[h.clone().add(V(0, -0.065, 0)), 0.072], [h.clone().add(V(0.004, -0.185, 0)), 0.052]], F.felt, '#4c2a22', { n: 10, caps: [0, 1], lump: 0.03, shade: [1, 0.7] }), k.string([h.clone().add(V(0, -0.065, 0.07)), h.clone().add(V(0, 0.005, 0.03)), h.clone().add(V(0, 0.005, -0.03)), h.clone().add(V(0, -0.065, -0.07))], 0.004, '#908878', 'foil'));
  },
  witch(k) {
    k.torso('bag', '#e0e0e8', { fat: 1.05 }); k.skirt('bag', '#e0e0e8', { len: 0.38, wide: 0.23, ragged: 0.07 }); k.sleeves('bag', '#e0e0e8', { to: 0.8, fat: 1.25, ragged: 0.035 }); k.shoes();
    hair(k, HAIR.grey, { y0: -0.08, open: 0.17, ragged: 0.06 });
    k.hat([[0.214, 0.178, 0, 0, 0.166], [0.232, 0.142, 0, 0, 0.13], [0.3, 0.1, 0.005, 0.02], [0.4, 0.058, 0.02, 0.05], [0.44, 0.034, 0.06, 0.1], [0.4, 0.012, 0.1, 0.15]], 'felt', '#2e2b30', { caps: [0, 1], wave: 0.035, lump: 0.06, shade: [0.35, 0.8, 1, 1, 0.8] });
  },
  cowboy(k) {
    k.torso('plaid', '#ffffff'); k.sleeves('plaid', '#ffffff', { to: 0.9 }); k.trousers('cloth', '#4c5464'); k.shoes('shoe', '#c0a080');
    k.skirt('felt', '#6a5038', { len: -0.02, wide: 0.135, from: 0.88, ragged: 0.03 }); // waistcoat
    k.add(tube([[k.along(0.86), 0.1, 0.09], [k.along(0.99), 0.055, 0.055]], k.F.cloth, '#7a3428', { caps: [0, 0], n: 8, lump: 0.2 }));
    hair(k, HAIR.fair, { y0: 0.09 });
    k.hat([[0.226, 0.17, 0, 0.008, 0.155], [0.238, 0.15, 0, 0.008, 0.14], [0.25, 0.131, 0, 0, 0.12], [0.292, 0.112, 0, 0.012, 0.1], [0.3, 0.075, 0.03, 0.03, 0.055]], 'felt', '#54432f', { caps: [0, 1], wave: 0.015, lump: 0.1, shade: [0.12, 0.6, 0.6, 1, 0.6] });
  },
  ladybird(k) {
    k.torso('knit', '#3c3836'); k.sleeves('knit', '#3c3836', { to: 0.95 }); k.trousers('knit', '#3c3836', { to: 0.9 }); k.shoes(); k.skirt('knit', '#2c2826', { len: 0.17, wide: 0.17, ragged: 0.06 });
    for (const s of [1, -1]) { // the shell: two halves of cardboard on strings
      const P = []; for (let i = 0; i <= 6; i++) { const v = i / 6, w = Math.sin(Math.PI * (0.08 + v * 0.84)), row = []; for (let j = 0; j <= 4; j++) { const u = j / 4; row.push(k.along(1.02 - v * 1.2).add(k.turned(s * (0.012 + u * 0.19 * w), 0, 0.095 + 0.09 * w * (1 - u * u) - 0.05 * u))); } P.push(row); }
      k.add(net(P, k.F.dots, '#ffffff', { shade: (i, j) => (s < 0 && i > 2 ? [1, 1, 1, 0.45, 0.2, 0.1, 0.07][i] : j === 4 ? 0.5 : 1) }));
    }
    k.hood('felt', '#3a3634', { y0: 0.0, open: 0.16, over: 0.012, ragged: 0 });
    k.wear(k.string([[0.05, 0.31, 0], [0.075, 0.39, -0.02], [0.13, 0.42, -0.03]], 0.004, '#807468'), k.string([[-0.05, 0.31, 0], [-0.07, 0.345, 0.0]], 0.004, '#807468'), tube([[[0.13, 0.42, -0.03], 0.017], [[0.145, 0.425, -0.032], 0.015]], k.F.wool, '#4a4442', { n: 5 }));
  },
  gnome(k) {
    k.torso('felt', '#464c38', { fat: 1.08 }); k.skirt('felt', '#464c38', { len: 0.12, wide: 0.17 }); k.sleeves('felt', '#464c38', { to: 0.85, fat: 1.1 }); k.trousers('knit', '#6c5a48'); k.shoes('shoe', '#b08868');
    k.add(tube([[k.along(0.12), 0.132, 0.115], [k.along(0.2), 0.128, 0.11]], k.F.shoe, '#a08868', { n: 10, caps: [0, 0] }));
    hair(k, HAIR.grey, { y0: 0.06 });
    k.hat([[0.222, 0.142, 0, 0, 0.13], [0.27, 0.122, 0, 0.01, 0.112], [0.3, 0.09, -0.01, 0.05], [0.28, 0.055, -0.03, 0.115], [0.2, 0.036, -0.05, 0.15], [0.09, 0.016, -0.05, 0.16]], 'felt', '#40302a', { caps: [0, 1], lump: 0.1, shade: [0.4, 1, 1, 0.8, 0.5, 0.15] });
    k.add(tube([[k.neck.clone().add(V(0.02, 0.02, -0.075)), 0.06, 0.022], [k.along(0.76).add(V(0.02, 0, -0.115)), 0.066, 0.026], [k.along(0.6).add(V(0.03, 0, -0.12)), 0.04, 0.02], [k.along(0.5).add(V(0.02, 0, -0.12)), 0.012, 0.01]], k.F.wool, '#4c463c', { lump: 0.35, shade: [0.6, 1, 0.45, 0.08] })); // the beard has slipped off the face
  },
  fairy(k) {
    k.torso('crepe', '#7a7082'); k.sleeves('crepe', '#7a7082', { to: 0.05, fat: 1.35, ragged: 0.03 }); k.shoes('shoe', '#d8d0d8');
    k.skirt('crepe', '#665e6c', { len: 0.33, wide: 0.24, ragged: 0.06 }); k.skirt('lace', '#8c8490', { len: 0.22, wide: 0.215, ragged: 0.06 });
    hair(k, HAIR.fair, { y0: -0.05, ragged: 0.05 });
    k.hat([[0.222, 0.137, 0, 0, 0.126], [0.3, 0.1, 0, 0.02], [0.37, 0.055, 0.015, 0.06], [0.39, 0.03, 0.05, 0.1]], 'crepe', '#5c5466', { caps: [0, 0], ragged: 0.05, lump: 0.1, shade: [0.9, 1, 0.5, 0.6] }); // the tip has burnt off
    const veil = [[0.37, 0.06, 0.015, 0.06], [0.32, 0.105, 0, 0.02], [0.2, 0.158, 0, 0, 0.148], [0.06, 0.17, 0, 0, 0.155], [-0.1, 0.17, 0, 0.02, 0.15]]; // a piece of net curtain, over half of the face
    k.hat(veil, 'lace', '#a09a94', { from: 0.84, arc: 0.62, caps: [0, 0], ragged: 0.05, lump: 0.1 });
  },
  astronaut(k) {
    const { F } = k, silver = '#a8acb0';
    k.torso('foil', silver, { fat: 1.14 }); k.sleeves('foil', silver, { to: 0.95, fat: 1.2 }); k.trousers('foil', silver, { to: 0.95, fat: 1.2 }); k.shoes('shoe', '#d0d0d0');
    const c = k.along(0.55).add(k.turned(0, 0, -0.14)), box = tube([[c.clone().add(V(0, -0.075, 0)), 0.12, 0.06, 0], [c.clone().add(V(0, 0.075, 0)), 0.12, 0.06, 0]], F.box, '#ffffff', { n: 4, from: 0.125, lump: 0.02 });
    k.add(box, strip([[c.clone().add(k.turned(0, -0.075, -0.045)), 0.084], [c.clone().add(k.turned(0, 0.075, -0.045)), 0.084]], k.turned(1, 0, 0), F.box, '#ffffff'));
    tail(k, [c.clone().add(V(-0.09, -0.03, 0)), c.clone().add(V(-0.19, -0.12, -0.02)), c.clone().add(V(-0.2, -0.3, 0.02)), c.clone().add(V(-0.14, -0.42, -0.02))], 0.022, '#8c8c88', 'wool');
    k.hood('foil', silver, { y0: -0.01, open: 0.15, over: 0.03, ragged: 0, lump: 0.1, rows: 6 });
    k.wear(tube([[[0, 0.15, -0.075], 0.118, 0.142], [[0, 0.15, -0.1], 0.112, 0.136]], F.card, '#8c8880', { n: 14, caps: [0, 0], lump: 0.02 })); // the ring of the helmet
  },
  angel(k) {
    k.torso('cloth', '#b4aea4'); k.skirt('cloth', '#b4aea4', { len: 0.41, wide: 0.21, ragged: 0.05 }); k.sleeves('cloth', '#b4aea4', { to: 0.75, fat: 1.3, ragged: 0.03 });
    wing(k, 1, 'card', '#a8a298'); wing(k, -1, 'card', '#a8a298', { keep: 0.6 });
    hair(k, HAIR.fair, { y0: -0.03 });
    k.hat([[0.205, 0.142, 0, 0, 0.13], [0.23, 0.14, 0, 0, 0.128]], 'foil', '#a89860', { caps: [0, 0], lump: 0.2 });
    k.wear(k.string([[0, 0.22, 0.13], [0.02, 0.3, 0.17], [0.09, 0.28, 0.24], [0.13, 0.17, 0.25], [0.07, 0.1, 0.24], [0.0, 0.14, 0.2]], 0.006, '#a89860', 'foil')); // what is left of the halo
  },
  cat(k) {
    const { F } = k, fur = '#4c4a4c';
    k.torso('felt', fur, { fat: 1.05 }); k.sleeves('felt', fur, { to: 0.95 }); k.trousers('felt', fur, { to: 0.95 }); k.shoes();
    k.hood('felt', fur, { y0: 0.0, open: 0.16, over: 0.014, ragged: 0 });
    for (const [s, h, b] of [[1, 0.09, 0.8], [-1, 0.012, 0.08]]) k.wear(net([[[0.03, 0.29], [0.1, 0.255]], [[0.05, 0.29 + h * 0.6], [0.1, 0.27 + h * 0.5]], [[0.08, 0.29 + h], [0.086, 0.288 + h]]].map((q) => [q[0], q[1]].map(([x, y]) => V(s * x, y, -0.02))), F.felt, fur, { shade: (i) => (i ? b : 1) }));
    for (const a of [-0.012, 0.012]) for (const s of [1]) k.wear(k.string([[s * 0.035, 0.115, faceZ(0.035, 0.115) - 0.004], [s * 0.1, 0.112 + a, faceZ(0.09, 0.115) - 0.006]], 0.0016, '#403a34'));
    tail(k, [k.hip.clone().add(V(0, -0.06, 0.08)), k.hip.clone().add(V(-0.15, -0.09, 0.14)), k.hip.clone().add(V(-0.3, -0.1, 0.05)), k.hip.clone().add(V(-0.36, -0.1, -0.1))], 0.026, fur, 'felt');
  },
  princess(k) {
    const pink = '#7e6062';
    k.torso('cloth', pink); k.skirt('cloth', pink, { len: 0.42, wide: 0.27, ragged: 0.06, turns: 2 }); k.skirt('lace', '#90847c', { len: 0.1, wide: 0.19, ragged: 0.04 }); k.sleeves('cloth', pink, { to: 0.02, fat: 1.5, ragged: 0.02 }); k.shoes();
    hair(k, HAIR.dark, { y0: 0.05, ragged: 0.02 });
    k.wear(tube([[[0.12, 0.13, 0.01], 0.026], [[0.142, 0.04, -0.01], 0.03], [[0.14, -0.06, -0.02], 0.026], [[0.13, -0.15, -0.03], 0.016]], k.F.yarn, HAIR.dark, { lump: 0.2 }), tube([[[-0.12, 0.13, 0.01], 0.026], [[-0.14, 0.06, 0], 0.022]], k.F.yarn, HAIR.dark, { lump: 0.2, burn: 0.12 }));
    k.hat([[0.25, 0.115, 0.02, 0, 0.108], [0.31, 0.128, 0.035, 0, 0.12]], 'foil', '#b8a468', { n: 16, caps: [0, 0], ragged: 0.03, burn: 0.8, lump: 0.02 });
  },
  nurse(k) {
    k.torso('apron', '#ffffff'); k.skirt('apron', '#ffffff', { len: 0.32, wide: 0.2 }); k.sleeves('cloth', '#6c7280', { to: 0.1, ragged: 0.01, fat: 1.2 }); k.shoes('shoe', '#ffffff');
    hair(k, HAIR.red, { y0: -0.02 });
    k.hood('felt', '#a4a4a8', { y0: 0.215, y1: 0.315, open: 0.02, over: 0.02, ragged: 0, rows: 3, lump: 0.03 });
  },
  pirate(k) {
    k.torso('sailor', '#b0aca4'); k.sleeves('sailor', '#b0aca4', { to: 0.8 }); k.trousers('cloth', '#4a3c34', { to: 0.5 }); k.shoes(); k.add(tube([[k.along(0.02), 0.13, 0.108], [k.along(0.14), 0.127, 0.106]], k.F.cloth, '#7a3428', { n: 10, caps: [0, 0], lump: 0.12 }));
    hair(k, HAIR.dark, { y0: 0.02 });
    k.hood('cloth', '#562c26', { y0: 0.21, open: 0, over: 0.022, ragged: 0.025, rows: 3 });
    const s = -k.d.face.gap; k.wear(tube([[[s, 0.178, faceZ(s, 0.178) - 0.008], 0.03, 0.034], [[s, 0.178, faceZ(s, 0.178) - 0.014], 0.026, 0.03]], k.F.felt, '#282422', { n: 8 }), k.string([[0.1, 0.225, -0.066], [0.03, 0.212, -0.112], [s, 0.196, faceZ(s, 0.196) - 0.008], [-0.112, 0.16, -0.06]], 0.0045, '#282422'));
  },
  devil(k) {
    const red = '#5e2a22';
    k.torso('knit', red); k.sleeves('knit', red, { to: 0.95 }); k.trousers('knit', red, { to: 0.9 }); k.shoes(); k.hood('felt', red, { y0: 0.0, open: 0.16, over: 0.014, ragged: 0 });
    for (const [s, h, b] of [[1, 1, 1], [-1, 0.35, 0.1]]) k.wear(tube([[[s * 0.06, 0.285, -0.03], 0.024], [[s * 0.088, 0.285 + 0.055 * h, -0.04], 0.018], [[s * 0.084, 0.285 + 0.11 * h, -0.045], 0.006]], k.F.card, '#5a4c40', { n: 6, burn: b, lump: 0.1 }));
    tail(k, [k.hip.clone().add(V(0.05, -0.02, 0.1)), k.hip.clone().add(V(0.2, -0.05, 0.2)), k.hip.clone().add(V(0.24, -0.3, 0.2)), k.hip.clone().add(V(0.3, -0.47, 0.12))], 0.014, red);
  },
  bee(k) {
    k.torso('bee', '#b4ac9c', { fat: 1.12 }); k.sleeves('knit', '#3a3632', { to: 0.95 }); k.trousers('knit', '#3a3632', { to: 0.9 }); k.shoes(); k.skirt('bee', '#8c8478', { len: 0.12, wide: 0.16 });
    for (const s of [1, -1]) { const p = (x, y, z) => k.along(0.75).add(k.turned(s * x, y, z)); k.add(k.string([p(0.02, 0, 0.1), p(0.16, 0.13, 0.17), p(0.3, 0.12, 0.2), p(0.29, -0.02, 0.19), p(0.14, -0.07, 0.15), p(0.02, 0, 0.1)], 0.005, '#8c8474')); } // wings: the film has melted, the wire is left
    k.hood('knit', '#3a3632', { y0: 0.0, open: 0.16, over: 0.014, ragged: 0 });
    k.wear(k.string([[0.04, 0.31, -0.02], [0.06, 0.4, -0.04], [0.04, 0.45, -0.1]], 0.004, '#8c8474'), k.string([[-0.04, 0.31, -0.02], [-0.08, 0.36, -0.03], [-0.15, 0.33, -0.05], [-0.17, 0.27, -0.06]], 0.004, '#8c8474'));
  },
  cook(k) {
    k.torso('coatWhite', '#fff4dc'); k.skirt('coatWhite', '#d0c4ac', { len: 0.3, wide: 0.18 }); k.sleeves('cloth', '#b0a894', { to: 0.75, fat: 1.1 }); k.shoes(); hair(k, HAIR.dark, { y0: 0.08 });
    k.hat([[0.2, 0.139, 0, 0, 0.127], [0.262, 0.134, 0, 0, 0.124], [0.3, 0.13, 0.03, 0.02], [0.29, 0.09, 0.09, 0.04], [0.23, 0.04, 0.135, 0.05]], 'paper', '#8c867c', { caps: [0, 1], lump: 0.13, shade: [0.35, 0.8, 0.9, 0.3, 0.08] });
    k.hat([[0.2, 0.152, 0, 0, 0.14], [0.236, 0.15, 0, 0, 0.138]], 'cloth', '#3a342e', { caps: [0, 0], lump: 0.05 }); // the band: without it the hat is a bald head
  },
  doctor(k) {
    k.torso('coatWhite', '#ffffff', { fat: 1.14 }); k.skirt('coatWhite', '#ffffff', { len: 0.38, wide: 0.2, ragged: 0.05 }); k.sleeves('cloth', '#b8b2a6', { to: 0.8, fat: 1.35, ragged: 0.02, only: 0 }); k.sleeves('cloth', '#b8b2a6', { to: 0.15, fat: 1.35, ragged: 0.05, only: 1 }); k.shoes();
    hair(k, HAIR.dark, { y0: 0.06 });
    k.hat([[0.222, 0.137, 0, 0, 0.126], [0.242, 0.133, 0, 0, 0.122]], 'shoe', '#a09080', { caps: [0, 0], lump: 0.02 });
    k.wear(k.button([0.012, 0.24, -0.133], [0.1, 0.12, -1], 0.036, 'foil')); // the mirror
    const n = k.neck, f = k.along(0.55).add(k.turned(0.02, 0, -0.125)); k.add(k.string([n.clone().add(k.turned(0.07, -0.02, 0.03)), n.clone().add(k.turned(0.085, -0.08, -0.08)), f, f.clone().add(V(0, -0.09, -0.01))], 0.0045, '#6c6256', 'felt'), k.string([n.clone().add(k.turned(-0.07, -0.02, 0.03)), n.clone().add(k.turned(-0.075, -0.08, -0.085)), f], 0.0045, '#6c6256', 'felt'), k.button(f.clone().add(V(0, -0.1, -0.012)), k.turned(0, 0, -1), 0.02, 'foil'));
  },
  rider(k) {
    k.torso('cloth', '#38343a'); k.sleeves('cloth', '#38343a', { to: 0.9 }); k.trousers('cloth', '#38343a'); k.shoes(); hair(k, HAIR.dark, { y0: 0.05 });
    k.wear(tube([[[0, 0.145, 0.003], 0.127, 0.114], [[0, 0.178, 0.003], 0.13, 0.117], [[0, 0.21, 0.003], 0.127, 0.114]], k.F.cloth, '#5a3034', { n: 14, caps: [0, 0], lump: 0.02 })); // the mask, with the buttons sewn on over it
    [1, -1].forEach((s) => k.wear(k.button([s * 0.05, 0.178, faceZ(0.05, 0.178) - 0.0085], [s * 0.25, 0.05, -0.9], 0.0195, 'button')));
    k.hat([[0.232, 0.175, 0, 0.006, 0.158], [0.246, 0.134, 0, 0.006, 0.127], [0.285, 0.12, 0, 0.01, 0.108], [0.295, 0.08, 0.02, 0.02]], 'felt', '#3c383c', { caps: [0, 1], wave: 0.02, shade: [0.4, 0.8, 1, 1] });
    const P = []; for (let i = 0; i <= 6; i++) { const v = i / 6, row = []; for (let j = 0; j <= 8; j++) { const u = j / 4 - 1, a = u * lerp(1.5, 1.05, v), w = lerp(0.135, 0.33, v); row.push(k.along(0.93).add(k.turned(Math.sin(a) * w, -v * 0.72 + (i === 6 ? (j % 2) * 0.1 * k.r() : 0), 0.03 + Math.cos(a) * w * 0.8 + (v > 0.2 ? 0.05 : 0)))); } P.push(row); }
    k.add(net(P, k.F.cloth, '#5c2830', { shade: (i) => [0.6, 1, 1, 0.8, 0.6, 0.35, 0.1][i] }));
  },
  sweep(k) {
    k.torso('coatBlack', '#ffffff'); k.skirt('coatBlack', '#ffffff', { len: 0.1, wide: 0.16 }); k.sleeves('coatBlack', '#ffffff', { to: 0.85 }); k.trousers('cloth', '#2c2826'); k.shoes(); hair(k, HAIR.red, { y0: 0.07 });
    k.hat([[0.222, 0.16, 0, 0.004, 0.146], [0.238, 0.136, 0, 0.004, 0.127], [0.28, 0.12, -0.01, 0, 0.113], [0.325, 0.112, -0.03, 0.02, 0.1]], 'felt', '#3c3834', { caps: [0, 1], wave: 0.015, lump: 0.08, shade: [0.35, 0.7, 1, 0.8] });
    const c = k.along(0.45); for (const q of [0, 0.014]) k.add(k.string(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * TAU; return c.clone().add(k.turned(0.02 + Math.cos(a) * 0.16, Math.sin(a) * 0.15 + q, 0.02 + Math.cos(a + 0.6) * 0.135)); }), 0.006, '#6c6258')); // a coil of wire over the shoulder
  },
  policeman(k) {
    k.torso('uniform', '#ffffff', { fat: 1.06 }); k.skirt('uniform', '#c0c0c0', { len: 0.1, wide: 0.16 }); k.sleeves('cloth', '#343c4e', { to: 0.85, fat: 1.08 }); k.trousers('cloth', '#343c4e'); k.shoes(); hair(k, HAIR.fair, { y0: 0.08 });
    k.hat([[0.226, 0.138, 0, 0, 0.127], [0.26, 0.142, 0, 0, 0.13], [0.295, 0.17, 0.01, 0.01, 0.16], [0.31, 0.12, 0.03, 0.02]], 'cloth', '#343c4e', { caps: [0, 1], shade: [0.5, 0.8, 1, 1] });
    k.wear(net([[-0.11, 0.222, -0.085], [-0.05, 0.217, -0.13], [0.02, 0.216, -0.138], [0.06, 0.218, -0.128]].map(([x, y, z], i) => [V(x, y + 0.012, z), V(x * 1.15, y + 0.004, z - [0.02, 0.045, 0.045, 0.01][i])]), k.F.shoe, '#807870'), k.button([0, 0.272, -0.152], [0, 0.1, -1], 0.022, 'foil')); // the peak is torn off on one side
  },
};
