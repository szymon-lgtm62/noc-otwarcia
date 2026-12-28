import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { icon, pix } from './icons.js';
import { SPOTS } from './content/scenes.js';
import { RUNS } from './legend.js';
import { named } from './cast.js';

// What to do now and where (GDD 6.5; the player always knows where to go):
// - one sentence at the top of the screen;
// - an arrow at the screen edge, along the way: it points at the farthest bit of it you can walk to in a straight line, only while
//   that is out of view (hidden close to the target, during scares,
//   the entrance scene and a scene's "look at": STRACH.md, do not spoil the tension);
// - a target on another floor: the arrow points at the next stairs on the way, with „w górę” / „w dół” next to it, also when
//   the stairs are in view (seeing them does not tell you to climb them);
// - "?" after T.hintAfter s without progress (a new task or getting closer), tap = one sentence of help.
// A scene sets a task ({ task, at }) and ends it ({ done }); with no scene task, the next sight of Act I is the task.
// On the street of the prologue (street.js) there is one task, and the arrow points along the road.
export function createObjectives({ camera, level, player, audio, hud, sights, events, flags, street }) {
  const G = T.guide;
  let scene = null, key = null, since = 0, best = Infinity, look = '', way = null, wayT = 0, nearT = 0, side = 1, shown = null, was = null, late = 0, gone = 9; // shown = the angle on the screen, on its way to the real one
  const el = document.getElementById('task'), arrow = document.getElementById('guide'), stairs = document.getElementById('guide-way'), help = document.getElementById('btn-hint');

  function current() {
    if (street?.on) { const t = PL.tasks[street.task]; return { id: street.task, text: t.text, hint: t.hint, at: street.goal, left: street.left }; }
    if (scene) { const t = PL.tasks[scene.id] || {}; const f = flags(); return { id: scene.id, text: named(t.text?.replace('{n}', ['k1', 'k2', 'k3', 'k4'].filter((k) => f['checked_' + k]).length), f) || scene.id, hint: named(t.hint, flags()), at: SPOTS[scene.at] }; }
    const s = sights.next;
    return s ? { id: 'look:' + s.id, text: PL.sights[s.id].task, hint: PL.sights[s.id].hint, at: s.at } : null;
  }
  // horizontal angle from where you look to the target: 0 ahead, + to the right, ±π behind
  function angleTo(at) {
    const p = player.state, dx = at.x - p.x, dz = at.z - p.z, c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    return Math.atan2(dx * c - dz * s, -dx * s - dz * c);
  }

  // The way to the target: metres left, and where the arrow points: the farthest tile of it that is straight ahead for your feet, the next
  // flight of stairs at most (up or down). On a flight: its far end. It stays with the way you are on until another one is clearly shorter
  // (two ways of the same length would pull the arrow from side to side). No way (a closed door): the straight line.
  const isRun = (n) => RUNS.includes(level.at(n.f, Math.floor(n.x), Math.floor(n.z)));
  const off = (n) => Math.hypot(n.x - player.state.x, n.z - player.state.z);
  const between = (a, b, k) => ({ f: a.f, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k });
  function ahead(path) {
    const p = player.state, flight = isRun(p) ? 0 : path.findIndex(isRun), stairs = flight < 0 ? null : path[flight];
    const end = () => { let i = Math.max(0, flight); while (path[i + 1] && isRun(path[i])) i++; return i; }, close = (n) => Math.max(0, 1 - off(n) / G.stairs), up = (n) => !!n && n.y > p.y;
    if (!flight) { const i = end(), E = path[i]; return { i, aim: between(E, path[i + 2] || path[i + 1] || E, close(E)), climb: true, up: up(E) }; } // on the stairs: their other end, and just before it already round the corner
    if (stairs && close(stairs) && level.straight(p, stairs, 0)) return { i: flight, aim: between(stairs, path[end()], close(stairs)), climb: true, up: up(path[end()]) }; // at their foot: more and more up along them
    let i = flight < 0 ? path.length - 1 : flight; const most = i;
    while (i >= 0 && !level.straight(p, path[i])) i--;
    if (i < 0 || i === most) return { i, aim: path[Math.max(0, i)], climb: i >= 0 && i === flight, up: up(path[end()]) };
    // …and as far on towards the next tile as you can get: so the arrow turns with a corner instead of jumping round it
    const A = path[i], B = path[i + 1], mid = [0.75, 0.5, 0.25].map((k) => between(A, B, k)).find((q) => level.straight(p, q)) || A;
    return { i, aim: off(mid) < G.corner ? B : mid, up: flight > 0 && up(path[end()]) };
  }
  const goal = (w) => { const n = w[w.length - 1]; return n && `${n.f},${n.x},${n.z}`; };
  // the rest of the way you are on, or null when you have left it or a door has shut in it
  function rest(old) {
    if (!old?.length || isRun(player.state) || old.some((n) => level.isSolid(n.f, Math.floor(n.x), Math.floor(n.z)))) return null;
    const d = old.map((n) => (n.f === player.state.f ? off(n) : Infinity)), k = d.lastIndexOf(Math.min(...d)), path = old.slice(d[k] < 0.7 && k < old.length - 1 ? k + 1 : k);
    return level.straight(player.state, path[0], 0) ? path : null; // (not over the railing of the stairs)
  }
  function findWay(at, again) { // again = only where on the same way you are now
    const p = player.state, kept = rest(way?.path); let path = again && kept ? kept : !street?.on && level.route(p, at);
    if (!path) return { left: Math.hypot(at.x - p.x, at.z - p.z), aim: at };
    if (kept && goal(kept) === goal(path) && kept.length < path.length + G.shorter) path = kept;
    if (!path.length) return { path, left: 0, aim: at };
    const { i, aim, climb, up } = ahead(path), last = i === path.length - 1 && !climb;
    // which way it bends after that: an arrow that comes while it points straight on, comes on that side
    const b = path[Math.min(path.length - 1, Math.max(0, i) + 3)], bend = Math.sign(Math.round((aim.x - p.x) * (b.z - aim.z) - (aim.z - p.z) * (b.x - aim.x)));
    return { path, left: path.length, stairs: isRun(p) || path.some(isRun), climb, up, bend, end: last, aim: last ? at : aim };
  }

  const halfView = () => Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // half the horizontal field of view

  const api = {
    get current() { const t = current(); return t && { id: t.id, text: t.text, at: t.at }; },
    get aim() { return way?.aim; }, // for tests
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
        el.innerHTML = t ? icon('go') + pix(t.text) : '';
        el.hidden = !t;
        help.hidden = true;
      }
      let show = false, a = 0, label = '';
      if (t) {
        const p = player.state, jump = !was || Math.hypot(was.x - p.x, was.z - p.z) > 2; was = { x: p.x, z: p.z };
        if (jump) { way = shown = null; gone = 9; } // put somewhere else: nothing to turn slowly from
        if (!way || (wayT -= dt) <= 0) { way = findWay(t.at); wayT = G.wayEvery; nearT = G.nearEvery; }
        else if (way.path && (nearT -= dt) <= 0) { way = findWay(t.at, true); nearT = G.nearEvery; }
        const d = t.left ?? way.left;
        if (d < best - G.progress || best === Infinity) { best = d; since = 0; help.hidden = true; } // getting closer = progress
        else if ((since += dt) > T.hintAfter) help.hidden = false;
        a = angleTo(street?.on ? t.at : way.aim);
        if (way.stairs) label = way.up ? PL.tasks.up : PL.tasks.down;
        const close = !way.climb && way.end !== false && Math.hypot(t.at.x - p.x, t.at.z - p.z) < G.near;
        show = !close && ((way.climb && !isRun(p)) || Math.abs(a) > halfView() * (way.climb ? 1 : way.end === false ? G.onWay : G.inView)) && !api.scaring;
      }
      late = show && !way?.climb ? late + dt : 0; if (show && !look && !way.climb && late < G.late) show = false; // not for a blink on a corner
      // the arrow sits on the left or right edge: higher for targets in front, lower for ones behind you. It changes its side only when the
      // other one is clearly nearer: with the target straight behind you every small movement would throw it across the screen
      const hold = (G.hold * Math.PI) / 180, turn = Math.PI * 2;
      gone = look ? 0 : gone + dt;
      if (gone > 1) side = way?.bend && Math.abs(a) < hold / 2 ? way.bend : a >= 0 ? 1 : -1;
      else if (a * side < -hold && a * side > hold - Math.PI) side = -side;
      if (a * side < -hold) a += turn * side; // a little past straight behind, still the same side
      shown = shown === null || !show || !look ? a : shown + (a - shown - turn * Math.round((a - shown) / turn)) * (1 - Math.exp(-dt / G.smooth));
      const deg = Math.round((shown * 180) / Math.PI), back = Math.abs(deg - 360 * Math.round((deg - side * 90) / 360));
      const y = Math.min(innerHeight - G.bottom,
        Math.max(G.top, innerHeight / 2 + ((back - 90) / 90) * (innerHeight / 2 - G.bottom)));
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
          arrow.dataset.angle = deg - 360 * Math.round(deg / 360);
        }
      }
    },
  };
  return api;
}
