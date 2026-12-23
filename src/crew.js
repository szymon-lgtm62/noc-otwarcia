import * as THREE from 'three';
import { T } from './tuning.js';
import { SPOTS } from './content/scenes.js';
import { SURFACE, GROUND } from './legend.js';
import { makeFigure, figureMap, beamGeometry, beamMaterial } from './figure.js';
import { ROLES as roles, cast } from './cast.js';

// The crew in the hotel (roles baza / piwnica / pietro; who has them tonight: cast.js): ordinary people seen from afar in the dark,
// (SCENARIUSZ-ROBOCZY.md ch. 6: mostly heard on the radio, rarely seen up close), the same bodies as on the street (figure.js). Hidden until a
// scene places one. One draw call for each of the three, one for their flashlight beams.
// Movement: tile by tile along level.route() (all floors, stairs, no closed doors), to a spot or after the player.

export function createCrew({ scene, level, player, audio, flags }) {
  const C = T.crew;
  let who; // role → person
  const material = new THREE.MeshLambertMaterial({ map: figureMap(), vertexColors: true });
  const beams = new THREE.InstancedMesh(beamGeometry(C.beam), beamMaterial(), roles.length);
  beams.frustumCulled = false; scene.add(beams); // they move: no stale bounding sphere
  const people = roles.map((role, i) => ({ role, i, x: 0, y: 0, z: 0, f: GROUND, yaw: 0, visible: false, follow: false, goal: null, path: [], done: null, walked: 0, gait: 0, step: 0, repath: 0, waving: 0, fig: null }));
  const dress = (f) => { who = cast(f); for (const p of people) if (p.fig?.id !== who[p.role]) { p.fig?.dispose(); p.fig = makeFigure(who[p.role], material); scene.add(p.fig.mesh); } }; // role → the person who has it tonight
  dress({});
  const by = Object.fromEntries(people.map((p) => [p.role, p]));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), scl = new THREE.Vector3(), out = new Set(); // out = who is drawn
  let time = 0;

  const isDoor = (p) => 'DGBNW'.includes(level.at(p.f, Math.floor(p.x), Math.floor(p.z)));
  const put = (p, t) => Object.assign(p, { x: t.x, y: t.y, z: t.z, f: t.f });

  function draw(p) {
    const { mesh } = p.fig;
    mesh.visible = p.visible;
    pos.set(0, 0, 0);
    if (p.visible) {
      mesh.position.set(p.x, p.y, p.z); mesh.rotation.y = p.yaw;
      p.fig.pose({ walked: p.walked, gait: p.gait, torch: true, wave: p.waving, t: time + p.i });
      mesh.updateMatrixWorld();
      p.fig.handAt(pos);
    }
    beams.setMatrixAt(p.i, m4.compose(pos, q.setFromAxisAngle(up, p.yaw), scl.setScalar(p.visible ? 1 : 0)));
    beams.instanceMatrix.needsUpdate = true;
    out[p.visible ? 'add' : 'delete'](p.i);
    beams.visible = out.size > 0; // nobody out: no draw calls at all
  }
  people.forEach((p) => draw(p));

  const api = {
    get list() { return people.map(({ role, x, y, z, f, visible, follow, path }) => ({ role, who: who[role], x, y, z, f, visible, follow, moving: path.length > 0 })); },
    // walk to a spot (or a place { x, z, f }); from = appear there first (out of the player's sight); done() on arrival
    walk(role, to, from, done = null) {
      const p = by[role], goal = typeof to === 'string' ? SPOTS[to] : to, start = typeof from === 'string' ? SPOTS[from] : from;
      if (start) put(p, level.near(start));
      p.follow = false; p.goal = { x: goal.x, z: goal.z, f: goal.f ?? GROUND }; p.done = done;
      p.path = (start || p.visible) && level.route(p, p.goal) || [];
      if (!p.path.length) put(p, level.near(p.goal)); // no way there, or nobody was out yet: be there
      p.visible = true;
      draw(p);
    },
    follow(role) { const p = by[role]; p.visible = true; p.follow = true; p.goal = null; p.done = null; p.repath = 0; },
    stay(role) { const p = by[role]; p.follow = false; p.path = []; p.goal = null; },
    // stand facing a spot and wave
    wave(role, at, seconds = 20) { const p = by[role], s = SPOTS[at]; p.yaw = Math.atan2(p.x - s.x, p.z - s.z); p.waving = seconds; draw(p); },
    // for a moment, on a recording of the monitor: role → { x, z, f, yaw }, nobody else; without an argument as they really are
    pose(on) { for (const p of people) { const q = on?.[p.role]; draw(on ? { ...p, ...q, visible: !!q, waving: 0, gait: 0, y: q ? level.heightAt(q.f, Math.floor(q.x), Math.floor(q.z), q.z) ?? p.y : 0 } : p); } },
    drawn: () => [...people.flatMap((p) => [p.fig.id, p.fig.mesh.visible, ...(p.visible ? [...p.fig.mesh.matrixWorld.elements, ...Object.values(p.fig.bones).flatMap((b) => b.quaternion.toArray())] : [])]), ...beams.instanceMatrix.array, beams.visible, material.emissive.r], // tests: what is really drawn
    lit(k) { material.emissive.setScalar(k); }, // people stand out in the infrared light of a camera
    hide(role) { const p = by[role]; p.visible = false; p.follow = false; p.path = []; draw(p); },
    // Saving: where everyone is and what they do (a walk that waited on arrival starts again with its scene)
    save: () => Object.fromEntries(people.map((p) => [p.role, { x: p.x, y: p.y, z: p.z, f: p.f, yaw: p.yaw, visible: p.visible, follow: p.follow, goal: p.goal }])),
    load(d = {}) {
      dress(flags()); // loaded before the crew (main.js)
      for (const p of people) {
        Object.assign(p, { visible: false, follow: false, waving: 0, goal: null, path: [], done: null }, d[p.role] || {});
        if (p.goal) p.path = level.route(p, p.goal) || [];
        draw(p);
      }
    },
    update(dt) {
      const pl = player.state;
      time += dt;
      for (const p of people) {
        if (!p.visible) continue;
        if (p.waving > 0) p.waving -= dt;
        p.gait += ((p.path.length ? (p.fast ? C.run : C.walk) / 1.25 : 0) - p.gait) * Math.min(1, dt * 7);
        const apart = p.f !== pl.f, toPlayer = Math.max(Math.hypot(pl.x - p.x, pl.z - p.z), apart ? p.path.length || Infinity : 0); // on another floor: the way there, not the straight line
        if (p.follow) { // keep 2–3 m behind the player; never stop in a doorway
          if ((p.repath -= dt) <= 0) {
            p.repath = C.repath;
            if (apart || toPlayer > C.followFar) p.path = level.route(p, pl) || [];
          }
          const here = isDoor(p), ahead = p.path[0] && isDoor(p.path[0]);
          if (!here && (toPlayer < C.followNear || (toPlayer < C.followFar && ahead))) p.path = []; // stop, but not in a doorway
        }
        const next = p.path[0];
        if (!next) {
          if (p.goal) { p.goal = null; const d = p.done; p.done = null; d?.(); } // arrived
          draw(p);
          continue;
        }
        const dx = next.x - p.x, dz = next.z - p.z, d = Math.hypot(dx, dz);
        const v = ((p.fast = p.follow && toPlayer > C.catchUp) ? C.run : C.walk) * dt;
        if (d <= v) { p.x = next.x; p.z = next.z; p.path.shift(); } else { p.x += (dx / d) * v; p.z += (dz / d) * v; }
        const ground = level.reach(p, Math.floor(p.x), Math.floor(p.z)); // the same floor rule as the player's
        if (ground) { p.f = ground.f; p.y = ground.y; }
        const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
        p.yaw += turn * Math.min(1, dt * 8);
        p.walked += Math.min(v, d);
        // footsteps from where they walk (positional, like the other sounds in the hotel)
        if ((p.step += Math.min(v, d)) > p.fig.stride) {
          p.step = 0;
          audio.step(SURFACE[level.styleAt(p.f, Math.floor(p.x), Math.floor(p.z))], false, { x: p.x, z: p.z, y: p.y + 0.1 });
        }
        draw(p);
      }
    },
  };
  return api;
}
