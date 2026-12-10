import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { skin, place } from './props.js';
import { buildClownAtlas, mulberry32 } from './textures.js';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { WALLS } from './legend.js';

// Mannequin-clowns of the "Cyrk Nocy" troupe (SWIAT.md ch. 4): life-size, porcelain faces, glass eyes,
// ruffs, gloves, faded costumes. Built from simple shapes; front of a model = local -z.
// Decorative audience = InstancedMesh per variant. Key clowns (Bombel, "Bez tabliczki") and the hall
// mannequin are separate objects so their pose and head can change while nobody is looking.

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const merge = (parts) => mergeGeometries(parts);

function limb(a, b, r0, r1, cell, seg = 6) { // tapered cylinder from a to b
  const dir = b.clone().sub(a), len = dir.length();
  const g = skin(new THREE.CylinderGeometry(r1, r0, len, seg, 1), cell);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}
function ball(r, sx, sy, sz, cell, at, seg = 8) {
  const g = skin(new THREE.SphereGeometry(r, seg, Math.max(4, (seg * 0.75) | 0)), cell);
  g.scale(sx, sy, sz);
  g.translate(at.x, at.y, at.z);
  return g;
}

export const TYPES = {
  august: { face: 'august', costume: 'cost_august', hat: 'cone', ruff: 0.22, bigShoes: true, buttons: 'red', fat: 1 },
  pierrot: { face: 'pierrot', costume: 'cost_pierrot', hat: null, ruff: 0.2, bigShoes: false, buttons: 'black', fat: 0.95 },
  maly: { face: 'maly', costume: 'cost_maly', hat: 'bowler', ruff: 0.17, bigShoes: true, buttons: 'red', fat: 0.9 },
  bombel: { face: 'bombel', costume: 'cost_bombel', hat: 'cone', ruff: 0.3, bigShoes: true, buttons: 'black', fat: 1.55, nose: true },
  halny: { face: 'halny', costume: 'cost_frak', hat: 'top', ruff: 0, bigShoes: false, buttons: null, fat: 1, tails: true },
};
const ARM_POSES = ['droop', 'bow', 'raise', 'reach', 'lap'];

// Skeleton heights for a pose
function frame(seated) {
  const hipY = seated ? 0.5 : 0.92, shoulderY = hipY + 0.56;
  return { hipY, shoulderY, headY: shoulderY + 0.27 };
}

