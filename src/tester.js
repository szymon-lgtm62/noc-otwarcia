import { PL } from './content/pl.js';
import { pix } from './icons.js';
import { SCENES } from './content/scenes.js';
import { MOMENTS, CHAPTERS, momentOf, search } from './content/moments.js';
import { team as teamOf } from './cast.js';
import { VERSION } from './log.js';
import { TEST, SLOTS, slotInfo, readList, writeList, dropTest, pack, unpack } from './save.js';

// Szymon's tool for testing (settings: "Tryb testera", or ?debug in the address): jump to any moment of the game, come back to a saved place, write a note.
// Keys: M = moments, Z = save this place, N = note; on the phone: pause. The jumps themselves are toOffice, toStreet and toHall in game.js.
// After the first jump the game runs on a cassette of its own (TEST): the cassettes of the player are neither written nor read here.
const X = PL.tester, KEEP = 10;
const CREWS = [['ewa', 'magda', 'tomek'], ['ewa', 'magda', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['magda', 'tomek', 'zbyszek']];
// every flag that is set by an answer, with its answers: { flag: [[value, words], …] }
const ANSWERS = { wife_call: Object.entries(X.wife) };
for (const s of SCENES) for (const o of s.steps.flatMap((st) => st.choose || [])) for (const k in o.set) (ANSWERS[k] ??= []).push([o.set[k], o.who ? PL.crew[o.who].kto : PL.scenes[s.id][o.text].replace(/^\{\w+\}, /, '')]);
const ONLY = { tomek: 'tomek', ewa_child: 'ewa', trust_magda: 'magda', asked_zbyszek: 'zbyszek' }; // asked only when they are in the crew

const two = (n) => String(n).padStart(2, '0');
const when = (at) => { const d = new Date(at); return `${two(d.getDate())}.${two(d.getMonth() + 1)} ${two(d.getHours())}:${two(d.getMinutes())}`; };
const byNumber = (n) => MOMENTS.find((x) => x.n === n) || MOMENTS[0];
const title = (x) => `${x.n}. ${x.name}`;
const crewWords = (t) => t.map((id) => PL.crew[id].kto).join(', ');

export function createTester(game, { settings, debugged }) {
  const { scenes, hud, audio } = game, el = document.getElementById('tester');
  let known = {}, edits = {}, jumped = null, home = null, page = null, chapter = null, typed = '', draft = null, opened = 0;
  let places = readList('places'), notes = readList('notes');

  // ---------- where the game is now ----------
  const kept = (flags) => { const k = {}; for (const id in ANSWERS) if (flags[id] !== undefined) k[id] = flags[id]; const t = teamOf(flags); if (t.length === 3) k.team = t; return k; };
  const crew = () => edits.team || known.team || CREWS[0];
  function here() { // a jump may lead a little further than the scenes say: until the next one begins it counts
    const s = scenes.save(), a = momentOf(s.done, s.current);
    return jumped && MOMENTS.indexOf(jumped) > MOMENTS.indexOf(a) ? jumped : a;
  }
  function place() { // this very moment, to come back to
    const d = game.snapshot(), m = here(), where = game.office.on ? X.office : game.street?.on ? X.street : game.events.zoneOf(game.player.state) || '-';
    d.scenes.mark = scenes.mark; // …at this step of the scene
    return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n: m.n, at: Date.now(), v: VERSION, scene: d.scenes.current, where, known: { ...known, ...kept(d.scenes.flags) }, tape: pack(d) };
  }
  // Storage that is full: the notes matter most. First the test cassette goes, then the exact places, oldest first. false = only until the page is closed
  function store() {
    const old = places;
    for (const [keep, exact] of [[KEEP, Infinity], [KEEP, Infinity], [3, 10], [1, 3], [0, 0]]) {
      places = places.slice(0, keep);
      const list = notes.map((x, i) => (notes.length - i <= exact ? x : { ...x, tape: null }));
      const a = writeList('places', places), b = writeList('notes', list); if (a && b) return true; // fewer places make room for the notes
      dropTest();
    }
    places = old; writeList('places', places); writeList('notes', notes); // at least in the memory of this page
    return false;
  }

  // ---------- jumps ----------
  function away() { // off the cassette of the player
    if (game.slot !== TEST) { game.autosave(); home = game.slot; game.slot = TEST; } // what he has played so far is kept
  }
  function jump(need, then, name) {
    shut();
    game.resume();
    away();
    game.when(need, () => {
      game.state = 'play';
      audio.cut();
      then();
      game.hud.message(X.jumped(name), 2.5);
    });
  }
  function go(m) {
    known = { ...known, ...edits }; edits = {};
    const [kind, to, way] = m.go, team = crew(), k = { ...known, team };
    if (way) known.entry = k.entry = way;
    jump(kind === 'office' ? ['office', 'hotel'] : kind === 'hall' ? ['hotel'] : ['hotel', 'street'], () => {
      if (kind === 'office') game.toOffice(to, undefined, k);
      else if (kind === 'hall') game.toHall(to, team, { ...k, known: k });
      else game.toStreet(kind === 'fence' ? 117 : to, team, k, kind === 'fence' ? to : null);
      jumped = m;
      game.autosave();
    }, title(m));
  }
  function back(p) {
    const m = byNumber(p.n), d = unpack(p.tape);
    if (p.known) { known = { ...p.known }; edits = {}; }
    if (!d) return go(m);
    if (p.v !== VERSION) delete d.scenes.mark; // the scenes may have other steps now: like any cassette, from the beginning of the scene
    jump(game.placesOf(d), () => {
      game.clearClock();
      if (!game.safeRestore(d)) return go(m);
      forward(d);
      jumped = m;
      game.autosave();
    }, `${title(m)} · ${when(p.at)}`);
  }
  // A place in the middle of a scene: the scene runs up to it at once, without its words (scenes.js: hurry)
  function forward(d) {
    if (!d.scenes.mark) return;
    for (let i = 0; i < 900 && scenes.hurrying && (scenes.current || i < 30); i++) { audio.cut(false); game.update(0.1, game.STILL); }
    if (game.office.on || game.street?.on || ['hall', 'cellar', 'fear', 'fall', 'ballroom', 'bunker'].some((k) => game[k].holding) || !d.player) return;
    const p = d.player; game.player.teleport(p.x, p.z, p.yaw, p.pitch, p.f);
  }
  function save() {
    const p = place();
    places = [p, ...places].slice(0, KEEP);
    return (store() ? X.saved(`${title(byNumber(p.n))}, ${when(p.at).slice(6)}`) : X.full);
  }
  // the one before; of the three ways over the fence only the one that was taken
  function before() {
    const list = MOMENTS.filter((x) => !x.go[2] || x.go[2] === (edits.entry || known.entry || 'A') || x === here());
    return list[Math.max(0, list.indexOf(here()) - 1)];
  }

  // ---------- the screen ----------
  const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  const button = (text, fn, className = '') => make('button', { innerHTML: pix(text), className, type: 'button', onclick: (e) => { if (e.timeStamp - opened > 350) fn(e.currentTarget); } }); // the tap that opened the screen may not press what has come under the finger
  const say = (text) => { el.querySelector('.say').innerHTML = pix(text); };
  const row = (className, ...kids) => make('div', { className }, ...kids);
  const momentButton = (m, className = '') => button(title(m), () => go(m), className + (m === here() ? ' here' : ''));

  const PAGES = {
    moments() {
      const field = make('input', { type: 'text', placeholder: X.find, value: typed, autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' }), list = row('list'), chapters = row('chapters');
      field.setAttribute('autocapitalize', 'off');
      field.oninput = () => { typed = field.value; fill(); };
      field.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); enter(); } };
      const enter = () => { const r = search(typed); if (r.last) return places[0] ? back(places[0]) : say(X.noPlace); if (r.found[0]) go(r.found[0]); else say(X.none); };
      const fill = () => {
        const r = search(typed), looking = r.found.length > 0 || (typed.trim() && !r.last);
        chapters.hidden = looking;
        chapters.replaceChildren(...CHAPTERS.map((c) => button(c, () => { chapter = c; fill(); }, (c === chapter ? 'on' : '') + (c === here().chapter ? ' here' : ''))));
        list.replaceChildren(...(looking ? r.found.map((m, i) => momentButton(m, i ? '' : 'first')) : MOMENTS.filter((m) => m.chapter === chapter).map((m) => momentButton(m))));
        say(looking && !r.found.length ? X.none : '');
      };
      chapter = here().chapter;
      const acts = row('acts', button(X.again, () => go(here())), button(X.before, () => go(before())), button(X.save, () => { const words = save(); draw(); say(words); }), button(X.list(notes.length), () => show('notes')), button(X.choices, () => show('choices')));
      if (game.slot === TEST && SLOTS.includes(home) && slotInfo(home)) acts.append(button(X.tape(home), () => { shut(); jumped = null; known = {}; edits = {}; const n = home; game.resume(); audio.cut(); game.loadSlot(n); }));
      el.replaceChildren(row('bar', field, button(X.close, close)), acts, ...(places.length ? [row('spots', make('span', { textContent: X.places }), ...places.map((p) => button(`${title(byNumber(p.n))} · ${when(p.at).slice(6)}`, () => back(p))))] : []), row('say'), row('two', chapters, list));
      fill();
      chapters.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
      if (matchMedia('(pointer: fine)').matches) field.focus(); // on a phone the keyboard would cover half of the list
    },
    note() {
      draft ??= place();
      const text = make('textarea', { placeholder: X.write, rows: 3, enterKeyHint: 'done' });
      const keep = () => { if (!text.value.trim()) return close(); notes = [...notes, { ...draft, text: text.value.trim() }]; const ok = store(); close(); game.hud.message(ok ? X.noted : X.full, 3); };
      text.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); keep(); } };
      el.replaceChildren(row('bar', button(X.keep, keep), button(X.cancel, close)), text, make('p', { textContent: `${title(byNumber(draft.n))}\n${about(draft)}` }), row('say'));
      text.focus();
    },
    notes() {
      const items = [...notes].reverse().map((x) => row('item', make('p', { textContent: x.text }), make('small', { textContent: `${title(byNumber(x.n))} · ${about(x)}` }), row('acts', button(X.there, () => back(x)), button(X.drop, (b) => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = X.sure; return; } notes = notes.filter((q) => q.id !== x.id); store(); draw(); }))));
      const copy = button(X.copy, () => {
        const words = asText(), manual = () => { const t = make('textarea', { value: words, readOnly: true, rows: 6 }); el.querySelector('.items').prepend(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} say(ok ? X.copied : X.copyFail); };
        try { navigator.clipboard.writeText(words).then(() => say(X.copied), manual); } catch { manual(); }
      });
      copy.disabled = !notes.length;
      el.replaceChildren(row('bar', button(X.back, () => show('moments')), copy, button(X.close, close)), row('say'), row('items', ...(items.length ? items : [make('p', { textContent: X.empty })])));
    },
    choices() {
      const line = (name, value, next) => button('', next), rows = [];
      const add = (name, value, next) => { const b = line(name, value, next); b.append(make('small', { textContent: name }), value); rows.push(b); };
      add(X.crew, crewWords(crew()), () => { const i = CREWS.findIndex((t) => t.join() === crew().join()); edits.team = CREWS[(i + 1) % CREWS.length]; draw(); });
      for (const k in X.picks) {
        if (ONLY[k] && !crew().includes(ONLY[k])) continue;
        const all = k === 'cellar' ? crew().map((id) => [id, PL.crew[id].kto]) : ANSWERS[k], i = all.findIndex(([v]) => v === (edits[k] ?? known[k]));
        add(X.picks[k], all[i]?.[1] ?? X.unknown, () => { edits[k] = all[(i + 1) % all.length][0]; draw(); });
      }
      const was = el.querySelector('.rows')?.scrollTop || 0;
      el.replaceChildren(row('bar', button(X.back, () => show('moments')), button(X.again, () => go(here())), button(X.close, close)), row('say'), row('rows', ...rows));
      say(X.next); el.querySelector('.rows').scrollTop = was;
    },
  };
  const about = (x) => [x.scene || X.noScene, x.where, crewWords(x.known?.team || CREWS[0]), x.v, when(x.at)].join(' · ');
  function asText() {
    const out = [`Noc Otwarcia: notatki z testu (${when(Date.now())})`];
    for (const m of MOMENTS) { const mine = notes.filter((x) => byNumber(x.n) === m); if (mine.length) out.push('', `${title(m)} (${m.chapter})`, ...mine.flatMap((x) => [`- ${x.text}`, `  [${about(x)}]`])); }
    return out.join('\n');
  }
  const draw = () => PAGES[page]();
  function show(name) { page = name; opened = 0; draw(); }
  function open(name) {
    if (!api.on) return;
    if (game.state === 'play') game.pauseGame();
    if (game.state !== 'paused') return;
    game.hud.hidePause();
    known = { ...known, ...kept(scenes.flags) }; typed = ''; draft = null; page = name;
    el.hidden = false;
    draw();
    opened = performance.now();
  }
  function shut() { game.hud.hidePause(); scrollTo(0, 0); /* iOS may have moved the page for the keyboard */ el.hidden = true; el.replaceChildren(); page = null; draft = null; }
  function close() { shut(); game.resume(); }

  el.addEventListener('click', (e) => { if (page === 'note' && e.timeStamp - opened < 350) el.querySelector('textarea').focus(); }); // the rest of the tap that opened it would take the keyboard away
  for (const type of ['keydown', 'keyup']) el.addEventListener(type, (e) => e.stopPropagation());
  addEventListener('keydown', (e) => {
    if (!api.on || e.ctrlKey || e.metaKey || e.altKey) return;
    const typing = !!e.target.closest?.('input, select, textarea');
    if (page) {
      if (e.key === 'Escape' || (e.code === 'KeyM' && !typing && page !== 'note')) { e.preventDefault(); page === 'notes' || page === 'choices' ? show('moments') : close(); }
      if (!el.contains(e.target)) e.stopImmediatePropagation(); // nothing typed here steers the game
      return;
    }
    if (typing || e.repeat || !['play', 'paused'].includes(game.state)) return;
    if (e.code === 'KeyM' || e.code === 'KeyN') { e.preventDefault(); open(e.code === 'KeyM' ? 'moments' : 'note'); } else if (e.code === 'KeyZ' && game.state === 'play') game.hud.message(save(), 3);
  }, true);

  const api = {
    get on() { return debugged || !!settings.tester; },
    get page() { return page; },
    open, close, away, here, search,
    go: (n) => go(byNumber(n)), save, back: (i = 0) => back(places[i]), // tests
    get places() { return places; }, get notes() { return notes; }, get known() { return { ...known, ...edits }; }, text: asText,
    forget() { jumped = null; known = {}; edits = {}; }, // another cassette of the player
  };
  return api;
}
