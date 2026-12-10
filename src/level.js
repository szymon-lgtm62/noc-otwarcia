import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildAtlases, mulberry32 } from './textures.js';
import { buildProps } from './props.js';
import { T } from './tuning.js';
import { WALL_H, DOOR_H, WALLS, BLOCKING, FLOOR_STYLE, KNOWN } from './legend.js';

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];  // N, E, S, W

export function parseMap(text) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  while (lines.length && !lines[0].trim()) lines.shift(); // tolerate blank lines at the top
  let end = lines.findIndex((l) => !l.trim());
  if (end < 0) end = lines.length;
  // Unknown characters (typos, spaces, tabs) become walls and are reported
  const rows = lines.slice(0, end).map((row, z) => [...row].map((c, x) => {
    if (KNOWN.includes(c)) return c;
    console.error(`Map: unknown character "${c}" at column ${x + 1}, row ${z + 1} — treated as wall`);
    return '#';
  }).join(''));
  if (!rows.length) throw new Error('Map is empty');
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const at = (x, z) => (x < 0 || z < 0 || x >= w || z >= h ? '#' : rows[z][x] || '#');
  if (!rows.some((r) => r.includes('S'))) throw new Error('Map has no start tile S');

  const names = {};
  for (const l of lines.slice(end)) {
    const m = l.match(/^\s*(\d)\s+(.+)$/);
    if (m) names[m[1]] = m[2].trim();
  }
  const rooms = [];
  let start = { x: 1.5, z: 1.5, yaw: 0 };
  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const c = at(x, z);
      if (c >= '0' && c <= '9') rooms.push({ id: c, name: names[c] || c, x: x + 0.5, z: z + 0.5 });
      if (c === 'S') start = { x: x + 0.5, z: z + 0.5, yaw: 0 }; // faces up the map (north)
    }
  rooms.sort((a, b) => a.id.localeCompare(b.id));

  // Room style for every open tile: floor tiles define it, others copy their neighbours
  const style = Array.from({ length: h }, (_, z) => Array.from({ length: w }, (_, x) => FLOOR_STYLE[at(x, z)] || null));
  for (let pass = 0; pass < 12; pass++)
    for (let z = 0; z < h; z++)
      for (let x = 0; x < w; x++) {
        if (style[z][x] || WALLS.includes(at(x, z))) continue;
        const count = {};
        for (let dz = -1; dz <= 1; dz++)
          for (let dx = -1; dx <= 1; dx++) {
            const s = style[z + dz]?.[x + dx];
            if (s) count[s] = (count[s] || 0) + 1;
          }
        const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
        if (best) style[z][x] = best[0];
      }
  const styleAt = (x, z) => style[z]?.[x] || 'corridor';

  const isSolid = (x, z) => BLOCKING.includes(at(x, z));
  return { w, h, rows, at, rooms, start, styleAt, isSolid };
}

// Geometry buffer for quads with atlas UVs and per-vertex grey tint
class Buf {
  p = []; n = []; u = []; c = [];
  // a,b,c,d = bottom-left, bottom-right, top-right, top-left as seen from the front
  quad(a, b, c, d, nrm, cell, k0 = 1, k1 = k0, rot = 0) {
    const uv = [[cell.u0, cell.v0], [cell.u1, cell.v0], [cell.u1, cell.v1], [cell.u0, cell.v1]];
    const q = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      this.p.push(...q[i]);
      this.n.push(...nrm);
      this.u.push(...uv[(i + rot) % 4]);
      const k = i < 2 ? k0 : k1;
      this.c.push(k, k, k);
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    return g;
  }
}

const slice = (cell, f0, f1) => ({ ...cell, v0: cell.v0 + (cell.v1 - cell.v0) * f0, v1: cell.v0 + (cell.v1 - cell.v0) * f1 });

// Vertical face on the edge of tile (x,z) facing direction (dx,dz), from height y0 to y1
function wallFace(buf, x, z, dx, dz, y0, y1, cell, k0, k1) {
  const cx = x + 0.5 + dx * 0.5, cz = z + 0.5 + dz * 0.5;
  const rx = dz * 0.5, rz = -dx * 0.5; // "right" as seen by someone looking at the face
  buf.quad([cx - rx, y0, cz - rz], [cx + rx, y0, cz + rz], [cx + rx, y1, cz + rz], [cx - rx, y1, cz - rz], [dx, 0, dz], cell, k0, k1);
}

