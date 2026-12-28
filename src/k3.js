import { T } from './tuning.js';
import { later } from './clock.js';

// The corridor of floor 1 in front of camera 3, while you sit at the monitor (scenes cams_online, first_unease; docs/SCENY.md 4): whoever has hung the camera
// really walks about there, shines into the open room 101 and passes it, and then the door slams behind them. Scenes call act('k3_…').
// Flags: room101 (0.6 wide open, false shut), k3_past (they are past the door).
const F = 2, Y = 3.5, DOOR = { x: 4.5, y: Y + 1.2, z: 31.9 }, LENS = { x: 1.35, y: Y + 1.7, z: 33 };
// where they walk: [x, z, what they shine at there, seconds]; round and round until you have answered
const TOUR = [[3.3, 33.5, { x: 4.4, y: Y + 1.3, z: 34 }, 0.7], [3.9, 33.35, { x: 4.6, y: Y + 1, z: 28.5 }, 1.5], [3.3, 33.4, { x: 1, y: Y + 1.7, z: 32.1 }, 0.9], [4, 33.5, { x: 6, y: Y + 2.2, z: 34 }, 1]];
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createK3({ hall, crew, monitor, audio, level, flags }) {
  const K = T.k3;
  let mode = null, i = 0, wait = 0, hop = 0, turn = null; // mode: 'tour' | 'pass' | 'slam'; turn = what they swing round to, fast
  const who = () => crew.people.find((p) => p.role === 'pietro');
  const go = (p, x, z, pace) => { p.follow = false; p.goal = null; p.done = null; p.path = [{ x, z }]; p.pace = pace; p.face = p.aimAt = null; p.sweep = 0.5; };
  const put = (p, x, z) => { crew.walk('pietro', { x, z, f: F }, { x, z, f: F }); p.path = []; p.goal = null; p.y = level.heightAt(F, Math.floor(x), Math.floor(z), z) ?? p.y; };
  const inCorridor = (p) => p.visible && p.f === F && p.z > 32 && p.x < 9;
  Object.assign(hall.acts, {
    k3_hang() { const p = who(); put(p, 2.5, 33.1); p.yaw = Math.atan2(p.x - LENS.x, p.z - LENS.z); p.face = p.aimAt = LENS; mode = 'tour'; i = 0; wait = K.hang; }, // close to the glass (monitor.js: lens), then off along the corridor
    k3_wave() { const p = who(); if (!inCorridor(p)) return; p.path = []; p.aimAt = null; p.face = turn = LENS; p.waving = K.wave; p.both = true; wait = K.wave + 0.1; },
    k3_pass() { const p = who(); delete flags().k3_past; if (!inCorridor(p) || p.x > 5.4) put(p, 3.3, 33.4); mode = 'pass'; wait = p.waving > 0 ? p.waving : 0; },
    k3_noise() { monitor.speckle(K.noise); },
    // the rattle first, then the blow (the recording), and with the blow everything at once: the leaf, the plaster, the frame of the camera
    k3_slam() { audio.roomSlam(DOOR); },
    k3_shut() {
      const p = who(); flags().room101 = false; mode = 'slam'; p.path = []; p.goal = null; p.sweep = 0; p.waving = 0; p.face = p.aimAt = turn = DOOR; p.around = null; hop = K.hop; p.shake = 0.03;
      monitor.jolt(); for (let n = 0; n < 3; n++) hall.dustAt({ x: 4.5, y: Y + 1.6 - n * 0.5, z: 32 }, 22, 1);
      later(K.after, () => { if (mode) for (const k of ['k1', 'k2', 'k3', 'k4']) monitor.disturb(k, K.snow, true); }); // first you see the leaf in its frame, then the snow
    },
  });
  return {
    get mode() { return mode; },
    load() { mode = turn = null; hop = wait = 0; },
    update(dt) {
      if (!mode) return;
      const p = who();
      if (!p.visible || p.goal || p.f !== F) { mode = null; p.sweep = p.shake = 0; return; } // a scene has sent them on
      if (turn) { const d = wrap(Math.atan2(p.x - turn.x, p.z - turn.z) - p.yaw); p.yaw += d * Math.min(1, dt * 9); if (Math.abs(d) < 0.05) turn = null; }
      if (hop > 0) { hop = Math.max(0, hop - dt); p.y = level.heightAt(F, Math.floor(p.x), Math.floor(p.z), p.z) + Math.sin((1 - hop / K.hop) * Math.PI) * 0.09; if (!hop) p.shake = 0.012; }
      if (mode === 'pass') {
        if ((wait -= dt) <= 0 && !p.path.length && p.x < 7) go(p, 8.4, 33.45, K.pace[1]);
        if (p.x > K.past) flags().k3_past = true;
        return;
      }
      if (mode !== 'tour' || p.path.length || (wait -= dt) > 0) return;
      const at = TOUR[i % TOUR.length];
      if (Math.hypot(p.x - at[0], p.z - at[1]) > 0.1) return go(p, at[0], at[1], K.pace[0]);
      p.face = p.aimAt = at[2]; wait = at[3]; i++; // stands there, shines at it
    },
  };
}