// Body (everything except the head) in local space, origin on the floor
function buildBody(C, type, pose) {
  const t = TYPES[type], f = frame(pose.seated), { hipY, shoulderY } = f, fat = t.fat, cost = C[t.costume];
  const parts = [];
  // legs and shoes
  for (const s of [-1, 1]) {
    const hip = V(s * 0.1, hipY, 0.02);
    const knee = pose.seated ? V(s * 0.12, hipY + 0.03, -0.4) : V(s * 0.1, 0.48, -0.02);
    const ankle = pose.seated ? V(s * 0.13, 0.09, -0.46) : V(s * 0.11, 0.09, 0);
    parts.push(limb(hip, knee, 0.075 * fat, 0.06, cost), limb(knee, ankle, 0.055, 0.045, cost));
    const len = t.bigShoes ? 0.34 : 0.24;
    parts.push(ball(0.5, 0.11, 0.08, len, C.shoe, V(ankle.x, 0.045, ankle.z - len * 0.3), 6));
  }
  // pelvis and torso
  parts.push(ball(0.18 * fat, 1, 0.6, 0.85, cost, V(0, hipY + 0.05, 0)));
  if (type === 'bombel') parts.push(ball(0.3, 1, 1.1, 0.92, cost, V(0, hipY + 0.3, 0), 10));
  else parts.push(skin(new THREE.CylinderGeometry(0.21 * fat, 0.17 * fat, shoulderY - hipY, 8), cost).translate(0, (hipY + shoulderY) / 2, 0));
  if (t.tails && !pose.seated) for (const s of [-1, 1]) parts.push(place(skin(new THREE.BoxGeometry(0.12, 0.5, 0.02), C.black), { x: s * 0.07, y: hipY - 0.12, z: 0.17, rx: 0.12 }));
  // pompom buttons down the front
  if (t.buttons) for (let i = 0; i < 3; i++) parts.push(ball(0.028, 1, 1, 1, C[t.buttons === 'red' ? 'red' : 'black'], V(0, shoulderY - 0.12 - i * 0.14, -0.19 * fat + (type === 'bombel' ? -0.1 : 0)), 5));
  // ruff collar: a flared, zig-zag cone
  if (t.ruff) {
    const g = new THREE.CylinderGeometry(t.ruff, 0.07, 0.08, 18, 1, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && i % 2) p.setXYZ(i, p.getX(i) * 0.72, p.getY(i) - 0.03, p.getZ(i) * 0.72);
    g.computeVertexNormals();
    parts.push(skin(g, C.ruff).translate(0, shoulderY + 0.02, 0));
  }
  parts.push(limb(V(0, shoulderY - 0.02, 0), V(0, shoulderY + 0.16, 0), 0.045, 0.04, C.porcelain)); // neck
  // arms
  const arms = ARM[pose.arms] || ARM.droop;
  for (const s of [-1, 1]) {
    const [e, hnd] = arms(s, shoulderY, hipY, pose.seated);
    const sh = V(s * 0.24 * fat, shoulderY - 0.04, 0);
    parts.push(ball(0.08, 1, 1, 1, cost, sh, 6), limb(sh, e, 0.065, 0.055, cost), limb(e, hnd, 0.054, 0.045, cost));
    parts.push(ball(0.055, 1, 0.65, 1.35, C.glove, hnd, 6)); // white glove
    parts.push(limb(hnd.clone().lerp(e, 0.15), hnd.clone().lerp(e, 0.05), 0.06, 0.06, C.ruff, 8)); // cuff
  }
  // name plaque pinned to the chest
  if (pose.plaque) parts.push(place(skin(new THREE.PlaneGeometry(0.17, 0.06), pose.plaque), { ry: Math.PI, x: 0.06, y: shoulderY - 0.2, z: -0.19 * fat - (type === 'bombel' ? 0.13 : 0.012) }));
  return merge(parts);
}

// Arm poses: [elbow, hand] for side s (-1 left, +1 right)
const ARM = {
  droop: (s, sy) => [V(s * 0.26, sy - 0.3, 0.02), V(s * 0.27, sy - 0.58, -0.02)],
  lap: (s, sy, hy) => [V(s * 0.25, sy - 0.3, -0.1), V(s * 0.15, hy + 0.08, -0.34)],
  reach: (s, sy) => [V(s * 0.2, sy - 0.06, -0.28), V(s * 0.14, sy - 0.03, -0.56)],
  raise: (s, sy) => (s > 0 ? [V(0.32, sy + 0.18, -0.08), V(0.34, sy + 0.48, -0.2)] : [V(-0.26, sy - 0.3, 0.02), V(-0.27, sy - 0.58, -0.02)]),
  bow: (s, sy) => (s > 0 ? [V(0.22, sy - 0.26, -0.16), V(-0.02, sy - 0.13, -0.22)] : [V(-0.42, sy - 0.1, -0.05), V(-0.62, sy - 0.22, -0.16)]),
};

