import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { createOfficeSound } from './officesound.js';
import { createStreetSound } from './streetsound.js';
import { createHallSound } from './hallsound.js';
import { createCellarSound } from './cellarsound.js';
import { createFearSound } from './fearsound.js';
import { createBallSound } from './ballsound.js';
import { createKidsSound } from './kidssound.js';
import { createFallSound } from './fallsound.js';
import { createBunkerSound } from './bunkersound.js';

// Most of the sound is synthesised with Web Audio. A few recordings (docs/DZWIEKI.md) come in quietly after the first tap: file(), bed().
// Until they are there, or when one is missing, the sound made in code plays instead.
// Positional sounds go through THREE.PositionalAudio panners; one shared reverb gives the hotel its size.
export function createAudio(camera, scene) {
  const listener = new THREE.AudioListener();
  camera.add(listener);
  const ctx = listener.context;
  listener.setMasterVolume(T.audio.master);
  { // the last thing before the loudspeaker: a slam, or two sounds at once, would go over 1 and crackle on a phone. Quieter sounds pass as they are
    const lim = ctx.createDynamicsCompressor(), trim = ctx.createGain();
    for (const [k, v] of Object.entries({ threshold: -4, knee: 0, ratio: 20, attack: 0.001, release: 0.12 })) lim[k].value = v;
    trim.gain.value = 0.77; // the browser makes a compressor louder by itself (0.6 × 3.8 dB): taken back
    listener.gain.disconnect(); listener.gain.connect(lim).connect(trim).connect(ctx.destination);
  }
  const out = listener.getInput();
  const now = () => ctx.currentTime;
  const rnd = (a, b) => a + Math.random() * (b - a);

  // ---------- building blocks ----------
  const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  noiseBuf.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  // Sounds that will end by themselves: cut() ends them at once (a jump to another place, tester.js)
  const ending = new Set();
  const ends = (s) => {
    const { start, stop } = s; let over = false;
    s.start = (t, from, length) => { if (length !== undefined) ending.add(s); start.apply(s, [t, from, length].filter((x) => x !== undefined)); };
    s.stop = (t) => { if (!over) ending.add(s); stop.call(s, t); };
    s.addEventListener('ended', () => { over = true; ending.delete(s); });
    return s;
  };
  const noise = (loop = true) => ends(Object.assign(ctx.createBufferSource(), { buffer: noiseBuf, loop }));
  const filter = (type, freq, q = 1) => {
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    return f;
  };
  const gain = (v = 1) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const makeBus = (v) => Object.assign(gain(v), { shared: true }); // many sounds feed it: never unhooked when one of them ends
  const osc = (type, freq) => { const o = ends(ctx.createOscillator()); o.type = type; o.frequency.value = freq; return o; };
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
  const setAmb = (v, seconds) => {
    amb.gain.cancelScheduledValues(now()); amb.gain.setTargetAtTime(v, now(), seconds / 3);
    bed('cisza-hotelu', v && !street && !indoors ? (hushed || lulled ? T.audio.hush : 1) : 0, seconds); bed('wiatr', v && street ? streetSound.level : 0, seconds); // the recorded backgrounds fall silent with everything else
  };

  // ---------- recordings: public/assets/sfx/<name>.mp3, how loud each is: T.audio.files ----------
  const files = {}, beds = {}, LOUD = T.audio.files; let fetched = false;
  async function fetchFiles() { // one after another: decoding all at once would take the phone's breath away
    if (fetched) return; fetched = true;
    for (const n in LOUD) try { files[n] = await ctx.decodeAudioData(await (await fetch((import.meta.env?.BASE_URL ?? '/') + `assets/sfx/${n}.mp3`)).arrayBuffer()); } catch {}
    if (started && now() >= silentUntil) setAmb(ambNow(), 6);
  }
  // Plays one from a place (null = at your ears). Returns its length in seconds, or 0: not here, play your own. rate < 1 = slower and lower; radio = it comes out of the walkie-talkie
  function file(name, pos, { volume = 1, wet = 0.4, rate = 1, at = 0, radio = false, drive = 0, spot } = {}) {
    const buf = files[name]; if (!buf) return 0;
    const t = now() + at, s = ends(Object.assign(ctx.createBufferSource(), { buffer: buf })), g = gain(LOUD[name] * volume); s.playbackRate.value = rate;
    if (radio) { const hot = ctx.createWaveShaper(); if (drive) hot.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * drive)); chain(s, filter('highpass', 400), hot, filter('lowpass', 3000), g, radioBus); } else play(chain(s, g), pos, wet, spot); // drive: too loud for the microphone of the radio
    s.start(t); s.stop(t + buf.duration / rate); return buf.duration / rate;
  }
  // A background without a seam: it repeats after 30 s inside the file (an mp3 has silence at both ends)
  function bed(name, v, seconds) {
    if (!beds[name]) { if (!v || !files[name]) return; const s = Object.assign(ctx.createBufferSource(), { buffer: files[name], loop: true, loopStart: 0.5, loopEnd: 30.5 }); beds[name] = gain(0); chain(s, beds[name], out); s.start(now(), 0.5); }
    const g = beds[name].gain; g.cancelScheduledValues(now()); g.setTargetAtTime(v * LOUD[name], now(), seconds / 3);
  }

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

  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  function note(dest, type, freq, t, dur, vol) {
    const o = osc(type, freq), g = gain(0);
    env(g, t, 0.015, vol, dur);
    chain(o, g, dest);
    o.start(t);
    o.stop(t + dur + 0.1);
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

  // Heavy door swinging open: a long, low creak
  let creaking = null;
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
    play(chain(o, bp, g), pos, 0.6, place((creaking ??= makeSpot()), pos)); // its own place: it lasts longer than the footsteps leave it one of theirs
    o.start(t);
    o.stop(t + dur + 0.1);
  }
  // Walkie-talkie: squelch crackle, and (until real voice files exist) a muffled, syllable-like murmur
  const radioBus = makeBus(0.5);
  radioBus.connect(out);
  const voiceBus = makeBus(0.9); // people in the room
  voiceBus.connect(out);
  const mine = makeBus(T.audio.mine / T.audio.street.voice); // your own voice, while there is no recording
  mine.connect(out);
  let radioNodes = [];
  function radioCrackle(seconds = 0.3) {
    const t = now(), n = noise(false), g = gain(0);
    env(g, t, 0.005, 0.25, seconds);
    chain(n, filter('bandpass', 1800, 0.7), g, radioBus);
    n.start(t, rnd(0, 1.5), seconds + 0.1);
  }
  // voice: 'walkie' (left out), 'hall' = somebody beside you in the hotel, in the office 'set' = from the radio on the desk, 'phone' = in the receiver; 'face' = you yourself; 'wall': no murmur, only the subtitle
  function radioVoice(seconds, voice = 'walkie', pitch) {
    radioStop();
    if (voice !== 'walkie') { radioNodes = voice === 'street' ? streetSound.murmur(seconds, pitch) : voice === 'hall' ? streetSound.murmur(seconds, pitch, hall.input) : voice === 'face' ? streetSound.murmur(seconds, pitch, mine) : office.murmur(seconds, voice, pitch); return; }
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
  // A door that slams upstairs: through the building, from above, and at the same moment out of the walkie-talkie of whoever stands beside it
  function roomSlam({ x, y, z }) {
    const [px, py, pz] = camera.matrixWorld.elements.slice(12), d = Math.hypot(x - px, z - pz) || 1, k = Math.min(1, 7 / d); hall.bang({ x: px + (x - px) * k, y: py + 3, z: pz + (z - pz) * k }); // as if it were right over you: every wall carries it
    if (!file('drzwi-huk', null, { radio: true, drive: 9, volume: 0.8 })) radioCrackle(0.5); radioCrackle(0.9);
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

  const kit = { file, ctx, now, rnd, noise, filter, gain, osc, chain, env, play, place, spotAt, makeSpot, makeBus, out, reverb };
  const office = createOfficeSound(kit), streetSound = createStreetSound(kit), hall = createHallSound(kit), cellar = createCellarSound({ ...kit, puff: hall.puff, boom: hall.boom }), fear = createFearSound({ ...kit, puff: hall.puff, boom: hall.boom }), ballhall = createBallSound({ ...kit, puff: hall.puff, boom: hall.boom }), kids = createKidsSound({ ...kit, puff: hall.puff, boom: hall.boom }), fall = createFallSound({ ...kit, puff: hall.puff, boom: hall.boom, voice: kids.voice }), bunker = createBunkerSound({ ...kit, puff: hall.puff, boom: hall.boom });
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
      fetchFiles();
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
    // nothing of the scene before goes on: what was still sounding, its echo, a silence that was to last longer
    cut(echo = true) {
      radioStop();
      for (const s of [...ending]) { ending.delete(s); try { s.stop(now()); } catch {} }
      if (echo) try { reverb.buffer = null; reverb.buffer = ir; } catch {} // slow (0.03 s)
      silentUntil = 0; if (started) setAmb(ambNow(), 1);
    },
    get sounding() { return ending.size; }, // tests
    get silent() { return now() < silentUntil; },
    get lulled() { return lulled; }, // tests
    lull(on) { if (on === lulled) return; lulled = on; if (started && now() >= silentUntil) setAmb(ambNow(), on ? 2 : 6); }, // the wind steps back and the building stops creaking: something is about to be heard (cellar.js)
    file, get files() { return Object.keys(files); }, // …which are here: tests
    step, board, ballroom, musicBox, beep, doorCreak, crt, zap, tape, roomSlam, radioCreak, radioCrackle, radioVoice, radioStop,
    setVolume(v) { listener.setMasterVolume(T.audio.master * v); },
    pause(on) { paused = on; if (unlocked) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); },
    office, street: streetSound, hall, cellar, fear, ballhall, kids, fall, bunker, mouth: hall.mouth,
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
