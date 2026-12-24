import { T } from './tuning.js';
import { later } from './clock.js';
import { body } from './eyes.js';
import { SPOTS } from './content/scenes.js';

// The ballroom and the balloon (docs/SCENY.md scenes 14–16, ETAP-LALKI.md): the end of the first half.
// The dolls themselves: dolls.js; what may change and when nobody looks: haunt.js. Here: how you walk among them, the emergency exit, who stands where.
// Flags: to_ballroom (two of them come along), dolls_seen (the torch has found the first ones), balloon_due (he shall let go as soon as nobody looks), balloon,
//   balloon_seen (you have turned round), doll_turned (one of them looks at the way out now), half_over → first_half (all of it is over: the title, and the dolls go on by themselves)
const ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function createBallroom({ level, player, audio, eyes, hall, crew, dolls, haunt, monitor, flags, zoneOf }) {
  const C = T.ballroom, S = audio.ballhall, ROOM = 'Sala balowa', DOOR = { x: 31.5, y: 2.1, z: 1.15 };
  const who = (role) => crew.people.find((p) => p.role === role), her = dolls.list.find((d) => d.id === C.turns), G = SPOTS.G;
  let held = 0; // you stand at the door: seconds left (looking round is allowed)
  let jobs = 0, tweens = [], inside = 0, lit = 0, back = -1, seen = 0, unseen = 0, leaving = false, eyesOpen = 0; // eyesOpen: how far your eyes have got used to the dark in there (0–1)
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (j === jobs) fn(); }); };
  const tween = (seconds, fn, done) => tweens.push({ t: 0, seconds, fn, done });
  // through the gap in the curtain (dress.js): from the side you see only cloth
  const gap = () => { const p = player.state, k = (3 - p.z) / (dolls.balloonAt[1].z - p.z); return p.z > 3 || Math.abs(p.x + (dolls.balloonAt[1].x - p.x) * k - DOOR.x) < 0.5; };
  const within = () => zoneOf(player.state) === ROOM;
  const blow = (hard, pitch, roll) => { S.metal(DOOR, hard); hall.shake(0.3 * hard, pitch, roll); hall.dustAt({ x: DOOR.x, y: 3.2, z: 1.3 }, Math.round(12 * hard), 1); };

  const ACTS = {
    // Behind the curtain, one on each side of the door, all with their backs to the room
    line_up() { held = Infinity; for (const [role, x] of [['pietro', 33.4], ['piwnica', 29.6]]) crew.walk(role, { x, z: 2.4, f: 1 }, undefined, () => { who(role).face = { ...DOOR, z: 0 }; who(role).aimAt = DOOR; }, 1.5); },
    shoulder() { plan(0.3, () => blow(0.8, -0.035, 0.03)); plan(1.7, () => blow(1, -0.04, 0.03)); },
    kick() { plan(0.3, () => blow(0.75, 0.045, 0)); plan(1.2, () => blow(0.95, 0.05, 0)); plan(2.0, () => blow(0.7, 0.04, 0)); },
    // somebody helps: their shoulder first, then both at once
    call() {
      const p = who('pietro'), hit = { x: 32.15, z: 1.75 }, go = { x: 32.7, z: 2.5 }, a = { x: p.x, z: p.z, yaw: p.yaw };
      if (p.f !== 1 || Math.hypot(p.x - go.x, p.z - go.z) > 4) return ACTS.shoulder(); // not here (yet): you do it alone
      p.busy = true; p.path = []; p.goal = p.done = null;
      const put = (x, z) => { p.x = x; p.z = z; };
      tween(0.7, (k) => { const e = ease(k); put(mix(a.x, go.x, e), mix(a.z, go.z, e)); p.yaw = a.yaw + wrap(0.5 - a.yaw) * e; p.gait = Math.sin(k * Math.PI) * 0.5; });
      [1, 2.3].forEach((t, i) => plan(t, () => tween(0.22, (k) => { put(mix(go.x, hit.x, k * k), mix(go.z, hit.z, k * k)); p.gait = 1.3; p.push = 1; }, () => {
        p.gait = 0; blow(0.8 + i * 0.25, -0.03, -0.02);
        tween(0.7, (k) => { put(mix(hit.x, go.x, ease(k)), mix(hit.z, go.z, ease(k))); p.push = 1 - k * (i ? 1 : 0.4); }, () => { if (i) { p.push = 0; p.busy = false; } });
      })));
    },
    let_go() { held = C.hold; flags.balloon_due = true; },
    squeak() { held = 0; S.squeak(dolls.balloonAt[1]); back = 0; seen = 0; },
    // One goes ahead, the other one stays behind you. Faster and faster
    leave() { flags.head_due = true; leaving = true; crew.walk('pietro', { x: 33.4, z: 18.3, f: 1 }, undefined, () => { who('pietro').face = who('pietro').aimAt = { x: her.x, y: 1.1, z: her.z }; }, 1.3); crew.follow('piwnica'); },
    outside() { leaving = false; crew.walk('pietro', { x: 34, z: 25.5, f: 1 }, undefined, () => { who('pietro').face = { ...G }; }, T.crew.run); },
    home() { crew.walk('piwnica', 'base_two', undefined, null, 1.5); crew.walk('pietro', 'base_in', undefined, null, 1.5); },
  };

  return {
    acts: ACTS, act(name) { ACTS[name]?.(); },
    get state() { return { slow: this.slow, holding: held > 0, lit, back, seen, leaving, her: her && [...her.look] }; }, // tests
    get eyesOpen() { return eyesOpen; },
    get holding() { return held > 0; },
    // among them you do not run, and you walk without a sound, until you have seen the balloon
    get slow() { const p = player.state; return !!flags.to_ballroom && !flags.balloon_seen && (within() || (p.f === 1 && p.z < G.z + 1.6 && Math.abs(p.x - G.x) < 3)); },
    limit(inp) { const k = held > 0 ? 0 : C.slow; return { ...inp, run: false, moveX: inp.moveX * k, moveY: inp.moveY * k }; },
    load() { if (!flags.balloon && !flags.first_half) dolls.freeBalloon(false); /* before v0.14 he could let go by himself */ held = 0; jobs++; tweens = []; inside = lit = seen = unseen = 0; back = -1; leaving = false; },
    update(dt) {
      if (tweens.length) for (const w of tweens.splice(0)) { w.t += dt; const k = Math.min(1, w.t / w.seconds); w.fn(k); if (k < 1) tweens.push(w); else w.done?.(); }
      const p = player.state;
      eyesOpen += clamp((within() ? 1 : 0) - eyesOpen, -dt, dt / C.adapt);
      if (held > 0) held -= dt;
      if (flags.to_ballroom && !flags.dolls_seen && within()) { // first the dark; then the torch finds one of them
        inside += dt;
        if (dolls.list.some((d) => Math.hypot(d.x - p.x, d.z - p.z) < C.torch && Math.abs(wrap(Math.atan2(p.x - d.x, p.z - d.z) - p.yaw)) < 0.35)) lit += dt;
        if (lit > C.lit || inside > C.dark) flags.dolls_seen = true;
      }
      if (flags.balloon_due && dolls.balloonFree) { delete flags.balloon_due; flags.balloon = true; }
      if (back >= 0 && !flags.balloon_seen) { // the squeak: do you turn round?
        back += dt;
        if (eyes.byPlayer(dolls.balloonAt.slice(1)) && gap()) seen += dt;
        if (back > C.turn) { const q = who('pietro'); if (!q.path.length) q.face = q.aimAt = dolls.balloonAt[1]; } // somebody else does it first: their torch goes up the thread
        if (seen > C.seen || back > C.giveUp || !within()) flags.balloon_seen = true;
      }
      if (leaving) { const q = who('pietro'); if (q.path.length) q.pace = Math.min(T.crew.run, (q.pace || 1.3) + dt * C.hurry); }
      if (flags.head_due && her) { // behind your back
        const pts = body(her), you = eyes.byPlayer(pts), cams = you ? [] : eyes.byCameras(pts);
        cams.forEach((id) => monitor.disturb(id, T.dolls.noise));
        if ((unseen = you || cams.length ? 0 : unseen + dt) > T.dolls.unseen) { delete flags.head_due; flags.doll_turned = true; haunt.turn(her.id, [wrap(Math.atan2(her.x - G.x, her.z - G.z) - her.yaw), 0.02, 0.1]); }
      }
    },
  };
}
