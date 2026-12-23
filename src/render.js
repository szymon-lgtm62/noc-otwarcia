import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';

// Low-res renderer: the scene renders into a ~300 px tall target, then one cheap full-screen
// VHS shader (noise, scanlines, colour bleed, tracking glitches, night vision, brightness, vignette)
// draws it to the canvas, which CSS stretches with pixelated scaling.
const VERT = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
uniform sampler2D tScene;
uniform vec2 res;
uniform float time, strength, disturbance, nv, gamma, vignette, fade, black;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 uv = vUv;
  float d = disturbance;
  float line = floor(uv.y * res.y);
  // tracking band rolling down the picture; whole lines jitter when disturbed
  float band = 1.0 - smoothstep(0.0, 0.03 + 0.06 * d, abs(uv.y - fract(1.0 - time * 0.09)));
  float jit = hash(vec2(line, floor(time * 24.0))) - 0.5;
  uv.x += band * jit * (0.01 + 0.05 * d) + jit * 0.03 * d * d;
  // colour bleed: red and blue sampled a pixel or two apart
  float ca = (0.7 + 2.5 * d + 1.5 * strength) / res.x;
  vec3 c = vec3(texture2D(tScene, uv + vec2(ca, 0.0)).r, texture2D(tScene, uv).g, texture2D(tScene, uv - vec2(ca, 0.0)).b);
  c = max(c, 0.0);                                       // linear -> sRGB (exact curve keeps the blacks deep)
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  c = mix(c, vec3(l), fade);
  c = mix(c, vec3(0.35, 1.0, 0.4) * min(l * 1.6, 1.0), nv); // night vision: green, amplified
  c = pow(c, vec3(1.0 / gamma));                         // player's brightness calibration
  c *= 1.0 - black;                                      // the picture goes into the dark and comes out of it
  float n = hash(gl_FragCoord.xy + fract(time * 7.13) * 91.7) - 0.5;
  c += n * (0.03 + 0.06 * strength + 0.18 * d + 0.1 * nv);
  c += band * (0.03 + 0.1 * d);
  c *= 0.92 + 0.08 * mod(gl_FragCoord.y, 2.0);           // scanlines
  vec2 q = vUv - 0.5;
  c *= 1.0 - dot(q, q) * vignette;
  gl_FragColor = vec4(c, 1.0);
}`;

export function createRenderer(camera) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); } catch (e) {
    document.body.innerHTML = `<p style="color:#ddd;font:18px monospace;padding:24px">${PL.noWebgl}</p>`; // old phone: say so instead of a black screen
    throw e;
  }
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; // only the desk lamp of the prologue casts one, counted once (office.js); in the hotel no light does
  renderer.info.autoReset = false; // count scene + post together
  document.body.prepend(renderer.domElement);

  const target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  target.texture.colorSpace = THREE.SRGBColorSpace; // 8-bit sRGB storage: no banding in the dark
  const tape = (from, w = 1, h = 1) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false, uniforms: {
    tScene: { value: from.texture }, res: { value: new THREE.Vector2(w, h) }, time: { value: 0 },
    strength: { value: T.vhs.base }, disturbance: { value: 0 }, nv: { value: 0 }, gamma: { value: T.vhs.brightness }, vignette: { value: 1.2 }, fade: { value: 0 }, black: { value: 0 },
  } });
  const screen = tape(target), uniforms = screen.uniforms;
  const post = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), screen);
  post.frustumCulled = false;
  const postScene = new THREE.Scene().add(post), postCam = new THREE.Camera();

  const resize = () => {
    const aspect = innerWidth / Math.max(innerHeight, 1), w = Math.round(T.renderHeight * aspect);
    renderer.setSize(w, T.renderHeight, false);
    target.setSize(w, T.renderHeight);
    uniforms.res.value.set(w, T.renderHeight);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize); // iOS reports late sizes after rotation
  resize();

  // one picture of a camera of the monitor: the scene in a small target, through the same tape shader, onto a field [x, y] of a bigger one
  const M = T.monitor, small = new THREE.WebGLRenderTarget(M.width, M.height, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  small.texture.colorSpace = THREE.SRGBColorSpace;
  const film = tape(small, M.width, M.height);
  let counting = false; // draw calls of this frame are being counted already (a camera was drawn before the game's own picture)
  const count = () => { if (!counting) renderer.info.reset(); counting = true; };

  return {
    renderer,
    // strength -0.3: colours less than half a pixel apart, on a picture this small a whole one is a smear (the big screen adds its own)
    film(scene, cam, onto, [x, y], t, { nv, gamma }) {
      count();
      renderer.setRenderTarget(small);
      renderer.render(scene, cam);
      Object.entries({ nv, gamma, fade: M.fade, strength: -0.3, time: (t / 1000) % 1000 }).forEach(([k, v]) => (film.uniforms[k].value = v));
      onto.viewport.set(x, y, M.width, M.height);
      onto.scissor.copy(onto.viewport);
      onto.scissorTest = true;
      renderer.setRenderTarget(onto);
      post.material = film;
      try { renderer.render(postScene, postCam); } finally { post.material = screen; renderer.setRenderTarget(null); }
    },
    vhs: uniforms, // strength, disturbance, gamma, vignette: set from the game; nv: debug pictures
    // build every shader now, also those of rooms not seen yet: no hitch when the gates open
    warm(scene) { renderer.setRenderTarget(target); renderer.compile(scene, camera); renderer.setRenderTarget(null); },
    render(scene, t, eye = camera) {
      count();
      counting = false;
      renderer.setRenderTarget(target);
      renderer.render(scene, eye);
      renderer.setRenderTarget(null);
      uniforms.time.value = (t / 1000) % 1000; // keep the sin-hash precise on mobile GPUs
      renderer.render(postScene, postCam);
    },
  };
}
