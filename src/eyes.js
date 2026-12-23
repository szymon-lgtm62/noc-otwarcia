import { T } from './tuning.js';
import { CAMS } from './content/cameras.js';

// Who can see a place right now: the player or a camera that is on (docs/ETAP-LALKI.md ch. 7). The one check behind the rule
// "nobody ever sees a doll move". It errs on the side of "seen": a wider view than the real one, no hiding behind furniture,
// curtains or railings, and what is right beside the player counts as seen too. Only walls, shut doors and floors hide.
// points = [{ x, y, z }] of one thing in the world (a doll: see body()); any of them in view = the thing is seen.
export const body = (d) => { const c = Math.cos(d.yaw || 0) * 0.3, s = Math.sin(d.yaw || 0) * 0.3; return [[0, 1.25, 0], [0, 0.7, 0], [0, 0.2, 0], [c, 0.8, -s], [-c, 0.8, s]].map(([x, y, z]) => ({ x: d.x + x, y: d.y + y, z: d.z + z })); };

export function createEyes({ level, player, camera, flags, cameraOn = () => true }) {
  const E = T.dolls.eyes, rad = Math.PI / 180, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // the player: only left and right count, however high or low they look
  function byPlayer(points) {
    const p = player.state, half = Math.atan(Math.tan(camera.fov * rad / 2) * camera.aspect) + E.margin * rad;
    return points.some((q) => {
      const dx = q.x - camera.position.x, dz = q.z - camera.position.z, near = Math.hypot(dx, dz) < E.near && Math.abs(q.y - camera.position.y) < 2.5;
      return near || (Math.abs(wrap(Math.atan2(-dx, -dz) - p.yaw)) < half && level.lineOfSight(camera.position, q));
    });
  }
  // the cameras of the monitor that are on and have it in the picture: ['k1', …]
  function byCameras(points) {
    return ['k1', 'k2', 'k3', 'k4'].filter((id) => {
      if (flags[id] !== 'live' || !cameraOn(id)) return false;
      const c = CAMS[id === 'k2' && flags.k2_attic ? 'k2_attic' : id], at = { x: c.at[0], y: c.at[1], z: c.at[2] }, [fx, fy, fz] = [0, 1, 2].map((i) => c.to[i] - c.at[i]);
      const flat = Math.hypot(fx, fz), len = Math.hypot(flat, fy), up = c.fov / 2, side = Math.atan(Math.tan(up * rad) * (T.monitor.width / T.monitor.height)) / rad;
      return points.some((q) => {
        const x = q.x - at.x, y = q.y - at.y, z = q.z - at.z, along = (x * fx + z * fz) / flat, depth = (along * flat + y * fy) / len;
        const right = (z * fx - x * fz) / flat, high = (y * flat - along * fy) / len;
        return depth > 0 && Math.atan2(Math.abs(right), depth) < (side + E.margin) * rad && Math.atan2(Math.abs(high), depth) < (up + E.margin) * rad && level.lineOfSight(at, q);
      });
    });
  }
  return { byPlayer, byCameras };
}
