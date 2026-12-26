import { T } from './tuning.js';

// Sounds of the office (docs/PROLOG-BIURO.md), made in code like all the others. kit = the building blocks of audio.js.
export function createOfficeSound({ ctx, now, rnd, noise, filter, gain, osc, chain, env, play, place, makeSpot, makeBus, out }) {
  const A = T.audio.office;
  // a burst of filtered noise: the smallest piece of most of them
  const puff = (pos, at, type, freq, q, attack, peak, decay, wet = 0.04) => { const t = now() + at, n = noise(false), g = gain(0); env(g, t, attack, peak, decay); play(chain(n, filter(type, freq, q), g), pos, wet); n.start(t, rnd(0, 1.2), attack + decay + 0.05); };
  const tone = (pos, at, type, freq, attack, peak, decay, wet = 0.04) => { const t = now() + at, o = osc(type, freq), g = gain(0); env(g, t, attack, peak, decay); play(chain(o, g), pos, wet); o.start(t); o.stop(t + attack + decay + 0.05); };

  // ---------- what goes on all the time: the fluorescent lamp, the radio on the desk ----------
  let bell = null, lamp = null, set = null, crt = null;
  function start(lampAt, radioAt) {
    if (!lamp) {
      const spot = makeSpot(); spot.setRefDistance(1.2);
      lamp = { spot, level: gain(0), src: [osc('sawtooth', 100), osc('square', 200), noise()] };
      chain(lamp.src[0], filter('bandpass', 400, 1.1), gain(0.5), lamp.level); chain(lamp.src[1], filter('bandpass', 1900, 5), gain(0.12), lamp.level); chain(lamp.src[2], filter('bandpass', 5200, 1), gain(0.03), lamp.level);
      lamp.level.connect(spot.getOutput());
      lamp.src.forEach((s) => s.start());
      const rs = makeSpot(); rs.setRefDistance(0.8);
      set = { spot: rs, bus: makeBus(1), level: gain(0), hiss: gain(0.05), src: [noise()], next: 0, bar: 0, mode: 'off', loud: 0.5, talk: [] };
      chain(set.bus, filter('highpass', 260), filter('lowpass', 3400), set.level); // a small speaker
      chain(set.src[0], filter('bandpass', 2600, 0.5), set.hiss, set.bus);
      set.level.connect(rs.getOutput());
      set.src[0].start();
      crt = { level: gain(A.screen * 0.3), src: [osc('sawtooth', 50), osc('sine', 7800), noise()] }; // the monitor: a hum, a thin whine, a fan
      chain(crt.src[0], filter('lowpass', 170), gain(0.5), crt.level); chain(crt.src[1], gain(0.03), crt.level); chain(crt.src[2], filter('bandpass', 700, 0.5), gain(0.12), crt.level);
      crt.level.connect(out); crt.src.forEach((s) => s.start());
    }
    place(lamp.spot, lampAt); place(set.spot, radioAt);
  }
  const screen = (close) => crt?.level.gain.setTargetAtTime(A.screen * (0.3 + 0.7 * close), now(), 0.15); // 0–1: how close the head is
  function stop() { // the office is left: nothing of it stays in the audio graph
    if (!lamp) return;
    hush();
    [...lamp.src, ...set.src, ...crt.src].forEach((s) => { try { s.stop(); } catch {} s.disconnect(); });
    for (const n of [crt.level, lamp.level, set.bus, set.hiss, set.level]) n.disconnect();
    for (const s of [lamp.spot, set.spot]) { s.panner.disconnect(); s.gain.disconnect(); s.parent?.remove(s); }
    lamp = set = crt = null;
  }
  const hum = (level) => lamp?.level.gain.setTargetAtTime(level * A.lamp, now(), 0.02);
  const hush = () => { set.talk.forEach((x) => { try { x.stop(); } catch {} }); set.talk = []; };

  // The radio: 'music' (our own tired little tune for a Friday afternoon), 'low' (only hiss), 'news' (hiss and, without a recording, a murmur), 'off'
  const TUNE = [[57, [64, 67, 72], [76, 0, 74, 72]], [62, [65, 69, 72], [69, 0, 0, 72]], [55, [62, 65, 71], [74, 0, 71, 69]], [60, [64, 67, 71], [67, 0, 0, 0]], [57, [64, 67, 72], [72, 0, 74, 76]], [62, [65, 69, 72], [77, 0, 76, 74]], [55, [62, 65, 71], [71, 0, 74, 71]], [60, [64, 67, 71], [72, 0, 0, 0]]];
  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  function radio(mode) {
    if (!set || set.mode === mode) return;
    set.mode = mode; set.next = 0;
    set.level.gain.setTargetAtTime(mode === 'off' ? 0 : set.loud * A.radio, now(), 0.15);
    set.hiss.gain.setTargetAtTime(mode === 'music' ? 0.05 : 0.09, now(), 0.4);
  }
  function loud(v) { if (!set) return; set.loud = v; if (set.mode !== 'off') set.level.gain.setTargetAtTime(v * A.radio, now(), 0.35); }
  function update() {
    if (!set || set.mode !== 'music') return;
    const t0 = now(), beat = 0.6;
    if (!set.next || set.next < t0 - 1) set.next = t0 + 0.1;
    if (set.next > t0 + 0.6) return;
    const [bass, chord, tune] = TUNE[set.bar++ % TUNE.length], t = set.next;
    const n = (type, m, at, dur, vol) => { const o = osc(type, midi(m)), g = gain(0); env(g, at, 0.012, vol, dur); chain(o, g, set.bus); o.start(at); o.stop(at + dur + 0.05); };
    for (const k of [0, 2.5]) n('triangle', bass - 12, t + k * beat, beat * 1.2, 0.4);
    for (const k of [0.5, 1.5, 3]) for (const m of chord) n('sine', m, t + k * beat, beat * 0.9, 0.09);
    tune.forEach((m, k) => m && n('triangle', m, t + k * beat, beat * 1.3, 0.16));
    for (let k = 0; k < 8; k++) { const s = noise(false), g = gain(0); env(g, t + k * beat * 0.5, 0.002, k % 4 === 2 ? 0.09 : 0.03, k % 4 === 2 ? 0.12 : 0.04); chain(s, filter('highpass', k % 4 === 2 ? 1500 : 5000), g, set.bus); s.start(t + k * beat * 0.5, rnd(0, 1), 0.2); }
    set.next += 4 * beat;
  }
  // somebody talks on the radio (or in the receiver) and there is no recording yet: syllables without words
  function murmur(seconds, voice, pitch = voice === 'set' ? 118 : 205) {
    if (voice !== 'set' && voice !== 'phone') return [];
    const t = now(), n = noise(), v = osc('sawtooth', pitch), bp = filter('bandpass', 700, 2.2), g = gain(0), end = gain(voice === 'set' ? 1.6 : 0.16);
    for (let k = t; k < t + seconds; k += rnd(0.11, 0.24)) { g.gain.setTargetAtTime(Math.random() < 0.16 ? 0.0001 : rnd(0.12, 0.3), k, 0.03); bp.frequency.setTargetAtTime(rnd(420, 1500), k, 0.04); v.frequency.setTargetAtTime(pitch * rnd(0.88, 1.12), k, 0.08); }
    g.gain.setTargetAtTime(0.0001, t + seconds, 0.05);
    const breath = gain(0.35);
    n.connect(breath); breath.connect(bp); n.addEventListener('ended', () => { n.disconnect(); breath.disconnect(); });
    chain(v, bp, g, end);
    if (voice === 'set' && set) end.connect(set.bus); else end.connect(out);
    v.addEventListener('ended', () => end.disconnect());
    for (const x of [n, v]) { x.start(t); x.stop(t + seconds + 0.3); }
    if (set) set.talk = [n, v];
    return [n, v];
  }

  // ---------- one-shot sounds ----------
  return {
    start, stop, hum, radio, loud, update, murmur, get input() { return set?.bus || out; },
    // the wheel on the flint, the flame, the lid
    lighter() { for (const [at, v] of [[0, 0.5], [0.34, 0.6]]) { puff(null, at, 'bandpass', 4300, 1.4, 0.004, v * A.lighter, 0.09); puff(null, at, 'highpass', 6500, 0.7, 0.002, v * 0.5 * A.lighter, 0.03); } puff(null, 0.42, 'lowpass', 900, 0.8, 0.08, 0.35 * A.lighter, 1.3); puff(null, 1.75, 'bandpass', 2300, 3, 0.002, 0.5 * A.lighter, 0.05); tone(null, 1.75, 'sine', 1900, 0.002, 0.1 * A.lighter, 0.06); },
    inhale() { puff(null, 0, 'bandpass', 2100, 1.2, 0.5, 0.07, 0.5); for (let i = 0; i < 9; i++) puff(null, 0.2 + rnd(0, 0.7), 'highpass', 3800, 1, 0.001, rnd(0.02, 0.07), 0.012); },
    exhale() { puff(null, 0, 'bandpass', 780, 0.8, 0.22, 0.24, 1.5); },
    tap() { for (const at of [0, 0.17]) puff(null, at, 'bandpass', 1900, 2.5, 0.001, 0.2, 0.03); },
    paper() { for (let i = 0; i < 5; i++) puff(null, i * 0.09 + rnd(0, 0.04), 'bandpass', rnd(2600, 5200), 0.9, 0.02, rnd(0.08, 0.18), 0.09); },
    noteFalls(pos) { puff(pos, 0, 'bandpass', 4200, 1.5, 0.01, 0.5, 0.12); for (const at of [0.6, 0.95, 1.3]) puff(pos, at, 'bandpass', 1500, 0.7, 0.1, 0.12, 0.2); puff(pos, 1.75, 'bandpass', 2400, 2, 0.002, 0.35, 0.04); },
    tink(pos) { tone(pos, 0, 'triangle', rnd(2300, 2900), 0.001, 0.12 * A.lamp, 0.12); puff(pos, 0, 'highpass', 3000, 1, 0.001, 0.2 * A.lamp, 0.02); },
    click(pos) { puff(pos, 0, 'bandpass', 1700, 3, 0.001, 0.9, 0.03, 0.1); puff(pos, 0.05, 'lowpass', 600, 1, 0.001, 0.5, 0.04, 0.1); },
    cough(pos) { for (const [at, f, d, v] of [[0, 150, 0.2, 1], [0.33, 138, 0.17, 0.8], [0.62, 120, 0.3, 0.5]]) { puff(pos, at, 'bandpass', 900, 0.8, 0.012, v * A.cough, d, 0.12); puff(pos, at, 'bandpass', 2200, 1.2, 0.008, v * 0.4 * A.cough, d * 0.6, 0.1); const t = now() + at, o = osc('sawtooth', f), g = gain(0); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.7, t + d); env(g, t, 0.01, v * 0.5 * A.cough, d); play(chain(o, filter('bandpass', 520, 1.4), g), pos, 0.12); o.start(t); o.stop(t + d + 0.1); } },
    doorOpens(pos) { puff(pos, 0, 'bandpass', 1300, 2.5, 0.002, 0.9, 0.05, 0.12); puff(pos, 0.09, 'lowpass', 500, 1, 0.002, 0.8, 0.08, 0.12); const t = now() + 0.12, o = osc('sawtooth', 70), g = gain(0), bp = filter('bandpass', 1150, 9); o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(120, t + 0.4); env(g, t, 0.1, 0.28, 0.35); play(chain(o, bp, g), pos, 0.12); o.start(t); o.stop(t + 0.55); },
    slam(pos) { tone(pos, 0, 'sine', 82, 0.003, 1.5 * A.door, 0.32, 0.25); puff(pos, 0, 'lowpass', 900, 0.7, 0.002, 1.6 * A.door, 0.2, 0.25); puff(pos, 0, 'bandpass', 2100, 1, 0.001, 0.8 * A.door, 0.06, 0.2); for (const at of [0.05, 0.1, 0.17, 0.27]) { puff(pos, at, 'bandpass', 3400, 6, 0.001, 0.5 * A.door * (1 - at * 2), 0.06, 0.2); tone(pos, at, 'triangle', rnd(2500, 3300), 0.001, 0.09 * A.door, 0.09, 0.2); } }, // the glass in the door rattles
    // a bell with two bowls and a hammer between them
    ring(pos) { const t = now(), len = 1.15, trem = osc('square', 23), depth = gain(0.5), body = gain(0.5), g = gain(0); bell = g; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(A.ring, t + 0.01); g.gain.setValueAtTime(A.ring, t + len); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.7); depth.gain.setValueAtTime(0.5, t); depth.gain.setValueAtTime(0, t + len); chain(trem, depth, body.gain); for (const [f, v] of [[1120, 0.5], [1405, 0.45], [2810, 0.16], [3370, 0.12], [5620, 0.05]]) { const o = osc('sine', f), k = gain(v); chain(o, k, body); body.shared = true; o.start(t); o.stop(t + len + 0.8); if (f === 1120) { chain(body, g); g.oneShot = o; play(g, pos, 0.1); o.addEventListener('ended', () => body.disconnect()); } } trem.start(t); trem.stop(t + len + 0.8); },
    hush() { if (bell) { bell.gain.cancelScheduledValues(now()); bell.gain.setTargetAtTime(0, now(), 0.012); bell = null; } }, // it stops in the middle
    receiver(pos) { if (bell) { const v = bell.gain.value; bell.gain.cancelScheduledValues(now()); bell.gain.setValueAtTime(v, now()); bell.gain.setTargetAtTime(0, now(), 0.02); bell = null; } puff(pos, 0, 'bandpass', 1500, 2, 0.001, 0.8, 0.04); puff(pos, 0.07, 'lowpass', 700, 1, 0.002, 0.7, 0.06); tone(pos, 0.02, 'sine', 1120, 0.001, 0.08, 0.3); },
    busy() { for (let i = 0; i < 4; i++) tone(null, i * 0.7, 'sine', 425, 0.01, 0.05, 0.32, 0); puff(null, -0, 'bandpass', 1700, 3, 0.001, 0.25, 0.04); },
    screen,
    disk() { for (let i = 0; i < 9; i++) puff(null, i * 0.055 + rnd(0, 0.02), 'bandpass', rnd(500, 900), 3, 0.002, rnd(0.05, 0.12), 0.03); }, // it reads a file
    key() { puff(null, 0, 'bandpass', 2300, 2, 0.001, 0.3, 0.025); puff(null, 0.07, 'bandpass', 1500, 2, 0.001, 0.15, 0.03); }, // of the keyboard
    // the dial: plan = [{ n: the number, at: when the finger begins to turn it }] (office.js turns the disc by the same plan); then it rings at the other end until somebody lifts the receiver. again: a shorter call
    dial(pos, plan, again) {
      const D = T.office.dial; let end = 0;
      for (const { n, at, back } of plan) { puff(pos, at, 'bandpass', 1300, 1.5, D.wind * 0.7, 0.2, 0.08); puff(pos, at + D.wind, 'bandpass', 2100, 4, 0.001, 0.35, 0.02); for (let i = 0; i <= n; i++) puff(pos, at + D.wind + 0.04 + i * D.tick, 'bandpass', 2500, 5, 0.001, 0.4, 0.014); end = at + D.wind + back; }
      for (const s of again ? [0.3] : [0.35, 1.75]) { const t = now() + end + s, o = osc('sine', 425), g = gain(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.setValueAtTime(0.05, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 0.74); play(chain(o, g), null, 0); o.start(t); o.stop(t + 0.8); }
      puff(null, end + (again ? 1.2 : 2.6), 'bandpass', 1600, 2, 0.001, 0.3, 0.04, 0);
    },
    // under the black picture at the end: concrete stairs, doors of a car, its engine
    stair() { puff(null, 0, 'bandpass', rnd(600, 900), 1, 0.003, 0.5, 0.07, 0.8); tone(null, 0, 'sine', rnd(85, 110), 0.003, 0.35, 0.08, 0.5); },
    carDoor() { puff(null, 0, 'bandpass', 1900, 2, 0.002, 0.35, 0.03, 0.05); tone(null, 0.03, 'sine', rnd(66, 80), 0.003, 1.1, 0.16, 0.08); puff(null, 0.03, 'lowpass', 700, 0.8, 0.002, 1, 0.11, 0.08); },
    engine(seconds) {
      const t = now(), run = t + 1.25, end = t + seconds, o = osc('sawtooth', 21), o2 = osc('square', 10.5), n = noise(), g = gain(0), wind = gain(0.25), lp = filter('lowpass', 240, 1.2);
      g.gain.setValueAtTime(0, t);
      for (let k = 0; k < 6; k++) { g.gain.linearRampToValueAtTime(0.5, t + k * 0.2 + 0.05); g.gain.linearRampToValueAtTime(0.12, t + k * 0.2 + 0.18); } // the starter turns it over
      g.gain.linearRampToValueAtTime(0.95, run + 0.12); g.gain.linearRampToValueAtTime(0.6, run + 0.6);
      for (const [x, k] of [[o, 1], [o2, 0.5]]) { x.frequency.setValueAtTime(21 * k, t); x.frequency.setValueAtTime(48 * k, run); x.frequency.linearRampToValueAtTime(29 * k, run + 0.7); x.frequency.setValueAtTime(29 * k, end - 2.4); x.frequency.linearRampToValueAtTime(58 * k, end - 0.6); }
      g.gain.setValueAtTime(0.6, end - 2.4); g.gain.linearRampToValueAtTime(0.75, end - 1.7); g.gain.linearRampToValueAtTime(0, end); // and drives away
      n.connect(wind); wind.connect(lp); o2.connect(lp); n.addEventListener('ended', () => { n.disconnect(); wind.disconnect(); o2.disconnect(); });
      play(chain(o, lp, g), null, 0.06);
      for (const x of [o, o2, n]) { x.start(t); x.stop(end + 0.1); }
      set?.talk.push(o, o2, n); // cut off with everything else when the office is left
    },
  };
}
