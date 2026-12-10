import * as THREE from 'three';
import { T } from './tuning.js';

// Low-res renderer: the canvas is ~300 px tall and CSS stretches it with pixelated scaling.
export function createRenderer(camera) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  document.body.prepend(renderer.domElement);

  const resize = () => {
    const aspect = innerWidth / Math.max(innerHeight, 1);
    renderer.setSize(Math.round(T.renderHeight * aspect), T.renderHeight, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  window.visualViewport?.addEventListener('resize', resize); // iOS reports late sizes after rotation
  resize();

  // Noise tile for the CSS VHS overlay, generated once
  const noise = document.createElement('canvas');
  noise.width = noise.height = 128;
  const ctx = noise.getContext('2d');
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.random() * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  document.getElementById('vhs').style.background = `url(${noise.toDataURL()})`;

  return renderer;
}
