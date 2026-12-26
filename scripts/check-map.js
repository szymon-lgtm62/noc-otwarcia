// The hotel without a browser (part of npm run check, takes seconds): the maps are the design, every room can be reached,
// stairs and railings hold a real player (src/player.js), the crew's ways, sight between floors.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createMap } from '../src/map.js';
import { createPlayer } from '../src/player.js';
import { FLOORS, GROUND, FLOOR_STYLE, FURNITURE, OPEN } from '../src/legend.js';
import { DOLLS } from '../src/content/dolls.js';
import { COSTUMES, lookOf } from '../src/dollmaker.js';
import { SPOTS, SCENES } from '../src/content/scenes.js';
import { T } from '../src/tuning.js';

let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failures++; };
const read = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');
const load = () => createMap(FLOORS.map((f) => read(`../src/levels/${f.id}.txt`)));
const map = load(), room = (name) => map.rooms.find((r) => r.name === name);
const newPlayer = (m) => createPlayer(new THREE.PerspectiveCamera(), m, new THREE.Scene());

// ---------- the layout is the one from the design (docs/hotel-projekt-C/mapy): only letters, markers and furniture differ ----------
{
  const DESIGN = { cellar: 'piwnica', ground: 'parter', floor1: 'pietro1', floor2: 'pietro2', attic: 'strych' }, SWAP = { t: 'u', b: 'U', s: 'z', p: 'q', S: 'N' };
  const off = [];
  FLOORS.forEach(({ id }, f) => read(`../docs/hotel-projekt-C/mapy/${DESIGN[id]}.txt`).split(/\r?\n/).filter(Boolean).forEach((row, z) => [...row].forEach((d, x) => {
    const want = SWAP[d] || d, c = map.at(f, x, z);
    if (c !== want && !(FLOOR_STYLE[want] && (FURNITURE + OPEN).includes(c) && c !== 'D')) off.push(`${id} ${x},${z}: ${want} → ${c}`);
  })));
  ok(!off.length && map.w === 59 && map.h === 43, `the five maps have the layout of the design (59 × 43)${off.length ? ': ' + off.slice(0, 5) : ''}`);
}

// ---------- reachability from the start, with doors closed, then opened one by one ----------
{
  const m = load(), lost = () => m.rooms.filter((r) => !m.route(m.start, r)).map((r) => r.name).sort().join(', ');
  // every single tile too, not only the numbered points
  const sealed = () => { const s = new Set(); FLOORS.forEach((_, f) => { for (let z = 0; z < m.h; z++) for (let x = 0; x < m.w; x++) if (!m.isSolid(f, x, z) && !m.route(m.start, { f, x: x + 0.5, z: z + 0.5 })) s.add(m.styleAt(f, x, z) + f); }); return [...s].sort().join(', '); };
  const closed = lost(), closedTiles = sealed();
  ok(closed === 'Balkon nad salą, Bunkier, Sala balowa, Tunel', `doors closed: only the ballroom, its balcony and the bunker (with its tunnel) cannot be reached (${closed})`);
  ok(closedTiles === 'ballroom1, bunker0, corridor2', `…and no other tile either (${closedTiles})`);
  m.setOpen(m.find('G'), true);
  ok(lost() === 'Balkon nad salą, Bunkier, Tunel', `gates open: the ballroom can be reached, the stage too (${!!m.route(m.start, { f: GROUND, x: 27.5, z: 2.5 })})`);
  m.setOpen(m.find('B'), true);
  ok(lost() === 'Bunkier, Tunel', 'balcony door open: the balcony can be reached');
  m.setOpen(m.find('N'), true);
  ok(lost() === '' && sealed() === '', `wardrobe open: every room and every tile can be reached (${m.rooms.length} rooms)`);
  m.setOpen(m.find('G'), false);
  ok(lost() === 'Sala balowa', 'gates closed again: the ballroom is shut (the balcony is not a way in)');
}

