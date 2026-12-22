import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildAtlases, mulberry32 } from './textures.js';
import { buildProps } from './props.js';
import { createMap } from './map.js';
import { T } from './tuning.js';
import { FLOORS, GROUND, WALL_H, DOOR_H, WALLS, WINDOWS, DOORS, VOID, RUNS, WALL_STYLE } from './legend.js';

// Draws the maps (map.js) and owns the doors. Everything static is merged into a few meshes per part of the hotel:
// one part per floor, plus the service stairs (all floors) and the ballroom (two floors), so that show() can leave out
// what cannot be seen from where the player stands.

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];  // N, E, S, W
const SLAB = 0.3;                                  // metres: thickness of floors and flights seen from the side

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
  up(x0, x1, z0, z1, y, cell, k = 1, rot = 0) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], [0, 1, 0], cell, k, k, rot); }
  down(x0, x1, z0, z1, y, cell, k = 1, rot = 0, y1 = y) { this.quad([x0, y, z0], [x1, y, z0], [x1, y1, z1], [x0, y1, z1], [0, -1, 0], cell, k, k, rot); }
  // Vertical face on the edge of tile (x,z) facing direction (dx,dz), from height y0 to y1
  face(x, z, dx, dz, y0, y1, cell, k0, k1) {
    const cx = x + 0.5 + dx * 0.5, cz = z + 0.5 + dz * 0.5;
    const rx = dz * 0.5, rz = -dx * 0.5; // "right" as seen by someone looking at the face
    this.quad([cx - rx, y0, cz - rz], [cx + rx, y0, cz + rz], [cx + rx, y1, cz + rz], [cx - rx, y1, cz - rz], [dx, 0, dz], cell, k0, k1);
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

// Which part of the hotel a tile is drawn with: its floor, or 'stairs' / 'ballroom' (rooms that span floors)
function split(map) {
  const part = FLOORS.map(() => new Map()), key = (x, z) => z * map.w + x;
  FLOORS.forEach(({ below }, f) => {
    for (let z = 0; z < map.h; z++)
      for (let x = 0; x < map.w; x++) {
        const c = map.shape(f, x, z);
        const seed = c === '%' ? 'stairs' : c === ':' ? 'ballroom' : VOID.includes(c) && below >= 0 ? part[below].get(key(x, z)) : null;
        const todo = seed ? [[x, z]] : [];
        while (todo.length) { // the whole room, up to its walls and doors
          const [a, b] = todo.pop(), t = map.shape(f, a, b);
          if (part[f].has(key(a, b)) || WALLS.includes(t) || DOORS.includes(t) || t === 'D') continue;
          part[f].set(key(a, b), seed);
          for (const [dx, dz] of DIRS) todo.push([a + dx, b + dz]);
        }
      }
  });
  return (f, x, z) => part[f].get(key(x, z)) ?? f;
}

export function loadLevel(texts, scene) {
  const map = createMap(texts);
  const { w, h, shape, styleAt, openAbove } = map;
  const atlas = buildAtlases();
  const W = atlas.wall.cells, F = atlas.floor.cells;
  const r = mulberry32(1999);
  const partAt = split(map);
  const parts = {}; // part → what is drawn with it
  const at = (f, x, z) => (parts[partAt(f, x, z)] ??= { walls: new Buf(), floors: new Buf(), props: [], inst: {} });
  const isWall = (f, x, z) => WALLS.includes(shape(f, x, z));
  const wallCell = (f, x, z) => { const s = styleAt(f, x, z); return WALL_STYLE[s] || s; };

  FLOORS.forEach(({ y: Y, below }, f) => {
    const top = Y + WALL_H;
    for (let z = 0; z < h; z++)
      for (let x = 0; x < w; x++) {
        const c = shape(f, x, z);
        if (isWall(f, x, z)) {
          for (const [dx, dz] of DIRS) {
            const nx = x + dx, nz = z + dz;
            if (nx < 0 || nz < 0 || nx >= w || nz >= h || isWall(f, nx, nz)) continue;
            const s = wallCell(f, nx, nz), air = (VOID + RUNS).includes(shape(f, nx, nz));
            let cell;
            if (c === 'O' || c === 'F') cell = W[s + 'Win'];
            else if (c === 'K') cell = W[s + 'Board'];
            else if (c === 'L') cell = W.elevator;
            else if ('ZEX'.includes(c)) cell = W.door;
            else cell = W[s + (r() < 0.3 ? '1' : '0')];
            if (air && c === '#') cell = slice(cell, 0.4, 1); // no wainscot where there is no floor
            const k = 0.8 + r() * 0.2;
            at(f, nx, nz).walls.face(x, z, dx, dz, Y, top, cell, k * 0.6, k);
          }
          continue;
        }
        const out = at(f, x, z), k = 0.8 + r() * 0.2, turn = (r() * 4) | 0, style = styleAt(f, x, z);
        const moon = DIRS.some(([dx, dz]) => WINDOWS.includes(shape(f, x + dx, z + dz)));
        if (RUNS.includes(c)) { // a whole flight at once, from its north-west tile
          if (shape(f, x - 1, z) !== c && shape(f, x, z - 1) !== c) flight(out.floors, map, F, f, x, z);
        } else if (!VOID.includes(c) || f === 0) { // the bottom of the shaft has a floor
          const b = map.base(f, x, z), y = Y + (VOID.includes(c) ? 0 : heightOf(map, f, x, z)), hung = b === '%' && f > 0 && map.at(below, x, z) !== '#';
          const cell = b === '^' || b === 'z' ? F.stage : c === 'q' ? F.planks : F[style + (moon ? 'Moon' : r() < 0.35 ? '1' : '0')];
          out.floors.up(x, x + 1, z, z + 1, y, cell, k, moon ? 0 : turn);
          if (hung) out.floors.down(x, x + 1, z, z + 1, y - SLAB, F.ceiling1, 0.6);
          for (const [dx, dz] of DIRS) { // the edge of the floor towards anything lower
            const nx = x + dx, nz = z + dz;
            if (isWall(f, nx, nz)) continue;
            const air = (VOID + RUNS).includes(shape(f, nx, nz)), ny = air ? -Infinity : Y + heightOf(map, f, nx, nz);
            if (ny < y) out.floors.face(x, z, dx, dz, hung || y === Y ? Math.max(ny, y - SLAB) : Math.max(ny, Y), y, F.darkWood, 0.8);
          }
        }
        if (c === 'D' || (DOORS.includes(c) && c !== 'G')) { // doorway: lintel above 2.2 m (the gates are as high as the hall)
          out.floors.down(x, x + 1, z, z + 1, Y + DOOR_H, F.darkWood, 0.7);
          for (const [dx, dz] of DIRS) {
            const n = shape(f, x + dx, z + dz);
            if (WALLS.includes(n) || n === c) continue;
            at(f, x + dx, z + dz).walls.face(x, z, dx, dz, Y + DOOR_H, top, slice(W[wallCell(f, x + dx, z + dz) + '0'], DOOR_H / WALL_H, 1), 0.7, 0.8);
          }
        } else if (!openAbove(f, x, z)) out.floors.down(x, x + 1, z, z + 1, top, F['ceiling' + (r() < 0.75 ? 0 : r() < 0.6 ? 1 : 2)], 0.75, turn);
      }
  });

  const props = buildProps(map, F, at);
  const [wallMap, wallGlow] = atlas.wall.maps, [floorMap, floorGlow] = atlas.floor.maps;
  const mat = (m, glow) => new THREE.MeshLambertMaterial({ map: m, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: T.moonlight, vertexColors: true });
  const wallMat = mat(wallMap, wallGlow), floorMat = mat(floorMap, floorGlow);
  rails(map, at);

  const root = new THREE.Group(), groups = {};
  for (const [name, p] of Object.entries(parts)) {
    const g = (groups[name] = new THREE.Group());
    g.add(new THREE.Mesh(p.walls.geometry(), wallMat), new THREE.Mesh(mergeGeometries([p.floors.geometry(), ...p.props]), floorMat));
    for (const [shapeName, matrices] of Object.entries(p.inst)) {
      const im = new THREE.InstancedMesh(props.shapes[shapeName], floorMat, matrices.length);
      matrices.forEach((m, i) => im.setMatrixAt(i, m));
      im.computeBoundingSphere();
      g.add(im);
    }
    root.add(g);
  }
  scene.add(root);

  // ---------- doors: each follows its flag (scenes.flags), so a scene, the debug panel or a cassette can move it ----------
  const door = (id, char, look) => buildDoor(map, W, wallMat, groups, id, map.find(char), look);
  const doors = {
    gates: door('gates', 'G', { cell: 'ballroom', height: WALL_H - 0.06, into: 1, hinge: 1.05, swing: 3.05, speed: T.doors.gates }), // flat against the hall wall: the inside of the leaves faces the hall
    balcony: door('balcony', 'B', { cell: 'door', into: -1, hinge: -0.05, swing: 3.05, speed: T.doors.speed }),
    wardrobe: door('wardrobe', 'N', { cell: 'door', into: 1, hinge: 1.05, swing: 3.05, speed: T.doors.speed }),
    front: door('front', 'W', { cell: 'door', into: 1, hinge: 0.06, swing: 1.5, speed: T.doors.slam, open: true, way: false }), // open from the start; nobody walks out (the street comes with the prologue)
  };
  const night = nightOutside(doors.front);
  groups[GROUND].add(night);
  const gates = doors.gates;
  Object.assign(map, {
    doors, groups,
    bell: props.bell,
    ballroomDoor: { f: GROUND, x: gates.x, y: 1.6, z: gates.z }, // where the ballroom is heard from
  });
  // Doors follow the flags; moved(door) = one has just started to open or close; snap = at once (loading a cassette)
  map.update = (dt, flags, moved) => {
    for (const d of Object.values(doors)) {
      const open = flags[d.id] ?? d.start;
      if (open !== d.open) { d.set(open); moved?.(d); }
      d.update(dt);
    }
    night.visible = doors.front.angle > 0;
  };
  map.load = (flags) => { for (const d of Object.values(doors)) d.set(flags[d.id] ?? d.start, true); };

  // ---------- drawing only what can be seen ----------
  // From the service stairs you may see any floor (doors on every landing, the open shaft); from a floor only the ones
  // that share the hall. The ballroom: only from inside, or once one of its doors has moved.
  const SEES = [[0], [1, 2, 3], [1, 2, 3], [1, 2, 3], [4]];
  let shown = '';
  map.show = (p) => {
    const here = partAt(p.f, Math.floor(p.x), Math.floor(p.z)), all = here === 'stairs';
    const ball = here === 'ballroom' || ((all || SEES[p.f].includes(GROUND)) && (gates.angle > 0 || doors.balcony.angle > 0));
    const key = `${all}${p.f}${ball}`;
    if (key === shown) return;
    shown = key;
    FLOORS.forEach((_, f) => { groups[f].visible = all || SEES[p.f].includes(f); });
    groups.ballroom.visible = ball;
  };

  map.dispose = () => {
    scene.remove(root);
    root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); o.geometry?.dispose(); });
    for (const m of [wallMat, floorMat]) { m.map.dispose(); m.emissiveMap.dispose(); m.dispose(); }
    night.material.map.dispose(); night.material.dispose();
  };
  return map;
}

