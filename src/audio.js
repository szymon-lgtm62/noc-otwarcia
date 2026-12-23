import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { createOfficeSound } from './officesound.js';
import { createStreetSound } from './streetsound.js';
import { createHallSound } from './hallsound.js';
import { createCellarSound } from './cellarsound.js';
import { createFearSound } from './fearsound.js';
import { createBallSound } from './ballsound.js';

// All sound is synthesised with Web Audio (no files, no licences).
// Positional sounds go through THREE.PositionalAudio panners; one shared reverb gives the hotel its size.
export function createAudio(camera, scene) {
  const listener = new THREE.AudioListener();
  camera.add(listener);
  const ctx = listener.context;
  listener.setMasterVolume(T.audio.master);
  const out = listener.getInput();
  const now = () => ctx.currentTime;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- building blocks ----------
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  noiseBuf.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  const noise = (loop = true) => Object.assign(ctx.createBufferSource(), { buffer: noiseBuf, loop });
  const filter = (type, freq, q = 1) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  };
  const gain = (v = 1) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const makeBus = (v) => Object.assign(gain(v), { shared: true }); // many sounds feed it: never unhooked when one of them ends
  const osc = (type, freq) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; return o; };
  // Connect nodes in a row. A one-shot sound (the row starts with a source that ends) unhooks itself when it ends,
  // so phones can free it (iPhone keeps finished nodes in the audio graph otherwise). The last node may be
  // a bus (shared) and stays; otherwise play() unhooks it too, as the sound's own output.
  const chain = (...n) => {
    for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]);
    const last = n[n.length - 1];
    if (typeof n[0].start === 'function') {
      n[0].addEventListener('ended', () => n.slice(0, -1).forEach((x) => x.disconnect()));
      if (!last.shared) last.oneShot = n[0];
    }
    return last;
  };
  // Percussive envelope on a gain node
  const env = (g, t, attack, peak, decay) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  };

  // Shared reverb: 2.2 s of decaying noise
  const reverb = ctx.createConvolver();
  const len = ctx.sampleRate * 1.6, ir = ctx.createBuffer(2, len, ctx.sampleRate); // shorter = cheaper on phones
  for (let ch = 0; ch < 2; ch++) ir.getChannelData(ch).forEach((_, i, d) => (d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3));
  reverb.buffer = ir;
  chain(reverb, gain(0.4), out);

  // Positional emitters (THREE.PositionalAudio = panner that follows a 3D position)
  const makeSpot = () => {
    const pa = new THREE.PositionalAudio(listener);
    pa.hasPlaybackControl = false; // we feed raw nodes, never .play(): without this three never updates the panner position
    pa.setRefDistance(1.5);
    pa.setRolloffFactor(1.3);
    pa.panner.panningModel = 'HRTF';
    scene.add(pa);
    return pa;
  };
  const pool = Array.from({ length: 6 }, makeSpot);
  let poolIndex = 0;
  // Route a sound node to a position (or straight to the ears) with some reverb
  const place = (spot, pos) => {
    // a sound from another floor comes from further away than it is: quieter, through the ceiling
    // ponytail: distance only; add a low-pass filter here if floors still get mixed up
    const ear = camera.position.y, dy = (pos.y ?? ear) - ear, y = Math.abs(dy) > 2.5 ? ear + dy * 3 : ear + dy;
    spot.position.set(pos.x, y, pos.z);
    const t = now(), p = spot.panner; // set the panner right away so a reused spot doesn't glide
    p.positionX.setValueAtTime(pos.x, t); p.positionY.setValueAtTime(y, t); p.positionZ.setValueAtTime(pos.z, t);
    return spot;
  };
  const spotAt = (pos) => place(pool[poolIndex++ % pool.length], pos);
  // Returns unplug(): it runs by itself when a one-shot sound ends; music and other buses call it themselves
  function play(node, pos, wet = 0.3, spot) {
    if (pos) node.connect((spot || spotAt(pos)).getOutput());
    else node.connect(out);
    const w = wet ? gain(wet) : null;
    if (w) chain(node, w, reverb);
    const unplug = () => { node.disconnect(); w?.disconnect(); };
    node.oneShot?.addEventListener('ended', unplug);
    return unplug;
  }
  // Anchor before a ramp (older WebKit ramps from time 0 otherwise)
  const ramp = (param, v, t, exp) => { param.setValueAtTime(param.value, now()); exp ? param.exponentialRampToValueAtTime(v, t) : param.linearRampToValueAtTime(v, t); };

  // ---------- ambience: wind + sea outside ----------
  const amb = gain(0);
  amb.connect(out);
  const outdoor = filter('lowpass', 3500); // closes away from the open front door
  outdoor.connect(amb);
  const sources = [];
  {
    const wind = noise(), bp = filter('bandpass', 500, 0.8), wg = gain(0.5);
    const lfo = osc('sine', 0.07), lfoG = gain(260), lfo2 = osc('sine', 0.13), lfo2G = gain(0.3);
    chain(lfo, lfoG, bp.frequency);
    chain(lfo2, lfo2G, wg.gain);
    chain(wind, bp, wg, outdoor);
    const sea = noise(), lp = filter('lowpass', 320), sg = gain(0.45), wave = osc('sine', 0.11), waveG = gain(0.35);
    chain(wave, waveG, sg.gain);
    chain(sea, lp, sg, outdoor);
    sources.push(wind, lfo, lfo2, sea, wave);
  }

  let paused = false, unlocked = false, started = false, ambLevel = 1, silentUntil = 0, nextCreak = 8;
  const ambNow = () => (street ? T.audio.street.wind * streetSound.level : indoors ? T.audio.office.outside : hushed || lulled ? T.audio.hush : 1) * ambLevel * T.audio.ambience;
  const setAmb = (v, seconds) => { amb.gain.cancelScheduledValues(now()); amb.gain.setTargetAtTime(v, now(), seconds / 3); };

  // ---------- one-shot sounds ----------
  function creak(pos) {
    const t = now(), dur = rnd(0.6, 1.5);
    const o = osc('sawtooth', rnd(22, 45)); // stick-slip pulses...
    ramp(o.frequency, rnd(10, 40), t + dur);
    const bp = filter('bandpass', rnd(450, 900), 7); // ...through a wooden resonance
    ramp(bp.frequency, rnd(350, 1000), t + dur);
    const g = gain(0);
    env(g, t, 0.15, 0.5, dur);
    play(chain(o, bp, g), pos, 0.5);
    o.start(t);
    o.stop(t + dur + 0.3);
  }

  // A floorboard behind you, slowly taking somebody's weight. Returns stop(): cut off in the middle
  function board(pos, seconds) {
    const t = now(), o = osc('sawtooth', 26), bp = filter('bandpass', 620, 8), g = gain(0), cut = gain(1);
    o.frequency.setValueAtTime(26, t); bp.frequency.setValueAtTime(620, t); g.gain.setValueAtTime(0.0001, t);
    for (let k = 0.35; k < seconds - 0.3; k += 0.35) { // it gives way in little jerks
      o.frequency.linearRampToValueAtTime(rnd(13, 38), t + k);
      bp.frequency.linearRampToValueAtTime(rnd(480, 860), t + k);
      g.gain.linearRampToValueAtTime(rnd(0.12, 1) * T.audio.board, t + k);
    }
    g.gain.linearRampToValueAtTime(0.0001, t + seconds);
    play(chain(o, bp, g, cut), pos, 0.35);
    o.start(t);
    o.stop(t + seconds + 0.1);
    return () => { cut.gain.setTargetAtTime(0, now(), 0.012); try { o.stop(now() + 0.08); } catch {} };
  }

  // The ballroom: nearly silent (the wind is far away, the building does not creak), only the crystals of the chandelier whisper
  let crystals = null, hushed = false, lulled = false, tink = 0, indoors = false, street = false, streetWind = 0;
  function ballroom(on, pos) {
    hushed = on;
    if (now() >= silentUntil) setAmb(ambNow(), 2);
    if (!pos || (!crystals && !on)) return;
    if (!crystals) {
      const spot = place(makeSpot(), pos), n = noise(), slow = osc('sine', 0.09), depth = gain(0.5), swell = gain(0.6);
      spot.setRefDistance(4);
      crystals = gain(0); crystals.spot = spot; crystals.at = pos;
      chain(slow, depth, swell.gain);
      chain(n, filter('bandpass', 6800, 5), swell, crystals, spot.getOutput());
      n.start(); slow.start();
    }
    crystals.gain.setTargetAtTime(on ? T.audio.crystals : 0, now(), 1);
  }
  // two crystals touch
  function clink() {
    const t = now(), f = rnd(3800, 6400);
    for (const [m, v] of [[1, 1], [1.47, 0.5]]) {
      const o = osc('sine', f * m), g = gain(0);
      env(g, t, 0.003, v * T.audio.crystals * 1.6, rnd(0.15, 0.5));
      play(chain(o, g), crystals.at, 0.6, crystals.spot);
      o.start(t); o.stop(t + 0.6);
    }
  }

  const STEPS = { wood: [520, 1.2, 0.08, 0.9], stone: [1700, 0.9, 0.05, 0.7], tile: [2600, 1.0, 0.04, 0.6], concrete: [900, 0.7, 0.06, 0.8], carpet: [260, 0.7, 0.1, 0.5] };
  function step(surface, run, pos = null, soft = 1) { // pos: someone else's steps, heard from where they walk
    const [f, q, d, v] = STEPS[surface] || STEPS.wood, t = now(), spot = pos && spotAt(pos); // one place in the pool per step
    const n = noise(false), g = gain(0);
    env(g, t, 0.004, v * soft * T.audio.steps * (run ? 1.4 : 1) * rnd(0.8, 1.1), d);
    play(chain(n, filter('bandpass', f * rnd(0.85, 1.15), q), g), pos, 0.15, spot);
    n.start(t, rnd(0, 1.5), d + 0.1);
    if (surface !== 'carpet') { // body of the step
      const o = osc('sine', rnd(90, 130)), og = gain(0);
      env(og, t, 0.003, v * soft * T.audio.steps * 0.5, 0.06);
      play(chain(o, og), pos, 0, spot);
      o.start(t);
      o.stop(t + 0.12);
    }
  }

  // Three slow knocks on wood from behind a door
  function knock(pos) {
    const t = now(), spot = place(pool[poolIndex++ % pool.length], pos);
    for (const dt of [0, 0.9, 1.8]) {
      const n = noise(false), g = gain(0);
      env(g, t + dt, 0.002, 1.1, 0.12);
      play(chain(n, filter('lowpass', 380), g), pos, 0.9, spot);
      n.start(t + dt, rnd(0, 1.5), 0.2);
    }
  }

  // Old waltz from a gramophone: our own melody, filtered to a narrow band with crackle
  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  const WALTZ = { // 8 bars of 3/4: chord roots and melody [note, beats]
    bass: [45, 45, 38, 40, 45, 41, 40, 45],
    chords: [[57, 60, 64], [57, 60, 64], [50, 53, 57], [52, 56, 59], [57, 60, 64], [53, 57, 60], [52, 56, 59], [57, 60, 64]],
    melody: [[76, 2], [72, 1], [69, 2], [71, 1], [72, 1], [74, 1], [77, 1], [76, 2], [68, 1], [69, 1], [72, 1], [76, 1], [77, 2], [76, 1], [74, 1], [71, 1], [68, 1], [69, 3]],
  };
  function note(dest, type, freq, t, dur, vol, wobble) {
    const o = osc(type, freq), g = gain(0);
    if (wobble) wobble.connect(o.detune);
    env(g, t, 0.015, vol, dur);
    chain(o, g, dest);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  function music(pos, seconds) {
    const t0 = now() + 0.1, beat = 0.56, bus = makeBus(0);
    const hp = filter('highpass', 300), band = chain(bus, hp, filter('lowpass', 2000));
    const spot = place(makeSpot(), pos);
    const unplug = play(band, pos, 0.6, spot);
    bus.gain.setValueAtTime(0, t0);
    bus.gain.linearRampToValueAtTime(0.55, t0 + 2.5);
    bus.gain.setValueAtTime(0.55, t0 + seconds - 3);
    bus.gain.linearRampToValueAtTime(0, t0 + seconds);
    const wob = osc('sine', 0.55), wobG = gain(14); // worn record: slow pitch wobble (cents)
    chain(wob, wobG);
    wob.start(t0);
    wob.stop(t0 + seconds);
    for (let bar = 0, t = t0; t < t0 + seconds; bar++) {
      const i = bar % 8;
      note(bus, 'triangle', midi(WALTZ.bass[i]), t, beat * 0.9, 0.22, wobG);
      for (const k of [1, 2]) for (const m of WALTZ.chords[i]) note(bus, 'sine', midi(m), t + k * beat, beat * 0.7, 0.05, wobG);
      t += 3 * beat;
    }
    let t = t0;
    while (t < t0 + seconds) for (const [m, b] of WALTZ.melody) { if (t < t0 + seconds) note(bus, 'triangle', midi(m), t, b * beat * 0.95, 0.2, wobG); t += b * beat; }
    // crackle: sparse clicks
    const cr = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = cr.getChannelData(0);
    for (let i = 0; i < 120; i++) d[(Math.random() * d.length) | 0] = rnd(-0.8, 0.8);
    const crs = Object.assign(ctx.createBufferSource(), { buffer: cr, loop: true });
    chain(crs, gain(0.5), bus);
    crs.start(t0);
    crs.stop(t0 + seconds);
    // clean up on the audio clock (it stands still in the pause), not on a real-time timer that would cut the music off
    crs.onended = () => { unplug(); [bus, hp, wobG, spot.panner, spot.gain].forEach((n) => n.disconnect()); scene.remove(spot); }; // spot.gain feeds the listener
  }

  // Music box (start screen): high, slightly out-of-tune tines
  let boxTimer = 0, boxBus = null;
  function musicBox(on) {
    clearTimeout(boxTimer);
    if (!on) { // fade out notes that are already scheduled
      if (boxBus) { boxBus.gain.setTargetAtTime(0, now(), 0.3); const b = boxBus; setTimeout(() => b.disconnect(), 3000); boxBus = null; }
      return;
    }
    // tab in background / sound locked: try again later instead of stacking notes at a frozen time
    if (ctx.state !== 'running' || document.hidden) { boxTimer = setTimeout(() => musicBox(true), 1000); return; }
    if (!boxBus) { boxBus = makeBus(1); boxBus.connect(out); }
    const seq = [81, 84, 88, 86, 84, 83, 80, 81, 76, 77, 76, 74.6, 76], beat = 0.48, t0 = now() + 0.05;
    seq.forEach((m, i) => {
      note(boxBus, 'sine', midi(m), t0 + i * beat, 1.6, 0.09);
      note(boxBus, 'sine', midi(m) * 3.01, t0 + i * beat, 0.4, 0.015);
    });
    boxTimer = setTimeout(() => musicBox(true), (seq.length * beat + 2.5) * 1000);
  }

  // Scratching on wood behind a wall, moving: nails or a knife, strokes with pauses
  const movers = [];
  function scratch(from, to, seconds) {
    const spot = makeSpot(), t0 = now();
    spot.setRefDistance(2);
    const muffle = filter('lowpass', 2200); // it's behind a wall
    muffle.connect(spot.getOutput());
    const wet = gain(0.3);
    chain(muffle, wet, reverb);
    for (let t = t0 + 0.2; t < t0 + seconds;) {
      const len = rnd(0.25, 0.55), n = noise(false), bp = filter('bandpass', rnd(1800, 3200), 2.5), g = gain(0);
      bp.frequency.setValueAtTime(bp.frequency.value, t);
      bp.frequency.linearRampToValueAtTime(rnd(1500, 3500), t + len);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(rnd(0.5, 0.9), t + 0.05);
      g.gain.setValueAtTime(rnd(0.4, 0.8), t + len - 0.08);
      g.gain.linearRampToValueAtTime(0.0001, t + len);
      const rough = osc('square', rnd(25, 45)), roughG = gain(0.35); // stick-slip of a nail
      chain(rough, roughG, g.gain);
      chain(n, bp, g, muffle);
      n.start(t, rnd(0, 1.4), len + 0.05);
      rough.start(t);
      rough.stop(t + len);
      t += len + rnd(0.08, 0.35);
    }
    movers.push({ spot, from, to, t0, seconds, nodes: [muffle, wet, spot.panner, spot.gain] }); // spot.gain feeds the listener
  }

  // Reception bell: bright inharmonic partials, long ring
  function bell(pos) {
    const t = now(), bus = makeBus(0.5), spot = place(pool[poolIndex++ % pool.length], pos);
    const unplug = play(bus, pos, 0.6, spot);
    for (const [m, v, d] of [[1, 0.5, 2.6], [2.76, 0.25, 1.4], [5.4, 0.12, 0.7], [8.9, 0.05, 0.3]]) {
      const o = osc('sine', 2100 * m), g = gain(0);
      env(g, t, 0.002, v, d);
      chain(o, g, bus);
      if (m === 1) o.addEventListener('ended', unplug); // the longest partial: then the bell is done
      o.start(t);
      o.stop(t + d + 0.1);
    }
  }
  // Heavy door swinging open: a long, low creak
  function doorCreak(pos) {
    const t = now(), dur = 2.6, o = osc('sawtooth', 30), bp = filter('bandpass', 380, 9), g = gain(0);
    o.frequency.setValueAtTime(30, t);
    o.frequency.linearRampToValueAtTime(14, t + dur);
    bp.frequency.setValueAtTime(380, t);
    bp.frequency.linearRampToValueAtTime(260, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.6, t + 0.3);
    g.gain.setValueAtTime(0.6, t + dur - 0.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    play(chain(o, bp, g), pos, 0.6);
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  // Walkie-talkie: squelch crackle, and (until real voice files exist) a muffled, syllable-like murmur
  const radioBus = makeBus(0.5);
  radioBus.connect(out);
  const voiceBus = makeBus(0.9); // people in the room
  voiceBus.connect(out);
  let radioNodes = [];
  function radioCrackle(seconds = 0.3) {
    const t = now(), n = noise(false), g = gain(0);
    env(g, t, 0.005, 0.25, seconds);
    chain(n, filter('bandpass', 1800, 0.7), g, radioBus);
    n.start(t, rnd(0, 1.5), seconds + 0.1);
  }
  // voice: 'walkie' (left out), 'hall' = somebody beside you in the hotel, in the office 'set' = from the radio on the desk, 'phone' = in the receiver; 'wall' and 'face': no murmur, only the subtitle
  function radioVoice(seconds, voice = 'walkie', pitch) {
    radioStop();
    if (voice !== 'walkie') { radioNodes = voice === 'street' ? streetSound.murmur(seconds, pitch) : voice === 'hall' ? streetSound.murmur(seconds, pitch, hall.input) : office.murmur(seconds, voice, pitch); return; }
    const t = now(), n = noise(), bp = filter('bandpass', 900, 1.5), g = gain(0), hiss = noise(), hg = gain(0.03);
    for (let k = t; k < t + seconds; k += rnd(0.12, 0.26)) { // syllables: bursts with pauses between words
      const v = Math.random() < 0.18 ? 0.0001 : rnd(0.08, 0.2);
      g.gain.setTargetAtTime(v, k, 0.03);
      bp.frequency.setTargetAtTime(rnd(500, 1500), k, 0.05);
    }
    g.gain.setTargetAtTime(0.0001, t + seconds, 0.05);
    chain(n, bp, filter('highpass', 400), g, radioBus);
    chain(hiss, filter('highpass', 2500), hg, radioBus);
    n.start(t); hiss.start(t);
    n.stop(t + seconds + 0.3); hiss.stop(t + seconds + 0.3);
    radioNodes = [n, hiss];
  }
  function radioStop() { radioNodes.forEach((x) => { try { x.stop(); } catch {} }); radioNodes = []; }

  // The computer and the monitor in the base: a low hum, with the monitor also a thin whine. n = 0 off, 1 the computer, 2 both
  let tube = null;
  function crt(n, pos) {
    if (!tube) {
      if (!n) return;
      const spot = place(makeSpot(), pos), hum = osc('sawtooth', 50), whine = osc('sine', 7800);
      spot.setRefDistance(0.7);
      tube = { hum: gain(0), whine: gain(0) };
      chain(hum, filter('lowpass', 170), tube.hum, spot.getOutput());
      chain(whine, tube.whine, spot.getOutput());
      hum.start(); whine.start();
    }
    tube.hum.gain.setTargetAtTime(n ? 0.3 : 0, now(), 0.4);
    tube.whine.gain.setTargetAtTime(n > 1 ? 0.012 : 0, now(), 0.8);
  }
  // A picture comes on (or changes): the click of a switch and a short rising whistle
  function zap(pos) {
    const t = now(), spot = place(pool[poolIndex++ % pool.length], pos), n = noise(false), g = gain(0), o = osc('sine', 300), og = gain(0);
    env(g, t, 0.002, 0.5, 0.05);
    play(chain(n, filter('bandpass', 1400, 1.2), g), pos, 0.1, spot);
    n.start(t, rnd(0, 1.5), 0.1);
    ramp(o.frequency, 5200, t + 0.35, true);
    env(og, t, 0.03, 0.05, 0.35);
    play(chain(o, og), pos, 0, spot);
    o.start(t);
    o.stop(t + 0.45);
  }

  // The tape running back or forward: a fluttering hiss, on while the button is held
  let reel = null;
  function tape(on) {
    if (!reel) {
      if (!on) return;
      const n = noise(), wow = osc('square', 17), depth = gain(0.05);
      reel = gain(0);
      chain(wow, depth);
      const flutter = gain(0.06);
      depth.connect(flutter.gain);
      chain(n, filter('bandpass', 2600, 1.5), flutter, reel, out);
      n.start(); wow.start();
    }
    reel.gain.setTargetAtTime(on ? 1 : 0, now(), 0.03);
  }
  // A door that creaks where somebody holds a radio
  function radioCreak() {
    const t = now(), o = osc('sawtooth', 34), bp = filter('bandpass', 700, 6), g = gain(0);
    ramp(o.frequency, 19, t + 1.7);
    ramp(bp.frequency, 1150, t + 1.7);
    env(g, t, 0.3, 0.5, 1.6);
    chain(o, bp, g, radioBus);
    o.start(t);
    o.stop(t + 2);
    radioCrackle(0.4);
  }

  function beep(times = 1, freq = 1900) {
    for (let i = 0; i < times; i++) {
      const t = now() + i * 0.12, o = osc('sine', freq), g = gain(0);
      env(g, t, 0.005, 0.08, 0.07);
      play(chain(o, g), null, 0);
      o.start(t);
      o.stop(t + 0.1);
    }
  }

  const kit = { ctx, now, rnd, noise, filter, gain, osc, chain, env, play, place, spotAt, makeSpot, makeBus, out };
  const office = createOfficeSound(kit), streetSound = createStreetSound(kit), hall = createHallSound(kit), cellar = createCellarSound({ ...kit, puff: hall.puff, boom: hall.boom }), fear = createFearSound({ ...kit, puff: hall.puff, boom: hall.boom }), ballhall = createBallSound({ ...kit, puff: hall.puff, boom: hall.boom });
  const BAND = { street: [90, 9000], hall: [80, 9000], walkie: [300, 3400], set: [260, 3400], phone: [320, 3000], wall: [50, 620], face: [50, 12000] }; // how a recorded voice sounds where it comes from

  // Tab in background: stop all sound
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (unlocked && !paused) ctx.resume().catch(() => {});
  });
  // iOS: after a call or the lock screen the context can stay "interrupted" until the next touch
  addEventListener('pointerdown', () => { if (unlocked && !paused && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); });

  const worldPos = new THREE.Vector3();
  return {
    ctx,
    // Must run inside a tap/click handler (iOS)
    unlock() {
      unlocked = true;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} // iOS 16.4+: play even with the silent switch on
      try {
        ctx.resume().catch(() => {});
        const s = ctx.createBufferSource();
        s.buffer = ctx.createBuffer(1, 1, 22050);
        s.connect(out);
        s.start();
      } catch {}
    },
    startAmbience() {
      if (started) return;
      started = true;
      const t = now();
      sources.forEach((s) => s.start(t));
      setAmb(ambNow(), 4);
    },
    outdoor(open) { outdoor.frequency.setTargetAtTime(open ? 3500 : 320, now(), 0.3); ambLevel = open ? 1 : 0.55; if (now() >= silentUntil) setAmb(ambNow(), 1); }, // the wind through the front door, or only through the walls
    // Total silence (even the wind) for `seconds`, then a slow return
    silence(seconds) {
      silentUntil = now() + seconds;
      setAmb(0, 0.15);
      later(seconds, () => setAmb(ambNow(), 8)); // game clock: the silence waits in the pause
    },
    get silent() { return now() < silentUntil; },
    get lulled() { return lulled; }, // tests
    lull(on) { if (on === lulled) return; lulled = on; if (started && now() >= silentUntil) setAmb(ambNow(), on ? 2 : 6); }, // the wind steps back and the building stops creaking: something is about to be heard (cellar.js)
    step, board, ballroom, knock, music, musicBox, scratch, beep, bell, doorCreak, crt, zap, tape, radioCreak, radioCrackle, radioVoice, radioStop,
    setVolume(v) { listener.setMasterVolume(T.audio.master * v); },
    pause(on) { paused = on; if (unlocked) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    office, street: streetSound, hall, cellar, fear, ballhall, mouth: hall.mouth,
    // on the street of the prologue: only what is there, no building to creak
    outside(on) { street = on; if (on) { streetSound.start(); outdoor.frequency.setTargetAtTime(3500, now(), 0.3); ambLevel = 1; } else streetSound.stop(); if (started) setAmb(ambNow(), 1); },
    // in the office of the prologue: no creaks of an old building, the street far below
    indoors(on) { indoors = on; if (started) setAmb(ambNow(), 1); if (!on) office.stop(); },
    // A recorded line: decoded and played as it sounds where it comes from (radio, receiver, behind the wall…). Resolves to its length, or 0 on any failure.
    async playVoice(url, voice = 'walkie') {
      try {
        const buf = await ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
        radioStop();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        chain(src, filter('highpass', BAND[voice][0]), filter('lowpass', BAND[voice][1]), voice === 'walkie' ? radioBus : voice === 'set' ? office.input : voice === 'street' ? streetSound.input || voiceBus : voice === 'hall' ? hall.input : voiceBus);
        src.start();
        radioNodes = [src];
        return buf.duration;
      } catch { return 0; }
    },
    spots: () => pool.map((p) => ({ x: p.position.x, z: p.position.z })), // for tests (panner params follow on the audio thread)
    update(dt) {
      // moving sound sources
      for (let i = movers.length - 1; i >= 0; i--) {
        const m = movers[i], k = (now() - m.t0) / m.seconds;
        if (k > 1.2) { m.nodes.forEach((n) => n.disconnect()); scene.remove(m.spot); movers.splice(i, 1); continue; }
        const f = Math.min(Math.max(k, 0), 1);
        place(m.spot, { x: m.from.x + (m.to.x - m.from.x) * f, y: m.from.y, z: m.from.z + (m.to.z - m.from.z) * f });
      }
      // random creaks somewhere around the listener
      if (street) { if (streetSound.level !== streetWind && started) { streetWind = streetSound.level; setAmb(ambNow(), 0.5); } return; } // the rest of it: street.js
      if (indoors) { office.update(); return; }
      if (!started || now() < silentUntil) return;
      if (hushed) { if (crystals && (tink -= dt) <= 0) { tink = rnd(...T.audio.clinkEvery); clink(); } return; }
      if (lulled) return;
      nextCreak -= dt;
      if (nextCreak <= 0) {
        nextCreak = rnd(...T.audio.creakEvery);
        camera.getWorldPosition(worldPos);
        const a = Math.random() * Math.PI * 2, d = rnd(4, 9);
        creak({ x: worldPos.x + Math.cos(a) * d, y: worldPos.y + rnd(-1.1, 1.4), z: worldPos.z + Math.sin(a) * d });
      }
    },
  };
}
