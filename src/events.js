import { T } from './tuning.js';

// Scripted moments. v0.2: the first entrance (WIZJA.md, FABULA.md Act I #4):
// the door slams behind you → silence → an old waltz from the ballroom → scratching on wood
// behind the wall, moving → total silence, even the wind → the hotel breathes again.
export function createEvents({ level, player, audio, camcorder, fx }) {
  const E = T.entrance, door = level.entrance;
  const flags = { entrance: door ? 'waiting' : 'done', played: 0 };
  let t = 0, cues = [];

  const shake = (s) => { fx.shake = Math.max(fx.shake, s); };

  function startEntrance() {
    flags.entrance = 'running';
    t = 0;
    cues = [
      [0, () => {
        door.slam();
        audio.slam({ x: door.x, y: 1.2, z: door.z });
        audio.outdoor(false);
        shake(0.6);
        fx.flicker = 1.4;
        camcorder.state.glitch = Math.max(camcorder.state.glitch, 0.5);
        try { navigator.vibrate?.([90, 50, 160]); } catch {}
      }],
      [E.musicAt, () => audio.music({ ...level.ballroomDoor, y: 1.6 }, E.musicLength)], // behind the ballroom doors
      [E.scratchAt, () => { // behind the wall to the left of where you look now, sliding forward along it
        const q = player.state;
        const fwd = { x: -Math.sin(q.yaw), z: -Math.cos(q.yaw) }, left = { x: -fwd.z, z: fwd.x };
        audio.scratch({ x: q.x + left.x * 2.2 - fwd.x * 2, z: q.z + left.z * 2.2 - fwd.z * 2 }, { x: q.x + left.x * 2.2 + fwd.x * 3, z: q.z + left.z * 2.2 + fwd.z * 3 }, E.scratchLength);
      }],
      [E.silenceAt, () => audio.silence(E.silenceLength)],
      [E.silenceAt + E.silenceLength, () => { flags.entrance = 'done'; }],
    ];
  }

  return {
    flags,
    trigger(name) { if (name === 'entrance' && flags.entrance === 'waiting') startEntrance(); },
    update(dt) {
      door?.update(dt);
      if (flags.entrance === 'waiting') {
        const p = player.state;
        flags.played += dt;
        const inVestibule = Math.abs(p.x - door.x) < 3 && p.z > door.z - 5;
        const walkedIn = p.z < level.start.z - E.triggerSteps, backToDoor = p.z > door.z - 1.1;
        if (flags.played > 1 && inVestibule && (walkedIn || backToDoor)) startEntrance();
      } else if (flags.entrance === 'running') {
        t += dt;
        while (cues.length && cues[0][0] <= t) cues.shift()[1]();
      }
    },
  };
}