// How far the floor of a tile lies above the floor of its map (0 for most, more on the stage and the half-landing);
// works under furniture too
const heightOf = (map, f, x, z) => map.levelAt(f, x, z) - FLOORS[f].y;

// One flight of stairs, from its north-west tile: treads, risers, sides, and what is under it (solid down to the floor
// for the lowest flight, a slab for one that hangs over another)
function flight(buf, map, F, f, x0, z0) {
  const c = map.at(f, x0, z0), Y = FLOORS[f].y;
  let x1 = x0, z1 = z0;
  while (map.at(f, x1, z0) === c) x1++;
  while (map.at(f, x0, z1) === c) z1++;
  const south = c === '\\', main = c === 'A', rise = main ? WALL_H : WALL_H / 2, foot = Y + (south ? WALL_H / 2 : 0);
  const n = Math.round(rise / 0.175), step = rise / n, d = (z1 - z0) / n, dir = south ? 1 : -1, start = south ? z0 : z1;
  const hung = f > 0 && (RUNS + '%').includes(map.at(FLOORS[f].below, x0, z0));
  const tread = main ? F.wood : F.plaster1, riser = main ? F.darkWood : F.plaster0;
  for (let i = 0; i < n; i++) {
    const a = start + dir * i * d, b = a + dir * d, za = Math.min(a, b), zb = Math.max(a, b);
    const y = foot + (i + 0.5) * step, y0 = i ? y - step : foot; // half a step off the slope the feet follow
    const low = hung ? y - SLAB - step : Y;
    for (let x = x0; x < x1; x++) {
      buf.up(x, x + 1, za, zb, y, tread, 0.9);
      if (dir < 0) buf.quad([x, y0, a], [x + 1, y0, a], [x + 1, y, a], [x, y, a], [0, 0, 1], riser, 0.75);
      else buf.quad([x + 1, y0, a], [x, y0, a], [x, y, a], [x + 1, y, a], [0, 0, -1], riser, 0.75);
    }
    if (main) buf.up(x0 + 0.6, x1 - 0.6, za, zb, y + 0.01, F.runner, 0.9);
    buf.quad([x0, low, za], [x0, low, zb], [x0, y, zb], [x0, y, za], [-1, 0, 0], F.darkWood, 0.6, 0.8);
    buf.quad([x1, low, zb], [x1, low, za], [x1, y, za], [x1, y, zb], [1, 0, 0], F.darkWood, 0.6, 0.8);
  }
  const [yn, ys] = south ? [foot, foot + rise] : [foot + rise, foot];
  if (hung) buf.down(x0, x1, z0, z1, yn - SLAB - step / 2, F.ceiling1, 0.6, 0, ys - SLAB - step / 2);
  else for (let x = x0; x < x1; x++) buf.face(x, dir < 0 ? z0 : z1 - 1, 0, dir, Y, foot + rise, F.darkWood, 0.6, 0.8); // the high end, closed
}