// Head in head-local space (centre of the skull at the origin) + eye positions
function buildHead(C, type) {
  const t = TYPES[type];
  const parts = [ball(0.12, 0.92, 1.12, 0.98, C['face_' + t.face], V(0, 0, 0), 12)];
  if (t.nose) parts.push(ball(0.036, 1, 1, 1, C.red, V(0, -0.01, -0.125), 8));
  if (t.hat === 'cone') {
    parts.push(place(skin(new THREE.ConeGeometry(0.08, 0.3, 7), C.cone), { y: 0.25, rz: 0.28, x: -0.05 }));
    parts.push(ball(0.032, 1, 1, 1, C.red, V(-0.12, 0.39, 0), 6));
  } else if (t.hat === 'bowler') {
    parts.push(place(skin(new THREE.SphereGeometry(0.11, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), C.felt), { y: 0.08 }));
    parts.push(skin(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 12), C.felt).translate(0, 0.085, 0));
  } else if (t.hat === 'top') {
    parts.push(skin(new THREE.CylinderGeometry(0.088, 0.092, 0.24, 10), C.felt).translate(0, 0.22, 0));
    parts.push(skin(new THREE.CylinderGeometry(0.15, 0.15, 0.012, 12), C.felt).translate(0, 0.1, 0));
  }
  return { geo: merge(parts), eyes: [V(-0.042, 0.02, -0.1), V(0.042, 0.02, -0.1)] };
}