export function loadLevel(text, scene) {
  const map = parseMap(text);
  const { w, h, at, styleAt } = map;
  const atlas = buildAtlases();
  const W = atlas.wall.cells, F = atlas.floor.cells;
  const r = mulberry32(1999);
  const walls = new Buf(), floors = new Buf();
  const isWall = (x, z) => WALLS.includes(at(x, z));

  for (let z = 0; z < h; z++)
    for (let x = 0; x < w; x++) {
      const c = at(x, z);
      if (isWall(x, z)) {
        DIRS.forEach(([dx, dz]) => {
          const nx = x + dx, nz = z + dz;
          if (nx < 0 || nz < 0 || nx >= w || nz >= h || isWall(nx, nz)) return;
          const s = styleAt(nx, nz);
          let cell;
          if (c === '#') cell = W[s + (r() < 0.3 ? '1' : '0')];
          else if (c === 'O') cell = W[s + (r() < 0.4 ? 'Board' : 'Win')];
          else if (c === 'Z') cell = W.door;
          else if (c === 'E') cell = W.elevator;
          else cell = at(x - dz, z - dx) === 'B' && at(x + dz, z + dx) === 'B' ? W.ballroom : W.ballroomSide;
          const k = 0.8 + r() * 0.2;
          wallFace(walls, x, z, dx, dz, 0, WALL_H, cell, k * 0.6, k);
        });
        continue;
      }
      const s = styleAt(x, z);
      const moon = DIRS.some(([dx, dz]) => at(x + dx, z + dz) === 'O');
      const k = 0.8 + r() * 0.2;
      if (c !== '=') {
        const fc = F[s + (moon ? 'Moon' : r() < 0.35 ? '1' : '0')];
        floors.quad([x, 0, z + 1], [x + 1, 0, z + 1], [x + 1, 0, z], [x, 0, z], [0, 1, 0], fc, k, k, moon ? 0 : (r() * 4) | 0);
      }
      if (c === 'D') { // doorway: lintel above 2.2 m
        floors.quad([x, DOOR_H, z], [x + 1, DOOR_H, z], [x + 1, DOOR_H, z + 1], [x, DOOR_H, z + 1], [0, -1, 0], F.darkWood, 0.7);
        DIRS.forEach(([dx, dz]) => {
          const n = at(x + dx, z + dz);
          if (WALLS.includes(n) || n === 'D') return;
          wallFace(walls, x, z, dx, dz, DOOR_H, WALL_H, slice(W[styleAt(x + dx, z + dz) + '0'], DOOR_H / WALL_H, 1), 0.7, 0.8);
        });
      } else if (c !== '=') {
        const cc = F['ceiling' + (r() < 0.75 ? 0 : r() < 0.6 ? 1 : 2)];
        floors.quad([x, WALL_H, z], [x + 1, WALL_H, z], [x + 1, WALL_H, z + 1], [x, WALL_H, z + 1], [0, -1, 0], cc, 0.75, 0.75, (r() * 4) | 0);
      }
    }

  const props = buildProps(map, F);
  const [wallMap, wallGlow] = atlas.wall.maps, [floorMap, floorGlow] = atlas.floor.maps;
  const mat = (m, glow) => new THREE.MeshLambertMaterial({ map: m, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: T.moonlight, vertexColors: true });
  const wallMat = mat(wallMap, wallGlow), floorMat = mat(floorMap, floorGlow);

  const group = new THREE.Group();
  group.add(new THREE.Mesh(walls.geometry(), wallMat));
  group.add(new THREE.Mesh(mergeGeometries([floors.geometry(), ...props.static]), floorMat));
  for (const { geometry, matrices } of props.instanced) {
    if (!matrices.length) continue;
    const im = new THREE.InstancedMesh(geometry, floorMat, matrices.length);
    matrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.computeBoundingSphere();
    group.add(im);
  }
  scene.add(group);

  map.dispose = () => {
    scene.remove(group);
    group.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); });
    for (const m of [wallMat, floorMat]) { m.map.dispose(); m.emissiveMap.dispose(); m.dispose(); }
  };
  return map;
}
