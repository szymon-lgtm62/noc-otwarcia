import { T } from './tuning.js';
import { WALLS, DOORS, VOID, GROUND } from './legend.js';
import { night } from './clock.js';

// Scripted moments and scares (GDD 6.6, FABULA.md ch. 5).
// Zones (rooms), the small talk before the cameras are up, the autosave at the reception. Everything that frightens is a scene (content/scenes.js).
export function createEvents({ level, player, audio, ui, radio }) {
  const S = T.scares, door = level.doors.front, gates = level.doors.gates;
  const flags = { time: 0, idle: 0, lastSave: 0 };
  let outside = null;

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
  const room = (id) => level.rooms.find((r) => r.f === GROUND && r.id === id)?.name, HALL = room('2'), VESTIBULE = room('1');

  return {
    flags,
    zoneOf,
    save: () => ({ flags: { ...flags } }),
    load({ flags: f }) { for (const k in flags) flags[k] = f[k] ?? flags[k]; outside = null; },
    update(dt) {
      flags.time += dt;
      const p = player.state, here = zoneOf(p);
      const air = door.open && here === VESTIBULE; // the wind comes in through the open front door
      if (air !== outside) audio.outdoor((outside = air));
      if (!ui.atWork()) return; // the door, the bag, who goes where (scenes up to "split"): until then only scenes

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
    },
  };
}
