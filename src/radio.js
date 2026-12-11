import { T } from './tuning.js';
import { PL } from './content/pl.js';

// Walkie-talkie: a queue of crew messages with crackle and subtitles.
// Every line has an id "<character>_<line>" (e.g. c1_stuck). If public/assets/voice/<id>.mp3 exists AND
// its id is listed in public/assets/voice/index.json, the recording plays; otherwise crackle + subtitles.
export function createRadio({ audio, hud, settings }) {
  const R = PL.radio, base = import.meta.env?.BASE_URL ?? '/';
  let voices = new Set(), queue = [], current = null, last = null, mutedFor = 0, later = [];
  const played = new Set();
  fetch(base + 'assets/voice/index.json').then((r) => (r.ok ? r.json() : [])).then((ids) => { voices = new Set(ids); }).catch(() => {});

  // Turn a beat into messages for the current squad
  const messages = (beat) => (R.beats[beat] || []).map(([slot, key]) => {
    const who = R.squad[slot], text = R.lines[key]?.[who];
    return text && { id: `${who}_${key}`, who, role: R.crew[who], text };
  }).filter(Boolean);

  function start(m) {
    current = { ...m, t: 0, length: T.radio.minLength + m.text.length * T.radio.perChar };
    audio.radioCrackle(0.35);
    hud.subtitle(`${m.role}: ${m.text}`, current.length + 0.5);
    const cur = current;
    if (voices.has(m.id)) // a recording exists: decode it into Web Audio (works on iOS after the first tap, follows volume and pause)
      audio.playVoice(base + 'assets/voice/' + m.id + '.mp3').then((len) => {
        if (current !== cur) return;
        if (len) { cur.length = len + 0.4; hud.subtitle(`${m.role}: ${m.text}`, cur.length + 0.5); } else audio.radioVoice(cur.length);
      });
    else audio.radioVoice(current.length); // no recording yet: a muffled, crackly "voice" bed
  }
  function stop() {
    audio.radioStop();
    current = null;
  }

  const api = {
    get busy() { return !!current || queue.length > 0; },
    get current() { return current && { id: current.id, role: current.role, text: current.text }; },
    get queue() { return queue.map((m) => m.id); },
    get silent() { return mutedFor > 0; },
    played,
    // Play a story beat once (or again with force)
    say(beat, force, now) {
      if (played.has(beat) && !force) return false;
      played.add(beat);
      if (now) { if (current) stop(); queue.unshift(...messages(beat)); } // interrupts whatever is on air
      else queue.push(...messages(beat));
      return true;
    },
    // say a beat after a delay in game time (pauses with the game, forgotten on rewind)
    sayLater(beat, seconds) { if (!played.has(beat)) later.push({ beat, t: seconds }); },
    replay() { if (last && !current && queue[0]?.id !== last.id) queue.unshift(last); },
    // The radio goes dead (cuts the current message, nothing for `seconds`)
    silence(seconds) {
      if (current) { stop(); hud.subtitle('', 0); }
      mutedFor = seconds;
    },
    save: () => [...played],
    load(list) { played.clear(); list.forEach((b) => played.add(b)); queue = []; later = []; last = null; mutedFor = 0; stop(); hud.subtitle(''); },
    update(dt) {
      for (const l of later) if ((l.t -= dt) <= 0) api.say(l.beat);
      later = later.filter((l) => l.t > 0);
      if (mutedFor > 0) { mutedFor -= dt; return; }
      if (current) {
        current.t += dt;
        if (current.t >= current.length) { audio.radioCrackle(0.2); last = { ...current, el: null }; stop(); }
        return;
      }
      if (queue.length) start(queue.shift());
    },
  };
  return api;
}