// Railings wherever the floor ends at a drop, and along the sides of flights: exactly the edges reach() does not let anyone over
function rails(map, at) {
  const turned = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  const put = (f, x, z, m) => (at(f, x, z).inst.rail ??= []).push(m);
  FLOORS.forEach((_, f) => {
    for (let z = 0; z < map.h; z++)
      for (let x = 0; x < map.w; x++) {
        const c = map.at(f, x, z), y = map.heightAt(f, x, z);
        if (y === null) continue;
        if (RUNS.includes(c)) { // sheared along the slope
          const k = map.heightAt(f, x, z, z + 1) - map.heightAt(f, x, z, z);
          for (const s of [-1, 1]) {
            const n = map.shape(f, x + s, z);
            if (n === c || WALLS.includes(n)) continue;
            put(f, x, z, new THREE.Matrix4().set(1, 0, 0, x + 0.5 + s * 0.46, 0, 1, k, y, 0, 0, 1, z + 0.5, 0, 0, 0, 1).multiply(turned));
          }
          continue;
        }
        for (const [dx, dz] of DIRS) {
          if (!(VOID + 'q').includes(map.shape(f, x + dx, z + dz)) || map.reach({ f, y, x: x + 0.5, z: z + 0.5 }, x + dx, z + dz)) continue;
          const m = dx ? turned.clone() : new THREE.Matrix4();
          put(f, x, z, m.setPosition(x + 0.5 + dx * 0.46, y, z + 0.5 + dz * 0.46));
        }
      }
  });
}

