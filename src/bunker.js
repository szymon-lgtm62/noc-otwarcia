import { T } from './tuning.js';
import { later } from './clock.js';
import { lamps, DOOR_LAMP } from './light.js';
import { WARDROBE } from './cellarmaker.js';
import { buildBunker, TRAILS, CANDLE, BLOCKED } from './bunkermaker.js';
import { FLOORS } from './legend.js';
import { SPOTS } from './content/scenes.js';

// Behind the wardrobe: the tunnel, the bunker, the blow (docs/AKT-2.md, scenes 29–30).
// Scenes (content/scenes.js) call act('…'); everything that stays is a flag:
//   doll_gone (fall.js) → the many footprints, answered (the back is ajar), wardrobe: true (it is open), song_over, in_bunker, photo_seen, counted,
//   struck (it is black), woken (…and whoever stays in the hotel comes to again)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const Y = FLOORS[0].y, BACK = { x: WARDROBE.x + 0.5, y: Y + 1.25, z: WARDROBE.z0 }, BUNKER = 'Bunkier';
const FEET = TRAILS.map((t) => t.map(([x, z]) => ({ x, y: Y + 0.05, z })));
const PLACES = [[27, 13.5], [31, 7.6], [35.6, 12.4], [30.6, 11]]; // whoever has been to all of these has looked round

