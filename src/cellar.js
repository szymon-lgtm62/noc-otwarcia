import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { buildCellar, buildHands, PRINTS, MARKS, WARDROBE, BULB, CABLE, Y } from './cellarmaker.js';
import { createSmoke } from './smoke.js';

// The first fright (docs/AKT-1.md ch. 6–7): the bulb over the stairs, the cable of K4, wet feet on the floor, the empty wardrobe, the flame that
// somebody blows out, nails on the wall, and the tune behind the gates that goes away. Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   prints (they are there; false = dried), prints_seen, wardrobe: 0.6 (open, empty), marks (on the wall), smoked, bulb_out, gates_tried, song_cut
// Nothing but the wet prints appears while it is looked at, and nobody is ever shown.
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function* createCellar({ scene, camera, level, player, audio, eyes, hall, flags, zoneOf, dark }) {
  const C = T.cellar, o = yield* buildCellar(level), S = audio.cellar, CELLAR = 0, HALL = level.rooms.find((r) => r.f === 1 && r.id === '2')?.name;
  const all = PRINTS.map(([x, z]) => ({ x, y: Y + 0.02, z })), pts = all.filter((_, i) => i % 2 === 0), EXIT = { x: 14, z: 33 }, DOORS = { x: WARDROBE.x, z: WARDROBE.z1 };
  const LIFE = { drip: [[2.4, 26.6], [12.2, 30.9], [9.2, 32.4], [16.6, 33.2]], pipe: [[1.2, 30.6], [13.8, 30.6], [7, 24.2]], rat: [[11.5, 24.6], [2.5, 25.5], [12.3, 34.3]] }; // [x, z] where it comes from

  // ---------- in front of your eyes ----------
  const G = buildHands(level.cells), view = new THREE.Group(), hands = { open: new THREE.Mesh(G.open, level.floorMat) }, cigarette = yield* createSmoke({ scene, camera, glow: o.glow }), flame = cigarette.flame;
  view.add(hands.open); view.visible = false; camera.add(view);
  hands.open.rotation.set(...C.open.turn); hands.open.position.set(...C.open.from); // out of the picture until they are needed

  let tweens = [], jobs = 0, time = 0, holding = null, unseen = 0, looked = 0, away = 0, breath = 0, life = 3, swing = 0, creak = 0, bulb = 1, panic = 0, tune = null, near = false, tape = true, shown = false, tuned = 0, finding = false, plugged = false, steps = 0, crack = 0; // plugged: at the cable, until the prints have been shown; steps: how many of them are there by now; crack: the wardrobe comes ajar
  const tween = (seconds, fn, done) => tweens.push({ t: 0, seconds, fn, done });
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); }; // nothing planned before a cassette was loaded happens after it
  const dist = (p) => (player.state.f === CELLAR ? Math.hypot(player.state.x - p.x, player.state.z - p.z) : Infinity);
  const ear = (s) => { const p = player.state; return { x: p.x - Math.cos(p.yaw) * 0.22 * s + Math.sin(p.yaw) * 0.1, y: camera.position.y, z: p.z + Math.sin(p.yaw) * 0.22 * s + Math.cos(p.yaw) * 0.1 }; }; // s: 1 left, -1 right, a little behind
  // to a place where the moment can be seen well: at most a step or two, on the open floor
  function stand(x, z, seconds) { const p = player.state, x0 = p.x, z0 = p.z; tween(seconds, (k) => { p.x = mix(x0, x, ease(k)); p.z = mix(z0, z, ease(k)); }); }
  const angles = (x, y, z) => { const p = player.state, dx = x - p.x, dz = z - p.z; return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(y - p.y - T.eyeHeight, Math.hypot(dx, dz)) }; };
  const hold = (turn, up) => { holding = { turn, up, yaw: null, pitch: null }; };
  const free = () => { holding = null; };
  // the scene moves you and your eyes: to (x, z), looking at a place from there
  function carry([x, z], at, seconds, done) {
    const p = player.state, x0 = p.x, z0 = p.z, y0 = p.yaw, a0 = p.pitch, dx = at.x - x, dz = at.z - z, yaw = y0 + wrap(Math.atan2(-dx, -dz) - y0), up = Math.atan2(at.y - p.y - T.eyeHeight, Math.hypot(dx, dz));
    tween(seconds, (k) => { const e = ease(k); p.x = mix(x0, x, e); p.z = mix(z0, z, e); p.yaw = mix(y0, yaw, e); p.pitch = mix(a0, up, e); if (holding) Object.assign(holding, { yaw: p.yaw, pitch: p.pitch }); }, done);
  }
  const show = (what, on) => { if (what.visible === on && !on) return; what.visible = on; view.visible = hands.open.visible; };

  const ACTS = {
    // The cable of K4: you stand in the corner with your back to the room, and far behind it one bare foot comes down, so quietly that you are not sure
    plug() { plugged = true; delete flags.prints; hold(0.35, 0.25); carry(C.plug, { x: CABLE.x, y: CABLE.y + 0.12, z: CABLE.z }, 0.6); S.plug(CABLE); plan(0.35, () => hall.shake(0.015, 0.01)); if (!flags.prints_seen) S.pats([all[5]]); },
    // The picture is back, nobody speaks. A wet slap right behind you; you turn round by yourself: one print, its toes towards you. Then the next one, further away, and the next, quicker and quicker, as far as the wardrobe,
    // and your light runs after them. The only place in the hotel where something appears in front of your eyes (docs/STRACH.md)
    found() {
      if (flags.prints_seen) { plugged = false; return free(); }
      finding = true; hold(0, 0); const p = player.state, K = C.found, first = all[0], y0 = p.yaw, a0 = p.pitch, near = Math.max(0, 1 - K.close / Math.hypot(first.x - p.x, first.z - p.z)), sx = (first.x - p.x) * near, sz = (first.z - p.z) * near, J = player.jolt;
      const when = [0]; for (let t = K.second, gap = K.gaps[0]; when.length < all.length; gap = Math.max(K.gaps[1], gap * K.quicker)) { when.push(t); t += gap; }
      const last = when[when.length - 1], creaks = last + K.still, total = creaks + K.crack, at = new THREE.Vector3().copy(first); let s = 0;
      tween(total, (k) => {
        const dt = k * total - s; s += dt;
        while (steps < all.length && s >= when[steps]) { S.pat(all[steps], steps, mix(1, K.loud, steps / all.length)); if (++steps === all.length) audio.silence(K.still + K.crack); }
        if (s >= creaks) { if (!crack) S.ajar({ x: WARDROBE.x, y: Y + 1.2, z: WARDROBE.z1 }); crack = Math.max(0.001, ease(clamp((s - creaks) / K.crack, 0, 1))); }
        at.lerp(all[steps - 1], 1 - Math.exp(-dt * K.follow)); // you lean towards the first three, and up again while the light goes on
        const e = ease(clamp((s - K.look) / K.turn, 0, 1)), back = 1 - ease(clamp((s - when[3]) / 2, 0, 1)), on = 1 + 0.9 * ease(clamp((s - K.second) / 1.6, 0, 1)); J.x = sx * e * back * on; J.z = sz * e * back * on; J.y = -K.low * e * back;
        const dx = at.x - p.x - J.x, dz = at.z - p.z - J.z, yaw = y0 + wrap(Math.atan2(-dx, -dz) - y0); p.yaw = mix(y0, yaw, e); p.pitch = mix(a0, Math.atan2(at.y - p.y - T.eyeHeight - J.y, Math.hypot(dx, dz)), e); if (holding) Object.assign(holding, { yaw: p.yaw, pitch: p.pitch });
      }, () => { flags.prints = flags.prints_seen = true; finding = plugged = false; steps = crack = 0; free(); });
      plan(K.look + K.turn, () => S.gasp());
    },
    gasp() { S.gasp(); },
    // Your hand stops in front of the doors…
    reach() {
      const p = player.state, W = WARDROBE, z = W.z1 + C.back; hold(0.7, 0.4); stand(W.x, z, 0.7); show(hands.open, true); // its right knob
      player.lookAt({ x: p.x, y: Y + 1.2, z: p.z + W.z1 - z }, 0.7); // as from where you will stand
      plan(0.72, () => { if (holding) holding.yaw = holding.pitch = null; });
      const A = C.open, put = (k, back) => hands.open.position.set(mix(A.from[0], A.to[0], k) + back * 0.012, mix(A.from[1], A.to[1], k) - back * 0.02, mix(A.from[2], A.to[2], k) + back * 0.05);
      tween(0.62, (k) => put(ease(k) * 0.86, 0), () => tween(0.45, (k) => put(0.86, Math.sin(k * Math.PI)), () => tween(0.14, (k) => put(mix(0.86, 1, k), 0), () => S.touch({ x: W.x, y: Y + 1.1, z: W.z1 }))));
    },
    // …and pulls: open in a split second, and nothing in there
    jerk() {
      flags.wardrobe = C.open.angle; S.jerk({ x: WARDROBE.x, y: Y + 1.2, z: WARDROBE.z1 }); audio.silence(C.silence); hall.shake(-0.12, 0.02, 0.008); swing = 1; breath = C.silence + 0.4; player.lookAt({ x: WARDROBE.x, y: Y + 1.6, z: WARDROBE.z0 }, 0.45); // up to the hangers
      const h = hands.open.position.clone(); tween(0.2, (k) => hands.open.position.set(h.x + 0.24 * k, h.y - 0.2 * k * k, h.z + 0.3 * k), () => show(hands.open, false)); plan(0.35, free);
    },
    // The cigarette: a timeline of its own, always the same length (docs/AKT-1.md ch. 6 f–h); at its end flag smoked. You light it facing the bare wall on the right of the way out, and for once it is calm.
    // Somebody blows at your left ear; only the ember is left. You turn that way: a spark, a clean wall. Then nails, nearer, the ember is put out, and one long pull goes round your back
    smoke() {
      const K = C.smoke, [one, two, long] = K.claws, wall = { x: MARKS.x, y: MARKS.y, z: MARKS.z }, near = { ...wall, z: wall.z + K.side }, on = (z) => ({ x: 13.8, y: MARKS.y, z }), tip = () => cigarette.tip.clone();
      hold(0.3, 0.2); carry(K.stand, { x: 14, y: Y + K.up, z: K.wall }, 0.9); S.rustle(); cigarette.start(); audio.lull(true);
      tween(0.75, (k) => { player.lowered = ease(k); });
      plan(K.light, () => S.flick(true, K.blow - K.light)); plan(K.drag[0], () => audio.office.inhale()); plan(K.exhale, () => audio.office.exhale());
      plan(K.blow, () => { S.out(ear(1)); audio.silence(long + K.lasts + K.still + K.close + K.stay - K.blow); }); plan(K.blow + K.lying, () => S.sizzle(tip(), 0.6)); // you hold your breath
      plan(K.turn[0], () => carry(K.back, wall, K.turn[1])); plan(K.spark, () => S.flick(false));
      plan(one, () => S.nail(0, on(MARKS.z - 1.4))); plan(two, () => { S.nail(1, on(MARKS.z - 0.3)); S.grit(on(MARKS.z - 0.3)); }); plan(K.pinch, () => { S.sizzle(tip()); tween(0.3, (k) => dark(K.black * k)); }); // and now you see nothing at all
      plan(long, () => { // from your left, behind you, to the wall in front of you, where it breaks off
        flags.marks = true; const p = player.state, dx = wall.x - p.x, dz = wall.z - p.z, a0 = Math.atan2(dz, dx), far = Math.hypot(dx, dz), round = (k) => { const a = a0 - (1 - k) * 4.7, r = mix(1.5, far, k); return { x: p.x + Math.cos(a) * r, y: MARKS.y, z: p.z + Math.sin(a) * r }; };
        const move = S.long(round(0), K.rate, K.lasts); tween(K.lasts, (k) => move(round(k)));
      });
      const seen = long + K.lasts + K.still; plan(seen, () => { tween(0.55, (k) => { player.lowered = 1 - ease(k); dark(K.black * (1 - k)); }); for (const z of [0.7, 0.1, -0.5]) hall.dustAt({ x: 13.9, y: MARKS.y - 0.1, z: MARKS.z + z }, 9, 0.4); }); // four of them, where there was nothing
      plan(seen + 0.3, () => carry(K.look, near, K.close)); const over = seen + 0.3 + K.close + K.stay;
      plan(over, () => { audio.lull(false); ACTS.panic(); }); plan(over + K.toss, () => { cigarette.stop(); free(); flags.smoked = true; });
    },
    // Your own breath, quick, and your heart; both calm down slowly, whatever you do
    panic() {
      const N = C.panic; panic = N; let t = 0; for (let i = 0; t < N; i++) { const k = t / N, len = mix(0.8, 2.5, k); plan(t, () => S.pant(1 - 0.65 * k, len)); t += len; }
      for (t = 0; t < N * 0.8;) { const k = t / N / 0.8; plan(t, () => S.heart(1 - 0.8 * k)); t += mix(0.44, 0.92, k); }
    },
    // The tune, from behind the gates; it plays on by itself (update) until you have tried them, or go away
    song() { if (flags.song_cut) return; tune = { stop: null, left: 0, t: 0, at: 0, gone: null, from: 0 }; audio.lull(true); },
    // ✋ at the gates: your hand goes in between the tapes, takes the golden knob and pulls twice. Locked. At the first pull the tune breaks off: they have heard you. Then they go away, singing, into the ballroom
    try_gates() {
      if (Math.hypot(player.state.x - level.ballroomDoor.x, player.state.z - level.ballroomDoor.z) > 4) { leave(); flags.gates_tried = true; return; } // a saved place of the tester: you have been here, and are gone
      const G = level.ballroomDoor, A = C.gates, p = player.state, at = { x: G.x + A.knob, y: 1.25, z: G.z + 0.6 }; hold(0.2, 0.15); show(hands.open, true);
      carry([at.x - 0.16, G.z + A.stand], at, 0.55); const put = (k, pull) => hands.open.position.set(mix(A.from[0], A.to[0], k), mix(A.from[1], A.to[1], k), mix(A.from[2], A.to[2], k) + pull);
      tween(0.7, (k) => put(ease(k), 0), () => {
        S.touch(at); plan(0.25, () => { audio.hall.tug(at); for (const t of audio.hall.pulls) plan(t, () => hall.shake(0.012, 0.008)); plan(audio.hall.pulls[0], () => { if (tune && tune.gone === null) tune.cut = 0; }); let t = 0; tween(1.9, (k) => { t = k * 1.9; put(1, audio.hall.pulls.reduce((v, q) => v + Math.max(0, 1 - Math.abs(t - q - 0.05) / 0.09), 0) * 0.035); }, () => {
          tween(0.5, (k) => put(1 - ease(k), 0), () => { show(hands.open, false); free(); flags.gates_tried = true; }); }); });
      });
    },
  };

  // ---------- what happens by itself ----------
  // Is it really in front of your eyes, close and in the light?
  const before = (q, far) => { const p = player.state, dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz), a = angles(q.x, q.y, q.z); return p.f === CELLAR && d < far && Math.abs(wrap(a.yaw - p.yaw)) < 0.55 && Math.abs(a.pitch - p.pitch) < 0.5 && level.lineOfSight(camera.position, q); };
  function footprints(dt) {
    if (flags.prints && flags.wardrobe === C.open.angle && !eyes.byPlayer(all.filter((q) => dist(q) > T.dolls.eyes.near))) flags.prints = false; // (those at your very feet count as seen, but you are looking into the wardrobe) when you turn round from the empty wardrobe, the floor is dry
    if (!flags.cable_fixed || flags.prints_seen || plugged) return;
    if (!flags.prints) { unseen = eyes.byPlayer(all) ? 0 : unseen + dt; if (unseen > C.unseen) flags.prints = true; return; }
    if (holding) return; // the view goes to them by itself (found)
    looked = pts.some((q) => before(q, 9)) ? looked + dt : 0;
    if (looked > 0.35 || (shown && !player.looking)) flags.prints_seen = true; // shown once is enough: nobody may be held at the way out for ever
    else if (!player.looking && dist(EXIT) < C.turnBack && player.state.x < EXIT.x) { shown = true; player.lookAt(pts[1], 1.3); } // about to leave without having seen them
  }
  const leave = () => { if (tune && !tune.gone) tune.gone = 0.001; };
  function song(dt) {
    if (!tune) return;
    const p = player.state, G = level.ballroomDoor, K = C.song, d = Math.hypot(Math.max(0, Math.abs(p.x - G.x) - 2.5), p.z - G.z - 0.5), k = clamp(1 - (d - K.near) / 13, 0, 1), [far, close] = T.audio.cellar.song; // k: 0 at the stairs … 1 in front of the gates
    tune.t += dt; tune.at += dt; if (zoneOf(p) !== HALL) away += dt; else away = 0; if (tune.gone === null && tune.t > 2 && (away > K.away || tune.t > K.most)) leave();
    const note = () => tune.stop?.sounding(tune.at - 0.12); // in the middle of a note
    if (tune.cut >= 0 && ((tune.cut += dt) > 0.6 || note())) { tune.stop?.(); Object.assign(tune, { stop: null, left: 0, cut: undefined, gone: -K.gap, from: K.from }); }
    if (tune.gone !== null && (tune.gone += dt) < 0) return;
    const gone = Math.max(0, tune.gone || 0), over = gone - K.leaves; if (over > 0 && (over > 1 || note())) { tune.stop?.(); tune = null; flags.song_cut = true; plan(K.hush, () => audio.lull(false)); return; }
    // while it walks away nobody turns it down: it is further off (the panner), there is more and more of the big room in it, and less of what is high
    const at = { x: G.x + K.sway[0] * Math.sin(gone * K.sway[1]) * Math.min(1, gone / 2), y: 1.5, z: G.z - 0.7 - (gone ? tune.from + K.walk * gone : 0) }, off = Math.min(1, 5 / Math.hypot(at.x - p.x, at.z - p.z));
    if (!gone) { tune.v = mix(far, close, k * k); tune.m = mix(0.84, 0.66, k); } const m = tune.m + (0.12 * gone) / K.leaves, echo = gone ? (0.25 + 0.7 * m) * off : undefined;
    if ((tune.left -= dt) <= 0) { tune.stop = audio.hall.song(at, { near: 5, volume: tune.v, muffle: m, pace: K.pace, detune: -60, wobble: 30 }); tune.at = 0; tune.left = tune.stop.lasts + 0.5; tuned = 0; }
    else if ((tuned -= dt) <= 0) { tuned = 0.1; tune.stop.tune(tune.v, m, echo); if (gone) { tune.stop.spot.setRolloffFactor(K.fade); tune.stop.spot.position.set(at.x, at.y, at.z); } }
  }
  function light(dt) { // the last lamp of light.js: the flame, or the bulb over the stairs
    const p = player.state, at = lamps.lampAt.value[DOOR_LAMP], power = lamps.lampPower.value, here = p.f === CELLAR || (p.x > 13 && p.x < 22 && p.z > 23 && p.z < 36 && p.y < 3);
    if (!flags.bulb_out && flags.k4 === 'snow' && p.f === CELLAR && p.x > 14.9 && p.x < 21 && p.z > BULB.z + 0.5 && p.y < -2) { flags.bulb_out = true; S.bulbOut(BULB); } // you have walked past it
    if (flags.bulb_out) bulb = Math.max(0, bulb - dt / C.bulb.fade); else bulb = 1;
    const glow = bulb ** 1.7 * (bulb < 1 ? 0.92 + 0.08 * Math.sin(time * 41) : 1);
    o.bulb.material.color.setRGB(0.05 + 0.95 * glow, 0.045 + 0.8 * glow ** 1.3, 0.04 + 0.5 * glow ** 1.8); o.halo.visible = glow > 0.01; o.halo.material.opacity = glow * 0.55;
    const { fire, spark, ember } = cigarette;
    if (spark > 0) { at.copy(flame.position).lerp(camera.position, 0.12); power[DOOR_LAMP] = C.flame * C.smoke.flash * spark; lamps.lampTint.value.set(1, 0.74, 0.46); }
    else if (ember > 0 && !fire) { at.copy(cigarette.tip); power[DOOR_LAMP] = C.ember * ember; lamps.lampTint.value.set(1, 0.16, 0.04); }
    else if (fire > 0) { at.copy(flame.position).lerp(camera.position, 0.12); power[DOOR_LAMP] = C.flame * fire * (0.9 + 0.07 * Math.sin(time * 19) + 0.05 * Math.sin(time * 33)); lamps.lampTint.value.set(1, 0.62 - 0.14 * ember, 0.3 - 0.12 * ember); }
    else if (glow > 0.01 && here) { at.copy(BULB); power[DOOR_LAMP] = C.bulb.power * glow; lamps.lampTint.value.set(1, 0.68, 0.36); }
  }
  function sounds(dt) {
    if (player.state.f !== CELLAR) { if (near) { near = false; audio.lull(false); } return; }
    const d = dist(DOORS), closed = flags.wardrobe === undefined || flags.wardrobe === false, tense = finding || (flags.prints_seen && !flags.smoked);
    panic = Math.max(0, panic - dt); const now = tense && (!closed || d < (near ? C.hush + 1 : C.hush)); // the nearer to the wardrobe, the quieter; afterwards until the cigarette is over
    if (now !== near) { near = now; audio.lull(now); }
    if (near && !panic && (breath -= dt) <= 0) { breath = 2.9; if (closed || !flags.asked) S.breath(closed ? clamp(1.4 - d / C.hush, 0.35, 1) : 0.9); }
    if (!tense && !audio.silent && (life -= dt) <= 0) { life = C.life[0] + Math.random() * (C.life[1] - C.life[0]); const k = Math.random(), kind = k < 0.62 ? 'drip' : k < 0.88 ? 'pipe' : 'rat', [x, z] = LIFE[kind][(Math.random() * LIFE[kind].length) | 0]; S[kind]({ x, y: kind === 'pipe' ? Y + 3 : Y + 0.05, z }); }
  }

  const looks = () => { // how things are, from the flags alone
    o.prints.visible = (!!flags.prints || steps > 0) && tape; o.prints.geometry.setDrawRange(0, steps ? o.prints.geometry.userData.ends[steps - 1] : Infinity);
    if (tape && flags.wardrobe === undefined && (flags.prints_seen || crack)) level.doors.wardrobe.turn(C.ajar * (flags.prints_seen ? 1 : crack), 1); // 3 cm: whoever went in has not shut it
    o.marks.visible = !!flags.marks && tape;
  };
  const api = {
    acts: ACTS, parts: o, points: all, hands, // tests
    act(name) { ACTS[name]?.(); },
    get holding() { return !!holding; }, place() { if (cigarette.on) cigarette.place(time); }, // after the camera has moved
    get busy() { return finding || view.visible || cigarette.on; }, // busy: the walkie-talkie hangs at the belt meanwhile
    get state() { return { holding: !!holding, fire: cigarette.fire, ember: cigarette.ember, steps, lean: cigarette.lean, smoke: cigarette.state, panic, bulb, lowered: player.lowered, song: !!tune, near, unseen, swing: o.swing.rotation.x, hand: hands.open.visible || cigarette.state.left, shown: { prints: o.prints.visible, marks: o.marks.visible, inside: Math.abs(o.back.rotation.y) < 0.01 } }; }, // tests; inside: its back is an ordinary back
    // while a moment holds you: no walking, and the view only goes a little to the sides
    limit(inp) { const h = holding, p = player.state; if (h.yaw === null) { h.yaw = p.yaw; h.pitch = p.pitch; } const y = wrap(p.yaw - h.yaw); return { ...inp, moveX: 0, moveY: 0, lookX: clamp(inp.lookX, y - h.turn, y + h.turn), lookY: clamp(inp.lookY, p.pitch - h.pitch - h.up, p.pitch - h.pitch + h.up) }; },
    offTape(on) { tape = !on; looks(); if (on && level.doors.wardrobe.ajar === C.ajar) level.doors.wardrobe.turn(0); /* shut on the live picture; what a clip has done with it stays */ o.gap.visible = on && flags.wardrobe !== true && flags.wardrobe !== C.open.angle; }, // a camera is taking its picture: what you have seen on the floor and on the wall is not in it
    load() {
      jobs++; tweens = []; if (holding) player.jolt.x = player.jolt.y = player.jolt.z = 0; cigarette.stop(); if (!flags.smoked) delete flags.marks; if (!flags.song_cut) delete flags.gates_tried; panic = 0; swing = steps = crack = 0; near = shown = finding = plugged = false; unseen = looked = away = 0; breath = 0; life = 3; player.lowered = 0; free(); tune?.stop?.(); tune = null; audio.lull(false);
      bulb = flags.bulb_out ? 0 : 1; o.swing.rotation.x = 0; show(hands.open, false);
      looks(); light(0);
    },
    update(dt) {
      time += dt;
      if (tweens.length) for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      if (cigarette.on) cigarette.t += dt;
      footprints(dt); song(dt); sounds(dt); light(dt); looks();
      if (swing > 0.01) { swing *= Math.exp(-dt * 0.33); creak += dt * 5.1; const was = o.swing.rotation.x; o.swing.rotation.x = 0.62 * swing * Math.cos(creak); if (was > 0 !== o.swing.rotation.x > 0) S.hanger(o.swing.position, swing); }
    },
  };
  // the way out of the storage: shut for a moment by the hero, not by a door. Nobody leaves before having seen the prints, nor with the wardrobe open and no cigarette yet
  player.bar = (fl, x, z) => fl === CELLAR && x === EXIT.x && (z === 32 || z === 33) && player.state.x < EXIT.x && ((flags.cable_fixed && !flags.prints_seen) || (flags.wardrobe === C.open.angle && !flags.smoked));
  return api;
}
