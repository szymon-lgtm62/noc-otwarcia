import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T } from './tuning.js';
import { SPOTS } from './content/scenes.js';
import { SURFACE, GROUND } from './legend.js';
import { PEOPLE } from './content/people.js';
import { ROLES as roles, cast } from './cast.js';

// The crew in the hotel (roles baza / piwnica / pietro; who has them tonight: cast.js): ordinary people seen from afar in the dark,
// no faces (SCENARIUSZ-ROBOCZY.md ch. 6: mostly heard on the radio, rarely seen up close). Hidden until a scene
// places one. All three bodies are one InstancedMesh, their flashlight beams another: 2 draw calls for the crew.
// Movement: tile by tile along level.route() (all floors, stairs, no closed doors), to a spot or after the player.

// A shape centred between a and b, tinted
function part(geo, color, [ax, ay, az], [bx, by, bz] = [ax, ay, az]) {
  if (by !== ay || bz !== az || bx !== ax) {
    const dir = new THREE.Vector3(bx - ax, by - ay, bz - az);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  }
  geo.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  const c = new THREE.Color(color), n = geo.attributes.position.count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => c.toArray()[i % 3]), 3));
  return geo.toNonIndexed();
}
// One adult, 1.75 m, front = local -z; jacket grey so the instance colour gives each one their own (dull) jacket
function body() {
  const jacket = 0x6c6c6c, hair = 0x241a14, trousers = 0x3a3a3e, skin = 0xb89a84, shoes = 0x222222, lamp = 0x4a4a4a;
  const limb = (r, len) => new THREE.CylinderGeometry(r, r * 1.1, len, 6);
  return mergeGeometries([
    ...[-0.1, 0.1].flatMap((x) => [part(limb(0.075, 0.86), trousers, [x, 0.04, 0], [x, 0.88, 0]), part(new THREE.BoxGeometry(0.11, 0.07, 0.24), shoes, [x, 0.035, -0.04])]),
    part(new THREE.CylinderGeometry(0.2, 0.18, 0.62, 8).scale(1, 1, 0.62), jacket, [0, 1.17, 0]), // jacket, flat like a torso
    part(new THREE.CylinderGeometry(0.06, 0.07, 0.1, 6), skin, [0, 1.52, 0]),                    // neck
    part(new THREE.SphereGeometry(0.11, 8, 6).scale(0.9, 1.1, 1), skin, [0, 1.64, 0]),            // head, no face
    part(new THREE.SphereGeometry(0.118, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55).scale(0.92, 1.1, 1.04), hair, [0, 1.655, 0.012]), // hair: a person, not a mannequin
    part(limb(0.055, 0.3), jacket, [0.25, 1.43, 0], [0.26, 1.15, -0.04]),                          // right arm holds the torch
    part(limb(0.05, 0.28), jacket, [0.26, 1.15, -0.04], [0.24, 1.12, -0.31]),
    part(new THREE.CylinderGeometry(0.03, 0.035, 0.2, 6), lamp, [0.24, 1.12, -0.28], [0.23, 1.08, -0.48]),
  ]);
}
// The left arm, hanging from its shoulder (0, 0, 0): on its own, so that it can wave
const SHOULDER = [-0.25, 1.43, 0];
const arm = () => mergeGeometries([
  part(new THREE.CylinderGeometry(0.055, 0.06, 0.57, 6), 0x6c6c6c, [0, 0, 0], [-0.02, -0.57, 0.02]),
  part(new THREE.SphereGeometry(0.06, 6, 5), 0xb89a84, [-0.02, -0.62, 0.02]),
]);
// The beam: a narrow cone from the torch, bright at the lamp and fading out (added light, no real lamp: phone budget)
// (the picture lifts dark tones a lot: a small value here is already a clearly visible beam)
const C_BEAM = 0.03;
function beam() {
  const L = T.crew.beam, g = new THREE.CylinderGeometry(0.03, 0.26, L, 10, 1, true);
  g.translate(0, -L / 2, 0).rotateX(Math.PI / 2 - 0.36).translate(0.23, 1.07, -0.48); // from the lamp forwards and down to the floor, as people carry a torch
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const k = Math.max(0, 1 + (pos.getZ(i) + 0.48) / L); const b = C_BEAM * k * k * k; col.set([b, b * 0.9, b * 0.7], i * 3); } // faint, fading fast: dust in the light, not a solid cone
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

