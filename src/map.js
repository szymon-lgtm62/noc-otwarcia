import { T } from './tuning.js';
import { FLOORS, GROUND, ATTIC, WALL_H, WALLS, DOORS, VOID, RUNS, RISE, BLOCKING, FLOOR_STYLE, KNOWN } from './legend.js';

// The hotel as numbers: five text maps, floor heights, who can step where, what sees what, ways between places.
// No three.js here: scripts/check-map.js runs it in plain Node too. A place is { x, y, z, f }: metres, y = feet, f = index in FLOORS.

const STEP = T.stepUp;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NEIGHBOURS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

function parseFloor(text, f) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  while (lines.length && !lines[0].trim()) lines.shift(); // tolerate blank lines at the top
  let end = lines.findIndex((l) => !l.trim());
  if (end < 0) end = lines.length;
  // Unknown characters (typos, spaces, tabs) become walls and are reported
  const rows = lines.slice(0, end).map((row, z) => [...row].map((c, x) => {
    if (KNOWN.includes(c)) return c;
    console.error(`Map ${FLOORS[f].id}: unknown character "${c}" at column ${x + 1}, row ${z + 1} — treated as wall`);
    return '#';
  }).join(''));
  if (!rows.length) throw new Error(`Map ${FLOORS[f].id} is empty`);
  const names = {};
  for (const l of lines.slice(end)) {
    const m = l.match(/^\s*(\d)\s+(.+)$/);
    if (m) names[m[1]] = m[2].trim();
  }
  return { rows, names };
}

