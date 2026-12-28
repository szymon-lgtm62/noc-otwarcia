import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SCENES, SPOTS } from './content/scenes.js';
import { WALL_H } from './legend.js';
import { later } from './clock.js';
import { TEAM, team, cast, present, lineFor, named } from './cast.js';
import { logError } from './log.js';

// Scene engine (docs/ETAP-SCENY.md): runs the steps of one scene at a time on the game clock (stops in the pause).
// A scene asked for while another runs waits in a queue. Flags: one object, read and set by scenes (and by code).
// Triggers: zone (rooms from events.js), near a spot, flags, end of another scene, the ✋ button; delay = seconds
// after its flags are set, unseen = only while the player cannot see a spot (someone appears there).
// cut: ['flag', 'scene'] on a scene: as soon as the flag is set, whatever is being said breaks off and that scene goes on.
// Scenes start when no talk is going on (radio.engaged). Every line goes through the radio's queue (radio.speak), one at a time. Spots (SPOTS in content/scenes.js) are named points on the map.
// Sounds a scene can play ({ sound: 'creak' })
export const SOUNDS = {
  creak: (audio) => audio.radioCreak(), // a door, heard over the radio
};

// office, street = the prologue (office.js, street.js): while one of them is on, spots, stage and act are its own; in the office only scenes started by
// hand or by another scene run (✋ and "look" are its own too), on the street also those that wait for a place on the road (trigger.road). In the hotel stage and act belong to the entrance hall (hall.js).
export function createScenes({ hud, audio, radio, sees = () => false, desk = () => null, office, computer, checkpoint }) {
  let player, objectives, crew, hall, street, zoneOf; // the hotel: comes later (move()), the office does without
  const place = () => (office?.on ? office : street?.on ? street : null);
  const over = (s) => done.has(s.id) && !s.repeat; // repeat: true = may be started again and again
  const byId = Object.fromEntries(SCENES.map((s) => [s.id, s]));
  let current = null, steps = [], queue = [], choice = null, until = null, hand = null, offer = null, urge = null; // urge = [seconds, line, who] of an "until" step
  const done = new Set(), flags = {}, waited = {};
  const matches = (want) => Object.entries(want).every(([k, v]) => flags[k] === v);
  const spot = (at) => (place() && at !== 'player' ? place().spots[at] : at === 'player' ? { ...player.state, y: player.state.y + 1.2 } : SPOTS[at]);
  // metres to a spot; one on another floor (above or below you) is out of reach, however close on the map
  const dist = (at) => { const s = SPOTS[at], p = player.state; return Math.abs(s.y - 1.2 - p.y) < WALL_H / 2 ? Math.hypot(s.x - p.x, s.z - p.z) : Infinity; };
  const fires = (t) => {
    const p = player.state;
    return (!t.enter || zoneOf(p) === t.enter) && (!t.near || dist(t.near) < (t.distance ?? 5)) && (!t.flag || matches(t.flag)) && (!t.after || done.has(t.after)) && !(t.unseen && sees(SPOTS[t.unseen]));
  };
  // ✋ shows only close to its spot and when you face it (±45°)
  const reach = (h) => {
    const s = SPOTS[h.hand], p = player.state, dx = s.x - p.x, dz = s.z - p.z;
    return h.held || dist(h.hand) < (h.distance || T.scenes.handDistance) && (dist(h.hand) < 0.7 || Math.cos(Math.atan2(-dx, -dz) - p.yaw) > Math.SQRT1_2); // right under your feet: whichever way you face
  };

  const text = (key) => PL.scenes[current.id]?.[key] ?? key;

  // A line goes into the radio's queue (the one queue for everything said); the scene goes on when it has been said.
  // radio: true = over the walkie-talkie (signal, pick up, listen), important: true = it speaks by itself.
  // say: ['magda', 'tomek'] = the first of them who is here and has not just spoken in this scene; 'same' = whoever spoke last; again: true = also when they have just spoken;
  // along: true = only those who have come with you, not whoever sits at the monitors
  let last = null, before = null; // before = who had spoken last when this step began
  const here = (along) => present(flags).filter((p) => !along || p !== cast(flags).baza);
  function say(st, then) { // then: said while a step waits (urge)
    const sc = current, words = text(st.line), any = Array.isArray(st.say);
    const who = any ? st.say.find((p) => here(st.along).includes(p) && (st.again || p !== last) && (typeof words !== 'object' || words[p])) : st.say === 'same' ? last : PL.names[st.say] ? st.say : flags[st.say] || st.say; // …or whoever a flag names (first: { tester: … }); a person is never a flag (boss, tomek: answers in the office)
    const id = `${sc.id}_${st.line}${any || st.say === 'same' ? `_${who}` : ''}`, l = office?.on || who === 'nowak' ? { who, text: words, id } : who && lineFor(flags, who, words, id); // in the office nobody has a role yet
    if (!l) return then || run(); // nobody here would say it
    if (!then) last = l.who;
    radio.speak({ ...l, text: named(l.text, flags), voice: st.voice || (street?.on && l.who !== 'nowak' ? 'street' : undefined), radio: !!st.radio, important: !!st.important, belt: st.belt, quick: st.quick, pitch: st.whisper ? 0 : undefined }, (over) => { if (then) return; if (l.who !== 'nowak') aired = over; if (current === sc) run(); });
  }

  const pause = (seconds) => { const sc = current; later(seconds, () => current === sc && run()); }; // cut short meanwhile: nothing goes on
  // The answer you pick is said out loud first, and only then does anybody react to it: over the walkie-talkie if that is how you were asked, otherwise simply said.
  // silent (in the data: something you do, not words; here: you walked away from the question) = nothing is said.
  // picked = kept on the cassette: loaded in the middle of it, the scene starts again and the same answer gives itself
  let count = 0, picks = [], hurry = null; // how many steps of this scene have been taken, and which answers given; hurry = the same of a place saved while testing (tester.js): so far the scene runs without a word
  let picked = null, aired = false, telling = false; // telling = from the tap until the pause after it is over: nothing cuts this off
  function pick(o, silent) {
    picks.push([choice.indexOf(o), silent]);
    choice = null;
    hud.choices(null);
    if (!hurry) Object.assign(flags, o.set);
    picked = { scene: current.id, option: o.text || o.who, silent };
    const A = T.scenes.answer;
    telling = !silent && !o.silent;
    steps = [...(telling ? [{ wait: A.before }, { tell: o }, { wait: A.after }, { told: true }] : []), ...(o.next ? [{ goto: o.next }] : o.then || []), ...steps];
    if (!hurry) checkpoint();
    run();
  }
  function tell(o) {
    const sc = current, key = o.who ? `call_${o.who}` : o.text, words = text(key), [, role, either] = words.match(/\{(\w+)( [^}]*\|)?/) || [], who = cast(flags)[role] ?? flags[role]; // „po niego” or „po nią”, „Magda, …” or „Tomek, …”: a recording for each
    radio.speak({ who: 'nowak', text: named(words, flags), id: `${sc.id}_${key}${either ? (PL.crew[who].she ? '_she' : '') : who ? '_' + who : ''}`, radio: aired, important: aired, answer: true }, () => current === sc && run());
  }

  // A step that throws (a missing sound, spot or text) ends the scene instead of leaving it open forever
  // (an open scene holds back the radio, the scares and the ending)
  function run() {
    try { advance(); } catch (e) { logError('scene ' + current?.id, e); if (current) finish(null); }
  }
  function advance() { // do steps until one has to wait (a line, a pause, a choice)
    while (current) {
      const st = steps.shift();
      if (!st) return finish(current.next);
      if (++count >= hurry?.count) { last = hurry.last ?? null; aired = !!hurry.aired; hurry = null; } before = last; // this is the step that was going on: from here on as always
      if (hurry) {
        if (st.if && !matches(st.if)) continue;
        // the flags, the task, the crew and the tape are already as they were; only what has to be seen happens again
        if (st.stage) (place() || hall)?.stage(st.stage);
        if (st.act) (place() || hall)?.act(st.act);
        if (st.choose) { choice = st.choose.filter((o) => !o.who || here().includes(o.who)); const [i, silent] = hurry.picks[picks.length] || [0]; return pick(choice[i] || choice[0], silent); }
        if (st.gathered > 0 && !(street?.on ? street : hall).still) { count--; steps.unshift({ gathered: st.gathered - 0.2 }); return pause(0.2); }
        if (st.told) telling = false;
        if (st.wait && !st.walk) return pause(st.wait);
        continue;
      }
      if (st.if && !matches(st.if)) continue;
      if (st.set) Object.assign(flags, st.set);
      if (st.first) for (const k in st.first) flags[k] = st.first[k].find((p) => here(st.along).includes(p)) || null; // a flag = the first of these people who is here
      if (st.task) objectives.set(st.task, st.at);
      if (st.done) objectives.done(st.done, st.quiet);
      if (st.follow) crew.follow(st.follow);
      if (st.stay) crew.stay(st.stay);
      if (st.walk) { // wait: true = the scene goes on when they arrive
        const sc = current;
        crew.walk(st.walk, st.to, st.from, st.wait ? () => current === sc && run() : null, st.pace);
        if (st.wait) return;
      }
      if (st.wave) crew.wave(st.wave, st.at, st.seconds, st.both);
      if (st.clip) desk()?.record(st.clip, desk().now - (st.ago || 0));
      if (st.cams) desk()?.show(st.cams === 'all' ? -1 : +st.cams[1] - 1);
      if (st.lens) desk()?.lens(st.lens);
      if (st.sound) SOUNDS[st.sound](audio);
      if (st.stage) (place() || hall)?.stage(st.stage);
      if (st.act) (place() || hall)?.act(st.act);
      if (st.look) (office?.on ? office : player).lookAt(spot(st.look), st.seconds || T.scenes.lookMax);
      if (st.lower) radio.lower();
      if (st.answer) { hand = { ...st, held: true }; return; } // waits for 📻 (radio.js: called)
      if (st.hand) {
        hand = { ...st };
        const mine = hand;
        if (st.within) later(st.within, () => { if (hand === mine) finish(st.late); }); // not taken in time: another scene goes on
        return;
      }
      if (st.computer) { // the list of the staff: a call is the next scene; got up from it: ✋ brings it back; three people: the scene goes on
        const sc = current;
        computer.open((id) => {
          if (current !== sc) return;
          if (id) return finish(`office_call_${id}`);
          if (team(flags).length < TEAM) count -= 2, steps.unshift({ hand: 'monitor', label: PL.office.touch.screen }, st);
          run();
        });
        return;
      }
      if (st.until && !matches(st.until)) { until = st.until; urge = st.urge ? [...st.urge] : null; return; }
      if (st.gathered > 0 && !(street?.on ? street : hall).still) { count--; steps.unshift({ gathered: st.gathered - 0.2 }); return pause(0.2); } // until the crew stands where it should, at most so many seconds
      if (st.goto) return finish(st.goto);
      if (st.tell) return tell(st.tell);
      if (st.told) telling = false;
      if (st.say && st.go) { say(st, true); continue; } // go: true = the scene does not wait until it is said
      if (st.say) return say(st);
      if (st.wait && !st.walk) return pause(st.wait);
      if (st.choose) {
        choice = st.choose.filter((o) => !o.who || here().includes(o.who));
        choice.drop = st.drop; choice.unsaid = st.unsaid && [...st.unsaid]; choice.call = st.call && { t: 0, line: st.call };
        const again = picked?.scene === current.id && choice.find((o) => (o.text || o.who) === picked.option); // a cassette from after the answer
        if (again) return pick(again, picked.silent);
        hud.choices(api.choice, st.radio, choice.map((o) => !!o.silent));
        return;
      }
    }
  }
  function finish(next) {
    Object.assign(flags, current.sets);
    done.add(current.id);
    current = choice = hand = until = picked = hurry = null; telling = false;
    if (!radio.owns) hud.choices(null); // the radio may be showing its own buttons
    if (next) start(next); else checkpoint(); // …and at the end of the last one of a row
  }
  function start(id) {
    if (current) { if (!queue.includes(id)) queue.push(id); return; }
    current = byId[id] || null; last = null; aired = false; count = 0; picks = [];
    if (!current) return logError('scene', new Error('unknown: ' + id)); // from a cassette of another version
    checkpoint(); // autosave at the start of every scene: a loaded cassette replays the scene from here
    const asked = picked?.scene === id && current.cut && flags[current.cut[0]] ? current.steps.findIndex((s) => s.choose) : 0; // saved on the run while you were answering: only the answer is still to be said
    aired = asked > 0;
    steps = current.steps.slice(asked);
    run();
  }

  const api = {
    move(there) { ({ player, objectives, crew, hall, street, zoneOf } = there); },
    get busy() { return !!current || queue.length > 0; },
    get current() { return current?.id || null; },
    get waitsFor() { return until; }, // flags an "until" step waits for
    get offer() { return offer?.label ?? null; }, // what ✋ would do
    get choice() { return choice && choice.map((o) => o.who ? PL.crew[o.who].kto : named(PL.scenes[current.id]?.[o.text], flags) ?? o.text); },
    get calling() { return !!hand?.answer; },
    answer() { if (!hand?.answer) return; flags[hand.answer] = true; hand = null; run(); },
    get hurrying() { return !!hurry; },
    done,
    flags,
    start,
    choose(i, silent = false) { // pick option i of the open choice (UI, keys or debug)
      const o = choice?.[i];
      if (o) pick(o, silent);
      return !!o;
    },
    // Saving: flags, finished scenes and the scene in progress (it starts again from its beginning after loading)
    save: () => ({ flags: { ...flags }, done: [...done], current: current?.id || queue[0] || null, picked }),
    get mark() { return current ? { count, picks: [...picks], last: before, aired } : null; }, // …for the tester: at this very step (load it as d.mark)
    load(d) {
      for (const k in flags) delete flags[k];
      Object.assign(flags, d.flags);
      for (const k in waited) delete waited[k];
      done.clear();
      d.done.forEach((id) => done.add(id));
      current = choice = hand = until = offer = null;
      computer?.shut();
      hud.choices(null);
      steps = [];
      picked = d.picked?.scene === d.current ? d.picked : null; telling = false; hurry = d.mark && byId[d.current] ? d.mark : null;
      queue = byId[d.current] ? [d.current] : [];
    },
    // the ✋ button (or E): goes on with a waiting "hand" step, or starts a scene that waits for it
    useHand() { const o = offer; offer = null; o?.go(); return !!o; },
    update(dt = 0) {
      if (!place()) for (const s of SCENES) if (s.trigger?.delay && !done.has(s.id) && matches(s.trigger.flag || {})) waited[s.id] = (waited[s.id] || 0) + dt;
      if (until && matches(until)) { until = null; run(); }
      else if (until && urge && !radio.engaged && (urge[0] -= dt) <= 0) { const [, line, who] = urge; urge = null; say({ say: who, line, radio: true, important: true }, true); }
      if (choice?.drop && flags[choice.drop[0]]) api.choose(choice.drop[1], true); // walked away from the question: that was the answer, without a word
      if (choice?.unsaid && (choice.unsaid[0] -= dt) <= 0) { steps = [...choice.unsaid[1], ...steps]; choice = null; hud.choices(null); run(); } // no answer is an answer too
      if (choice?.call && street?.on && (choice.call.t -= dt) <= 0 && street.strayed && !radio.engaged) { choice.call.t = 9; say({ say: here(), again: true, line: choice.call.line }, true); } // too far away to choose: somebody calls after you
      if (current?.cut && !telling && flags[current.cut[0]]) { const next = current.cut[1]; radio.cut(); finish(next); }
      if (!current && !radio.engaged) { // a message waiting on the belt does not hold scenes back
        if (!queue.length && street?.on) { const s = SCENES.find((s) => s.trigger?.road !== undefined && !done.has(s.id) && street.ready(s.trigger.road, s.trigger.until)); if (s) queue.push(s.id); } // in the order of the list: one after another, however fast you run
        if (!queue.length && !place()) { const s = SCENES.find((s) => s.trigger && !s.trigger.hand && s.trigger.road === undefined && !over(s) && (waited[s.id] || 0) >= (s.trigger.delay || 0) && fires(s.trigger)); if (s) queue.push(s.id); }
        if (queue.length) start(queue.shift());
      }
      if (office?.on) {
        if (hand && !hand.within && (hand.waited = office.facing(hand.hand) ? 0 : (hand.waited || 0) + dt) > T.office.remind) { hand.waited = 0; office.lookAt(spot(hand.hand), 1.5); } // looked away for long: the view goes back to what waits
        offer = choice ? null : hand && office.facing(hand.hand) ? { label: text(hand.label), go: () => { hand = null; run(); } } : office.offer();
        if (!choice) hud.hand(offer?.label || null);
        return;
      }
      if (street?.on) { offer = null; if (!choice) hud.hand(null); return; } // nothing to take in the hand there
      if (radio.owns) { offer = null; return; } // the radio's buttons are up: ✋ comes back after
      if (hand && !radio.talking) { // waiting: urge = [seconds, line, who] somebody says something; auto = after so many it goes on by itself
        const w = hand; if (!w.auto || w.held || dist(w.hand) < (w.distance || 9)) w.t = (w.t || 0) + dt; // auto: only while you are there
        if (w.urge && w.t > w.urge[0]) { const [, line, who] = w.urge; w.urge = null; say({ say: who || 'same', line, again: !who, important: true, belt: true }, true); } // from far away: over the radio, at once
        else if (w.t > w.auto || flags[w.unless]) { hand = null; run(); }
      }
      if (current) offer = hand?.hand && reach(hand) ? { label: text(hand.label), go: () => { if (hand.took) flags[hand.took] = true; hand = null; run(); } } : null; // took: a flag that says so (auto: it can also go on without you)
      else {
        // two things side by side (the telephone and the guest book): the one you are looking at
        const off = (s) => { const q = SPOTS[s.trigger.hand], p = player.state; return Math.cos(Math.atan2(p.x - q.x, p.z - q.z) - p.yaw); };
        const s = !radio.engaged && SCENES.filter((s) => s.trigger?.hand && !over(s) && fires(s.trigger) && reach(s.trigger)).sort((a, b) => off(b) - off(a))[0];
        offer = s ? { label: PL.scenes[s.id]?.[s.trigger.label] ?? s.trigger.label, go: () => start(s.id) } : null;
      }
      const d = desk(); // the monitor: sit down in front of it when nothing else is at hand
      if (d?.sitting) offer = null;
      else if (!offer && d && flags.monitor_on && !flags.alone && reach({ hand: 'monitor' })) offer = { label: PL.monitor.sit, go: d.sit };
      if (!choice) hud.hand(offer?.label || null);
    },
  };
  return api;
}
