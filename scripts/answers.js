// Every answer the player can give, in every scene and over the radio, with the real scene engine, radio queue and texts but no browser:
//   pick → (0.3 s) Nowak says it → (0.5 s) somebody reacts;   something you do, not words: no line;   saved in the middle: said once after loading.
// everyAnswer() → { bad, count, silent, talks, spoken: id → text } (check.js); node scripts/answers.js prints the talks, to be read aloud
import { pathToFileURL } from 'node:url';
import { createScenes } from '../src/scenes.js';
import { createRadio } from '../src/radio.js';
import { SCENES, RADIO } from '../src/content/scenes.js';
import { PL } from '../src/content/pl.js';
import { T } from '../src/tuning.js';
import { clear, tick } from '../src/clock.js';
import { named } from '../src/cast.js';

const DT = 0.05, nothing = new Proxy(() => 0, { get: () => () => 0 });
const CREW = [['ewa', 'magda', 'tomek'], ['magda', 'tomek', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['ewa', 'magda', 'zbyszek']];

// A game of scenes and talk only. near = everybody stands next to you (nothing goes over the radio)
function game(place, near) {
  clear();
  const g = { t: 0, said: [], tape: null, buttons: null }, on = (k) => (place === k ? { on: true, spots: {}, stage() {}, act() {}, lookAt() {}, facing: () => true, offer: () => null, ready: () => false } : null);
  const hud = { choices: (o) => { g.buttons = o; }, hand() {}, walkie() {}, subtitle() {} }, office = on('office');
  g.radio = createRadio({ audio: nothing, hud, flags: () => g.scenes.flags, sceneOn: () => !!g.scenes.current, choiceOpen: () => !!g.scenes.choice, beside: (id) => near && id !== 'nowak', far: () => false, onReply: (set) => Object.assign(g.scenes.flags, set) });
  g.scenes = createScenes({ hud, audio: nothing, radio: g.radio, office, computer: { shut() {}, open() {} }, checkpoint: () => { g.tape = JSON.parse(JSON.stringify(g.scenes.save())); } });
  g.scenes.move({ player: { state: { x: -99, y: 0, z: -99, yaw: 0 }, lookAt() {} }, objectives: nothing, crew: { ...nothing, walk: (a, b, c, done) => done?.(), follow() {}, stay() {}, wave() {} }, hall: { still: true, stage() {}, act() {} }, street: on('street'), zoneOf: () => '' });
  let line = null;
  g.step = () => {
    g.t += DT; tick(DT); g.scenes.update(DT); g.radio.update(DT);
    const c = g.radio.current;
    if (c && c.id !== line?.id) g.said.push(line = { ...c, from: g.t, scene: g.scenes.current });
    if (line && !c) { line.to = g.t; line = null; } else if (line && c.id !== line.id) line = null;
    const w = g.scenes.waitsFor; if (w) Object.assign(g.scenes.flags, w); if (g.scenes.current === 'hall_song') g.scenes.flags.song_cut = true; /* nobody tries the gates: the tune goes away */ // what the player or the crew would do meanwhile
  };
  g.till = (ok, s = 90) => { for (const end = g.t + s; g.t < end;) { if (ok()) return true; g.step(); } return ok(); };
  return g;
}
const of = (s) => (s.id.startsWith('office_') ? 'office' : /^(street|fence)_/.test(s.id) ? 'street' : 'hotel');
const same = (l, id) => !!l && (l.id === id || (l.who === 'nowak' && l.id.startsWith(id + '_'))); // „po niego”, „po nią”; „Magda, …”, „Tomek, …”
const write = (l) => `${l.voice === 'walkie' ? '📻 ' : ''}${PL.names[l.who] || l.who}: ${l.text}`;

export function everyAnswer() {
  const bad = [], talks = [], spoken = new Map(), A = T.scenes.answer; let count = 0, silent = 0;
  for (const sc of SCENES) for (const st of sc.steps.filter((x) => x.choose)) for (const o of st.choose) for (const team of CREW) for (const near of of(sc) === 'hotel' ? [true, false] : [true]) {
    if (o.who && !team.includes(o.who)) continue;
    const name = `${sc.id}.${o.text || o.who}`, id = `${sc.id}_${o.who ? 'call_' + o.who : o.text}`, wrong = (m) => bad.push(`${name} (${team.join('+')}${near ? '' : ', far'}): ${m}`);
    const flags = Object.fromEntries(team.map((p) => ['with_' + p, true])), begin = (d) => { const g = game(of(sc), near); g.scenes.load(d); g.radio.load({}); return g; };
    const reaction = (o.then || []).find((x) => x.say && !x.if), kept = (tape) => Object.entries(o.set || {}).every(([k, v]) => tape.flags[k] === v) && (o.next && o.silent || tape.picked?.option === (o.text || o.who));
    const check = (g, t0, from) => { // from = how many lines had been said when you picked it
      if (!g.scenes.done.has(sc.id)) wrong(`the scene never ends (${g.said.at(-1)?.id})`);
      if (reaction && !g.said[from + (o.silent ? 0 : 1)]?.id.startsWith(`${sc.id}_${reaction.line}`)) wrong(`nobody reacts: ${g.said[from + (o.silent ? 0 : 1)]?.id}`);
      const more = g.said.slice(from), me = more.filter((l) => same(l, id)), next = more[1];
      if (o.silent) { if (me.length) wrong('something you do is said out loud'); return; }
      if (me.length !== 1 || more[0] !== me[0]) return wrong(`Nowak says it ${me.length} times, first comes ${more[0]?.id}`);
      spoken.set(me[0].id, me[0].text);
      if (me[0].who !== 'nowak' || !me[0].text || /[{}]|undefined/.test(me[0].text)) wrong(`said by ${me[0].who}: ${me[0].text}`);
      if (me[0].to - me[0].from > T.radio.minLength + me[0].text.length * T.radio.perChar - 1) wrong(`lasts ${(me[0].to - me[0].from).toFixed(1)} s`);
      if (Math.abs(me[0].from - t0 - A.before) > 0.21) wrong(`after ${(me[0].from - t0).toFixed(2)} s`);
      if (next && next.from - me[0].to < 0.4) wrong(`${next.id} ${(next.from - me[0].to).toFixed(2)} s after it`);
      const asked = g.said.slice(0, from).filter((l) => l.who !== 'nowak').at(-1); // the way you were asked is the way you answer
      if ((me[0].voice === 'walkie') !== (asked?.voice === 'walkie')) wrong(`heard over ${me[0].voice}, the question over ${asked?.voice}`);
    };
    const g = begin({ flags, done: [], current: sc.id });
    if (!g.till(() => g.scenes.choice)) { wrong(`the question never comes (${g.scenes.current}, ${g.said.at(-1)?.id})`); continue; }
    g.till(() => !g.radio.busy, 5);
    const i = st.choose.filter((x) => !x.who || team.includes(x.who)).indexOf(o), t0 = g.t, from = g.said.length; g.tape = null;
    if (!g.scenes.choose(i) || g.scenes.choose(i) || g.buttons || g.scenes.choice) wrong('a second tap, or the buttons stay');
    if (!g.tape || !kept(g.tape)) wrong('what you chose is not on the cassette at once');
    count++; if (o.silent) silent++;
    g.till(() => g.scenes.done.has(sc.id) && (!g.scenes.current || g.said.length > from + 3) && g.t > t0 + 3, 60);
    check(g, t0, from);
    if (near && team === CREW.find((c) => !o.who || c.includes(o.who))) talks.push(`[${name}]\n${g.said.slice(Math.max(0, from - 2), from).map(write).join('\n')}\n   > ${o.silent ? '(robi to, bez słów)' : 'wybór'}: ${o.who ? PL.crew[o.who].kto : named(PL.scenes[sc.id][o.text], g.scenes.flags)}\n${g.said.slice(from, from + 4).map(write).join('\n')}`);
    // the page is closed at once, while Nowak speaks, and in the pause after it; and opened again
    if (o.next && o.silent) continue; // the next scene has begun
    for (const s of o.silent ? [0] : [0, A.before + 0.4, (g.said[from].to - t0) + A.after / 2]) {
      const h = begin({ flags, done: [], current: sc.id });
      h.till(() => h.scenes.choice); h.till(() => !h.radio.busy, 5); h.scenes.choose(i); h.till(() => false, s);
      const tape = JSON.parse(JSON.stringify(h.scenes.save())); if (!kept(tape)) wrong(`not on the cassette after ${s} s`);
      const k = begin(tape); let asked = false;
      k.till(() => { asked ||= !!k.scenes.choice; return k.scenes.done.has(sc.id); }, 90);
      if (asked || !k.scenes.done.has(sc.id)) wrong('after loading it asks again or never ends');
      const again = k.said.filter((l) => same(l, id)); if (again.length !== (o.silent ? 0 : 1)) wrong(`after loading said ${again.length} times`);
      if (reaction && !k.said[k.said.indexOf(again[0]) + 1]?.id.startsWith(`${sc.id}_${reaction.line}`) && !o.silent) wrong('after loading nobody reacts');
    }
  }
  { // on the stairs before you have finished: first the answer to its end, then the next scene
    const g = game('hotel', false), sc = SCENES.find((s) => s.cut && s.steps.some((x) => x.choose)); g.scenes.load({ flags: {}, done: [], current: sc.id }); g.till(() => g.scenes.choice);
    g.scenes.choose(0); g.till(() => g.radio.current, 2); g.scenes.flags[sc.cut[0]] = true; const tape = JSON.parse(JSON.stringify(g.scenes.save())); g.till(() => g.radio.current?.scene && g.scenes.current === sc.cut[1], 10);
    const me = g.said.find((l) => same(l, `${sc.id}_go`)); if (!me || me.to - me.from < T.scenes.answer.least + 0.5 || g.said.at(-1).from - me.to < 0.4) bad.push(`${sc.id}: the answer is cut off on the stairs`);
    const k = game('hotel', false); k.scenes.load(tape); k.till(() => k.said.length > 1, 20); if (!same(k.said[0], `${sc.id}_go`) || k.said[0].voice !== 'walkie' || !k.said[1].id.startsWith(sc.cut[1])) bad.push(`${sc.id}: loaded on the stairs: ${k.said.map((l) => l.id)}`);
  }
  // you walked away: that was the answer, and nobody says anything
  for (const sc of SCENES) for (const st of sc.steps.filter((x) => x.drop)) {
    const g = game('hotel', false); g.scenes.load({ flags: {}, done: [], current: sc.id }); g.till(() => g.scenes.choice);
    const from = g.said.length, texts = st.choose.map((o) => `${sc.id}_${o.text}`);
    g.scenes.flags[st.drop[0]] = true; g.till(() => false, 6);
    if (Object.entries(st.choose[st.drop[1]].set).some(([k, v]) => g.scenes.flags[k] !== v)) bad.push(`${sc.id}: walked away, and that is not the answer`);
    if (g.scenes.choice || g.said.slice(from).some((l) => texts.includes(l.id))) bad.push(`${sc.id}: walked away, and still an answer`);
  }
  // questions over the radio outside the scenes; m = where the cassette is saved: not at all, while you answer, while they react
  for (const [beat, r] of Object.entries(RADIO)) for (const o of r.replies || []) for (const m of [0, 1, 2]) {
    let g = game('hotel', false); const i = r.replies.indexOf(o), ids = [`${beat}_${o.text}`, ...o.then.map(([, k]) => `${beat}_${k}`)], name = `${beat}.${o.text}`;
    g.radio.say(beat); g.till(() => g.radio.state === 'signal'); g.radio.reach(); g.step(); g.radio.choose(0); g.till(() => g.radio.ask === 'after', 20); g.radio.choose(1); g.step();
    const t0 = g.t, from = g.said.length; if (!g.radio.choose(i)) { bad.push(`${name}: no answer to give`); continue; }
    count++;
    let said = [];
    if (m) { g.till(() => g.radio.current?.id === ids[m - 1], 20); const d = JSON.parse(JSON.stringify(g.radio.save())); said = g.said.slice(from, -1); g = game('hotel', false); g.scenes.load({ flags: {}, done: [] }); g.radio.load(d); }
    g.till(() => false, 25);
    const heard = [...said, ...g.said.slice(m ? 0 : from)];
    if (heard.map((l) => l.id).join() !== ids.join()) bad.push(`${name}, saved ${m}: ${heard.map((l) => l.id)}`);
    if (!m) { spoken.set(heard[0].id, heard[0].text); if (heard[0].who !== 'nowak' || heard[0].voice !== 'walkie' || Math.abs(heard[0].from - t0 - A.before) > 0.21 || heard[1].from - heard[0].to < 0.4) bad.push(`${name}: when or how`); talks.push(`[krótkofalówka ${name}]\n${g.said.map(write).join('\n')}`); }
  }
  return { bad, count, silent, talks, spoken };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const r = everyAnswer(); console.log(r.talks.join('\n\n')); console.log(`\n${r.count} answers, ${r.silent} without words, ${r.bad.length} problems\n${r.bad.slice(0, 40).join('\n')}`); }
