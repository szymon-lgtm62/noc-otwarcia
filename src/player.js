import * as THREE from 'three';
import { T } from './tuning.js';
import { FLOORS, GROUND } from './legend.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // angle to -π..π

// Player = circle on the tile grid of the floor they stand on. Moves, slides along walls and railings, climbs stairs
// (map.js reach() = the one rule), carries the flashlight. y = feet, f = floor (index in FLOORS), eye = smoothed height of the feet.
export function createPlayer(camera, hotel, scene) {
  let level = hotel; // the map one walks on: the hotel, or for a while another place (travel)
  const p = { x: level.start.x, y: level.start.y, z: level.start.z, f: level.start.f, eye: level.start.y, yaw: level.start.yaw, pitch: 0, vx: 0, vz: 0, bob: 0, run: 0 };

  let bar = () => false; // tiles you may not step on for the moment, although the map says so: (f, x, z) → true (cellar.js)
  // Push the circle out of every tile it overlaps that cannot be stepped on from the last place (2 passes handle corners)
  function collide(from) {
    const r = T.playerRadius;
    for (let pass = 0; pass < 2; pass++)
      for (let tz = Math.floor(p.z - r); tz <= Math.floor(p.z + r); tz++)
        for (let tx = Math.floor(p.x - r); tx <= Math.floor(p.x + r); tx++) {
          if (level.reach(from, tx, tz) && !bar(p.f, tx, tz)) continue;
          const dx = p.x - clamp(p.x, tx, tx + 1), dz = p.z - clamp(p.z, tz, tz + 1);
          const d2 = dx * dx + dz * dz;
          if (d2 >= r * r) continue;
          if (d2 > 1e-12) {
            const d = Math.sqrt(d2);
            p.x += (dx / d) * (r - d);
            p.z += (dz / d) * (r - d);
          } else { // the centre is already inside the tile: out by the nearest side
            const out = [[tx - r - p.x, 0], [tx + 1 + r - p.x, 0], [0, tz - r - p.z], [0, tz + 1 + r - p.z]]
              .sort((a, b) => Math.abs(a[0] + a[1]) - Math.abs(b[0] + b[1]))[0];
            p.x += out[0];
            p.z += out[1];
          }
        }
  }
  // Stand on the floor under the feet, as reached from the last place; false = there is none (then the step does not
  // happen: nobody ever falls)
  function land(from) {
    const tx = Math.floor(p.x), tz = Math.floor(p.z), n = level.reach(from, tx, tz);
    if (n) { p.f = n.f; p.y = level.heightAt(n.f, tx, tz, p.z); }
    return !!n;
  }

  // Flashlight: a spot light that follows the view with a slight lag, held a bit low and right
  const f = T.flashlight;
  const light = new THREE.SpotLight(f.color, f.intensity, f.distance, f.angle, f.penumbra, f.decay);
  scene.add(light, light.target);
  const aim = new THREE.Vector3(), fwd = new THREE.Vector3(), right = new THREE.Vector3();

  let lowered = 0; // 0 = the flashlight follows your eyes … 1 = it hangs from your hand and shines at your heels
  const jolt = { x: 0, y: 0, z: 0, ahead: 0, pitch: 0, roll: 0 }; // moves the picture, not the player (hall.js): metres, radians
  function updateCamera(dt, snap) {
    const sp = Math.hypot(p.vx, p.vz), amp = Math.min(sp / T.walkSpeed, 1.6);
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    const side = Math.sin(p.bob) * T.bobSide * amp;
    p.eye = snap ? p.y : p.eye + (p.y - p.eye) * (1 - Math.exp(-dt / T.eyeSmooth)); // a step (the stage) does not jerk the picture
    camera.position.set(p.x + c * side, p.eye + T.eyeHeight + Math.sin(p.bob * 2) * T.bobHeight * amp, p.z - s * side);
    camera.position.x += jolt.x - s * jolt.ahead; camera.position.y += jolt.y; camera.position.z += jolt.z - c * jolt.ahead;
    camera.rotation.set(p.pitch + jolt.pitch, p.yaw, Math.sin(p.bob) * 0.004 * amp + jolt.roll, 'YXZ');

    camera.getWorldDirection(fwd);
    right.set(c, 0, -s);
    if (snap) aim.copy(fwd);
    else aim.lerp(fwd, 1 - Math.exp(-f.lag * dt)).normalize();
    light.position.copy(camera.position).addScaledVector(right, 0.15).y -= 0.2 + 0.6 * lowered;
    light.target.position.copy(light.position).addScaledVector(aim, 5 * (1 - lowered));
    if (lowered) { light.target.position.y -= 5 * lowered; light.target.position.x += s * 3 * lowered; light.target.position.z += c * 3 * lowered; }
  }

  // "Look at" from a scene: turn the view to a spot for a moment (≤ T.scenes.lookMax), then control comes back
  let look = null;
  function lookAt(s, seconds) {
    const dx = s.x - p.x, dz = s.z - p.z;
    look = { t: Math.min(seconds, T.scenes.lookMax), yaw: p.yaw + wrap(Math.atan2(-dx, -dz) - p.yaw), pitch: clamp(Math.atan2(s.y - p.y - T.eyeHeight, Math.hypot(dx, dz)), -T.pitchLimit, T.pitchLimit) };
  }

  // A scene moves you (street.js: over the fence): you may still look round a little. carry = { x, y, z: the feet, yaw, pitch: ahead, steps: you walk }
  let carry = null; const off = { yaw: 0, pitch: 0 };
  function carried(dt, input) {
    off.yaw = clamp(off.yaw - input.lookX, -T.street.fence.look[0], T.street.fence.look[0]); off.pitch = clamp(off.pitch - input.lookY, -T.street.fence.look[1], T.street.fence.look[1]);
    const mx = carry.x - p.x, mz = carry.z - p.z, d = carry.steps ? Math.hypot(mx, mz) : 0, v = carry.steps && dt ? 1 / dt : 0;
    Object.assign(p, { x: carry.x, y: carry.y, z: carry.z, eye: carry.y, yaw: carry.yaw + off.yaw, pitch: clamp(carry.pitch + off.pitch, -T.pitchLimit, T.pitchLimit), vx: mx * v, vz: mz * v, run: 0 });
    p.bob += (d / T.stepLength) * Math.PI; updateCamera(dt, false);
  }

  function update(dt, input) {
    if (carry) return carried(dt, input);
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
    const walk = T.walkSpeed * (level.pace || 1), speed = walk + (T.runSpeed - walk) * p.run;
    const s = Math.sin(p.yaw), c = Math.cos(p.yaw);
    // forward = (-sin, -cos), right = (cos, -sin)
    const tx = (-s * my + c * mx) * speed, tz = (-c * my - s * mx) * speed;
    const k = 1 - Math.exp(-T.accel * dt);
    p.vx += (tx - p.vx) * k;
    p.vz += (tz - p.vz) * k;

    const ox = p.x, oz = p.z, from = { x: ox, y: p.y, z: oz, f: p.f };
    p.x += p.vx * dt;
    p.z += p.vz * dt;
    collide(from);
    if (!land(from)) {
      p.x = ox; p.z = oz;
      if (level.heightAt(p.f, Math.floor(ox), Math.floor(oz)) === null) teleport(ox, oz, p.yaw, p.pitch, p.f); // a door has closed on the player: step out of it
    }
    const moved = Math.hypot(p.x - ox, p.z - oz);
    if (dt > 0) { // lose speed when blocked, but never gain it from being pushed out of something that has just become solid
      const slow = Math.min(1, (T.runSpeed * dt) / (moved || 1));
      p.vx = ((p.x - ox) / dt) * slow; p.vz = ((p.z - oz) / dt) * slow;
    }
    p.bob += (moved / T.stepLength) * Math.PI;
    updateCamera(dt, false);
  }

  // f = floor. A place where nobody can stand becomes the nearest one on that floor, or the hall when there is none
  // (a cassette from another building, a damaged one)
  function teleport(x, z, yaw = p.yaw, pitch = 0, f = GROUND) {
    let y = level.heightAt(f, Math.floor(x), Math.floor(z), z);
    if (y === null) ({ x, y, z, f } = level.near({ x, z, f }) || level.hall);
    Object.assign(p, { x, y, z, f, yaw, pitch, vx: 0, vz: 0, run: 0 });
    look = null;
    const from = { x, y, z, f };
    collide(from);
    land(from);
    updateCamera(0, true);
  }
  teleport(p.x, p.z, p.yaw, 0, p.f);

  // to another place with a map and a scene of its own (street.js); null = back in the hotel
  function travel(map, to) { level = map || hotel; (to || scene).add(light, light.target); look = null; }

  return { state: p, light, jolt, set bar(fn) { bar = fn; }, get lowered() { return lowered; }, set lowered(v) { lowered = v; }, update, teleport, lookAt, travel, get carry() { return carry; }, set carry(c) { if (c && !carry) { off.yaw = off.pitch = 0; look = null; } if (!c && carry) p.vx = p.vz = 0; carry = c; }, get looking() { return !!look; }, save: () => ({ x: p.x, z: p.z, f: p.f, yaw: p.yaw, pitch: p.pitch }),
    // no place at all, or not one on these maps (an older cassette): the middle of the hall, facing the ballroom gates
    load(d) {
      const on = d && [d.x, d.z, d.yaw, d.pitch].every(Number.isFinite) && FLOORS[d.f] && level.heightAt(d.f, Math.floor(d.x), Math.floor(d.z)) !== null;
      if (on) teleport(d.x, d.z, d.yaw, d.pitch, d.f); else teleport(level.hall.x, level.hall.z, 0);
    } };
}
