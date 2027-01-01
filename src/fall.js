import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { buildFall, RAIL, LANDING, WAY, TORCH, PHONE, DOLL, CRATE, WALL } from './fallmaker.js';
import { facing, sizeOf } from './print.js';
import { camera4, WARDROBE } from './cellarmaker.js';
import { FLOORS } from './legend.js';
import { CAMS } from './content/cameras.js';
import { cast } from './cast.js';
import { PEOPLE } from './content/people.js';
import { body } from './eyes.js';

// The fall, the smear, the four tapes, the telephone, the one in front of camera 4 (docs/AKT-2.md, scenes 24–28). At the end of it you are alone.
// Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   at_rail (you are there too), fall_due → fell (fell_at = when, on the clock of the tape), on_stairs (you are on your way down), pulled (nobody lies there any more), cut_short,
//   gone_pietro (cut_at), face (on camera 4), gone_baza, cam_taken (camera 4 stands on a tripod, and she in front of it), alone, hotel_phone: 'answered' | 'ignored', doll_gone
// Nobody ever sees the fall, whoever pulls, or a doll that moves: it happens while you look away, or in a second without light.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TOP = FLOORS[4].y, F1 = FLOORS[2].y, CELLAR = FLOORS[0].y;
const SHE = { f: 0, x: DOLL.x, y: CELLAR, z: DOLL.z, yaw: -Math.PI / 2, look: [0, 0.3, 0] }; // face to face with the lens
export const FACE = { f: 0, x: 1.35 + 0.785 * T.fall.face, y: CAMS.k4.at[1] - 0.156 * T.fall.face - 0.96, z: 34.55 - 0.6 * T.fall.face, yaw: 2.22, look: [0, 0.1, 0.16], size: 1 }; // …and on the tape, right in front of camera 4 (content/cameras.js: k4)

