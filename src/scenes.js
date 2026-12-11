import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SCENES } from './content/scenes.js';
import { later } from './clock.js';

// Scene engine (docs/ETAP-SCENY.md): runs the steps of one scene at a time on the game clock (stops in the pause).
// A scene asked for while another runs waits in a queue. Flags: one object, read and set by scenes (and by code).
// Triggers: zone (rooms from events.js), flags, end of another scene. Scenes start only when the radio is quiet.
export function createScenes({ hud, audio, radio, player, zoneOf, places, checkpoint }) {
  const byId = Object.fromEntries(SCENES.map((s) => [s.id, s]));
  let current = null, steps = [], queue = [], choice = null;
  const done = new Set(), flags = {};
  const matches = (want) => Object.entries(want).every(([k, v]) => flags[k] === v);
  const fires = (t) => {
    const p = player.state;
    return (!t.enter || zoneOf(p.x, p.z) === t.enter) && (!t.flag || matches(t.flag)) && (!t.after || done.has(t.after));
  };

  const text = (key) => PL.scenes[current.id]?.[key] ?? key;
  const SOUNDS = {
    music: (p) => audio.music({ ...p, y: 1.6 }, 8),
    scratch: (p) => audio.scratch({ x: p.x - 1.5, z: p.z + 0.8 }, { x: p.x + 1.5, z: p.z + 0.8 }, 4),
    bell: (p) => audio.bell(p),
  };

  function say(st) { // subtitle "Name: text" (📻 = over the radio); returns how long it stays
    const t = text(st.line), seconds = T.scenes.lineMin + t.length * T.scenes.perChar;
    if (st.radio) { audio.radioCrackle(0.35); audio.radioVoice(seconds); }
    hud.subtitle(`${st.radio ? '📻 ' : ''}${PL.names[st.say] || st.say}: ${t}`, seconds + 0.3);
    return seconds;
  }

  function run() { // do steps until one has to wait (a line, a pause, a choice)
    while (current) {
      const st = steps.shift();
      if (!st) return finish(current.next);
      if (st.if && !matches(st.if)) continue;
      if (st.set) Object.assign(flags, st.set);
      if (st.sound) SOUNDS[st.sound](places(st.at));
      if (st.say) return later(say(st), run);
      if (st.wait) return later(st.wait, run);
      if (st.choose) { choice = st.choose; hud.choices(api.choice, st.radio); return; }
    }
  }
  function finish(next) {
    Object.assign(flags, current.sets);
    done.add(current.id);
    current = choice = null;
    hud.choices(null);
    if (next) start(next);
  }
  function start(id) {
    if (current) { if (!queue.includes(id)) queue.push(id); return; }
    current = byId[id];
    steps = [...current.steps];
    checkpoint(); // autosave at the start of every scene: a loaded cassette replays the scene from here
    run();
  }

  const api = {
    get busy() { return !!current || queue.length > 0; },
    get current() { return current?.id || null; },
    get choice() { return choice && choice.map((o) => PL.scenes[current.id]?.[o.text] ?? o.text); },
    done,
    flags,
    start,
    choose(i) { // pick option i of the open choice (UI, keys or debug)
      const o = choice?.[i];
      if (!o) return false;
      choice = null;
      hud.choices(null);
      Object.assign(flags, o.set);
      if (o.next) finish(o.next);
      else { steps.unshift(...(o.then || [])); run(); }
      return true;
    },
    // Saving: flags, finished scenes and the scene in progress (it starts again from its beginning after loading)
    save: () => ({ flags: { ...flags }, done: [...done], current: current?.id || null }),
    load(d) {
      for (const k in flags) delete flags[k];
      Object.assign(flags, d.flags);
      done.clear();
      d.done.forEach((id) => done.add(id));
      current = choice = null;
      hud.choices(null);
      steps = [];
      queue = d.current ? [d.current] : [];
    },
    update() {
      if (current || radio.busy) return;
      if (!queue.length) { const s = SCENES.find((s) => s.trigger && !done.has(s.id) && fires(s.trigger)); if (s) queue.push(s.id); }
      if (queue.length) start(queue.shift());
    },
  };
  return api;
}
