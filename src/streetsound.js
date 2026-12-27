import { T } from './tuning.js';
import { LAMPS } from './streetmaker.js';

// Sounds of the street (docs/ulica/ULICA-I-PLOT.md ch. 7), made in code like all the others. kit = the building blocks of audio.js.
// Among the flats: snow under everybody's boots, lamps, a TV behind a wall, a dog, a train far away. At the window half of it is left.
// Behind the corner: steps and wind; the dog stops in the middle of a bark. At the gate: wind, tapes, the chain, once a letter that buzzes.
export function createStreetSound({ ctx, now, rnd, noise, filter, gain, osc, chain, env, play: route, place, spotAt, makeSpot, makeBus }) {
  const A = T.audio.street;
  let L = null, half = 1; // the loops, while you are here
  // pos = a point, or a place that is already taken (one sound made of many parts takes one: there are only a few in the pool)
  const play = (node, pos, wet) => route(node, pos, wet, pos?.getOutput ? pos : undefined);
  const puff = (pos, at, type, freq, q, attack, peak, decay, wet = 0.03) => { const t = now() + at, n = noise(false), g = gain(0); env(g, t, attack, peak * half, decay); play(chain(n, filter(type, freq, q), g), pos, wet); n.start(t, rnd(0, 1.2), attack + decay + 0.05); };
  const tone = (pos, at, type, freq, attack, peak, decay, wet = 0.03) => { const t = now() + at, o = osc(type, freq), g = gain(0); env(g, t, attack, peak * half, decay); play(chain(o, g), pos, wet); o.start(t); o.stop(t + attack + decay + 0.05); };

  function start() {
    if (L) return;
    const loop = (ref, level) => { const spot = makeSpot(), g = gain(0); spot.setRefDistance(ref); g.connect(spot.getOutput()); return { spot, g, level, src: [] }; };
    const run = (l, ...rows) => { for (const row of rows) { l.src.push(row[0]); chain(...row, l.g); row[0].start(); } return l; };
    const hum = run(loop(2, A.hum), [osc('sawtooth', 100), filter('bandpass', 300, 1.2), gain(0.7)], [osc('square', 200), filter('bandpass', 1400, 4), gain(0.15)]);
    const tv = run(loop(6, A.tv), [noise(), filter('bandpass', 330, 1.4), gain(0.8)]); // words behind a wall: only their tune
    const word = osc('sawtooth', 120), wg = gain(0.4); tv.src.push(word); chain(word, filter('lowpass', 420), wg, tv.g); word.start();
    place(tv.spot, { x: -19.5, y: 8, z: 6 });
    const roof = place(makeSpot(), { x: 30.3, y: 20, z: 41 }); // the letter on the roof: a place of its own, it buzzes longer than the footsteps leave it one of theirs
    const voice = makeSpot(); voice.setRefDistance(2); const bus = makeBus(1); bus.connect(voice.getOutput());
    L = { hum, tv, roof, word, voice, bus, dog: 3, train: 9, far: [{ x: -70, y: 1, z: 30 }, { x: -90, y: 2, z: -30 }].map((p) => { const s = place(makeSpot(), p); s.setRefDistance(A.far); return s; }), tape: 1, chain: 2, cut: false, say: 0 };
  }
  function stop() { // the street is left: nothing of it stays in the audio graph
    if (!L) return;
    api.buzz(false);
    for (const l of [L.hum, L.tv]) { l.src.forEach((s) => { try { s.stop(); } catch {} s.disconnect(); }); l.g.disconnect(); }
    L.bus.disconnect();
    for (const s of [L.hum.spot, L.tv.spot, L.roof, L.voice, ...L.far]) { s.panner.disconnect(); s.gain.disconnect(); s.parent?.remove(s); }
    L = null; half = 1;
  }
  // one bark: a short rough tone that falls; cut = the last one stops in the middle
  function bark(pos, at, cut) {
    const t = now() + at, d = cut ? 0.07 : 0.2, o = osc('sawtooth', 420), g = gain(0); o.frequency.setValueAtTime(rnd(390, 450), t); o.frequency.exponentialRampToValueAtTime(230, t + 0.2);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(A.dog * half, t + 0.02); if (cut) { g.gain.setValueAtTime(A.dog * half, t + d); g.gain.linearRampToValueAtTime(0.0001, t + d + 0.008); } else g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    play(chain(o, filter('bandpass', 760, 1.3), g), pos, 0.35); o.start(t); o.stop(t + d + 0.06);
    puff(pos, at, 'bandpass', 1100, 1, 0.01, A.dog * 0.5, cut ? 0.05 : 0.12, 0.3);
  }
  function train() { // far behind the flats: a long rumble, wheels over the joints
    const t = now(), len = 11, n = noise(), g = gain(0), pos = L.far[1];
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(A.train * 8 * half, t + 4); g.gain.setValueAtTime(A.train * 8 * half, t + 7); g.gain.linearRampToValueAtTime(0.0001, t + len);
    play(chain(n, filter('lowpass', 170), g), pos, 0.3); n.start(t); n.stop(t + len + 0.1);
    for (let k = 1.5; k < 9.5; k += 0.72) for (const e of [0, 0.13]) puff(pos, k + e, 'bandpass', 420, 2, 0.004, A.train * 5 * Math.sin((k / 11) * Math.PI), 0.06, 0.3);
  }

  const api = {
    start, stop,
    get input() { return L?.bus; },
    // snow under a boot: it is pressed, squeaks and gives way. pos null = your own
    step(from, run = false) {
      const pos = from && spotAt(from);
      const v = (pos ? A.others : A.step) * (run ? 1.3 : 1) * rnd(0.8, 1.1), f = rnd(0.9, 1.15);
      puff(pos, 0, 'lowpass', 520 * f, 0.8, 0.012, v * 0.9, 0.1); puff(pos, 0.01, 'bandpass', 2300 * f, 1.1, 0.02, v * 0.42, 0.13);
      for (let i = 0; i < 4; i++) puff(pos, 0.015 + i * 0.027 + rnd(0, 0.012), 'bandpass', rnd(2600, 4600), 5, 0.003, v * rnd(0.25, 0.6), 0.025); // crystals
      if (pos) return; tone(null, 0.03, 'sine', rnd(660, 760) * f, 0.02, v * 0.018, 0.07);
    },
    bag(from) { const pos = from && spotAt(from); puff(pos, 0, 'lowpass', 260, 0.8, 0.005, 0.9, 0.16); puff(pos, 0.03, 'bandpass', 900, 1, 0.01, 0.35, 0.12); }, // the bag into the snow, or out of it: cloth, something heavy inside
    click(pos) { puff(pos, 0, 'bandpass', 2100, 3, 0.001, 0.7, 0.025); puff(pos, 0.03, 'bandpass', 1200, 2, 0.001, 0.4, 0.03); },
    rattle(from) { const pos = from && spotAt(from); for (let i = 0; i < 9; i++) { const at = i * 0.055 + rnd(0, 0.03); puff(pos, at, 'bandpass', rnd(1700, 3600), 7, 0.001, A.chain * rnd(1, 2.6) * (1 - i / 11), 0.07, 0.08); tone(pos, at, 'triangle', rnd(1300, 2600), 0.001, A.chain * 0.12, 0.14, 0.08); } puff(pos, 0, 'lowpass', 300, 1, 0.004, A.chain * 2, 0.16); },
    snip(from) { const pos = from && spotAt(from); puff(pos, 0, 'bandpass', 1500, 2, 0.001, 0.7, 0.03); puff(pos, 0.05, 'bandpass', 3400, 7, 0.001, 0.8, 0.05); tone(pos, 0.05, 'triangle', 2350, 0.001, 0.09, 0.2); },
    pick(from) { const pos = from && spotAt(from); for (let i = 0; i < 7; i++) puff(pos, i * 0.26 + rnd(0, 0.12), 'bandpass', rnd(2600, 4200), 6, 0.001, rnd(0.2, 0.45), 0.02); },
    hinge(pos) { const t = now(), o = osc('sawtooth', 40), bp = filter('bandpass', 1350, 9), g = gain(0); o.frequency.setValueAtTime(40, t); o.frequency.linearRampToValueAtTime(74, t + 0.7); o.frequency.linearRampToValueAtTime(48, t + 1.5); env(g, t, 0.2, 0.3, 1.4); play(chain(o, bp, g), pos, 0.05); o.start(t); o.stop(t + 1.8); },
    // the mesh is bent back and springs; snow pushed along by the gate; cloth caught on a wire; air through the teeth; somebody comes down from above
    spring(from, k = 1) { const pos = from && spotAt(from); for (let i = 0; i < 7; i++) { const at = i * 0.07 + rnd(0, 0.03), f = rnd(500, 1500); tone(pos, at, 'triangle', f, 0.002, 0.09 * k * (1 - i / 9), 0.35, 0.08); puff(pos, at, 'bandpass', f * 2.4, 9, 0.001, 0.3 * k * (1 - i / 9), 0.09, 0.05); } },
    scrape(from, seconds = 0.6) { const pos = from && spotAt(from); puff(pos, 0, 'lowpass', 620, 0.8, seconds * 0.4, 0.5, seconds * 0.6); puff(pos, 0.05, 'bandpass', 2400, 1, seconds * 0.5, 0.2, seconds * 0.5); },
    tear(from) { const pos = from && spotAt(from); for (let i = 0; i < 6; i++) puff(pos, i * 0.035, 'bandpass', rnd(1500, 2600), 2.5, 0.003, 0.35, 0.03); },
    gasp(from) { const pos = from && spotAt(from); puff(pos, 0, 'highpass', 3600, 0.8, 0.14, 0.4, 0.12); puff(pos, 0.02, 'bandpass', 1900, 2, 0.12, 0.22, 0.1); },
    land(from) { const pos = from && spotAt(from), v = pos ? 1 : 0.7; puff(pos, 0, 'lowpass', 190, 0.9, 0.004, v * 1.5, 0.18); puff(pos, 0.01, 'lowpass', 700, 0.8, 0.01, v * 0.9, 0.16); for (let i = 0; i < 6; i++) puff(pos, 0.02 + i * 0.03, 'bandpass', rnd(2400, 4400), 4, 0.003, v * rnd(0.2, 0.5), 0.03); },
    hiss(from) { puff(from && spotAt(from), 0, 'highpass', 4200, 0.8, 0.01, 0.25, 0.4); }, // a cigarette in the snow
    // the letter on the roof: on = it buzzes, from above; off with a crack, or it only dies away
    buzz(on, crack) {
      const pos = { x: 30.3, y: 20, z: 41 }, t = now();
      if (L?.buzz) { const { g, src } = L.buzz; L.buzz = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, crack ? 0.004 : 0.15); src.forEach((s) => s.stop(t + 0.8)); if (crack) { puff(pos, 0, 'highpass', 2600, 1, 0.001, A.sign * 9, 0.03, 0.2); puff(pos, 0.02, 'bandpass', 900, 1.5, 0.001, A.sign * 7, 0.07, 0.25); for (let i = 0; i < 3; i++) puff(pos, 0.09 + i * rnd(0.05, 0.12), 'highpass', 5200, 1, 0.001, A.sign * 2, 0.015, 0.2); } }
      if (!on || !L) return;
      const g = gain(0), a = osc('sawtooth', 100), b = osc('square', 50), n = noise(), fa = filter('bandpass', 1500, 0.7), fb = filter('lowpass', 420), fn = filter('bandpass', 5200, 2), s = gain(0.12);
      chain(a, fa, g); chain(b, fb, g); chain(n, fn, s, g); for (let k = 0; k < 40; k++) g.gain.setTargetAtTime(Math.random() < 0.22 ? A.sign * 0.15 : A.sign * rnd(0.7, 1.1) * Math.min(1, 0.4 + k * 0.15), t + k * 0.2 + rnd(0, 0.1), 0.012); // it stutters
      play(g, pos, 0.12, L.roof); for (const x of [a, b, n]) { x.start(t); x.stop(t + 12); } L.buzz = { g, src: [a, b, n] };
    },
    laugh(who) { const pos = who && spotAt({ x: who.x, y: 1.55, z: who.z }); for (const [at, v] of [[0, 1], [0.19, 0.8], [0.36, 0.55]]) { puff(pos, at, 'bandpass', 1250, 1.4, 0.015, 0.4 * v, 0.1); tone(pos, at, 'triangle', 235 - at * 60, 0.015, 0.16 * v, 0.1); } }, // a short one, through the nose
    // somebody talks and there is no recording yet: a voice without words, from where they walk
    murmur(seconds, pitch = 160, to = L?.bus) { // pitch 0 = a whisper: breath without a voice
      if (!to) return [];
      const t = now(), v = osc('sawtooth', pitch), n = noise(), f1 = filter('bandpass', 560, 2.4), f2 = filter('bandpass', 1500, 3), g = gain(0), breath = gain(pitch ? 0.22 : 0.9), lift = gain(0.45);
      for (let k = t; k < t + seconds - 0.25; k += rnd(0.12, 0.23)) { g.gain.setTargetAtTime(Math.random() < 0.15 ? 0.0001 : rnd(0.5, 1) * A.voice, k, 0.03); f1.frequency.setTargetAtTime(rnd(380, 820), k, 0.04); f2.frequency.setTargetAtTime(rnd(1000, 2300), k, 0.04); v.frequency.setTargetAtTime(pitch * rnd(0.9, 1.14) * (1 - ((k - t) / seconds) * 0.12), k, 0.07); }
      g.gain.setTargetAtTime(0.0001, t + seconds - 0.2, 0.05);
      v.connect(f1); v.connect(f2); n.connect(breath); breath.connect(f2); f2.connect(lift); lift.connect(g); f1.connect(g); g.connect(to);
      v.addEventListener('ended', () => [v, n, breath, f1, f2, lift, g].forEach((x) => x.disconnect()));
      for (const x of [v, n]) { x.start(t); x.stop(t + seconds + 0.2); }
      return [v, n];
    },
    get level() { return half; },
    state: () => L && { dog: L.dog, cut: L.cut, half, tv: L.tv.g.gain.value }, // tests
    update(dt, { way, quiet, gate, mouth }) {
      if (!L || !dt) return;
      half = quiet; const t = now(), to = (g, v) => g.gain.setTargetAtTime(v, t, 0.25), flats = way < 60 ? 1 : Math.max(0, 1 - (way - 60) / 8);
      const ear = L.voice.listener.parent.position; // the camera
      const near = LAMPS.filter((l) => l.on).sort((a, b) => Math.hypot(a.hx - ear.x, a.hz - ear.z) - Math.hypot(b.hx - ear.x, b.hz - ear.z))[0];
      place(L.hum.spot, { x: near.hx, y: 5.5, z: near.hz }); to(L.hum.g, gate ? 0 : L.hum.level * half * 6);
      to(L.tv.g, L.tv.level * flats * half * 5);
      if ((L.say -= dt) <= 0) { L.say = rnd(0.12, 0.35); L.word.frequency.setTargetAtTime(rnd(95, 170), t, 0.05); }
      if (mouth) place(L.voice, mouth);
      // the dog, until the corner. Then it stops, once and for good
      const DOG = L.far[0];
      if (!L.cut && way < 58 && (L.dog -= dt) <= 0) { L.dog = rnd(6, 13); for (let i = 0, n = 2 + ((Math.random() * 3) | 0); i < n; i++) bark(DOG, i * rnd(0.36, 0.5)); }
      if (!L.cut && way >= 58) { L.cut = true; if (way < 70) { bark(DOG, 0); bark(DOG, 0.42); bark(DOG, 0.86, true); } }
      if (way < 50 && (L.train -= dt) <= 0) { L.train = 70; train(); }
      // the tapes and the chain on the wind
      if (way > 90) {
        if ((L.tape -= dt) <= 0) { L.tape = rnd(0.5, 2.6); const pos = spotAt({ x: rnd(29, 34), y: 1.5, z: 56 }); for (let i = 0, n = 3 + ((Math.random() * 6) | 0); i < n; i++) puff(pos, i * rnd(0.05, 0.09), 'bandpass', rnd(900, 2300), 1.2, 0.006, A.tapes * rnd(0.5, 1.4), 0.05); }
        if ((L.chain -= dt) <= 0) { L.chain = rnd(2.5, 7); const pos = spotAt({ x: 31.5, y: 1.1, z: 56 }); for (let i = 0; i < 3; i++) { const at = i * rnd(0.08, 0.2); puff(pos, at, 'bandpass', rnd(2600, 4200), 9, 0.001, A.chain * rnd(0.6, 1.5), 0.06, 0.06); tone(pos, at, 'triangle', rnd(1900, 3100), 0.001, A.chain * 0.1, 0.2, 0.06); } }
      }
    },
  };
  return api;
}
