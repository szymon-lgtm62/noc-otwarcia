import { T } from './tuning.js';
import { DOLLS } from './content/dolls.js';
import { SPOTS } from './content/scenes.js';
import { body } from './eyes.js';

// What the dolls do while nobody looks (docs/ETAP-LALKI.md ch. 7). You only ever see that it has happened:
//   a head turned towards you: one doll at a time, rarely, and later it is back as it was
//   the boy has let go of his balloon, once you have walked past him
//   one of them stands in the hall and is missing in the ballroom (flag gates_look: doll); on K1 between two moments of noise
//   a floorboard creaks behind you and stops the moment you turn round
// Everything waits until neither the player nor a camera that is on has seen the doll for a second (T.dolls.unseen).
export function createHaunt({ level, player, dolls, eyes, audio, monitor, crew, flags, zoneOf }) {
  const D = T.dolls, BALLROOM = level.rooms.find((r) => r.f === 1 && r.id === '0')?.name, boy = dolls.boy;
  const rnd = ([a, b]) => a + Math.random() * (b - a), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), own = (id) => kept[id] || DOLLS.find((d) => d.id === id).look;
  let kept = {}; // heads that a scene has turned for good
  let head = null, wait = 0, target = null, tried = 0, passed = false, board = 0, creak = null, inside = null;
  const hidden = { head: 0, boy: 0, gates: 0 }; // seconds in a row that nobody has seen it
  // noise = a camera that has it in the picture gets a moment of noise instead of stopping it for good (K2 looks through the open gates right at the boy)
  function unseen(key, points, dt, noise = false) {
    const you = eyes.byPlayer(points), cams = you ? [] : eyes.byCameras(points);
    if (noise) cams.forEach((id) => monitor.disturb(id, D.noise));
    hidden[key] = you || cams.length ? 0 : hidden[key] + dt;
    return hidden[key] >= D.unseen;
  }
  const fresh = () => { head = null; wait = rnd(D.headFirst); target = null; passed = false; board = rnd(D.boardFirst); for (const k in hidden) hidden[k] = 0; };

  // ---------- a head turned towards the player ----------
  // the look a doll would need, or null when it is too far, too much for a neck, or so little that nobody would notice
  function towards(d) {
    const p = player.state, dx = p.x - d.x, dz = p.z - d.z, far = Math.hypot(dx, dz), turn = wrap(Math.atan2(-dx, -dz) - d.yaw), [t0, , tilt] = own(d.id);
    if (d.f !== p.f || far < D.headNear[0] || far > D.headNear[1] || Math.abs(turn) > D.headMost || Math.abs(turn - t0) < D.headLeast) return null;
    return [turn, Math.atan2(p.y + T.eyeHeight - d.y - 1.1, far), tilt];
  }
  function heads(dt) {
    if (head) { // one is turned: after a while it goes back, unseen as well
      if ((head.left -= dt) > D.unseen) return;
      const d = dolls.list.find((o) => o.id === head.id), due = head.left <= 0;
      if (!unseen('head', body(d), dt, due) || !due) return; // due: a camera gets its noise, or a doll it looks at would never turn back
      dolls.turnHead(d.id, own(d.id));
      head = null; hidden.head = 0; wait = rnd(D.headEvery);
      return;
    }
    if (zoneOf(player.state) !== BALLROOM || !flags.first_half || (wait -= dt) > 0) return; // until the balloon only what the scenes do (ballroom.js)
    if (!target || (tried += dt) > 6) { // someone the player is not looking at; a new one when it takes too long
      const free = dolls.list.filter((d) => !kept[d.id] && !D.headNever.includes(d.id) && zoneOf(d.tile) === BALLROOM && d.z < level.ballroomDoor.z && towards(d) && !eyes.byPlayer(body(d)) && !eyes.byCameras(body(d)).length);
      target = free[Math.floor(Math.random() * free.length)] || null;
      tried = 0; hidden.head = 0;
      if (!target) { wait = 1; return; } // look again in a second
    }
    if (!unseen('head', body(target), dt)) return;
    const look = towards(target);
    if (look) { dolls.turnHead(target.id, look); head = { id: target.id, look, left: rnd(D.headStays) }; }
    target = null; hidden.head = 0;
  }

  // ---------- the balloon ----------
  function balloon(dt) {
    if (!boy || dolls.balloonFree) return;
    const p = player.state, dx = p.x - boy.x, dz = p.z - boy.z; // passed = you have been behind his back, close to him
    if (p.f === boy.f && Math.hypot(dx, dz) < D.passed && dx * Math.sin(boy.yaw) + dz * Math.cos(boy.yaw) > 0.5) passed = true;
    if (flags.balloon_due) passed = true; else if (!flags.first_half) return;
    if (passed && unseen('boy', [...body(boy), ...dolls.balloonAt], dt, true)) dolls.freeBalloon(true);
  }

  // ---------- the ballroom: next to no sound, and a board behind your back ----------
  function boards(dt) {
    if (creak) { // you turn round: it stops
      if ((creak.left -= dt) <= 0) creak = null;
      else if (eyes.byPlayer([creak.at])) { creak.stop(); creak = null; }
      return;
    }
    if (inside && flags.first_half && (board -= dt) <= 0) board = step() ? rnd(D.boardEvery) : 2; // no floor behind you: try again soon
  }
  function step() {
    const p = player.state, a = p.yaw + (Math.random() - 0.5) * 0.7, far = rnd(D.boardFar), at = { x: p.x + Math.sin(a) * far, z: p.z + Math.cos(a) * far, f: p.f };
    if (zoneOf(at) !== BALLROOM || level.isSolid(at.f, Math.floor(at.x), Math.floor(at.z))) return false;
    at.y = level.levelAt(at.f, Math.floor(at.x), Math.floor(at.z)) + 0.05;
    creak = { at, left: D.boardLasts, stop: audio.board(at, D.boardLasts) };
    return true;
  }

  const api = {
    get state() { return { head: head && { ...head }, target: target?.id, passed, balloon: dolls.balloonFree, creaking: !!creak, wait: Math.max(0, Math.round(wait)), board: Math.max(0, Math.round(board)) }; },
    // May the gates not change now (level.js asks each step while the flag gates_look differs)? Never while the player sees them. When a doll comes or
    // goes, nobody may see its two places either, and for a second; a camera that would see it gets a moment of noise first.
    gatesWatched(want, look, dt) {
      const places = dolls.spots(want, look), spots = want === 'paper' ? [SPOTS.paper] : places.flatMap(body);
      if (eyes.byPlayer([-2.5, 0, 2.5].map((d) => ({ ...SPOTS.G, x: SPOTS.G.x + d })))) { hidden.gates = 0; return true; }
      if (!spots.length) return false;
      if (want === 'doll' && crew.list.some((c) => c.visible && c.f === places[0].f && (c.moving || places.some((q) => Math.hypot(q.x - c.x, q.z - c.z) < 1.5)))) { hidden.gates = 0; return true; } // not onto somebody, nor into their way
      if (!unseen('gates', spots, dt, true)) return true;
      hidden.gates = 0;
      if (want === 'doll' && flags.k1 === 'live') monitor.record('hall_doll');
      return false;
    },
    update(dt) {
      const now = zoneOf(player.state) === BALLROOM;
      if (now !== inside) audio.ballroom((inside = now), dolls.chandelier);
      if (flags.gates_look === level.gatesLook) hidden.gates = 0; // nothing to wait for (any more)
      heads(dt); balloon(dt); boards(dt);
    },
    turn(id, look) { if (head?.id === id) head = null; kept[id] = look; dolls.turnHead(id, look); }, // by a scene (ballroom.js): it stays like that
    // at the next chance, without waiting for its time (debug panel, tests); still only when nobody looks
    now: { head() { if (head) head.left = 0; wait = 0; }, balloon() { if (dolls.balloonFree) { dolls.freeBalloon(false); passed = false; } else passed = true; }, board() { if (!creak) step(); } },
    save: () => ({ kept: { ...kept }, head: head && { ...head }, wait, passed, balloon: dolls.balloonFree, board, gates: level.gatesLook }), // gates: what is really there, the flag may still be waiting (main.js)
    load(d) {
      for (const id of [...Object.keys(kept), ...(head ? [head.id] : [])]) { delete kept[id]; dolls.turnHead(id, own(id)); }
      for (const [id, look] of Object.entries(d?.kept || {})) if (DOLLS.some((o) => o.id === id) && Array.isArray(look) && look.every(Number.isFinite)) api.turn(id, look);
      creak?.stop(); creak = null; inside = null;
      fresh();
      if (d) ({ wait, passed, board } = { wait, passed, board, ...d });
      dolls.freeBalloon(!!d?.balloon);
      if (DOLLS.some((o) => o.id === d?.head?.id) && Array.isArray(d.head.look) && [...d.head.look, d.head.left].every(Number.isFinite)) { head = { ...d.head }; dolls.turnHead(head.id, head.look); }
    },
  };
  fresh();
  return api;
}
