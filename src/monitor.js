import * as THREE from 'three';
import { T } from './tuning.js';
import { WAIT } from './loader.js';
import { PL } from './content/pl.js';
import { pix } from './icons.js';
import { shine } from './signs.js';
import { CAMS, CLIPS, LENS } from './content/cameras.js';
import { FLOORS, GROUND } from './legend.js';
import { night } from './clock.js';
import { ROLES } from './cast.js';
import { pressed } from './input.js';

// The monitor of the four cameras in the base (docs/ETAP-MONITOR.md). Its state is kept in the flags of the scenes:
//   computer: true     the computer is on (green letters on the small screen)
//   monitor_on: true   the program runs (scene 3)
//   k2_attic: true     camera 2 stands in the attic (scene 23)
//   k1 … k4            'live', 'snow' (hardly visible), 'dead' (went dark); nothing = no signal
// One camera at a time is drawn, and only while the player is in the base and has the monitor in view: often (T.monitor.smooth) the enlarged one
// and those with somebody in the picture, seldom (T.monitor.idle) the empty ones.
// The four pictures are on the screen in the room; sitting down in front of it (✋) shows them on the whole phone: tap a field to
// enlarge it, tap again for all four. The hotel is not drawn meanwhile, but the night goes on: radio, scenes and pause work.
// ◀◀ held rewinds the whole monitor, let go it plays from there. Nothing is filmed: what was different then is in the clips that
// scenes put on the tape (CLIPS in content/cameras.js); a rewound picture is drawn anew with them, then all is put back.
// For the triggers of scenes: flags sitting, sees_k1 … sees_k4 (the camera is in view right now) and seen_<clip> (watched to its end).
export const FIELDS = ['k1', 'k2', 'k3', 'k4']; // left to right, top to bottom