// ---------- a real player walks: turns towards each point, holds "forward" ----------
function walk(p, points, { run = false, dt = 1 / 60 } = {}) {
  const st = p.state, floors = [st.f];
  for (const to of points) {
    let t = 0;
    for (; Math.hypot(to.x - st.x, to.z - st.z) > 0.25 && t < 40; t += dt) {
      st.yaw = Math.atan2(-(to.x - st.x), -(to.z - st.z));
      p.update(dt, { moveX: 0, moveY: 1, run, lookX: 0, lookY: 0 });
      if (st.f !== floors.at(-1)) floors.push(st.f);
    }
    if (t >= 40) return { stuck: to, floors, x: st.x, z: st.z, f: st.f };
  }
  return { f: st.f, y: +st.y.toFixed(2), floors };
}
{
  const p = newPlayer(map), go = (from, to, opt) => { const a = room(from); p.teleport(a.x, a.z, 0, 0, a.f); return walk(p, map.route(a, room(to)), opt); };
  const up = go('Kotłownia', 'Strych'), down = go('Strych', 'Kotłownia', { run: true });
  ok(up.f === 4 && up.y === 7 && up.floors.join() === '0,1,2,4', `the player walks from the cellar to the attic by the service stairs (${JSON.stringify(up)})`);
  ok(down.f === 0 && down.y === -3.5, `…and runs back down (${JSON.stringify(down)})`);
  const f2 = go('Hol', 'Apartament 203: sypialnia'), back = go('Apartament 203: sypialnia', 'Hol', { run: true, dt: 1 / 15 });
  ok(f2.f === 3 && f2.y === 7 && f2.floors.join() === '1,2,3', `the player walks from the hall to floor 2 by the main stairs (${JSON.stringify(f2)})`);
  ok(back.f === 1 && back.y === 0, `…and runs back down at 15 frames a second (${JSON.stringify(back)})`);
  // from the kitchen into the base without the hall (scene 12: the open gates are seen on the monitor first)
  const way = map.route(room('Kuchnia'), room('Baza')), k = go('Kuchnia', 'Baza');
  const inHall = (n) => n.f === GROUND && map.styleAt(1, Math.floor(n.x), Math.floor(n.z)) === 'hall';
  ok(way && !way.some(inHall) && k.f === GROUND && !k.stuck, `from the kitchen the player walks into the base without entering the hall (${way.length} steps)`);
  const door = [{ f: GROUND, x: 41, z: 35 }]; // base ↔ hall
  map.setOpen(door, false);
  const round = map.route(room('Jadalnia z barem'), room('Baza'));
  map.setOpen(door, true);
  ok(round && !round.some(inHall), `…and all the way from the dining room (${round?.length} steps)`);
}

// ---------- random walks everywhere: never in a wall, never off a floor, never through the side of a flight ----------
{
  const m = load();
  for (const c of 'GBN') m.setOpen(m.find(c), true);
  const p = newPlayer(m), st = p.state, R = T.playerRadius;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tiles = []; FLOORS.forEach((_, f) => { for (let z = 0; z < m.h; z++) for (let x = 0; x < m.w; x++) if (!m.isSolid(f, x, z)) tiles.push([f, x, z]); });
  const bad = [], seen = new Set(); let steps = 0, jump = 0, through = 0;
  for (let i = 0; i < 700; i++) {
    const [f, x, z] = tiles[(rnd() * tiles.length) | 0], dt = [1 / 60, 1 / 30, 1 / 10][i % 3]; // smooth, a phone, a struggling phone
    p.teleport(x + 0.5, z + 0.5, 0, 0, f);
    let tight = 0;
    for (let k = 0; k < 400; k++) {
      if (k % 40 === 0) st.yaw = rnd() < 0.5 ? ((rnd() * 4) | 0) * Math.PI / 2 : rnd() * 6.28;
      const was = { ...st };
      p.update(dt, { moveX: 0, moveY: 1, run: true, lookX: 0, lookY: 0 });
      steps++;
      const tx = Math.floor(st.x), tz = Math.floor(st.z), y = m.heightAt(st.f, tx, tz, st.z), dy = Math.abs(st.y - was.y);
      seen.add(`${st.f},${tx},${tz}`);
      jump = Math.max(jump, dy);
      if (y === null || Math.abs(y - st.y) > 1e-4) bad.push(`no floor at ${st.f} ${st.x.toFixed(2)},${st.z.toFixed(2)}`);
      // sideways onto or off a flight, somewhere along it
      const run = (q) => 'A/\\'.includes(m.at(q.f, Math.floor(q.x), Math.floor(q.z)));
      if (tx !== Math.floor(was.x) && Math.floor(was.z) === tz && run(st) !== run(was)) through++;
      // the body keeps its distance from every tile it cannot step on (0.12 m: two walls meeting in a tight corner).
      // Stepping onto a flight or the stage may leave it over the edge for one step; the next one must push it back.
      let near = R;
      for (let az = Math.floor(st.z - R); az <= Math.floor(st.z + R); az++) for (let ax = Math.floor(st.x - R); ax <= Math.floor(st.x + R); ax++) {
        if (m.reach(st, ax, az)) continue;
        const d = Math.hypot(st.x - Math.max(ax, Math.min(ax + 1, st.x)), st.z - Math.max(az, Math.min(az + 1, st.z)));
        near = Math.min(near, d);
      }
      tight = near < R - 0.12 ? tight + 1 : 0;
      if (tight > 1) bad.push(`in a wall at ${st.f} ${st.x.toFixed(2)},${st.z.toFixed(2)} (${near.toFixed(2)})`);
    }
  }
  ok(!bad.length, `random walks, ${steps} steps at 60, 30 and 10 frames a second: never inside a wall, never without a floor${bad.length ? ` — ${bad.length}×: ${bad.slice(0, 3)}` : ''}`);
  ok(!through, `…never through the side of a flight${through ? ` (${through}×)` : ''}`);
  ok(jump <= 0.6 && seen.size > tiles.length * 0.8, `…never a fall: at most ${jump.toFixed(2)} m of height in one step; ${seen.size} of ${tiles.length} tiles walked`);
}

