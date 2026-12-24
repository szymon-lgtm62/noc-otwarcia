import * as THREE from 'three';
import { mulberry32 } from './textures.js';
import { withBaked } from './light.js';

// The sign (docs/AKT-1.md ch. 3): ONE drawing for the whole game. A pentagram inside a ring that does not close, and what makes it ours: one arm
// runs on far out of the ring and is bent down at the end like a hook. The crew sprays it on the wall of the hall; later the same sign turns up
// where nobody has painted it (also on ceilings), and an old faded one in the bunker.
//   const s = makeSign({ size: 1.7, old: false }); s.put([x, y, z], [0, 0, 1], turn, bake); scene.add(s.mesh); s.draw(1);
//   put: middle, the direction it faces ([0, -1, 0] = a ceiling), turned by … radians; bake = level.bake (light that never moves), may be left out
//   draw(k): how much of it has been painted, 0–1; tip(k): where the paint lands at that moment (in the world)
const PX = 160, R = 0.3, point = (k, r = 1) => { const a = (-90 + 72 * k) * (Math.PI / 180); return [Math.cos(a) * r, Math.sin(a) * r]; };
// in units of R from the middle, y down, in the order of the hand. The second line is the long arm: past its point and down
const STROKES = [
  [point(0, 1.02), point(2, 1.06)],
  [point(2, 1.04), [-0.36, -0.12], point(4, 1.02)],
  [point(4, 1.04), [0.2, -0.33], point(1, 1), [1.42, -0.36], [1.5, -0.2], [1.44, 0.16]],
  [point(1, 1.05), [0.24, 0.24], point(3, 1.04)],
  [point(3, 1.03), point(0, 1)],
  Array.from({ length: 23 }, (_, i) => { const a = -0.62 - i * 0.262, r = 1.13 + 0.05 * Math.sin(i * 1.3) + i * 0.0035; return [Math.cos(a) * r, Math.sin(a) * r]; }), // the ring, from the long arm the other way round, not quite closed
];
const LEN = STROKES.map((s) => s.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0)), ALL = LEN.reduce((a, b) => a + b, 0);
export const STROKE_ENDS = LEN.map((_, i) => LEN.slice(0, i + 1).reduce((a, b) => a + b, 0) / ALL); // when each stroke ends (0–1): the hiss stops for a moment there
// the point of the hand after a share k of the whole way
function along(k) {
  let d = Math.min(0.9999, Math.max(0, k)) * ALL;
  for (let i = 0; i < STROKES.length; i++) {
    if (d > LEN[i]) { d -= LEN[i]; continue; }
    for (let j = 1; j < STROKES[i].length; j++) { const [a, b] = [STROKES[i][j - 1], STROKES[i][j]], n = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > n) { d -= n; continue; } const u = d / n; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
  }
  const last = STROKES[STROKES.length - 1]; // no .at(-1): iOS before 15.4 does not know it
  return last[last.length - 1];
}

// Wet paint catches what little light there is: a little to the eye, much more to a camera that sees in the dark (monitor.js), or red would be lost on red
const DRY = 0.05, wet = new Set();
export const shine = (k = DRY) => wet.forEach((m) => { m.emissiveIntensity = k; });

