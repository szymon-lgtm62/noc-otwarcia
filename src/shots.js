import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';

// The reportage shot list (GDD 6.2): a shot counts when its target is in the middle of the frame,
// close enough, not hidden behind a wall, and you keep recording it for a few seconds.
export function createShots({ level, camera, camcorder, clowns, events, audio, hud }) {
  const S = T.shots;
  const mid = (c) => { const t = level.find(c); return t.length ? { x: t.reduce((a, b) => a + b.x, 0) / t.length + 0.5, z: t.reduce((a, b) => a + b.z, 0) / t.length + 0.5 } : null; };
  const clockAt = mid('g'), barAt = mid('b'), e = level.entrance;
  const doorAt = e && { x: e.x, z: e.z - 0.6 }; // the inner face of the door (the tile itself is a wall for line of sight)
  const poster = (() => { // the poster in the hall (the one closest to the ballroom doors)
    const g = level.ballroomDoor, ps = level.find('P').sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z));
    return ps[0] && { x: ps[0].x + 0.5, z: ps[0].z + 0.1 };
  })();
  const bombel = () => clowns.get('bombel'), halny = () => clowns.get('halny');
  const LIST = [
    { id: 'door', at: () => doorAt, y: 1.2, range: 7, when: () => events.flags.entrance === 'done' },
    { id: 'reception', at: () => level.bell, y: 1.1, range: 3.5 },
    { id: 'poster', at: () => poster, y: 1.6, range: 4 },
    { id: 'clock', at: () => clockAt, y: 1.6, range: 4 },
    { id: 'bar', at: () => barAt, y: 1.1, range: 6 },
    { id: 'ballroom', at: () => level.audience, y: 1.3, range: 12 },
    { id: 'count', auto: () => events.flags.counted.length > 0 },
    // hidden extras: only listed once found
    { id: 'moved', hidden: true, at: () => bombel(), y: 1.3, range: 10, when: () => bombel() && Math.hypot(bombel().x - bombel().spawn.x - 0.5, bombel().z - bombel().spawn.z - 0.5) > 1 },
    { id: 'turned', hidden: true, at: () => clowns.hallM, y: 1.5, range: 8, when: () => events.flags.hallTurned },
    { id: 'stare', hidden: true, at: () => halny(), y: 1.3, range: 10, when: () => halny() && Math.abs(halny().head.rotation.y) > 0.3 },
  ].filter((s) => s.auto || s.at());
  const done = {}; // id → in-game clock when it was filmed
  let tracking = null, progress = 0;
  const fwd = new THREE.Vector3(), to = new THREE.Vector3(), eye = new THREE.Vector3();
  const focus = document.getElementById('cam-focus');

  // ---------- notebook ----------
  const panel = document.getElementById('notes');
  const render = () => {
    const row = (s) => {
      const d = done[s.id] !== undefined, t = PL.shots[s.id];
      return `<li class="${d ? 'done' : ''}">${d ? '☑' : '☐'} ${t.title}${d ? ` <small>${clockText(done[s.id])} — ${t.note}</small>` : ''}</li>`;
    };
    const main = LIST.filter((s) => !s.hidden), extra = LIST.filter((s) => s.hidden);
    panel.querySelector('.page').innerHTML = `<h2>${PL.notes.title}</h2><p>${PL.notes.sub}</p><ul>${main.map(row).join('')}</ul>
      <p>${PL.notes.bonus}</p><ul>${extra.map((s) => (done[s.id] !== undefined ? row(s).replace('☑', '★') : `<li class="hid">☐ ${PL.notes.hidden}</li>`)).join('')}</ul>`;
  };
  const clockText = (c) => `${String(Math.floor(c / 3600) % 24).padStart(2, '0')}:${String(Math.floor(c / 60) % 60).padStart(2, '0')}`;

  function complete(s) {
    done[s.id] = camcorder.state.clock;
    audio.beep(3, 2400);
    hud.message(`${PL.notes.done} ${PL.shots[s.id].title.toUpperCase()}`);
    render();
    api.onShot?.(s);
  }

  const api = {
    list: LIST,
    done,
    get required() { return LIST.filter((s) => !s.hidden); },
    get requiredDone() { return api.required.every((s) => done[s.id] !== undefined); },
    get counts() { return { main: `${api.required.filter((s) => done[s.id] !== undefined).length}/${api.required.length}`, extra: `${LIST.filter((s) => s.hidden && done[s.id] !== undefined).length}/${LIST.filter((s) => s.hidden).length}` }; },
    openedAt: 0,
    toggleNotes(on = panel.hidden) { panel.hidden = !on; if (on) { render(); api.openedAt = performance.now(); } },
    restore(d) { Object.keys(done).forEach((k) => delete done[k]); Object.assign(done, d); render(); },
    onShot: null,
    update(dt) {
      for (const s of LIST) if (s.auto && done[s.id] === undefined && s.auto()) complete(s);
      const cs = camcorder.state;
      let best = null, bestCos = Math.cos((S.centerAngle * Math.PI) / 180);
      if (cs.raised && cs.rec && !cs.dead) {
        camera.getWorldDirection(fwd);
        camera.getWorldPosition(eye);
        for (const s of LIST) {
          if (s.auto || done[s.id] !== undefined || (s.when && !s.when())) continue;
          const a = s.at();
          to.set(a.x - eye.x, s.y - eye.y, a.z - eye.z);
          const d = to.length();
          if (d > s.range || d < 0.3) continue;
          const c = to.divideScalar(d).dot(fwd);
          if (c > bestCos && clowns.lineOfSight(eye, a)) { best = s; bestCos = c; }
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
  render();
  return api;
}
