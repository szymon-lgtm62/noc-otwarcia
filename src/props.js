import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32 } from './textures.js';
import { FLOORS, WALLS, WALL_H, DOOR_H } from './legend.js';

// Furniture built from simple shapes. Local space: origin = tile centre on the floor,
// +z = the back of the prop (towards the wall it stands against), -z = its front.

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Map the geometry's 0..1 UVs onto an atlas cell, add a grey vertex colour, drop the index
export function skin(geo, cell, tint = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, cell.u0 + uv.getX(i) * (cell.u1 - cell.u0), cell.v0 + uv.getY(i) * (cell.v1 - cell.v0));
  g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(tint), 3));
  return g;
}
export function place(geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 } = {}) {
  geo.rotateZ(rz); geo.rotateX(rx); geo.rotateY(ry); geo.translate(x, y, z);
  return geo;
}
export const box = (w, h, d, cell, at, tint) => place(skin(new THREE.BoxGeometry(w, h, d), cell, tint), at);
export const cyl = (r0, r1, h, seg, cell, at, tint) => place(skin(new THREE.CylinderGeometry(r0, r1, h, seg), cell, tint), at);
export const plane = (w, h, cell, at, tint) => place(skin(new THREE.PlaneGeometry(w, h), cell, tint), at);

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

const merge = (parts) => mergeGeometries(parts);

// Adds the furniture of every floor to the part of the hotel it is drawn with: part(f, x, z) = { props: [geometry], inst: { shape: [matrix] } }.
// Returns the shapes of the repeated ones and where the reception bell is.
export function buildProps(map, F, part) {
  const { w, h } = map;
  const r = mulberry32(31);
  let f = 0; // the floor being furnished; everything below works in its own coordinates (floor = 0)
  const at = (x, z) => map.at(f, x, z);
  const add = (x, z, geo) => { if (geo) part(f, x, z).props.push(geo.translate(0, FLOORS[f].y, 0)); };
  const repeat = (shape, x, z, m) => (part(f, x, z).inst[shape] ??= []).push(m.premultiply(new THREE.Matrix4().makeTranslation(0, FLOORS[f].y, 0)));
  const m4 = (x, y, z, ry, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1));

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
    add(x, z, geo);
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

  // Shared shapes for instanced props
  const columnGeo = merge([cyl(0.26, 0.28, WALL_H - 0.4, 8, F.column, { y: WALL_H / 2 }), box(0.62, 0.2, 0.62, F.column, { y: 0.1 }), box(0.66, 0.2, 0.66, F.column, { y: WALL_H - 0.1 })]);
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

  const railGeo = merge([ // one metre of railing along x
    box(1, 0.06, 0.08, F.brass, { y: 1 }), box(1, 0.05, 0.05, F.darkWood, { y: 0.1 }),
    ...[-0.375, -0.125, 0.125, 0.375].map((x) => box(0.04, 0.9, 0.04, F.darkWood, { x, y: 0.55 })),
  ]);
  const counter = map.find('R');

  for (f = 0; f < FLOORS.length; f++) for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const c = at(x, z), cx = x + 0.5, cz = z + 0.5, seed = x * 31 + z * 17;
      switch (c) {
        case 'c': repeat('columns', x, z, m4(cx, 0, cz, 0)); break;
        case 'h': repeat('stools', x, z, m4(cx, 0, cz, r() * 6)); break;
        case 'm': case 'n': case 'Y': repeat('chairs', x, z, m4(cx, 0, cz, seatYaw(map, f, x, z) + (r() - 0.5) * (c === 'n' ? 0.6 : 0.1))); break;
        case 'l': add(x, z, box(1, 0.78, 1, F.cloth, { x: cx, y: 0.39, z: cz })); break; // long table under a cloth down to the floor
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
          put(merge([box(1.0, 1.02, 0.55, F.darkWood, { y: 0.51 }), box(1.04, 0.05, 0.72, F.wood, { y: 1.045, z: -0.06 })]), x, z, 0.72, { free: true, alongZ: runAlongZ(x, z, 'R') });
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
        case 'P': onWall(x, z, 0.66, 1.0, 1.62, F.poster, 0.03); break;
        case 'T': onWall(x, z, 0.85, 0.6, 1.62, F.keys); break;
        case '*': { // hangs from the real ceiling, however many floors up
          let top = f;
          while (map.openAbove(top, x, z)) top = FLOORS.findIndex((u) => u.below === top);
          add(x, z, chandelier(cx, cz, F, FLOORS[top].y + WALL_H - FLOORS[f].y));
          break;
        }
        case '^': if (at(x - 1, z) !== '^' && at(x, z - 1) !== '^') add(x, z, curtain(x, z, at, F)); break;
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
    shapes: { columns: columnGeo, tables: tableGeo, chairs: chairGeo, stools: stoolGeo, rail: railGeo },
    bell: bell && { f: bell.f, x: bell.x + 0.5, y: FLOORS[bell.f].y + 1.1, z: bell.z + 0.5 },
  };
}

