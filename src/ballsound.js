import { T } from './tuning.js';

// Sounds of the ballroom scenes (docs/SCENY.md 14–16), made in code. kit = the building blocks of audio.js, with puff and boom of hallsound.js
export function createBallSound({ now, rnd, osc, filter, gain, chain, play, spotAt, puff, boom }) {
  const A = T.audio.ballroom;
  return {
    // A steel door that does not give: a dull blow, the sheet rings, and the whole empty room answers
    metal(at, hard) {
      const pos = spotAt(at), v = A.metal * hard;
      puff(pos, 0, 'lowpass', 900, 0.8, 0.002, 1.6 * v, 0.12, 1); boom(pos, 0, 104, 46, 1.3 * v, 0.5, 1);
      for (const [f, k, d] of [[212, 0.5, 1.3], [347, 0.36, 1], [563, 0.2, 0.7], [921, 0.1, 0.4]]) boom(pos, 0.003, f * rnd(0.985, 1.015), f * 0.985, k * v, d, 1);
      for (const [t, k, x, z] of [[0.12, 0.4, 24, 9], [0.21, 0.32, 40, 12], [0.33, 0.24, 31.5, 19]]) { const far = spotAt({ x, y: 3, z }); puff(far, t, 'lowpass', 760, 0.7, 0.004, 1.5 * k * v, 0.3, 1.2); boom(far, t, 212, 206, 0.5 * k * v, 0.7, 1); }
      puff(null, 0.2, 'lowpass', 260, 0.6, 0.08, 0.2 * v, 2.4, 0.8);
    },
    // A finger lets go of tight rubber: two short dry squeaks, quiet. Nothing else moves
    squeak(at) {
      const pos = spotAt(at);
      for (const [t, f0, f1, d, k] of [[0, 760, 1240, 0.13, 0.7], [0.19, 980, 1720, 0.24, 1]]) {
        const s = now() + t, o = osc('sawtooth', f0), trem = osc('square', 58), depth = gain(0.4), am = gain(0.6), bp = filter('bandpass', f1 * 1.2, 5), g = gain(0);
        o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + d * 0.7); o.frequency.exponentialRampToValueAtTime(f1 * 0.8, s + d);
        g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(A.squeak * k, s + 0.02); g.gain.setValueAtTime(A.squeak * k, s + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, s + d);
        trem.connect(depth); depth.connect(am.gain); trem.onended = () => { trem.disconnect(); depth.disconnect(); };
        play(chain(o, bp, am, g), at, 0.45, pos);
        for (const q of [o, trem]) { q.start(s); q.stop(s + d + 0.05); }
      }
    },
  };
}
