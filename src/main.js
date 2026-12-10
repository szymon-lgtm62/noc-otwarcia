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
import { createMenu } from './ui.js';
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
const fx = { shake: 0, flicker: 0, bright: false };
const events = createEvents({ level, player, audio, camcorder, fx });

const game = { state: 'menu', level, player, audio, camcorder, events, renderer, vhs, scene, ambient, fx, update };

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
  player.update(dt, inp);
  camcorder.update(dt);
  events.update(dt);
  audio.update(dt);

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
  // through the camcorder: zoom; night vision makes the dark visible
  const cs = camcorder.state;
  const fov = cs.raised ? T.camera.fovRaised : T.fov;
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 8); camera.updateProjectionMatrix(); }
  ambient.intensity = fx.bright ? 3 : T.ambient.intensity * (cs.nv ? T.camera.nvAmbient : 1);
  // door slam: camera shake, flashlight flicker
  fx.shake = Math.max(0, fx.shake - dt);
  if (fx.shake > 0) {
    camera.position.x += (Math.random() - 0.5) * fx.shake * 0.12;
    camera.position.y += (Math.random() - 0.5) * fx.shake * 0.12;
    camera.rotation.z += (Math.random() - 0.5) * fx.shake * 0.05;
  }
  fx.flicker = Math.max(0, fx.flicker - dt);
  player.light.intensity = T.flashlight.intensity * (fx.flicker > 0 ? (Math.random() < 0.45 ? 0.05 : 0.8) : 1);
}

const rotateQuery = matchMedia('(orientation: portrait) and (pointer: coarse)'); // same as #rotate in index.html
let last = 0;
renderer.setAnimationLoop((t) => {
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
  last = t;
  const inp = input.read();
  if (game.state !== 'play' || rotateQuery.matches) return; // start screen or rotate screen covers everything: game paused
  if (input.used) hint.classList.add('hide');
  update(dt, inp);
  render(scene, t);
  debug?.frame(dt);
});
