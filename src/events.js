import { T } from './tuning.js';
import { WALLS, DOORS, VOID, GROUND } from './legend.js';
import { night } from './clock.js';

// Scripted moments and scares (GDD 6.6, FABULA.md ch. 5).
// Triggers: rooms (zones), time, where you look, how many times you turned around.
// A global cooldown keeps 60–90 s of calm between strong scares (STRACH.md rule 10).
export function createEvents({ level, player, audio, ui, radio }) {
  const S = T.scares, door = level.doors.front, gates = level.doors.gates;
  const flags = { turns: 0, bell: false, cooldown: 0, time: 0, idle: 0, lastSave: 0, scareAt: -999 };
  let outside = null;
  const hushed = () => ui.flag('cams_done') && (!ui.flag('first_half') || ui.flag('second')); // the cameras are up: from the first fright on no bell, no small talk

  // ---------- zones: every walkable tile belongs to the numbered room it connects to without passing a door ----------
  const zone = new Map();
  for (const room of level.rooms) {
    const q = [[Math.floor(room.x), Math.floor(room.z)]], bunker = (x, z) => level.base(room.f, x, z) === 'U', own = bunker(...q[0]); // the tunnel opens into the bunker without a door
    while (q.length) {
      const [x, z] = q.pop(), k = room.f + ',' + x + ',' + z, c = level.at(room.f, x, z);
      if (zone.has(k) || (WALLS + DOORS + VOID + 'D').includes(c) || bunker(x, z) !== own) continue;
      zone.set(k, room.name);
      q.push([x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]);
    }
  }
  const zoneOf = ({ x, z, f = GROUND }) => zone.get(f + ',' + Math.floor(x) + ',' + Math.floor(z)) || null;
  const room = (id) => level.rooms.find((r) => r.f === GROUND && r.id === id)?.name, HALL = room('2'), BALLROOM = room('0'), VESTIBULE = room('1');

  // ---------- helpers ----------
  const fwd = () => ({ x: -Math.sin(player.state.yaw), z: -Math.cos(player.state.yaw) });
  const lookingAt = (x, z, cos = 0.8) => { const p = player.state, f = fwd(), dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1; return (f.x * dx + f.z * dz) / d > cos; };
  const strong = () => { flags.cooldown = S.cooldown[0] + Math.random() * (S.cooldown[1] - S.cooldown[0]); flags.scareAt = flags.time; };
  // turning around: more than ~150° within 1.5 s counts as one turn
  let turnAcc = 0, turnWin = 0, lastYaw = null;

  // ---------- scares ----------
  const scares = [
    { // #4 the reception bell rings by itself — after you have turned around a couple of times in the hall, once the cameras are up
      id: 'bell',
      when: () => level.bell && ui.flag('cams_done') && !hushed() && zoneOf(player.state) === HALL && flags.turns >= S.bellTurns && flags.time > S.bellAfter
        && !lookingAt(level.bell.x, level.bell.z, 0.3) && Math.hypot(level.bell.x - player.state.x, level.bell.z - player.state.z) > 4,
      run: () => { audio.bell(level.bell); flags.bell = true; radio.sayLater('bell', 4); },
    },
  ];

  return {
    flags,
    zoneOf,
    // a strong scare a moment ago: guidance keeps quiet
    get scaring() { return flags.time - flags.scareAt < T.guide.scareQuiet; },
    // Saving: flags of the old scripted moments and which scares already happened
    save: () => ({ flags: JSON.parse(JSON.stringify(flags)), scares: scares.filter((x) => x.done).map((x) => x.id) }),
    load({ flags: f, scares: done }) {
      Object.assign(flags, JSON.parse(JSON.stringify(f))); // not structuredClone: needs iOS 15.4+
      scares.forEach((x) => (x.done = done.includes(x.id)));
      lastYaw = null;
      outside = null;
    },
    set cooldown(v) { flags.cooldown = v; },
    update(dt) {
      flags.time += dt;
      const p = player.state, here = zoneOf(p);
      const air = door.open && here === VESTIBULE; // the wind comes in through the open front door
      if (air !== outside) audio.outdoor((outside = air));
      if (!ui.atWork()) return; // the door, the bag, who goes where (scenes up to "split"): until then only scenes

      // turning around (in the hall); a big jump in one frame is a teleport/rewind, not a turn
      if (lastYaw !== null) {
        let d = Math.atan2(Math.sin(p.yaw - lastYaw), Math.cos(p.yaw - lastYaw));
        if (Math.abs(d) > 1 || here !== HALL || ui.looking()) { d = 0; turnAcc = 0; } // a scene turning your view is not you turning
        turnAcc += d;
        turnWin += dt;
        if (Math.abs(turnAcc) > 2.6) { flags.turns++; turnAcc = 0; turnWin = 0; }
        if (turnWin > 1.5) { turnAcc = 0; turnWin = 0; }
      }
      lastYaw = p.yaw;

      night.time = Math.min(night.time, (gates.open ? T.night.end : T.night.hold) * 3600); // the night waits for the gates (scene 13), and then for the second half of the game
      if (ui.sceneBusy()) return; // a scene is on: no radio beats, small talk or scares until it ends

      // quiet stretches: the crew talks about their lives (STRACH.md rule 2: attachment)
      if (!radio.busy && !ui.flag('cams_done')) flags.idle += dt; else flags.idle = 0;
      if (flags.idle > S.idleChat) { flags.idle = 0; for (const b of ['idle1', 'idle2', 'idle3', 'idle4']) if (radio.say(b)) break; }
      // autosave at the reception (safe point), at most every T.save.every seconds
      if (level.bell && here === HALL && Math.hypot(level.bell.x - p.x, level.bell.z - p.z) < T.save.nearBell && flags.time - flags.lastSave > T.save.every) {
        flags.lastSave = flags.time;
        ui.checkpoint();
      }

      // other scares, one at a time, with calm in between
      flags.cooldown = Math.max(0, flags.cooldown - dt);
      if (flags.cooldown > 0) return;
      for (const s of scares) {
        if (s.done || !s.when()) continue;
        s.done = true;
        s.run();
        strong();
        break;
      }
    },
  };
}
