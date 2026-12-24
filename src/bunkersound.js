import { T } from './tuning.js';

// Sounds of the scenes 29–30 (docs/AKT-2.md), made in code. kit = the building blocks of audio.js, puff and boom of hallsound.js
export function createBunkerSound({ rnd, spotAt, puff, boom }) {
  const A = T.audio.bunker;
  return {
    beat: [0, 0.4, 0.8], // three knocks: yours, and the same three from the other side
    // knuckles on thin boards with nothing behind them. far = through the boards, from over there
    knock(at, far) { const p = spotAt(at), v = A.knock * (far ? 0.8 : 1); for (const t of this.beat) { boom(p, t, far ? 150 : 210, far ? 88 : 120, 0.9 * v, far ? 0.26 : 0.2, far ? 1 : 0.7); puff(p, t, far ? 'lowpass' : 'bandpass', far ? 420 : 900, far ? 0.8 : 2, 0.001, (far ? 0.5 : 0.7) * v, far ? 0.05 : 0.035, far ? 0.9 : 0.5); } },
    // …two boards of the back jump out by a finger's width
    ajar(at) { const p = spotAt(at); puff(p, 0, 'bandpass', 1300, 3, 0.001, 0.5 * A.knock, 0.05, 0.5); puff(p, 0.05, 'bandpass', 700, 6, 0.01, 0.3 * A.knock, 0.12, 0.6); },
    // …and you push them open: wood over concrete
    push(at) { const p = spotAt(at); for (let i = 0; i < 13; i++) puff(p, i * 0.11 + rnd(0, 0.03), 'bandpass', 260 + 22 * i + rnd(-30, 30), 10, 0.015, (0.3 + 0.2 * Math.sin(i * 1.3)) * A.push, 0.08, 0.7); puff(p, 0.1, 'lowpass', 300, 0.8, 0.3, 0.35 * A.push, 0.9, 0.7); },
    // small feet on the parquet above your head, through a ceiling of concrete
    feet(spots, v) { for (const s of spots) { const p = spotAt(s), t = rnd(0, 0.16); boom(p, t, rnd(120, 165), 70, A.feet * v, 0.06, 0.7); puff(p, t, 'lowpass', 520, 0.7, 0.002, 0.7 * A.feet * v, 0.03, 0.6); } },
    paper() { puff(null, 0, 'bandpass', 2600, 1.2, 0.02, 0.16 * A.paper, 0.09, 0.1); puff(null, 0.12, 'bandpass', 3400, 1.5, 0.02, 0.1 * A.paper, 0.07, 0.1); },
    // one step of a grown-up, in heavy shoes, on concrete
    step(at) { const p = spotAt(at), v = A.step; boom(p, 0, 96, 50, 0.9 * v, 0.14, 0.7); puff(p, 0, 'lowpass', 900, 0.8, 0.001, 0.8 * v, 0.05, 0.8); puff(p, 0.09, 'bandpass', 1700, 1.4, 0.02, 0.3 * v, 0.11, 0.7); },
    // the blow: inside your own head, dull, without any ring to it
    blow() { const v = A.blow; boom(null, 0, 82, 26, v, 0.55, 0.15); puff(null, 0, 'lowpass', 520, 0.8, 0.001, 0.9 * v, 0.07, 0.1); boom(null, 0.5, 60, 30, 0.45 * v, 0.4, 0.3); puff(null, 0.52, 'lowpass', 300, 0.8, 0.004, 0.4 * v, 0.2, 0.3); },
    // the tape: it tears, and its loose end beats against the reel a few times
    snap() { const v = A.snap; puff(null, 0, 'highpass', 2600, 0.8, 0.001, v, 0.035, 0.05); puff(null, 0.012, 'bandpass', 1300, 2, 0.001, 0.7 * v, 0.05, 0.05); for (let i = 0; i < 6; i++) puff(null, 0.2 + i * (0.115 + i * 0.012), 'bandpass', 2100, 3, 0.001, (0.36 - i * 0.05) * v, 0.022, 0.05); },
  };
}
