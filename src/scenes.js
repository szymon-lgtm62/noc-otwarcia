import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SCENES } from './content/scenes.js';
import { later } from './clock.js';

// Scene engine (docs/ETAP-SCENY.md): runs the steps of one scene at a time on the game clock (stops in the pause).
// A scene asked for while another runs waits in a queue.
export function createScenes({ hud, audio, places }) {
  const byId = Object.fromEntries(SCENES.map((s) => [s.id, s]));
  let current = null, steps = [], queue = [], choice = null;
  const done = new Set();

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
      if (st.sound) SOUNDS[st.sound](places(st.at));
      if (st.say) return later(say(st), run);
      if (st.wait) return later(st.wait, run);
      if (st.choose) { choice = st.choose; return; }
    }
  }
  function finish(next) {
    done.add(current.id);
    current = choice = null;
    if (next) start(next);
  }
  function start(id) {
    if (current) { if (!queue.includes(id)) queue.push(id); return; }
    current = byId[id];
    steps = [...current.steps];
    run();
  }

  const api = {
    get busy() { return !!current || queue.length > 0; },
    get current() { return current?.id || null; },
    get choice() { return choice && choice.map((o) => PL.scenes[current.id]?.[o.text] ?? o.text); },
    done,
    start,
    choose(i) { // pick option i of the open choice (UI, keys or debug)
      const o = choice?.[i];
      if (!o) return false;
      choice = null;
      if (o.next) finish(o.next);
      else { steps.unshift(...(o.then || [])); run(); }
      return true;
    },
    update() { if (!current && queue.length) start(queue.shift()); },
  };
  return api;
}
