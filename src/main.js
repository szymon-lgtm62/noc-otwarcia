import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SURFACE } from './legend.js';
import { createRenderer } from './render.js';
import { loadLevel } from './level.js';
import { createPlayer } from './player.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createCamcorder } from './camera-rec.js';
import { createEvents } from './events.js';
import { createMenu, createHud } from './ui.js';
import { createClowns } from './clowns.js';
import { createDebug } from './debug.js';
import groundMap from './levels/ground.txt?raw';

document.getElementById('rotate').innerHTML = '↻<br>' + PL.rotate;

const scene = new THREE.Scene();
scene.background = new THREE.Color(T.fog.color);
scene.fog = new THREE.FogExp2(T.fog.color, T.fog.density);
const camera = new THREE.PerspectiveCamera(T.fov, 1, 0.05, 40);
scene.add(camera); // the audio listener rides on the camera
const { renderer, vhs, render } = createRenderer(camera);

const level = loadLevel(groundMap, scene);
const ambient = new THREE.AmbientLight(T.ambient.color, T.ambient.intensity);
scene.add(ambient);
const player = createPlayer(camera, level, scene);
const audio = createAudio(camera, scene);
const camcorder = createCamcorder({ audio, vhs });
const fx = { shake: 0, flicker: 0, bright: false, dying: 0 };
const clowns = createClowns({ scene, level, camera, player, camcorder });
player.setExtraSolid(clowns.occupies);

// Checkpoint ("last safe point"): where a rewound tape starts again
let checkpoint = null;
const saveCheckpoint = () => {
  const p = player.state, c = camcorder.state;
  checkpoint = { x: p.x, z: p.z, yaw: p.yaw, battery: c.battery, spares: c.spares, dead: c.dead, taken: level.pickups.map((b) => b.taken) };
};
const hud = createHud({ onRewind: () => rewind() });
const events = createEvents({ level, player, audio, camcorder, clowns, fx, ui: { subtitle: hud.subtitle, checkpoint: saveCheckpoint } });

const game = { state: 'menu', level, player, audio, camcorder, events, clowns, renderer, vhs, scene, ambient, fx, update, rewind: () => rewind() };

let debug = null;
const showDebug = () => {
  debug ??= createDebug(game);
  debug.setVisible(true);
};
const actions = { camera: () => camcorder.toggleRaise(), rec: () => camcorder.toggleRec(), nv: () => camcorder.toggleNv() };
const input = createInput(renderer.domElement, () => (debug ? debug.toggle() : showDebug()), (a) => game.state === 'play' && actions[a]?.());
if (new URLSearchParams(location.search).has('debug')) showDebug();

const hint = document.getElementById('hint');
createMenu({
  onFirstTap: () => { audio.unlock(); audio.musicBox(true); },
  onBrightness: (v) => { vhs.gamma.value = v; },
  onPlay: () => {
    audio.musicBox(false);
    audio.startAmbience();
    game.state = 'play';
    saveCheckpoint();
    document.getElementById('buttons').hidden = false;
    hint.textContent = matchMedia('(pointer: coarse)').matches ? PL.hintTouch : PL.hintDesktop;
    setTimeout(() => hint.classList.add('hide'), 8000);
  },
});

// iOS: block pinch-zoom and page bounce outside the debug panel and the menu slider
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest?.('#debug, #menu input')) e.preventDefault(); }, { passive: false });