const SCREEN = `
uniform sampler2D map;
uniform vec4 field, state;
uniform float time, tape; // tape: 0 live, 1 playing, 2 winding forward, -2 back
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  const float K = float(${T.monitor.tube}); // an old picture tube: bulging glass, lines, a bar rolling through, a camera that slips now and then
  vec2 b = vUv * 2.0 - 1.0; b *= 1.0 + K * 0.075 * (dot(b, b) - 1.0) * vec2(0.8, 1.0); // the middles of the edges stay where they are, the corners are pulled in
  vec2 at = b * 0.5 + 0.5, rim = 1.0 - abs(b); float glass = K > 0.0 ? smoothstep(0.0, 0.02, min(rim.x, rim.y)) : 1.0;
  at = clamp(at, 0.0, 1.0);
  vec2 uv = field.xy + at * field.zw, px = 0.5 / vec2(${T.monitor.width * 2}.0, ${T.monitor.height * 2}.0);
  float line = floor(vUv.y * 120.0), bar = 0.0;
  if (tape != 0.0) { // torn lines, and bars of noise rolling over the picture while it winds
    float fast = step(1.5, abs(tape)), roll = fract(vUv.y * 2.5 + time * 1.7 * sign(tape));
    bar = mix(smoothstep(0.94, 0.97, 1.0 - vUv.y) * 0.8, smoothstep(0.7, 0.78, roll) * smoothstep(1.0, 0.92, roll), fast);
    uv.x += (hash(vec2(line, floor(time * 20.0))) - 0.5) * (0.004 + 0.012 * fast + 0.05 * bar) * field.z;
    uv = clamp(uv, field.xy + px, field.xy + field.zw - px);
  }
  vec2 side = step(0.5, uv);
  float s = side.y > 0.5 ? (side.x > 0.5 ? state.y : state.x) : (side.x > 0.5 ? state.w : state.z);
  vec2 lo = side * 0.5 + px, hi = side * 0.5 + 0.5 - px, look = uv;
  float own = side.x + side.y * 2.0, beat = floor(time * 5.0 + own * 1.7), slip = K * step(0.985, hash(vec2(beat, own + 3.0))); // for a fifth of a second one of the cameras loses its hold
  look.y = side.y * 0.5 + 0.5 * fract((uv.y - side.y * 0.5) * 2.0 + slip * (0.06 + 0.2 * fract(time * 5.0 + own * 1.7)));
  look.x += K * ((hash(vec2(line, floor(time * 24.0))) - 0.5) * 0.0016 + slip * 0.012 * sin(uv.y * 40.0)) * field.z;
  vec2 fringe = vec2(K * 0.0016 * b.x * field.z, 0.0);
  vec3 c = vec3(texture2D(map, clamp(look + fringe, lo, hi)).r, texture2D(map, clamp(look, lo, hi)).g, texture2D(map, clamp(look - fringe, lo, hi)).b);
  float n = hash(floor(uv / px * 0.5) + fract(time * 7.1) * 91.0);
  if (s < 0.5) c = vec3(0.05, 0.08, 0.3) + n * 0.03;   // no signal: an empty blue field
  else if (s > 2.5) c = vec3(0.015) + n * 0.02;        // dead: black
  else if (s > 1.1 && s < 1.5) c = mix(c, vec3(n), 0.2 + 0.45 * step(0.93, hash(vec2(floor(uv.y * 60.0), floor(time * 14.0))))); // a little noise, torn lines: something is about to happen
  else if (s > 1.5) c = mix(c * 0.4, vec3(n), 0.42 + 0.25 * hash(vec2(floor(uv.y * 60.0), floor(time * 12.0)))); // snow: hardly anything through the noise
  c = mix(c, vec3(n * 0.8 + 0.1), bar * 0.8);
  if (field.z > 0.9) c *= step(0.004, min(abs(uv.x - 0.5), abs(uv.y - 0.5))); // black lines between the four
  if (K > 0.0) {
    float hum = fract(at.y + time * 0.09);
    c *= 1.0 + K * (0.16 * smoothstep(0.0, 0.1, hum) * (1.0 - smoothstep(0.1, 0.22, hum)) - 0.13 * mod(floor(gl_FragCoord.y), 2.0)); // the bar, the lines
    c += K * (n - 0.5) * 0.05;
    c *= 1.0 - K * 0.42 * pow(dot(b, b) * 0.5, 1.6);                      // the picture is weaker towards the corners
    c += K * vec3(0.05, 0.055, 0.05) * (1.0 - smoothstep(0.0, 0.55, length((vUv - vec2(0.2, 0.9)) * vec2(0.9, 2.2)))); // the room in the glass
    c = max(c, 0.0) * glass;
  }
  gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0);
}`;
const LET_GO = 3; // K3: by then they have let go of the camera (it shakes) and step back for real
const LENS_ROLE = { k1: 'baza', k2: 'piwnica', k3: 'pietro', k4: 'piwnica' }; // who puts up which camera
export const STATES = [undefined, 'live', 'snow', 'dead'];