export function createMap(texts) {
  const parsed = texts.map(parseFloor);
  const w = Math.max(...parsed.flatMap((p) => p.rows.map((r) => r.length))), h = Math.max(...parsed.map((p) => p.rows.length));
  const at = (f, x, z) => parsed[f].rows[z]?.[x] ?? '#';
  const inside = (x, z) => x >= 0 && z >= 0 && x < w && z < h;
  const find = (c) => { const out = []; for (let f = 0; f < FLOORS.length; f++) for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) if (at(f, x, z) === c) out.push({ f, x, z }); return out; };

  // The floor under every tile: floor characters are themselves, markers and furniture stand on the floor around them
  const base = parsed.map((_, f) => {
    const g = Array.from({ length: h }, (_, z) => Array.from({ length: w }, (_, x) => (FLOOR_STYLE[at(f, x, z)] ? at(f, x, z) : null)));
    for (let pass = 0, more = true; pass < 12 && more; pass++) {
      more = false;
      for (let z = 0; z < h; z++)
        for (let x = 0; x < w; x++) {
          if (g[z][x] || WALLS.includes(at(f, x, z)) || VOID.includes(at(f, x, z))) continue;
          const count = {};
          for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const c = g[z + dz]?.[x + dx]; if (c && !RUNS.includes(c)) count[c] = (count[c] || 0) + 1; }
          const best = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
          if (best) { g[z][x] = best[0]; more = true; }
        }
    }
    return g;
  });
  const baseAt = (f, x, z) => base[f][z]?.[x] || null;
  // a void looks like the room it opens onto
  const styleAt = (f, x, z) => { for (; f >= 0; f = FLOORS[f].below) { const c = baseAt(f, x, z); if (c) return FLOOR_STYLE[c]; } return 'plaster'; };

  // Height of every tile: at its north edge, and the slope going south (a flight rises over its whole length)
  const low = [], slope = [], solid = [];
  for (let f = 0; f < FLOORS.length; f++) {
    low[f] = new Float32Array(w * h); slope[f] = new Float32Array(w * h); solid[f] = new Uint8Array(w * h);
    for (let z = 0; z < h; z++)
      for (let x = 0; x < w; x++) {
        const c = at(f, x, z), i = z * w + x;
        solid[f][i] = BLOCKING.includes(c) ? 1 : 0;
        low[f][i] = FLOORS[f].y + (RISE[baseAt(f, x, z)] || 0);
        if (!RUNS.includes(c)) continue;
        let n = z, s = z;
        while (at(f, x, n - 1) === c) n--;
        while (at(f, x, s + 1) === c) s++;
        const rise = c === 'A' ? WALL_H : WALL_H / 2, k = rise / (s - n + 1);
        slope[f][i] = c === '\\' ? k : -k;
        low[f][i] = FLOORS[f].y + (c === '\\' ? WALL_H / 2 + k * (z - n) : k * (s + 1 - z));
      }
  }
  const isRun = (c) => RUNS.includes(c);
  const isSolid = (f, x, z) => !inside(x, z) || !!solid[f][z * w + x];
  const levelAt = (f, tx, tz) => low[f][tz * w + tx] + slope[f][tz * w + tx] / 2; // middle of a tile, also under furniture and doors
  const heightAt = (f, tx, tz, z = tz + 0.5) => (isSolid(f, tx, tz) ? null : low[f][tz * w + tx] + slope[f][tz * w + tx] * (z - tz));

  // The one floor rule (player, crew, tests): the floor of tile (tx,tz) as reached from p, or null = solid for p.
  // A step changes the height by at most STEP, and a flight is entered and left only at its ends: its sides are railings.
  function reach(p, tx, tz) {
    if (!inside(tx, tz)) return null;
    const px = Math.floor(p.x), pz = Math.floor(p.z), here = at(p.f, px, pz);
    for (let f = 0; f < FLOORS.length; f++) {
      const y = heightAt(f, tx, tz, clamp(p.z, tz, tz + 1));
      if (y === null || Math.abs(y - p.y) > STEP) continue;
      const c = at(f, tx, tz);
      if (tx !== px && (isRun(c) || isRun(here)) && !(c === here && f === p.f)) {
        if (isRun(c)) { if (at(f, px, tz) !== c) continue; } else if (tz === pz || isRun(at(p.f, px, tz))) continue;
      }
      return { f, y };
    }
    return null;
  }

  // The walkable tile nearest to a place on its floor (its own, when it is free) (a spot may sit on furniture, e.g. the reception desk); null = none within 3 m
  function near({ x, z, f = GROUND }) {
    const tx = Math.floor(x), tz = Math.floor(z);
    let best = null, d = Infinity;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      if (isSolid(f, tx + dx, tz + dz)) continue;
      const k = Math.hypot(tx + dx + 0.5 - x, tz + dz + 0.5 - z);
      if (k < d) { d = k; best = tile(f, tx + dx, tz + dz); }
    }
    return best;
  }
  const tile = (f, x, z) => ({ f, x: x + 0.5, z: z + 0.5, y: heightAt(f, x, z) });

  // Breadth-first search over the tiles of all floors, 8 directions (diagonals only where both ways around the corner
  // are free too: never across the end of a railing).
  // Returns the tile centres to walk through, [] when already there, null when there is no way.
  let links = []; // tile → tiles you can step to; forgotten when a door opens or closes
  const id = (n) => (n.f * h + Math.floor(n.z)) * w + Math.floor(n.x);
  function linksOf(i) {
    if (links[i]) return links[i];
    const x = i % w, z = Math.floor(i / w) % h, p = tile(Math.floor(i / (w * h)), x, z), out = [];
    for (const [dx, dz] of NEIGHBOURS) {
      const n = reach(p, x + dx, z + dz), via = (a, b) => { const s = reach(p, a, b); return s && reach(tile(s.f, a, b), x + dx, z + dz); };
      if (n && !(dx && dz && !(via(x + dx, z) && via(x, z + dz)))) out.push((n.f * h + z + dz) * w + x + dx);
    }
    return (links[i] = out);
  }
  const prev = new Int32Array(w * h * FLOORS.length); // one for all: a route is looked up several times a second
  function route(from, to) {
    const a = near(from), b = near(to);
    if (!a || !b) return null;
    const start = id(a), goal = id(b), queue = [start];
    prev.fill(-1); prev[start] = start;
    for (let k = 0; k < queue.length && prev[goal] < 0; k++) for (const n of linksOf(queue[k])) if (prev[n] < 0) { prev[n] = queue[k]; queue.push(n); }
    if (prev[goal] < 0) return null;
    const out = [];
    for (let i = goal; i !== start; i = prev[i]) out.push(tile(Math.floor(i / (w * h)), i % w, Math.floor(i / w) % h));
    return out.reverse();
  }

  // ---------- where people do not stand in the way (crew.js) ----------
  const isDoor = (f, x, z) => at(f, x, z) === 'D' || DOORS.includes(at(f, x, z));
  // a doorway, or so close to one that whoever comes through walks into you
  const mouths = new Map(), mouth = (f, x, z) => { const k = (f * h + z) * w + x; if (!mouths.has(k)) mouths.set(k, atMouth(f, x, z)); return mouths.get(k); }; // asked in every picture; the walls and where the doors are never change
  const atMouth = (f, x, z) => {
    for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) {
      if (!isDoor(f, x + dx, z + dz)) continue;
      if (Math.max(Math.abs(dx), Math.abs(dz)) < 2 || (!dx && !isSolid(f, x, z + dz / 2)) || (!dz && !isSolid(f, x + dx / 2, z))) return true;
    }
    return false;
  };
  // A small room with one way in and out: where to stand beside its door, inside first, then outside. null = any other place
  const nooks = new Map();
  function nook({ x, z, f }) {
    const k = (f * h + Math.floor(z)) * w + Math.floor(x);
    if (nooks.has(k)) return nooks.get(k);
    const seen = new Set([k]), todo = [[Math.floor(x), Math.floor(z)]], exits = new Map(); let small = !isDoor(f, ...todo[0]);
    while (todo.length && small) {
      const [a, b] = todo.pop();
      if (seen.size > 100 || (RUNS + VOID).includes(at(f, a, b))) small = false;
      for (const [dx, dz] of NEIGHBOURS.slice(0, 4)) {
        const i = (f * h + b + dz) * w + a + dx, c = at(f, a + dx, b + dz);
        if (isDoor(f, a + dx, b + dz)) exits.set(i, { x: a + dx, z: b + dz, dx, dz });
        else if (!WALLS.includes(c) && !seen.has(i)) { seen.add(i); todo.push([a + dx, b + dz]); }
      }
    }
    const D = [...exits.values()], d = D[0], one = small && d && D.every((e) => e.dx === d.dx && e.dz === d.dz && Math.abs(e.x - d.x) + Math.abs(e.z - d.z) < D.length);
    let out = null;
    if (one) {
      const cx = D.reduce((n, e) => n + e.x, 0) / D.length + 0.5, cz = D.reduce((n, e) => n + e.z, 0) / D.length + 0.5, half = (D.length - 1) / 2, spots = [];
      for (const way of [-1, 1]) for (const deep of [1, 2]) for (const side of [-2, 2, -3, 3]) { // way -1: inside
        const s = side + Math.sign(side) * half, q = { f, x: Math.floor(cx + d.dx * deep * way + d.dz * s) + 0.5, z: Math.floor(cz + d.dz * deep * way + d.dx * s) + 0.5 };
        const i = (f * h + Math.floor(q.z)) * w + Math.floor(q.x);
        if (isSolid(f, Math.floor(q.x), Math.floor(q.z)) || mouth(f, Math.floor(q.x), Math.floor(q.z)) || seen.has(i) !== way < 0 || (way > 0 && !lineOfSight({ x: q.x, y: FLOORS[f].y + 1, z: q.z }, { x: cx + d.dx, y: FLOORS[f].y + 1, z: cz + d.dz }))) continue;
        spots.push({ ...q, inside: way < 0 });
      }
      out = { door: { f, x: cx, z: cz }, spots };
    }
    for (const i of seen) nooks.set(i, out);
    return out;
  }
  // Out of the way of somebody at `who` who goes in the direction (dx, dz): the tiles to walk from p. A step aside wherever there is room for it;
  // in a passage back to where there is. taken = where others stand, clear = nowhere near a door
  function aside(p, who, dx, dz, taken = [], clear = false) {
    const a = near(p); if (!a) return null;
    const across = (q) => (q.x - who.x) * dz - (q.z - who.z) * dx, along = (q) => (q.x - who.x) * dx + (q.z - who.z) * dz, side = Math.sign(across(p)), from = new Map([[id(a), null]]);
    let best = null, cost = Infinity, ring = [id(a)];
    const look = (i, steps) => {
      const q = tile(Math.floor(i / (w * h)), i % w, Math.floor(i / w) % h), x = Math.floor(q.x), z = Math.floor(q.z), off = Math.abs(across(q));
      if (isDoor(q.f, x, z) || (clear && mouth(q.f, x, z)) || Math.hypot(q.x - who.x, q.z - who.z) < 1) return;
      const c = steps + (off < 0.9 ? 20 - along(q) : 0) + (side && Math.sign(across(q)) !== side ? 0.6 : 0) + 0.25 * Math.abs(along(q) - along(p)) + (mouth(q.f, x, z) ? 1.2 : 0) + (taken.some((o) => o.f === q.f && Math.hypot(o.x - q.x, o.z - q.z) < 0.8) ? 3 : 0);
      if (c < cost) { cost = c; best = i; }
    };
    look(ring[0], 0);
    for (let steps = 1; steps < 9 && ring.length && steps < cost; steps++) {
      const next = [];
      for (const i of ring) for (const n of linksOf(i)) {
        if (from.has(n)) continue;
        const x = (n % w) + 0.5, z = (Math.floor(n / w) % h) + 0.5;
        if (Math.hypot(x - who.x, z - who.z) < Math.min(0.8, Math.hypot(p.x - who.x, p.z - who.z))) continue; // not through them
        from.set(n, i); next.push(n); look(n, steps);
      }
      ring = next;
    }
    if (best === null) return null;
    const out = []; for (let i = best; i !== null; i = from.get(i)) out.push(tile(Math.floor(i / (w * h)), i % w, Math.floor(i / w) % h));
    return out.length > 1 ? out.reverse().slice(1) : out;
  }

  // Can you walk from a to b in a straight line, as wide as you are? (seeing a place is not enough: a railing, a counter)
  function straight(a, b, wide = 0.28) {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
    return (wide ? [0, -wide, wide] : [0]).every((side) => {
      let p = { x: a.x, y: a.y, z: a.z, f: a.f };
      for (let s = 0.2; ; s += 0.2) {
        const k = Math.min(1, s / d), o = side * Math.min(1, s / 0.5, Math.max(0, d - s) / 0.5), x = a.x + dx * k - (dz / d) * o, z = a.z + dz * k + (dx / d) * o, n = reach(p, Math.floor(x), Math.floor(z));
        if (!n) return false;
        p = { x, z, ...n };
        if (k === 1) return p.f === b.f;
      }
    });
  }

  // What stands at a tile for the eye: the attic map leaves the top of the service stairs as wall, but nothing is there
  // (the last flight needs headroom), so it counts as air
  const shape = (f, x, z) => { const c = at(f, x, z); return f === ATTIC && c === '#' && '%/'.includes(at(FLOORS[f].below, x, z)) ? 'o' : c; };
  // Is there no ceiling over this tile (a void, or a flight going on up)?
  const openAbove = (f, x, z) => FLOORS.some((u, i) => i && u.below === f && (VOID + RUNS + '%').includes(shape(i, x, z)));
  // Can you see from a to b ({ x, y, z } in the world)? Walls, closed doors and ceilings block the view.
  // ponytail: flights and railings do not (a ray through a flight is rare); test their slabs here if a camera needs it
  const hides = (f, x, z) => { const c = shape(f, x, z); return WALLS.includes(c) || (DOORS.includes(c) && isSolid(f, x, z)); };
  function lineOfSight(a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.15));
    let last = -1;
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = Math.floor(a.x + (b.x - a.x) * k), z = Math.floor(a.z + (b.z - a.z) * k), y = a.y + (b.y - a.y) * k;
      let f = Math.floor((y - FLOORS[0].y) / WALL_H);
      if (f < 0 || f >= ATTIC) return false;
      if (f === ATTIC - 1 && hides(f, x, z)) f = ATTIC; // over the west wing
      if (i && i < n && hides(f, x, z)) return false; // the ends may touch a wall (a door, a bell on a desk)
      if (last >= 0 && f !== last && !(FLOORS[f].y > FLOORS[last].y ? openAbove(last, x, z) : FLOORS[f].y < FLOORS[last].y ? openAbove(f, x, z) : true)) return false;
      last = f;
    }
    return true;
  }

  const rooms = parsed.flatMap(({ names }, f) => '0123456789'.split('').flatMap((c) => find(c).filter((t) => t.f === f).map((t) => ({ id: c, name: names[c] || c, ...tile(f, t.x, t.z) }))));
  const s = find('S').find((t) => t.f === GROUND);
  if (!s) throw new Error('Map ground has no start tile S');
  return {
    w, h, at, find, base: baseAt, styleAt, isSolid, hides, heightAt, levelAt, reach, near, route, mouth, nook, aside, straight, lineOfSight, shape, openAbove, rooms,
    start: { ...tile(GROUND, s.x, s.z), yaw: 0 }, // faces up the map (north)
    hall: rooms.find((r) => r.f === GROUND && r.id === '2'), // where a player with no valid place is put
    setOpen(tiles, open) {
      for (const t of tiles) {
        solid[t.f][t.z * w + t.x] = open ? 0 : 1;
        for (let f = 0; f < FLOORS.length; f++) for (let z = t.z - 1; z <= t.z + 1; z++) for (let x = t.x - 1; x <= t.x + 1; x++) delete links[(f * h + z) * w + x]; // only the ways around the door
      }
    },
  };
}