export function createClowns({ scene, level, camera, player, camcorder }) {
  const names = PL.clowns.names;
  const atlas = buildClownAtlas(Object.values(names));
  const C = atlas.cells;
  for (const [k, n] of Object.entries(names)) C['plaque_' + k] = C['plaque_' + n];
  const mat = new THREE.MeshLambertMaterial({ map: atlas.maps[0], side: THREE.DoubleSide }); // open ruff cones need both sides
  const eyeMat = new THREE.MeshPhongMaterial({ color: 0x0b0b0c, specular: 0xffffff, shininess: 140 }); // glass: catches the flashlight
  const eyeGeo = new THREE.SphereGeometry(0.016, 8, 6);
  const group = new THREE.Group();
  scene.add(group);
  const r = mulberry32(23);

  // ---------- decorative audience (instanced) ----------
  const VARIANTS = [
    ['august', 'lap', 'august', 0.18], ['august', 'droop', 'rudy', -0.3], ['pierrot', 'lap', 'pierrot', 0.35],
    ['pierrot', 'bow', 'luna', -0.12], ['maly', 'lap', 'maly', 0.25], ['maly', 'droop', 'groszek', -0.4],
  ].map(([type, arms, plaque, tilt]) => {
    const pose = { seated: true, arms, plaque: C['plaque_' + plaque] };
    const head = buildHead(C, type), hy = frame(true).headY;
    const hm = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.12, 0, tilt)).setPosition(0, hy, 0);
    return { geo: merge([buildBody(C, type, pose), head.geo.clone().applyMatrix4(hm)]), eyes: head.eyes.map((e) => e.clone().applyMatrix4(hm)), list: [] };
  });
  const seats = level.find('m'), empty = level.find('n');
  // the 24th: an empty seat near the middle of the audience gets a mannequin later (FABULA scare #10)
  const mid = seats.reduce((a, s) => ({ x: a.x + s.x / seats.length, z: a.z + s.z / seats.length }), { x: 0, z: 0 });
  const extraSeat = empty.sort((a, b) => Math.hypot(a.x - mid.x, a.z - mid.z) - Math.hypot(b.x - mid.x, b.z - mid.z))[0];
  [...seats, ...(extraSeat ? [extraSeat] : [])].forEach((s, i) => VARIANTS[(i * 5 + 3) % VARIANTS.length].list.push({ ...s, yaw: (r() - 0.5) * 0.25, extra: s === extraSeat }));
  const eyeMats = [];
  let extra = null;
  for (const v of VARIANTS) {
    if (!v.list.length) continue;
    const im = new THREE.InstancedMesh(v.geo, mat, v.list.length);
    v.list.forEach((s, i) => {
      const m = new THREE.Matrix4().compose(V(s.x + 0.5, 0, s.z + 0.55), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.yaw, 0)), V(1, 1, 1));
      const hide = (mm) => mm.clone().scale(V(0, 0, 0)); // hidden but still at the seat (keeps culling bounds tight)
      im.setMatrixAt(i, s.extra ? hide(m) : m);
      if (s.extra) extra = { im, i, m, eyes: [], x: s.x + 0.5, z: s.z + 0.55 };
      for (const e of v.eyes) {
        const em = m.clone().multiply(new THREE.Matrix4().makeTranslation(e));
        if (s.extra) extra.eyes.push({ index: eyeMats.length, m: em });
        eyeMats.push(s.extra ? hide(em) : em);
      }
    });
    im.computeBoundingSphere();
    group.add(im);
  }
  const eyesIM = new THREE.InstancedMesh(eyeGeo, eyeMat, Math.max(1, eyeMats.length));
  eyeMats.forEach((m, i) => eyesIM.setMatrixAt(i, m));
  eyesIM.computeBoundingSphere();
  group.add(eyesIM);
  let audience = seats.length;

  // ---------- individual clowns ----------
  const bodies = new Map(); // pose geometry cache: no rebuild/upload hitch on every pose change
  const bodyFor = (type, seated, arms, plaque) => {
    const k = [type, seated, arms, plaque].join();
    if (!bodies.has(k)) bodies.set(k, buildBody(C, type, { seated, arms, plaque: plaque && C['plaque_' + plaque] }));
    return bodies.get(k);
  };
  function makeClown(name, type, tile, opts) {
    const obj = new THREE.Group(), head = new THREE.Group();
    const hd = buildHead(C, type);
    head.add(new THREE.Mesh(hd.geo, mat));
    const eyes = merge(hd.eyes.map((e) => eyeGeo.clone().translate(e.x, e.y, e.z)));
    head.add(new THREE.Mesh(eyes, eyeMat));
    const body = new THREE.Mesh(new THREE.BufferGeometry(), mat);
    obj.add(body, head);
    group.add(obj);
    const c = {
      name, type, obj, head, body, spawn: { ...tile }, x: tile.x + 0.5, z: tile.z + 0.5, yaw: opts.yaw ?? 0,
      state: opts.state, seated: !!opts.seated, plaque: opts.plaque, arms: opts.arms || 'droop',
      seen: false, unseen: 0, poseTimer: 2, jumpTimer: 2, grace: 0,
    };
    c.setPose = (arms, seated = c.seated) => {
      c.arms = arms;
      c.seated = seated;
      body.geometry = bodyFor(type, seated, arms, c.plaque);
      head.position.y = frame(seated).headY;
    };
    c.place = () => { obj.position.set(c.x, 0, c.z + (c.seated ? 0.05 : 0)); obj.rotation.y = c.yaw; };
    c.reset = () => {
      Object.assign(c, { x: c.spawn.x + 0.5, z: c.spawn.z + 0.5, yaw: opts.yaw ?? 0, unseen: 0, poseTimer: 2, jumpTimer: 2, grace: T.clowns.restartGrace });
      c.setPose(opts.arms || 'droop', !!opts.seated);
      head.rotation.set(0, 0, 0);
      c.place();
    };
    c.setPose(c.arms, c.seated);
    c.place();
    return c;
  }
  const keys = [];
  const at = (c) => level.find(c)[0];
  if (at('C')) keys.push(makeClown('bombel', 'bombel', at('C'), { state: 'dormant', yaw: Math.PI, plaque: 'bombel', arms: 'droop' }));
  if (at('Y')) keys.push(makeClown('halny', 'halny', at('Y'), { state: 'dormant', seated: true, arms: 'lap' }));
  const hallM = at('M') && makeClown('hall', 'august', at('M'), { state: 'decor', yaw: 0, arms: 'bow', plaque: 'august' });

  // ---------- seeing ----------
  const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), eye = new THREE.Vector3(), pt = new THREE.Vector3(), sphere = new THREE.Sphere(pt, 1);
  const blocks = (x, z) => { const c = level.at(x, z); return WALLS.includes(c) || ((c === 'G' || c === 'W') && !level.opened.has(x + ',' + z)); };
  function lineOfSight(a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.15);
    for (let i = 1; i < n; i++) if (blocks(Math.floor(a.x + (dx * i) / n), Math.floor(a.z + (dz * i) / n))) return false;
    return true;
  }
  // Call once per frame, after the camera has its final position, field of view and shake
  function beginFrame() {
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    camera.getWorldPosition(eye);
  }
  // Could the player see any part of a clown standing/sitting at (x,z)? Spheres around head, chest and feet
  // (arms and hats stick out), and a clear line to the centre or to either side of it.
  function visible(x, z, seated) {
    const f = frame(seated);
    sphere.radius = T.clowns.bodyRadius;
    const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz) || 1, sx = (-dz / d) * 0.4, sz = (dx / d) * 0.4;
    for (const y of [f.headY, (f.hipY + f.shoulderY) / 2, 0.15]) {
      pt.set(x, y, z);
      if (!frustum.intersectsSphere(sphere)) continue;
      if (lineOfSight(eye, pt) || lineOfSight(eye, { x: x + sx, z: z + sz }) || lineOfSight(eye, { x: x - sx, z: z - sz })) return true;
    }
    return false;
  }
  // Does seeing it freeze it? Act I: your eyes. Act II: only the recording camcorder (GDD 6.1).
  function seenAt(x, z, seated) {
    const cs = camcorder.state, recording = cs.raised && cs.rec && !cs.dead;
    if (game.act2 && !recording) return false;
    return visible(x, z, seated);
  }

  // ---------- moving: one tile jump at a time along a BFS path, never while seen ----------
  function nextStep(c, tx, tz) {
    const W = level.w, sx = Math.floor(c.x), sz = Math.floor(c.z), goal = tz * W + tx;
    const prev = new Map([[sz * W + sx, -1]]), q = [sz * W + sx];
    while (q.length) {
      const k = q.shift();
      if (k === goal) break;
      const x = k % W, z = (k / W) | 0;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nk = (z + dz) * W + x + dx;
        if (prev.has(nk) || level.isSolid(x + dx, z + dz)) continue;
        prev.set(nk, k);
        q.push(nk);
      }
    }
    if (!prev.has(goal)) return null;
    const path = [];
    for (let k = goal; k !== -1; k = prev.get(k)) path.unshift(k);
    return path; // path[0] = where the clown is
  }

  const game = {
    act2: T.clowns.act2,
    keys, hallM,
    get audience() { return audience + keys.filter((k) => k.name === 'halny' && k.seated && k.state !== 'hunter').length; },
    // The 24th mannequin takes an empty seat (only call when the player can't see the audience)
    addExtra() {
      if (!extra || audience > seats.length) return false;
      extra.im.setMatrixAt(extra.i, extra.m);
      extra.im.instanceMatrix.needsUpdate = true;
      for (const e of extra.eyes) eyesIM.setMatrixAt(e.index, e.m);
      eyesIM.instanceMatrix.needsUpdate = true;
      audience++;
      return true;
    },
    removeExtra() {
      if (!extra || audience <= seats.length) return;
      extra.im.setMatrixAt(extra.i, extra.m.clone().scale(V(0, 0, 0)));
      extra.im.instanceMatrix.needsUpdate = true;
      for (const e of extra.eyes) eyesIM.setMatrixAt(e.index, e.m.clone().scale(V(0, 0, 0)));
      eyesIM.instanceMatrix.needsUpdate = true;
      audience--;
    },
    get(name) { return keys.find((k) => k.name === name); },
    setState(name, state) { const c = game.get(name); if (c) c.state = state; },
    reset() { keys.forEach((c) => c.reset()); },
    graceAll() { keys.forEach((c) => { c.grace = T.clowns.restartGrace; c.unseen = 0; }); },
    // for saving
    snapshot() {
      const one = (c) => ({ x: c.x, z: c.z, yaw: c.yaw, state: c.state, arms: c.arms, seated: c.seated, head: c.head.rotation.toArray().slice(0, 3) });
      return { keys: Object.fromEntries(keys.map((c) => [c.name, one(c)])), hall: hallM && one(hallM), extra: audience > seats.length, act2: game.act2 };
    },
    restore(d) {
      const put = (c, v) => { if (!c || !v) return; Object.assign(c, { x: v.x, z: v.z, yaw: v.yaw, state: v.state, unseen: 0 }); c.setPose(v.arms, v.seated); c.head.rotation.set(...v.head); c.place(); };
      keys.forEach((c) => put(c, d.keys[c.name]));
      put(hallM, d.hall);
      if (d.extra) game.addExtra(); else game.removeExtra();
      game.act2 = d.act2;
    },
    seenAt,
    visible,
    beginFrame,
    lineOfSight,
    get extraSeat() { return extra && { x: extra.x, z: extra.z }; },
    // tiles taken by clowns (the player bumps into them)
    occupies: (tx, tz) => keys.some((c) => Math.floor(c.x) === tx && Math.floor(c.z) === tz) || (hallM && Math.floor(hallM.x) === tx && Math.floor(hallM.z) === tz),

    // Returns how close the nearest awake clown is (0 far … 1 next to you) and calls onAttack
    update(dt, onAttack) {
      const p = player.state;
      let near = 0;
      if (game.act2) for (const c of keys) if (c.state !== 'hunter') c.state = 'hunter';
      for (const c of keys) {
        const dist = Math.hypot(c.x - p.x, c.z - p.z);
        if (c.state === 'dormant' && dist < T.clowns.wakeDistance) c.state = 'alert';
        if (c.state !== 'dormant') near = Math.max(near, 1 - (dist - 1.2) / (T.clowns.senseDistance - 1.2));
        c.seen = seenAt(c.x, c.z, c.seated);
        if (c.seen) { c.unseen = 0; continue; } // frozen: nothing ever moves while watched
        c.unseen += dt;
        c.grace = Math.max(0, c.grace - dt);
        if (c.state === 'dormant') continue;

        // pose and head turn towards you, only while nobody is looking
        if ((c.poseTimer -= dt) <= 0 && c.unseen > T.clowns.poseDelay) {
          c.poseTimer = THREE.MathUtils.randFloat(...T.clowns.poseEvery);
          const poses = c.seated ? ['lap', 'droop', 'reach', 'bow'] : ['droop', 'bow', 'raise', 'reach'];
          c.setPose(poses[(Math.random() * poses.length) | 0]);
          const look = Math.atan2(-(p.x - c.x), -(p.z - c.z)) - c.yaw;
          const rel = Math.atan2(Math.sin(look), Math.cos(look));
          c.head.rotation.set(-0.15, THREE.MathUtils.clamp(rel, -1.4, 1.4), (Math.random() - 0.5) * 0.6);
        }
        if (c.state !== 'hunter' || c.grace > 0) continue;
        if (dist < T.clowns.attackDistance && c.unseen > T.clowns.attackDelay) { onAttack(c); return near; }
        if ((c.jumpTimer -= dt) > 0 || c.unseen < T.clowns.unseenBeforeMove) continue;
        c.jumpTimer = THREE.MathUtils.randFloat(...T.clowns.jumpEvery);
        const path = nextStep(c, Math.floor(p.x), Math.floor(p.z));
        if (!path || path.length < 3) continue; // already next to you
        const k = path[Math.min(T.clowns.jumpTiles, path.length - 2)], nx = (k % level.w) + 0.5, nz = ((k / level.w) | 0) + 0.5;
        if (seenAt(nx, nz, false)) continue; // never pop into view
        if (keys.some((o) => o !== c && Math.floor(o.x) === Math.floor(nx) && Math.floor(o.z) === Math.floor(nz))) continue;
        Object.assign(c, { x: nx, z: nz, yaw: Math.atan2(-(p.x - nx), -(p.z - nz)), unseen: 0 }); // landing resets the clock: you get a moment to turn
        if (c.seated) c.setPose('reach', false);
        c.head.rotation.set(-0.1, 0, (Math.random() - 0.5) * 0.5);
        c.place();
      }
      return Math.max(0, Math.min(1, near));
    },
  };
  return game;
}
