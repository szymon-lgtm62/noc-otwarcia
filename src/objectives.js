import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SPOTS } from './content/scenes.js';
import { RUNS } from './legend.js';
import { named } from './cast.js';

// What to do now and where (GDD 6.5; the player always knows where to go):
// - one sentence at the top of the screen;
// - an arrow at the screen edge, only while the target is out of view (hidden close to it, during scares,
//   the entrance scene and a scene's "look at": STRACH.md, do not spoil the tension);
// - a target on another floor: the arrow points at the next stairs on the way, with „w górę” / „w dół” next to it, also when
//   the stairs are in view (seeing them does not tell you to climb them);
// - "?" after T.hintAfter s without progress (a new task or getting closer), tap = one sentence of help.
// A scene sets a task ({ task, at }) and ends it ({ done }); with no scene task, the next sight of Act I is the task.
// On the street of the prologue (street.js) there is one task, and the arrow points along the road.
export function createObjectives({ camera, level, player, audio, hud, sights, events, flags, street }) {
  const G = T.guide;
  let scene = null, key = null, since = 0, best = Infinity, look = '', way = null, wayT = 0;
  const el = document.getElementById('task'), arrow = document.getElementById('guide'), stairs = document.getElementById('guide-way'), help = document.getElementById('btn-hint');

  function current() {
    if (street?.on) return { id: 'street', text: PL.tasks.street.text, hint: PL.tasks.street.hint, at: street.goal, left: street.left };
    if (scene) { const t = PL.tasks[scene.id] || {}; const f = flags(); return { id: scene.id, text: named(t.text?.replace('{n}', ['k1', 'k2', 'k3', 'k4'].filter((k) => f['checked_' + k]).length), f) || scene.id, hint: named(t.hint, flags()), at: SPOTS[scene.at] }; }
    const s = sights.next;
    return s ? { id: 'look:' + s.id, text: PL.sights[s.id].task, hint: PL.sights[s.id].hint, at: s.at } : null;
  }
  // horizontal angle from where you look to the target: 0 ahead, + to the right, ±π behind
  function angleTo(at) {
    const p = player.state, dx = at.x - p.x, dz = at.z - p.z, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    return Math.atan2(dx * c - dz * s, -dx * s - dz * c);
  }

  // The way to the target: metres left, and the next flight of stairs on it (where the arrow points, up or down).
  // On a flight already: its far end. No way (a closed door): the straight line.
  const isRun = (n) => RUNS.includes(level.at(n.f, Math.floor(n.x), Math.floor(n.z)));
  function findWay(at) {
    const p = player.state, path = !street?.on && level.route(p, at);
    if (!path) return { left: Math.hypot(at.x - p.x, at.z - p.z) };
    const first = isRun(p) ? 0 : path.findIndex(isRun);
    if (first < 0 || !path[first]) { // behind the wardrobe there is only one way, round a corner: point at the farthest bit of it you can see
      if (!level.tunnel || p.f !== 0) return { left: path.length };
      const eye = { x: p.x, y: p.y + 1.6, z: p.z }; let i = path.length - 1;
      while (i > 0 && !level.lineOfSight(eye, { ...path[i], y: path[i].y + 1.2 })) i--;
      return { left: path.length, aim: path[i] };
    }
    let last = first;
    while (path[last + 1] && isRun(path[last])) last++;
    return { left: path.length, stairs: isRun(p) ? path[last] : path[first], up: path[last].y > p.y };
  }

  const halfView = () => Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // half the horizontal field of view

  const api = {
    get current() { const t = current(); return t && { id: t.id, text: t.text, at: t.at }; },
    get scaring() { return player.looking; },
    set(id, at) { scene = { id, at }; },
    done(id, quiet) {
      if (scene?.id !== id) return;
      if (!quiet) { hud.message(`✓ ${current().text}`, 2.5); audio.beep(1, 2200); }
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
    load(d) { scene = d?.task || null; key = undefined; way = null; },
    update(dt) {
      const t = current(), id = t ? t.id + t.text : null; // a counter in the text moved = progress too
      if (id !== key) { // a new task (or none): the hint clock starts again
        key = id; since = 0; best = Infinity; way = null;
        el.textContent = t ? t.text : '';
        el.hidden = !t;
        help.hidden = true;
      }
      let show = false, a = 0, label = '';
      if (t) {
        if (!way || (wayT -= dt) <= 0) { way = findWay(t.at); wayT = G.wayEvery; }
        const p = player.state, d = t.left ?? way.left;
        if (d < best - G.progress || best === Infinity) { best = d; since = 0; help.hidden = true; } // getting closer = progress
        else if ((since += dt) > T.hintAfter) help.hidden = false;
        a = angleTo(way.stairs || way.aim || t.at);
        if (way.stairs) label = way.up ? PL.tasks.up : PL.tasks.down;
        const close = !way.stairs && Math.hypot(t.at.x - p.x, t.at.z - p.z) < G.near;
        show = !close && (!!way.stairs || Math.abs(a) > halfView() * G.inView) && !api.scaring;
      }
      // the arrow sits on the left or right edge: higher for targets in front, lower for ones behind you
      const deg = Math.round((a * 180) / Math.PI), side = deg >= 0 ? 1 : -1;
      const y = Math.min(innerHeight - G.bottom,
        Math.max(G.top, innerHeight / 2 + ((Math.abs(deg) - 90) / 90) * (innerHeight / 2 - G.bottom)));
      const now = show ? `${side}|${deg}|${Math.round(y)}|${label}` : '';
      if (now !== look) {
        look = now;
        arrow.hidden = !show;
        stairs.hidden = !show || !label;
        stairs.textContent = label;
        if (show) {
          arrow.className = side > 0 ? 'r' : 'l'; // left or right edge (CSS keeps it inside the safe area)
          stairs.className = arrow.className;
          arrow.style.top = stairs.style.top = y + 'px';
          arrow.style.transform = `rotate(${deg}deg)`;
          arrow.dataset.angle = deg;
        }
      }
    },
  };
  return api;
}
