import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { RADIO } from './content/scenes.js';

// Walkie-talkie on the belt (GDD 6.3) and the ONE queue for every spoken line: radio messages and scene lines
// (also face-to-face ones), so only one person ever talks at a time.
//   quiet → signal: a message waits; crackle + beep every T.radio.signalEvery s, the 📻 button blinks, no subtitle
//         → in hand (📻 / R): drawing at the bottom, "▶ Posłuchaj" and, if it wants an answer, "🎙 Odpowiedz"
//         → talking (subtitle "📻 Name: text") → answers → back on the belt after T.radio.lowerAfter s
//   important messages pick the radio up by themselves. While it is in hand, the next lines of the talk follow at once.
// During a scene its own lines go first; other messages wait (without a signal) until it ends.
// Voice: if public/assets/voice/<id>.mp3 is listed in index.json it plays; otherwise crackle + a muffled bed.
export function createRadio({ audio, hud, sceneOn = () => false, choiceOpen = () => false, onReply = () => {} }) {
  const base = import.meta.env?.BASE_URL ?? '/';
  let voices = new Set(), queue = [], current = null, last = null, mutedFor = 0, later = [];
  let held = false, flowing = false, ask = null, replies = null, signalT = 0, lowerT = 0, signals = 0, shown = null, look = '';
  const played = new Set();
  fetch(base + 'assets/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((ids) => { voices = new Set(ids); }).catch(() => {});

  // A message → its lines; the answers hang on its last line
  const lines = (id, list, extra = {}) => list.map(([who, key]) => ({ id: `${id}_${key}`, who, text: PL.radio[id]?.[key], radio: true, beat: id, ...extra })).filter((m) => m.text);
  function messages(id) {
    const m = RADIO[id], out = m ? lines(id, m.lines, { important: !!m.important }) : [];
    if (out.length && m.replies) out[out.length - 1].replies = m.replies.map((o) => ({ ...o, beat: id }));
    return out;
  }
  // the next line allowed to play: during a scene only the scene's own
  const next = () => (queue[0] && (!sceneOn() || queue[0].scene) ? queue[0] : null);
  const name = (m) => `${m.radio ? '📻 ' : ''}${PL.names[m.who] || m.who}`;

  function start(m) {
    queue.splice(queue.indexOf(m), 1);
    current = { ...m, t: 0, length: T.radio.minLength + m.text.length * T.radio.perChar };
    hud.subtitle(m.text, current.length + 0.5, name(m));
    if (!m.radio) return; // face to face: subtitle only (no recordings yet)
    flowing = true;
    audio.radioCrackle(0.35);
    const cur = current;
    if (voices.has(m.id)) // a recording exists: decode it into Web Audio (works on iOS after the first tap, follows volume and pause)
      audio.playVoice(base + 'assets/voice/' + m.id + '.mp3').then((len) => {
        if (current !== cur) return;
        if (len) { cur.length = len + 0.4; hud.subtitle(m.text, cur.length + 0.5, name(m)); } else audio.radioVoice(cur.length);
      });
    else audio.radioVoice(current.length);
  }
  function stop() { audio.radioStop(); current = null; }
  function end() {
    const c = current;
    if (c.radio) audio.radioCrackle(0.2);
    stop();
    if (c.radio) last = c;
    if (c.replies) { replies = c.replies; ask = 'after'; }
    lowerT = c.replies ? T.radio.putAway : T.radio.lowerAfter;
    c.done?.();
  }
  function lower() { held = flowing = false; ask = replies = null; }
  function pickUp() { held = true; flowing = false; lowerT = T.radio.putAway; }

  // the buttons the radio shows right now (null: none)
  function options() {
    if (!held) return null;
    if (ask === 'listen') return [PL.radio.listen, ...(RADIO[next()?.beat]?.replies ? [PL.radio.answer] : [])];
    if (ask === 'after') return [PL.radio.listen, PL.radio.answer];
    if (ask === 'replay') return [PL.radio.listen];
    if (ask === 'replies') return replies.map((o) => PL.radio[o.beat]?.[o.text] ?? o.text);
    return null;
  }
  function render() {
    const o = choiceOpen() ? null : options(), key = o ? ask + o.join('|') : null;
    if (choiceOpen()) shown = null; // a scene's choice owns the buttons: leave them alone
    else if (key !== shown) { if (key || shown) hud.choices(o, ask === 'replies'); shown = key; }
    const calling = !held && !!next()?.radio && mutedFor <= 0, now = `${held}${calling}${!!current?.radio}`;
    if (now !== look) { look = now; hud.walkie(held, calling, !!current?.radio); }
  }

  const api = {
    get busy() { return !!current || queue.length > 0; },
    get talking() { return !!current; },
    get held() { return held; },
    get owns() { return !!shown; }, // the choice buttons belong to the radio
    get state() { return current ? 'talking' : held ? 'held' : next()?.radio ? 'signal' : 'quiet'; },
    get ask() { return ask; },
    get signals() { return signals; },
    get current() { return current && { id: current.id, who: current.who, text: current.text, scene: !!current.scene }; },
    get queue() { return queue.map((m) => m.id); },
    get silent() { return mutedFor > 0; },
    played,
    // Play a message once (or again with force); now = straight on air, cutting off whatever plays
    say(id, force, now) {
      if (played.has(id) && !force) return false;
      played.add(id);
      const m = messages(id);
      if (now) { if (current && !current.scene) stop(); m.forEach((x) => (x.important = true)); queue.unshift(...m); }
      else queue.push(...m);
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
      ask = next()?.radio ? 'listen' : last ? 'replay' : null;
      if (!ask) lowerT = T.radio.lowerAfter;
      render();
      return true;
    },
    choose(i) {
      const o = shown && options();
      if (!o || i >= o.length) return false;
      lowerT = T.radio.putAway;
      if (ask === 'replies') {
        const r = replies[i];
        onReply(r.set || {});
        queue.unshift(...lines(r.beat, r.then || []));
        ask = replies = null;
        flowing = true;
        lowerT = T.radio.lowerAfter;
      } else if (i === 1) { // answer (before listening: the message is skipped)
        if (ask === 'listen') { const b = next().beat; const ms = messages(b); replies = ms[ms.length - 1].replies; queue = queue.filter((m) => m.beat !== b || m.scene); }
        ask = 'replies';
      } else { // listen (again)
        if (ask !== 'listen') queue.unshift({ ...last, scene: false, done: null, replies: ask === 'after' ? replies : null });
        ask = replies = null;
        flowing = true;
      }
      render();
      return true;
    },
    // The radio goes dead (cuts the current message, nothing for `seconds`); a cut scene line is said again afterwards
    silence(seconds) {
      if (current) { if (current.scene) queue.unshift({ ...current }); stop(); hud.subtitle('', 0); }
      mutedFor = seconds;
    },
    // Saving: messages heard, and the ones still waiting (a scene starts again after loading, its lines with it)
    save() {
      const waiting = [...new Set([current, ...queue].filter((m) => m && !m.scene).map((m) => m.beat))];
      return { played: [...played], waiting };
    },
    load(d) {
      const o = Array.isArray(d) ? { played: d, waiting: [] } : d || {};
      played.clear(); (o.played || []).forEach((b) => played.add(b));
      queue = []; later = []; last = null; mutedFor = 0; stop(); lower();
      (o.waiting || []).forEach((b) => queue.push(...messages(b)));
      hud.subtitle('');
      render();
    },
    update(dt) {
      for (const l of later) if ((l.t -= dt) <= 0) api.say(l.beat);
      later = later.filter((l) => l.t > 0);
      if (mutedFor > 0) mutedFor -= dt;
      else if (current) { if ((current.t += dt) >= current.length) end(); }
      else {
        const m = next(), waitsForAnswer = ask === 'after' || ask === 'replies';
        if (m && !m.radio) start(m); // face to face
        else if (m && m.important && !waitsForAnswer) { if (!held) pickUp(); ask = null; start(m); }
        else if (m && held && flowing && !waitsForAnswer) { ask = null; start(m); } // the talk goes on
        else if (m && held) { if (!waitsForAnswer) ask = 'listen'; }
        else if (m) { // a message waits on the belt
          if ((signalT -= dt) <= 0) { signalT = T.radio.signalEvery; signals++; audio.radioCrackle(0.25); audio.beep(2, 1700); }
        }
        if (held && !current && !(sceneOn() && flowing) && (lowerT -= dt) <= 0) lower(); // back on the belt (stays up through a scene's talk)
        if (!m) signalT = 0; // the next message signals at once
      }
      render();
    },
  };
  return api;
}