// ---------- railings: pushing straight at every edge of every void, and at the sides of every flight ----------
{
  const m = load(), p = newPlayer(m), st = p.state, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  m.setOpen(m.find('B'), true);
  const fell = []; let edges = 0;
  FLOORS.forEach((_, f) => { for (let z = 0; z < m.h; z++) for (let x = 0; x < m.w; x++) {
    if (m.isSolid(f, x, z)) continue;
    for (const [dx, dz] of DIRS) {
      const n = m.shape(f, x + dx, z + dz), side = dx && 'A/\\'.includes(m.at(f, x, z)) && n !== m.at(f, x, z), here = { f, x: x + 0.5, z: z + 0.5, y: m.heightAt(f, x, z) };
      if (!('ovq'.includes(n) || side) || m.reach(here, x + dx, z + dz)) continue;
      edges++;
      p.teleport(x + 0.5, z + 0.5, Math.atan2(-dx, -dz), 0, f);
      for (let i = 0; i < 40; i++) p.update(1 / 30, { moveX: 0, moveY: 1, run: true, lookX: 0, lookY: 0 });
      if (Math.floor(st.x) !== x || Math.floor(st.z) !== z || st.f !== f || Math.abs(st.y - m.heightAt(f, x, z, st.z)) > 0.01) fell.push(`${f} ${x},${z}`);
    }
  } });
  ok(edges > 150 && !fell.length, `running at each of the ${edges} edges (voids, sides of flights): the player stays put${fell.length ? ': ' + fell.slice(0, 5) : ''}`);
}

// ---------- a place that no longer exists, a door closing on the player ----------
{
  const m = load(), p = newPlayer(m), at = () => [p.state.f, p.state.x, p.state.z].join();
  const hall = [m.hall.f, m.hall.x, m.hall.z].join();
  const from = (d) => { p.teleport(4.5, 27.5, 0, 0, 2); p.load(d); return at() === hall; };
  ok(from(undefined) && from({ x: 5.5, z: 5.5, f: 1, yaw: 0, pitch: 0 }) && from({ x: 18, z: 28.5, f: 2, yaw: 0, pitch: 0 }) && from({ x: 21.5, z: 23.5, yaw: 1, pitch: 0 }) && from({ x: NaN, z: 3, f: 9, yaw: 0, pitch: 0 }), 'a cassette with no place, a wall, a void, no floor or broken numbers: the player starts in the hall');
  const N = m.find('N'); m.setOpen(N, true);
  p.teleport(7.5, 23.5, 0, 0, 0);
  m.setOpen(N, false);
  p.update(1 / 60, { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0 });
  ok(!m.isSolid(p.state.f, Math.floor(p.state.x), Math.floor(p.state.z)), 'a door that closes on the player puts them next to it, not inside');
  const G = m.find('G'), sides = [19.2, 19.8].map((z) => { m.setOpen(G, true); p.teleport(31.5, z, 0, 0, 1); m.setOpen(G, false); p.update(1 / 60, { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0 }); return Math.abs(p.state.z - z) < 1.5 && Math.abs(p.state.x - 31.5) < 0.1 && (p.state.z > 19.5) === (z > 19.5); });
  ok(sides.every(Boolean), '…on the side they were nearer to, straight out of the doorway');
}

