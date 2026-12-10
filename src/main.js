import * as THREE from 'three';

const RENDER_HEIGHT = 300; // low-res VHS/PS1 look; CSS scales it up pixelated

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(1);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0d14);
scene.fog = new THREE.Fog(0x0a0d14, 2, 8);

const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 50);
camera.position.z = 3;

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshLambertMaterial({ color: 0xb8a070 })
);
scene.add(cube);
scene.add(new THREE.AmbientLight(0x405070, 1));
const lamp = new THREE.PointLight(0xffd890, 8);
lamp.position.set(1.5, 1.5, 2);
scene.add(lamp);

function resize() {
  const aspect = innerWidth / innerHeight;
  renderer.setSize(Math.round(RENDER_HEIGHT * aspect), RENDER_HEIGHT, false);
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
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

renderer.setAnimationLoop((t) => {
  cube.rotation.set(t * 0.0005, t * 0.0008, 0);
  renderer.render(scene, camera);
});

window.__renderer = renderer; // used by scripts/check.js for draw-call count
