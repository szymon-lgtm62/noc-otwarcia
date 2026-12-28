import { T } from './tuning.js';

// Sounds of the entrance hall (docs/AKT-1.md ch. 1–4), made in code like all the others. kit = the building blocks of audio.js.
export function createHallSound({ file, ctx, now, rnd, noise, filter, gain, osc, chain, env, play: route, place, spotAt, makeSpot, makeBus, reverb }) {
  const A = T.audio.hall;
  const play = (node, pos, wet) => route(node, pos, wet, pos?.getOutput ? pos : undefined);
  const puff = (pos, at, type, freq, q, attack, peak, decay, wet = 0.4) => { const t = now() + at, n = noise(false), g = gain(0); env(g, t, attack, peak, decay); play(chain(n, filter(type, freq, q), g), pos, wet); n.start(t, rnd(0, 0.4), attack + decay + 0.05); };
  // a tone that sinks: the body of something big and heavy
  const boom = (pos, at, from, to, peak, decay, wet = 0.4) => { const t = now() + at, o = osc('sine', from), g = gain(0); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + decay * 0.7); env(g, t, 0.003, peak, decay); play(chain(o, g), pos, wet); o.start(t); o.stop(t + decay + 0.1); };

  // ---------- the tune of the tape recorder: ours, no words. It comes back later from behind the gates (docs/AKT-1.md ch. 7) ----------
  // [note (0 = a rest), beats]: a child's skipping tune, two notes rocking like a swing, and at the end of each half one wrong step down
  const TUNE = [[76, 1], [72, 1], [76, 1], [72, 1], [77, 1], [74, 1], [71, 2], [76, 1], [72, 1], [76, 1], [72, 1], [75, 1], [71, 1], [69, 2], [0, 1]], BEAT = 0.34;
  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  // pos = where it plays from. volume 0–1; near = metres up to which it is at full strength (small = a toy on the counter, big = fills the hall);
  // detune = cents off (the tape is old: it also wavers, wobble); muffle = 0 clear … 1 behind a heavy door; pace = how many times slower; seconds = when it is cut off (left out: once through).
  // Returns stop(); stop.lasts = its seconds, stop.tune(volume, muffle, echo) = as you come closer (echo: how much of the big room is in it), stop.sounding(t) = t seconds after it began: is that in the middle of a note?
  function song(pos, { volume = 1, near = 1.5, detune = -35, wobble = 22, muffle = 0, pace = 1, seconds = TUNE.reduce((a, [, b]) => a + b, 0) * BEAT * pace } = {}) {
    const notes = [], beat = BEAT * pace, cut = (m) => 4200 * (1 - m) ** 2 + 260;
    const t0 = now() + 0.12, end = t0 + seconds, spot = place(makeSpot(), pos), bus = makeBus(0), low = filter('lowpass', cut(muffle)), high = filter('highpass', 260 * (1 - muffle) + 60), wet = 0.25 + muffle * 0.7;
    spot.setRefDistance(near);
    const live = gain(1), echo = gain(wet), unplug = route(chain(bus, live, high, low), pos, 0, spot), v = volume * A.song; chain(low, echo, reverb);
    bus.gain.setValueAtTime(0, t0); bus.gain.linearRampToValueAtTime(v, t0 + 0.06); bus.gain.setValueAtTime(v, end - 0.05); bus.gain.linearRampToValueAtTime(0, end);
    const slow = osc('sine', 0.7), quick = osc('sine', 6.3), depth = gain(wobble), flutter = gain(wobble * 0.25), pitch = [slow, quick]; chain(slow, depth); chain(quick, flutter);
    for (let t = t0, i = 0; t < end; i++) {
      const [m, b] = TUNE[i % TUNE.length], long = b * beat;
      if (m) notes.push([t - t0, t - t0 + long]);
      if (m) for (const [type, k, loud, last] of [['triangle', 1, 0.5, 1], ['sine', 2, 0.16, 0.8], ['sine', 5.02, 0.05, 0.25]]) { // a thin voice, "la", with the ring of a toy in it
        const o = osc(type, midi(m) * k), g = gain(0); o.detune.value = detune; depth.connect(o.detune); flutter.connect(o.detune);
        if (k === 1) { o.frequency.setValueAtTime(midi(m) * 0.955, t); o.frequency.exponentialRampToValueAtTime(midi(m), t + 0.07); } // slides up to the note as children do
        env(g, t, 0.02, loud, (long + 0.12) * last); chain(o, g, bus); o.start(t); o.stop(t + long + 0.3); pitch.push(o);
      }
      t += long;
    }
    const hiss = noise(), hg = gain(0.05 * (1 - muffle)); chain(hiss, filter('highpass', 2600), hg, bus); // the tape itself
    for (const s of [slow, quick, hiss]) { s.start(t0); s.stop(end + 0.1); }
    hiss.addEventListener('ended', () => { unplug(); [bus, live, high, echo, depth, flutter, spot.panner, spot.gain].forEach((n) => n.disconnect()); spot.parent?.remove(spot); });
    const stop = () => { bus.gain.cancelScheduledValues(now()); bus.gain.setTargetAtTime(0, now(), 0.01); pitch.concat(hiss).forEach((s) => { try { s.stop(now() + 0.08); } catch {} }); };
    return Object.assign(stop, { spot, lasts: seconds, tune(v2, m, e) { if (e !== undefined) echo.gain.setTargetAtTime(e, now(), 0.3); live.gain.setTargetAtTime(v2 / volume, now(), 0.3); low.frequency.setTargetAtTime(cut(m), now(), 0.3); }, sounding: (at) => notes.some(([a, b]) => at > a + 0.2 && at < b - 0.1) });
  }

  // people beside you: one place for the voice, wherever the one who speaks is
  let voice = null;
  return {
    song, puff, boom,
    get input() { if (!voice) { voice = makeSpot(); voice.setRefDistance(2); voice.bus = makeBus(A.voice / T.audio.street.voice); voice.bus.connect(voice.getOutput()); } return voice.bus; },
    mouth(pos) { if (voice) place(voice, pos); },
    // The front door slams: one blow. Two heavy leaves into the frame, the lock falls to, the empty hall answers; then nothing
    bang(at) {
      const pos = spotAt(at), v = A.bang;
      if (file('drzwi-huk', at, { wet: 1.1, spot: pos })) { boom(pos, 0.3, 90, 36, 1.3 * v, 0.6, 1); puff(null, 0.46, 'lowpass', 240, 0.6, 0.06, 0.22 * v, 2.6, 0.8); return; } // the recording: a rattle, then the blow after 0.3 s; under it our weight and the building that hums on
      puff(pos, 0, 'lowpass', 3200, 0.7, 0.001, 1.5 * v, 0.07, 0.9); // wood meets wood
      puff(pos, 0, 'lowpass', 420, 0.8, 0.002, 2.2 * v, 0.34, 1.3); boom(pos, 0, 96, 38, 1.5 * v, 0.6, 1); boom(pos, 0.004, 171, 120, 0.5 * v, 0.22, 0.8);
      puff(pos, 0.012, 'bandpass', 2700, 5, 0.001, 0.8 * v, 0.05, 0.6); puff(pos, 0.055, 'bandpass', 1700, 6, 0.001, 0.45 * v, 0.06, 0.6); // the bolt
      const far = [[0.105, 0.42, { x: 31.5, y: 3, z: 20 }], [0.19, 0.26, { x: 22, y: 4, z: 28 }], [0.29, 0.16, { x: 40, y: 7, z: 30 }]]; // from the gates, from the walls, from under the roof
      for (const [t, k, p] of far) { const s = spotAt(p); puff(s, t, 'lowpass', 900, 0.7, 0.004, 1.8 * k * v, 0.28, 1.2); boom(s, t, 88, 44, k * v, 0.4, 1); }
      puff(null, 0.16, 'lowpass', 240, 0.6, 0.06, 0.22 * v, 2.6, 0.8); // the building hums on for a moment
    },
    // A shoulder against the door: dull, no echo to speak of; the leaves jump in the lock
    blow(at) {
      const pos = spotAt(at), v = A.blow;
      puff(pos, 0, 'lowpass', 520, 0.8, 0.003, 1.9 * v, 0.17, 0.6); boom(pos, 0, 120, 52, 1.2 * v, 0.26, 0.6); puff(pos, 0.004, 'bandpass', 300, 1.2, 0.008, 0.9 * v, 0.12, 0.2);
      for (const [t, k] of [[0.03, 0.7], [0.075, 0.4], [0.14, 0.22]]) { puff(pos, t, 'bandpass', rnd(1500, 2100), 6, 0.001, k * v, 0.045, 0.4); puff(pos, t + 0.008, 'lowpass', 700, 1, 0.002, k * 0.6 * v, 0.06, 0.4); }
      puff(pos, 0.12, 'bandpass', 4200, 1, 0.12, 0.07 * v, 0.7, 0.1); // dust and plaster come down
    },
    // the second blow: wood gives, splinters
    splinter(at) { const pos = spotAt(at), v = A.crack; this.blow(at); for (const [t, k, f] of [[0.012, 1, 1500], [0.05, 0.7, 2300], [0.13, 0.45, 1150], [0.21, 0.25, 1900]]) { puff(pos, t, 'bandpass', f, 2.2, 0.001, 1.5 * k * v, 0.04, 0.5); puff(pos, t, 'highpass', 3200, 0.8, 0.001, 0.4 * k * v, 0.018, 0.3); } puff(pos, 0.3, 'bandpass', 420, 9, 0.12, 0.5 * v, 0.6, 0.4); },
    // the third: one loud crack, as if everything had come off. After it: nothing
    burst(at) { const pos = spotAt(at), v = A.crack; this.blow(at); puff(pos, 0.006, 'highpass', 900, 0.7, 0.0006, 2.4 * v, 0.035, 1.1); puff(pos, 0.008, 'bandpass', 1300, 1.4, 0.001, 2.6 * v, 0.09, 1); boom(pos, 0.006, 210, 90, 0.9 * v, 0.16, 0.8); for (let i = 0; i < 6; i++) puff(pos, 0.09 + i * i * 0.028, 'bandpass', rnd(900, 2600), 4, 0.001, (0.6 - i * 0.08) * v, 0.03, 0.5); },
    // …and the leaves fall back into the lock
    settle(at) { const pos = spotAt(at); puff(pos, 0, 'bandpass', 310, 9, 0.2, 0.5, 0.5, 0.5); puff(pos, 0.62, 'lowpass', 600, 0.9, 0.003, 0.9, 0.12, 0.6); puff(pos, 0.63, 'bandpass', 1900, 6, 0.001, 0.35, 0.05, 0.5); },
    // you pull at the handle: twice, metal on metal, the bolt holds. pulls = when each pull comes, as in the recording
    pulls: [0.04, 0.27, 0.46, 0.64, 1.38, 1.56, 1.68],
    tug(at) {
      if (file('zamkniete-drzwi', at, { wet: 0.5 })) return;
      const pos = spotAt(at), v = A.tug;
      for (const t of [0, 0.42, 0.6, 1.34, 1.64]) { puff(pos, t, 'bandpass', rnd(1900, 2400), 7, 0.001, 0.8 * v, 0.05, 0.4); puff(pos, t + 0.05, 'lowpass', 640, 1, 0.003, 1.1 * v, 0.09, 0.5); boom(pos, t + 0.05, 130, 84, 0.5 * v, 0.12, 0.5); }
    },
    bag(at) { const pos = spotAt(at); puff(pos, 0, 'lowpass', 330, 0.8, 0.004, 1.3, 0.16, 0.5); boom(pos, 0, 105, 62, 0.8, 0.2, 0.4); puff(pos, 0.03, 'bandpass', 2400, 3, 0.002, 0.14, 0.07, 0.3); }, // the bag onto the counter: dull and heavy, something metal inside
    thump(at) { const pos = spotAt(at); puff(pos, 0, 'lowpass', 700, 0.8, 0.003, 0.5, 0.07, 0.2); }, // a small thing is put on the counter
    key(at) { const pos = spotAt(at); puff(pos, 0, 'bandpass', 1900, 3, 0.001, 0.9, 0.03, 0.1); puff(pos, 0.035, 'lowpass', 900, 1, 0.001, 0.6, 0.04, 0.1); }, // a key of the tape recorder
    shake(at) { const pos = spotAt(at); for (let i = 0; i < 6; i++) puff(pos, i * 0.095 + rnd(0, 0.02), 'bandpass', rnd(3000, 3800), 9, 0.001, 1.5 * A.spray, 0.03, 0.2); }, // the little ball in the can
    hiss(at, seconds) { // one stroke of paint
      const pos = spotAt(at), t = now(), n = noise(), g = gain(0); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(A.spray, t + 0.03); g.gain.setValueAtTime(A.spray * 0.85, t + seconds - 0.06); g.gain.linearRampToValueAtTime(0.0001, t + seconds);
      play(chain(n, filter('highpass', 2400), filter('peaking', 6200, 0.8), g), pos, 0.25); n.start(t); n.stop(t + seconds + 0.05);
    },
  };
}