// ---------- sight between floors; spots of the scenes ----------
{
  const eye = (r, h = 1.6) => ({ x: r.x, y: r.y + h, z: r.z }), hall = { ...room('Hol') }, up = { x: 23.5, z: 28.5, y: 3.5 };
  const s = { up: map.lineOfSight(eye(hall), eye(up)), down: map.lineOfSight(eye(up), eye(hall)), floor: map.lineOfSight(eye(up), eye({ ...up, y: 0 })), wall: map.lineOfSight(eye(hall), eye(room('Baza'))), gates: map.lineOfSight(eye(hall), eye(room('Sala balowa'))), over: map.lineOfSight(eye(room('Korytarz')), eye({ ...room('Strych') })) };
  map.setOpen(map.find('G'), true); map.setOpen(map.find('N').slice(1), true);
  const open = map.lineOfSight(eye(hall), eye(room('Sala balowa')));
  ok(s.up && s.down && !s.floor && !s.wall && !s.gates && !s.over && open, `sight: hall ↔ gallery yes; through a floor, a wall, closed gates no; open gates yes (${JSON.stringify({ ...s, open })})`);
  const lost = Object.entries(SPOTS).filter(([, p]) => !map.near(p) || !map.route(map.start, p) || !Number.isFinite(p.y)).map(([k]) => k);
  map.setOpen(map.find('G'), false); map.setOpen(map.find('N').slice(1), false);
  const rooms = SCENES.map((s) => s.trigger?.enter).filter((e) => e && !room(e));
  ok(!lost.length && !rooms.length, `every spot can be reached and every room in a trigger exists${lost.length + rooms.length ? ': ' + [...lost, ...rooms] : ''}`);
}

// ---------- 20 children = 20 dolls: every child's bed is in rooms 101–103, the teacher and the suites have other beds ----------
{
  const inRoom = { 'Pokój 101': 0, 'Pokój 102': 0, 'Pokój 103': 0 }, where = (t) => (t.f !== 2 ? 'elsewhere' : t.z < 31 ? (t.x < 7 ? 'Pokój 101' : 'Pokój 102') : t.x < 7 ? 'Pokój 103' : 'elsewhere');
  for (const t of map.find('e')) inRoom[where(t)] = (inRoom[where(t)] || 0) + 0.5;
  const dolls = ['m', 'Y', 'C', 'M'].reduce((n, c) => n + map.find(c).length, 0);
  ok(Object.values(inRoom).reduce((a, b) => a + b) === 20 && !inRoom.elsewhere && dolls === 20, `20 children's beds, all in rooms 101–103, and 20 dolls (${JSON.stringify(inRoom)}, ${dolls})`);
}

