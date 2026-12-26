import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from './textures.js';
import { FLOORS, WALLS, WALL_H, DOOR_H } from './legend.js';

// Furniture built from simple shapes. Local space: origin = tile centre on the floor,
// +z = the back of the prop (towards the wall it stands against), -z = its front.

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Map the geometry's 0..1 UVs onto an atlas cell, add a vertex colour (tint: 0..1 = grey, '#rrggbb' = a colour), drop the index
// (written out over plain arrays: thousands of pieces go through here while the game is being built)
export function skin(geo, cell, tint = 1) {
  const g = geo.index ? unindexed(geo) : geo, uv = g.attributes.uv, a = uv.array, n = uv.count, C = new Float32Array(n * 3);
  const [r, gr, b] = typeof tint === 'string' ? COLOR.set(tint).toArray() : [tint, tint, tint], w = cell.u1 - cell.u0, h = cell.v1 - cell.v0;
  for (let i = 0, k = 0; i < n; i++, k += 3) { a[i * 2] = cell.u0 + a[i * 2] * w; a[i * 2 + 1] = cell.v0 + a[i * 2 + 1] * h; C[k] = r; C[k + 1] = gr; C[k + 2] = b; }
  uv.needsUpdate = true;
  g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  return g;
}
const COLOR = new THREE.Color();
function unindexed(geo) {
  const g = new THREE.BufferGeometry(), at = geo.index.array, n = at.length;
  for (const name in geo.attributes) {
    const { array, itemSize: s } = geo.attributes[name], out = new Float32Array(n * s);
    for (let i = 0, k = 0; i < n; i++) for (let c = 0, from = at[i] * s; c < s; c++) out[k++] = array[from + c];
    g.setAttribute(name, new THREE.BufferAttribute(out, s));
  }
  return g;
}
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
export function place(geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {}) { // turned around z, then x, then y, then moved
  return rx || ry || rz || x || y || z ? geo.applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), ONE)) : geo;
}
export const box = (w, h, d, cell, at, tint) => place(skin(new THREE.BoxGeometry(w, h, d), cell, tint), at);
export const cyl = (r0, r1, h, seg, cell, at, tint) => place(skin(new THREE.CylinderGeometry(r0, r1, h, seg), cell, tint), at);
export const plane = (w, h, cell, at, tint) => place(skin(new THREE.PlaneGeometry(w, h), cell, tint), at);
export const ball = (r, cell, at, tint) => place(skin(new THREE.SphereGeometry(r, 10, 7), cell, tint), at);
export const ring = (r, tube, cell, at, tint) => place(skin(new THREE.TorusGeometry(r, tube, 5, 24), cell, tint), at);

// Dust sheet look: deterministic lumps so shared corners stay welded, flat-shaded facets
function lumpy(geo, amount, seed) {
  const p = geo.attributes.position;
  const hash = (a) => { const s = Math.sin(a) * 43758.5453; return s - Math.floor(s) - 0.5; };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y < 0.02) continue;
    const k = x * 12.99 + y * 78.23 + z * 37.72 + seed;
    p.setXYZ(i, x + hash(k) * amount, y + hash(k + 1.7) * amount * 0.6, z + hash(k + 3.1) * amount);
  }
  geo.computeVertexNormals();
  return geo;
}
const sheetBox = (w, h, d, cell, at, seed) => {
  const g = skin(new THREE.BoxGeometry(w, h, d, 3, 2, 3), cell);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setXYZ(i, p.getX(i) * 1.12, p.getY(i), p.getZ(i) * 1.12); // sheet flares out at the bottom
  g.translate(at.x || 0, at.y || 0, at.z || 0);
  return lumpy(g, 0.1, seed);
};

export const merge = (parts) => mergeGeometries(parts);

