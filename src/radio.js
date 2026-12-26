import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { RADIO } from './content/scenes.js';
import { PEOPLE } from './content/people.js';
import { lineFor, lost } from './cast.js';

// Walkie-talkie on the belt (GDD 6.3) and the ONE queue for every spoken line: radio messages and scene lines
// (also face-to-face ones), so only one person ever talks at a time.
//   quiet → signal: a message waits; crackle + beep every T.radio.signalEvery s, the 📻 button blinks, no subtitle
//         → in hand (📻 / R): drawing at the bottom, "▶ Posłuchaj" and, if it wants an answer, "🎙 Odpowiedz"
//         → talking (subtitle "📻 Name: text") → answers → back on the belt after T.radio.lowerAfter s
//   important messages pick the radio up by themselves. While it is in hand, the next lines of the talk follow at once.
// During a scene its own lines go first; other messages wait (without a signal) until it ends, except what the
// player asked for on the radio (listen again, the reply to an answer).
// A question heard but not answered stays open: reaching for the radio offers "Odpowiedz" again.
// Voice: if there is a recording public/assets/voice/<id>.mp3 (.m4a, .wav) it plays, and the line lasts as long as it does; otherwise crackle + a muffled bed.
// The list of recordings is made from the folder (vite.config.js).
export function createRadio({ audio, hud, flags, sceneOn = () => false, choiceOpen = () => false, handsFull = () => false, onReply = () => {}, beside = () => false, far = () => false }) {
  const base = import.meta.env?.BASE_URL ?? '/';
  let voices = new Map(), queue = [], current = null, last = null, later = [];
  let held = false, flowing = false, ask = null, open = [], signalT = 0, lowerT = 0, signals = 0, shown = null, look = '', near = false; // near = somebody beside you spoke last: nobody holds a walkie-talkie to their ear then
  const played = new Set();
  fetch(base + 'assets/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((files) => { voices = new Map(files.map((f) => [f.replace(/\.\w+$/, ''), base + 'assets/voice/' + f])); }).catch(() => {});
  const ready = (m) => { if (m && voices.has(m.id)) audio.loadVoice(voices.get(m.id)).catch(() => {}); };
  const spoken = new Set(); // every line said since the game was opened (tests)

  // A message → its lines; the answers hang on its last line
  const lines = (id, list, extra = {}) => list.map(([who, key]) => lineFor(flags(), who, PL.radio[id]?.[key], `${id}_${key}`)).filter(Boolean).map((l) => ({ ...l, radio: true, beat: id, ...extra }));
  function messages(id) {
    const m = RADIO[id], out = m ? lines(id, m.lines, { important: !!m.important }) : [];
    if (out.length && m.replies) out[out.length - 1].replies = m.replies.map((o) => ({ ...o, beat: id }));
    return out;
  }
  // the next line allowed to play: during a scene only the scene's own and what the player asked for
  const next = () => (sceneOn() ? queue.find((m) => m.scene || m.asked) : queue[0]) || null;
  const asking = () => ask === 'after' || ask === 'replies'; // the player is choosing: nobody talks over it
  const question = () => open[open.length - 1]; // the newest line still waiting for an answer
  const keep = (m) => { if (m?.replies) open = [...open.filter((q) => q.beat !== m.beat), m]; };
  const air = (m) => (m?.radio ? !!m.beat || !beside(m.who) : !!m && !m.voice && far(m.who)); // over the walkie-talkie? In a scene, whoever stands next to you simply says it; whoever you have walked away from calls after you
  const name = (m) => `${m.radio ? '📻 ' : ''}${PL.names[m.who] || m.who}`;

  function start(m) {
    queue.splice(queue.indexOf(m), 1);
    m = { ...m, radio: air(m) };
    current = { ...m, t: 0, length: T.radio.minLength + m.text.length * T.radio.perChar };
    hud.subtitle(m.text, current.length + 0.5, name(m));
    if (m.radio) { flowing = true; audio.radioCrackle(0.35); }
    const cur = current, voice = (cur.voice = m.radio ? 'walkie' : m.voice || (beside(m.who, true) ? 'hall' : 'face')), pitch = PEOPLE[m.who]?.pitch ?? (m.who === 'child' ? 330 : undefined); // where it comes from (audio.js); face to face without a recording: the subtitle only
    near = voice === 'hall' || (near && voice === 'face');
    spoken.add(m.id);
    if (voices.has(m.id)) { // a recording exists: decode it into Web Audio (works on iOS after the first tap, follows volume and pause)
      audio.playVoice(voices.get(m.id), voice, () => current === cur).then((len) => {
        if (current !== cur) return;
        if (len) { cur.t = 0; cur.length = len + T.radio.breath; hud.subtitle(m.text, cur.length + 0.5, name(m)); } else audio.radioVoice(cur.length - cur.t, voice, pitch); // the time counts from the moment it is heard
      });
      ready(next());
    }
    else audio.radioVoice(current.length, voice, pitch);
  }
  function stop() { audio.radioStop(); current = null; }
  function end() {
    const c = current;
    if (c.radio) audio.radioCrackle(0.2);
    stop();
    if (c.radio) last = c;
    keep(c);
    if (c.replies && held) ask = 'after';
    lowerT = c.replies ? T.radio.putAway : T.radio.lowerAfter;
    c.done?.();
  }
  function lower() { held = flowing = false; ask = null; }
  function pickUp() { held = true; near = false; flowing = false; lowerT = T.radio.putAway; }

  // the line of this message that wants an answer (if any is still to come)
  const answerable = (m) => m?.beat && queue.find((x) => x.beat === m.beat && x.replies);

  // the buttons the radio shows right now (null: none)
  function options() {
    if (!held) return null;
    if (ask === 'listen') return [PL.radio.listen, ...(answerable(next()) ? [PL.radio.answer] : [])];
    if (ask === 'after') return [PL.radio.listen, PL.radio.answer];
    if (ask === 'replay') return [PL.radio.listen];
    if (ask === 'replies') return question().replies.map((o) => PL.radio[o.beat]?.[o.text] ?? o.text);
    return null;
  }
  function render() {
    const o = choiceOpen() ? null : options(), key = o ? ask + o.join('|') : null;
    if (choiceOpen()) shown = null; // a scene's choice owns the buttons: leave them alone
    else if (key !== shown) { if (key || shown) hud.choices(o, ask === 'replies'); shown = key; }
    const calling = !held && air(next()), up = held && !near && !handsFull(), now = `${up}${calling}${!!current?.radio}`;
    if (now !== look) { look = now; hud.walkie(up, calling, !!current?.radio); }
  }

  const api = {
    get busy() { return !!current || queue.length > 0; },
    get talking() { return !!current; },
    // a talk that a new scene must not cut into: someone speaks, the player is answering, or more lines follow at once
    get engaged() { return !!current || (held && (asking() || (flowing && queue.length > 0))) || queue.some((m) => m.important && !m.scene); },
    get held() { return held; },
    get owns() { return !!shown; }, // the choice buttons belong to the radio
    get state() { return current ? 'talking' : held ? 'held' : air(next()) ? 'signal' : 'quiet'; },
    get ask() { return ask; },
    get signals() { return signals; },
    get current() { return current && { id: current.id, who: current.who, text: current.text, scene: !!current.scene, voice: current.voice }; },
    get queue() { return queue.map((m) => m.id); },
    played, spoken,
    // Play a message once (or again with force); now = straight on air, cutting off whatever plays
    say(id, force, now) {
      if (played.has(id) && !force) return false;
      const m = messages(id);
      if (!m.length) return false; // nobody here would say it
      played.add(id);
      if (now) { if (current && !current.scene) { keep(current); stop(); } m.forEach((x) => (x.important = true)); queue.unshift(...m); }
      else { // an important message does not wait behind ones nobody has picked up (but lets the talk going on finish)
        const i = m[0]?.important ? queue.findIndex((x) => !x.scene && !x.important && !x.asked && x.beat !== current?.beat) : -1;
        queue.splice(i < 0 ? queue.length : i, 0, ...m);
      }
      return true;
    },
    // a message after a delay in game time (pauses with the game, forgotten on rewind)
    sayLater(id, seconds) { if (!played.has(id)) later.push({ beat: id, t: seconds }); },
    // A scene line ({ who, text, radio, important, id }); done() when it has been said. Scene lines go before other messages.
    speak(m, done) {
      const i = queue.findIndex((x) => !x.scene);
      queue.splice(i < 0 ? queue.length : i, 0, { ...m, scene: true, done });
    },
    // 📻 / R: take the radio in hand, or put it back
    reach() {
      if (held) { lower(); render(); return true; }
      pickUp();
      ask = air(next()) ? 'listen' : question() ? 'after' : last ? 'replay' : null;
      if (flags().alone) { ask = null; audio.radioCrackle(T.radio.nobody); } // you may call: nobody is left to answer
      if (!ask) lowerT = T.radio.lowerAfter;
      render();
      return true;
    },
    choose(i) {
      const o = shown && options();
      if (!o || i >= o.length) return false;
      lowerT = T.radio.putAway;
      if (ask === 'replies') {
        const r = open.pop().replies[i];
        if (current?.beat === r.beat) current.replies = null; // answered while it was being repeated: do not ask again
        onReply(r.set || {});
        queue.unshift(...lines(r.beat, r.then || [], { asked: true, again: true }));
        ask = null;
        flowing = true;
        lowerT = T.radio.lowerAfter;
      } else if (i === 1) { // answer (before listening: the message is skipped)
        if (ask === 'listen') { const q = answerable(next()); keep(q); queue = queue.filter((m) => m.beat !== q.beat || m.scene); }
        ask = 'replies';
      } else { // listen (again)
        if (ask !== 'listen') queue.unshift({ ...(ask === 'after' ? question() : { ...last, replies: null }), scene: false, done: null, asked: true, again: true });
        ask = null;
        flowing = true;
      }
      render();
      return true;
    },
    // a line of a scene breaks off, and those that were to follow are not said
    cut() { queue = queue.filter((m) => !m.scene); if (current?.scene) { const over = current.radio; current.done = null; end(); if (over) audio.radioCrackle(0.5); } },
    // Saving: messages heard, the ones still waiting and the questions without an answer (a scene starts again
    // after loading, its lines with it). again = said before (a repeat or a reply): not a waiting message
    save() {
      const left = [current, ...queue].filter((m) => m && !m.scene), beats = (list) => [...new Set(list.map((m) => m.beat))];
      const waiting = beats(left.filter((m) => !m.again));
      return { played: [...played], waiting, open: beats([...open, ...left.filter((m) => m.again && m.replies)]).filter((b) => !waiting.includes(b)) };
    },
    load(d) {
      const o = Array.isArray(d) ? { played: d, waiting: [] } : d || {};
      played.clear(); (o.played || []).forEach((b) => played.add(b));
      queue = []; later = []; open = []; last = null; near = false; stop(); lower();
      (o.waiting || []).forEach((b) => queue.push(...messages(b)));
      // an open question signals again: only its last line, waiting on the belt
      (o.open || []).forEach((b) => queue.push(...messages(b).slice(-1).map((m) => ({ ...m, important: false, again: true }))));
      hud.subtitle('');
      render();
    },
    update(dt) {
      const f = flags(); // whoever has vanished: no message still waiting, no question, nothing to listen to again
      if (last && lost(f, last.who)) last = null;
      if (open.length) open = open.filter((m) => !lost(f, m.who));
      if (queue.length) queue = queue.filter((m) => m.scene || !lost(f, m.who));
      for (const l of later) if ((l.t -= dt) <= 0) api.say(l.beat);
      later = later.filter((l) => l.t > 0);
      if (current) { if ((current.t += dt) >= current.length) end(); }
      else {
        const m = next(), waitsForAnswer = asking();
        if (m && !air(m)) start(m); // face to face
        else if (m && m.important && !waitsForAnswer) { if (!held) pickUp(); ask = null; start(m); }
        else if (m && held && flowing && !waitsForAnswer) { ask = null; start(m); } // the talk goes on
        else if (m && held) { if (!waitsForAnswer) ask = 'listen'; }
        else if (m) { // a message waits on the belt
          if (m.scene && (m.waited = (m.waited || 0) + dt) > T.radio.patience) m.important = true;
          if ((signalT -= dt) <= 0) { signalT = T.radio.signalEvery; signals++; audio.radioCrackle(0.25); audio.beep(2, 1700); }
        }
        if (held && !current && !(sceneOn() && flowing && !asking()) && (lowerT -= dt) <= 0) lower(); // back on the belt (stays up through a scene's talk)
        if (!m) signalT = 0; // the next message signals at once
      }
      render();
    },
  };
  return api;
}
