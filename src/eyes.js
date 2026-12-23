import { T } from './tuning.js';
import { CAMS } from './content/cameras.js';

// Who can see a place right now: the player or a camera that is on (docs/ETAP-LALKI.md ch. 7). The one check behind the rule
// "nobody ever sees a doll move". It errs on the side of "seen": a wider view than the real one, no hiding behind furniture,
// curtains or railings, and what is right beside the player counts as seen too. Only walls, shut doors and floors hide.
// points = [{ x, y, z }] of one thing in the world (a doll: see body()); any of them in view = the thing is seen.
export const body = (d) => { const c = Math.cos(d.yaw || 0) * 0.3, s = Math.sin(d.yaw || 0) * 0.3; return [[0, 1.25, 0], [0, 0.7, 0], [0, 0.2, 0], [c, 0.8, -s], [-c, 0.8, s]].map(([x, y, z]) => ({ x: d.x + x, y: d.y + y, z: d.z + z })); };

const rad = Math.PI / 180;
// a picture taken from `at` along [fx, fy, fz], fov = degrees up and down; the margin makes it wider on all sides
function view(at, [fx, fy, fz], fov, aspect) {
  const flat = Math.hypot(fx, fz), len = Math.hypot(flat, fy), up = fov * rad / 2, side = Math.atan(Math.tan(up) * aspect), margin = T.dolls.eyes.margin * rad;
  return (q) => {
    const x = q.x - at.x, y = q.y - at.y, z = q.z - at.z, along = (x * fx + z * fz) / flat, depth = (along * flat + y * fy) / len;
    const right = (z * fx - x * fz) / flat, high = (y * flat - along * fy) / len;
    return depth > 0 && Math.atan2(Math.abs(right), depth) < side + margin && Math.atan2(Math.abs(high), depth) < up + margin;
  };
}

export function createEyes({ level, player, camera, flags, cameraOn = () => true }) {
  const E = T.dolls.eyes, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), cams = {};
  for (const [id, c] of Object.entries(CAMS)) {
    const at = { x: c.at[0], y: c.at[1], z: c.at[2] };
    cams[id] = { at, sees: view(at, c.at.map((v, i) => c.to[i] - v), c.fov, T.monitor.width / T.monitor.height) };
  }
  // the player: whatever is in the picture, and also what is above or below it (left and right are enough).
  // Both are needed: looking down from a gallery, the picture reaches further to the sides than its width says
  function byPlayer(points) {
    const p = player.state, eye = camera.position, half = Math.atan(Math.tan(camera.fov * rad / 2) * camera.aspect) + E.margin * rad, flat = Math.cos(p.pitch);
    const sees = view(eye, [-Math.sin(p.yaw) * flat, Math.sin(p.pitch), -Math.cos(p.yaw) * flat], camera.fov, camera.aspect);
    return points.some((q) => {
      const dx = q.x - eye.x, dz = q.z - eye.z;
      if (Math.hypot(dx, dz) < E.near && Math.abs(q.y - eye.y) < 2.5) return true;
      return (Math.abs(wrap(Math.atan2(-dx, -dz) - p.yaw)) < half || sees(q)) && level.lineOfSight(eye, q);
    });
  }
  // the cameras of the monitor that are on and have it in the picture: ['k1', …]
  function byCameras(points) {
    return ['k1', 'k2', 'k3', 'k4'].filter((id) => {
      if (flags[id] !== 'live' || !cameraOn(id)) return false;
      const c = cams[id === 'k2' && flags.k2_attic ? 'k2_attic' : id];
      return points.some((q) => c.sees(q) && level.lineOfSight(c.at, q));
    });
  }
  return { byPlayer, byCameras };
}
