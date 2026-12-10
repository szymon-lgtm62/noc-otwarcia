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
import { createRadio } from './radio.js';
import { createShots } from './shots.js';
import { readSlot, writeSlot, loadSettings } from './save.js';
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
const settings = loadSettings();
const applySettings = (st) => {
  vhs.gamma.value = st.brightness;
  audio.setVolume(st.volume);
  document.documentElement.style.setProperty('--subs', ['14px', '17px', '21px'][st.subs] || '17px');
};

const hud = createHud({
  settings, onSettings: applySettings,
  onResume: () => resume(), onQuit: () => quit(), onRewind: () => rewind(), onEndingMenu: () => location.reload(),
});
const radio = createRadio({ audio, hud, settings });
let shots = null;
const events = createEvents({
  level, player, audio, camcorder, clowns, fx, radio,
  ui: { subtitle: hud.subtitle, checkpoint: () => autosave(), shotsDone: () => shots.requiredDone, ending: () => ending() },
});
shots = createShots({ level, camera, camcorder, clowns, events, audio, hud });
shots.onShot = () => { radio.say('firstShot'); autosave(); };

const game = { state: 'menu', slot: 1, level, player, audio, camcorder, events, clowns, radio, shots, renderer, vhs, scene, ambient, fx, update, rewind: () => rewind(), snapshot, restore, autosave: () => autosave() };

// ---------- saving: the whole state of the night on a "cassette" ----------
const two = (n) => String(Math.floor(n)).padStart(2, '0');
function snapshot() {
  const p = player.state, c = camcorder.state;
  return {
    player: { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch },
    cam: { battery: c.battery, spares: c.spares, tape: c.tape, clock: c.clock, dead: c.dead },
    shots: { ...shots.done },
    flags: JSON.parse(JSON.stringify(events.flags)),
    scares: events.scaresDone,
    radio: [...radio.played],
    clowns: clowns.snapshot(),
    pickups: level.pickups.map((b) => b.taken),
    ballroomOpen: !!level.grandDoor?.open,
  };
}
function restore(d) {
  const door = level.entrance, gd = level.grandDoor;
  player.teleport(d.player.x, d.player.z, d.player.yaw, d.player.pitch);
  Object.assign(camcorder.state, d.cam, { raised: false, rec: false, nv: false, glitch: 0.6 });
  camcorder.refresh();
  shots.restore(d.shots);
  events.restore(d.flags, d.scares);
  radio.restore(d.radio);
  clowns.restore(d.clowns);
  level.pickups.forEach((b, i) => {
    b.taken = d.pickups[i];
    level.meshes.batteries.setMatrixAt(b.index, b.taken ? hidden : b.matrix);
  });
  if (level.meshes.batteries) level.meshes.batteries.instanceMatrix.needsUpdate = true;
  if (door && d.flags.entrance !== 'waiting') { door.open = false; door.target = door.angle = 0; door.pivot.rotation.y = 0; door.outside.visible = false; audio.outdoor(false); }
  if (gd && d.ballroomOpen && gd.angle < 1.6) { gd.openUp(); gd.angle = 1.59; gd.update(0.05); }
  if (gd && !d.ballroomOpen) gd.close();
  clowns.graceAll(); // a moment to look around after loading
  vhs.blackout.value = 0;
  camera.fov = T.fov;
  camera.updateProjectionMatrix();
  Object.assign(fx, { silenced: false, dying: 0, flicker: 0, shake: 0 });
}
let lastSave = null;
// Saves only when it is safe: playing, and no hunting clown nearby (a save must never doom the cassette)
function autosave() {
  if (game.state !== 'play') return false;
  const p = player.state;
  if (clowns.keys.some((c) => c.state === 'hunter' && Math.hypot(c.x - p.x, c.z - p.z) < T.clowns.senseDistance)) return false;
  lastSave = snapshot();
  const clock = lastSave.cam.clock % 86400;
  writeSlot(game.slot, lastSave, { clock: `${two(clock / 3600)}:${two((clock / 60) % 60)}`, shots: shots.counts.main });
  return true;
}

let debug = null;
const showDebug = () => {
  debug ??= createDebug(game);
  debug.setVisible(true);
};
const actions = {
  camera: () => camcorder.toggleRaise(), rec: () => camcorder.toggleRec(), nv: () => camcorder.toggleNv(),
  radio: () => radio.replay(), notes: () => shots.toggleNotes(), pause: () => pauseGame(),
};
game.actions = actions;
const input = createInput(renderer.domElement, () => (debug ? debug.toggle() : showDebug()), (a) => (game.state === 'play' ? actions[a]?.() : false), settings);
for (const [id, k] of [['btn-radio', 'radio'], ['btn-notes', 'notes'], ['btn-pause', 'pause']]) document.getElementById(id).setAttribute('aria-label', PL.labels[k]);
if (new URLSearchParams(location.search).has('debug')) showDebug();
// close the notebook with a tap (ignore the click that iOS sends right after the tap that opened it)
document.getElementById('notes').addEventListener('click', () => { if (performance.now() - shots.openedAt > 350) shots.toggleNotes(false); });
// desktop: losing the mouse (Esc) pauses the game
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && game.state === 'play' && input.hadLock) pauseGame(); });

const hint = document.getElementById('hint');
function begin() {
  audio.musicBox(false);
  audio.startAmbience();
  game.state = 'play';
  for (const id of ['buttons', 'top']) document.getElementById(id).hidden = false;
  hint.textContent = matchMedia('(pointer: coarse)').matches ? PL.hintTouch : PL.hintDesktop;
  setTimeout(() => hint.classList.add('hide'), 8000);
}
createMenu({
  settings, onSettings: applySettings,
  onFirstTap: () => { audio.unlock(); audio.musicBox(true); },
  onNew: (slot) => { game.slot = slot; begin(); autosave(); },
  onLoad: (slot) => {
    game.slot = slot;
    const d = readSlot(slot);
    begin();
    if (!(d && safeRestore(d))) autosave(); // unreadable cassette: start it fresh
    else lastSave = d;
  },
});
function pauseGame() {
  if (game.state !== 'play') return;
  game.state = 'paused';
  audio.pause(true);
  try { document.exitPointerLock?.(); } catch {}
  hud.showPause();
}
function resume() { game.state = 'play'; audio.pause(false); }
function quit() { game.state = 'play'; autosave(); location.reload(); } // autosave refuses if a clown is close: the last safe save stays
function ending() {
  radio.silence(9999);
  hud.subtitle('');
  game.state = 'ended';
  try { document.exitPointerLock?.(); } catch {}
  hud.showEnding(PL.ending.stats(shots.counts.main, shots.counts.extra));
}

// iOS: block pinch-zoom and page bounce outside the debug panel and the menu slider
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest?.('#debug, #menu input, #pause, #notes')) e.preventDefault(); }, { passive: false });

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
  if (game.state !== 'play') return; // the night may have just ended
  radio.update(dt);
  shots.update(dt);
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
// Rewind = load the last save of this cassette
function rewind() {
  const d = readSlot(game.slot) || lastSave;
  game.state = 'play';
  if (!(d && safeRestore(d))) location.reload(); // nothing usable to rewind to: back to the menu
}
// A cassette from an older version or a damaged one must not break the game halfway through
function safeRestore(d) {
  try { restore(d); return true; } catch (e) { console.warn('Save could not be loaded', e); return false; }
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
