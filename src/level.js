import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildAtlases, mulberry32 } from './textures.js';
import { buildProps, box, plane } from './props.js';
import { buildDress, roomDoor, kidsDoor, liftStops, LIFT_H, gateTrim, gateKnob } from './dress.js';
import { createBaker, withBaked } from './light.js';
import { buildStains } from './stains.js';
import { createMap } from './map.js';
import { hallWindow } from './hallwindow.js';
import { T } from './tuning.js';
import { FLOORS, GROUND, WALL_H, DOOR_H, WALLS, WINDOWS, DOORS, VOID, RUNS } from './legend.js';

// Draws the maps (map.js) and owns the doors. Everything static is merged into a few meshes per part of the hotel:
// one part per floor, plus the service stairs (all floors), the ballroom (two floors) and what lies behind the wardrobe ('under': the tunnel and
// the bunker), so that show() can leave out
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
  get empty() { return !this.p.length; }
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
        const seed = c === '%' ? 'stairs' : c === ':' ? 'ballroom' : 'uU'.includes(c) ? 'under' : VOID.includes(c) && below >= 0 ? part[below].get(key(x, z)) : null;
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

// What a place is dressed in: [walls, floor] = names of texture cells. The hall is burgundy up to its roof; elsewhere
// every floor has its own colour (ground: burgundy, floor 1: green, floor 2: violet).
const LOOK = { hall: ['hall', 'hall'], bar: ['bar', 'bar'], tiles: ['tiles', 'tiles'], plaster: ['plaster', 'plaster'], carpet: ['base', 'base'], ballroom: ['soot', 'ballroom'], attic: ['attic', 'attic'], bunker: ['bunker', 'bunker'] };
const CARPET = { 1: 'red', 2: 'green', 3: 'violet' };
function lookOf(map, partAt, f, x, z) {
  const style = map.styleAt(f, x, z);
  if (style === 'corridor') {
    const under = map.base(GROUND, x, z);
    const own = CARPET[f] || 'red'; // cellar and attic have no carpet of their own
    return partAt(f, x, z) === 'ballroom' ? LOOK.ballroom : [f === GROUND || under === ',' || under === 'A' ? 'hall' : own === 'red' ? 'hall' : own, own];
  }
  return f === 0 && style === 'plaster' && partAt(f, x, z) !== 'stairs' ? ['damp', 'damp'] : LOOK[style];
}

