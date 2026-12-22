import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { CAMS } from './content/cameras.js';
import { GROUND } from './legend.js';
import { night } from './clock.js';

// The monitor of the four cameras in the base (docs/ETAP-MONITOR.md). Its state is kept in the flags of the scenes:
//   computer: true     the computer is on (green letters on the small screen)
//   monitor_on: true   the program runs (scene 3)
//   k1 … k4            'live', 'snow' (hardly visible), 'dead' (went dark); nothing = no signal
// Each camera is drawn once a second, one at a time, and only while the player is in the base.
// The four pictures are on the screen in the room; sitting down in front of it (✋) shows them on the whole phone: tap a field to
// enlarge it, tap again for all four. The hotel is not drawn meanwhile, but the night goes on: radio, scenes and pause work.
export const FIELDS = ['k1', 'k2', 'k3', 'k4']; // left to right, top to bottom

const SCREEN = `
uniform sampler2D map;
uniform vec4 field, state;
uniform float time;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = field.xy + vUv * field.zw, side = step(0.5, uv), px = 0.5 / vec2(${T.monitor.width * 2}.0, ${T.monitor.height * 2}.0);
  float s = side.y > 0.5 ? (side.x > 0.5 ? state.y : state.x) : (side.x > 0.5 ? state.w : state.z);
  vec3 c = texture2D(map, clamp(uv, side * 0.5 + px, side * 0.5 + 0.5 - px)).rgb;
  float n = hash(floor(uv / px * 0.5) + fract(time * 7.1) * 91.0);
  if (s < 0.5) c = vec3(0.05, 0.08, 0.3) + n * 0.03;   // no signal: an empty blue field
  else if (s > 2.5) c = vec3(0.015) + n * 0.02;        // dead: black
  else if (s > 1.5) c = mix(c * 0.4, vec3(n), 0.55 + 0.25 * hash(vec2(floor(uv.y * 60.0), floor(time * 12.0)))); // snow: hardly anything through the noise
  if (field.z > 0.9) c *= step(0.004, min(abs(uv.x - 0.5), abs(uv.y - 0.5))); // black lines between the four
  gl_FragColor = vec4(pow(c, vec3(2.2)), 1.0);
}`;
export const STATES = [undefined, 'live', 'snow', 'dead'];

