import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SPOTS } from './content/scenes.js';
import { FLOORS } from './legend.js';
import { night } from './clock.js';

// The sights of Act I, "go up to it and look": a sight counts when you stand close, nothing hides it and it stays in the
// middle of the view for about a second. They come one by one as tasks (objectives.js); only the current one counts.
export function createSights({ level, camera, events, audio, hud }) {
  const S = T.sights;
  // the middle of all tiles with these letters, at a height above their floor
  const mid = (letters, y) => { const t = [...letters].flatMap(level.find), n = t.length; return n ? { f: t[0].f, x: t.reduce((a, b) => a + b.x, 0) / n + 0.5, y: FLOORS[t[0].f].y + y, z: t.reduce((a, b) => a + b.z, 0) / n + 0.5 } : null; };
  const door = mid('W', 1.2);
  const LIST = [ // near = how close to stand (metres)
    { id: 'door', at: door && { ...door, z: door.z - 0.6 }, near: 3.5, when: () => events.flags.entrance === 'done' }, // its inner side
    { id: 'reception', at: level.bell, near: 3 },
    { id: 'clock', at: mid('g', 1.6), near: 3 },
    { id: 'bar', at: mid('b', 1.1), near: 4 },
    { id: 'base', at: SPOTS.base, near: 3 },      // then the scenes of the monitor go on (content/scenes.js)
    { id: 'ballroom', at: mid('mMC', 1.3), near: 6, when: () => level.doors.gates.open }, // the middle of the dolls
  ].filter((s) => s.at);
  const done = {}; // id → time of the night when it was seen (the order of LIST is the order of the tasks)
  let looking = 0; // seconds the current one has been in the middle of the view
  const fwd = new THREE.Vector3(), to = new THREE.Vector3(), cos = Math.cos((S.angle * Math.PI) / 180);

  const inSight = ({ at, near }) => {
    to.set(at.x, at.y, at.z).sub(camera.position);
    const d = to.length();
    return d < near && to.dot(camera.getWorldDirection(fwd)) > d * cos && level.lineOfSight(camera.position, at);
  };

  const api = {
    list: LIST,
    done,
    get allDone() { return LIST.every((s) => done[s.id] !== undefined); },
    get count() { return `${LIST.filter((s) => done[s.id] !== undefined).length}/${LIST.length}`; },
    // the next one to look at (the current task when no scene gives one)
    get next() { return LIST.find((s) => done[s.id] === undefined && (!s.when || s.when())) || null; },
    save: () => ({ ...done }),
    load(d) { looking = 0; Object.keys(done).forEach((k) => delete done[k]); Object.assign(done, d); },
    onSeen: null,
    update(dt) {
      const s = api.next;
      looking = s && inSight(s) ? looking + dt : 0;
      if (looking < S.seconds) return;
      looking = 0;
      done[s.id] = night.time;
      audio.beep(1, 2200);
      hud.message(`✓ ${PL.sights[s.id].title}`);
      api.onSeen?.(s);
    },
  };
  return api;
}
