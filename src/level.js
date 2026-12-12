import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildAtlases, mulberry32 } from './textures.js';
import { buildProps } from './props.js';
import { T } from './tuning.js';
import { WALL_H, DOOR_H, WALLS, BLOCKING, FLOOR_STYLE, WALL_STYLE, KNOWN, ceilingOf } from './legend.js';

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

  const opened = new Set(); // doors that have been opened (keys "x,z")
  const isSolid = (x, z) => BLOCKING.includes(at(x, z)) && !opened.has(x + ',' + z);
  // Can you see from a to b (only x, z matter)? Walls and closed doors block the view.
  const blocksView = (x, z) => { const c = at(x, z); return WALLS.includes(c) || ((c === 'G' || c === 'W') && !opened.has(x + ',' + z)); };
  const lineOfSight = (a, b) => {
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.15);
    for (let i = 1; i < n; i++) if (blocksView(Math.floor(a.x + (dx * i) / n), Math.floor(a.z + (dz * i) / n))) return false;
    return true;
  };
  const find = (c) => { const out = []; for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) if (at(x, z) === c) out.push({ x, z }); return out; };
  return { w, h, rows, at, rooms, start, styleAt, isSolid, lineOfSight, opened, find, ceilingAt: (x, z) => ceilingOf(styleAt(x, z)) };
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
          const s = WALL_STYLE[styleAt(nx, nz)] || styleAt(nx, nz);
          let cell;
          if (c === '#') cell = W[s + (r() < 0.3 ? '1' : '0')];
          else if (c === 'O') cell = W[s + (r() < 0.4 ? 'Board' : 'Win')];
          else if (c === 'Z') cell = W.door;
          else if (c === 'E') cell = W.elevator;
          else cell = at(x - dz, z - dx) === 'B' && at(x + dz, z + dx) === 'B' ? W.ballroom : W.ballroomSide;
          const k = 0.8 + r() * 0.2, top = map.ceilingAt(nx, nz);
          wallFace(walls, x, z, dx, dz, 0, WALL_H, cell, k * 0.6, k);
          // tall rooms (ballroom): more wallpaper above, without the wainscot
          if (top > WALL_H) wallFace(walls, x, z, dx, dz, WALL_H, top, slice(W[s + '0'], 0.4, 1), k, k * 0.7);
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
      if (c === 'D' || c === 'W' || c === 'G') { // doorway: lintel above 2.2 m
        floors.quad([x, DOOR_H, z], [x + 1, DOOR_H, z], [x + 1, DOOR_H, z + 1], [x, DOOR_H, z + 1], [0, -1, 0], F.darkWood, 0.7);
        DIRS.forEach(([dx, dz]) => {
          const n = at(x + dx, z + dz);
          if (WALLS.includes(n) || 'DWG'.includes(n)) return;
          const ws = W[(WALL_STYLE[styleAt(x + dx, z + dz)] || styleAt(x + dx, z + dz)) + '0'], top = map.ceilingAt(x + dx, z + dz);
          wallFace(walls, x, z, dx, dz, DOOR_H, WALL_H, slice(ws, DOOR_H / WALL_H, 1), 0.7, 0.8);
          if (top > WALL_H) wallFace(walls, x, z, dx, dz, WALL_H, top, slice(ws, 0.4, 1), 0.8, 0.6);
        });
      } else if (c !== '=') {
        const cc = F['ceiling' + (r() < 0.75 ? 0 : r() < 0.6 ? 1 : 2)], y = map.ceilingAt(x, z), kc = y > WALL_H ? 0.5 : 0.75;
        floors.quad([x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1], [0, -1, 0], cc, kc, kc, (r() * 4) | 0);
      }
    }

  const props = buildProps(map, F);
  const [wallMap, wallGlow] = atlas.wall.maps, [floorMap, floorGlow] = atlas.floor.maps;
  const mat = (m, glow) => new THREE.MeshLambertMaterial({ map: m, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: T.moonlight, vertexColors: true });
  const wallMat = mat(wallMap, wallGlow), floorMat = mat(floorMap, floorGlow);

  const group = new THREE.Group();
  group.add(new THREE.Mesh(walls.geometry(), wallMat));
  group.add(new THREE.Mesh(mergeGeometries([floors.geometry(), ...props.static]), floorMat));
  for (const { name, geometry, matrices } of props.instanced) {
    if (!matrices.length) continue;
    const im = new THREE.InstancedMesh(geometry, floorMat, matrices.length);
    matrices.forEach((m, i) => im.setMatrixAt(i, m));
    im.computeBoundingSphere();
    group.add(im);
  }
  map.entrance = buildEntrance(map, W, wallMat, group);
  map.grandDoor = buildGrandDoor(map, W, wallMat, group);
  // where the ballroom is heard from: its doors
  const g0 = map.find('G')[0] || map.find('B')[0] || { x: 0, z: 0 };
  map.ballroomDoor = { x: g0.x + 0.5, z: g0.z + 0.5 };
  map.bell = props.bell;
  const seats = [...map.find('m'), ...map.find('n'), ...map.find('Y')];
  map.audience = seats.length ? { x: seats.reduce((a, b) => a + b.x, 0) / seats.length + 0.5, z: seats.reduce((a, b) => a + b.z, 0) / seats.length + 0.5 } : { x: 0, z: 0 };
  scene.add(group);

  map.dispose = () => {
    scene.remove(group);
    group.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); });
    for (const m of [wallMat, floorMat]) { m.map.dispose(); m.emissiveMap.dispose(); m.dispose(); }
  };
  // Saving: whether the ballroom doors are open
  const gd = map.grandDoor;
  map.save = () => ({ ballroomOpen: !!gd?.open });
  map.load = (d) => {
    if (gd && d.ballroomOpen && gd.angle < 1.6) { gd.openUp(); gd.angle = 1.59; gd.update(0.05); }
    if (gd && !d.ballroomOpen) gd.close();
  };
  return map;
}