export function createMonitor({ scene, level, player, ambient, audio, film, vhs, flags, zoneOf, onSit }) {
  const M = T.monitor, BASE = level.rooms.find((r) => r.f === GROUND && r.id === '7')?.name;
  const wall = new THREE.WebGLRenderTarget(M.width * 2, M.height * 2, { depthBuffer: false }); // the four pictures
  const eye = new THREE.PerspectiveCamera(60, M.width / M.height, 0.05, 40), shots = [0, 0, 0, 0];
  let turn = 0, wait = 0, fresh = 4; // fresh = pictures to draw at once, one a frame (you have just come in)

  // ---------- the screens in the room, and the big one in front of the player (one more scene with nothing else in it) ----------
  const shared = { map: { value: wall.texture }, state: { value: new THREE.Vector4() }, time: { value: 0 } };
  const picture = (w = 1, h = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: SCREEN, uniforms: { ...shared, field: { value: new THREE.Vector4(0, 0, 1, 1) } } }));
  const { monitor: big, terminal: small } = level.screens, hang = (mesh, s) => { mesh.position.set(s.x, s.y, s.z); mesh.rotation.y = Math.PI; level.groups[GROUND].add(mesh); return mesh; };
  const tube = hang(picture(big.w, big.h), big), cell = level.terminal, letters = new THREE.PlaneGeometry(small.w, small.h), uv = letters.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? cell.u1 : cell.u0, uv.getY(i) ? cell.v1 : cell.v0);
  const green = hang(new THREE.Mesh(letters, new THREE.MeshBasicMaterial({ map: level.floorMaps[1], fog: false })), small);
  const room = new THREE.Scene(), view = new THREE.OrthographicCamera(0, 1, 0, -1, -1, 1), sheet = picture();
  room.add(sheet);

  // ---------- on the phone: the frame, captions, buttons (index.html: #monitor) ----------
  const L = PL.monitor, el = document.getElementById('monitor');
  el.innerHTML = `<div class="glass">${FIELDS.map((_, i) => `<div class="f f${i}"><b></b><i></i><u></u></div>`).join('')}</div><button class="up">${L.up}</button>`;
  const glass = el.querySelector('.glass'), fields = [...el.querySelectorAll('.f')];
  let sitting = false, one = -1, heard = '', words = ''; // one = the enlarged field, -1 = all four
  // like every button of the game: counts when the finger is lifted on it (no click comes while another finger is down)
  const on = (e, sel) => { const b = e.target.closest?.(sel); return b && document.elementFromPoint(e.clientX, e.clientY)?.closest(sel) === b ? b : null; };
  el.addEventListener('pointerup', (e) => {
    if (on(e, '.up')) return api.stand();
    const f = on(e, '.f');
    if (f) api.enlarge(fields.indexOf(f));
  });
  function captions() {
    const clock = `${night.time >= 86400 ? L.dates[1] : L.dates[0]} ${String(Math.floor((night.time / 3600) % 24)).padStart(2, '0')}:${String(Math.floor((night.time / 60) % 60)).padStart(2, '0')}`;
    const key = [clock, one, ...FIELDS.map((k) => flags[k])].join();
    if (key === words) return;
    words = key;
    fields.forEach((f, i) => {
      const [name, state, time] = f.children, s = flags[FIELDS[i]];
      name.textContent = L.cams[FIELDS[i]];
      state.textContent = s === 'dead' ? L.dead : s ? '' : L.off;
      time.textContent = s ? clock : '';
      f.hidden = one >= 0 && one !== i;
    });
    glass.classList.toggle('one', one >= 0);
  }

  const inBase = () => zoneOf(player.state) === BASE;
  const placeOf = (i) => CAMS[FIELDS[i]];

  // One picture. The player's flashlight becomes the lamp of the camera (light without shadows goes through walls),
  // the floors it sees are switched on; then everything is as it was, whatever happens.
  function shoot(i, t) {
    const c = placeOf(i), L = player.light, P = L.position.clone(), aim = L.target.position.clone(), fog = scene.fog, density = fog?.density;
    const { intensity, distance, angle, penumbra, decay } = L, light = ambient.intensity;
    try {
      eye.position.set(...c.at); eye.lookAt(...c.to); eye.fov = c.fov; eye.updateProjectionMatrix();
      Object.assign(L, M.lamp, { intensity: c.lamp }); L.position.set(c.at[0], c.at[1] - 0.1, c.at[2]); L.target.position.set(...c.to); // brightness only: switching the light off would rebuild every shader
      ambient.intensity = T.ambient.intensity * c.dark;
      if (fog) fog.density = M.fog;
      level.show({ x: c.at[0], z: c.at[2], f: c.f }, c.sees);
      film(scene, eye, wall, [(i % 2) * M.width, i < 2 ? M.height : 0], t, { nv: c.color ? 0 : 1, gamma: c.gain });
      shots[i]++;
    } finally {
      Object.assign(L, { intensity, distance, angle, penumbra, decay }); L.position.copy(P); L.target.position.copy(aim);
      ambient.intensity = light;
      if (fog) fog.density = density;
      level.show(player.state);
    }
  }

  const api = {
    shots, wall, room, view,
    get sitting() { return sitting; },
    get one() { return one; },
    sit() {
      sitting = true; one = -1; fresh = 4; words = '';
      el.hidden = false;
      document.body.classList.add('sitting');
      vhs.vignette.value = 0.3; // the picture has its own dark corners
      captions();
      onSit?.();
    },
    stand() {
      sitting = false; one = -1;
      el.hidden = true;
      document.body.classList.remove('sitting');
      vhs.vignette.value = 1.2;
    },
    enlarge(i) { one = one === i || i < 0 ? -1 : i; audio.beep(1, 900); captions(); },
    // keys while sitting: 1–4 fields, Esc or E gets up; true = used up (nobody walks, Esc does not pause)
    key(code, down) {
      if (!sitting) return false;
      const n = /^Digit([1-4])$/.exec(code)?.[1];
      if (n) { if (down) api.enlarge(n - 1); return true; }
      if (code === 'Escape' || code === 'KeyE') { if (down) api.stand(); return true; }
      return false;
    },
    load() { api.stand(); heard = null; api.update(0); },
    update(dt) {
      wait += dt;
      FIELDS.forEach((k, i) => {
        shared.state.value.setComponent(i, Math.max(0, STATES.indexOf(flags[k])));
        const seen = sitting && flags[k] === 'live' && (one < 0 || one === i);
        if (seen) flags['sees_' + k] = true; else delete flags['sees_' + k]; // for the triggers of scenes
      });
      green.visible = !!flags.computer;
      tube.visible = !!flags.monitor_on;
      const now = [flags.computer, flags.monitor_on, ...FIELDS.map((k) => flags[k])].join();
      if (now !== heard) { // something was switched on or changed
        audio.crt(flags.monitor_on ? 2 : flags.computer ? 1 : 0, big);
        if (heard !== null) audio.zap(big);
        heard = now;
      }
      if (sitting) captions();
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
      if (!flags.monitor_on || !inBase()) { fresh = 4; return; }
      if (fresh) fresh--; else if (wait < M.every / 4) return;
      wait %= M.every / 4;
      const i = turn++ % 4;
      if (['live', 'snow'].includes(flags[FIELDS[i]])) shoot(i, t);
    },
  };
  api.load();
  return api;
}
