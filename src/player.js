import * as THREE from 'three';
import { T } from './tuning.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // angle to -π..π

// Player = circle on the tile grid. Moves, slides along walls, carries the flashlight.
export function createPlayer(camera, level, scene) {
  const p = { x: level.start.x, z: level.start.z, yaw: level.start.yaw, pitch: 0, vx: 0, vz: 0, bob: 0, run: 0 };

  // Push the circle out of every solid tile it overlaps (2 passes handle corners)
  function collide() {
    const r = T.playerRadius;
    for (let pass = 0; pass < 2; pass++)
      for (let tz = Math.floor(p.z - r); tz <= Math.floor(p.z + r); tz++)
        for (let tx = Math.floor(p.x - r); tx <= Math.floor(p.x + r); tx++) {
          if (!level.isSolid(tx, tz)) continue;
          const dx = p.x - clamp(p.x, tx, tx + 1), dz = p.z - clamp(p.z, tz, tz + 1);
          const d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          if (d2 > 1e-12) {
            const d = Math.sqrt(d2);
            p.x += (dx / d) * (r - d);
            p.z += (dz / d) * (r - d);
          } else { // centre inside the tile (only after a bad teleport): exit via the nearest side
            const out = [[tx - r - p.x, 0], [tx + 1 + r - p.x, 0], [0, tz - r - p.z], [0, tz + 1 + r - p.z]]
              .sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
            p.x += out[0];
            p.z += out[1];
          }
        }
  }

  // Flashlight: a spot light that follows the view with a slight lag, held a bit low and right
  const f = T.flashlight;
  const light = new THREE.SpotLight(f.color, f.intensity, f.distance, f.angle, f.penumbra, f.decay);
  scene.add(light, light.target);
  const aim = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();

  function updateCamera(dt, snap) {
    const sp = Math.hypot(p.vx, p.vz), amp = Math.min(sp / T.walkSpeed, 1.6);
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    const side = Math.sin(p.bob) * T.bobSide * amp;
    camera.position.set(p.x + c * side, T.eyeHeight + Math.sin(p.bob * 2) * T.bobHeight * amp, p.z - s * side);
    camera.rotation.set(p.pitch, p.yaw, Math.sin(p.bob) * 0.004 * amp, 'YXZ');

    camera.getWorldDirection(fwd);
    right.set(c, 0, -s);
    if (snap) aim.copy(fwd);
    else aim.lerp(fwd, 1 - Math.exp(-f.lag * dt)).normalize();
    light.position.copy(camera.position).addScaledVector(right, 0.15).y -= 0.2;
    light.target.position.copy(light.position).addScaledVector(aim, 5);
  }

  // "Look at" from a scene: turn the view to a spot for a moment (≤ T.scenes.lookMax), then control comes back
  let look = null;
  function lookAt(s, seconds) {
    const dx = s.x - p.x, dz = s.z - p.z;
    look = { t: Math.min(seconds, T.scenes.lookMax), yaw: p.yaw + wrap(Math.atan2(-dx, -dz) - p.yaw), pitch: clamp(Math.atan2((s.y ?? T.eyeHeight) - T.eyeHeight, Math.hypot(dx, dz)), -T.pitchLimit, T.pitchLimit) };
  }

  function update(dt, input) {
    if (look) {
      const k = 1 - Math.exp(-dt / T.scenes.lookTurn);
      p.yaw += (look.yaw - p.yaw) * k;
      p.pitch += (look.pitch - p.pitch) * k;
      if ((look.t -= dt) <= 0) look = null;
      input = { ...input, lookX: 0, lookY: 0, moveX: 0, moveY: 0 };
    }
    p.yaw -= input.lookX;
    p.pitch = clamp(p.pitch - input.lookY, -T.pitchLimit, T.pitchLimit);

    let mx = input.moveX, my = input.moveY;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    p.run += ((input.run ? 1 : 0) - p.run) * (1 - Math.exp(-dt / T.runRamp)); // 0 = walk … 1 = run, blended
    const speed = T.walkSpeed + (T.runSpeed - T.walkSpeed) * p.run;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    // forward = (-sin, -cos), right = (cos, -sin)
    const tx = (-s * my + c * mx) * speed, tz = (-c * my - s * mx) * speed;
    const k = 1 - Math.exp(-T.accel * dt);
    p.vx += (tx - p.vx) * k;
    p.vz += (tz - p.vz) * k;

    const ox = p.x, oz = p.z;
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    collide();
    const moved = Math.hypot(p.x - ox, p.z - oz);
    if (dt > 0) { p.vx = (p.x - ox) / dt; p.vz = (p.z - oz) / dt; } // lose speed when blocked
    p.bob += (moved / T.stepLength) * Math.PI;
    updateCamera(dt, false);
  }

  function teleport(x, z, yaw = p.yaw, pitch = 0) {
    Object.assign(p, { x, z, yaw, pitch, vx: 0, vz: 0, run: 0 });
    look = null;
    collide();
    updateCamera(0, true);
  }
  teleport(p.x, p.z, p.yaw);

  return { state: p, light, update, teleport, lookAt, get looking() { return !!look; }, save: () => ({ x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch }), load: (d) => teleport(d.x, d.z, d.yaw, d.pitch) };
}