// One game step: everything that moves. Also used by tests (window.__game.tick).
let stepCount = 0;
const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
function update(dt, inp) {
  if (game.state === 'dying') return dying(dt);
  if (game.state !== 'play') return; // menu or end screen: nothing moves
  player.update(dt, inp);
  // the camera's final view for this frame (zoom, shake) BEFORE anything decides whether it is seen
  const cs = camcorder.state;
  const fov = cs.raised ? T.camera.fovRaised : T.fov;
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  fx.shake = Math.max(0, fx.shake - dt);
  if (fx.shake > 0) {
    camera.position.x += (Math.random() - 0.5) * fx.shake * 0.12;
    camera.position.y += (Math.random() - 0.5) * fx.shake * 0.12;
    camera.rotation.z += (Math.random() - 0.5) * fx.shake * 0.05;
  }
  clowns.beginFrame();
  camcorder.update(dt);
  events.update(dt);
  audio.update(dt);
  // clowns: the closer an awake one is, the worse the picture, the louder the drone, the more the light flickers
  const near = clowns.update(dt, attack);
  if (game.state !== 'play') return;
  camcorder.disturbance = near * 0.45;
  audio.setDread(near);
  if (near > 0.55 && Math.random() < near * dt * 1.5) fx.flicker = Math.max(fx.flicker, 0.12 + Math.random() * 0.2);

  const p = player.state;
  // footsteps on the floor you stand on
  const steps = Math.floor(p.bob / Math.PI);
  if (steps !== stepCount) {
    stepCount = steps;
    audio.step(SURFACE[level.styleAt(Math.floor(p.x), Math.floor(p.z))], inp.run);
  }
  // batteries lying around: walk over them to take them
  for (const b of level.pickups) {
    if (b.taken || Math.hypot(b.x - p.x, b.z - p.z) > T.camera.pickupDistance) continue;
    b.taken = true;
    level.meshes.batteries.setMatrixAt(b.index, hidden);
    level.meshes.batteries.instanceMatrix.needsUpdate = true;
    camcorder.addBattery();
  }
  ambient.intensity = fx.bright ? 3 : T.ambient.intensity * (cs.nv ? T.camera.nvAmbient : 1);
  fx.flicker = Math.max(0, fx.flicker - dt);
  player.light.intensity = T.flashlight.intensity * (fx.flicker > 0 ? (Math.random() < 0.45 ? 0.05 : 0.8) : 1);
}

// End of tape: the camera drops, the picture breaks up, silence, "KONIEC TAŚMY"
function attack() {
  game.state = 'dying';
  fx.dying = 0;
  camcorder.state.rec = false;
  audio.fall();
  audio.staticBurst(1.6, 0.4);
  try { navigator.vibrate?.(200); } catch {}
}
function dying(dt) {
  fx.dying += dt;
  const D = T.death, k = Math.min(1, fx.dying / D.fall);
  camera.position.y = T.eyeHeight * (1 - k) + 0.25 * k; // the camera falls to the floor and rolls
  camera.rotation.z = k * 1.35;
  camera.rotation.x = -k * 0.3;
  vhs.disturbance.value = Math.min(1, 0.6 + fx.dying);
  vhs.blackout.value = Math.max(0, (fx.dying - (D.end - 1)) / 0.8);
  if (fx.dying > D.silenceAt && !fx.silenced) { fx.silenced = true; audio.silence(6); }
  if (fx.dying > D.end && game.state === 'dying') { game.state = 'over'; try { document.exitPointerLock?.(); } catch {} hud.showEnd(); }
}
function rewind() {
  const c = checkpoint;
  player.teleport(c.x, c.z, c.yaw);
  Object.assign(camcorder.state, { battery: c.battery, spares: c.spares, dead: c.dead, rec: false, nv: false, glitch: 0.6 });
  if (camcorder.state.raised) camcorder.toggleRaise();
  // batteries picked up after the checkpoint lie where they were again
  level.pickups.forEach((b, i) => {
    if (b.taken === c.taken[i]) return;
    b.taken = c.taken[i];
    level.meshes.batteries.setMatrixAt(b.index, b.taken ? hidden : new THREE.Matrix4().makeTranslation(b.x, 0, b.z));
    level.meshes.batteries.instanceMatrix.needsUpdate = true;
  });
  clowns.reset();
  vhs.blackout.value = 0;
  camera.fov = T.fov;
  camera.updateProjectionMatrix();
  Object.assign(fx, { silenced: false, dying: 0, flicker: 0, shake: 0 });
  game.state = 'play';
}

const rotateQuery = matchMedia('(orientation: portrait) and (pointer: coarse)'); // same as #rotate in index.html
let last = 0;
renderer.setAnimationLoop((t) => {
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
  last = t;
  const inp = input.read();
  if (!(game.state === 'play' || game.state === 'dying') || rotateQuery.matches) return; // menus / rotate screen: game paused
  if (input.used) hint.classList.add('hide');
  if (!game.paused) update(dt, inp); // tests pause the loop and step the game themselves
  render(scene, t);
  debug?.frame(dt);
});
