import { T } from './tuning.js';

// Sounds of the scenes 17–23 (docs/AKT-2.md), made in code. kit = the building blocks of audio.js, with puff and boom of hallsound.js
export function createKidsSound({ now, rnd, osc, filter, gain, chain, play, place, makeSpot, spotAt, puff, boom }) {
  const A = T.audio.kids;
  // One syllable of a child's voice: two formants over a thin reedy tone. f = [pitch at its start, middle, end] in Hz, vowel = [first, second formant]
  function voice(pos, at, f, long, v, vowel, dull, wet = 0.5) {
    const s = now() + at, o = osc('sawtooth', f[0]), wave = osc('sine', rnd(5.2, 6.6)), depth = gain(f[1] * 0.018), a = filter('bandpass', vowel[0], 5), b = filter('bandpass', vowel[1], 8), low = filter('lowpass', dull), g = gain(0), sum = gain(1), hi = gain(0.5);
    o.frequency.setValueAtTime(f[0], s); o.frequency.linearRampToValueAtTime(f[1], s + long * 0.35); o.frequency.exponentialRampToValueAtTime(f[2], s + long);
    wave.connect(depth); depth.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(v, s + Math.min(0.05, long * 0.3)); g.gain.setValueAtTime(v, s + long * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, s + long);
    o.connect(b); b.connect(hi); hi.connect(sum);
    play(chain(o, a, sum, low, g), pos, wet, pos); // o unhooks this row when it ends…
    o.addEventListener('ended', () => [wave, depth, b, hi].forEach((n) => n.disconnect())); // …and here the rest
    for (const q of [o, wave]) { q.start(s); q.stop(s + long + 0.05); }
    puff(null, at, 'bandpass', vowel[1], 3, 0.02, v * 0.05, long * 0.7, 0.2); // breath in it
  }
  let wait = 0, sobs = 0;
  return {
    voice, // for fallsound.js
    // A child cries quietly: now and then a longer moan, short sobs, a wet breath drawn in. v = how loud (0 = not at all), at = from where, open 0 (through a wall) … 1 (right here)
    cry(dt, v, at, open) {
      if (!v) { wait = 0; return; }
      if ((wait -= dt) > 0) return;
      const k = v * A.cry, pos = spotAt(at), dull = 700 + 2600 * open, p = rnd(395, 450); sobs++;
      if (Math.random() < 0.45) { voice(pos, 0, [p * 0.94, p * 1.16, p * 0.78], rnd(0.8, 1.25), k, [620, 1500], dull); wait = rnd(1.7, 2.5); } // a moan that sinks
      else { const n = 3 + ((Math.random() * 3) | 0); let t = 0; for (let i = 0; i < n; i++) { voice(pos, t, [p * (1.12 - i * 0.05), p * (1.06 - i * 0.05), p * (0.9 - i * 0.05)], rnd(0.11, 0.17), k * (1 - i * 0.13), [700, 1650], dull); t += rnd(0.19, 0.27); } wait = t + rnd(0.9, 1.6); }
      for (const [t, f] of [[wait - 0.62, 1900], [wait - 0.5, 2300]]) puff(at, t, 'bandpass', f, 1.6, 0.12, 0.3 * k * (0.3 + open), 0.08, 0.4); // and in again, through the nose
    },
    // The same voice, and the same breath: it is laughing. Quiet, it has all the time in the world
    laugh(at, seconds, loud = 1) { // at = null: in your ear, over the walkie-talkie
      const pos = at && spotAt(at), k = A.laugh * loud; let t = 0.15;
      while (t < seconds - 0.6) { const p = rnd(430, 480), n = 4 + ((Math.random() * 3) | 0); for (let i = 0; i < n && t < seconds - 0.2; i++) { voice(pos, t, [p * (1.02 + i * 0.03), p * (1.2 - i * 0.02), p * (0.98 - i * 0.02)], 0.1, k * (0.7 + 0.3 * Math.sin((i / n) * 3.14)), [480, 2300], 3600); t += rnd(0.135, 0.165); } t += rnd(0.35, 0.7); }
    },
    // one step of small bare feet that run: light, on a hard floor, never two alike
    foot(at, loud) { const pos = spotAt(at), v = loud * rnd(0.8, 1.15); boom(pos, 0, 150, 82, 0.5 * v, 0.07, 0.6); puff(pos, 0, 'lowpass', 900, 0.8, 0.002, 0.6 * v, 0.05, 0.6); puff(pos, 0.012, 'bandpass', 2300, 1.5, 0.003, 0.2 * v, 0.035, 0.5); },
    // all the torches at once: a dry click, and nothing
    click() { puff(null, 0, 'highpass', 3200, 1, 0.001, 0.35 * A.click, 0.012, 0.1); boom(null, 0, 240, 180, 0.12 * A.click, 0.03, 0.1); },
    // the doors of an old lift
    doors(at, seconds) { const pos = spotAt(at), v = A.lift; for (let t = 0; t < seconds; t += 0.09) puff(pos, t, 'bandpass', rnd(260, 420), 2, 0.03, 0.3 * v, 0.1, 0.5); puff(pos, 0, 'bandpass', 1900, 9, 0.004, 0.35 * v, 0.1, 0.5); boom(pos, seconds, 96, 52, 0.9 * v, 0.3, 0.6); puff(pos, seconds, 'lowpass', 700, 0.8, 0.003, 0.7 * v, 0.09, 0.6); },
    // on its way: the motor somewhere under the roof, a place of its own (it lasts). Returns stop()
    ride(at, seconds = 90) {
      const s = now(), pos = place(makeSpot(), at), o = osc('sawtooth', 52), o2 = osc('triangle', 104.6), low = filter('lowpass', 320, 1), g = gain(0);
      g.gain.setValueAtTime(0.0001, s); g.gain.linearRampToValueAtTime(0.3 * A.lift, s + 0.7); 
      o.frequency.setValueAtTime(30, s); o.frequency.linearRampToValueAtTime(52, s + 0.8);
      o2.connect(low); play(chain(o, low, g), pos, 0.5, pos); o2.onended = () => { o2.disconnect(); pos.panner.disconnect(); pos.gain.disconnect(); pos.parent?.remove(pos); };
      for (const q of [o, o2]) { q.start(s); q.stop(s + seconds); }
      return () => { g.gain.cancelScheduledValues(now()); g.gain.setValueAtTime(0, now()); for (const q of [o, o2]) q.stop(now() + 0.05); };
    },
    // it stops between two floors: a blow far away in the shaft, steel against steel, a long nothing
    stop(at) { const pos = spotAt(at), v = A.lift; boom(pos, 0, 70, 30, 1.3 * v, 0.7, 1); puff(pos, 0, 'lowpass', 500, 0.8, 0.003, 1.1 * v, 0.2, 1); for (let i = 0; i < 12; i++) puff(pos, 0.1 + i * 0.06, 'bandpass', 900 - i * 38 + rnd(-40, 40), 11, 0.02, (0.55 - i * 0.03) * v, 0.09, 1); boom(pos, 0.95, 52, 34, 0.6 * v, 0.9, 1); },
    get sobs() { return sobs; }, // tests
  };
}
