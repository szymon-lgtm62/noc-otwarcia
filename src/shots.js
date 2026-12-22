import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SPOTS } from './content/scenes.js';
import { FLOORS } from './legend.js';

// The reportage shots of Act I: a shot counts when its target is in the middle of the frame, close enough,
// not hidden behind a wall, and you keep recording it for a few seconds. They come one by one as tasks (objectives.js).
export function createShots({ level, camera, camcorder, events, audio, hud }) {
  const S = T.shots;
  // the middle of all tiles with these letters, at a height above their floor
  const mid = (letters, y) => { const t = [...letters].flatMap(level.find), n = t.length; return n ? { f: t[0].f, x: t.reduce((a, b) => a + b.x, 0) / n + 0.5, y: FLOORS[t[0].f].y + y, z: t.reduce((a, b) => a + b.z, 0) / n + 0.5 } : null; };
  const door = mid('W', 1.2);
  const LIST = [
    { id: 'door', at: door && { ...door, z: door.z - 0.6 }, range: 7, when: () => events.flags.entrance === 'done' }, // its inner side
    { id: 'reception', at: level.bell, range: 3.5 },
    { id: 'clock', at: mid('g', 1.6), range: 4 },
    { id: 'bar', at: mid('b', 1.1), range: 6 },
    { id: 'base', at: SPOTS.base, range: 5 },      // on the way there the ballroom gates open (scene gates_open)
    { id: 'ballroom', at: mid('mMC', 1.3), range: 12 }, // the middle of the dolls
  ].filter((s) => s.at);
  const done = {}; // id → in-game clock when it was filmed (the order of LIST is the order of the tasks)
  let tracking = null, progress = 0;
  const fwd = new THREE.Vector3(), to = new THREE.Vector3(), eye = new THREE.Vector3();
  const focus = document.getElementById('cam-focus');

  function complete(s) {
    done[s.id] = camcorder.state.clock;
    audio.beep(3, 2400);
    hud.message(`${PL.tasks.shotDone} ${PL.shots[s.id].title.toUpperCase()}`);
    api.onShot?.(s);
  }

  const api = {
    list: LIST,
    done,
    get requiredDone() { return LIST.every((s) => done[s.id] !== undefined); },
    get counts() { return { main: `${LIST.filter((s) => done[s.id] !== undefined).length}/${LIST.length}` }; },
    // the next shot to film (the current task when no scene gives one)
    get next() { return LIST.find((s) => done[s.id] === undefined && (!s.when || s.when())) || null; },
    save: () => ({ ...done }),
    load(d) { Object.keys(done).forEach((k) => delete done[k]); Object.assign(done, d); },
    onShot: null,
    update(dt) {
      const cs = camcorder.state;
      let best = null, bestCos = Math.cos((S.centerAngle * Math.PI) / 180);
      if (cs.raised && cs.rec) {
        camera.getWorldDirection(fwd);
        camera.getWorldPosition(eye);
        for (const s of LIST) {
          if (done[s.id] !== undefined || (s.when && !s.when())) continue;
          const a = s.at;
          to.set(a.x - eye.x, a.y - eye.y, a.z - eye.z);
          const d = to.length();
          if (d > s.range || d < 0.3) continue;
          const c = to.divideScalar(d).dot(fwd);
          if (c > bestCos && level.lineOfSight(eye, a)) { best = s; bestCos = c; }
        }
      }
      if (best && best === tracking) progress += dt;
      else { tracking = best; progress = 0; }
      if (focus.hidden !== !tracking) focus.hidden = !tracking;
      if (tracking) {
        focus.style.setProperty('--p', Math.min(1, progress / S.seconds));
        if (progress >= S.seconds) { complete(tracking); tracking = null; progress = 0; }
      }
    },
  };
  return api;
}
