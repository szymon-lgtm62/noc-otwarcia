import * as THREE from 'three';
import { T } from './tuning.js';
import { CAMS } from './content/cameras.js';
import { GROUND } from './legend.js';

// The monitor of the four cameras in the base (docs/ETAP-MONITOR.md). Its state is kept in the flags of the scenes:
//   monitor_on: true   the program runs (scene 3)
//   k1 … k4            'live', 'snow' (hardly visible), 'dead' (went dark); nothing = no signal
// Each camera is drawn once a second, one at a time, and only while the player is in the base.
export const FIELDS = ['k1', 'k2', 'k3', 'k4']; // left to right, top to bottom

export function createMonitor({ scene, level, player, ambient, film, flags, zoneOf }) {
  const M = T.monitor, BASE = level.rooms.find((r) => r.f === GROUND && r.id === '7')?.name;
  const wall = new THREE.WebGLRenderTarget(M.width * 2, M.height * 2, { depthBuffer: false }); // the four pictures
  const eye = new THREE.PerspectiveCamera(60, M.width / M.height, 0.05, 40), shots = [0, 0, 0, 0];
  let turn = 0, wait = 0, fresh = 4; // fresh = pictures to draw at once, one a frame (you have just come in)

  const inBase = () => zoneOf(player.state) === BASE;
  const placeOf = (i) => CAMS[FIELDS[i]];

  // One picture. The player's flashlight becomes the lamp of the camera (light without shadows goes through walls),
  // the floors it sees are switched on; then everything is as it was, whatever happens.
  function shoot(i, t) {
    const c = placeOf(i), L = player.light, P = L.position.clone(), aim = L.target.position.clone(), fog = scene.fog, density = fog?.density;
    const { intensity, distance, angle, penumbra, decay } = L, light = ambient.intensity;
    try {
      eye.position.set(...c.at); eye.lookAt(...c.to); eye.fov = c.fov; eye.updateProjectionMatrix();
      Object.assign(L, M.lamp, { intensity: c.lamp }); L.position.set(c.at[0], c.at[1] - 0.1, c.at[2]); L.target.position.set(...c.to); // brightness only: switching the light off would rebuild every shader
      ambient.intensity = T.ambient.intensity * c.dark;
      if (fog) fog.density = M.fog;
      level.show({ x: c.at[0], z: c.at[2], f: c.f }, c.sees);
      film(scene, eye, wall, [(i % 2) * M.width, i < 2 ? M.height : 0], t, { nv: c.color ? 0 : 1, gamma: c.gain });
      shots[i]++;
    } finally {
      Object.assign(L, { intensity, distance, angle, penumbra, decay }); L.position.copy(P); L.target.position.copy(aim);
      ambient.intensity = light;
      if (fog) fog.density = density;
      level.show(player.state);
    }
  }

  return {
    shots, wall,
    update(dt) { wait += dt; },
    // once a frame, before the game's own picture: at most one camera
    draw(t) {
      if (!flags.monitor_on || !inBase()) { fresh = 4; return; }
      if (fresh) fresh--; else if (wait < M.every / 4) return;
      wait %= M.every / 4;
      const i = turn++ % 4;
      if (['live', 'snow'].includes(flags[FIELDS[i]])) shoot(i, t);
    },
  };
}