// Adds the furniture of every floor to the part of the hotel it is drawn with: part(f, x, z) = { props: [geometry], gold: [geometry], inst: { shape: [matrix] } }.
// Returns the shapes of the repeated ones and where the reception bell is.
export function* buildProps(map, F, part) {
  const { w, h } = map;
  const r = mulberry32(31);
  let f = 0; // the floor being furnished; everything below works in its own coordinates (floor = 0)
  const at = (x, z) => map.at(f, x, z);
  const add = (x, z, geo, kind = 'props') => { if (geo) part(f, x, z)[kind].push(geo.translate(0, FLOORS[f].y, 0)); };
  const repeat = (shape, x, z, m) => (part(f, x, z).inst[shape] ??= []).push(m.premultiply(new THREE.Matrix4().makeTranslation(0, FLOORS[f].y, 0)));
  const m4 = (x, y, z, ry, rz = 0, k = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ')), new THREE.Vector3(k, k, k));

  const wallDir = (x, z) => DIRS.find(([dx, dz]) => WALLS.includes(at(x + dx, z + dz)));
  // Put a local-space prop on tile (x,z): back against a wall if there is one
  const put = (geo, x, z, depth, opts = {}) => {
    const d = wallDir(x, z);
    let ry = opts.ry ?? 0, ox = 0, oz = 0;
    if (d && !opts.free) {
      ry = Math.atan2(d[0], d[1]);
      ox = d[0] * (0.5 - depth / 2);
      oz = d[1] * (0.5 - depth / 2);
    } else if (opts.alongZ) ry = Math.PI / 2;
    geo.rotateY(ry);
    geo.translate(x + 0.5 + ox, 0, z + 0.5 + oz);
    add(x, z, geo, opts.kind);
  };
  const runAlongZ = (x, z, c) => at(x, z - 1) === c || at(x, z + 1) === c;
  // Flat decoration hung on the wall next to tile (x,z)
  const onWall = (x, z, width, height, y, cell, tilt = 0) => {
    const d = wallDir(x, z);
    if (!d) return;
    const g = plane(width, height, cell, { rz: tilt, ry: Math.atan2(-d[0], -d[1]) });
    g.translate(x + 0.5 + d[0] * 0.49, y, z + 0.5 + d[1] * 0.49);
    add(x, z, g);
  };

  // The ceiling over a tile, however many floors up (metres above the floor being furnished)
  const ceilingOver = (x, z) => {
    let top = f;
    while (map.openAbove(top, x, z)) top = FLOORS.findIndex((u) => u.below === top);
    return FLOORS[top].y + WALL_H - FLOORS[f].y;
  };

  // Shared shapes for instanced props
  const tableGeo = merge([
    box(0.94, 0.2, 0.94, F.cloth, { y: 0.68 }),
    ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => box(0.05, 0.6, 0.05, F.darkWood, { x: a * 0.38, y: 0.3, z: b * 0.38 })),
  ]);
  const chairGeo = merge([
    box(0.42, 0.05, 0.42, F.darkWood, { y: 0.45 }),
    box(0.42, 0.5, 0.04, F.darkWood, { y: 0.72, z: 0.19 }),
    ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => box(0.04, 0.45, 0.04, F.darkWood, { x: a * 0.18, y: 0.225, z: b * 0.18 })),
  ]);
  const stoolGeo = merge([cyl(0.18, 0.18, 0.07, 8, F.leather, { y: 0.74 }), cyl(0.03, 0.03, 0.72, 5, F.metal, { y: 0.36 }), cyl(0.2, 0.2, 0.03, 8, F.metal, { y: 0.015 })]);

  const railing = (cell, tint) => merge([ // one metre of railing along x
    box(1.02, 0.07, 0.1, cell, { y: 1 }, tint), box(1, 0.04, 0.05, cell, { y: 0.1 }, tint * 0.8),
    ...[-0.375, -0.125, 0.125, 0.375].map((x) => cyl(0.022, 0.032, 0.9, 5, cell, { x, y: 0.55 }, tint)),
  ]);
  const crystalGeo = skin(new THREE.ConeGeometry(0.045, 0.28, 5).rotateX(Math.PI), F.glass, 0.8); // hangs, point down
  const counter = map.find('R');

  for (f = 0; f < FLOORS.length; f++) for (let z = 0; z < h; z++, yield)
    for (let x = 0; x < w; x++) {
      const c = at(x, z), cx = x + 0.5, cz = z + 0.5, seed = x * 31 + z * 17;
      switch (c) {
        case 'c': { // white column with gilded ends, up to the real ceiling
          const H = ceilingOver(x, z);
          add(x, z, merge([cyl(0.2, 0.23, H, 12, F.marble, { x: cx, y: H / 2, z: cz })]));
          add(x, z, merge([cyl(0.29, 0.31, 0.3, 12, F.gold, { x: cx, y: 0.15, z: cz }), cyl(0.32, 0.25, 0.3, 12, F.gold, { x: cx, y: H - 0.15, z: cz })]), 'gold');
          break;
        }
        case 'h': repeat('stools', x, z, m4(cx, 0, cz, r() * 6)); break;
        case 'm': case 'n': case 'Y': { const [sx, sz, yaw] = seatAt(map, f, x, z); repeat('chairs', x, z, m4(sx, 0, sz, yaw + (r() - 0.5) * (c === 'n' ? 0.6 : 0.1))); break; }
        case 'l': { // long table under a scorched cloth down to the floor, plates on both sides
          const side = at(x - 1, z) === 'l' ? 0.18 : -0.18; // towards the seats
          add(x, z, merge([box(1, 0.78, 1, F.cloth, { x: cx, y: 0.39, z: cz }, '#8a8078'), cyl(0.14, 0.1, 0.02, 10, F.marble, { x: cx + side, y: 0.793, z: cz }, '#8a8172'),
            ...((x * 7 + z * 5) % 3 ? [box(0.09, 0.022, 0.05, F.cloth, { x: cx + side, y: 0.81, z: cz + 0.02, ry: x + z * 1.7 }, '#2a2622')] : [])])); // what was on it has burnt to a crust
          break;
        }
        case 't': {
          repeat('tables', x, z, m4(cx, 0, cz, (r() - 0.5) * 0.2));
          for (const [ox, oz] of [[0, -0.6], [0.6, 0], [0, 0.6], [-0.6, 0]]) {
            const roll = r();
            if (roll < 0.15) continue; // missing chair
            const jx = (r() - 0.5) * 0.12, jz = (r() - 0.5) * 0.12;
            if (roll < 0.3) repeat('chairs', x, z, m4(cx + ox * 1.5 + jx, 0.21, cz + oz * 1.5 + jz, r() * 6, Math.PI / 2)); // knocked over
            else repeat('chairs', x, z, m4(cx + ox + jx, 0, cz + oz + jz, Math.atan2(ox, oz) + (r() - 0.5) * 0.5));
          }
          break;
        }
        case 's': // sofa segment under a dust sheet
          put(merge([sheetBox(1.0, 0.45, 0.8, F.sheet, { y: 0.225 }, seed), sheetBox(1.0, 0.5, 0.26, F.sheet, { y: 0.7, z: 0.27 }, seed + 9)]), x, z, 0.8, { ry: at(x - 1, z) === 's' || at(x + 1, z) === 's' ? 0 : r() * 6, alongZ: runAlongZ(x, z, 's') }); // several s = one long sofa
          break;
        case 'f': // armchair under a dust sheet
          put(merge([
            sheetBox(0.85, 0.45, 0.8, F.sheet, { y: 0.225 }, seed),
            sheetBox(0.85, 0.55, 0.22, F.sheet, { y: 0.72, z: 0.29 }, seed + 5),
            sheetBox(0.18, 0.25, 0.8, F.sheet, { x: -0.34, y: 0.57 }, seed + 7),
            sheetBox(0.18, 0.25, 0.8, F.sheet, { x: 0.34, y: 0.57 }, seed + 8),
          ]), x, z, 0.8, { free: !wallDir(x, z), ry: r() * 6 });
          break;
        case 'R': // reception counter
          put(merge([box(1.0, 1.02, 0.55, F.wood, { y: 0.51 }, '#a8735a'), box(1.04, 0.05, 0.76, F.marble, { y: 1.045, z: -0.06 })]), x, z, 0.72, { free: true, alongZ: runAlongZ(x, z, 'R') });
          put(merge([[0, 0.92, 0.84, 0.04], [0, 0.16, 0.84, 0.04], [-0.4, 0.54, 0.04, 0.8], [0.4, 0.54, 0.04, 0.8]].map(([a, b, ww, hh]) => box(ww, hh, 0.03, F.gold, { x: a, y: b, z: -0.285 }))), x, z, 0.72, { free: true, alongZ: runAlongZ(x, z, 'R'), kind: 'gold' }); // gilded panel towards the hall
          break;
        case 'b': { // bar counter with a few bottles
          const parts = [box(1.0, 1.02, 0.5, F.darkWood, { y: 0.51 }), box(1.02, 0.05, 0.66, F.wood, { y: 1.045 })];
          for (let i = 0, n = (r() * 3) | 0; i < n; i++) {
            const bx = (r() - 0.5) * 0.7, bz = (r() - 0.5) * 0.3;
            parts.push(cyl(0.035, 0.035, 0.24, 6, F.bottle, { x: bx, y: 1.19, z: bz }), cyl(0.012, 0.012, 0.08, 4, F.bottle, { x: bx, y: 1.35, z: bz }));
          }
          put(merge(parts), x, z, 0.66, { alongZ: runAlongZ(x, z, 'b') });
          break;
        }
        case 'k': // kitchen counter
          put(merge([box(1.0, 0.86, 0.62, F.cabinet, { y: 0.43 }), box(1.0, 0.04, 0.66, F.metal, { y: 0.88 })]), x, z, 0.66, { alongZ: runAlongZ(x, z, 'k') });
          break;
        case 'p': // cast-iron stove with a flue pipe to the ceiling
          put(merge([
            box(1.0, 0.85, 0.7, F.iron, { y: 0.425 }),
            box(0.7, 0.45, 0.02, F.oven, { y: 0.4, z: -0.36 }),
            cyl(0.13, 0.13, 0.03, 8, F.iron, { x: -0.22, y: 0.86 }),
            cyl(0.13, 0.13, 0.03, 8, F.iron, { x: 0.22, y: 0.86 }),
            cyl(0.07, 0.07, WALL_H - 0.85, 6, F.iron, { y: (WALL_H + 0.85) / 2, z: 0.22 }),
          ]), x, z, 0.7);
          break;
        case 'g': // grandfather clock, stopped at 23:58
          put(merge([
            box(0.5, 1.9, 0.35, F.darkWood, { y: 0.95 }),
            box(0.58, 0.22, 0.4, F.darkWood, { y: 2.0 }),
            plane(0.36, 0.36, F.clock, { y: 1.62, z: -0.18, ry: Math.PI }),
            plane(0.2, 0.7, F.iron, { y: 0.9, z: -0.18, ry: Math.PI }),
          ]), x, z, 0.4);
          break;
        case 'P': onWall(x, z, 0.8, 1.05, 1.75, F.portrait, (r() - 0.5) * 0.06); break;
        case 'T': onWall(x, z, 0.95, 0.75, 1.75, F.keys); break;
        case '*': { // chandelier under the real ceiling: three rings with crystals and candles; the higher the room, the bigger
          const top = ceilingOver(x, z), low = top <= WALL_H, k = low ? 0.5 : top / 6.2, y = low ? top - 1.05 : top * 0.6;
          const gold = [cyl(0.02, 0.02, top - y, 4, F.gold, { y: (top - y) / 2 }), ball(0.16 * k, F.gold, { y: -0.2 * k })], wax = [];
          for (const [rad, up, n] of [[1.1, 0, 16], [0.75, 0.45, 12], [0.4, 0.85, 8]]) {
            gold.push(ring(rad * k, 0.035 * k, F.gold, { y: up * k, rx: Math.PI / 2 }));
            for (let i = 0; i < n; i++) {
              const a = (i / n) * Math.PI * 2, px = Math.cos(a) * rad * k, pz = Math.sin(a) * rad * k;
              repeat('crystals', x, z, m4(cx + px, y + (up - 0.17) * k, cz + pz, a, 0, k));
              if (i % 2) wax.push(cyl(0.03 * k, 0.03 * k, 0.18 * k, 5, F.wax, { x: cx + px, y: y + (up + 0.12) * k, z: cz + pz }));
            }
          }
          for (let i = 0; i < 4; i++) gold.push(box(2.2 * k, 0.03 * k, 0.03 * k, F.gold, { ry: (i * Math.PI) / 4 }, 0.7));
          add(x, z, merge(gold).translate(cx, y, cz), 'gold');
          add(x, z, merge(wax));
          break;
        }
        case 'e': case 'a': { // an iron bed: two tiles, the head at the wall. e = a child's: a backpack beside it, an empty costume bag on the wall; a = an adult's
          const along = at(x + 1, z) === c && at(x - 1, z) !== c ? 'x' : at(x, z + 1) === c && at(x, z - 1) !== c && at(x - 1, z) !== c && at(x + 1, z) !== c ? 'z' : null;
          if (!along) break;
          const wall = (a, b) => WALLS.includes(at(a, b)), head = along === 'x' ? (wall(x - 1, z) ? 1 : -1) : (wall(x, z - 1) ? 1 : -1); // which way the feet point
          const kids = c === 'e', w2 = kids ? 0.78 : 0.96, blanket = pickOf(r, kids ? ['#b05c50', '#6088ac', '#b89c55', '#76a06c', '#a878a0'] : ['#5a2a68', '#4a2458']);
          const parts = [
            box(1.8, 0.16, w2, F.sheet, { y: 0.42 }), box(1.25, 0.06, w2 + 0.06, F.sheet, { x: 0.28, y: 0.51 }, blanket), box(0.4, 0.1, w2 - 0.2, F.sheet, { x: -0.65, y: 0.54, rz: 0.1 }, 1.2),
            ...[[-0.93, 0.95], [0.93, 0.7]].flatMap(([a, hh]) => [box(0.04, 0.05, w2, F.iron, { x: a, y: hh }, 1.6), ...[-0.5, -0.17, 0.17, 0.5].map((b) => box(0.03, hh, 0.03, F.iron, { x: a, y: hh / 2, z: b * (w2 - 0.04) }, 1.6))]),
          ];
          if (kids) {
            const pack = pickOf(r, ['#d84c40', '#4c7cd0', '#d8b444', '#58b458']);
            parts.push(box(0.24, 0.36, 0.3, F.sheet, { x: 0.5 + r() * 0.3, y: 0.18, z: 0.75, ry: r() * 2 }, pack), box(0.08, 0.2, 0.24, F.sheet, { x: -0.55, y: 0.1, z: 0.8, ry: 0.4 }, pack));
            parts.push(box(0.05, 1.15, 0.5, F.sheet, { x: -0.96, y: 1.45, z: 0.95 }, '#6c6862'), box(0.06, 0.03, 0.3, F.iron, { x: -0.95, y: 2.06, z: 0.95 })); // the bag the costume came in, empty
          }
          const g = merge(parts);
          if (along === 'x') { if (head < 0) g.scale(-1, 1, 1); flip(g, head < 0); g.translate(x + 1, 0, cz); } else { if (head < 0) g.scale(-1, 1, 1); flip(g, head < 0); g.rotateY(-Math.PI / 2); g.translate(cx, 0, z + 1); }
          add(x, z, g);
          break;
        }
        case 'y': // wardrobe
          put(merge([box(0.96, 2.05, 0.55, F.wood, { y: 1.05 }, 0.75), box(1.02, 0.08, 0.62, F.darkWood, { y: 2.1 }), box(0.015, 1.8, 0.02, F.darkWood, { y: 1.05, z: -0.28 }), ball(0.035, F.brass, { x: -0.07, y: 1.05, z: -0.3 }), ball(0.035, F.brass, { x: 0.07, y: 1.05, z: -0.3 })]), x, z, 0.6);
          break;
        case 'x': // plain table, desk (several = a long one)
          put(merge([box(1.0, 0.06, 0.85, F.wood, { y: 0.75 }, 0.8), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => box(0.06, 0.72, 0.06, F.darkWood, { x: a * 0.45, y: 0.36, z: b * 0.36 }))]), x, z, 0.85, { alongZ: runAlongZ(x, z, 'x') });
          break;
        case 'r': { // crates, one on another
          const a = 0.55 + r() * 0.3, parts = [box(0.86, a, 0.8, F.planks, { x: cx, y: a / 2, z: cz, ry: (r() - 0.5) * 0.3 }, 0.6 + r() * 0.3)];
          if (r() < 0.6) parts.push(box(0.55, 0.45, 0.5, F.planks, { x: cx + (r() - 0.5) * 0.2, y: a + 0.225, z: cz, ry: r() * 1.5 }, 0.6 + r() * 0.4));
          add(x, z, merge(parts));
          break;
        }
        case 'j': // stacked chairs: one the right way up, one upside down on it
          repeat('chairs', x, z, m4(cx - 0.05, 0, cz, r() * 0.5 - 0.25 + (r() < 0.5 ? Math.PI : 0)));
          repeat('chairs', x, z, m4(cx, 0.93, cz + 0.05, r() * 0.6, Math.PI));
          break;
        // the storage in the cellar (docs/AKT-1.md ch. 6): what was carried out of the hotel and never thrown away
        case 'I': { // a rack, open on both sides, full of odds and ends; several = a long one
          const parts = [...[-0.48, 0.48].flatMap((a) => [-0.2, 0.2].map((b) => box(0.035, 1.95, 0.035, F.iron, { x: a, y: 0.975, z: b }, 1.7))), ...[0.1, 0.62, 1.14, 1.66].map((y) => box(1, 0.03, 0.46, F.planks, { y }, 0.7))];
          for (const y of [0.115, 0.635, 1.155, 1.675]) for (let a = -0.36; a < 0.4;) {
            const w2 = 0.12 + r() * 0.26, hh = 0.1 + r() * 0.26, kind = r(), X = a + w2 / 2, Z = (r() - 0.5) * 0.12; a += w2 + 0.03 + r() * 0.12;
            if (X + w2 / 2 > 0.47) break;
            if (kind < 0.42) parts.push(box(w2, hh, 0.3, F.cloth, { x: X, y: y + hh / 2, z: Z, ry: (r() - 0.5) * 0.2 }, pickOf(r, ['#a8875a', '#8f7148', '#7c6a4c'])));
            else if (kind < 0.62) for (let i = 0; i < 3; i++) parts.push(cyl(0.045, 0.045, 0.15, 7, i % 2 ? F.bottle : F.glass, { x: X - 0.05 + i * 0.05, y: y + 0.075, z: Z + (i % 2) * 0.1 - 0.05 }, 0.35));
            else if (kind < 0.8) parts.push(cyl(0.11, 0.13, 0.2, 9, F.metal, { x: X, y: y + 0.1, z: Z }, 1.3));
            else parts.push(...[0, 1, 2].map((i) => box(w2, 0.045, 0.34, F.sheet, { x: X, y: y + 0.03 + i * 0.05, z: Z, ry: (r() - 0.5) * 0.1 }, pickOf(r, ['#8b8578', '#6d2a30', '#74705f'])))); // folded tablecloths
          }
          put(merge(parts), x, z, 0.5, { alongZ: runAlongZ(x, z, 'I') });
          break;
        }
        case 'J': { // a folding bed stood on its edge, the striped mattress still in it
          const parts = [];
          for (const s of [-1, 1]) {
            for (const [b, t] of [[0, '#8d8a7c'], [1, '#4f5a6e'], [2, '#8d8a7c'], [3, '#4f5a6e'], [4, '#8d8a7c']]) parts.push(box(0.155, 1.02, 0.12, F.sheet, { x: -0.31 + b * 0.155, y: 0.67, z: s * 0.085, rx: s * 0.03 }, t));
            parts.push(...[-0.42, 0.42].map((a) => cyl(0.014, 0.014, 1.2, 5, F.iron, { x: a, y: 0.66, z: s * 0.17, rx: s * 0.03 }, 2)), cyl(0.014, 0.014, 0.84, 5, F.iron, { y: 0.1, z: s * 0.17, rz: Math.PI / 2 }, 2));
          }
          parts.push(place(skin(new THREE.CylinderGeometry(0.145, 0.145, 0.775, 10, 1, false, 0, Math.PI), F.sheet, '#77766c'), { y: 1.17, rz: Math.PI / 2 }), ...[-0.42, 0.42].map((a) => cyl(0.05, 0.05, 0.03, 8, F.leather, { x: a, y: 0.05, rz: Math.PI / 2 }, 0.4)));
          const g = merge(parts); g.rotateY((r() - 0.5) * 0.3); add(x, z, g.translate(cx, 0, cz + (r() - 0.5) * 0.15));
          break;
        }
        case 'Q': { // old suitcases, one on another, the last one on its side
          const parts = [], one = (w2, hh, d, at2, tint) => { const c = [box(w2, hh, d, F.leather, {}, tint), box(w2 + 0.012, 0.02, d + 0.012, F.metal, {}, 0.9), ...[-0.3, 0.3].map((k) => box(0.05, hh + 0.012, d + 0.014, F.leather, { x: k * w2 }, '#8a6a48')), box(0.14, 0.025, 0.03, F.leather, { z: -d / 2 - 0.02 }, '#3a2a20')]; parts.push(place(merge(c), at2)); };
          let y = 0;
          for (let i = 0; i < 2 + (r() < 0.6); i++) { const hh = 0.17 + r() * 0.07; one(0.72 - i * 0.09, hh, 0.46 - i * 0.04, { x: (r() - 0.5) * 0.08, y: y + hh / 2, z: 0.02, ry: (r() - 0.5) * 0.35 }, pickOf(r, ['#c9a070', '#7d8a6c', '#b0705a', '#8d8478'])); y += hh; }
          if (r() < 0.6) one(0.5, 0.15, 0.36, { x: 0.1, y: y + 0.19, z: 0.05, rx: 1.42, ry: 0.25 }, '#9a8a74');
          put(merge(parts), x, z, 0.6);
          break;
        }
        case 'V': { // rolled carpets leaning in the corner
          const parts = [];
          for (let i = 0; i < 2 + (r() < 0.7); i++) {
            const R = 0.1 + r() * 0.05, H = 1.75 + r() * 0.5, lean = 0.1 + r() * 0.06, a = -0.32 + i * 0.32, cell = pickOf(r, [F.red0, F.green0, F.violet0, F.base0]), back = pickOf(r, ['#9a8a68', '#84745a', '#8c7f6e']);
            parts.push(place(merge([cyl(R, R, H, 10, F.cloth, {}, back), box(0.05, H, 0.02, cell, { x: 0.03, z: -R - 0.004, ry: 0.2 }, 0.9), cyl(R + 0.004, R + 0.004, 0.09, 10, cell, { y: H / 2 - 0.05 }, 0.9), cyl(R * 0.98, R * 0.98, 0.012, 10, F.cloth, { y: H / 2 + 0.004 }, 0.7), ring(R * 0.62, 0.012, F.darkWood, { y: H / 2 + 0.01, rx: Math.PI / 2 }), cyl(R * 0.28, R * 0.28, 0.014, 8, F.darkWood, { y: H / 2 + 0.008 }, 0.3), ...[-0.3, 0.32].map((k) => cyl(R + 0.008, R + 0.008, 0.03, 10, F.cloth, { y: k * H }, '#6a5a3c'))]), { x: a, y: H / 2, z: 0.1 - 0, rx: lean, rz: (r() - 0.5) * 0.08 }));
          }
          put(merge(parts), x, z, 0.55);
          break;
        }
        case '=': { // cartons with what was left of the carnival balls: paper chains, streamers, pointed hats
          const parts = [], PAPER = ['#c8463c', '#d8b040', '#4a86b8', '#5a9a58', '#c86a98'], carton = (w2, hh, d, at2) => parts.push(place(merge([box(w2, hh, d, F.cloth, { y: hh / 2 }, '#b08a5a'), box(w2 * 0.86, 0.01, d * 0.86, F.darkWood, { y: hh - 0.01 }, 0.25), ...[-1, 1].flatMap((s) => [box(w2 * 0.96, 0.012, d * 0.42, F.cloth, { y: hh + 0.05, z: s * (d / 2 + 0.13), rx: s * 0.7 }, '#a07c50'), box(w2 * 0.36, 0.012, d * 0.94, F.cloth, { y: hh + 0.02, x: s * (w2 / 2 + 0.11), rz: -s * 0.5 }, '#a07c50')])]), at2));
          const hh = 0.42 + r() * 0.12, up = r() < 0.5; carton(0.74, hh, 0.66, { x: (r() - 0.5) * 0.1, z: (r() - 0.5) * 0.1, ry: (r() - 0.5) * 0.4 });
          const top = up ? hh + 0.4 : hh; if (up) { parts.pop(); parts.push(box(0.78, hh, 0.7, F.cloth, { y: hh / 2 }, '#9c7a4e'), box(0.79, 0.012, 0.07, F.paper, { y: hh + 0.002 }, 0.6)); carton(0.6, 0.4, 0.54, { x: 0.04, y: hh, ry: r() - 0.5 }); }
          for (let i = 0; i < 3; i++) parts.push(cyl(0, 0.075, 0.2, 8, F.sheet, { x: (r() - 0.5) * 0.36, y: top + 0.03 + r() * 0.04, z: (r() - 0.5) * 0.3, rx: (r() - 0.5) * 1.6, rz: (r() - 0.5) * 1.6 }, pickOf(r, PAPER))); // hats
          for (let i = 0; i < 5; i++) { const s = r() < 0.5 ? -1 : 1, c = pickOf(r, PAPER), a = (r() - 0.5) * 0.4, len = 0.16 + r() * 0.3; parts.push(box(0.022, len, 0.004, F.sheet, { x: a, y: top - len / 2 + 0.03, z: s * (up ? 0.3 : 0.36), rz: (r() - 0.5) * 0.5 }, c), box(0.022, 0.004, 0.24, F.sheet, { x: a, y: top + 0.03, z: s * 0.2, rx: s * 0.2 }, c)); } // streamers over the edge
          for (let i = 0; i < 9; i++) parts.push(ring(0.035, 0.006, F.sheet, { x: -0.3 + i * 0.075, y: top + 0.05 + Math.sin(i * 1.3) * 0.03, z: -0.12 + Math.cos(i) * 0.03, rx: i % 2 ? 1.4 : 0.2, ry: i * 0.5 }, PAPER[i % 5])); // a paper chain
          add(x, z, merge(parts).translate(cx, 0, cz));
          break;
        }
        case 'H': { // cloakroom: a rail with children's jackets, still there
          const parts = [box(1, 0.04, 0.04, F.metal, { y: 1.55 }), box(0.04, 1.55, 0.04, F.metal, { x: at(x - 1, z) === 'H' ? 0.48 : -0.48, y: 0.78 })];
          for (let i = 0; i < 3; i++) {
            if (r() < 0.12) continue;
            const c = pickOf(r, ['#7a2f2a', '#2f4a7a', '#8a6a2a', '#3a6a4a', '#6a4a6a', '#4a4a4a']), len = 0.6 + r() * 0.2, a = -0.32 + i * 0.32;
            parts.push(cyl(0.09, 0.17, len, 6, F.sheet, { x: a, y: 1.48 - len / 2 }, c), box(0.08, len * 0.75, 0.09, F.sheet, { x: a, y: 1.42 - len * 0.38, z: -0.17, rx: 0.12 }, c), box(0.08, len * 0.75, 0.09, F.sheet, { x: a, y: 1.42 - len * 0.38, z: 0.17, rx: -0.12 }, c));
          }
          put(merge(parts), x, z, 0.5);
          break;
        }
        case 'i': { // boiler: the block of tiles is one tank lying on bricks
          if (at(x - 1, z) === 'i' || at(x, z - 1) === 'i') break;
          let x1 = x, z1 = z;
          while (at(x1, z) === 'i') x1++;
          while (at(x, z1) === 'i') z1++;
          const L = x1 - x, mx = (x + x1) / 2, mz = (z + z1) / 2, R = (z1 - z) * 0.46;
          add(x, z, merge([
            cyl(R, R, L * 0.92, 14, F.metal, { x: mx, y: R + 0.3, z: mz, rz: Math.PI / 2 }, '#9a7a64'), box(L * 0.8, 0.5, R * 1.5, F.iron, { x: mx, y: 0.25, z: mz }, 1.5),
            box(0.7, 0.55, 0.1, F.oven, { x: mx, y: 0.75, z: z + 0.1 }), ...[-0.35, 0.35].map((k) => cyl(R + 0.03, R + 0.03, 0.08, 14, F.iron, { x: mx + L * k, y: R + 0.3, z: mz, rz: Math.PI / 2 }, 1.5)),
            cyl(0.16, 0.16, WALL_H - R * 2, 8, F.metal, { x: mx + L * 0.3, y: (WALL_H + R * 2 + 0.3) / 2, z: mz }, '#9a7a64'),
          ]));
          break;
        }
        case 'D': add(x, z, doorFrame(x, z, at, F)); break;
      }
    }

  // Bell and guest book on the middle of the reception counter
  const bell = counter[counter.length >> 1];
  if (bell) {
    const { x, z } = bell;
    f = bell.f;
    const along = runAlongZ(x, z, 'R');
    const g = merge([
      cyl(0.05, 0.05, 0.015, 8, F.brass, { x: 0.25, y: 1.08 }),
      place(skin(new THREE.SphereGeometry(0.045, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), F.brass), { x: 0.25, y: 1.085 }),
      box(0.44, 0.015, 0.31, F.darkWood, { x: -0.15, y: 1.075 }),
      box(0.21, 0.02, 0.29, F.pages, { x: -0.255, y: 1.09, rz: 0.06 }),
      box(0.21, 0.02, 0.29, F.pages, { x: -0.045, y: 1.09, rz: -0.06 }),
    ]);
    if (along) g.rotateY(Math.PI / 2);
    g.translate(x + 0.5, 0, z + 0.5);
    add(x, z, g);
  }

  return {
    shapes: { tables: tableGeo, chairs: chairGeo, stools: stoolGeo, rail: railing(F.gold, 1), railDark: railing(F.darkWood, 1.3), crystals: crystalGeo },
    bell: bell && { f: bell.f, x: bell.x + 0.5, y: FLOORS[bell.f].y + 1.1, z: bell.z + 0.5 },
  };
}