// Entrance door (W): an animated door leaf (open at the start) and a glimpse of the night outside.
// The tile always blocks movement; only the door leaf moves.
function buildEntrance(map, W, wallMat, group) {
  let tile = null;
  for (let z = 0; z < map.h && !tile; z++) for (let x = 0; x < map.w; x++) if (map.at(x, z) === 'W') { tile = { x, z }; break; }
  if (!tile) return null;
  const outward = map.at(tile.x, tile.z - 1) === '#' || WALLS.includes(map.at(tile.x, tile.z - 1)) ? -1 : 1; // which side is outside
  const pivot = new THREE.Group();
  pivot.position.set(tile.x, 0, outward > 0 ? tile.z + 0.06 : tile.z + 0.94);
  const leafGeo = new THREE.BoxGeometry(1, DOOR_H, 0.06);
  const uv = leafGeo.attributes.uv, c = slice(W.door, 0, DOOR_H / WALL_H + 0.1);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, c.u0 + uv.getX(i) * (c.u1 - c.u0), c.v0 + uv.getY(i) * (c.v1 - c.v0));
  leafGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(0.8), 3));
  leafGeo.translate(0.5, DOOR_H / 2, 0);
  pivot.add(new THREE.Mesh(leafGeo, wallMat));
  group.add(pivot);

  // Night outside: painted backdrop just beyond the doorway
  const cv = Object.assign(document.createElement('canvas'), { width: 32, height: 64 });
  const g = cv.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 64);
  grd.addColorStop(0, '#0c1424'); grd.addColorStop(0.55, '#22324a'); grd.addColorStop(0.62, '#0a0d12'); grd.addColorStop(1, '#050608');
  g.fillStyle = grd; g.fillRect(0, 0, 32, 64);
  g.fillStyle = '#c8a050'; g.fillRect(22, 30, 2, 2); // a distant street lamp
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(1, DOOR_H), new THREE.MeshBasicMaterial({ map: tex }));
  outside.position.set(tile.x + 0.5, DOOR_H / 2, outward > 0 ? tile.z + 1.15 : tile.z - 0.15); // beyond the swung-open leaf
  outside.rotation.y = outward > 0 ? Math.PI : 0; // faces back into the building
  group.add(outside);

  const OPEN = -1.45 * outward;
  const door = { x: tile.x + 0.5, z: tile.z + 0.5, angle: OPEN, target: OPEN, open: true, pivot, outside };
  door.slam = () => { door.open = false; door.target = 0; };
  door.reopen = () => { Object.assign(door, { open: true, angle: OPEN, target: OPEN }); pivot.rotation.y = OPEN; outside.visible = true; }; // a cassette from the start
  door.update = (dt) => {
    if (door.angle === door.target) return;
    const step = dt * 9; // ~0.16 s to slam shut
    door.angle = Math.abs(door.target - door.angle) < step ? door.target : door.angle + Math.sign(door.target - door.angle) * step;
    pivot.rotation.y = door.angle;
    if (door.angle === 0) outside.visible = false;
  };
  pivot.rotation.y = OPEN;
  return door;
}

// Ballroom door ('G'): two ornate leaves; they swing open into the ballroom the first time
// you come close (after the entrance scene). The tile blocks movement until then.
function buildGrandDoor(map, W, wallMat, group) {
  const tile = map.find('G')[0];
  if (!tile) return null;
  const into = map.isSolid(tile.x, tile.z - 1) ? 1 : -1; // the ballroom side (north on our map)
  const leaves = [-1, 1].map((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(tile.x + 0.5 + side * 0.5, 0, tile.z + 0.5);
    const geo = new THREE.BoxGeometry(0.5, DOOR_H, 0.06);
    const c = W.ballroom, uv = geo.attributes.uv;
    const u0 = side < 0 ? c.u0 + (c.u1 - c.u0) * 0.03 : c.u0 + (c.u1 - c.u0) * 0.5, u1 = side < 0 ? c.u0 + (c.u1 - c.u0) * 0.5 : c.u1 - (c.u1 - c.u0) * 0.03;
    const v1 = c.v0 + (c.v1 - c.v0) * (DOOR_H / WALL_H);
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), c.v0 + uv.getY(i) * (v1 - c.v0));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(0.85), 3));
    geo.translate(-side * 0.25, DOOR_H / 2, 0);
    pivot.add(new THREE.Mesh(geo, wallMat));
    group.add(pivot);
    return { pivot, side };
  });
  const door = { x: tile.x + 0.5, z: tile.z + 0.5, open: false, angle: 0 };
  door.openUp = () => {
    if (door.open) return false;
    door.open = true;
    return true;
  };
  door.close = () => { door.open = false; door.angle = 0; leaves.forEach((l) => (l.pivot.rotation.y = 0)); map.opened.delete(tile.x + ',' + tile.z); };
  door.update = (dt) => {
    if (!door.open || door.angle >= 1.6) return;
    door.angle = Math.min(1.6, door.angle + dt * 0.9); // slow, heavy swing
    for (const l of leaves) l.pivot.rotation.y = l.side * door.angle * into;
    if (door.angle > 1.2) map.opened.add(tile.x + ',' + tile.z); // passable once the leaves are out of the way
  };
  return door;
}
