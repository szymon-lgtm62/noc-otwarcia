import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { T } from './tuning.js';
import { part } from './dolls.js';
import { SPOTS } from './content/scenes.js';
import { SURFACE } from './legend.js';

// The crew in the hotel (POSTACIE.md, roles baza / piwnica / pietro): ordinary people seen from afar in the dark,
// no faces (SCENARIUSZ-ROBOCZY.md ch. 6: mostly heard on the radio, rarely seen up close). Hidden until a scene
// places one. All three bodies are one InstancedMesh, their flashlight beams another: 2 draw calls for the crew.
// Movement: tile by tile on the map (breadth-first search, no walls, no closed doors), to a spot or after the player.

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
    part(limb(0.055, 0.6), jacket, [-0.25, 1.43, 0], [-0.27, 0.86, 0.02]),                         // left arm hangs
    part(limb(0.055, 0.3), jacket, [0.25, 1.43, 0], [0.26, 1.15, -0.04]),                          // right arm holds the torch
    part(limb(0.05, 0.28), jacket, [0.26, 1.15, -0.04], [0.24, 1.12, -0.31]),
    part(new THREE.CylinderGeometry(0.03, 0.035, 0.2, 6), lamp, [0.24, 1.12, -0.28], [0.23, 1.08, -0.48]),
  ]);
}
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

export function createCrew({ scene, level, player, audio }) {
  const C = T.crew, roles = Object.keys(C.people);
  const bodies = new THREE.InstancedMesh(body(), new THREE.MeshLambertMaterial({ vertexColors: true }), roles.length);
  // no fog on the beams: fog would add its own colour to added light and turn them into solid wedges
  const beams = new THREE.InstancedMesh(beam(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), roles.length);
  roles.forEach((r, i) => bodies.setColorAt(i, new THREE.Color(C.people[r].jacket)));
  for (const m of [bodies, beams]) { m.frustumCulled = false; scene.add(m); } // members move: no stale bounding sphere
  const people = roles.map((role, i) => ({ role, i, x: 0, z: 0, yaw: 0, visible: false, follow: false, goal: null, path: [], done: null, walked: 0, step: 0, repath: 0 }));
  const by = Object.fromEntries(people.map((p) => [p.role, p]));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), pos = new THREE.Vector3(), scl = new THREE.Vector3();

  const free = (x, z) => !level.isSolid(x, z);
  const isDoor = (x, z) => 'DGW'.includes(level.at(x, z));
  // the walkable tile nearest to a point (a spot may sit on furniture, e.g. the reception desk)
  function near(x, z) {
    const tx = Math.floor(x), tz = Math.floor(z);
    for (let r = 0; r < 4; r++) for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++) if (free(tx + dx, tz + dz)) return { x: tx + dx, z: tz + dz };
    return null;
  }
  // breadth-first search over tiles, 8 directions (diagonals only past two free sides): tile centres to walk through
  function route(from, to) {
    const a = near(from.x, from.z), b = near(to.x, to.z), W = level.w;
    if (!a || !b) return null;
    const prev = new Int32Array(W * level.h).fill(-1), start = a.z * W + a.x, goal = b.z * W + b.x, queue = [start];
    prev[start] = start;
    for (let h = 0; h < queue.length && prev[goal] < 0; h++) {
      const c = queue[h], cx = c % W, cz = (c - cx) / W;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const x = cx + dx, z = cz + dz, n = z * W + x;
        if (prev[n] >= 0 || !free(x, z) || (dx && dz && (!free(cx + dx, cz) || !free(cx, cz + dz)))) continue;
        prev[n] = c;
        queue.push(n);
      }
    }
    if (prev[goal] < 0) return null;
    const out = [];
    for (let c = goal; c !== start; c = prev[c]) out.unshift({ x: (c % W) + 0.5, z: Math.floor(c / W) + 0.5 });
    return out;
  }

  function draw(p) {
    const s = p.visible ? C.people[p.role].height / 1.75 : 0, bob = p.visible ? Math.abs(Math.sin(p.walked * Math.PI / C.stride)) * 0.025 : 0;
    m4.compose(pos.set(p.x, bob, p.z), q.setFromAxisAngle(up, p.yaw), scl.set(s, s, s));
    bodies.setMatrixAt(p.i, m4);
    beams.setMatrixAt(p.i, m4);
    bodies.instanceMatrix.needsUpdate = beams.instanceMatrix.needsUpdate = true;
    bodies.visible = beams.visible = people.some((o) => o.visible); // nobody out: no draw calls at all
  }
  people.forEach((p) => draw(p));

  const api = {
    get list() { return people.map(({ role, x, z, visible, follow, path }) => ({ role, x, z, visible, follow, moving: path.length > 0 })); },
    // walk to a spot (or a point); from = appear there first (out of the player's sight); done() on arrival
    walk(role, to, from, done = null) {
      const p = by[role], goal = typeof to === 'string' ? SPOTS[to] : to, start = typeof from === 'string' ? SPOTS[from] : from;
      if (start) { const t = near(start.x, start.z); p.x = t.x + 0.5; p.z = t.z + 0.5; }
      p.visible = true; p.follow = false; p.goal = { x: goal.x, z: goal.z }; p.done = done;
      p.path = route(p, goal) || [];
      if (!p.path.length) { const t = near(goal.x, goal.z); p.x = t.x + 0.5; p.z = t.z + 0.5; } // no way there: be there
      draw(p);
    },
    follow(role) { const p = by[role]; p.visible = true; p.follow = true; p.goal = null; p.done = null; p.repath = 0; },
    stay(role) { const p = by[role]; p.follow = false; p.path = []; p.goal = null; },
    hide(role) { const p = by[role]; p.visible = false; p.follow = false; p.path = []; draw(p); },
    // Saving: where everyone is and what they do (a walk that waited on arrival starts again with its scene)
    save: () => Object.fromEntries(people.map((p) => [p.role, { x: p.x, z: p.z, yaw: p.yaw, visible: p.visible, follow: p.follow, goal: p.goal }])),
    load(d = {}) {
      for (const p of people) {
        Object.assign(p, { visible: false, follow: false, goal: null, path: [], done: null }, d[p.role] || {});
        if (p.goal) p.path = route(p, p.goal) || [];
        draw(p);
      }
    },
    update(dt) {
      const pl = player.state;
      for (const p of people) {
        if (!p.visible) continue;
        const toPlayer = Math.hypot(pl.x - p.x, pl.z - p.z);
        if (p.follow) { // keep 2–3 m behind the player; never stop in a doorway
          if ((p.repath -= dt) <= 0) {
            p.repath = C.repath;
            if (toPlayer > C.followFar) p.path = route(p, pl) || [];
          }
          const here = isDoor(Math.floor(p.x), Math.floor(p.z)), ahead = p.path[0] && isDoor(Math.floor(p.path[0].x), Math.floor(p.path[0].z));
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
        const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
        p.yaw += turn * Math.min(1, dt * 8);
        p.walked += Math.min(v, d);
        // footsteps from where they walk (positional, like the other sounds in the hotel)
        if ((p.step += Math.min(v, d)) > C.stride) {
          p.step = 0;
          audio.step(SURFACE[level.styleAt(Math.floor(p.x), Math.floor(p.z))], false, { x: p.x, z: p.z, y: 0.1 });
        }
        draw(p);
      }
    },
  };
  return api;
}
