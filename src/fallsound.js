import { T } from './tuning.js';

// Sounds of the scenes 24–28 (docs/AKT-2.md), made in code. kit = the building blocks of audio.js, puff and boom of hallsound.js, voice of kidssound.js
export function createFallSound({ now, rnd, noise, filter, gain, chain, play, spotAt, puff, boom, voice }) {
  const A = T.audio.fall;
  return {
    // the railing: old wood gives way
    crack(at) { const p = spotAt(at), v = A.crack; for (const [t, f, k] of [[0, 1500, 1], [0.05, 900, 0.8], [0.11, 2300, 0.55], [0.2, 1200, 0.5], [0.31, 700, 0.4]]) puff(p, t, 'bandpass', f, 2.4, 0.001, k * v, 0.07, 0.6); boom(p, 0.02, 150, 60, 0.6 * v, 0.14, 0.5); },
    // …a short cry that has no time to become a scream
    cry(at, pitch) { const p = spotAt(at); voice(p, 0.16, [pitch * 1.5, pitch * 2.15, pitch * 1.6], 0.42, A.cry, [760, 1240], 2400, 0.9); },
    // …and what comes after it, one floor down, on boards
    land(at) { const p = spotAt(at), v = A.land; boom(p, 0.62, 78, 34, 1.3 * v, 0.5, 1); puff(p, 0.62, 'lowpass', 420, 0.8, 0.002, 1.1 * v, 0.16, 1); boom(p, 0.95, 96, 44, 0.6 * v, 0.3, 1); for (let i = 0; i < 5; i++) puff(p, 0.72 + i * 0.11 + rnd(0, 0.04), 'bandpass', rnd(380, 900), 3, 0.003, (0.42 - i * 0.07) * v, 0.09, 0.9); boom(p, 1.35, 70, 40, 0.4 * v, 0.35, 1); },
    // something heavy is pulled away, a tug at a time, over the landing and down the stairs. way = the places it passes
    drag(way) {
      const v = A.drag;
      way.forEach((at, i) => { const p = spotAt(at), t = i * 0.72, k = v * (1 - (0.45 * i) / way.length); puff(p, t, 'bandpass', rnd(520, 760), 0.9, 0.16, 0.8 * k, 0.34, 0.5); puff(p, t + 0.05, 'lowpass', 260, 0.8, 0.12, 0.7 * k, 0.3, 0.5); if (i > 2) { boom(p, t + 0.36, 92, 46, 0.7 * k, 0.16, 0.6); boom(p, t + 0.52, 84, 44, 0.45 * k, 0.14, 0.6); } });
    },
    // on the open walkie-talkie: cloth, nails on plastic
    rustle() { for (let i = 0; i < 9; i++) puff(null, i * 0.23 + rnd(0, 0.12), 'bandpass', rnd(1500, 3200), 3, 0.02, rnd(0.1, 0.3) * A.rustle, rnd(0.05, 0.16), 0.1); },
    // a door behind your back
    slam(at) { const p = spotAt(at), v = A.slam; boom(p, 0, 92, 36, 1.3 * v, 0.42, 1); puff(p, 0, 'lowpass', 1100, 0.7, 0.001, 0.9 * v, 0.1, 0.9); puff(p, 0.07, 'bandpass', 2400, 5, 0.002, 0.25 * v, 0.12, 0.8); },
    // the face in front of the lens: a dull blow, no scream
    face() { boom(null, 0, 66, 27, A.face, 0.9, 0.5); boom(null, 0.03, 130, 52, 0.5 * A.face, 0.3, 0.3); puff(null, 0, 'lowpass', 380, 0.7, 0.002, 0.8 * A.face, 0.2, 0.4); },
    // a line with nobody on it. Returns stop(): cut off, not faded
    line() { const n = noise(), g = gain(0); g.gain.setValueAtTime(0, now()); g.gain.linearRampToValueAtTime(A.line, now() + 0.4); const unplug = play(chain(n, filter('bandpass', 1100, 0.6), g), null, 0); n.start(); return () => { try { n.stop(); } catch {} unplug(); }; },
    // the wardrobe, slowly this time
    creak(at) { const p = spotAt(at), v = A.creak; for (let i = 0; i < 16; i++) puff(p, i * 0.085 + rnd(0, 0.03), 'bandpass', 340 + i * 17 + rnd(-30, 30), 13, 0.012, (0.35 + 0.25 * Math.sin(i * 0.9)) * v, 0.06, 0.5); },
  };
}
