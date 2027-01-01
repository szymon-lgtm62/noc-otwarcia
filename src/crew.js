import * as THREE from 'three';
import { T } from './tuning.js';
import { SPOTS } from './content/scenes.js';
import { SURFACE, GROUND } from './legend.js';
import { makeFigure, figureMap, beamGeometry, beamMaterial } from './figure.js';
import { ROLES as roles, cast } from './cast.js';
import { lamps, withBaked } from './light.js';

// The crew in the hotel (roles baza / piwnica / pietro; who has them tonight: cast.js): ordinary people seen from afar in the dark,
// (SCENARIUSZ-ROBOCZY.md ch. 6: mostly heard on the radio, rarely seen up close), the same bodies as on the street (figure.js). Hidden until a
// scene places one. One draw call for each of the three, one for their flashlight beams.
// Movement: tile by tile along level.route() (all floors, stairs, no closed doors), to a spot or after the player.
// Close to you they are people: they turn to whoever speaks, move their lips, shine their torches at what the talk is about (aimAt, face: set by
// hall.js) and step out of your way. Their torches really light the walls (lamps in light.js).
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);

export function* createCrew({ scene, level, player, audio, flags, talk = () => null }) {
  const C = T.crew;
  let who; // role → person
  // what the body does besides walking: head (hy, hp), torch (ay, ap: away from the body, up), what they look at, special poses (hall.js)
  const calm = (i) => ({ hy: 0, hp: 0, ay: 0, ap: C.torch.rest, talk: 0, glance: rnd(1, 4), around: null, face: null, aimAt: null, both: false, push: 0, reach: null, pace: 0, busy: false, lie: false, load: null, hands: null, low: 0, bow: 0, shake: 0, sweep: 0, i });
  const material = withBaked(new THREE.MeshLambertMaterial({ map: yield* figureMap(), vertexColors: true }));
  { // a torch held a metre from somebody's face would burn it out to a white patch: on people strong light is held back
    const lit = material.onBeforeCompile; material.onBeforeCompile = (s) => { lit(s); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `	outgoingLight /= 1.0 + ${C.glare.toFixed(2)} * dot(outgoingLight, vec3(0.3, 0.59, 0.11));\n#include <opaque_fragment>`); };
  }
  const beams = new THREE.InstancedMesh(beamGeometry(C.beam), beamMaterial(), roles.length);
  beams.frustumCulled = false; scene.add(beams); // they move: no stale bounding sphere
  const people = roles.map((role, i) => ({ role, i, x: 0, y: 0, z: 0, f: GROUND, yaw: 0, visible: false, follow: false, goal: null, path: [], give: null, rest: 0, done: null, walked: 0, gait: 0, step: 0, repath: 0, waving: 0, fig: null, ...calm(i) }));
  const dress = (f) => { who = cast(f); for (const p of people) if (p.fig?.id !== who[p.role]) { p.fig?.dispose(); p.fig = makeFigure(who[p.role], material); scene.add(p.fig.mesh); } }; // role → the person who has it tonight
  who = cast({});
  for (const p of people) { p.fig = makeFigure(who[p.role], material); scene.add(p.fig.mesh); yield; } // one at a time
  const by = {}, index = () => { for (const p of people) by[p.role] = p; };
  index();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), out = new Set(); // out = who is drawn
  const eul = new THREE.Euler(0, 0, 0, 'YXZ');
  let scare = 0; // how afraid they are now: comes over them slowly
  const dread = () => C.fear.reduce((k, [flag, v]) => (flags()[flag] ? v : k), 0);
  let time = 0, told = 0, saying = null; // told = seconds of the line being said

  const hurt = (p) => flags().entry === 'A' && flags().hurt === p.fig.id; // the ankle, torn open on the wire (fence.js)
  const inWay = (p) => level.mouth(p.f, Math.floor(p.x), Math.floor(p.z)); // in a doorway or right in front of one
  const put = (p, t) => Object.assign(p, { x: t.x, y: t.y, z: t.z, f: t.f });

  function draw(p) {
    const { mesh } = p.fig;
    mesh.visible = p.visible;
    pos.set(0, 0, 0);
    const torch = p.visible && !p.lie && !dark && !p.plain && !p.reach && !p.push && !(p.waving > 0 && p.both);
    if (p.visible) {
      mesh.position.set(p.x, p.y + (p.lie ? 0.13 : 0), p.z); mesh.rotation.set(p.lie ? Math.PI / 2 : -(p.tilt || 0), p.yaw, 0, 'YXZ'); // lie: on their back, feet to where they look (fall.js); tilt: falling forward, on a recording
      p.fig.pose({ walked: p.walked, gait: p.gait, yaw: p.hy, pitch: p.hp, talk: p.talk, torch, aim: p.ap, wave: Math.max(0, p.waving), both: p.both, push: p.push, reach: p.reach, load: p.load, hands: p.hands, low: p.low, bow: p.bow, limp: hurt(p) && !flags().cellar ? 1 : 0, torn: hurt(p), fear: scare, t: time + p.i });
      mesh.updateMatrixWorld();
      p.fig.handAt(pos);
    }
    const tilt = p.ap + p.shake * (Math.sin(time * 43 + p.i) + Math.sin(time * 27)), aside = p.yaw + p.ay + p.shake * (Math.sin(time * 37 + p.i * 2) + Math.sin(time * 23)); // a hand that trembles
    beams.setMatrixAt(p.i, m4.compose(pos, q.setFromEuler(eul.set(tilt + 0.36, aside, 0)), scl.setScalar(torch ? 1 : 0))); // 0.36: the cone itself points down (beamGeometry)
    // …and its light on what is around. ponytail: no shadows, so only on your own floor (from upstairs also down into the hall), or it would shine through ceilings
    const f = player.state.f, flat = Math.cos(tilt);
    lamps.lampAt.value[p.i].copy(pos);
    lamps.lampTo.value[p.i].set(-Math.sin(aside) * flat, Math.sin(tilt), -Math.cos(aside) * flat);
    lamps.lampPower.value[p.i] = torch && (p.f === f || (p.f === GROUND && f > GROUND && f < 4)) ? C.torch.power : 0;
    beams.instanceMatrix.needsUpdate = true;
    out[p.visible ? 'add' : 'delete'](p.i);
    beams.visible = out.size > 0; // nobody out: no draw calls at all
  }
  people.forEach((p) => draw(p));

  // Somebody standing (or walking) near you: where the body turns, the head looks and the torch shines
  function live(p, dt, pl) {
    const still = !p.path.length && !p.give, speaker = saying && people.find((c) => c.visible && c.fig.id === saying.who), near = p.f === pl.f && Math.hypot(pl.x - p.x, pl.z - p.z) < C.torch.notice;
    const eye = { x: pl.x, y: pl.y + T.eyeHeight, z: pl.z }, headOf = (c) => ({ x: c.x, y: c.y + c.fig.height * 0.9, z: c.z });
    if ((p.glance -= dt) <= 0) { p.glance = rnd(...C.torch.glance); const o = people[(p.i + 1 + ((Math.random() * 2) | 0)) % people.length]; p.around = p.around || !near ? null : Math.random() < 0.6 || !o.visible ? 'you' : o; }
    let look = p.around;
    if (saying && near) look = p === speaker ? (p.aimAt && told < 1.8 ? null : 'you') : speaker || (saying.who === 'nowak' ? 'you' : look); // the one who speaks: first at what it is about, then at you
    const to = look === 'you' ? eye : look ? headOf(look) : p.aimAt;
    if (still && !p.busy) {
      const f = p.face === 'you' || (p === speaker && near && told > 0.7) ? eye : p.face || (near && p === speaker ? eye : near && speaker ? speaker : null);
      if (f) p.yaw += clamp(wrap(Math.atan2(p.x - f.x, p.z - f.z) - p.yaw), -1, 1) * Math.min(1, dt * 2.4);
    }
    const angles = (t, y) => { const dx = t.x - p.x, dz = t.z - p.z; return [wrap(Math.atan2(-dx, -dz) - p.yaw), Math.atan2(t.y - p.y - y, Math.hypot(dx, dz))]; };
    let [hy, hp] = to ? angles(to, p.fig.height * 0.9) : [Math.sin(time * 1.1) * p.sweep, -0.06]; // sweep: looking about while they walk (k3.js)
    if (Math.abs(hy) > 1.9) { hy = Math.sign(hy) * 0.8; hp = 0; }
    const k = Math.min(1, dt * 4.5);
    p.hy += (hy - p.hy) * k; p.hp += (hp - p.hp) * k;
    let [ay, ap] = p.aimAt && (still || Math.abs(angles(p.aimAt, 1.05)[0]) < 1.7) ? angles({ ...p.aimAt, x: p.aimAt.x + Math.sin(time * 0.5 + p.i * 2) * 0.35 + (p.i - 1) * 0.5, y: p.aimAt.y + Math.sin(time * 0.8 + p.i) * 0.2 }, 1.05) : [Math.sin(time * (0.6 + p.sweep) + p.i * 2) * (0.12 + p.sweep), C.torch.rest + p.sweep * 0.25];
    p.ay += (clamp(ay, still ? -0.8 : -1.25, still ? 0.8 : 1.25) - p.ay) * k; /* on the way they shine sideways, too */ p.ap += (clamp(ap, -1, 0.95) - p.ap) * k;
    const loud = p === speaker ? Math.max(0, Math.sin(time * 13 + p.i) * 0.55 + Math.sin(time * 7.3) * 0.45 + 0.15) * (Math.sin(time * 2.1 + p.i) > -0.75 ? 1 : 0) : 0;
    p.talk += (loud - p.talk) * Math.min(1, dt * 22);
    if (p === speaker) audio.mouth(p.fig.mouthAt(pos)); // the voice comes from there
    // on their way they go round you
    const dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz), room = C.torch.room;
    if (p.f === pl.f && d < room && !p.busy && !p.give && p.path.length) {
      const m = Math.min(room - d, dt * 2.6), side = Math.sign(dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) || 1, x = p.x + Math.cos(p.yaw) * side * m, z = p.z - Math.sin(p.yaw) * side * m, g = level.reach(p, Math.floor(x), Math.floor(z));
      if (g) Object.assign(p, { x, z, y: g.y, f: g.f });
      if (Math.hypot(p.path[0].x - pl.x, p.path[0].z - pl.z) < room) p.path.shift(); // you stand where they were going
    }
  }
  // You walk towards somebody, or stand right in front of them: they step aside, in a passage they go back to where there is room, before you touch them
  function giveWay(p, pl) {
    if (p.goal && !p.path.length) return; // just there: first they have arrived (a scene may be waiting for it)
    if (p.give || p.busy || p.lie || p.f !== pl.f || Math.abs(p.y - pl.y) > 1) return;
    const G = C.give, dx = p.x - pl.x, dz = p.z - pl.z, d = Math.hypot(dx, dz), speed = Math.hypot(pl.vx, pl.vz), going = speed > 0.4, still = !p.path.length;
    const ux = going ? pl.vx / speed : -Math.sin(pl.yaw), uz = going ? pl.vz / speed : -Math.cos(pl.yaw), along = dx * ux + dz * uz, across = Math.abs(dx * uz - dz * ux);
    const coming = going && along > 0 && d < G.room + speed * G.ahead && across < G.wide && level.straight(pl, p, 0);
    if (!(still ? coming || d < G.room : coming && (p.follow || inWay(p)))) return; // whoever is on an errand goes round you, except in a doorway
    p.give = level.aside(p, pl, ux, uz, people.filter((o) => o !== p && o.visible));
    if (p.give?.length === 1 && Math.hypot(p.give[0].x - p.x, p.give[0].z - p.z) < 0.05) p.give = null; // nowhere better than here
    if (p.give && !p.goal) p.path = []; // the old way began somewhere else
  }
  const near = (t, pl) => t.f === pl.f && Math.hypot(t.x - pl.x, t.z - pl.z) < 0.8;
  // A room with one way out: beside its door, never in it. The place nearest to them that you are not at
  function beside(p, pl) {
    const n = level.nook(pl); if (!n) return null;
    const free = n.spots.filter((s) => Math.hypot(s.x - pl.x, s.z - pl.z) > C.give.room + 0.4 && !people.some((o) => o !== p && o.visible && Math.hypot((o.spot || o).x - s.x, (o.spot || o).z - s.z) < 0.9));
    const same = free.find((s) => s.x === p.spot?.x && s.z === p.spot?.z); // inside first (map.js); only where they get to without going through you: otherwise they wait outside
    return [...(same ? [same] : []), ...free].find((s) => { const way = level.route(p, s); return way && !way.some((t) => near(t, pl)); }) || null;
  }

  // two behind you: the second one keeps further back, and nobody stands in somebody else
  const rank = (p) => people.reduce((n, o) => n + (o !== p && o.visible && o.follow && o.i < p.i ? 1 : 0), 0);
  function keepApart(p, dt) {
    for (const o of people) {
      const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz);
      if (o === p || !o.visible || o.f !== p.f || d > C.apart || o.busy || (o.follow && o.i > p.i)) continue;
      const m = Math.min(C.apart - d, dt * 1.2), a = d > 0.05 ? Math.atan2(dx, dz) : p.yaw + Math.PI / 2, x = p.x + Math.sin(a) * m, z = p.z + Math.cos(a) * m, g = level.reach(p, Math.floor(x), Math.floor(z));
      if (g) Object.assign(p, { x, z, y: g.y, f: g.f });
    }
  }

  const gone = (role) => !!flags()['gone_' + role]; // vanished: they stand nowhere any more (cast.js: present)
  let dark = false, frozen = false; // all torches out (kids.js); nobody moves a hand (print.js)
  const api = {
    people, // hall.js moves them about
    get scare() { return scare; }, set scare(v) { scare = v; }, // a shock: it ebbs away by itself
    get frozen() { return frozen; }, set frozen(on) { frozen = on; },
    set dark(on) { dark = on; }, get dark() { return dark; },
    // they have just been given their roles (flag cellar): everybody stays where they are, only what they are called changes
    recast() { who = cast(flags()); for (const p of people) p.role = roles.find((r) => who[r] === p.fig.id) || p.role; index(); },
    // is this person right here, so that they simply say it, without the walkie-talkie?
    // call = or at least within earshot, where they raise their voice; far = somewhere in the hotel, but out of earshot
    beside(id, call) { const p = people.find((c) => c.visible && c.fig.id === id), pl = player.state, d = p && p.f === pl.f ? Math.hypot(pl.x - p.x, pl.z - p.z) : 99; return call ? d < C.torch.call : d < C.torch.hear && level.lineOfSight({ x: pl.x, y: pl.y + 1.6, z: pl.z }, { x: p.x, y: p.y + 1.5, z: p.z }); },
    far(id) { return people.some((c) => c.visible && c.fig.id === id) && !api.beside(id, true); },
    get list() { return people.map(({ role, x, y, z, f, visible, follow, path, give }) => ({ role, who: who[role], x, y, z, f, visible, follow, moving: path.length > 0 || !!give })); },
    // walk to a spot (or a place { x, z, f }); from = appear there first (out of the player's sight); done() on arrival
    walk(role, to, from, done = null, pace = 0) { // pace = m/s (0 = T.crew.walk)
      if (gone(role)) return done?.(); // vanished: a scene does not wait for them
      const p = by[role], goal = typeof to === 'string' ? SPOTS[to] : to, start = typeof from === 'string' ? SPOTS[from] : from;
      if (start) put(p, level.near(start));
      p.follow = false; p.give = p.spot = null; p.goal = { x: goal.x, z: goal.z, f: goal.f ?? GROUND }; p.done = done; p.pace = pace; p.face = p.aimAt = null;
      p.path = (start || p.visible) && level.route(p, p.goal) || [];
      if (!p.path.length) put(p, level.near(p.goal)); // no way there, or nobody was out yet: be there
      p.visible = true;
      draw(p);
    },
    follow(role) { if (gone(role)) return; const p = by[role]; if (!p.visible) put(p, level.near(SPOTS.base_two)); p.visible = true; p.follow = true; p.give = p.spot = p.goal = null; p.done = p.face = p.aimAt = null; p.repath = 0; },
    stay(role) { const p = by[role]; p.follow = false; p.spot = null; p.path = []; p.goal = null; },
    // stand facing a spot and wave
    wave(role, at, seconds = 20, both = false) { if (gone(role)) return; const p = by[role], s = SPOTS[at]; p.face = s; p.yaw = Math.atan2(p.x - s.x, p.z - s.z); p.waving = seconds; p.both = both; draw(p); },
    // for a moment, on a recording of the monitor: role → { x, z, f, yaw } (up = the height of the feet, when not on the floor; true = as they really are), nobody else; without an argument as they really are
    pose(on) { for (const p of people) { const q = on?.[p.role]; draw(on && q !== true ? { ...p, ...q, visible: !!q, waving: q === p ? p.waving : 0, gait: 0, y: q ? q.up ?? level.heightAt(q.f, Math.floor(q.x), Math.floor(q.z), q.z) ?? p.y : 0 } : p); } },
    drawn: () => [...people.flatMap((p) => [p.fig.id, p.fig.mesh.visible, ...(p.visible ? [...p.fig.mesh.matrixWorld.elements, ...Object.values(p.fig.bones).flatMap((b) => b.quaternion.toArray())] : [])]), ...beams.instanceMatrix.array, beams.visible, material.emissive.r], // tests: what is really drawn
    wear: (id, file) => Promise.all(people.filter((p) => p.fig.id === id).map((p) => p.fig.wear(file))), // a real model (figure.js)
    lit(k) { material.emissive.setScalar(k); }, // people stand out in the infrared light of a camera
    hide(role) { const p = by[role]; p.visible = false; p.follow = false; p.path = []; draw(p); },
    // Saving: where everyone is and what they do (a walk that waited on arrival starts again with its scene)
    // by the roles of the flags: between the choice who goes to the cellar and "divide" these are already the new ones
    save: () => Object.fromEntries(people.map((p) => [roles.find((r) => cast(flags())[r] === p.fig.id) || p.role, { x: p.x, y: p.y, z: p.z, f: p.f, yaw: p.yaw, visible: p.visible, follow: p.follow, goal: p.goal }])),
    load(d = {}) {
      dress(flags()); scare = dread(); // loaded before the crew (game.js)
      for (const p of people) {
        Object.assign(p, { visible: false, follow: false, waving: 0, goal: null, path: [], give: null, spot: null, rest: 0, done: null }, calm(p.i), d[p.role] || {});
        if (p.goal) p.path = level.route(p, p.goal) || [];
        draw(p);
      }
    },
    update(dt) {
      const pl = player.state;
      time += dt;
      scare += clamp(dread() - scare, -dt * 0.2, dt * 0.2);
      const said = talk();
      told = said && saying?.text === said.text ? told + dt : 0; saying = said;
      for (const p of people) {
        if (p.visible && gone(p.role)) api.hide(p.role);
        if (!p.visible) continue;
        if (p.waving > 0) p.waving -= dt;
        if (p.busy || frozen) p.give = null;
        else giveWay(p, pl);
        p.gait += ((p.path.length || p.give ? (p.fast || p.give ? C.run : p.pace || C.walk) / 1.25 : 0) - p.gait) * Math.min(1, dt * 7);
        const apart = p.f !== pl.f, toPlayer = Math.max(Math.hypot(pl.x - p.x, pl.z - p.z), apart ? p.path.length || Infinity : 0); // on another floor: the way there, not the straight line
        const back = p.follow ? rank(p) * C.behind : 0;
        if (p.follow && !p.give) { // keep 2–3 m behind the player; never stop in a doorway or in front of one
          if ((p.repath -= dt) <= 0) {
            p.repath = C.repath;
            const s = (p.spot = apart ? null : beside(p, pl));
            if (s) { if (Math.hypot(s.x - p.x, s.z - p.z) > 0.6) p.path = level.route(p, s) || []; }
            else if (apart || toPlayer > C.followFar + back + (p.path.length || inWay(p) ? 0 : 1.5)) p.path = level.route(p, pl) || [];
            else if (!p.path.length && !p.busy && inWay(p)) p.give = level.aside(p, pl, Math.sin(p.yaw), Math.cos(p.yaw), people.filter((o) => o !== p && o.visible), true);
          }
          if (!p.spot && !inWay(p) && (toPlayer < C.followNear + back || (toPlayer < C.followFar + back && p.path[0] && inWay(p.path[0])))) p.path = []; // stop
          else if (!apart && toPlayer < C.give.room + 0.2 && p.path.slice(0, 2).some((t) => near(t, pl))) p.path = []; // you are in the doorway: not through you
          if (!p.spot && !apart && p.path[0] && toPlayer < C.followFar + back && people.some((o) => o !== p && o.visible && !o.path.length && o.f === p.f && Math.hypot(o.x - p.path[0].x, o.z - p.path[0].z) < 0.6)) p.path = []; // somebody stands there already: no pushing
        }
        if (!frozen) live(p, dt, pl);
        if (p.follow && !p.busy && !p.give && !p.spot) keepApart(p, dt);
        if (p.rest > 0 && !p.give) { // they have let you pass
          if ((p.rest -= dt) <= 0 && p.goal) p.path = level.route(p, p.goal) || [];
          if (p.goal && p.rest > 0) { draw(p); continue; }
        }
        const way = p.give || p.path, next = way[0];
        if (!next) {
          if (p.goal) { p.goal = null; p.pace = 0; const d = p.done; p.done = null; d?.(); } // arrived
          draw(p);
          continue;
        }
        const dx = next.x - p.x, dz = next.z - p.z, d = Math.hypot(dx, dz);
        const v = ((p.fast = p.follow && toPlayer > C.catchUp) ? C.run : p.give ? Math.max(C.run, Math.hypot(pl.vx, pl.vz) * 1.15) : p.pace || C.walk) * dt, sidestep = p.give?.length === 1;
        if (d <= v) { p.x = next.x; p.z = next.z; way.shift(); if (p.give && !way.length) { p.give = null; p.rest = p.repath = C.give.rest; } } else { p.x += (dx / d) * v; p.z += (dz / d) * v; }
        const ground = level.reach(p, Math.floor(p.x), Math.floor(p.z)); // the same floor rule as the player's
        if (ground) { p.f = ground.f; p.y = ground.y; }
        const want = Math.atan2(-dx, -dz), turn = Math.atan2(Math.sin(want - p.yaw), Math.cos(want - p.yaw));
        if (!sidestep) p.yaw += turn * Math.min(1, dt * 8); // one step aside: they keep their eyes on what they were looking at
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