// A door across a row of equal tiles: one leaf for one tile, two leaves for more. It swings to the side `into` (+1 south,
// -1 north) and can be walked through once it is mostly open.
function buildDoor(map, W, wallMat, groups, id, tiles, { cell, height = DOOR_H, into, hinge, swing, speed, open = false, way = true }) {
  const { f, x: x0, z } = tiles[0], n = tiles.length, Y = FLOORS[f].y, c = slice(W[cell], 0, 0.77); // the painted door without the panel above it
  const leaves = (n > 1 ? [-1, 1] : [-1]).map((side) => {
    const len = n > 1 ? n / 2 : 1, geo = new THREE.BoxGeometry(len, height, 0.06), uv = geo.attributes.uv;
    const half = cell === 'ballroom' ? (c.u1 - c.u0) / 2 : 0, u0 = c.u0 + (side > 0 ? half : 0), u1 = half ? u0 + half : c.u1;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), c.v0 + uv.getY(i) * (c.v1 - c.v0));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(0.85), 3));
    geo.translate((-side * len) / 2, height / 2, 0);
    const mesh = new THREE.Mesh(geo, wallMat);
    mesh.position.set(side < 0 ? x0 : x0 + n, Y, z + hinge);
    groups[f].add(mesh);
    return { mesh, side };
  });
  const d = { id, f, tiles, x: x0 + n / 2, y: Y + 1.5, z: z + 0.5, start: open, open: false, angle: 0 };
  const apply = () => {
    for (const l of leaves) l.mesh.rotation.y = l.side * d.angle * into;
    const free = way && d.open && d.angle > swing * 0.5;
    if (free === map.isSolid(f, x0, z)) map.setOpen(tiles, free);
  };
  d.set = (on, snap) => { d.open = on; if (snap) d.angle = on ? swing : 0; apply(); };
  d.update = (dt) => {
    const to = d.open ? swing : 0;
    if (d.angle === to) return;
    d.angle = d.angle < to ? Math.min(to, d.angle + dt * speed) : Math.max(to, d.angle - dt * speed);
    apply();
  };
  d.set(open, true);
  return d;
}

// Night outside: painted backdrop just beyond the front door
function nightOutside(front) {
  const cv = Object.assign(document.createElement('canvas'), { width: 96, height: 64 });
  const g = cv.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 64);
  grd.addColorStop(0, '#0c1424'); grd.addColorStop(0.55, '#22324a'); grd.addColorStop(0.62, '#0a0d12'); grd.addColorStop(1, '#050608');
  g.fillStyle = grd; g.fillRect(0, 0, 96, 64);
  g.fillStyle = '#c8a050'; g.fillRect(70, 30, 2, 2); // a distant street lamp
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  const night = new THREE.Mesh(new THREE.PlaneGeometry(front.tiles.length, DOOR_H), new THREE.MeshBasicMaterial({ map: tex }));
  night.position.set(front.x, FLOORS[front.f].y + DOOR_H / 2, front.z + 0.48);
  night.rotation.y = Math.PI; // faces back into the building
  return night;
}
