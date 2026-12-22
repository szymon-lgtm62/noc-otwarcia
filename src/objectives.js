import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SPOTS } from './content/scenes.js';
import { SOUNDS } from './scenes.js';

// What to do now and where (GDD 6.5; the player always knows where to go):
// - one sentence at the top of the screen;
// - an arrow at the screen edge, only while the target is out of view (hidden close to it, during scares,
//   the entrance scene and a scene's "look at": STRACH.md, do not spoil the tension);
// - an optional sound from the target every T.guide.soundEvery s;
// - "?" after T.hintAfter s without progress (a new task or getting closer), tap = one sentence of help.
// A scene sets a task ({ task, at, sound }) and ends it ({ done }); with no scene task, the next shot of Act I is the task.
export function createObjectives({ camera, player, audio, hud, shots, events }) {
  const G = T.guide;
  let scene = null, key = null, since = 0, best = Infinity, soundT = 0, look = '';
  const el = document.getElementById('task'), arrow = document.getElementById('guide'), help = document.getElementById('btn-hint');

  function current() {
    if (scene) { const t = PL.tasks[scene.id] || {}; return { id: scene.id, text: t.text || scene.id, hint: t.hint, at: SPOTS[scene.at], sound: scene.sound }; }
    const s = shots.next;
    return s ? { id: 'shot:' + s.id, text: PL.tasks.shot(PL.shots[s.id].title), hint: PL.shots[s.id].hint, at: { ...s.at(), y: s.y } } : null;
  }
  // horizontal angle from where you look to the target: 0 ahead, + to the right, ±π behind
  function angleTo(at) {
    const p = player.state, dx = at.x - p.x, dz = at.z - p.z, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    return Math.atan2(dx * c - dz * s, -dx * s - dz * c);
  }

  const halfView = () => Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // half the horizontal field of view

  const api = {
    inView: (at) => Math.abs(angleTo(at)) < halfView() + 0.15, // on screen, or just off its edge
    get current() { const t = current(); return t && { id: t.id, text: t.text, at: t.at }; },
    get scaring() { return events.scaring || player.looking; },
    set(id, at, sound) { scene = { id, at, sound }; },
    done(id) {
      if (scene?.id !== id) return;
      hud.message(`✓ ${PL.tasks[id]?.text || id}`, 2.5);
      audio.beep(1, 2200);
      scene = null;
    },
    hint() {
      const t = current();
      if (!t) return false;
      hud.message(t.hint || t.text, T.guide.hintShow);
      since = 0; help.hidden = true;
      return true;
    },
    save: () => ({ task: scene }),
    load(d) { scene = d?.task || null; key = null; },
    update(dt) {
      const t = current(), id = t?.id ?? null;
      if (id !== key) { // a new task (or none): the hint clock starts again
        key = id; since = 0; best = Infinity; soundT = G.soundEvery / 2;
        el.textContent = t ? t.text : '';
        el.hidden = !t;
        help.hidden = true;
      }
      let show = false, a = 0;
      if (t) {
        const p = player.state, d = Math.hypot(t.at.x - p.x, t.at.z - p.z);
        if (d < best - G.progress || best === Infinity) { best = d; since = 0; help.hidden = true; } // getting closer = progress
        else if ((since += dt) > T.hintAfter) help.hidden = false;
        if (t.sound && d > G.soundFar && (soundT -= dt) <= 0) { soundT = G.soundEvery; SOUNDS[t.sound](audio, t.at); }
        a = angleTo(t.at);
        show = d > G.near && Math.abs(a) > halfView() * G.inView && !api.scaring;
      }
      // the arrow sits on the left or right edge: higher for targets in front, lower for ones behind you
      const deg = Math.round((a * 180) / Math.PI), side = deg >= 0 ? 1 : -1;
      const y = Math.min(innerHeight - G.bottom, Math.max(G.top, innerHeight / 2 + ((Math.abs(deg) - 90) / 90) * (innerHeight / 2 - G.bottom)));
      const now = show ? `${side}|${deg}|${Math.round(y)}` : '';
      if (now !== look) {
        look = now;
        arrow.hidden = !show;
        if (show) {
          arrow.className = side > 0 ? 'r' : 'l'; // left or right edge (CSS keeps it inside the safe area)
          arrow.style.top = y + 'px';
          arrow.style.transform = `rotate(${deg}deg)`;
          arrow.dataset.angle = deg;
        }
      }
    },
  };
  return api;
}
