import { T } from './tuning.js';
import { WALLS, DOORS, VOID, GROUND } from './legend.js';
import { night } from './clock.js';

// Scripted moments and scares (GDD 6.6, FABULA.md ch. 5).
// Triggers: rooms (zones), time, where you look, how many times you turned around.
// A global cooldown keeps 60–90 s of calm between strong scares (STRACH.md rule 10).
export function createEvents({ level, player, audio, ui, radio }) {
  const E = T.entrance, S = T.scares, door = level.doors.front;
  const flags = { entrance: 'waiting', played: 0, turns: 0, ballroomVisited: false, leftBallroom: false, bell: false, cooldown: 0, time: 0, silence2340: false, ended: false, idle: 0, lastSave: 0, wrapAt: 0, scareAt: -999 };
  let t = 0, cues = [], outside = null;

  // ---------- zones: every walkable tile belongs to the numbered room it connects to without passing a door ----------
  const zone = new Map();
  for (const room of level.rooms) {
    const q = [[Math.floor(room.x), Math.floor(room.z)]];
    while (q.length) {
      const [x, z] = q.pop(), k = room.f + ',' + x + ',' + z, c = level.at(room.f, x, z);
      if (zone.has(k) || (WALLS + DOORS + VOID + 'D').includes(c)) continue;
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

  function startEntrance() {
    flags.entrance = 'running';
    t = 0;
    cues = [
      [E.musicAt, () => audio.music(level.ballroomDoor, E.musicLength)], // behind the ballroom gates
      [E.scratchAt, () => { // behind the wall to the left of where you look now, sliding forward along it
        const q = player.state, f = fwd(), left = { x: -f.z, z: f.x };
        audio.scratch({ x: q.x + left.x * 2.2 - f.x * 2, y: q.y + 1.1, z: q.z + left.z * 2.2 - f.z * 2 }, { x: q.x + left.x * 2.2 + f.x * 3, y: q.y + 1.1, z: q.z + left.z * 2.2 + f.z * 3 }, E.scratchLength);
      }],
      [E.silenceAt, () => audio.silence(E.silenceLength)],
      [E.silenceAt + E.silenceLength, () => { flags.entrance = 'done'; ui.flag('entrance', true); strong(); radio.say('afterEntrance'); ui.checkpoint(); }] /* the save must already hold the message */,
    ];
  }

  // ---------- scares ----------
  const scares = [
    { // #4 the reception bell rings by itself — after you have turned around a couple of times in the hall
      id: 'bell',
      when: () => level.bell && zoneOf(player.state) === HALL && flags.turns >= S.bellTurns && flags.time > S.bellAfter
        && !lookingAt(level.bell.x, level.bell.z, 0.3) && Math.hypot(level.bell.x - player.state.x, level.bell.z - player.state.z) > 4,
      run: () => { audio.bell(level.bell); flags.bell = true; radio.sayLater('bell', 4); },
    },
  ];

  return {
    flags,
    zoneOf,
    // a scare is going on (the entrance scene, or a strong scare a moment ago): guidance keeps quiet
    get scaring() { return flags.entrance === 'running' || flags.time - flags.scareAt < T.guide.scareQuiet; },
    // Saving: flags of the old scripted moments and which scares already happened
    save: () => ({ flags: JSON.parse(JSON.stringify(flags)), scares: scares.filter((x) => x.done).map((x) => x.id) }),
    load({ flags: f, scares: done }) {
      Object.assign(flags, JSON.parse(JSON.stringify(f))); // not structuredClone: needs iOS 15.4+
      if (flags.entrance === 'running') { flags.entrance = 'done'; ui.flag('entrance', true); radio.say('afterEntrance'); } // saved mid-scene: skip the rest of it
      scares.forEach((x) => (x.done = done.includes(x.id)));
      t = 999; cues = [];
      lastYaw = null;
      outside = null;
    },
    trigger(name) { if (name === 'entrance' && flags.entrance === 'waiting') startEntrance(); },
    set cooldown(v) { flags.cooldown = v; },
    update(dt) {
      flags.time += dt;
      const p = player.state, here = zoneOf(p);
      const air = door.open && here === VESTIBULE; // the wind comes in through the open front door
      if (air !== outside) audio.outdoor((outside = air));
      if (flags.entrance === 'waiting') {
        flags.played += dt;
        // also from the hall: an old cassette starts there, and a fast player may be there already
        if (flags.played > 1 && (here === HALL || (here === VESTIBULE && p.z < level.start.z - E.triggerSteps))) startEntrance();
        return;
      }
      if (flags.entrance === 'running') {
        t += dt;
        while (cues.length && cues[0][0] <= t) cues.shift()[1]();
        return;
      }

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

      if (!level.doors.gates.open) night.time = Math.min(night.time, T.night.hold * 3600); // the end of the night waits until the gates have opened (scene 13); also during scenes
      if (ui.sceneBusy()) return; // a scene is on: no radio beats, small talk or scares until it ends

      // ballroom: leaving it for the first time, something heavy walks under the floor (only heard on the radio, A1)
      if (here === BALLROOM && !flags.ballroomVisited) { flags.ballroomVisited = true; radio.say('ballroomEnter'); }
      else if (flags.ballroomVisited && here && here !== BALLROOM && !flags.leftBallroom) {
        flags.leftBallroom = true;
        ui.checkpoint();
        radio.say('footsteps');
      }

      // ---------- the night goes on (in-game clock) ----------
      const at = (h, m) => night.time >= h * 3600 + m * 60;
      if (level.doors.gates.open && ui.sightsDone() && !at(23, 38)) night.time += dt * (T.night.rush - T.night.speed); // nothing left to do: the hours pass faster
      if (at(23, 39) && !at(23, 40)) radio.say('cut2339', false, true); // straight on air, so 23:40 cuts exactly this line
      if (at(23, 40) && !flags.silence2340) { // FABULA #9: the radio dies for 10 s, then carries on as if nothing happened
        flags.silence2340 = true;
        radio.silence(S.radioSilence);
        if (radio.played.has('cut2339')) radio.sayLater('after2340', S.radioSilence + 1);
        ui.checkpoint();
      }
      if (at(23, 50)) radio.say('midnight');
      if (!flags.ended && ((at(23, 50) && ui.sightsDone()) || at(23, 59))) { // Act I is over (for now)
        if (radio.say('wrapUp')) flags.wrapAt = flags.time;
        // let the last messages finish (or give up after a while / at 23:59)
        if ((!radio.busy && flags.time - flags.wrapAt > S.wrapPause) || flags.time - flags.wrapAt > S.wrapGiveUp || at(23, 59)) { flags.ended = true; ui.ending(); return; }
      }
      // quiet stretches: the crew talks about their lives (STRACH.md rule 2: attachment)
      if (!radio.busy) flags.idle += dt; else flags.idle = 0;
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