export function* createBunker({ camera, level, player, audio, cellar, fall, flags, zoneOf, dark }) {
  const C = T.bunker, S = audio.bunker, o = yield* buildBunker(level), back = cellar.parts.back;
  level.setOpen(BLOCKED, false); o.held.visible = false; camera.add(o.held);
  let jobs = 0, time = 0, open = 0, tune = null, lulled = false, walked = 0, feet = 0, held = false, lift = 0, down = false, tuned = 0, room = 0, since = 0, names = 0, step = null, speck = 0;
  const seen = new Set(), dust = Array.from({ length: o.dust.geometry.attributes.position.count }, () => ({ y: -99, v: 0 }));
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); };
  const lull = (on) => { if (on !== lulled) audio.lull(lulled = on); };
  const aim = () => (flags.wardrobe === true ? C.open : flags.answered ? C.ajar : 0);

  const ACTS = {
    knock() { S.knock(BACK); },
    // nothing for four seconds; then the same from the other side, and the last knock pushes the boards out
    answer() { audio.silence(C.quiet + 3); plan(C.quiet, () => S.knock({ ...BACK, z: BACK.z - 0.4 }, true)); plan(C.quiet + S.beat[S.beat.length - 1] + 0.04, () => { S.ajar(BACK); flags.answered = true; }); },
    push() { flags.wardrobe = flags.pushed = true; S.push(BACK); },
    lift() { held = true; flags.song_over = true; S.paper(); document.body.classList.add('reading'); audio.silence(C.hush); },
    lay() { held = false; S.paper(); document.body.classList.remove('reading'); },
    snap() { S.snap(); },
    wake() { flags.woken = true; down = false; },
  };

  // 0 at the wardrobe … 1 in the bunker, along the tunnel
  const progress = (p) => (p.x < 9.1 ? clamp((22.8 - p.z) / 12.3, 0, 1) * 0.42 : 0.42 + clamp((p.x - 9) / 16, 0, 1) * 0.58);
  // they dance above you. The song never stops for you; the feet do
  function above(dt, p, k, inside) {
    const on = inside && !flags.song_over;
    if (!on) { if (tune) { tune.stop(); tune = null; } } else {
      const v = mix(...C.song, k * k), m = mix(...C.muffle, k);
      if (!tune || (tune.left -= dt) <= 0) { const stop = audio.hall.song({ x: 31.5, y: 1, z: 11 }, { near: 14, volume: v, muffle: m, pace: 1.25, detune: -70, wobble: 26 }); tune = { stop, left: stop.lasts + 0.5 }; }
      if ((tuned -= dt) <= 0) { tuned = 0.2; tune.stop.tune(v, m); }
    }
    walked = Math.hypot(p.vx, p.vz) > 0.3 ? C.late : walked - dt; // …a moment after you
    if (!on || walked <= 0 || k < C.from || (feet -= dt) > 0) return;
    feet = 0.19; S.feet(Array.from({ length: 3 }, () => ({ x: p.x + (Math.random() - 0.5) * 3.4, y: p.y + 3.9, z: p.z + (Math.random() - 0.5) * 3.4 })), (k - C.from) / (1 - C.from));
    if (p.x < 25) trickle(p, 2);
  }
  function trickle(p, n) { // dust off the roof, in front of you
    const P = o.dust.geometry.attributes.position; for (let i = 0; i < n; i++) { const d = 0.5 + Math.random() * 3.5, a = p.yaw, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d; if (map0(x, z) !== 'u') continue; speck = (speck + 1) % dust.length; dust[speck] = { y: Y + 2.1, v: 0.1 }; P.setXYZ(speck, Math.floor(x) + 0.1 + Math.random() * 0.8, Y + 2.1, Math.floor(z) + 0.1 + Math.random() * 0.8); }
  }
  const map0 = (x, z) => level.base(0, Math.floor(x), Math.floor(z));
  function falling(dt) { const P = o.dust.geometry.attributes.position; dust.forEach((d, i) => { if (d.y < Y) return; d.v = Math.min(0.9, d.v + dt * 0.8); d.y -= d.v * dt; P.setY(i, d.y < Y ? -99 : d.y); }); P.needsUpdate = true; }

  // Nobody is ever seen. One step behind you, and before you have turned round it is dark
  function strike() {
    step = null; down = true; flags.struck = flags.song_over = true; held = false; document.body.classList.remove('reading');
    S.blow(); dark(1); audio.silence(30);
  }
  function blow(dt, p) {
    if (step) { step.t += dt; if (step.t > C.turn || (step.t > 0.18 && Math.abs(wrap(p.yaw - step.yaw)) > 0.22)) strike(); return; }
    if (!flags.in_bunker || flags.struck || held || lift > 0 || zoneOf(p) !== BUNKER) return;
    room += dt; if (flags.photo_seen) since += dt;
    if (flags.counted && Math.hypot(p.x - SPOTS.hooks.x, p.z - SPOTS.hooks.z) < 3.2) names += dt;
    PLACES.forEach(([x, z], i) => { if (Math.hypot(p.x - x, p.z - z) < 2.6) seen.add(i); });
    if (!(flags.photo_seen ? since > C.last || (since > C.soon && names > C.names) : room > C.last && seen.size === PLACES.length)) return;
    // behind you, wherever there is room for somebody
    const at = [0, 0.7, -0.7, 1.4, -1.4].map((a) => ({ x: p.x + Math.sin(p.yaw + a) * 1.3, y: Y + 0.05, z: p.z + Math.cos(p.yaw + a) * 1.3 })).find((q) => !level.isSolid(0, Math.floor(q.x), Math.floor(q.z)));
    if (!at) return;
    step = { t: 0, yaw: p.yaw, out: !fall.inView([CANDLE]) }; // somebody puts the candle out, unless you are looking at it
    S.step(at);
  }

  const api = {
    acts: ACTS, act(name) { ACTS[name]?.(); }, parts: o, feet: FEET, // tests
    get holding() { return held || down || (flags.wardrobe === true && open < 1.1); /* the boards have to swing out of your way first */ }, get down() { return down; },
    get state() { return { back: open, trails: o.trails.map((m) => m.visible), song: !!tune, walked, held: o.held.visible, room, since, names, places: seen.size, step: !!step, down, under: level.groups.under.visible }; }, // tests
    load() {
      jobs++; step = null; held = false; lift = room = since = names = 0; seen.clear(); tune?.stop(); tune = null; lull(false); document.body.classList.remove('reading');
      down = !!flags.struck && !flags.woken; open = aim(); dust.forEach((d, i) => { d.y = -99; o.dust.geometry.attributes.position.setY(i, -99); });
      o.trails.forEach((m) => { m.visible = !!flags.doll_gone; });
    },
    update(dt) {
      time += dt; const p = player.state, inside = p.f === 0 && 'uU'.includes(map0(p.x, p.z) || '-'), k = progress(p);
      o.trails.forEach((m, i) => { m.visible = !!flags.doll_gone && (m.visible || !fall.inView(FEET[i])); });
      const to = aim(); open += clamp(to - open, -dt * 9, dt * (to > C.ajar ? C.open / 1.7 : 1.2)); back.rotation.y = -open; o.slit.visible = open > 0.02 && open < 0.3; // it opens away from you, into the dark
      level.tunnel = flags.wardrobe === true;
      above(dt, p, k, inside); if (inside) { falling(dt); if (Math.random() < dt * 1.5) trickle(p, 1); }
      lull(inside && !flags.struck);
      // the candle, the sack that is not quite still
      const flick = 1 + 0.12 * Math.sin(time * 9.1) + 0.08 * Math.sin(time * 23.7); const burns = !step?.out && !flags.struck; o.halo.visible = o.flame.visible = burns; o.halo.material.opacity = 0.55 * flick; o.flame.scale.set(0.06, 0.14 * flick, 1);
      if (inside && p.x > 10) { lamps.lampAt.value[DOOR_LAMP].set(CANDLE.x, CANDLE.y + 0.25, CANDLE.z); lamps.lampPower.value[DOOR_LAMP] = burns ? C.candle * flick : 0; lamps.lampTint.value.set(1, 0.66, 0.34); }
      o.swing.rotation.set(0.035 * Math.sin(time * 1.25), 0.1 * Math.sin(time * 0.4), 0.02 * Math.sin(time * 1.1 + 1));
      // the photograph in your hands
      lift = clamp(lift + (held ? dt : -dt) / 0.9, 0, 1); const h = ease(lift); o.held.visible = lift > 0; o.photo.visible = lift === 0;
      o.held.position.set(0, mix(-0.5, C.photo[0], h), mix(-0.3, C.photo[1], h)); o.held.rotation.set(mix(-0.9, C.photo[2], h), 0, 0.015);
      blow(dt, p);
    },
  };
  return api;
}