export function createCrew({ scene, level, player, audio, flags }) {
  const C = T.crew;
  let who; // role → person
  const bodies = new THREE.InstancedMesh(body(), new THREE.MeshLambertMaterial({ vertexColors: true }), roles.length);
  // no fog on the beams: fog would add its own colour to added light and turn them into solid wedges
  const arms = new THREE.InstancedMesh(arm(), bodies.material, roles.length);
  const beams = new THREE.InstancedMesh(beam(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), roles.length);
  const dress = (f) => { who = cast(f); roles.forEach((r, i) => [bodies, arms].forEach((m) => { m.setColorAt(i, new THREE.Color(PEOPLE[who[r]].jacket)); m.instanceColor.needsUpdate = true; })); }; // everyone in their own jacket
  dress({});
  for (const m of [bodies, arms, beams]) { m.frustumCulled = false; scene.add(m); } // members move: no stale bounding sphere
  const people = roles.map((role, i) => ({ role, i, x: 0, y: 0, z: 0, f: GROUND, yaw: 0, visible: false, follow: false, goal: null, path: [], done: null, walked: 0, step: 0, repath: 0, waving: 0 }));
  const by = Object.fromEntries(people.map((p) => [p.role, p]));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), scl = new THREE.Vector3(), a4 = new THREE.Matrix4(), out = new Set(); // out = who is drawn

  const isDoor = (p) => 'DGBNW'.includes(level.at(p.f, Math.floor(p.x), Math.floor(p.z)));
  const put = (p, t) => Object.assign(p, { x: t.x, y: t.y, z: t.z, f: t.f });

  function draw(p) {
    const s = p.visible ? PEOPLE[who[p.role]].height / 1.75 : 0, bob = p.visible ? Math.abs(Math.sin(p.walked * Math.PI / C.stride)) * 0.025 : 0;
    m4.compose(pos.set(p.x, p.y + bob, p.z), q.setFromAxisAngle(up, p.yaw), scl.set(s, s, s));
    bodies.setMatrixAt(p.i, m4);
    beams.setMatrixAt(p.i, m4);
    arms.setMatrixAt(p.i, m4.multiply(a4.makeRotationZ(p.waving > 0 ? -2.6 - 0.45 * Math.sin(p.waving * 4.6) : 0).setPosition(...SHOULDER)));
    for (const m of [bodies, arms, beams]) m.instanceMatrix.needsUpdate = true;
    out[p.visible ? 'add' : 'delete'](p.i);
    bodies.visible = arms.visible = beams.visible = out.size > 0; // nobody out: no draw calls at all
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
    pose(on) { for (const p of people) { const q = on?.[p.role]; draw(on ? { ...p, ...q, visible: !!q, waving: 0, y: q ? level.heightAt(q.f, Math.floor(q.x), Math.floor(q.z), q.z) ?? p.y : 0 } : p); } },
    drawn: () => [...bodies.instanceMatrix.array, ...bodies.instanceColor.array, bodies.visible, bodies.material.emissive.r], // tests: what is really drawn
    lit(k) { bodies.material.emissive.setScalar(k); }, // people stand out in the infrared light of a camera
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
      for (const p of people) {
        if (!p.visible) continue;
        if (p.waving > 0) { p.waving -= dt; draw(p); }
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
          continue;
        }
        const dx = next.x - p.x, dz = next.z - p.z, d = Math.hypot(dx, dz);
        const v = (p.follow && toPlayer > C.catchUp ? C.run : C.walk) * dt;
        if (d <= v) { p.x = next.x; p.z = next.z; p.path.shift(); } else { p.x += (dx / d) * v; p.z += (dz / d) * v; }
        const ground = level.reach(p, Math.floor(p.x), Math.floor(p.z)); // the same floor rule as the player's
        if (ground) { p.f = ground.f; p.y = ground.y; }
        const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
        p.yaw += turn * Math.min(1, dt * 8);
        p.walked += Math.min(v, d);
        // footsteps from where they walk (positional, like the other sounds in the hotel)
        if ((p.step += Math.min(v, d)) > C.stride) {
          p.step = 0;
          audio.step(SURFACE[level.styleAt(p.f, Math.floor(p.x), Math.floor(p.z))], false, { x: p.x, z: p.z, y: p.y + 0.1 });
        }
        draw(p);
      }
    },
  };
  return api;
}
