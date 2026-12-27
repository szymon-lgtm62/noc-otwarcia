import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { FLOORS } from './legend.js';
import { LIFT } from './kidsmaker.js';

// Three things nobody explains and nobody talks about, each once in a night (docs/PRZEBIEG.md, "v0.20"; switched off one by one in T.omens):
//   ran_1   on the way to the cellar, when camera 4 is gone, somebody small runs past, on the other side of a wall or a floor up: only feet
//   ran_2   on the gallery, on the way to the window: up above something passes in front of the lit windows, one after the other, and feet
//   sang    in front of the attic all walkie-talkies sing at once, also the one that was left in the lift; then silence (scene radios_sing)
// They are flags, so a cassette knows them. Nobody is ever seen: a sound, or a dark patch without a shape.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const line = (a, b, step) => { const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]); };

function patch() { // darker in the middle, no edge anywhere: something was there
  const c = Object.assign(document.createElement('canvas'), { width: 32, height: 32 }), g = c.getContext('2d'), blot = (x, y, w, h, a) => { g.save(); g.translate(x, y); g.scale(w, h); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(0.55, `rgba(0,0,0,${a * 0.9})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  blot(16, 18, 13, 14, 0.95); blot(18, 9, 7, 8, 0.7);
  const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t;
}

export function createOmens({ level, player, audio, crew, flags, radio, busy, zoneOf, base }) {
  const O = T.omens, walkie = document.getElementById('walkie');
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 2.5), new THREE.MeshBasicMaterial({ map: patch(), transparent: true, opacity: 0, depthWrite: false, fog: false }));
  shadow.visible = false; level.groups[2].add(shadow);
  let quiet = 0, pass = null, songs = [], left = 0, jobs = 0;

  // feet: a list of places, one after the other
  const feet = (list, y) => { const j = jobs; list.forEach(([x, z], i) => later(i * O.pace + Math.random() * 0.02, () => { if (j === jobs) audio.kids.foot({ x, y: y + 0.1, z }, O.loud); })); };
  function run1(p) {
    if (zoneOf(p) === base) feet(line([39, 31], [39, 24], 1.1), 0); // past the door of the base, into the hall. On K1 there is nobody
    else feet(p.x > 31 ? line([23.5, 33], [23.5, 23], 1.1) : line([39, 33], [39, 23], 1.1), FLOORS[2].y); // up on the gallery, on the side where you are not
  }
  // what it crosses: the four windows of the gallery above, which go dark one after the other (you come along the west side), or the west wall (you come round from the south)
  const WALLS = [
    { seen: (p) => Math.cos(p.yaw) < -0.9 && p.x > 22 && p.x < 27 && p.z > 23.5 && p.z < 28, from: [26.4, 36.6], to: [36.2, 36.6], turn: Math.PI, f: 3, y: 1.15, time: 2 },
    { seen: (p) => Math.sin(p.yaw) > 0.8 && p.x > 26 && p.x < 37.5 && p.z > 30, from: [22.06, 29.6], to: [22.06, 23.4], turn: Math.PI / 2, f: 2, y: 1.2, time: 1 },
  ];
  function run2(wall) { feet(line(wall.from, wall.to, 1.05), FLOORS[wall.f].y); pass = { ...wall, t: 0 }; shadow.rotation.y = wall.turn; }

  const ACTS = {
    // every radio at once: the one in your hand, the one of whoever comes with you, and one far down in the shaft
    sing() {
      const p = player.state, j = jobs, song = (at, how, who) => { try { const s = audio.hall.song(at, { seconds: O.song, pace: 0.95, ...how }); s.who = who; songs.push(s); } catch {} };
      left = O.song; walkie.classList.add('sing');
      song({ x: p.x, y: p.y + 1.1, z: p.z }, { volume: O.volume, near: 3, muffle: 0.3, detune: -40 }, p);
      if (!flags.gone_pietro) { const q = crew.people.find((c) => c.role === 'pietro'); song({ x: q.x, y: q.y + 1.1, z: q.z }, { volume: O.volume * 0.7, near: 2, muffle: 0.36, detune: -72 }, q); }
      song({ x: LIFT.x + 1.5, y: FLOORS[1].y, z: LIFT.z }, { volume: O.volume * 0.75, near: 24, muffle: 0.62, detune: -110 });
      later(O.song + 0.15, () => { if (j === jobs) hush(); });
    },
  };
  function hush() { songs.forEach((stop) => stop()); songs = []; left = 0; walkie.classList.remove('sing'); audio.silence(O.after + 3); const j = jobs; later(O.after, () => { if (j === jobs) flags.sang = true; }); }

  return {
    acts: ACTS, act(name) { ACTS[name]?.(); },
    get state() { return { singing: left > 0, shadow: shadow.visible, at: shadow.position.toArray(), ran: [!!flags.ran_1, !!flags.ran_2], sang: !!flags.sang, songs: songs.map((s) => s.spot.position.toArray()) }; },
    load() { jobs++; songs.forEach((stop) => stop()); songs = []; left = 0; walkie.classList.remove('sing'); quiet = 0; pass = null; shadow.visible = false; },
    update(dt) {
      const p = player.state, calm = !radio.busy && !busy(); quiet = calm ? quiet + dt : 0;
      left = Math.max(0, left - dt);
      if (left) for (const s of songs) if (s.who) s.spot.position.set(s.who.x, s.who.y + 1.1, s.who.z); // the radios go where their people go
      if (O.song && flags.prints_up_seen && !flags.sang && !flags.k2_attic) flags.sing_due = true; else delete flags.sing_due;
      if (O.run && !flags.ran_1 && flags.calm && !flags.cable_fixed && flags.k4 === 'snow' && p.f === 1 && quiet > O.wait) { flags.ran_1 = true; run1(p); }
      if (O.run && !flags.ran_2 && flags.second && !flags.signs_due && !flags.signs_known && p.f === 2 && calm) { const wall = WALLS.find((w) => w.seen(p)); if (wall) { flags.ran_2 = true; run2(wall); } }
      if (pass) { // half a second, and it is past the corner
        pass.t += dt / (O.shadow * pass.time); const k = clamp(pass.t, 0, 1);
        shadow.visible = k < 1; shadow.position.set(pass.from[0] + (pass.to[0] - pass.from[0]) * k, FLOORS[pass.f].y + pass.y, pass.from[1] + (pass.to[1] - pass.from[1]) * k); shadow.material.opacity = O.dark * Math.sin(Math.PI * clamp(k * 1.1, 0, 1)) ** 0.5; if (k >= 1) pass = null;
      }
    },
  };
}