export function* loadLevel(texts, scene) {
  const map = createMap(texts);
  const { w, h, shape, openAbove } = map;
  const atlas = yield* buildAtlases();
  const W = atlas.wall.cells, F = atlas.floor.cells;
  const r = mulberry32(1999);
  const partAt = split(map);
  const parts = {}; // part → what is drawn with it: quads of the two wall atlases, floors, floors without fog; furniture, gilded things, the same without fog; repeated shapes
  const at = (f, x, z) => (parts[partAt(f, x, z)] ??= { walls: [new Buf(), new Buf()], floors: new Buf(), axis: new Buf(), props: [], gold: [], far: [], farGold: [], inst: {} });
  const isWall = (f, x, z) => WALLS.includes(shape(f, x, z));
  const look = (f, x, z) => lookOf(map, partAt, f, x, z);
  const wall = (f, x, z, cell) => at(f, x, z).walls[cell.page]; // the buffer a wall seen from tile (x,z) goes to
  // the way from the front door to the gates: drawn without fog, so that it leads the eye from the threshold
  const onAxis = (f, x, z) => f === GROUND && x >= 29 && x <= 33 && z >= 19;

  const tunnel = (f, x, z) => map.base(f, x, z) === 'u', low = (cell) => slice(cell, 0, DOOR_H / WALL_H); // the tunnel is only as high as a door
  const lifts = liftStops(map), kids = kidsDoor(map), isKids = (f, x, z) => kids && kids.f === f && kids.x === x && kids.z === z;

  for (const [f, { y: Y, below }] of FLOORS.entries()) {
    const top = Y + WALL_H;
    for (let z = 0; z < h; z++, yield)
      for (let x = 0; x < w; x++) {
        const c = shape(f, x, z);
        if (isWall(f, x, z)) {
          for (const [dx, dz] of DIRS) {
            const nx = x + dx, nz = z + dz;
            if (nx < 0 || nz < 0 || nx >= w || nz >= h || isWall(f, nx, nz)) continue;
            const s = look(f, nx, nz)[0];
            let cell;
            if (c === 'O' || c === 'F') cell = W[s + 'Win'] || W.hallWin;
            else if (c === 'K') cell = W[s + 'Board'] || W.barBoard;
            else if (c === 'Z') cell = W.sealed;
            else if (c === 'X') cell = W.delivery;
            else if (f === 3 && dz < 0 && s === 'hall' && x >= 28 && x <= 34 && x % 2 === 0) cell = W.hallTall; // the high windows over the front door
            else cell = W[s + (r() < 0.25 ? '1' : '0')];
            const k = 0.86 + r() * 0.14, stop = dx < 0 && lifts.find((t) => t.f === f && t.x === x && Math.abs(t.z - z) < 2);
            if (stop) { // the doorway of the lift, 2 m wide: only what is above it and half a metre beside it; its doors and the cabin: kidsmaker.js
              const side = z - stop.z, y1 = Y + LIFT_H, over = slice(cell, LIFT_H / WALL_H, 1), z0 = side > 0 ? z + 0.5 : z, half = { ...slice(cell, 0, LIFT_H / WALL_H), u1: (cell.u0 + cell.u1) / 2 };
              wall(f, nx, nz, cell).face(x, z, dx, dz, y1, top, over, k, k);
              if (side) wall(f, nx, nz, cell).quad([x, Y, z0], [x, Y, z0 + 0.5], [x, y1, z0 + 0.5], [x, y1, z0], [-1, 0, 0], half, k * 0.8, k);
              continue;
            }
            if (tunnel(f, nx, nz)) wall(f, nx, nz, cell).face(x, z, dx, dz, Y, Y + DOOR_H, low(cell), k * 0.5, k * 0.62); // dark: the torch is always close to it
            else wall(f, nx, nz, cell).face(x, z, dx, dz, Y, top, cell, k * 0.8, k);
          }
          continue;
        }
        const out = at(f, x, z), k = 0.85 + r() * 0.15, [walls, style] = look(f, x, z), turn = 'red green violet base bar attic'.includes(style) ? 0 : (r() * 4) | 0; // patterns and boards keep their direction
        const moon = DIRS.some(([dx, dz]) => WINDOWS.includes(shape(f, x + dx, z + dz)));
        if (RUNS.includes(c)) { // a whole flight at once, from its north-west tile
          if (shape(f, x - 1, z) !== c && shape(f, x, z - 1) !== c) flight(out.floors, map, F, f, x, z);
        } else if (!VOID.includes(c) || f === 0) { // the bottom of the shaft has a floor
          const b = map.base(f, x, z), y = Y + (VOID.includes(c) ? 0 : heightOf(map, f, x, z)), hung = b === '%' && f > 0 && map.at(below, x, z) !== '#';
          const cell = b === '^' || b === 'z' ? F.stage : (moon && F[style + 'Moon']) || F[style + (r() < 0.35 ? '1' : '0')];
          if (c !== 'q') (onAxis(f, x, z) ? out.axis : out.floors).up(x, x + 1, z, z + 1, y, cell, k, moon ? 0 : turn); // q: boards over the shaft (dress.js)
          if (hung) out.floors.down(x, x + 1, z, z + 1, y - SLAB, F.ceiling1, 0.6);
          for (const [dx, dz] of DIRS) { // the edge of the floor towards anything lower
            const nx = x + dx, nz = z + dz;
            if (isWall(f, nx, nz)) continue;
            const air = (VOID + RUNS).includes(shape(f, nx, nz)), ny = air ? -Infinity : Y + heightOf(map, f, nx, nz);
            if (ny < y && c !== 'q') out.floors.face(x, z, dx, dz, hung || y === Y ? Math.max(ny, y - SLAB) : Math.max(ny, Y), y, 'hall soot'.includes(walls) && b !== '^' && b !== 'z' ? F.gold : F.darkWood, walls === 'hall' ? 0.5 : 0.35);
          }
        }
        if (c === 'D' && roomDoor(map, f, x, z) && !isKids(f, x, z)) { // a cream door standing open against the side of the doorway
          const leaf = slice(W.room, 0, DOOR_H / WALL_H), y1 = Y + DOOR_H - 0.03;
          if (isWall(f, x - 1, z)) wall(f, x, z, leaf).quad([x + 0.91, Y, z], [x + 0.91, Y, z + 1], [x + 0.91, y1, z + 1], [x + 0.91, y1, z], [-1, 0, 0], leaf, 0.9);
          else wall(f, x, z, leaf).quad([x, Y, z + 0.91], [x + 1, Y, z + 0.91], [x + 1, y1, z + 0.91], [x, y1, z + 0.91], [0, 0, -1], leaf, 0.9);
        }
        if (tunnel(f, x, z)) for (const [dx, dz] of DIRS) if (map.base(f, x + dx, z + dz) === 'U') { const over = slice(W.bunker0, DOOR_H / WALL_H, 1); wall(f, x + dx, z + dz, over).face(x, z, dx, dz, Y + DOOR_H, top, over, 0.8, 0.9); } // …where it opens into the bunker
        if (c === 'D' || (DOORS.includes(c) && c !== 'G')) { // doorway: lintel above 2.2 m (the gates are as high as the hall)
          out.floors.down(x, x + 1, z, z + 1, Y + DOOR_H, F.darkWood, 0.7);
          for (const [dx, dz] of DIRS) {
            const n = shape(f, x + dx, z + dz);
            if (WALLS.includes(n) || n === c) continue;
            const lintel = slice(W[look(f, x + dx, z + dz)[0] + '0'], DOOR_H / WALL_H, 1);
            wall(f, x + dx, z + dz, lintel).face(x, z, dx, dz, Y + DOOR_H, top, lintel, 0.8, 0.9);
          }
        } else if (!openAbove(f, x, z)) out.floors.down(x, x + 1, z, z + 1, tunnel(f, x, z) ? Y + DOOR_H : top, walls === 'soot' ? F.sootCeiling : walls === 'attic' ? F.roof : F['ceiling' + (r() < 0.75 ? 0 : r() < 0.6 ? 1 : 2)], 0.75, walls === 'attic' ? 0 : turn);
      }
  }

  // the red carpet lies on the axis from the front door to the gates (2 m wide)
  for (let z = 20.3, i = 0; z < 40.9; z += 1, i++) for (const s of [0, 1]) {
    const c = F.axis, u = (c.u1 - c.u0) / 2, v = (c.v1 - c.v0) / 2, u0 = c.u0 + s * u, v0 = c.v0 + (i % 2 ? 0 : v);
    at(GROUND, 31, 25).axis.up(30.5 + s, 31.5 + s, z, Math.min(z + 1, 40.9), 0.012, { u0, u1: u0 + u, v0, v1: v0 + v });
  }

  const props = yield* buildProps(map, F, at);
  const screens = yield* buildDress(map, F, (kind, f, x, z, geo) => at(f, Math.floor(x), Math.floor(z))[kind].push(geo));
  yield;
  rails(map, at, partAt);
  yield;

  // ---------- materials: the building uses two wall atlases and one of floors and furniture, lit by light.js and the flashlight ----------
  const [floorMap, floorGlow] = atlas.floor.maps;
  const mat = ([m, glow], opts) => withBaked(new THREE.MeshLambertMaterial({ map: m, emissiveMap: glow, emissive: 0xffffff, emissiveIntensity: T.moonlight, vertexColors: true, ...opts }));
  const gilded = (opts) => withBaked(new THREE.MeshPhongMaterial({ map: floorMap, specular: 0x7a5420, shininess: 24, vertexColors: true, ...opts })); // gold glints in the flashlight
  const wallMats = atlas.wall.maps.map((m) => mat(m)), floorMat = mat(atlas.floor.maps), farMat = mat(atlas.floor.maps, { fog: false }), goldMat = gilded(), farGoldMat = gilded({ fog: false });
  const gateMat = mat(atlas.wall.maps[0], { fog: false });
  const shapeMat = { rail: goldMat };
  const bake = createBaker(map), SHINE = Array(3).fill(T.baked.gates);

  const root = new THREE.Group(), groups = {};
  for (const [name, p] of Object.entries(parts)) {
    const g = (groups[name] = new THREE.Group());
    function* add(geos, m, glow) { if (!geos.length) return; yield; const one = geos.length > 1 ? mergeGeometries(geos) : geos[0]; yield; g.add(new THREE.Mesh(yield* bake.steps(one, glow), m)); }
    const quads = (buf) => (buf.empty ? [] : [buf.geometry()]);
    for (const [page, buf] of p.walls.entries()) yield* add(quads(buf), wallMats[page]);
    yield* add([...quads(p.floors), ...p.props], floorMat);
    yield* add([...quads(p.axis), ...p.far], farMat);
    yield* add(p.gold, goldMat);
    yield* add(p.farGold, farGoldMat, SHINE);
    for (const [shapeName, matrices] of Object.entries(p.inst)) {
      const im = new THREE.InstancedMesh(bake.instances(props.shapes[shapeName].clone(), matrices), shapeMat[shapeName] || floorMat, matrices.length);
      matrices.forEach((m, i) => im.setMatrixAt(i, m));
      im.computeBoundingSphere();
      g.add(im);
      yield;
    }
    root.add(g);
  }
  const stains = yield* buildStains(map, bake, groups, partAt); // what time, water and the fire have done to the walls
  scene.add(root);

  // ---------- doors: each follows its flag (scenes.flags), so a scene, the debug panel or a cassette can move it ----------
  const door = (id, tiles, look) => buildDoor(map, W, wallMats, bake, groups, id, typeof tiles === 'string' ? map.find(tiles) : tiles, look);
  const G = map.find('G'), g0 = G[0], g1 = G[G.length - 1];
  const doors = {
    // the leaves stand open into the hall, their inner side towards whoever comes along the carpet; the two tiles they stand on cannot be crossed
    gates: door('gates', 'G', { mat: gateMat, cell: 'gate', back: 'gateIn', height: WALL_H - 0.04, into: 1, hinge: 0.9, swing: 1.68, speed: T.doors.gates, creep: T.doors.gatesSlow, blocks: [g0.x - 1, g1.x + 1].map((x) => ({ f: g0.f, x, z: g0.z + 2 })) }),
    balcony: door('balcony', 'B', { cell: 'door', into: -1, hinge: -0.05, swing: 3.05, speed: T.doors.speed }),
    wardrobe: door('wardrobe', 'N', { cell: 'wardrobe', into: 1, hinge: 1.1, swing: 3.05, speed: T.doors.speed, creep: T.doors.jerk, whole: true, gap: map.find('N').slice(1) }), // flag 0.6: jerked open, empty, and no way through; true: the way into the tunnel, through the right half of its back (bunker.js)
    front: door('front', 'W', { cell: 'door', into: 1, hinge: 0.06, swing: 1.5, speed: T.doors.slam, open: true, way: false }), // open until you are inside; then it slams (scene enter_hall) and stays shut till the end of the game. Nobody walks out
    // shut; wide open on K3 (flag room101: 0.6), until it slams (false); ajar for the rest of the night (0.12), then the player opens it by walking up to it. It opens into the corridor, hinged on the far side: camera 3 sees all of the leaf and the dark room
    ...(kids && { room101: door('room101', [kids], { cell: 'room', into: 1, hinge: 0.96, right: true, swing: 2.9, speed: T.doors.speed * 2, creep: T.doors.creep, slam: T.doors.slam, whole: true }) }), // hinged on the side of camera K3: ajar, it shows the dark room behind it
  };
  const boiler = map.find('D').find((t) => t.f === 0 && t.z === 35);
  if (boiler) doors.boiler = door('boiler', [boiler], { cell: 'boiler', into: 1, hinge: 0.08, swing: 1.5, speed: T.doors.speed, open: true }); // the boiler room: stands open the first time you are in the cellar, shuts when you have left it (fear.js), until scene 12
  const gateLook = yield* dressGates(doors.gates, F, floorMat, farGoldMat, groups, bake, SHINE);
  yield;
  const night = nightOutside(doors.front);
  groups[GROUND].add(night);
  yield;
  const pane = hallWindow(map, F, floorMat, bake, groups[GROUND]);
  const gates = doors.gates;
  Object.assign(map, {
    doors, groups, screens, pane, stains: stains.used, cells: F, floorMat, terminal: F.terminal, floorMaps: atlas.floor.maps,
    bell: props.bell,
    ballroomDoor: { f: GROUND, x: gates.x, y: 1.6, z: gates.z }, // where the ballroom is heard from
  });
  // Doors follow the flags; moved(door) = one has just started to open or close; snap = at once (loading a cassette).
  // The details of the gates follow the flag gates_look, but never while the player is watching them.
  map.update = (dt, flags, moved, watching) => {
    pane.update(dt, flags.window_boarded, flags.entry === 'B');
    gateLook.update(dt, flags.gates_look, watching);
    for (const d of Object.values(doors)) {
      const want = flags[d.id] ?? d.start;
      if (want !== d.want) { d.set(want); moved?.(d); }
      d.update(dt);
    }
    night.visible = doors.front.angle > 0 || !!doors.front.ajar;
  };
  map.load = (flags, look) => { pane.update(0, flags.window_boarded, flags.entry === 'B'); for (const d of Object.values(doors)) d.set(flags[d.id] ?? d.start, true); gateLook.set(GATE_LOOKS.includes(look) ? look : flags.gates_look); }; // look = as they really were, when the flag was still waiting for nobody to watch
  map.pane = pane;
  Object.defineProperty(map, 'boarded', { get: () => pane.boarded });
  map.bake = bake;
  // how a door looks for a moment (recordings of the monitor): no flags, nobody walks through; put the old angle back after
  map.pose = (id, angle) => { doors[id].angle = angle; doors[id].turn(angle); gateLook.show(); };
  Object.defineProperty(map, 'paperUp', { set(on) { gateLook.taken = on; } }); // the newspaper is in the player's hands (fear.js)
  Object.defineProperty(map, 'gatesLook', { get: () => gateLook.look });
  Object.defineProperty(map, 'gatesSeen', { get: () => gateLook.seen });

  // ---------- drawing only what can be seen ----------
  // floors = the ones to draw instead (a camera of the monitor, monitor.js).
  // From the service stairs you may see any floor (doors on every landing, the open shaft); from a floor only the ones
  // that share the hall. The ballroom: only from inside, or once one of its doors has moved.
  const SEES = [[0], [1, 2, 3], [1, 2, 3], [1, 2, 3], [4]];
  let shown = '';
  map.show = (p, floors) => {
    const here = partAt(p.f, Math.floor(p.x), Math.floor(p.z)), list = floors || (here === 'stairs' ? FLOORS.map((_, f) => f) : SEES[p.f]);
    const ball = here === 'ballroom' || (list.includes(GROUND) && (gates.angle > 0 || doors.balcony.angle > 0));
    const under = here === 'under' || (list.includes(0) && !floors && map.tunnel), deep = here === 'under' && p.x > 11; // round the corner nothing of the cellar is left
    const key = `${list}|${ball}|${under}|${deep}`;
    if (key === shown) return;
    shown = key;
    FLOORS.forEach((_, f) => { groups[f].visible = list.includes(f) && !(deep && f === 0); });
    groups.ballroom.visible = ball; groups.under.visible = !!under;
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
  const tread = main ? F.marble : F.plaster1, riser = main ? F.marble : F.plaster0, side = main ? F.marble : F.plaster0;
  for (let i = 0; i < n; i++) {
    const a = start + dir * i * d, b = a + dir * d, za = Math.min(a, b), zb = Math.max(a, b);
    const y = foot + (i + 0.5) * step, y0 = i ? y - step : foot; // half a step off the slope the feet follow
    const low = hung ? y - SLAB - step : Y;
    for (let x = x0; x < x1; x++) {
      buf.up(x, x + 1, za, zb, y, tread, 1);
      if (dir < 0) buf.quad([x, y0, a], [x + 1, y0, a], [x + 1, y, a], [x, y, a], [0, 0, 1], riser, 0.75);
      else buf.quad([x + 1, y0, a], [x, y0, a], [x, y, a], [x + 1, y, a], [0, 0, -1], riser, 0.75);
    }
    if (main) for (let k = 0; k < 2; k++) { // two halves, so that the light of light.js has a corner in the middle
      const m = (x0 + x1) / 2, c = F.runner, u = (c.u0 + c.u1) / 2;
      buf.up(k ? m : x0 + 0.55, k ? x1 - 0.55 : m, za, zb, y + 0.01, k ? { ...c, u0: u } : { ...c, u1: u }, 1);
    }
    buf.quad([x0, low, za], [x0, low, zb], [x0, y, zb], [x0, y, za], [-1, 0, 0], side, 0.7, 0.8);
    buf.quad([x1, low, zb], [x1, low, za], [x1, y, za], [x1, y, zb], [1, 0, 0], side, 0.7, 0.8);
  }
  const [yn, ys] = south ? [foot, foot + rise] : [foot + rise, foot];
  if (hung) buf.down(x0, x1, z0, z1, yn - SLAB - step / 2, F.ceiling1, 0.6, 0, ys - SLAB - step / 2);
  else for (let x = x0; x < x1; x++) buf.face(x, dir < 0 ? z0 : z1 - 1, 0, dir, Y, foot + rise, side, 0.6, 0.8); // the high end, closed
}

// Railings wherever the floor ends at a drop, and along the sides of flights: exactly the edges reach() does not let anyone over
function rails(map, at, partAt) {
  const turned = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  const put = (f, x, z, m) => (at(f, x, z).inst[partAt(f, x, z) === 'stairs' ? 'railDark' : 'rail'] ??= []).push(m); // gold in the hall and the ballroom, wood on the service stairs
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
// back = another picture on the side away from `into`; blocks = tiles that cannot be crossed while it stands open;
// gap = only these tiles of it can be walked through;
// creep = speed when it is only set ajar (a number instead of true); whole = ajar it does not let anybody through, however wide.
function buildDoor(map, W, wallMats, bake, groups, id, tiles, { cell, mat = wallMats[W[cell].page], back = cell, height = DOOR_H, into, hinge, right = false, swing, speed, creep = speed, slam = creep, open = false, way = true, whole = false, blocks = [], gap = tiles }) {
  const { f, x: x0, z } = tiles[0], n = tiles.length, Y = FLOORS[f].y;
  const leaves = (n > 1 ? [-1, 1] : [right ? 1 : -1]).map((side) => {
    const len = n > 1 ? n / 2 : 1, geo = new THREE.BoxGeometry(len, height, 0.06).toNonIndexed(), uv = geo.attributes.uv, N = geo.attributes.normal;
    const m = new THREE.Matrix4().setPosition(side < 0 ? x0 : x0 + n, Y, z + hinge);
    for (let i = 0; i < uv.count; i++) {
      const s = N.getZ(i), c = slice(W[s * into < 0 ? back : cell], 0, height / WALL_H), u = (s < 0) !== (side > 0) ? 1 - uv.getX(i) : uv.getX(i); // the painted knob always away from the hinge
      uv.setXY(i, c.u0 + u * (c.u1 - c.u0), c.v0 + uv.getY(i) * (c.v1 - c.v0));
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(uv.count * 3).fill(0.95), 3));
    geo.translate((-side * len) / 2, height / 2, 0);
    bake.geometry(geo.applyMatrix4(m)).applyMatrix4(m.clone().invert()); // lit where it hangs when shut
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.setFromMatrixPosition(m);
    groups[f].add(mesh);
    return { mesh, side, len };
  });
  const d = { id, f, tiles, leaves, x: x0 + n / 2, y: Y + 1.5, z: z + 0.5, start: open, want: false, open: false, angle: 0 };
  // how it looks at an angle, and nothing else (also used by the recordings of the monitor)
  d.turn = (angle, one) => { d.ajar = one && angle; for (const l of leaves) l.mesh.rotation.y = one && l.side !== one ? 0 : l.side * angle * into; }; // one: only this leaf (side 1 or -1)
  d.swing = swing;
  const apply = () => {
    d.turn(d.angle);
    const free = way && (whole ? d.want === true : d.open) && d.angle > swing * 0.5;
    if (free === map.isSolid(f, gap[0].x, gap[0].z)) { map.setOpen(gap, free); if (blocks.length) map.setOpen(blocks, !free); }
  };
  const target = () => swing * +(d.want || 0); // want: true, false, or a part of the way (0.35 = ajar)
  d.set = (want, snap) => { d.want = want; d.open = !!want; if (snap) d.angle = target(); apply(); };
  d.update = (dt) => {
    const to = target(), v = dt * (d.want === true ? speed : d.want ? creep : slam);
    if (d.angle === to) return;
    d.angle = d.angle < to ? Math.min(to, d.angle + v) : Math.max(to, d.angle - v);
    apply();
  };
  d.set(open, true);
  return d;
}

// The gates change a little every time the player passes them (SCENY.md, "Wrota sali balowej"): flag gates_look =
//   sealed  police tape across (the start)      paper   …and a newspaper pushed out from under them (scene 8)
//   torn    one strip hangs loose (after 6)     shut    …and the newspaper is gone (scenes 9–12)
//   knob    …and a knob turns by itself (7)     doll    open; a doll stands in the hall, one fewer inside (after 20)
// Open gates (flag gates) have both strips hanging, whatever the look.
export const GATE_LOOKS = ['sealed', 'torn', 'knob', 'paper', 'shut', 'doll'];
function* dressGates(gates, F, floorMat, goldMat, groups, bake, shine) {
  const { x, z: zc, f, leaves } = gates, z = zc + 0.5, group = groups[f];
  const PALE = [0.09, 0.09, 0.1]; // the tape and the newspaper can just be made out from the hall
  const mesh = (geo, m = floorMat, glow = PALE) => { const o = new THREE.Mesh(bake.geometry(geo, glow), m); group.add(o); return o; };
  for (const l of leaves) { // gold on the leaves
    yield;
    const g = gateTrim(F, -l.side, l.len), p = l.mesh.position;
    l.mesh.add(new THREE.Mesh(bake.geometry(g.translate(p.x, p.y, p.z), shine).translate(-p.x, -p.y, -p.z), goldMat));
  }
  yield;
  const right = leaves.find((l) => l.side > 0), knob = new THREE.Mesh(bake.geometry(gateKnob(F, 1), shine), goldMat);
  knob.position.set(-(right.len - 0.14), 1.25, 0);
  right.mesh.add(knob);
  // a strip of tape from a to b (metres from the middle of the gates, height), in front of the pilasters
  const strip = ([ax, ay], [bx, by], dz = 0) => {
    const len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / 1.2)), parts = [];
    for (let i = 0; i < n; i++) parts.push(plane(len / n, 0.09, F.tape, { x: -len / 2 + (i + 0.5) * (len / n) }));
    const g = mergeGeometries(parts);
    return g.rotateZ(Math.atan2(by - ay, bx - ax)).translate(x + (ax + bx) / 2, (ay + by) / 2, z + 0.36 + dz);
  };
  yield;
  const crossA = mesh(strip([-2.75, 2.1], [2.75, 1.0], 0.02)), crossB = mesh(strip([-2.75, 1.15], [2.75, 1.6]));
  const hangA = mesh(strip([-2.74, 2.1], [-2.66, 0.35], 0.02)), hangB = mesh(mergeGeometries([strip([2.75, 1.6], [2.68, 0.02]), plane(1.1, 0.09, F.tape, { x: x + 2.2, y: 0.02, z: z + 0.6, rx: -Math.PI / 2, rz: 0.4 })]));
  yield;
  const paper = mesh(box(0.6, 0.008, 0.74, F.paper, { x: x + 0.1, y: 0.026, z: z + 1.3, ry: 0.35 }), floorMat, [0.45, 0.45, 0.45]); // on the dark carpet, and paler than it should be: on K2 it is a few pixels
  let look = null, t = 0;
  const api = {
    taken: false,
    get look() { return look; },
    get seen() { return { cross: +crossA.visible + +crossB.visible, hanging: +hangA.visible + +hangB.visible, paper: paper.visible, knob: knob.rotation.z }; },
    set(want) { look = GATE_LOOKS.includes(want) ? want : 'sealed'; t = 0; api.show(); },
    show() {
      const open = gates.angle > 0, whole = look === 'sealed';
      crossA.visible = !open; hangA.visible = open;
      crossB.visible = !open && whole; hangB.visible = open || !whole;
      paper.visible = !open && look === 'paper' && !api.taken;
    },
    // watching() is asked only when there is something to change
    update(dt, want = 'sealed', watching) {
      if (want !== look && GATE_LOOKS.includes(want) && !watching?.(want, look, dt)) api.set(want);
      api.show();
      // every few seconds the knob turns as if somebody inside tried it
      t = look === 'knob' && gates.angle === 0 ? (t + dt) % T.gateKnob.every : 0;
      const k = t && t < 1.4 ? Math.sin((t / 1.4) * Math.PI) * (0.75 + 0.25 * Math.sin(t * 24)) : 0;
      knob.rotation.z = k * T.gateKnob.turn;
      if (gates.angle === 0) right.mesh.rotation.y = k * 0.006;
    },
  };
  api.set('sealed');
  return api;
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