// ---------- the building can be put together from any map somebody edits (the canvas is a stand-in: only shapes are checked) ----------
{
  const brush = new Proxy(() => brush, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : brush), set: () => true }), any = () => brush;
  globalThis.document = { createElement: () => ({ getContext: any }) };
  const { loadLevel } = await import('../src/level.js'), { createDolls } = await import('../src/dolls.js'), { run } = await import('../src/loader.js');
  const texts = FLOORS.map((f) => read(`../src/levels/${f.id}.txt`)), said = [], error = console.error;
  console.error = (m) => said.push(m);
  const build = (edit) => { try { const dolls = run(createDolls({ level: run(loadLevel(texts.map((t, f) => { const [rows, ...names] = t.replace(/\r/g, '').split('\n\n'); return [edit(rows, f), ...names].join('\n\n'); }), new THREE.Scene())) })); dolls.update(); return ''; } catch (e) { return e.message; } };
  const put = (F, x, z, c) => (rows, f) => (f !== F ? rows : rows.split('\n').map((r, i) => (i === z ? r.slice(0, x) + c + r.slice(x + 1) : r)).join('\n'));
  const plain = build((r) => r), quiet = !said.length;
  ok(!plain && quiet, `the hotel is built without a complaint${plain || said.length ? ': ' + (plain || said[0]) : ''}`);
  // the 20 dolls of docs/ETAP-LALKI.md, each at its place; every head turns on its own, the balloon is a thing of its own
  const level = run(loadLevel(texts, new THREE.Scene())), dolls = run(createDolls({ level })), ids = dolls.list.map((d) => d.id), ball = level.groups.ballroom;
  ok(new Set(ids).size === 20 && DOLLS.every((d) => ids.includes(d.id) && COSTUMES[d.id]) && new Set(Object.values(COSTUMES).map(String)).size === 20 && DOLLS.every((d) => dolls.list.some((o) => o.id === d.id && `${o.tile.x},${o.tile.z}` === d.tile)), '20 dolls in 20 different costumes, each on its own letter of the map');
  const empty = map.find('n').filter((t) => t.x > 22 && t.x < 30), near = dolls.list.filter((d) => empty.some((t) => Math.hypot(d.x - t.x - 0.5, d.z - t.z - 0.5) < 0.8)).map((d) => d.id);
  ok(empty.length === 1 && !near.length, `one chair at the long table is empty and nobody is near it${near.length ? ': ' + near : ''}`);
  const gate = { x: 31.5, z: 20 }, facing = dolls.list.filter((d) => new THREE.Vector3(0, 0, -1).applyQuaternion(lookOf(d)).applyAxisAngle(new THREE.Vector3(0, 1, 0), d.yaw).setY(0).angleTo(new THREE.Vector3(gate.x - d.x, 0, gate.z - d.z)) < 0.55).map((d) => d.id);
  ok(facing.length >= 2 && facing.length <= 3 && facing.includes('knight') && facing.includes('fireman'), `two or three dolls face the way in, the others look elsewhere (${facing.join(', ')})`);
  const mesh = ball.children.filter((o) => o.isSkinnedMesh).sort((a, b) => b.skeleton.bones.length - a.skeleton.bones.length)[0], N = mesh.geometry.attributes.position.count, first = dolls.list.filter((d) => d.id !== 'knight')[0];
  const now = () => { mesh.updateMatrixWorld(true); mesh.skeleton.update(); return Array.from({ length: N }, (_, i) => mesh.getVertexPosition(i, new THREE.Vector3())); }, moved = (a, b) => { const bones = new Set(); a.forEach((p, i) => p.distanceTo(b[i]) > 0.01 && bones.add(mesh.geometry.attributes.skinIndex.getX(i))); return [...bones].join(); };
  const before = now(), look = [...first.look]; dolls.turnHead(first.id, [look[0] + 0.8, look[1], look[2]]); const turned = moved(before, now()); dolls.turnHead(first.id, look);
  ok(before.every((p, i) => p.distanceTo(new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, i)) < 1e-3) && turned === '1' && moved(before, now()) === '', `a head turns alone: nothing else of the doll, and no other doll (bones that moved: ${turned})`);
  ok(ball.children.includes(dolls.balloon) && dolls.balloon.geometry.attributes.position.count > 100, 'the balloon is an object of its own');
  const dollTris = ball.children.filter((o) => o.isSkinnedMesh).reduce((n, o) => n + o.geometry.index.count / 3, 0);
  ok(dollTris < 45000, `20 dolls are ${Math.round(dollTris / 1000)}k triangles in ${ball.children.filter((o) => o.isSkinnedMesh).length} draw calls`);
  const EDITS = {
    ...Object.fromEntries([...'xqEAOKLDmC'].map((c) => [`no ${c}`, (rows) => rows.replaceAll(c, 'EOKL'.includes(c) ? '#' : c === 'q' ? 'o' : ',')])),
    'no furniture': (rows) => rows.replace(/[csrieayjH*PTtbnlMRkpg]/g, ','),
    'the dancer moved': (rows, f) => put(1, 28, 15, 'M')(put(1, 29, 15, ':')(rows, f), f), 'the boy moved': (rows, f) => put(1, 32, 5, 'C')(put(1, 31, 5, '^')(rows, f), f),
    'a window in solid wall': put(1, 5, 5, 'O'), 'a window in the attic': put(4, 0, 30, 'O'), 'a window on floor 2': put(3, 50, 29, 'O'), 'bars in the kitchen': put(1, 58, 35, 'K'), 'carpet in the cellar': put(0, 4, 30, '.'), 'carpet in the attic': put(4, 4, 30, '.'),
  };
  const broken = Object.entries(EDITS).map(([name, edit]) => [name, build(edit)]).filter(([, e]) => e);
  console.error = error;
  ok(!broken.length, `…and from ${Object.keys(EDITS).length} edited maps: letters missing or moved never stop the game${broken.length ? ': ' + broken.map(([n, e]) => `${n} (${e})`).slice(0, 6).join('; ') : ''}`);
}

console.log(failures ? `${failures} map check(s) FAILED\n` : 'Map checks passed\n');
process.exitCode = failures ? 1 : 0;
