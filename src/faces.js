import * as THREE from 'three';
import { T } from './tuning.js';
import { WAIT } from './loader.js';
import { PEOPLE } from './content/people.js';
import { makeFigure, figureMap } from './figure.js';
import { CREW, cells as skins, moodMap, setMouth } from './figuremaker.js';
import { RADIO, radioParts } from './radiomaker.js';

// Whoever speaks over the walkie-talkie: a small bad picture of their face in the corner. The pictures are taken once, while the hotel is being built (the same
// bodies as in the hotel: figuremaker.js); in the game it is only a small canvas drawn a few times a second. After somebody has vanished: nothing but snow.
export const MOODS = ['calm', 'fear', 'scream'];
const LOOK = { calm: {}, fear: { wide: 0.7, up: 1, open: 0.12 }, scream: { wide: 1, up: 1, open: 0.62 } }, OPEN = [0, 0.5]; // two pictures of each: the mouth shut and open

export function* createFaces({ renderer }) {
  const F = T.faces, el = document.getElementById('face'), g = el.getContext('2d'), [W, H] = [el.width, el.height], cells = {};
  const sheet = Object.assign(document.createElement('canvas'), { width: W * MOODS.length * OPEN.length, height: H * CREW.length }), s2 = sheet.getContext('2d');
  { // the photographer
    const target = new THREE.WebGLRenderTarget(W, H), px = new Uint8Array(W * H * 4), cam = new THREE.PerspectiveCamera(19.5, W / H, 0.05, 5), scene = new THREE.Scene(); target.texture.colorSpace = THREE.SRGBColorSpace;
    const lamp = new THREE.SpotLight(0xffe0b8, 5, 6, 0.5, 0.7, 1.2), back = new THREE.DirectionalLight(0x6f8fb8, 0.5); lamp.position.set(-0.42, -0.34, -0.75); back.position.set(0.8, 0.5, 0.35); scene.add(lamp, lamp.target, back, new THREE.AmbientLight(0x8090a8, 0.22));
    const map = yield* figureMap(), material = new THREE.MeshLambertMaterial({ map, vertexColors: true });
    for (const [m, mood] of MOODS.entries()) {
      const own = mood === 'calm' ? null : moodMap(LOOK[mood]); material.map = own || map; yield;
      for (const [i, id] of CREW.entries()) {
        const f = makeFigure(id, material, true); scene.add(f.mesh);
        if (!m && !i) { renderer.setRenderTarget(target); renderer.compile(scene, cam); renderer.setRenderTarget(null); yield; for (let n = 0; n < 300 && renderer.info.programs.some((p) => !p.isReady()); n++) yield WAIT; } // the shader, beside the game
        for (const [k, o] of OPEN.entries()) {
          const open = (LOOK[mood].open || 0) + o * (m === 2 ? 0.4 : 1); setMouth(id, open);
          f.pose({ t: 3 + i + m * 2.2, fear: m / 2, yaw: 0.14, pitch: m ? 0 : -0.05, still: true }); f.mesh.updateMatrixWorld(true);
          const at = f.mouthAt(); at.y += 0.05; f.bones.mouth.scale.setScalar(0.0001); f.mesh.updateMatrixWorld(true);
          cam.position.set(at.x + 0.03, at.y + 0.02, at.z - 0.78); cam.lookAt(at.x, at.y, at.z); lamp.position.set(at.x - 0.42, at.y - 0.3, at.z - 0.7); lamp.target.position.copy(at); lamp.target.updateMatrixWorld();
          const was = renderer.getRenderTarget(); renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, W, H, px); renderer.setRenderTarget(was);
          const d = new ImageData(W, H); for (let y = 0; y < H; y++) d.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let q = 3; q < d.data.length; q += 4) d.data[q] = 255;
          const x = (m * OPEN.length + k) * W, y = i * H; s2.putImageData(d, x, y); (cells[id] ??= {})[mood + k] = [x, y];
        }
        setMouth(id, 0); f.dispose(); yield;
      }
      own?.dispose();
    }
    if (T.walkie.model) portrait();
    material.dispose(); target.dispose();
    // the walkie-talkie in your hand is a picture too: taken here, with the same lamp
    function portrait() {
      const pic = document.querySelector('#walkie canvas'), p2 = pic.getContext('2d'), [w, h] = [pic.width, pic.height], C = skins(), t2 = new THREE.WebGLRenderTarget(w, h), buf = new Uint8Array(w * h * 4), geo = radioParts({ plastic: C.leather, rubber: C.leather, metal: C.white, tape: C.canvas }), body = new THREE.Mesh(geo, material), eye = new THREE.PerspectiveCamera(16, w / h, 0.05, 5);
      t2.texture.colorSpace = THREE.SRGBColorSpace; material.map = map; body.rotation.set(0.08, -0.34, 0.03); scene.add(body); eye.position.set(0, 0.14, 0.78); eye.lookAt(0, 0.105, 0); lamp.intensity = 7;
      lamp.position.set(-0.35, 0.55, 0.75); lamp.target.position.set(0, 0.1, 0); lamp.target.updateMatrixWorld(); back.position.set(0.8, 0.2, 0.3);
      const was = renderer.getRenderTarget(), clear = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(t2); renderer.clear(); renderer.render(scene, eye); renderer.readRenderTargetPixels(t2, 0, 0, w, h, buf); renderer.setRenderTarget(was); renderer.setClearAlpha(clear);
      const d = new ImageData(w, h); for (let y = 0; y < h; y++) d.data.set(buf.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); p2.putImageData(d, 0, 0);
      const spot = (x, y) => { const v = body.localToWorld(new THREE.Vector3(x, y, RADIO.d / 2 + 0.003)).project(eye); return [(v.x + 1) / 2, (1 - v.y) / 2]; };
      p2.globalCompositeOperation = 'source-atop'; // years in pockets and on concrete: scratches, dust in the corners, what somebody wrote on the tape
      for (let i = 0; i < 26; i++) { const q = (n) => Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1, [x, y] = spot((q(1) - 0.5) * RADIO.w, q(2) * RADIO.h); p2.strokeStyle = q(3) < 0.6 ? 'rgba(190,190,176,0.22)' : 'rgba(0,0,0,0.35)'; p2.beginPath(); p2.moveTo(x * w, y * h); p2.lineTo(x * w + (q(4) - 0.5) * 16, y * h + (q(5) - 0.3) * 11); p2.stroke(); }
      { const [x, y] = spot(-0.019, 0.05); p2.strokeStyle = '#23263a'; p2.lineWidth = 1.2; p2.beginPath(); for (let i = 0; i <= 26; i++) p2.lineTo(x * w + i * 1.15, y * h - 1.1 * i * 0.05 + Math.sin(i * 1.7) * 3 * (0.5 + 0.5 * Math.sin(i * 0.9))); p2.stroke(); }
      const [lx, ly] = spot(...RADIO.led), el2 = pic.parentElement; el2.style.setProperty('--lx', lx * 100 + '%'); el2.style.setProperty('--ly', ly * 100 + '%'); el2.classList.add('real');
      geo.dispose(); t2.dispose(); scene.remove(body);
    }
  }

  const snow = g.createImageData(W, H);
  let t = 0, next = 0, noise = 0, on = null, tint = 0, gone = null; // gone = how many have vanished
  function draw(cell) {
    const roll = Math.random() < 0.07 ? Math.random() * 14 - 7 : 0, dead = !cell;
    if (cell) { g.globalAlpha = 1; g.drawImage(sheet, cell[0], cell[1], W, H, Math.random() < 0.15 ? 1 : 0, roll, W, H); }
    for (let y = 0; y < H; y++) { const line = (y % 2 ? 0 : 26) + (Math.abs(y - ((t * 21) % (H + 20)) + 10) < 4 ? -34 : 0); for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, v = Math.random() * 255; snow.data[i] = v * 0.9; snow.data[i + 1] = v; snow.data[i + 2] = v * 0.92; snow.data[i + 3] = dead ? 210 : Math.max(0, 34 + line + (Math.random() < 0.012 ? 120 : 0)); } }
    if (dead) { g.fillStyle = '#0a0c0b'; g.fillRect(0, 0, W, H); }
    dirt.putImageData(snow, 0, 0); g.drawImage(dirt.canvas, 0, 0);
  }
  const dirt = Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d');
  const api = {
    get shown() { return el.hidden ? null : on ? `${on.who} ${on.mood}` : 'snow'; }, sheet, cells,
    off: false, // the setting
    load() { gone = null; noise = 0; }, // a cassette: whoever was lost on it was lost long ago
    // line = what is being said over the radio right now ({ who, text }) or null, scare = how afraid they are (0–1),
    // lost = how many have vanished, dead = the radio is in your hand and nobody is left to answer
    update(dt, line, scare = 0, lost = 0, dead = false) {
      t += dt; noise = Math.max(0, noise - dt, dead && !line ? 0.1 : 0);
      if (gone !== null && lost > gone) noise = F.snow;
      gone = lost;
      const who = line && cells[line.who] ? line.who : null, mood = !who ? null : scare >= F.scream && /!/.test(line.text) ? 'scream' : scare >= F.fear ? 'fear' : 'calm';
      if (who && (!on || on.who !== who)) tint = 0.22; // the picture comes out of the snow
      on = who && { who, mood }; tint = Math.max(0, tint - dt);
      el.hidden = api.off || !(who || noise > 0);
      if (el.hidden) { next = 0; return; } // drawn at once when it opens: never the last one who spoke
      if ((next -= dt) > 0) return;
      next = 1 / F.fps;
      draw(who && !(noise > 0) && tint <= 0 ? cells[who][mood + (Math.sin(t * 13) * 0.55 + Math.sin(t * 7.3) * 0.45 > -0.1 ? 1 : 0)] : null);
    },
  };
  return api;
}