export function createMonitor({ scene, level, player, ambient, audio, crew, dolls, film, vhs, flags, zoneOf, onSit, offTape = () => [], seenBy = () => [] }) {
  const M = T.monitor, BASE = level.rooms.find((r) => r.f === GROUND && r.id === '7')?.name;
  const wall = new THREE.WebGLRenderTarget(M.width * 2, M.height * 2, { depthBuffer: false }); // the four pictures
  const eye = new THREE.PerspectiveCamera(60, M.width / M.height, 0.05, 40), shots = [0, 0, 0, 0];
  let clock = 0, looked = false, peek = 0; // looked = the screen in the room was drawn in the last frame; peek = seconds to the next look at who is in the pictures
  const last = [0, 0, 0, 0], lively = [false, false, false, false], refresh = () => last.fill(-Infinity); // last = when each was drawn; refresh: all of them at once, one a frame (you have just sat down); lively = something moves there

  // ---------- the screens in the room, and the big one in front of the player (one more scene with nothing else in it) ----------
  const shared = { map: { value: wall.texture }, state: { value: new THREE.Vector4() }, time: { value: 0 }, tape: { value: 0 } };
  const picture = (w = 1, h = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SCREEN, uniforms: { ...shared, field: { value: new THREE.Vector4(0, 0, 1, 1) } } }));
  const { monitor: big, terminal: small } = level.screens, hang = (mesh, s) => { mesh.position.set(s.x, s.y, s.z); mesh.rotation.y = Math.PI; level.groups[GROUND].add(mesh); return mesh; };
  const tube = hang(picture(big.w, big.h), big), cell = level.terminal, letters = new THREE.PlaneGeometry(small.w, small.h), uv = letters.attributes.uv;
  tube.onBeforeRender = () => (looked = true);
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? cell.u1 : cell.u0, uv.getY(i) ? cell.v1 : cell.v0);
  const green = hang(new THREE.Mesh(letters, new THREE.MeshBasicMaterial({ map: level.floorMaps[1], fog: false })), small);
  const room = new THREE.Scene(), view = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1), sheet = picture();
  room.add(sheet);

  // ---------- on the phone: the frame, captions, buttons (index.html: #monitor) ----------
  const L = PL.monitor, el = document.getElementById('monitor');
  el.innerHTML = `<div class="glass">${FIELDS.map((_, i) => `<div class="f f${i}"><b></b><i></i><u></u></div>`).join('')}<em></em></div><button class="up">${L.up}</button>
    <button class="w back" aria-label="${L.rewind}">${pix('◀◀')}</button><button class="w ahead" aria-label="${L.ahead}">${pix('▶▶')}</button><button class="now">${L.now}</button>`;
  const glass = el.querySelector('.glass'), fields = [...el.querySelectorAll('.f')], tag = el.querySelector('em'), toNow = el.querySelector('.now');
  let sitting = false, one = -1, heard = '', words = ''; // one = the enlarged field, -1 = all four
  el.addEventListener('pointerup', (e) => {
    if (e.pointerId === finger) return release(e);
    if (pressed(e, '.up')) return api.stand();
    if (pressed(e, '.now')) { back = 0; refresh(); return press(0); }
    const f = pressed(e, '.f');
    if (f) api.enlarge(fields.indexOf(f));
  });
  // ◀◀ ▶▶ work while they are held, with any finger (the others may use the radio meanwhile)
  let finger = null;
  const release = (e) => { if (e.pointerId === finger) { finger = null; press(0); } };
  el.addEventListener('pointerdown', (e) => {
    const b = e.target.closest?.('.w');
    if (!b || finger !== null) return;
    finger = e.pointerId;
    try { b.setPointerCapture(e.pointerId); } catch {}
    press(b.classList.contains('back') ? -1 : 1);
  });
  for (const k of ['pointercancel', 'lostpointercapture']) el.addEventListener(k, release);
  const letGo = () => { finger = null; press(0); }; // the tape stops winding, whatever held the button
  addEventListener('blur', letGo);
  function captions() {
    const t = night.time - back * T.night.speed, clock = `${t >= 86400 ? L.dates[1] : L.dates[0]} ${String(Math.floor((t / 3600) % 24)).padStart(2, '0')}:${String(Math.floor((t / 60) % 60)).padStart(2, '0')}`;
    const mode = wind ? (wind < 0 ? 'back' : 'forward') : back ? 'play' : 'live', key = [clock, one, mode, flags.k2_attic, ...FIELDS.map((k) => flags[k])].join();
    if (key === words) return;
    words = key;
    tag.innerHTML = pix(L[mode]);
    tag.className = mode;
    toNow.hidden = !back;
    fields.forEach((f, i) => {
      const [name, state, time] = f.children, s = flags[FIELDS[i]];
      name.textContent = L.cams[placeOf(i)];
      state.textContent = s === 'dead' ? L.dead : s === 'snow' ? (back ? '' : L.off) : s ? '' : L.off;
      time.textContent = s ? clock : '';
      f.hidden = one >= 0 && one !== i;
    });
    glass.classList.toggle('one', one >= 0);
    document.body.classList.toggle('four', one < 0);
  }

  const inBase = () => zoneOf(player.state) === BASE;
  const field = (c) => c.cam.slice(0, 2); // which of the four a clip belongs to: k2_attic is K2
  const placeOf = (i) => (FIELDS[i] === 'k2' && flags.k2_attic ? 'k2_attic' : FIELDS[i]);

  // ---------- the tape: seconds of play since the start of the night; since = when the last camera came on (nothing older on it); back = how far it is rewound, 0 = now ----------
  const noise = {}; // cameras with noise for a moment: { k1: seconds left }; not saved
  let time = 0, since = 0, tape = [], back = 0, wind = 0, held = 0, from = 0; // wind: -1 back, 1 forward; held = seconds the button is down, from = where that began
  const furthest = () => Math.min(time - since, Math.max(M.back, ...tape.map((c) => time - c.at + M.lead)));
  function press(dir) { if (dir === wind) return; wind = dir; held = 0; from = back; audio.tape(!!dir); if (dir) step(-dir * M.step); else refresh(); }
  function step(d) {
    const was = back;
    back = Math.max(0, Math.min(furthest(), back + d));
    for (const c of tape) { // back past something that happened, or forward to something not yet seen: stop just before it
      const stop = Math.min(furthest(), time - c.at + M.lead);
      if (d > 0 ? from < stop - 0.5 && was < stop && back >= stop : !flags['seen_' + c.id] && from > stop + 0.5 && was > stop && back <= stop) { back = stop; return press(0); }
    }
    if (!back && was) press(0);
  }
  // what the clips say about a thing at this moment of the tape: the first one of this camera that is not over yet
  function past(cam, what) {
    const at = time - back, c = tape.filter((c) => CLIPS[c.id].cam === cam && CLIPS[c.id][what] && at < c.at + CLIPS[c.id].seconds).sort((a, b) => a.at - b.at)[0];
    if (!c) return undefined;
    const keys = CLIPS[c.id][what], s = Math.max(keys[0][0], at - c.at);
    let i = 0;
    while (keys[i + 1]?.[0] <= s) i++;
    const a = keys[i], b = keys[i + 1];
    if (!b || b.length !== a.length) return { v: a.slice(1) };
    return { v: a.slice(1).map((v, k) => v + ((b[k + 1] - v) * (s - a[0])) / (b[0] - a[0])), to: b.slice(1), from: a.slice(1) };
  }
  // Put the hotel as it was in front of this camera (only its looks: nothing really moves)
  function rewound(cam) {
    const c = CAMS[cam], f = c.on ?? c.f, who = {}, doll = past(cam, 'doll');
    const place = (p) => { // someone at a spot: turned the way they walk, or to the camera
      if (!p?.v.length) return null;
      const [x, z, yaw, tilt, lie] = p.v, [dx, dz] = p.to && (p.to[0] !== p.from[0] || p.to[1] !== p.from[1]) ? [p.to[0] - p.from[0], p.to[1] - p.from[1]] : [c.at[0] - x, c.at[2] - z];
      return { x, z, f, y: FLOORS[f].y, yaw: yaw ?? Math.atan2(-dx, -dz), tilt: tilt || 0, lie: !!lie };
    };
    for (const role of ROLES) {
      const p = past(cam, role), real = crew.list.find((q) => q.role === role);
      who[role] = p ? place(p) : real.visible && !real.moving ? real : null;
    }
    crew.pose(who);
    if (doll) dolls.pose(place(doll));
    for (const d of Object.values(level.doors)) { const p = past(cam, d.id); if (p) level.pose(d.id, p.v[0] * d.swing); }
  }

  // Somebody right in front of the lens (LENS): only in this picture; where they really stand, or what they do next, is in the scene
  let bit = null, jolt = 0, light = 0; // { id: which camera, t }; jolt = K3 has been shaken (1 … 0); light = seconds of light noise in all the pictures
  function lens({ id, t }) {
    const c = CAMS[id], p = crew.people.find((q) => q.role === LENS_ROLE[id]), L = LENS[id === 'k3' ? 'k3' : p.fig.id], f = c.on ?? c.f, K = L.keys;
    let i = 0; while (K[i + 1]?.[0] <= t) i++;
    const a = K[i], b = K[i + 1] || a, s = b === a ? 0 : (t - a[0]) / (b[0] - a[0]), e = s * s * (3 - 2 * s), [d, r, h, turn, tilt] = a.slice(1).map((v, k) => v + (b[k + 1] - v) * e);
    const n = Math.hypot(c.to[0] - c.at[0], c.to[2] - c.at[2]), fx = (c.to[0] - c.at[0]) / n, fz = (c.to[2] - c.at[2]) / n, drop = (c.to[1] - c.at[1]) / n, at = (d, r, h) => new THREE.Vector3(c.at[0] + fx * d - fz * r, c.at[1] + drop * d + h, c.at[2] + fz * d + fx * r);
    const o = at(d, r, h), W = L.wipe || [0, 0, 1], on = Math.max(0, Math.min(1, (t - W[0]) / 0.25, (W[1] - t) / 0.25)), hold = L.grip ? Math.max(0, Math.min(1, (L.grip - t) / 0.3)) : 0, q = Math.sin(((t - W[0]) / W[2]) * Math.PI), B = L.breathe;
    return { [p.role]: { x: o.x, z: o.z, f, up: o.y - p.fig.height * 0.93, yaw: Math.atan2(fx, fz) + turn, tilt: 0, bow: tilt, hy: 0, hp: 0, plain: true, talk: B && t > B[0] && t < B[1] ? 0.7 : p.talk, hands: hold ? Object.fromEntries([['R', 1], ['L', -1]].map(([h, s]) => [h, [at(0.3, s * (0.17 + 0.012 * Math.sin(t * 9 + s)), -0.13 + 0.015 * Math.sin(t * 7)), hold]])) : on ? { R: [at(0.1 / Math.tan((c.fov * Math.PI) / 360), q * 0.13, 0.03 + 0.05 * Math.cos(((t - W[0]) / W[2]) * Math.PI)), on] } : null } };
  }

  // The clip of this camera that is on right now (from a little before it): it may ask for a closer look
  const zoomed = (cam) => { const at = time - back; return back ? tape.map((c) => ({ c, k: CLIPS[c.id] })).find(({ c, k }) => k.cam === cam && k.zoom && at > c.at - M.lead - 1 && at < c.at + k.seconds)?.k.zoom : null; };

  // In which pictures is somebody (on the tape: does something happen), so that they have to be drawn smoothly?
  function look() {
    const at = time - back, on = back ? tape.filter((c) => at > c.at - 1 && at < c.at + CLIPS[c.id].seconds).map((c) => field(CLIPS[c.id]))
      : crew.people.flatMap((p) => (p.visible ? seenBy([{ x: p.x, y: p.y + 0.9, z: p.z }, { x: p.x, y: p.y + 1.5, z: p.z }]) : []));
    FIELDS.forEach((k, i) => (lively[i] = on.includes(k) || !!noise[k] || light > 0 || (!back && bit?.id === k)));
  }

  // One picture. The player's flashlight becomes the lamp of the camera (light without shadows goes through walls),
  // the floors it sees are switched on; then everything is as it was, whatever happens.
  function shoot(i, t) {
    const cam = placeOf(i), c = CAMS[cam], L = player.light, P = L.position.clone(), aim = L.target.position.clone(), fog = scene.fog, density = fog?.density;
    const { intensity, distance, angle, penumbra, decay } = L, light = ambient.intensity;
    const angles = Object.values(level.doors).map((d) => [d, d.angle]);
    try {
      const near = !back && bit?.id === cam; if (back) rewound(cam); else if (near) crew.pose({ baza: true, piwnica: true, pietro: true, ...lens(bit) });
      crew.lit(c.color ? 0 : M.people); shine(M.sign); const [dim = 1, lamp = 1] = offTape(true, cam, back ? time - back : null, past), { to, fov } = zoomed(cam) || c;
      eye.position.set(...c.at); eye.lookAt(...to); eye.fov = fov; eye.updateProjectionMatrix();
      if (near && cam === 'k3') { const q = Math.max(0, 1 - bit.t / 2.5), shaky = bit.t < 2.6 ? 1 : 0; eye.rotateZ(0.3 * q * q + 0.012 * shaky * Math.sin(bit.t * 23)); eye.rotateX(0.05 * q * Math.sin(bit.t * 5) + 0.008 * shaky * Math.sin(bit.t * 31)); } // being screwed on: crooked, then straight
      if (cam === 'k3' && jolt && !back) { eye.rotateZ(T.k3.jolt * jolt * Math.sin(clock * 47)); eye.rotateX(T.k3.jolt * jolt * Math.cos(clock * 39)); }
      Object.assign(L, M.lamp, { intensity: c.lamp * lamp * (near ? M.near : 1) }); L.position.set(c.at[0], c.at[1] - 0.1, c.at[2]); L.target.position.set(...to); // brightness only: switching the light off would rebuild every shader
      ambient.intensity = T.ambient.intensity * c.dark * dim;
      if (fog) fog.density = M.fog;
      level.show({ x: c.at[0], z: c.at[2], f: c.f }, c.sees);
      film(scene, eye, wall, [(i % 2) * M.width, i < 2 ? M.height : 0], t, { nv: c.color ? 0 : 1, gamma: c.gain * (0.4 + 0.6 * dim) });
      shots[i]++;
    } finally {
      if (back) { angles.forEach(([d, a]) => d.angle !== a && level.pose(d.id, a)); dolls.pose(); }
      if (back || bit) crew.pose();
      crew.lit(0); shine(); offTape(false);
      Object.assign(L, { intensity, distance, angle, penumbra, decay }); L.position.copy(P); L.target.position.copy(aim);
      ambient.intensity = light;
      if (fog) fog.density = density;
      level.show(player.state);
    }
  }

  const api = {
    shots, wall, room, view, refresh,
    get states() { return FIELDS.map((k, i) => STATES[Math.round(shared.state.value.getComponent(i))]); }, // what the four pictures show, for tests
    get lively() { return [...lively]; },
    get sitting() { return sitting; },
    get one() { return one; },
    get back() { return back; },
    get winding() { return wind; },
    get tape() { return tape.map((c) => ({ ...c })); },
    // something happens in front of a camera right now: remember it on the tape
    record(id, at = time) { tape = tape.filter((c) => c.id !== id); if (CLIPS[id]) { tape.push({ id, at, watched: 0 }); since = Math.min(since, at - M.lead); } }, // at = when it was, if not right now
    get now() { return time; },
    // seconds since the beginning of this clip in the picture you are watching (less than 0: just before it), or null
    playing(id) { const c = tape.find((q) => q.id === id), i = c && FIELDS.indexOf(field(CLIPS[id])), at = c && time - back - c.at; return c && sitting && back && !wind && (one < 0 || one === i) && at > -M.lead - 1 && at < CLIPS[id].seconds ? at : null; },
    // only noise in the picture of a camera for a few seconds (a doll comes or goes there, haunt.js)
    disturb(id, seconds, quiet) { if (!noise[id] && !quiet) audio.zap(big); noise[id] = seconds; peek = 0; },
    speckle(seconds) { letGo(); back = 0; light = seconds; refresh(); /* nobody misses it on the tape */ audio.file('zaklocenia', big) || audio.zap(big); peek = 0; },
    jolt() { jolt = 1; },
    // somebody puts this camera up: all four pictures come back, and they are right in front of the lens (LENS) until you have looked at it
    lens(id) { bit = { id, t: 0 }; one = -1; peek = 0; refresh(); },
    get lens_on() { return bit && { ...bit }; },
    disturbed: (id) => !!noise[id],
    wind: press,
    letGo,
    sit() {
      sitting = true; one = -1; refresh(); words = '';
      el.hidden = false;
      document.body.classList.add('sitting');
      vhs.vignette.value = 0.3; // the picture has its own dark corners
      captions();
      onSit?.();
    },
    stand() {
      sitting = false; one = -1; back = 0; letGo();
      el.hidden = true;
      document.body.classList.remove('sitting');
      vhs.vignette.value = 1.2;
    },
    enlarge(i) { api.show(one === i ? -1 : i); audio.beep(1, 900); },
    show(i) { one = i; if (one >= 0 && flags[FIELDS[i]] === 'live') flags['checked_' + FIELDS[i]] = true; refresh(); if (sitting) captions(); }, // -1 = all four; a scene does it too
    // keys while sitting: 1–4 fields, Esc or E gets up; true = used up (nobody walks, Esc does not pause)
    key(code, down) {
      if (!sitting) return false;
      const n = /^Digit([1-4])$/.exec(code)?.[1];
      if (n) { if (down) api.enlarge(n - 1); return true; }
      if (code === 'ArrowLeft' || code === 'ArrowRight') { press(down ? (code === 'ArrowLeft' ? -1 : 1) : 0); return true; }
      if (code === 'Escape' || code === 'KeyE') { if (down) api.stand(); return true; }
      return false;
    },
    // Saving: the clock of the tape and what is on it (the cameras are flags); a cassette without it starts with an empty tape
    save: () => ({ time, since, tape: api.tape }),
    load(d) {
      ({ time, since, tape } = { time: 0, since: 0, tape: [], ...JSON.parse(JSON.stringify(d || {})) });
      tape = tape.filter((c) => CLIPS[c.id]); bit = null; jolt = light = 0;
      for (const id in noise) delete noise[id];
      api.stand(); heard = null; api.update(0);
    },
    update(dt) {
      clock += dt;
      time += dt;
      if (sitting && (peek -= dt) <= 0) { peek = 0.2; look(); }
      light = Math.max(0, light - dt); jolt = jolt > 0.02 ? jolt * Math.exp(-dt * 5) : 0;
      for (const id in noise) if ((noise[id] -= dt) <= 0) { delete noise[id]; refresh(); }
      if (bit) { // they stay at the lens until you have looked at the picture and they have begun to say their line; on K3 they let go by themselves
        const p = crew.people.find((q) => q.role === LENS_ROLE[bit.id]), L = LENS[bit.id === 'k3' ? 'k3' : p.fig.id], k3 = bit.id === 'k3', end = k3 ? LET_GO : L.keys[L.keys.length - 1][0];
        if (p.talk > 0.05) bit.spoke = true;
        bit.t = Math.min(bit.t + dt, k3 || bit.t > L.hold || (bit.spoke && flags['checked_' + bit.id]) ? Infinity : L.hold);
        if (bit.t >= end) bit = null;
      }
      if (wind) { held += dt; step(-wind * M.wind * (1 + held) * dt); }
      if (back) for (const c of tape) { // watched on the rewound tape: most of it, up to its end
        const k = CLIPS[c.id], at = time - back - c.at, i = FIELDS.indexOf(field(k));
        if (!sitting || wind || at < 0 || at > k.seconds || !(one < 0 || one === i) || flags[field(k)] !== 'live') continue;
        if ((c.watched += dt) > k.seconds / 2 && at > k.seconds - 0.5) flags['seen_' + c.id] = true;
      }
      shared.tape.value = wind ? wind * 2 : back ? 1 : 0;
      FIELDS.forEach((k, i) => {
        const at = time - back, clips = back ? tape.filter((c) => CLIPS[c.id].snow && field(CLIPS[c.id]) === k) : [];
        const torn = back ? clips.some((c) => CLIPS[c.id].snow.some(([a, b]) => at > c.at + a && at < Math.min(c.at + b, c.until ?? Infinity))) : noise[k];
        const broke = flags[k] === 'snow' && clips.some((c) => CLIPS[c.id].snow.some(([, b]) => b === Infinity)); // broken now, but on the tape it still works before that moment
        const s = Math.max(0, STATES.indexOf(broke || flags[k] === 'live' ? (torn ? 'snow' : 'live') : flags[k]));
        shared.state.value.setComponent(i, s === 1 && light && !back ? 1.22 : s);
        const seen = sitting && !back && flags[k] === 'live' && (one < 0 || one === i);
        if (seen) flags['sees_' + k] = true; else delete flags['sees_' + k]; // for the triggers of scenes
      });
      if (sitting) flags.sitting = true; else delete flags.sitting;
      green.visible = !!flags.computer;
      tube.visible = !!flags.monitor_on;
      const now = [flags.computer, flags.monitor_on, ...FIELDS.map((k) => flags[k])].join();
      if (now !== heard) { // something was switched on or changed
        audio.crt(flags.monitor_on ? 2 : flags.computer ? 1 : 0, big);
        if (heard !== null) {
          (flags.monitor_on && !heard.split(',')[1] && audio.file('ekran-start', big)) || audio.zap(big);
          const was = heard.split(',').slice(2);
          for (const c of tape) if (flags[field(CLIPS[c.id])] === 'live' && was[FIELDS.indexOf(field(CLIPS[c.id]))] === 'snow') c.until ??= time; // the noise on the tape ends where the camera was mended
          if (FIELDS.some((k, i) => flags[k] && !was[i])) since = Math.min(time, ...tape.map((c) => c.at - M.lead)); // a camera switched on for the first time (one that works again keeps its tape); what is on the tape can still be rewound to
        }
        heard = now;
      }
      if (sitting) captions();
    },
    // while the game is being built: every camera and the frame with its buttons (nobody sees it) made once, so that sitting down is smooth
    *warm() {
      for (const i of FIELDS.keys()) { shoot(i, 0); yield; }
      el.style.visibility = 'hidden'; el.hidden = false;
      yield WAIT; yield WAIT;
      el.hidden = !sitting; el.style.visibility = '';
    },
    // once a frame, before the game's own picture: at most one camera
    draw(t) {
      shared.time.value = (t / 1000) % 1000;
      if (sitting) { // the big screen lies exactly under the glass of the page, in screen pixels
        const r = glass.getBoundingClientRect();
        view.right = innerWidth; view.bottom = -innerHeight; view.updateProjectionMatrix();
        sheet.position.set(r.left + r.width / 2, -r.top - r.height / 2, 0); sheet.scale.set(r.width, r.height, 1);
        sheet.material.uniforms.field.value.set(one < 0 ? 0 : (one % 2) / 2, one < 0 || one > 1 ? 0 : 0.5, one < 0 ? 1 : 0.5, one < 0 ? 1 : 0.5);
      }
      const watched = sitting || looked;
      looked = false;
      if (!flags.monitor_on || !watched || !inBase()) return;
      let i = -1, late = 1; // the one that has waited longest for its turn
      for (const k of FIELDS.keys()) {
        if (!['live', 'snow'].includes(flags[FIELDS[k]]) || (sitting && one >= 0 && one !== k)) continue;
        const q = (clock - last[k]) / (!sitting ? M.every : one === k ? M.full : lively[k] ? M.smooth : M.idle) + 1e-6;
        if (q >= late && (q > late || i < 0)) { late = q; i = k; }
      }
      if (i < 0) return;
      last[i] = clock; shoot(i, t);
    },
  };
  api.load();
  return api;
}