// burnt = not painted but burnt into the wood: black, dry, singed all round (apartment 203)
export function makeSign({ size = 1.7, old = false, burnt = false, seed = 5 } = {}) {
  const canvas = Object.assign(document.createElement('canvas'), { width: PX, height: PX }), g = canvas.getContext('2d');
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = THREE.NearestFilter; map.minFilter = THREE.LinearMipmapLinearFilter; // from far away (K1) the lines must not break up
  const material = withBaked(new THREE.MeshLambertMaterial({ map, emissive: old || burnt ? 0 : '#ffffff', emissiveIntensity: DRY, emissiveMap: map, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material), at = new THREE.Matrix4();
  mesh.renderOrder = 1; mesh.visible = false;
  wet.add(material);
  const STEPS = 900, FRESH = ['#8e0a0e', '#7d080c', '#9c0f11'], FADED = ['#5a2a22', '#4a241e', '#653229'], BURNT = ['#080504', '#0d0806', '#120a06'], colours = burnt ? BURNT : old ? FADED : FRESH;
  let r = mulberry32(seed), done = 0;
  const spot = (x, y, a, s = 1) => { g.globalAlpha = a; g.fillRect(Math.round(x), Math.round(y), s, s); };
  const xy = (k) => { const [x, y] = along(k), w = Math.sin(k * 61) * 0.018 + Math.sin(k * 23) * 0.02; return [PX * (0.44 + (x + w) * R), PX * (0.5 + (y - w) * R)]; }; // an unsteady hand
  function dab(i) {
    const [x, y] = xy(i / STEPS), slow = 0.75 + 0.5 * Math.sin(i * 0.11) ** 2; // where the hand slows down there is more paint
    g.fillStyle = colours[(r() * 3) | 0];
    if (!old || r() < 0.8) { spot(x - 1, y - 1, old ? 0.4 : 0.92, slow > 1 ? 4 : 3); } // the core of the line: solid
    for (let n = 0; n < 5; n++) { const a = r() * 6.283, d = 2 + r() * 1.6; spot(x + Math.cos(a) * d, y + Math.sin(a) * d, (old ? 0.25 : 0.55) * slow); } // its soft edge
    if (!old) { g.fillStyle = '#160103'; g.globalCompositeOperation = 'destination-over'; for (let n = 0; n < 6; n++) { const a = r() * 6.283, d = 2 + r() * 3.2; spot(x + Math.cos(a) * d, y + Math.sin(a) * d, 0.5, 1); } g.globalCompositeOperation = 'source-over'; } // wet paper round it, darker: without it red is lost on red
    g.fillStyle = burnt ? '#1a0d06' : old ? colours[0] : '#4a0307';
    for (let n = 0; n < 7; n++) { const a = r() * 6.283, d = 3.5 + r() * r() * 9; spot(x + Math.cos(a) * d, y + Math.sin(a) * d, (burnt ? 0.3 : old ? 0.05 : 0.2) * (1 - d / 14)); } // the mist around it
    g.fillStyle = colours[1];
    if (r() < 0.032 * slow && !burnt) { let l = 5 + r() * r() * 26, dx = x + r() * 2 - 1; for (let k = 0; k < l; k++) spot(dx, y + k, (old ? 0.4 : 0.9) * (1 - (k / l) * 0.45), k < l * 0.3 ? 2 : 1); if (!old) spot(dx - (r() < 0.5 ? 1 : 0), y + l - 1, 0.9, 2); } // too much: it runs
  }
  const api = {
    mesh, get done() { return done; },
    put([x, y, z], [nx, ny, nz], turn = 0, bake) {
      const n = new THREE.Vector3(nx, ny, nz).normalize(), up = Math.abs(n.y) > 0.9 ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0), right = up.clone().cross(n).normalize();
      at.makeBasis(right, n.clone().cross(right), n).multiply(new THREE.Matrix4().makeRotationZ(turn)).setPosition(x, y, z);
      mesh.geometry.dispose(); mesh.geometry = new THREE.PlaneGeometry(size, size, 4, 4).applyMatrix4(at); bake?.geometry(mesh.geometry);
      return api;
    },
    draw(k) {
      const to = Math.round(Math.min(1, Math.max(0, k)) * STEPS);
      if (to < done * STEPS - 0.5) { g.clearRect(0, 0, PX, PX); r = mulberry32(seed); done = 0; }
      for (let i = Math.round(done * STEPS); i < to; i++) dab(i);
      if (old && to === STEPS && done < 1) { g.globalAlpha = 1; for (let i = 0; i < 5200; i++) g.clearRect((r() * PX) | 0, (r() * PX) | 0, 1 + ((r() * 2) | 0), 1); } // half of it has come off
      if (to !== Math.round(done * STEPS)) map.needsUpdate = true;
      done = to / STEPS; mesh.visible = done > 0;
      return api;
    },
    tip: (k, out = new THREE.Vector3()) => { const [x, y] = xy(k); return out.set((x / PX - 0.5) * size, (0.5 - y / PX) * size, 0).applyMatrix4(at); },
    dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); wet.delete(material); material.dispose(); map.dispose(); },
  };
  return api;
}