// Which way a seat faces: the long table next to it, otherwise the stage (north). Yaw 0 = north.
export function seatYaw(map, f, x, z) {
  return map.at(f, x + 1, z) === 'l' ? -Math.PI / 2 : map.at(f, x - 1, z) === 'l' ? Math.PI / 2 : 0;
}

function chandelier(x, z, F, top = WALL_H) {
  // tall rooms (ballroom): bigger, on a long rod, hanging ~1.8 m below the ceiling
  const k = top > WALL_H ? 1.6 : 1, ring = top > WALL_H ? top - 1.8 : 2.35;
  const parts = [place(skin(new THREE.TorusGeometry(0.45, 0.025, 4, 12), F.brass), { rx: Math.PI / 2 })];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, px = Math.cos(a) * 0.45, pz = Math.sin(a) * 0.45;
    parts.push(box(0.45, 0.02, 0.02, F.brass, { x: px / 2, z: pz / 2, ry: -a }));
    parts.push(cyl(0.02, 0.02, 0.12, 4, F.wax, { x: px, y: 0.08, z: pz }));
    parts.push(box(0.02, 0.07, 0.02, F.brass, { x: px * 0.8, y: -0.08, z: pz * 0.8 }));
  }
  const g = merge(parts);
  g.scale(k, k, k);
  g.translate(x, ring, z);
  return merge([g, cyl(0.015, 0.015, top - ring, 4, F.brass, { x, y: (top + ring) / 2, z })]);
}

// Curtain of the stage (the block of '^' tiles): half closed, a gap in the middle that you can walk through
function curtain(x0, z0, at, F) {
  let x1 = x0, z1 = z0;
  while (at(x1, z0) === '^') x1++;
  while (at(x0, z1) === '^') z1++;
  const parts = [], z = z0 + 2.5, mid = (x0 + x1) / 2, gap = 0.7, H = 5.2;
  for (const [a, b] of [[x0, mid - gap], [mid + gap, x1]]) {
    const cloth = new THREE.PlaneGeometry(b - a, H, Math.round((b - a) * 8), 1), p = cloth.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 9) * 0.08 + (p.getY(i) < 0 ? Math.sin(p.getX(i) * 5) * 0.05 : 0)); // wavy folds
    cloth.computeVertexNormals();
    const back = cloth.clone().rotateY(Math.PI); // seen from the emergency exit too
    for (const g of [cloth, back]) parts.push(place(skin(g, F.curtain), { x: (a + b) / 2, y: 1 + H / 2, z }));
  }
  parts.push(box(x1 - x0, 0.6, 0.1, F.curtain, { x: mid, y: 1 + H - 0.1, z: z + 0.15 })); // valance
  return merge(parts);
}

function doorFrame(x, z, at, F) { // jambs against the walls at the sides of the opening (none between the tiles of a wide one)
  const parts = DIRS.filter(([dx, dz]) => WALLS.includes(at(x + dx, z + dz)))
    .map(([dx, dz]) => box(dx ? 0.07 : 1.04, DOOR_H, dx ? 1.04 : 0.07, F.darkWood, { x: x + 0.5 + dx * 0.465, y: DOOR_H / 2, z: z + 0.5 + dz * 0.465 }));
  return parts.length ? merge(parts) : null;
}