export function* createFall({ camera, level, player, audio, eyes, hall, cellar, crew, dolls, monitor, radio, flags, zoneOf }) {
  const C = T.fall, S = audio.fall, o = yield* buildFall(level, camera4(level.cells)), who = (role) => crew.people.find((p) => p.role === role);
  const LIES = [0.1, 0.8, 1.5].map((d) => ({ x: LANDING.x, y: F1 + 0.35, z: LANDING.z + d })), GLOW = { x: TORCH.x, y: F1 + 0.35, z: TORCH.z };
  let jobs = 0, due = 0, done = 0, armed = false, back = 0, dark = 0, inDark = null, spoken = 0, sway = -1, empty = 0, ring = 0, rang = false, up = false, holding = false, line = null, met = 0, stare = 0, crate = false, bloody = false, looked = 0;
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); };
  const sight = (points) => points.some((q) => level.lineOfSight(camera.position, q)); // from where you are, whichever way you face
  // in the picture, or nearly
  const inView = (points) => { const p = player.state, half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) + C.margin; return points.some((q) => Math.abs(wrap(Math.atan2(p.x - q.x, p.z - q.z) - p.yaw)) < half && level.lineOfSight(camera.position, q)); };
  const lightsOut = (fn) => { if (dark > 0) return; dark = C.dark; inDark = fn; crew.dark = true; audio.kids.click(); };
  const lightAgain = () => { dark = 0; crew.dark = false; player.light.intensity = T.flashlight.intensity; };

  const ACTS = {
    // at the railing, with their back to you; busy: they do not step aside from it any more
    at_rail() { const p = who('pietro'); p.follow = false; p.busy = true; p.yaw = 0; p.face = p.aimAt = { x: RAIL.x, y: TOP - 2, z: RAIL.z - 3 }; armed = true; },
    // pulled away, down the stairs and into the cellar; nobody could follow so fast
    drag() {
      Object.assign(flags, { pulled: true, gone_pietro: true, cut_at: Math.max(monitor.now, (flags.fell_at || 0) + 20) });
      for (let i = 0; i < C.tugs; i++) plan(i * C.tug, () => { const [x, z, y] = WAY[Math.round(5 + ((WAY.length - 6) * i) / (C.tugs - 1))]; S.tug({ x, y: y + 0.2, z }, i); });
    },
    // what the open walkie-talkie down there still sends
    rustle() { S.rustle(); plan(1.7, () => audio.kids.laugh(null, 1.7, C.giggle)); plan(3.6, () => audio.radioCrackle(0.3)); },
    // one tape after another: only the one you are to look at is there to stop at
    tape_k2() { monitor.record('fall_k2', (flags.fell_at ?? monitor.now - 60) - 6.6); },
    tape_k3() { monitor.record('fall_k3', (flags.cut_at ?? monitor.now - 40) - 7); },
    tape_k1() { monitor.record('fall_k1', (flags.cut_at ?? monitor.now - 40) + 8); },
    tape_k4() { monitor.record('fall_k4', (flags.cut_at ?? monitor.now - 40) + 20); },
    base_slam() { flags.cam_taken = true; S.slam({ x: 41.5, y: 1.2, z: 35.5 }); hall.shake(0.02, 0.01); },
    phone_up() { ring = 0; up = holding = true; audio.office.receiver(PHONE); line?.(); line = S.line(); audio.lull(true); },
    phone_hush() { line?.(); line = null; audio.silence(8); },
    two_notes() { const p = player.state; audio.hall.song({ x: p.x + 0.1, y: camera.position.y, z: p.z }, { volume: C.notes, muffle: 0.35, near: 3, seconds: 0.68 }); },
    phone_down() { up = holding = false; audio.office.receiver(PHONE); audio.lull(false); },
  };

  // ---------- the railing ----------
  const EDGE = [0.3, 1, 1.6].map((y) => ({ x: RAIL.x, y: TOP + y, z: RAIL.z + 0.3 }));
  function falls() {
    if (flags.fell) return;
    const at = { x: RAIL.x, y: TOP + 1, z: RAIL.z }, p = who('pietro');
    delete flags.fall_due; Object.assign(flags, { fell: true, fell_at: monitor.now });
    S.crack(at); S.cry({ ...at, y: TOP }, PEOPLE[p.fig.id].pitch); S.land({ x: LANDING.x, y: F1 + 0.3, z: LANDING.z });
    audio.silence(C.hush); plan(C.hush, () => audio.lull(false)); looks();
  }
  // a child laughs in the depth of the attic, small feet come over the boards behind you. As soon as you have turned round it happens
  const feet = (from, to) => { audio.cellar.pats(Array.from({ length: 6 }, (_, i) => ({ x: from + ((to - from) * i) / 5, y: TOP + 0.05, z: 33 + 0.2 * (i % 2) }))); };
  function falling(dt) {
    const p = player.state, was = due; due += dt; const at = (t) => was < t && due >= t;
    if (at(0.1)) audio.lull(true);
    if (at(C.laugh)) audio.kids.laugh({ x: 7, y: TOP + 1, z: 33.4 }, 2);
    if (at(C.steps)) feet(6.5, 11);
    if (at(C.again)) feet(10.5, 14.4);
    if (due < C.steps + 0.8) return;
    if (p.f !== 4) { if (!eyes.byPlayer(EDGE) && !sight(LIES)) falls(); return; } // you have run away from it
    back = inView(EDGE) ? 0 : back + dt;
    if (back > C.turned) falls(); else if (due > C.stare) lightsOut(falls);
  }
  // ---------- the landing: before you could see it, nobody lies there any more ----------
  function landing(dt) {
    const p = player.state;
    if (flags.fell && !flags.gone_pietro) {
      if (p.f !== 4 || p.y < TOP - 0.05) flags.on_stairs = true;
      if (!flags.pulled && sight(LIES)) flags.pulled = true;
      spoken = radio.current?.id.startsWith('dragged_talk') ? spoken + dt : 0;
      if (flags.pulled && spoken > C.words) flags.cut_short = true;
    }
    if (!flags.pulled) return;
    if (!flags.at_landing && Math.abs(p.y - F1) < 1 && Math.hypot(p.x - LANDING.x, p.z - LANDING.z) < 3.4) flags.at_landing = true; // also whoever runs on at once
    if (!bloody && !inView(WAY.filter(([x, z, y]) => y < F1 - 0.2 && Math.hypot(x - p.x, z - p.z) < 12).map(([x, z, y]) => ({ x, y: y + 0.1, z })))) bloody = true; // not at the feet of somebody who is already below
    if (facing(camera, level, { x: WALL.x, y: WALL.y, z: WALL.z - 0.05 }, C.print[0], C.print[1])) { if ((looked += dt) > C.print[2]) flags.print_seen = true; } else { looked = 0; delete flags.print_seen; }
    const near = Math.abs(p.y - F1) < 4 && Math.hypot(p.x - TORCH.x, p.z - TORCH.z) < 11 && p.x < 22;
    if (sway < 0 && near && sight([GLOW])) sway = 0;
    if (sway >= 0 && sway < 9) { sway += dt; o.torch.rotation.y = 0.5 * Math.exp(-sway * 0.55) * Math.sin(sway * 3.1); }
    if (near) { const a = TORCH.yaw + o.torch.rotation.y; lamps.lampAt.value[DOOR_LAMP].set(TORCH.x - Math.sin(a) * 0.9, F1 + 0.5, TORCH.z - Math.cos(a) * 0.9); lamps.lampPower.value[DOOR_LAMP] = C.torch; lamps.lampTint.value.set(1, 0.86, 0.62); }
  }
  // ---------- camera 4: nothing, for a long time ----------
  function tape(dt) {
    if (flags.face || !flags.seen_fall_k1) return;
    empty = monitor.playing('fall_k4') === null ? 0 : empty + dt;
    if (empty < C.empty) return;
    Object.assign(flags, { face: true, gone_baza: true }); // nobody is behind you any more either
    if (monitor.one !== 3) monitor.enlarge(3);
    S.face(); audio.silence(C.stays);
  }
  // ---------- the telephone that was dead ----------
  function phone(dt) {
    if (!flags.alone || flags.hotel_phone) return;
    const p = player.state, down = p.f === 0 || (p.f === 1 && p.x < 21);
    if (down) { flags.hotel_phone = 'ignored'; if (rang) { audio.office.hush(); audio.office.ring(PHONE); plan(0.42, () => audio.office.hush()); } return; } // in the middle of a ring
    if (!rang && zoneOf(p) === 'Baza') return;
    rang = true;
    if ((ring -= dt) <= 0) { ring = C.ring; audio.office.ring(PHONE); }
  }
  // ---------- she stands in front of the lens and looks into it. When you look again, she does not ----------
  function doll(dt) {
    if (!flags.cam_taken || flags.doll_gone) return;
    const p = player.state, near = Math.hypot(p.x - SHE.x, p.z - SHE.z) < 9, seen = p.f === 0 && inView(body(SHE));
    if (seen) { back = 0; if (near) { met += dt; stare += dt; } } else back += dt;
    const go = () => { if (flags.doll_gone) return; flags.doll_gone = true; looks(); plan(0.9, () => S.creak({ x: WARDROBE.x, y: CELLAR + 1.2, z: WARDROBE.z1 })); };
    if (met > C.met && back > C.turned) go(); else if (stare > C.stare) lightsOut(go);
  }

  function looks() { // how things are, from the flags alone
    const p = who('pietro');
    o.rail(!flags.fell); o.blood.visible = !!flags.pulled && bloody; o.left.visible = o.print.visible = !!flags.pulled; if (flags.pulled) o.print.scale.setScalar(sizeOf(flags));
    if (flags.fell && !flags.gone_pietro) {
      if (flags.pulled) { if (p.visible) crew.hide('pietro'); } else Object.assign(p, { visible: true, follow: false, goal: null, path: [], x: LANDING.x, y: F1, z: LANDING.z, f: 2, yaw: 0, busy: true, lie: true });
    }
    o.receiver.visible = !up;
    const left = flags.gone_baza && cast(flags).baza; for (const id in o.things) o.things[id].visible = id === left;
    o.taken.visible = !!flags.cam_taken; cellar.parts.cam.visible = !flags.cam_taken;
    dolls.stand(flags.cam_taken && !flags.doll_gone ? SHE : null);
    if (crate !== !!flags.cam_taken) { crate = !crate; level.setOpen([{ f: 0, x: Math.floor(CRATE.x), z: Math.floor(CRATE.z) }], !crate); }
  }

  const api = {
    acts: ACTS, act(name) { ACTS[name]?.(); }, parts: o, points: { edge: EDGE, lies: LIES, she: body(SHE) }, inView, // points, inView: tests
    get holding() { return holding; },
    get state() { return { due, dark, empty, rang, up, met, stare, sway, broken: o.broken.visible, blood: o.blood.visible, left: o.left.visible, taken: o.taken.visible, things: Object.keys(o.things).filter((id) => o.things[id].visible), light: player.light.intensity, others: !crew.dark, done }; }, // tests
    // a camera takes its picture (on = false: it is over). at = seconds on the tape, null = right now: everything as it was then
    film(on, cam, at, past) {
      if (!on) { o.arm.visible = false; if (o.leaf.shut) o.leaf.shut = 0; if (done) { done = 0; looks(); } return; }
      if (at === null) return;
      done = 1; const fell = !!flags.fell && at >= flags.fell_at, gone = fell && at >= (flags.cut_at ?? Infinity);
      o.rail(!fell); o.blood.visible = o.print.visible = gone; o.left.visible = fell;
      const arm = past(cam, 'arm'), leaf = past(cam, 'leaf');
      if (arm?.v.length) { o.arm.visible = true; o.arm.position.set(arm.v[0], (level.heightAt(2, Math.floor(arm.v[0]), Math.floor(arm.v[1]), arm.v[1]) ?? F1) + 0.22, arm.v[1]); o.arm.rotation.y = Math.PI - 0.7; }
      if (leaf) o.leaf.shut = leaf.v[0];
      if (cam === 'k4' && flags.face) { dolls.pose(FACE); return C.gloom; }
    },
    load() { jobs++; due = back = spoken = empty = ring = met = stare = done = 0; armed = rang = up = holding = false; sway = -1; line?.(); line = null; if (dark) lightAgain(); inDark = null; if (!flags.fell) { delete flags.fall_due; delete flags.at_rail; } bloody = !!flags.pulled; o.torch.rotation.y = 0; looks(); },
    update(dt) {
      if (dark > 0) { // a second without light
        player.light.intensity = 0; if ((dark -= dt) < C.dark / 2 && inDark) { const fn = inDark; inDark = null; fn(); }
        if (dark <= 0) { lightAgain(); audio.kids.click(); }
      }
      const p = player.state;
      if (armed && !flags.at_rail && p.f === 4 && Math.hypot(p.x - RAIL.x, p.z - RAIL.z) < C.close) flags.at_rail = true;
      if (flags.fall_due && !flags.fell) falling(dt);
      landing(dt); tape(dt); phone(dt); doll(dt); looks();
    },
  };
  return api;
}