// Which way a seat faces: the long table next to it, otherwise the stage (north). Yaw 0 = north.
function seatYaw(map, f, x, z) {
  const table = (dx, dz) => 'lx'.includes(map.at(f, x + dx, z + dz));
  return table(1, 0) ? -Math.PI / 2 : table(-1, 0) ? Math.PI / 2 : table(0, 1) ? Math.PI : 0;
}

// Where exactly it stands: [x, z, yaw]; at the long table drawn up to it
export function seatAt(map, f, x, z) {
  const yaw = seatYaw(map, f, x, z), k = [-1, 1].some((d) => map.at(f, x + d, z) === 'l') ? 0.2 : 0;
  return [x + 0.5 - Math.sin(yaw) * k, z + 0.5 - Math.cos(yaw) * k, yaw];
}

const pickOf = (r, list) => list[(r() * list.length) | 0];
// After mirroring a geometry its triangles face the other way: turn them back (and the normals with them)
function flip(g, on) {
  if (!on) return;
  for (const a of Object.values(g.attributes)) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const t = a.array[(i + 1) * a.itemSize + k]; a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k]; a.array[(i + 2) * a.itemSize + k] = t; }
}

function doorFrame(x, z, at, F) { // jambs against the walls at the sides of the opening (none between the tiles of a wide one)
  const parts = DIRS.filter(([dx, dz]) => WALLS.includes(at(x + dx, z + dz)))
    .map(([dx, dz]) => box(dx ? 0.07 : 1.04, DOOR_H, dx ? 1.04 : 0.07, F.darkWood, { x: x + 0.5 + dx * 0.465, y: DOOR_H / 2, z: z + 0.5 + dz * 0.465 }));
  return parts.length ? merge(parts) : null;
}
