import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { createRenderer } from './render.js';
import { loadLevel } from './level.js';
import { createPlayer } from './player.js';
import { createInput } from './input.js';
import { createDebug } from './debug.js';
import groundMap from './levels/ground.txt?raw';

document.getElementById('rotate').innerHTML = '↻<br>' + PL.rotate;

const scene = new THREE.Scene();
scene.background = new THREE.Color(T.fog.color);
scene.fog = new THREE.FogExp2(T.fog.color, T.fog.density);
const camera = new THREE.PerspectiveCamera(T.fov, 1, 0.05, 40);
const renderer = createRenderer(camera);

const level = loadLevel(groundMap, scene);
const ambient = new THREE.AmbientLight(T.ambient.color, T.ambient.intensity);
scene.add(ambient);
const player = createPlayer(camera, level, scene);

let debug = null;
const showDebug = () => {
  debug ??= createDebug({ level, player, renderer, scene, ambient });
  debug.setVisible(true);
};
const input = createInput(renderer.domElement, () => (debug ? debug.toggle() : showDebug()));
if (new URLSearchParams(location.search).has('debug')) showDebug();

// Controls hint, fades after the first touch/key or 8 s
const hint = document.getElementById('hint');
hint.textContent = matchMedia('(pointer: coarse)').matches ? PL.hintTouch : PL.hintDesktop;
setTimeout(() => hint.classList.add('hide'), 8000);

// iOS: block pinch-zoom and page bounce outside the debug panel
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest?.('#debug')) e.preventDefault(); }, { passive: false });

const rotateQuery = matchMedia('(orientation: portrait) and (pointer: coarse)'); // same as #rotate in index.html
let last = 0;
renderer.setAnimationLoop((t) => {
  const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
  last = t;
  if (input.used) hint.classList.add('hide');
  player.update(dt, input.read());
  if (!rotateQuery.matches) renderer.render(scene, camera); // no rendering behind the rotate screen
  debug?.frame(dt);
});
