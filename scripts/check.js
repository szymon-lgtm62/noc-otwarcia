// npm run check: builds, serves dist/, plays the game in a headless browser and asserts.
// Screenshots go to screenshots/. Browser: CHROME_PATH (cloud) or Chromium from
// `npx playwright-core install chromium` (local). Exit code 1 if any assertion fails.
// Each stage adds its own assertions.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { T } from '../src/tuning.js';
import { PL } from '../src/content/pl.js';
import { SCENES, SPOTS, RADIO, PART } from '../src/content/scenes.js';
import { SOUNDS } from '../src/scenes.js';
import { CAMS, CLIPS } from '../src/content/cameras.js';
import * as THREE from 'three';
import { createLimiter } from '../src/clock.js';
import { createPlayer } from '../src/player.js';
import { PEOPLE } from '../src/content/people.js';
import { STROKES } from '../src/handwriting.js';
import { ROLES, TEAM, cast, lineFor, named } from '../src/cast.js';
import { LIMIT, apply, locate, read, render } from './dialogi.js';
import { testModel } from './test-model.js';
import { everyAnswer } from './answers.js';
import { MOMENTS, CHAPTERS, search } from '../src/content/moments.js';

const PROLOGUE = /^(office|street|fence)_/; // scenes that are not in the hotel
// the four crews that can come out of the prologue
const CREWS = [['ewa', 'magda', 'tomek'], ['ewa', 'magda', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['magda', 'tomek', 'zbyszek']];
const withCrew = (team) => Object.fromEntries(team.map((id) => [`with_${id}`, true]));

// ---------- A2: scene data (no browser): every link, text and spot exists ----------
{
  const ids = SCENES.map((x) => x.id), bad = [];
  const txt = (id, k) => PL.scenes[id]?.[k] !== undefined || bad.push(`${id}: no text ${k}`);
  const spot = (id, at) => at === 'player' || PROLOGUE.test(id) || SPOTS[at] || bad.push(`${id}: no spot ${at}`);
  if (new Set(ids).size !== ids.length) bad.push('duplicate id');
  const acts = {}; // { act } looks through these files in turn (game.js): the same name twice, and a scene would do what belongs to another one
  for (const f of ['hall', 'cellar', 'fear', 'ballroom', 'kids', 'fall', 'bunker', 'omens']) for (const m of readFileSync(`src/${f}.js`, 'utf8').match(/const ACTS = \{([\s\S]*?)\n  \};/)?.[1].matchAll(/^    \*?([a-z_]\w*)\(|\}, ([a-z_]\w*)\(\) \{/gm) || []) { const n = m[1] || m[2]; if (acts[n]) bad.push(`act ${n} in ${acts[n]} and ${f}`); acts[n] = f; }
  if (Object.keys(acts).length < 60) bad.push('acts not found: ' + Object.keys(acts).length);
  for (const sc of SCENES) {
    const t = sc.trigger || {};
    for (const n of [sc.next, t.after, ...sc.steps.map((st) => st.late)].filter(Boolean)) ids.includes(n) || bad.push(`${sc.id}: no scene ${n}`);
    if (t.near) spot(sc.id, t.near);
    if (t.unseen) spot(sc.id, t.unseen);
    if (t.hand) { spot(sc.id, t.hand); txt(sc.id, t.label); }
    const STEP = ['quick', 'call', 'whisper', 'gathered', 'pace', 'both', 'say', 'line', 'radio', 'important', 'belt', 'answer', 'lower', 'urge', 'auto', 'task', 'done', 'quiet', 'walk', 'to', 'from', 'follow', 'stay', 'wait', 'sound', 'at', 'look', 'seconds', 'hand', 'label', 'choose', 'set', 'if', 'wave', 'clip', 'until', 'stage', 'act', 'within', 'late', 'voice', 'computer', 'first', 'again', 'held', 'along', 'distance', 'drop', 'lens', 'cams', 'ago', 'go', 'unsaid', 'unless', 'took'], TRIG = ['road', 'until', 'enter', 'near', 'distance', 'flag', 'after', 'hand', 'label', 'delay', 'unseen'];
    for (const k in t) TRIG.includes(k) || bad.push(`${sc.id}: unknown trigger ${k}`);
    const all = sc.steps.flatMap((st) => [st, ...(st.choose || []).flatMap((o) => o.then || []), ...(st.unsaid?.[1] || [])]);
    for (const st of all) {
      for (const k in st) STEP.includes(k) || bad.push(`${sc.id}: unknown step ${k}`);
      if (st.sound && !SOUNDS[st.sound]) bad.push(`${sc.id}: no sound ${st.sound}`);
      if (st.say) { txt(sc.id, st.line); for (const n of [st.say].flat()) n === 'same' || ROLES.includes(n) || PL.names[n] || all.some((x) => x.first?.[n]) || bad.push(`${sc.id}: no name ${n}`); }
      if (st.urge) txt(sc.id, st.urge[1]);
      if (st.sound || st.task) spot(sc.id, st.at);
      if (st.walk) { spot(sc.id, st.to); if (st.from) spot(sc.id, st.from); }
      if (st.clip) CLIPS[st.clip] || bad.push(`${sc.id}: no clip ${st.clip}`);
      if (st.wave) spot(sc.id, st.at);
      for (const r of [st.walk, st.follow, st.stay, st.wave].filter(Boolean)) ROLES.includes(r) || bad.push(`${sc.id}: no crew role ${r}`);
      for (const k of [st.task, st.done].filter(Boolean)) PL.tasks[k]?.text || bad.push(`${sc.id}: no task text ${k}`);
      if (st.look) { spot(sc.id, st.look); if ((st.seconds || 0) > T.scenes.lookMax) bad.push(`${sc.id}: look too long`); }
      if (st.hand) { spot(sc.id, st.hand); txt(sc.id, st.label); }
      if (st.choose) {
        if (!st.choose[0].who && (st.choose.length < 2 || st.choose.length > 3)) bad.push(`${sc.id}: choice needs 2–3 options`);
        for (const o of st.choose) { for (const k in o) ['text', 'who', 'set', 'then', 'next', 'silent'].includes(k) || bad.push(`${sc.id}: unknown answer ${k}`); o.who ? txt(sc.id, 'call_' + o.who) : txt(sc.id, o.text); if (o.next && !ids.includes(o.next)) bad.push(`${sc.id}: no scene ${o.next}`); }
      }
    }
  }
  console.log(`${bad.length ? 'FAIL' : 'ok  '} scene data: links, texts, names and spots exist${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.18.1: docs/DIALOGI.md (no browser): out and back in changes nothing, a damaged file is refused with the number of the line ----------
{
  const bad = [], source = readFileSync('src/content/pl.js', 'utf8'), at = locate(source), { text, kinds } = render(at), lines = text.split('\n');
  const same = read(text, at), own = Object.keys(at).filter((id) => !at[id].alias), said = (o, path) => path.split('.').reduce((x, k) => x?.[k], o);
  if (same.errors.length || Object.keys(same.changes).length || apply(source, at, {}) !== source) bad.push('out and in is not the same');
  if (own.some((id) => !text.includes(` [${id}]\n`))) bad.push('a text is missing');
  for (const id in at) if (said(id.startsWith('radio.') ? PL : PL.scenes, id) !== at[id].text) bad.push(`${id} is not what the game says`);
  if (readFileSync('docs/DIALOGI.md', 'utf8').replaceAll('\r\n', '\n') !== text) bad.push('docs/DIALOGI.md is not the game: npm run dialogi:wczytaj (or npm run dialogi)');
  // every text changed at once, also with quotes and in a file saved by Windows: all of them arrive, and the rest of pl.js stays
  const mark = (id) => `„Ż${own.indexOf(id)}” d'${'x'.repeat(4)} "ok"`, all = read('\uFEFF' + lines.map((l) => l.replace(/^(\s*- [^:]*: ).* (\[([\w.]+)\])$/, (_, a, tag, id) => a + mark(id) + ' ' + tag)).join('\r\n'), at);
  const now = apply(source, at, all.changes), mod = await import('data:text/javascript,' + encodeURIComponent(now));
  if (all.errors.length || own.some((id) => said(id.startsWith('radio.') ? mod.PL : mod.PL.scenes, id) !== mark(id)) || JSON.stringify(mod.PL.tasks) !== JSON.stringify(PL.tasks)) bad.push('changed texts do not arrive ' + all.errors[0]);
  // each mistake: refused, in the right line
  const n = lines.findIndex((l) => l.endsWith('[office_boss.bars]')), broken = { 'bez znacznika': (l) => l.replace(/ \[.*/, ''), 'zły znacznik': (l) => l.replace('bars', 'barz'), 'przerwany znacznik': (l) => l.slice(0, -1), pusta: (l) => l.replace(/: .* \[/, ': ['), 'za długa': (l) => l.replace(': ', ': ' + 'bardzo '.repeat(20)), klamra: (l) => l.replace(': ', ': {pietro '), imię: (l) => l.replace(': ', ': {pitro} '), 'dwa razy': (l) => l + '\n' + l, 'dwie linie': (l) => l.replace(/: (\S+) /, ': $1\n'), osoba: (l) => l.replace('SZEF', 'EWA'), kolejność: (l, i) => lines[i + 1] + '\n' + l, dopisek: (l) => l + '\nEWA: Nowa kwestia.', nawias: (l) => l.replace(': ', ': <b> '), 'bez myślnika': (l) => l.slice(2) };
  for (const [k, f] of Object.entries(broken)) { const r = read(lines.map((l, i) => (i === n ? f(l, i) : l)).join('\n'), at), m = +r.errors[0]?.match(/^Linia (\d+):/)?.[1]; if (![n + 1, n + 2].includes(m) || (m === n + 2 && !['dwa razy', 'kolejność', 'dopisek'].includes(k))) bad.push(`${k}: ${r.errors[0]}`); }
  if (!read(text.replace('\n- SZEF:', '\n- \uFFFDSZEF:'), at).errors[0]?.includes('UTF-8')) bad.push('a file in another encoding goes in');
  if (read(lines.map((l) => l.replace(/^(\s*)- /, '$1–\u00a0')).join('\n'), at).errors.length) bad.push('the dashes of Word are refused');
  { const id = own.find((x) => kinds[x] === 'hand'), r = read(lines.map((l) => (l.endsWith(`[${id}]`) ? l.replace(': ', ': {pietro} ') : l)).join('\n'), at); if (!r.errors[0]?.includes('w klamrach')) bad.push('a name on a button'); }
  if (!read(lines.filter((l, i) => i !== n).join('\n'), at).errors[0]?.includes('[office_boss.bars]')) bad.push('a missing line goes unnoticed');
  for (const id of own) if (at[id].text.length > LIMIT[kinds[id]]) bad.push(`${id} is longer than allowed`);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} dialogues: DIALOGI.md is the game, out and in changes nothing, ${Object.keys(broken).length + 1} kinds of mistakes are refused (${own.length} texts)${bad.length ? ' — ' + bad.slice(0, 8).join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.20.1: every answer in the game (no browser): you pick it, Nowak says it, then somebody reacts ----------
{
  const { bad, count, silent, talks, spoken } = everyAnswer();
  if (talks.length < 60) bad.push(`only ${talks.length} different answers`);
  { const list = readFileSync('docs/GLOSY.md', 'utf8'); for (const id of spoken.keys()) if (!list.includes(`| \`${id}\` | Nowak |`)) bad.push(`GLOSY.md has no ${id}`); }
  console.log(`${bad.length ? 'FAIL' : 'ok  '} answers: ${talks.length} different ones, ${count} with every crew, beside you and over the radio: first Nowak says it, then they react (${silent} are done, not said); a second tap, a cassette from the middle and walking away change nothing${bad.length ? ' — ' + bad.slice(0, 8).join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.7: radio data (no browser): every line has a text and a speaker, answers 2–3 ----------
{
  const bad = [];
  const line = (id, [who, key]) => { PL.radio[id]?.[key] || bad.push(`${id}: no text ${key}`); ROLES.includes(who) || PEOPLE[who] || bad.push(`${id}: no speaker ${who}`); };
  for (const [id, m] of Object.entries(RADIO)) {
    for (const k in m) ['lines', 'important', 'replies'].includes(k) || bad.push(`${id}: unknown field ${k}`);
    if (!m.lines?.length) bad.push(`${id}: no lines`);
    (m.lines || []).forEach((l) => line(id, l));
    if (m.replies) {
      if (m.replies.length < 2 || m.replies.length > 3) bad.push(`${id}: answers need 2–3 options`);
      for (const o of m.replies) { PL.radio[id]?.[o.text] || bad.push(`${id}: no text ${o.text}`); (o.then || []).forEach((l) => line(id, l)); }
    }
  }
  console.log(`${bad.length ? 'FAIL' : 'ok  '} radio data: texts, speakers and answers exist (${Object.keys(RADIO).length} messages)${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.11: every line of the hotel with each of the four crews (no browser): somebody says it, and nobody tells another person's life ----------
{
  const bad = [], said = {}, hotel = SCENES.filter((s) => !PROLOGUE.test(s.id));
  const LIVES = { magda: /na trzeźwo/i, tomek: /\bmama\b|kuzyn/i, zbyszek: /emerytur|trzydzieści jeden|na otwarciu|nie piłem/i, ewa: /marudz|przedszkol/i };
  const women = ['ewa', 'magda'], lines = [], ONLY = ['kids_room.your_idea', 'fall_voice.doubted']; // what you said to her in the office: when she is not there, nobody says it
  for (const s of hotel) for (const st of s.steps.flatMap((x) => [x, ...(x.choose || []).flatMap((o) => o.then || [])])) if (st.say && st.say !== 'ty' && st.say !== 'nowak') lines.push([`${s.id}.${st.line}`, st.say, PL.scenes[s.id][st.line]]);
  for (const [id, m] of Object.entries(RADIO)) for (const [who, k] of [...m.lines, ...(m.replies || []).flatMap((o) => o.then || [])]) lines.push([`${id}.${k}`, who, PL.radio[id][k]]);
  for (const [team, cellar] of CREWS.flatMap((t) => [undefined, ...t].map((p) => [t, p]))) { // undefined = nobody has been sent to the cellar yet (or an older cassette)
    const f = { ...withCrew(team), cellar }, c = cast(f), at = `${team.join('+')}, cellar ${cellar}`;
    if (cellar && c.piwnica !== cellar) bad.push(`${at}: ${c.piwnica} is in the cellar`);
    if (Object.keys(c).sort().join() !== [...ROLES].sort().join() || [...Object.values(c)].sort().join() !== [...team].sort().join()) bad.push(`${at}: roles ${JSON.stringify(c)}`);
    for (const [id, name, text] of lines) {
      const any = SCENES.find((s) => id.startsWith(s.id + '.'))?.steps.find((x) => x.first?.[name])?.first[name] || name; // a name a scene gives to somebody (first: { tester: … })
      const who = Array.isArray(any) ? any.find((p) => team.includes(p) && (typeof text !== 'object' || text[p])) : any === 'same' ? team[0] : any;
      if (!who) { if (!ONLY.includes(id)) bad.push(`${at}: nobody says ${id}`); continue; }
      if (who === 'child') continue; // the telephone
      const l = lineFor(f, who, text, id);
      if (!l) { if (!ONLY.includes(id) && (ROLES.includes(who) || team.includes(who))) bad.push(`${at}: nobody says ${id}`); continue; }
      if (typeof l.text !== 'string' || !team.includes(l.who)) bad.push(`${at}: ${id} said by ${l.who}`);
      if ((women.includes(l.who) ? /łem\b|łbym\b/ : /łam\b|łabym\b/).test(l.text)) bad.push(`${at}: ${l.who} speaks with the wrong ending in ${id}`);
      for (const p in LIVES) if (p !== l.who && LIVES[p].test(l.text)) bad.push(`${at}: ${l.who} tells the life of ${p} in ${id}`);
      (said[id] ??= new Set()).add(l.text);
    }
    for (const t of Object.values(PL.tasks)) for (const s of [t.text?.replace('{n}', 0), t.hint]) if (s && /[{}]|undefined/.test(named(s, f))) bad.push(`${at}: task "${named(s, f)}"`);
  }
  for (const f of [{}, { with_ewa: true }, { with_ewa: true, with_zbyszek: true }]) if (Object.values(cast(f)).join() !== CREWS[0].join()) bad.push('without three people it is not Ewa, Magda and Tomek');
  for (const [id, p] of Object.entries(PEOPLE)) if (!PL.crew[id] || !('photo' in p && 'model' in p && p.height && p.jacket)) bad.push(`${id}: incomplete entry`);
  if (TEAM !== 3 || lines.length < 40) bad.push(`only ${lines.length} lines checked`);
  console.log(`${bad.length ? 'FAIL' : 'ok  '} crews: ${lines.length} hotel lines × 4 crews × whoever is in the cellar, everybody speaks for themselves (${Object.values(said).filter((s) => s.size > 1).length} said differently by different people)${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.11: words for the player only in pl.js (no browser): no Polish letters in a string anywhere else; the diary and the tools of the debug panel may ----------
{
  const bad = [], files = readdirSync('src', { recursive: true }).map(String).filter((f) => f.endsWith('.js') && !/(^|[\\/])(pl|debug|log|moments)\.js$/.test(f)); // moments: only the tester sees them
  for (const f of files) readFileSync('src/' + f, 'utf8').split('\n').forEach((l, i) => {
    const code = l.replace(/^\s*\/\/.*|\s\/\/ .*$/, '').replace(/(place|enter): '[^']*'/g, '') /* a label for us */.replace(/\blog(Error)?\([^;]*/g, '');
    if (/(['"`])[^'"`]*[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ][^'"`]*\1/.test(code) && !f.includes('handwriting')) bad.push(`${f}:${i + 1}`);
    if (/\.at\(-|\.findLast|\.toSorted|\.replaceAll\(/.test(code)) bad.push(`${f}:${i + 1} (iOS before 15.4 does not know this call)`);
  });
  console.log(`${bad.length ? 'FAIL' : 'ok  '} texts: nothing for the player outside pl.js (${files.length} files)${bad.length ? ' — ' + bad.join(', ') : ''}`);
  { const here = readFileSync('src/log.js', 'utf8').match(/VERSION = '(.*?)'/)[1], top = readFileSync('CHANGELOG.md', 'utf8').match(/## \[(v.*?)\]/)[1]; if (here !== top) bad.push(here); console.log(`${here === top ? 'ok  ' : 'FAIL'} version: the report of the game says what CHANGELOG.md says (${here}, ${top})`); }
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.8: cassettes of the wrong shape count as empty, also the ones from old versions (no browser) ----------
{
  const store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  const { readSlot, slotInfo, playingSlot } = await import('../src/save.js'), bad = [];
  const BROKEN = [{ version: 4, data: { scenes: { done: {} } } }, { version: 4, data: { scenes: { done: [7] } } }, { version: 2, data: { flags: null } }, { version: 1, data: { radio: {} } }, { version: 5 }, { version: 99, data: {} }, 'x', 7];
  store['noc-otwarcia.playing'] = '1';
  for (const b of BROKEN) { store['noc-otwarcia.tape.1'] = JSON.stringify(b); try { if (readSlot(1) || slotInfo(1) || playingSlot()) bad.push(JSON.stringify(b) + ' is not empty'); } catch (e) { bad.push(JSON.stringify(b) + ': ' + e.message); } }
  delete globalThis.localStorage;
  console.log(`${bad.length ? 'FAIL' : 'ok  '} ${BROKEN.length} cassettes of the wrong shape: empty, the game starts${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}

// ---------- v0.6.1: game time = real time on every screen (no browser) ----------
const FLAT = { start: { x: 0, y: 0, z: 0, f: 1, yaw: 0 }, reach: () => ({ f: 1, y: 0 }), heightAt: () => 0 }; // an endless flat floor
// Fake requestAnimationFrame at 60/90/120/144 Hz with ±1.5 ms jitter for 20 s, through the real
// frame limiter (clock.js) into the real player (player.js), walking straight ahead.
{
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bad = [], rows = [];
  for (const [cap, label] of [[T.fpsCap.touch, 'phone'], [T.fpsCap.desktop, 'computer']]) for (const hz of [60, 90, 120, 144]) {
    const limiter = createLimiter(T.maxFrameTime);
    const player = createPlayer(new THREE.PerspectiveCamera(), FLAT, new THREE.Scene());
    let game = 0, t0 = null, t1 = 0, maxDt = 0;
    for (let i = 1; i <= 20 * hz; i++) {
      const t = 1000 + (i * 1000) / hz + (rnd() * 2 - 1) * 1.5;
      const dt = limiter(t, cap);
      if (dt === null) continue;
      t0 ??= t; t1 = t;
      game += dt;
      if (t0 !== t) maxDt = Math.max(maxDt, dt);
      player.update(dt, { moveX: 0, moveY: 1, run: false, lookX: 0, lookY: 0 });
    }
    const real = (t1 - t0) / 1000, dist = Math.hypot(player.state.x, player.state.z), want = T.walkSpeed * real;
    const step = 1 / cap, steady = Math.max(step, 1 / hz); // a screen slower than the cap draws every refresh
    if (Math.abs(game / real - 1) > 0.02) bad.push(`${label} ${hz} Hz: game clock ${(game / real).toFixed(3)}× real time`);
    if (Math.abs(dist / want - 1) > 0.03) bad.push(`${label} ${hz} Hz: walked ${dist.toFixed(2)} m, expected ${want.toFixed(2)} m`);
    if (maxDt > 1.5 * steady + 0.002) bad.push(`${label} ${hz} Hz: frame dt ${(maxDt * 1000).toFixed(1)} ms > 1.5 steps`);
    rows.push(`${label[0]}${hz}:${(game / real).toFixed(3)}×/${(maxDt * 1000).toFixed(0)}ms`);
  }
  console.log(`${bad.length ? 'FAIL' : 'ok  '} game time = real time, distance = speed × time, no frame over 1.5 steps (60/90/120/144 Hz ±1.5 ms, 20 s; ${rows.join(' ')})${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
  // a return from the background (5 s without frames) is one short step, not a jump
  const limiter = createLimiter(T.maxFrameTime);
  limiter(1000, 30); limiter(1033.4, 30);
  const back = limiter(6033.4, 30), next = limiter(6066.8, 30);
  const okBack = back <= T.maxFrameTime && Math.abs(next - 1 / 30) < 0.002;
  console.log(`${okBack ? 'ok  ' : 'FAIL'} back from the background: one step of ${back.toFixed(3)} s, then ${next.toFixed(3)} s`);
  if (!okBack) process.exitCode = 1;
  // walk → run blends: no jump in speed from one 30 fps frame to the next, full run within ~2.5 s
  const pl = createPlayer(new THREE.PerspectiveCamera(), FLAT, new THREE.Scene());
  const speed = () => Math.hypot(pl.state.vx, pl.state.vz);
  for (let i = 0; i < 90; i++) pl.update(1 / 30, { moveX: 0, moveY: 1, run: false, lookX: 0, lookY: 0 });
  let jump = 0, last = speed();
  for (let i = 0; i < 75; i++) { pl.update(1 / 30, { moveX: 0, moveY: 1, run: true, lookX: 0, lookY: 0 }); jump = Math.max(jump, speed() - last); last = speed(); }
  const okRamp = jump < 0.1 && last > 0.95 * T.runSpeed;
  console.log(`${okRamp ? 'ok  ' : 'FAIL'} walk → run is smooth (largest step ${jump.toFixed(3)} m/s per frame, ${last.toFixed(2)} m/s after 2.5 s)`);
  if (!okRamp) process.exitCode = 1;
}

const server = await preview({ preview: { port: 4173 } });
const url = server.resolvedUrls.local[0];
// In the cloud (CHROME_PATH) the picture is drawn in software; at home by the graphics card: several times faster and the
// processor stays free for the suites
const browser = await chromium.launch(process.env.CHROME_PATH
  ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
  : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] }); // full Chromium, headless shell flakes on screenshots

let failures = 0, maxCalls = 0;
const ok = (cond, msg) => { console.log(`${cond ? 'ok  ' : 'FAIL'} ${msg}`); if (!cond) failures++; };

async function open(name, width, height, mobile, query = '?debug', context) {
  context ??= await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
  const page = await context.newPage();
  // walk along the way to a place ({ x, z, f }) like a player: turn, hold "forward"; each() after every 0.1 s; false = did not get there
  await page.addInitScript(() => {
    window.__walk = (to, { run = false, each, max = 240, till } = {}) => { // till() = true: stop here
      const G = window.__game, path = G.level.route(G.pos(), to);
      let t = 0;
      for (const n of path || []) for (;;) {
        const p = G.pos(), dx = n.x - p.x, dz = n.z - p.z, d = Math.atan2(-dx, -dz) - p.yaw, turn = Math.atan2(Math.sin(d), Math.cos(d));
        if (till?.()) return true;
        if (Math.hypot(dx, dz) < 0.3) break;
        if ((t += 0.1) > max) return false;
        G.tick(0.1, { moveY: Math.abs(turn) < 1 ? 1 : 0, run, lookX: -turn / 6 });
        each?.();
      }
      return !!path;
    };
    // a new picture on the monitor is tapped at once ("Sprawdź 4 kamery")
    window.__tap = () => { const G = window.__game, k = G.task?.id === 'cams' && G.monitor.sitting ? ['k1', 'k2', 'k3', 'k4'].findIndex((c) => G.sceneFlags[c] === 'live' && !G.sceneFlags['checked_' + c]) : -1; if (k >= 0 && G.monitor.one !== k) G.enlarge(k); return false; };
    // play Act I like a player who does what the task says, until there is no task: walk, look, ✋, sit, rewind.
    // each() after every step of a walk or a wait; returns the tasks in order ("id: what went wrong" at the end)
    window.__tasks = (each = () => {}, max = 40, stop = () => false, run = false) => { // stop() = true: that is enough
      const G = window.__game, L = G.level, order = [], face = (at) => { const p = G.pos(); G.teleport(p.x, p.z, Math.atan2(p.x - at.x, p.z - at.z), Math.atan2(at.y - p.y - 1.6, Math.hypot(at.x - p.x, at.z - p.z)), p.f); };
      const until = (cond, s = 90) => { for (let i = 0; i < s * 5 && !cond(); i++) { G.tick(0.2); each(); } return cond(); };
      const quiet = () => until(() => !G.scene && !G.radio.busy && !G.radio.ask, 120);
      for (let i = 0; i < max && !stop() && until(() => G.task || stop(), 100) && !stop() && !G.ended; i++) {
        const { id, at } = G.task, next = () => G.task?.id !== id;
        order.push(id);
        if (['monitor', 'cams', 'watch', 'rewind_k1'].includes(id) && G.monitor.sitting) {
          if (id.startsWith('rewind')) for (let k = 0; k < 3 && !next(); k++) { G.enlarge(0); G.wind(-1); until(() => !G.monitor.wind, 20); G.wind(0); until(() => next() || stop() || !G.monitor.sitting, 40); } // again when a cassette was loaded in the middle of it
          if (!until(() => window.__tap() || next() || stop() || !G.monitor.sitting, 240)) { order.push(id + ': nothing happens'); break; } // the cameras: the longest wait of all
          continue;
        }
        if (id.startsWith('tape_') && G.monitor.sitting) { // this tape: a little forward, else back, until it stops by itself
          const clip = 'fall_' + id.slice(5); G.enlarge(+id[6] - 1); each();
          for (let k = 0; k < 6 && !next() && !stop(); k++) { for (const w of [1, -1]) { if (G.playing(clip) === null) { G.wind(w); until(() => !G.monitor.wind, 20); G.wind(0); } } until(() => next() || stop() || !G.monitor.sitting || G.playing(clip) === null, 40); }
          if (!until(() => next() || stop(), 20)) { order.push(id + ': nothing happens'); break; }
          continue;
        }
        if (G.monitor.sitting) G.stand();
        if (id === 'look_round') { until(next); continue; }
        if (id === 'ballroom') { window.__walk({ x: 31.5, z: 15.5, f: 1 }, { each, run, till: next }); if (!until(next)) { order.push(id + ': nothing happens'); break; } continue; } // in through the gates
        let spot = null;
        for (const d of [1.3, 2.2, 1.6, 3, 4]) for (let k = 0; k < 16 && !spot; k++) {
          const a = (k / 16) * Math.PI * 2, x = Math.floor(at.x + Math.cos(a) * d), z = Math.floor(at.z + Math.sin(a) * d), c = { x: x + 0.5, z: z + 0.5, f: at.f ?? 1 }; // the middle of a tile: where the walk ends
          if (d === 1.3 && id.startsWith('look:')) continue;
          if ((L.heightAt(c.f, x, z) === (Math.min(c.f, 3) - 1) * 3.5 || (id === 'exit' && z < 3)) && Math.hypot(c.x - at.x, c.z - at.z) < 4.2 && L.route(G.pos(), c) && (id === 'lift_item' || L.lineOfSight({ x: c.x, y: (Math.min(c.f, 3) - 1) * 3.5 + 1.6, z: c.z }, at))) spot = c;
        }
        if (!spot) { order.push(id + ': no spot'); break; }
        if (!window.__walk(spot, { each, run, till: next })) { order.push(id + ': no way'); break; }
        if (next()) continue;
        if (id.startsWith('look:')) quiet();
        face(at); G.tick(1.3); each();
        if (['computer', 'program', 'monitor', 'cams', 'watch', 'door', 'cable', 'prints', 'paper', 'fire', 'rewind_k1', 'lift_item', 'last_prints', 'behind', 'photo'].includes(id) || id.startsWith('tape_')) { until(() => !document.getElementById('choices').hidden || next(), 60); if (!next()) { face(at); G.tick(0.1); G.action('hand'); for (let k = 0; k < 4; k++) { G.tick(0.1); each(); } } if (G.monitor.sitting) continue; }
        if (id === 'paper' && G.fear.held) { until(() => G.fear.offer); G.tick(1); each(); G.action('hand'); } // read, and put back
        if (!until(next)) { order.push(id + ': nothing happens'); break; }
        if (id.startsWith('look:')) quiet();
      }
      quiet();
      return order;
    };
    window.__half = () => window.__game.scenesDone.includes('half_end'); // the first half is over
    // play the office from the scene that goes on to the hotel, in steps of a quarter of a second: calls = who is called, in this order (their files are read first);
    // answers = { scene id: which answer } (left out: the first; Tomek then stays at home); phone = pick it up when the wife calls; each() after every step. Returns seconds
    window.__office = ({ calls = ['ewa', 'magda', 'tomek', 'zbyszek'], answers = {}, phone = true, each, max = 900, till = () => false } = {}) => {
      const G = window.__game, O = G.officeParts(), key = (code) => { for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { code, bubbles: true })); }, ids = ['ewa', 'magda', 'tomek', 'zbyszek', 'pawel'];
      let t = 0;
      for (; t < max && G.office && !till(); t += 0.25) {
        G.tick(0.25); each?.();
        if (!G.office || till()) break;
        const f = G.sceneFlags, page = G.computer;
        if (page === 'list') { const id = calls.find((c) => !f['with_' + c] && !f['no_' + c]); if (id) key('Digit' + (ids.indexOf(id) + 1)); }
        else if (ids.includes(page)) { G.tick(0.6); key('Enter'); }
        else if (G.choice) G.choose(answers[G.scene] ?? 0);
        else if ((G.scene === 'office_phone' && phone) || (['office_crew', 'office_list'].includes(G.scene) && !page)) { const at = G.scene === 'office_phone' ? 'phone' : 'monitor'; if (!G.office.lean) { O.lookAt(O.spots[at], 0.5); if (document.querySelector('#choices [data-hand]')) G.action('hand'); } }
      }
      return t;
    };
    // walk the street from where you are to the front door like a player who follows the arrow; answers as above (fence_gate: the way in);
    // each() ten times a second. Returns the seconds and everything said: ['Magda: …', …]
    window.__street = ({ run = false, answers = {}, each, max = 420, till = () => false } = {}) => {
      const G = window.__game, said = []; let t = 0, last = '';
      for (; t < max && G.street && !till(); t += 0.1) {
        const p = G.pos(), at = G.task.at, d = Math.atan2(p.x - at.x, p.z - at.z) - p.yaw, turn = Math.atan2(Math.sin(d), Math.cos(d));
        G.tick(0.1, { moveY: Math.abs(turn) < 1 ? 1 : 0, run, lookX: -turn / 6 });
        const c = G.radio.current, line = c?.text && `${c.id}|${c.who}: ${c.text}`; if (line && line !== last) said.push(line); last = line || '';
        each?.();
        if (G.choice) G.choose(answers[G.scene] ?? 0);
      }
      return { seconds: t, said };
    };
    // from now on: what happens when (minutes:seconds of play), every scene and every line
    window.__course = () => { const G = window.__game, log = [], tick = G.tick; let now = 0, line = '', scene = '', task = null; G.tick = (dt, inp) => { now += dt; tick(dt, inp); if (G.task?.id !== task) { task = G.task?.id; const q = G.pos(), t = G.task?.at; log.push(`${Math.floor(now / 60)}:${String(Math.floor(now % 60)).padStart(2, '0')}  → ${task ? `${G.task.text} (${Math.round(Math.hypot(t.x - q.x, t.z - q.z))} m${(t.f ?? 1) !== q.f ? ', another floor' : ''})` : '–'}`); } const at = `${Math.floor(now / 60)}:${String(Math.floor(now % 60)).padStart(2, '0')}`; if (G.scene !== scene) { scene = G.scene; if (scene) log.push(`${at}  [${scene}] ${G.office ? 'Biuro' : G.street ? 'Ulica' : G.zone()}`); } if (G.subtitle !== line) { line = G.subtitle; if (line) log.push(`${at}      ${line}`); } }; return log; };
    // answer and listen like a player: for each()
    window.__talk = (answer = 0) => { const G = window.__game; if (G.choice) G.choose(Math.min(answer, G.choice.length - 1)); if (G.radio.state === 'signal') G.pickUp(); else if (G.radio.ask === 'after') G.action('choose1'); else if (G.radio.ask === 'replies') G.action('choose1'); else if (G.radio.held && !G.radio.busy && !G.radio.ask) G.reach(); };
  });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultNavigationTimeout(90000); // four browsers start at once: the start of the game is measured elsewhere
  await page.goto(url + query);
  if (query) await page.waitForFunction(() => window.__game?.ready, null, { timeout: 240000 }); // a suite beside it may be winding through half the game
  else await page.waitForTimeout(1500);
  page.errors = errors;
  page.label = name;
  return page;
}
const frames = (page, n = 3) => page.evaluate((n) => new Promise((done) => {
  const tick = () => (--n ? requestAnimationFrame(tick) : done());
  requestAnimationFrame(tick);
}), n);
const yawTo = (x, z, tx, tz) => Math.atan2(-(tx - x), -(tz - z));

async function shot(page, file, x, z, tx, tz, pitch = 0, f = 1) {
  if (x !== undefined) await page.evaluate(([x, z, yaw, pitch, f]) => window.__game.teleport(x, z, yaw, pitch, f), [x, z, yawTo(x, z, tx, tz), pitch, f]); // left out: as it is now (the office)
  await frames(page);
  const s = await page.evaluate(() => window.__game.stats());
  maxCalls = Math.max(maxCalls, s.calls);
  await page.screenshot({ path: `screenshots/${file}.png`, animations: 'disabled' });
  console.log(`     shot ${file}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
}

// Start screen: tap "Nowa taśma", then "Graj" (real taps/clicks, so audio unlock is tested too)
// A new tape begins in the office of the prologue: every suite but "office" goes straight on to the hotel
async function startGame(page, mobile, shots, prologue) {
  const press = (text) => (mobile ? page.tap(`#menu button:has-text("${text}")`) : page.click(`#menu button:has-text("${text}")`));
  if (shots) await page.screenshot({ path: 'screenshots/phone-00a-menu.png', animations: 'disabled' });
  await press('▶ NOWA TAŚMA');
  if (shots) await page.screenshot({ path: 'screenshots/phone-00c-cassettes.png', animations: 'disabled' });
  await (mobile ? page.tap('[data-slot="1"]') : page.click('[data-slot="1"]'));
  if (shots) await page.screenshot({ path: 'screenshots/phone-00b-calibration.png', animations: 'disabled' });
  await press('▶ GRAJ');
  await page.waitForFunction(() => window.__game.state === 'play');
  if (!prologue) await page.evaluate(() => window.__game.toHotel());
  await frames(page);
}

// Every suite has its own page, storage and night; they run a few at a time (at the bottom of this file).
// Only some of them: node scripts/check.js hotel demo
const suites = [], suite = (name, fn) => suites.push({ name, fn });
const nightUnderWay = (page) => page.evaluate(() => { const G = window.__game; G.debugPanel(false); G.pause(true); G.toHall('cameras'); G.setFlag('first_half', true); G.setFlag('second', false); /* the dolls do what they do afterwards, the story waits */ G.teleport(31.5, 37.5, 0, 0, 1); G.tick(1); G.drain(); }); // the door has slammed, everybody is at work (v0.13); the test steps the game itself
// the end of a suite: nothing in the console, the page closes (it would keep drawing)
const noErrors = async (p) => { ok(!p.errors.length, `${p.label}: no console errors${p.errors.length ? '\n       ' + p.errors.join('\n       ') : ''}`); await p.context().close(); };

// ---------- v0.18: the start without ?debug, as a player has it: the menu first, then the office, the hotel and the street behind it ----------
suite('start', async () => {
  const KEY = 'noc-otwarcia.tape.', press = (p, t) => p.tap(`#menu button:has-text("${t}")`);
  // watches the start from the first moment: which place grows, the longest piece of work, what the bar says
  const fresh = async (name, context, prologue, slow) => {
    context ??= await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const p = await context.newPage(); p.errors = []; p.label = name;
    p.on('console', (m) => m.type() === 'error' && p.errors.push(m.text())); p.on('pageerror', (e) => p.errors.push(e.message));
    await p.addInitScript((prologue) => {
      if (prologue) localStorage.setItem('noc-otwarcia.prologue', 'true');
      const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__ac = this; } };
      const W = (window.__w = { at: {}, first: {}, bar: [], order: [] });
      window.__onStep = (n, k) => { if (!W.at[n]) { W.order.push(n); W.first[n] = { office: document.body.classList.contains('office'), hotel: W.at.hotel || 0 }; } W.at[n] = k; };
      const look = () => { const t = document.getElementById('tape'); if (t && !t.hidden) W.bar.push(parseInt(t.querySelector('.pct').textContent)); requestAnimationFrame(look); }; requestAnimationFrame(look);
    }, prologue);
    if (slow) await p.route('**/assets/game-*.js', async (r) => { await new Promise((d) => setTimeout(d, slow)); r.continue().catch(() => {}); }); // a slow network: the menu is there, the game is not
    await p.goto(url, { waitUntil: 'commit' });
    return p;
  };
  const saved = (p, slot) => p.evaluate((k) => { dispatchEvent(new Event('pagehide')); return JSON.parse(localStorage.getItem(k))?.data ?? null; }, KEY + slot);
  const inGame = (p) => p.waitForFunction(() => document.getElementById('tape').hidden && document.getElementById('menu').hidden, null, { timeout: 300000 });
  const settled = (p, name) => p.waitForFunction((n) => { const W = window.__w, k = W.at[n]; if (!k) return false; if (W.last !== k) { W.last = k; W.since = performance.now(); return false; } return performance.now() - W.since > 1500; }, name, { timeout: 300000 });
  const p = await fresh('phone-start', null, false, 4000);
  await press(p, '▶ NOWA TAŚMA'); await p.tap('[data-slot="1"]'); await press(p, '▶ GRAJ'); // as fast as fingers go: before the game is there
  const early = await p.evaluate(() => ({ tape: !document.getElementById('tape').hidden, hotel: window.__w.at.hotel || 0 }));
  await p.screenshot({ path: 'screenshots/phone-00d-winding.png', animations: 'disabled' });
  await p.waitForFunction(() => document.body.classList.contains('office'), null, { timeout: 300000 });
  const inOffice = await p.evaluate(() => ({ tape: document.getElementById('tape').hidden, at: { ...window.__w.at }, bar: window.__w.bar }));
  const half = await saved(p, 1); // the phone rings, the app is hidden: the hotel is not there yet
  await settled(p, 'street');
  const all = await p.evaluate(() => window.__w), whole = await saved(p, 1);
  const rising = (b) => b.every((v, i) => !i || v >= b[i - 1]);
  ok(early.tape && early.hotel === 0 && inOffice.tape && !inOffice.at.street && rising(inOffice.bar), `start: whoever is faster than the game sees the cassette wind (${inOffice.bar.slice(0, 1)}–${inOffice.bar.at(-1)}%), then the office (${JSON.stringify(inOffice.at)})`);
  ok(all.order.join() === 'office,hotel,street' && all.first.street.office && all.first.street.hotel === all.at.hotel, `start: the office, then behind it the whole hotel, then the street (${JSON.stringify(all.at)})`);
  ok(half?.office && half.scenes && !half.player && whole?.office && whole.player && whole.crew && whole.haunt, 'start: a cassette saved in the office before there is a hotel, and after it');
  const jobs = Object.fromEntries(Object.entries(T.start.jobs).map(([n, j]) => [n, +(all.at[n] / j.steps).toFixed(2)]));
  ok(Object.values(jobs).every((k) => k > 0.85 && k < 1.18), `start: the bar tells the truth: T.start.jobs counts as many steps as there are (${JSON.stringify(jobs)})`);
  // that early cassette, on a new page: back into the office, and from there on the hotel grows again
  const ctx = p.context();
  const early2 = await fresh('phone-start-early-cassette', ctx);
  await early2.evaluate(([k, d]) => { const s = JSON.parse(localStorage.getItem(k)); s.data = d; localStorage.setItem(k, JSON.stringify(s)); }, [KEY + 1, half]);
  await press(early2, '⏏ WCZYTAJ KASETĘ'); await early2.tap('[data-slot="1"]'); await early2.waitForFunction(() => document.body.classList.contains('office'), null, { timeout: 300000 }); await settled(early2, 'street');
  const again = await saved(early2, 1);
  ok(again?.office && /^office_/.test(again.scenes.current) && again.player && !early2.errors.length, `start: a cassette saved before there was a hotel loads (${again?.scenes.current}${early2.errors.length ? ', ' + early2.errors : ''})`);
  await early2.close();
  ok(!p.errors.length, `start: no console errors${p.errors.length ? '\n       ' + p.errors.join('\n       ') : ''}`);
  // an office cassette whose hotel part is damaged, before there is a hotel: the office goes on, the hotel is a new one
  const bad = await fresh('phone-start-damaged', ctx);
  await bad.evaluate(([k, d]) => { const s = JSON.parse(localStorage.getItem(k)); s.data = { ...d, events: {}, crew: null, monitor: { tape: 5 } }; localStorage.setItem(k, JSON.stringify(s)); }, [KEY + 1, half]);
  await press(bad, '⏏ WCZYTAJ KASETĘ'); await bad.tap('[data-slot="1"]'); await bad.waitForFunction(() => document.body.classList.contains('office'), null, { timeout: 300000 }); await settled(bad, 'street');
  const mended = await saved(bad, 1);
  ok(mended?.office && mended.player && mended.crew && await bad.evaluate(() => document.getElementById('lost').hidden), 'start: a damaged cassette from the office goes on in the office, with a new hotel');
  await bad.close();
  // without the prologue, right away: the cassette winds until the hotel is there, and the office is not needed any more
  const s = await fresh('phone-start-skip', null, true);
  await press(s, '▶ NOWA TAŚMA'); await s.tap('[data-slot="1"]'); await s.tap('[data-go="skip"]'); await inGame(s);
  const k = await s.evaluate(() => ({ ...window.__w, office: document.body.classList.contains('office') })), d = await saved(s, 1);
  ok(k.bar.length > 3 && rising(k.bar) && k.bar.at(-1) >= 80 && !k.office && !k.at.street && d.player && !d.office && d.scenes.flags.with_ewa, `start: the prologue skipped: the bar goes evenly to its end (${k.bar.length} pictures, ${k.bar[0]}–${k.bar.at(-1)}%), then the hotel`);
  await s.screenshot({ path: 'screenshots/phone-00e-after-winding.png', animations: 'disabled' });
  // cassettes from the hotel and from the street, made by the game itself
  const maker = await open('phone-start-maker', 844, 390, true, '?debug', s.context()); await press(maker, '▶ NOWA TAŚMA'); await maker.tap('[data-slot="2"]'); await press(maker, '▶ GRAJ'); await maker.waitForFunction(() => window.__game.state === 'play');
  const made = await maker.evaluate(() => { const G = window.__game; G.pause(true); G.toHotel(); G.teleport(43.5, 34.5); G.tick(0.1); G.save(2); G.toStreet(30, ['magda', 'tomek', 'zbyszek']); G.tick(0.5); G.save(3); const r = [2, 3].map((n) => JSON.parse(localStorage.getItem('noc-otwarcia.tape.' + n)).data); return { hotel: r[0].player, street: r[1].street }; });
  await maker.close(); await s.close();
  for (const [slot, name] of [[2, 'hotel'], [3, 'street']]) {
    const c = await fresh('phone-start-' + name, s.context()); await press(c, '⏏ WCZYTAJ KASETĘ'); await c.tap(`[data-slot="${slot}"]`); await inGame(c);
    const at = await c.evaluate(() => window.__w), got = (await saved(c, slot))[name === 'hotel' ? 'player' : 'street'], want = made[name];
    ok(Math.hypot(got.x - want.x, got.z - want.z) < 1.5 && (name === 'hotel' || !!at.at.street) && rising(at.bar) && !c.errors.length, `start: a cassette from the ${name} winds and goes on where it was (${Math.hypot(got.x - want.x, got.z - want.z).toFixed(2)} m away; ${JSON.stringify(at.at)})${c.errors.length ? ' ' + c.errors : ''}`);
    await c.close();
  }
  // the picture is lost while the hotel is being made (iPhone), and comes back
  const l = await fresh('phone-start-lost', s.context()); await press(l, '⏏ WCZYTAJ KASETĘ'); await l.tap('[data-slot="2"]');
  await l.waitForFunction(() => window.__w.at.hotel > 300, null, { timeout: 300000 });
  await l.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); g.loseContext(); window.__back = () => g.restoreContext(); });
  await l.waitForFunction(() => !document.getElementById('lost').hidden); const stopped = await l.evaluate(() => window.__w.at.hotel);
  await l.waitForTimeout(300); const still = await l.evaluate(() => window.__w.at.hotel);
  await l.evaluate(() => window.__back()); await inGame(l);
  const heard = await l.waitForFunction(() => window.__ac.state === 'running', null, { timeout: 5000 }).then(() => true, () => false);
  ok(heard, 'start: …and the sound comes back with it');
  const after = await saved(l, 2), errs = l.errors.filter((e) => !/context|CONTEXT_LOST/i.test(e));
  ok(stopped === still && Math.hypot(after.player.x - made.hotel.x, after.player.z - made.hotel.z) < 1.5 && !errs.length, `start: the picture lost while the hotel is being made: the work waits (${stopped}), then goes on, and the cassette loads${errs.length ? ' ' + errs : ''}`);
  await l.context().close(); await p.context().close();
});

// ---------- v0.11: the prologue in the office (own night) ----------
suite('office', async () => {
  const o = await open('phone-office', 844, 390, true);
  const skipAtFirst = await o.evaluate(() => !!document.querySelector('[data-go="skip"]'));
  ok(!skipAtFirst, 'the prologue cannot be skipped before it has been played once');
  await startGame(o, true, false, true);
  const begin = await o.evaluate(() => {
    const G = window.__game, O = G.officeParts(), bad = [];
    G.debugPanel(false); G.pause(true);
    // the data: every spot, thing that happens and voice exists
    for (const sc of G.scenes.filter((s) => s.id.startsWith('office_'))) for (const st of sc.steps.flatMap((x) => [x, ...(x.choose || []).flatMap((c) => c.then || [])])) {
      for (const at of [st.look, st.hand].filter(Boolean)) O.spots[at] || bad.push(sc.id + ': spot ' + at);
      if (st.act && !O.acts[st.act]) bad.push(sc.id + ': act ' + st.act);
      if (st.voice && !['set', 'phone', 'wall'].includes(st.voice)) bad.push(sc.id + ': voice ' + st.voice);
    }
    const p0 = G.pos(), first = { on: !!G.office, scene: G.scene, black: G.office.black };
    const canvas = document.querySelector('canvas'), touch = (type) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'touch', clientX: 200, clientY: 200, bubbles: true }));
    touch('pointerdown'); const joy = getComputedStyle(document.getElementById('joy')).display; touch('pointerup');
    G.tick(14, { moveY: 1, run: true });
    const p1 = G.pos(), turn = (input) => { G.tick(4, input); return { ...G.office }; }, L = turn({ lookX: -0.1 }), R = turn({ lookX: 0.1 }), U = turn({ lookY: -0.1 }), D = turn({ lookY: 0.1 });
    return { bad, first, joy, still: p0.x === p1.x && p0.z === p1.z, black: G.office.black, scene: G.scene, looks: [L.yaw, R.yaw, U.pitch, D.pitch], radio: getComputedStyle(document.getElementById('btn-radio')).display, crew: G.crew.some((c) => c.visible), night: G.clock };
  });
  ok(!begin.bad.length, `office: every spot, act and voice of its scenes exists ${begin.bad.join('; ')}`);
  ok(begin.first.on && begin.first.scene === 'office_fire' && begin.first.black && !begin.black && begin.scene === 'office_calm', `a new tape starts in the office: in the dark, then the picture comes (${JSON.stringify(begin.first)})`);
  ok(begin.still && begin.joy === 'none' && begin.radio === 'none' && !begin.crew, 'office: no walking, no joystick, no walkie-talkie, no crew');
  ok(begin.looks.every((v, i) => Math.abs(v - [T.office.limits.left, T.office.limits.right, T.office.limits.up, T.office.limits.down][i]) < 0.01), `office: looking around has its limits (${begin.looks.map((v) => v.toFixed(2))})`);
  await shot(o, 'phone-office-1-desk');
  // ✋ on the desk: whatever is in the middle of the view
  const things = await o.evaluate(() => {
    const G = window.__game, O = G.officeParts(), got = [], out = {};
    G.toOffice('office_fire'); G.tick(0.1); O.scene.traverse((m) => { const c = m.material?.map?.image; if (c?.width === 512 && c.height === 320) { const d = c.getContext('2d').getImageData(0, 0, 512, 320).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; out.outside = s / d.length / 0.75 / 255; out.hour = G.office && O.clock / 3600; } });
    G.toOffice('office_calm', 0.2); G.tick(1); O.onTouch = (n) => got.push(n);
    for (const at of ['ash', 'chart', 'note']) { O.lookAt(O.spots[at], 1.5); G.tick(1.6); out[at] = document.getElementById('choices').textContent; G.action('hand'); G.tick(at === 'ash' ? 3 : 10); }
    O.onTouch = null;
    return { got, out, scene: G.scene };
  });
  ok(things.out.outside > 0.03 && things.out.outside < 0.25 && things.out.hour > 18.1 && things.out.hour < 18.3, `office: night outside from the first second, a little after six (${things.out.outside?.toFixed(3)}, ${things.out.hour?.toFixed(2)})`);
  ok(things.got.join() === 'ash,papers,note', `office: ash, papers and the note can be touched (${JSON.stringify(things)})`);
  // the whole prologue, three ways
  for (const [a, b, phone, want] of [[0, 0, true, 'loyal,true,answered'], [1, 1, false, 'cold,false,ignored'], [2, 0, true, 'silent,true,answered']]) {
    const r = await o.evaluate(([a, b, phone]) => {
      const G = window.__game, seen = new Set(), heads = []; let t = 0, choices = 0, looks = 0;
      const O = G.officeParts(); G.toOffice('office_fire', 0);
      for (; t < 420 && G.office && G.scene !== 'office_crew'; t += 0.25) {
        G.tick(0.25, { lookY: -0.02, lookX: Math.sin(t * 1.3) * 0.06 }); // looks around all the time, up as far as it goes
        if (G.scene) seen.add(G.scene);
        if (G.office?.near > 0.99 && G.office.boss && G.scene !== 'office_slam') { looks++; if (O.headPoints().some((q) => G.inFrame(q))) heads.push(+t.toFixed(1) + ' ' + G.scene); }
        if (G.choice) G.choose(choices++ ? b : a);
        if (phone && G.scene === 'office_phone' && !G.office?.lean) { O.lookAt(O.spots.phone, 0.5); G.action('hand'); }
      }
      t += window.__office({ calls: ['tomek', 'zbyszek', 'magda', 'ewa'] });
      const f = G.sceneFlags;
      return { flags: [f.boss, f.asked_children, f.wife_call].join(), seconds: Math.round(t), seen: [...seen].join(' '), heads: heads.slice(0, 4), looks, street: !G.office && !!G.street, clock: G.clock, seenFlag: localStorage.getItem('noc-otwarcia.prologue'), scene: G.scene };
    }, [a, b, phone]);
    ok(r.flags === want && r.street && Math.abs(r.clock - T.night.start * 3600) < 60, `office: ${want} → the street after ${r.seconds} s (${r.seen})`);
    ok(!r.heads.length && r.looks > 60, `office: the head of the boss is never in the picture by the desk (${r.looks} looks) ${r.heads.join(', ')}`);
  }
  await noErrors(o);
});
for (const half of [0, 1]) suite(half ? 'office saves 2' : 'office saves', async () => { // two halves, side by side
  const o = await open('phone-office-saves' + (half ? '-2' : ''), 844, 390, true);
  await startGame(o, true);
  await o.evaluate(() => { const G = window.__game; G.debugPanel(false); G.pause(true); });
  // saved in the middle of any scene: loads into the same scene and goes on to the street
  const mid = await o.evaluate((half) => {
    const G = window.__game, out = [];
    for (const { id } of G.scenes.filter((s) => s.id.startsWith('office_')).filter((s, i) => i % 2 === half)) {
      G.toOffice(id, 0.4); G.tick(1.2); G.save(2); const tape = localStorage.getItem('noc-otwarcia.tape.2'), past = G.office.past; G.toHotel(); const away = !G.office;
      localStorage.setItem('noc-otwarcia.tape.2', tape); G.forget(); G.load(2); G.tick(0.1); const back = G.scene === id && !!G.office && Math.abs(G.office.past - past) < 0.02;
      window.__office();
      out.push([id, away && back && !G.office]);
    }
    { G.toOffice('office_fire', 0); G.save(2); const s = JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')); out.push(['office_before the first frame', s.data.scenes.current === 'office_fire']); } // the app hidden while the office is being built
    const label = (() => { G.toOffice('office_calm', 0); G.save(2); return JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')).info.clock; })();
    // a cassette from before v0.11 has no word about an office
    G.toHotel(); G.teleport(43.5, 34.5); G.save(2); const s = JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')), had = s.data.office; delete s.data.office; localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify(s));
    G.toOffice('office_calm'); G.forget(); G.load(2); const p = G.pos();
    return { out, label, old: had === null && !G.office && Math.abs(p.x - 43.5) < 0.1 && G.scene === null };
  }, half);
  ok(mid.out.every(([, good]) => good) && mid.out.length >= 8, `office: saved in the middle of any scene it loads there and goes on (${mid.out.map(([id, g]) => id.slice(7) + (g ? '' : ' FAIL')).join(', ')})`);
  ok(mid.old && /^18:[1-4]/.test(mid.label), `a cassette from before the prologue loads in the hotel, one from the office shows the evening (${mid.label})`);
  await noErrors(o);
});
suite('office hands', async () => {
  const o = await open('phone-office-hands', 844, 390, true); await startGame(o, true, false, true);
  await o.evaluate(() => {
    const G = window.__game; G.debugPanel(false); G.pause(true);
    // small steps; what is seen must never jump: hands, cigarettes, the receiver. each(state, time) after every step
    window.__watch = (seconds, each, till = () => false) => {
      const O = G.officeParts(), bad = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); let was = null, t = 0;
      for (; t < seconds && G.office && !till(); t += 0.02) {
        G.tick(0.02); const s = G.office; if (!s) break; const cam = O.scene.children.find((c) => c.isCamera), now = { cam: cam.position.toArray(), hands: s.hands.map((h) => (h[0] ? h.slice(1) : null)), cigs: s.cigs.map((c) => (c.shown ? c.at : null)), phone: [s.phoneAt] };
        if (was && far(now.cam, was.cam) < 0.03) for (const k of ['hands', 'cigs', 'phone']) now[k].forEach((p, i) => { if (p && was[k][i] && far(p, was[k][i]) > 0.075) bad.push(`${G.scene} ${t.toFixed(2)} s: ${k} ${i} ${far(p, was[k][i]).toFixed(3)} m`); });
        was = now; each?.(s, t);
      }
      return { bad, t };
    };
  });
  const fire = await o.evaluate(() => {
    const G = window.__game, hand = () => /✋/.test(document.getElementById('choices').textContent), out = { asked: [], flames: 0, loose: 0, smoke: [] }; let end = null;
    G.toOffice('office_crew'); out.walk = window.__watch(12, (s, t) => {
      if (s.quiet > 0 && hand()) out.asked.push(+t.toFixed(2)); if (s.flame > 0) { out.flames++; if (!s.lighter || !s.hands[1][0] || s.cigs[1].where !== 'lips') out.loose++; }
      if (s.butts === 1) { const b = s.cigs[0]; if (end && b.where === 'tray') { if (!b.shown) out.gone = t; } if (b.where === 'tray') { end = b; out.smoke.push(b.smoke); } }
    });
    const s = G.office; return { ...out, butt: s.cigs[0], next: s.cigs[1], butts: s.butts, first: out.smoke[20], last: out.smoke.at(-1), smoked: out.smoke.filter((v) => v > 0.02).length * 0.02, smoke: 0 };
  });
  ok(!fire.asked.length && fire.flames > 30 && !fire.loose && !fire.walk.bad.length, `office: the second cigarette is lit by a hand with a lighter, no ✋ meanwhile or just after, nothing jumps (${fire.flames} steps of flame, ${JSON.stringify([fire.asked.slice(0, 3), fire.loose, fire.walk.bad.slice(0, 4)])})`);
  ok(fire.butts === 1 && !fire.gone && fire.butt.shown && fire.butt.where === 'tray' && fire.butt.crush === 1 && !fire.butt.heat && fire.next.where === 'hand' && fire.next.heat === 1 && fire.first > 0.3 && !fire.last && fire.smoked > 4, `office: the first one stays in the ashtray, bent, and smokes for ${fire.smoked.toFixed(1)} s`);
  for (const id of ['office_call_ewa', 'office_call_pawel']) {
    const r = await o.evaluate((id) => {
      const G = window.__game, out = { turned: 0, bare: 0, talk: 0, rim: 0 }; let away = 0; G.toOffice(id); G.setFlag('dialled', id !== 'office_call_ewa' || undefined); G.tick(0.02);
      const walk = window.__watch(60, (s, t) => { out.turned = Math.max(out.turned, s.dial); if (s.dial > 0.05 && s.receiver !== 'hand') out.bare++; if (s.cigs[1].where === 'rim') out.rim = 1; if ((G.subtitle || G.choice) && G.scene === id) { out.talk++; if (s.receiver !== 'hand' && t < 12) out.bare++; const c = document.getElementById(G.choice ? 'choices' : 'subs').getBoundingClientRect(); if (G.choice && c.left < 300) out.covered = 1; } if (G.choice) G.choose(0); }, () => G.scene !== id);
      for (let i = 0; i < 80; i++) G.tick(0.02); const s = G.office; return { ...out, ...walk, dial: s.dial, receiver: s.receiver, cig: s.cigs[1].where, hand: s.hands[1][0], scene: G.scene };
    }, id);
    ok(!r.bad.length && r.turned > (id === 'office_call_ewa' ? 2 : 1.4) && !r.dial && r.talk > 20 && !r.bare && r.rim && !r.covered && r.receiver === 'down' && r.cig === 'hand' && !r.hand, `office: ${id}: the dial turns and comes back, the receiver is held while anybody talks, then lies down again; the cigarette waits on the ashtray (${JSON.stringify(r)})`);
  }
  const kept = await o.evaluate(() => {
    const G = window.__game, out = []; for (const [id, wait, butts] of [['office_crew', 2.2, 0], ['office_call_ewa', 4, 1], ['office_note', 1.4, 1], ['office_end', 0.5, 2]]) {
      G.toOffice(id); for (let i = 0; i < wait * 20; i++) G.tick(0.05); G.save(2); const tape = localStorage.getItem('noc-otwarcia.tape.2'); G.toHotel(); localStorage.setItem('noc-otwarcia.tape.2', tape); G.forget(); G.load(2); G.tick(0.1);
      const s = G.office; out.push([G.scene === id, s.receiver === 'down' && Math.abs(s.handset - 0.127) < 0.003, s.butts === butts, s.cigs.filter((c) => c.shown && c.where === 'tray').length === butts, s.hands[0][0] === butts < 2, !s.lighter, s.note]); }
    return out;
  });
  ok(kept.every((r) => r.slice(0, 6).every(Boolean) && r[6] === 'down'), `office: a cassette loaded in the middle of putting out, dialling, and at the end: receiver, cigarette, butts and note where they belong (${JSON.stringify(kept)})`);
  await noErrors(o);
});

suite('office things', async () => {
  const o = await open('phone-office-things', 844, 390, true);
  const free = await o.evaluate(() => { const s = window.__game.stats(); return [s.geometries, s.textures]; });
  await startGame(o, true, false, true);
  // the phone picked up in the middle of a ring: the receiver rises at once, no trembling over it
  const lift = await o.evaluate(() => {
    const G = window.__game, O = G.officeParts(); G.toOffice('office_phone', 0.8); let t = 0;
    for (; t < 20 && !(G.office.shiver > 0.8); t += 0.05) G.tick(0.05);
    O.act('pick_up'); G.tick(0.05); for (let i = 0; i < 16; i++) G.tick(0.1); return { rung: t < 20, y: G.office.handset, shiver: G.office.shiver };
  });
  ok(lift.rung && lift.y > 0.2 && lift.shiver <= 0, `office: the receiver can be picked up in the middle of a ring (${JSON.stringify(lift)})`);
  // paused, hidden, the picture card lost: the scene waits and goes on
  await o.evaluate(() => { const G = window.__game; G.toOffice('office_boss', 0.3); G.tick(2); G.pause(true); });
  const wait0 = await o.evaluate(() => window.__game.office.near); await frames(o, 20);
  const held = await o.evaluate((n) => { const G = window.__game, same = G.office.near === n; G.pause(false); return same && G.scene === 'office_boss'; }, wait0);
  await o.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'); window.__lose = g.getExtension('WEBGL_lose_context'); window.__lose.loseContext(); });
  await o.waitForTimeout(200); await o.evaluate(() => window.__lose.restoreContext()); await o.waitForTimeout(400);
  await o.tap('#pause [data-go="resume"]').catch(() => {}); await o.evaluate(() => window.__game.pause(false)); await frames(o, 10);
  const lit = await o.evaluate(() => ({ shadow: window.__game.office.shadow, scene: window.__game.scene }));
  ok(held && lit.shadow && lit.scene, `office: waits in a pause, survives a lost picture card, the desk lamp casts a shadow (${JSON.stringify({ held, ...lit })})`);
  // debug panel: the jumps; cost; nothing left behind
  const names = [...Object.entries(PL.debug.office), [null, PL.debug.hotel]], jumps = [];
  for (const [id, name] of names) jumps.push(await o.evaluate(([id, name]) => { const G = window.__game; [...document.querySelectorAll('#debug .btns button')].find((b) => b.textContent === name).click(); G.tick(0.1); return id ? G.scene === id && !!G.office : !G.office; }, [id, name]));
  ok(jumps.every(Boolean), `debug panel: P1, P2, P3 and the hotel (${jumps})`);
  await o.evaluate(() => { const G = window.__game; G.toOffice('office_bomb', 0.6); G.tick(3); });
  await shot(o, 'phone-office-2-boss');
  await o.evaluate(() => { const G = window.__game; G.toOffice('office_phone', 1); G.tick(4); });
  await shot(o, 'phone-office-3-phone');
  await frames(o);
  const left = await o.evaluate(async () => { const G = window.__game, n = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(d)))), m = () => { const s = G.stats(); return [s.geometries, s.textures]; }; G.toHotel(); await n(); const a = m(); G.toOffice('office_calm'); await n(); G.toHotel(); await n(); return { a, b: m(), camera: G.eye().fov, shown: document.body.classList.contains('office') }; });
  ok(left.a.join() === left.b.join() && left.camera === T.fov && !left.shown, `office: thrown away on leaving, nothing stays in the memory of the picture card (${JSON.stringify(left)}, at the start ${free})`);
  // a phone without WebGL 2 gets a sentence, not a black page
  const old = await o.context().newPage(); await old.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await old.goto(o.url()); await old.waitForFunction((t) => document.body.innerText.includes(t), PL.noWebgl.slice(0, 30), { timeout: 60000 }).catch(() => {}); const said = await old.evaluate(() => document.body.innerText); await old.close();
  ok(said.includes(PL.noWebgl.slice(0, 30)), `no WebGL 2: the game says so (${said.slice(0, 60)})`);
  // the next tape may skip it, once this one has been to its end
  await o.evaluate(() => { const G = window.__game; G.pause(true); G.toOffice('office_end'); G.tick(17); G.toHotel(); });
  const n = await open('phone-office-skip', 844, 390, true, '?debug', o.context());
  await n.evaluate(() => window.__game.debugPanel(false));
  await n.tap('#menu [data-go=slots-new]'); await n.tap('[data-slot="3"]');
  await n.screenshot({ path: 'screenshots/phone-office-4-skip.png', animations: 'disabled' });
  await n.tap('[data-go="skip"]'); await n.waitForFunction(() => window.__game.state === 'play');
  const sk = await n.evaluate(() => ({ office: window.__game.office, street: window.__game.street, flags: window.__game.sceneFlags, scene: window.__game.scene, slot: !!localStorage.getItem('noc-otwarcia.tape.3') }));
  ok(!sk.office && !sk.street && !sk.scene && sk.slot && sk.flags.entry === 'A' && sk.flags.hurt === 'magda', `the prologue can be skipped once it has been played: straight into the hotel, over the gate, Magda has cut her hand (${sk.flags.entry}, ${sk.flags.hurt})`);
  ok(!n.errors.length, 'skip: no console errors ' + n.errors);
  await n.close();
  await noErrors(o);
});

// ---------- v0.11: the computer in the office: the list, the files, the buttons on a phone ----------
suite('computer', async () => {
  const c = await open('phone-computer', 844, 390, true);
  await startGame(c, true, false, true);
  const at = (scene, seconds, flags = {}) => c.evaluate(([scene, seconds, flags]) => { const G = window.__game; G.debugPanel(false); G.pause(true); G.toOffice(scene, 1); for (const k in flags) G.setFlag(k, flags[k]); G.tick(seconds); return { page: G.computer, scene: G.scene, text: document.getElementById('computer').innerText }; }, [scene, seconds, flags]);
  const tap = async (sel) => { await c.tap(sel); return c.evaluate(() => { const G = window.__game; G.tick(0.6); return { page: G.computer, scene: G.scene, text: document.getElementById('computer').innerText.replace(/\s+/g, ' ') }; }); };
  // it stands on the desk; ✋ brings it close
  const far = await at('office_crew', 9);
  await c.evaluate(() => { const G = window.__game, O = G.officeParts(); O.lookAt(O.spots.monitor, 1); G.tick(1.2); });
  const label = await c.textContent('#choices'); await c.tap('#choices [data-hand]');
  const near = await c.evaluate(() => { const G = window.__game; G.tick(1.5); return { page: G.computer, lean: G.office.lean }; });
  ok(!far.page && label.includes(PL.office.touch.screen) && near.page === 'list' && near.lean, `computer: the monitor blinks, ✋ brings the screen close (${label}, ${JSON.stringify(near)})`);
  const list = await c.innerText('#computer');
  // one movement, one screen: from the desk to the glass and back the camera never jumps and the page lies on the glass of the monitor
  const glide = await c.evaluate(() => {
    const G = window.__game, cam = G.officeParts().scene.children.find((x) => x.isCamera), out = { jump: 0, off: 0, seen: 0, part: 0 }; let was = null;
    const walk = (seconds) => { for (let i = 0; i < seconds / 0.02; i++) { G.tick(0.02); const at = cam.position.clone(); if (was) out.jump = Math.max(out.jump, at.distanceTo(was)); was = at; const page = document.querySelector('#computer:not([hidden]) .glass'), o = +document.getElementById('computer').style.opacity; if (!page || !o) continue; out.seen++; if (o < 1) out.part++;
      const q = page.getBoundingClientRect(), g = G.officeParts().glass(), x = g.map((p) => p[0]), y = g.map((p) => p[1]); out.off = Math.max(out.off, Math.abs(q.left - Math.min(...x)), Math.abs(q.right - Math.max(...x)), Math.abs(q.top - Math.min(...y)), Math.abs(q.bottom - Math.max(...y))); } };
    G.toOffice('office_list', 1); G.tick(0.02); walk(2); const press = (sel) => { const b = document.querySelector('#computer ' + sel), r = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent('pointerup', { pointerId: 3, clientX: r.left + 9, clientY: r.top + 9, bubbles: true })); };
    press('[data-id="ewa"]'); walk(0.1); const card = () => document.querySelector('#computer .card').style.clipPath, half = card(); press('.call'); const all = card(), still = G.computer; walk(0.7); press('.call'); walk(1.5); const scene = G.scene, gone = document.getElementById('computer').hidden;
    G.toOffice('office_list', 1); G.tick(2); return { ...out, half, all, still, scene, gone };
  });
  ok(glide.jump < 0.06 && glide.off < 2 && glide.seen > 50 && glide.part > 10 && glide.gone && glide.scene === 'office_call_ewa', `computer: one movement to the glass, and from it to the telephone; the page lies on the glass (${JSON.stringify(glide)})`);
  ok(glide.half && !glide.all && glide.still === 'ewa', 'computer: a file comes line by line, a tap shows it at once and does not call');
  ok(Object.keys(PEOPLE).every((id) => list.includes(PL.crew[id].kto.toUpperCase())) && list.includes('0/3') && list.includes(PL.office.screen.staff) && list.includes(PL.office.screen.pick), `computer: five names and the counter 0/3 (${list.replace(/\s+/g, ' ')})`);
  await shot(c, 'phone-office-5-staff');
  // every file: what is in it, buttons big enough, on every size of phone
  const sizes = [];
  for (const [w, h] of [[844, 390], [667, 331], [932, 430], [740, 320], [640, 360], [667, 375], [640, 300]]) {
    await c.setViewportSize({ width: w, height: h }); await c.evaluate(() => { const G = window.__game; G.tick(0.02); G.tick(0.02); });
    for (const id of [null, ...Object.keys(PEOPLE)]) {
      if (id) await tap(`#computer [data-id="${id}"]`);
      const bad = await c.evaluate(([w, h, pause]) => { // too small, off the screen, under the pause button, words cut off
        const p = document.getElementById('btn-pause').getBoundingClientRect(), out = [];
        for (const b of document.querySelectorAll('#computer button')) { const q = b.getBoundingClientRect(); if (q.height < 44 || q.width < 44 || q.left < 0 || q.top < 0 || q.right > w || q.bottom > h || (q.right > p.left && q.top < p.bottom)) out.push(b.className + ' ' + [q.left, q.top, q.width, q.height].map(Math.round)); }
        const card = document.querySelector('#computer .card'), last = card?.querySelector('li:last-child').getBoundingClientRect(); for (const x of document.querySelectorAll('#computer li, #computer .row *, #computer nav *')) if (x.textContent && parseFloat(getComputedStyle(x).fontSize) < 11) out.push('letters too small: ' + x.textContent); if (card && last.bottom > card.getBoundingClientRect().bottom) out.push('text cut off');
        for (const li of document.querySelectorAll('#computer .many li')) { const range = document.createRange(); range.selectNodeContents(li); const q = range.getBoundingClientRect(); if (q.height > 26 || q.right > card.getBoundingClientRect().right - 4) out.push('wrapped or cut: ' + li.textContent); }
        return out;
      }, [w, h]);
      if (bad.length) sizes.push(`${w}×${h} ${id || 'list'}: ${bad.join(' | ')}`);
      if (id) { const text = (await c.innerText('#computer')); for (const f of PL.office.files[id].facts) if (!text.includes(f)) sizes.push(`${id}: no "${f}"`); if ((await c.evaluate(() => document.querySelectorAll('#computer .card > canvas').length)) !== (PL.office.files[id].pencil ? 1 : 0)) sizes.push(id + ': handwriting'); if (id === 'ewa' && w === 844) await shot(c, 'phone-office-6-file'); await tap('#computer .list'); }
    }
  }
  await c.setViewportSize({ width: 844, height: 390 });
  ok(!sizes.length, `computer: buttons of 44 px and more, everything fits on seven sizes of phones ${sizes.join('; ')}`);
  const hand = Object.values(PL.office.files).flatMap((f) => [...(f.pencil || '')]).concat(PL.office.note.flatMap((l) => [...l])).filter((ch) => ch !== ' ' && !STROKES[ch]);
  ok(!hand.length, `handwriting: every letter can be drawn ${hand.join('')}`);
  // another finger lies on the picture all the time: the buttons work, the head does not turn
  const two = await c.evaluate(() => {
    const G = window.__game, canvas = document.querySelector('body > canvas'), ev = (el, type, id, x, y) => el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
    const press = (sel) => { const b = document.querySelector(sel), q = b.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; ev(b, 'pointerdown', 12, x, y); ev(b, 'pointerup', 12, x, y); G.tick(0.6); return G.computer; };
    ev(canvas, 'pointerdown', 11, 60, 300); ev(canvas, 'pointermove', 11, 90, 320); const yaw = G.office.yaw; G.tick(0.3); const still = Math.abs(G.office.yaw - yaw) < 0.001;
    const file = press('#computer [data-id="magda"]'), back = press('#computer .list'); G.tick(0.1);
    const row = document.querySelector('#computer [data-id="pawel"]'), q = row.getBoundingClientRect(); ev(row, 'pointerdown', 12, q.left + 20, q.top + 20); ev(row, 'pointerup', 12, 5, 380); G.tick(0.6); const slipped = G.computer; // lifted somewhere else: nothing
    ev(canvas, 'pointerup', 11, 90, 320); return { file, back, slipped, still };
  });
  ok(two.file === 'magda' && two.back === 'list' && two.slipped === 'list' && two.still, `computer: works with another finger on the screen (${JSON.stringify(two)})`);
  // a tap that opened a file does not call as well; got up and sat down again; looked at, not called: nothing has changed
  const quick = await c.evaluate(() => { const G = window.__game; G.tick(0.6); const go = (sel) => { const b = document.querySelector('#computer ' + sel), q = b.getBoundingClientRect(); b.dispatchEvent(new PointerEvent('pointerup', { pointerId: 3, clientX: q.left + 9, clientY: q.top + 9, bubbles: true })); }; go('[data-id="ewa"]'); go('.call'); const first = [G.computer, G.scene].join(); return first; });
  await c.evaluate(() => window.__game.tick(0.6)); await c.tap('#computer .list'); await c.evaluate(() => window.__game.tick(0.6));
  const up = await tap('#computer .up'), again = await c.evaluate(() => { const G = window.__game, O = G.officeParts(), hidden = document.getElementById('computer').hidden; G.tick(1); O.lookAt(O.spots.monitor, 1); G.tick(1.5); G.action('hand'); G.tick(1); return { hidden, page: G.computer, with: Object.keys(G.sceneFlags).filter((k) => /^(with|no)_/.test(k) && G.sceneFlags[k]) }; });
  ok(quick === 'ewa,office_list' && !up.page && up.scene === 'office_list' && again.hidden && again.page === 'list' && !again.with.length, `computer: one tap does one thing; "${PL.office.screen.up}" and ✋ again; looking into a file changes nothing (${JSON.stringify({ quick, up: up.page, again })})`);
  // got up and looking out of the window: after a while the view goes back to the monitor by itself; no ✋ (or E) while two answers wait
  const lost = await c.evaluate(() => { const G = window.__game, O = G.officeParts(); G.toOffice('office_list', 1); G.tick(2); dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); G.tick(1.5); O.lookAt(O.spots.window, 1.4); G.tick(2); const away = !document.querySelector('#choices [data-hand]'); let t = 0; for (; t < 40 && !document.querySelector('#choices [data-hand]'); t += 0.5) G.tick(0.5); G.action('hand'); G.tick(1); const page = G.computer; G.toOffice('office_note', 1); G.tick(7); G.tick(0.1); O.lookAt(O.spots.note, 1); G.tick(1.5); return { away, t, page, choice: !!G.choice, hand: G.action('hand') }; });
  ok(lost.away && lost.t < 25 && lost.page === 'list' && lost.choice && !lost.hand, `computer: nobody gets lost looking out of the window (${JSON.stringify(lost)})`);
  await c.evaluate(() => { const G = window.__game; G.toOffice('office_list', 1); G.tick(2); });
  // paused with the screen close: it stays, and "back" pauses; loaded: it opens again
  const held = await c.evaluate(async () => { const G = window.__game; G.action('pause'); const a = [G.state, G.computer].join(); document.querySelector('#pause [data-go="resume"]').click(); G.save(2); G.load(2); const gone = !G.computer || G.computer === 'soon'; G.tick(1.2); return { a, gone, page: G.computer, state: G.state }; });
  ok(held.a === 'paused,list' && held.gone && held.page === 'list' && held.state === 'play', `computer: a pause and a loaded cassette (${JSON.stringify(held)})`);
  // Tomek may say no; Paweł is ill: greyed out, no more calling; the counter
  const calls = await c.evaluate(() => {
    const G = window.__game, out = {}, look = () => document.getElementById('computer').innerText.replace(/\s+/g, ' '), off = (id) => !!document.querySelector(`#computer .row.off[data-id="${id}"]`), going = (id) => !!document.querySelector(`#computer .row.going[data-id="${id}"]`);
    const back = (calls, answers) => { let first = true; window.__office({ calls, answers, max: 60, till: () => { const f = G.sceneFlags, id = calls[0]; return G.computer === 'list' && (f['with_' + id] || f['no_' + id]); } }); return look(); };
    out.pawel = back(['pawel']); out.ill = off('pawel') && G.sceneFlags.no_pawel && !G.sceneFlags.with_pawel;
    out.tomek = back(['tomek'], { office_call_tomek: 0 }); out.let_go = off('tomek') && G.sceneFlags.tomek === 'let_go' && !G.sceneFlags.with_tomek;
    G.tick(0.6); dispatchEvent(new KeyboardEvent('keydown', { code: 'Digit3' })); G.tick(0.6); out.nobody = !document.querySelector('#computer .call') && G.computer === 'tomek'; dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter' })); G.tick(0.3); out.scene = G.scene; dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })); G.tick(0.6);
    out.ewa = back(['ewa'], { office_call_ewa: 1 }); out.child = G.sceneFlags.ewa_child; out.marked = going('ewa') && !going('magda');
    return out;
  });
  ok(calls.marked && calls.ill && calls.pawel.includes(PL.office.files.pawel.no) && calls.pawel.includes('0/3') && calls.let_go && calls.tomek.includes(PL.office.files.tomek.no) && calls.nobody && calls.scene === 'office_list' && calls.ewa.includes('1/3') && calls.ewa.includes(PL.office.screen.going) && calls.child === 'her_idea', `computer: Paweł is ill, Tomek let go, both cannot be called again, Ewa goes: 1/3 (${JSON.stringify(calls)})`);
  await shot(c, 'phone-office-7-after-calls');
  // a cassette saved in the middle of the call with Tomek, after the answer: that was the answer, whatever you would say now
  const re = await c.evaluate(() => { const G = window.__game; G.toOffice('office_call_tomek', 1); window.__office({ max: 60, answers: { office_call_tomek: 1 }, till: () => G.sceneFlags.with_tomek }); G.save(2); G.load(2); G.tick(0.1); const back = G.scene; window.__office({ max: 60, answers: { office_call_tomek: 0 }, till: () => G.computer === 'list' }); const f = G.sceneFlags; return [back, !!f.with_tomek, !!f.no_tomek, f.tomek].join(); });
  ok(re === 'office_call_tomek,true,false,forced', `computer: loaded in the middle of a call, the answer already given counts (${re})`);
  // the whole crew: three names, then the end of the office
  const full = await at('office_list', 1.5, { with_ewa: true, with_tomek: true, with_zbyszek: true });
  ok(full.page === 'full' && ['EWA', 'TOMEK', 'ZBYSZEK', '3/3'].every((x) => full.text.includes(x)) && !full.text.includes('MAGDA'), 'computer: the three who are going, 3/3');
  const end = await c.evaluate(() => { const G = window.__game; G.tick(8); const scene = G.scene; G.tick(5); const choice = G.choice; G.choose(0); G.tick(2.72); const gone = G.office.note, lit = G.office.cig; let dark = 0, t = 0; for (; t < 30 && G.office; t += 0.25) { G.tick(0.25); if (G.office?.fade > 0.98) dark += 0.25; } return { scene, choice, gone, lit, dark, street: !G.office && !!G.street, note: G.sceneFlags.note, up: document.body.className }; });
  ok(end.scene === 'office_note' && end.choice?.length === 2 && end.gone === 'gone' && end.lit === 0 && end.dark >= 10 && end.dark <= 15 && end.street && end.note === 'taken', `office: the cigarette put out, the note taken, ${end.dark} s of darkness, the street (${JSON.stringify(end)})`);
  await noErrors(c);
});

// ---------- v0.12: the street and the fence ----------
// what has to be said, word for word (docs/ulica/ULICA-I-PLOT.md ch. 5 and 6), for each of the four crews with other answers, ways in and speeds
const S = PL.scenes, SAY = {
  snow: { q: S.street_snow.q, ...S.street_snow.a }, light: { q: S.street_lighter.q, a: [S.street_lighter.thanks, S.street_lighter.smell] }, boss: { q: S.street_boss.q, ...S.street_boss.a },
  self: S.street_self.q, forced: S.street_self.forced.tomek, corner: { q: S.street_corner.q, ...S.street_corner.a }, hotel: [S.street_hotel.here, S.street_hotel.sure],
  back: { q: S.street_back.q, a: [S.street_back.fired_a, S.street_back.hour_a, S.street_back.home_a] },
};
const MINE = { light: ['give', 'quit'].map((k) => `nowak: ${S.street_lighter[k]}`), back: ['fired', 'hour', 'home'].map((k) => `nowak: ${S.street_back[k]}`), way: ['over', 'cut', 'back'].map((k) => `nowak: ${S.fence_gate[k]}`) }; // what you pick you say
const talks = (snow, light, li, boss, self, corner, sure, back, ba, forced) => [[snow[0], SAY.snow.q], [snow[1], SAY.snow[snow[1]]], [light, SAY.light.q], [light, SAY.light.a[li]], [boss[0], SAY.boss.q], [boss[1], SAY.boss[boss[1]]], [self, SAY.self[self]], ...(forced ? [[self, SAY.forced]] : []), [corner[0], SAY.corner.q], [corner[1], SAY.corner[corner[1]]], ['nowak', SAY.hotel[0]], [sure, SAY.hotel[1]], [back, SAY.back.q], [back, SAY.back.a[ba]]].map(([w, t]) => `${w}: ${t}`)
  .flatMap((l) => (l.endsWith(SAY.light.a[li]) ? [MINE.light[li], l] : l.endsWith(SAY.back.a[ba]) ? [MINE.back[ba], l] : [l]));
const LOST = ['snow', 'boss', 'corner'].flatMap((k) => Object.values(SAY[k])), CHAT = Object.values(SAY.boss); // these may be dropped by somebody who runs; and since v0.20.5 (the plan takes its place) by somebody who walks without ever stopping
[
  { team: CREWS[0], run: false, li: 0, ba: 0, way: 0, want: talks(['magda', 'tomek'], 'magda', 0, ['tomek', 'magda'], 'ewa', ['magda', 'tomek'], 'tomek', 'magda', 0), fence: [`magda: ${S.fence_a.cut}`, `tomek: ${S.fence_a.show}`, `magda: ${S.fence_a.fine}`], flags: { lighter: 'shared', turn_back: 'honest', entry: 'A', hurt: 'magda' } },
  { team: CREWS[1], run: false, li: 1, ba: 1, way: 1, want: talks(['magda', 'ewa'], 'zbyszek', 1, ['ewa', 'magda'], 'ewa', ['magda', 'zbyszek'], 'zbyszek', 'magda', 1), fence: [], flags: { lighter: 'lied', turn_back: 'promise', entry: 'B' } },
  { team: CREWS[2], run: true, li: 0, ba: 2, way: 0, want: talks(['zbyszek', 'tomek'], 'zbyszek', 0, ['tomek', 'zbyszek'], 'ewa', ['tomek', 'zbyszek'], 'tomek', 'ewa', 2), fence: [`ewa: ${S.fence_a.cut}`, `zbyszek: ${S.fence_a.show}`, `ewa: ${S.fence_a.fine}`, `zbyszek: ${S.fence_a.lift}`], flags: { lighter: 'shared', turn_back: 'human', entry: 'A', hurt: 'ewa' } },
  { team: CREWS[3], run: false, li: 1, ba: 2, way: 2, forced: true, want: talks(['magda', 'tomek'], 'zbyszek', 1, ['tomek', 'magda'], 'tomek', ['magda', 'zbyszek'], 'tomek', 'magda', 2, true), fence: [`magda: ${S.fence_c.ask}`, `zbyszek: ${S.fence_c.locked}`], flags: { lighter: 'lied', turn_back: 'human', entry: 'C' } },
].map((x) => { // v0.20.5: the plan, between the lighter and the small talk. Nobody may miss it, however fast they run
  const has = (...ids) => ids.find((id) => x.team.includes(id)), own = has('zbyszek', 'magda'), P = S.street_plan, Q = S.street_plan2;
  const plan = [['nowak', P.cams], [own, P.four[own]], [has('tomek', 'ewa'), P.why], ['nowak', P.power], ['nowak', Q.radios], [own, Q.ghosts]].map(([w, t]) => `${w}: ${t}`), want = [...x.want];
  want.splice(want.findIndex((l) => l.endsWith(SAY.boss.q)), 0, ...plan); return { ...x, want };
}).map((x) => { const has = (...ids) => ids.find((id) => x.team.includes(id)), G = S.fence_gate; return { ...x, fence: [`${has('magda', 'tomek')}: ${G.shut}`, `${has('ewa', 'tomek')}: ${G.top}`, `${has('zbyszek', 'tomek')}: ${G.mesh}`, `${has('magda', 'tomek')}: ${G.rear}`, MINE.way[x.way], ...x.fence] }; }).forEach(({ team, run, li, ba, way, forced, want, fence, flags }) => suite('street ' + team.join(' '), async () => {
  const p = await open('phone-street-' + team.join('-'), 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(({ team, run, li, ba, way, forced }) => {
    const G = window.__game, bad = {}, note = (k, v) => { (bad[k] ??= []).length < 3 && bad[k].push(v); }, close = {}; let calls = 0, turned = 0, look = null;
    G.debugPanel(false); G.pause(true);
    if (forced) G.setFlag('tomek', 'forced');
    G.toStreet(0, team);
    const walk = window.__street({ run, answers: { street_lighter: li, street_back: ba, fence_gate: way }, each: () => {
      const s = G.street, q = G.pos(); if (!s) return;
      const on = G.streetParts().map, road = s.where === 'road', busy = /^fence_/.test(G.scene || '');
      if (!['street', 'way_in'].includes(G.task?.id) || !G.task.at) note('no task', s.way);
      if (on.heightAt(1, Math.floor(q.x), Math.floor(q.z)) === null && !s.fence.on) note('off the road', [q.x, q.z]);
      s.crew.forEach((c, i) => {
        if (![c.x, c.z, c.yaw].every(Number.isFinite)) note('lost', c.id);
        if (on.heightAt(1, Math.floor(c.x), Math.floor(c.z)) === null && !busy && !c.zone) note('walks off the road', [c.id, c.x, c.z]);
        if (Math.hypot(c.x - q.x, c.z - q.z) < 0.55 && !busy && !c.zone) note('walks into you', [c.id, s.way]);
        if (Math.hypot(c.x - q.x, c.z - q.z) > (c.id === s.bag.who ? 11 : 9) && road && !busy) /* whoever has the bag has to pick it up from the snow first */ note('far away', [c.id, s.way, Math.hypot(c.x - q.x, c.z - q.z)]);
        for (const b of s.crew.slice(i + 1)) if (Math.hypot(c.x - b.x, c.z - b.z) < 0.4 && !busy && !c.zone && !b.zone) note('walk into each other', [c.id, b.id, s.way]);
      });
      const b = s.bag, h = s.crew.find((c) => c.id === b.who); if (!b.seen || !b.who || (h && Math.hypot(h.x - b.x, h.z - b.z) > 1.1)) note('the bag is not in its one place', [b.who, s.way, G.scene]); if (!road && !s.fence.on && !G.scene && h?.id !== (s.crew.find((c) => c.id === 'zbyszek') || s.crew.find((c) => c.id === 'magda')).id && s.leaving) note('the bag is with somebody else', b.who);
      if (s.light > 0 && road && !busy) note('a flashlight on the street', s.way);
      if (s.quiet > 0 && (G.subtitle || G.radio.busy)) note('somebody talks at the window', s.way);
      if (s.way < 60 && s.veil.hall + s.veil.shape < 2) note('the hotel shows before the corner', s.way);
      if (s.veil.shape < 1 && s.veil.hall > 0.65) note('the hotel before the burnt hall', s.way);
    } });
    return { ...walk, bad, flags: G.sceneFlags, hotel: !G.street && !G.office, zone: G.zone(), scene: G.scene, dark: G.dark, light: G.streetParts().on, clock: G.clock };
  }, { team, run, li, ba, way, forced });
  const said = r.said.map((l) => l.split('|')[1]), road = said.slice(0, said.length - fence.length), missing = want.filter((w) => !said.includes(w));
  ok(run ? missing.every((m) => LOST.includes(m.split(': ')[1])) && road.join() === want.filter((w) => road.includes(w)).join() : road.join('\n') === want.filter((w) => road.includes(w) || !CHAT.includes(w.split(': ')[1])).join('\n'), `street ${team}${run ? ', running' : ''}: everything is said word for word, in order${run ? `, only small talk is lost (${missing.length})` : ''} ${run ? '' : missing}${road.join() === want.join() ? '' : ' | ' + road.join(' / ')}`);
  ok(said.slice(said.length - fence.length).join() === fence.join() || !fence.length, `fence ${flags.entry}: ${fence.join(' ') || 'nobody says a word'} (${said.slice(-fence.length)})`);
  ok(Object.entries(flags).every(([k, v]) => r.flags[k] === v) && (flags.hurt || !r.flags.hurt), `street ${team}: flags ${['lighter', 'turn_back', 'entry', 'hurt'].map((k) => k + '=' + r.flags[k]).join(', ')}`);
  ok(!Object.keys(r.bad).length, `street ${team}: nobody walks into anybody, off the road or gets lost, there is always a task, silence at the window ${JSON.stringify(r.bad)}`);
  ok(r.hotel && r.zone && r.dark > 0.9 && Math.abs(r.clock - T.night.start * 3600) < 60 && r.seconds < (run ? 180 : 240), `street ${team}: through the front door into the hotel after ${Math.round(r.seconds)} s, out of the dark (${r.dark.toFixed(2)}, ${r.zone})`);
  await noErrors(p);
}));

// the crew walks like people: nobody runs at the gate, each stops at their own moment, close to you and out of the way; the T lights up once; the lighter comes back
suite('street gate', async () => {
  const p = await open('phone-street-gate', 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, S = G.streetParts(), ready = S.ready, out = { teams: [], ways: [] };
    G.debugPanel(false); G.pause(true);
    const dt = 1 / 30, watch = (n, inp, seen, from0 = 0) => { let top = 0, jump = 0; let was = G.street.crew.map((c) => [c.x, c.z]), v0 = null; for (let i = 0; i < n; i++) { G.tick(dt, inp(i)); const now = G.street.crew.map((c) => [c.x, c.z]), v = now.map(([x, z], k) => Math.hypot(x - was[k][0], z - was[k][1]) / dt); if (!from0 || G.street.way > from0) top = Math.max(top, ...v); if (v0) jump = Math.max(jump, ...v.map((q, k) => Math.abs(q - v0[k]) / dt)); v0 = v; was = now; seen?.(i * dt, v); } return { top: +top.toFixed(2), jump: +jump.toFixed(1) }; };
    for (const team of [['ewa', 'magda', 'tomek'], ['ewa', 'magda', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['magda', 'tomek', 'zbyszek']]) {
      G.toStreet(94, team); S.ready = () => false; G.tick(4); const stops = [0, 0, 0], see = (t, v) => v.forEach((q, k) => { if (q > 0.15) stops[k] = t; });
      const w = watch(660, () => ({ moveY: G.street.way < 114 ? 1 : 0 }), see, 101); S.ready = ready; let still = 0; for (; still < 12 && G.scene !== 'fence_gate'; still += dt) G.tick(dt); const q = G.pos(), crew = G.street.crew, far = crew.map((c) => +Math.hypot(c.x - q.x, c.z - q.z).toFixed(1));
      const between = (c, x, z) => { const ax = x - q.x, az = z - q.z, k = ((c.x - q.x) * ax + (c.z - q.z) * az) / (ax * ax + az * az); return k > 0 && k < 1 && Math.hypot(q.x + ax * k - c.x, q.z + az * k - c.z) < 0.4; };
      out.teams.push({ team: team.map((t) => t[0]).join(''), ...w, far, stops: stops.map((t) => +t.toFixed(1)), hides: crew.filter((c) => [[29.9, 56], [31.5, 56], [33.1, 56], [25.6, 56.6], [27, 56.6], [28.5, 56.6]].some(([x, z]) => between(c, x, z))).map((c) => c.id), apart: Math.min(...crew.flatMap((c, i) => crew.slice(i + 1).map((b) => Math.hypot(c.x - b.x, c.z - b.z)))) });
    }
    // the player stops, turns back, runs, goes sideways: on the road and at the gate
    for (const [name, from, inp] of [['stops', 100, (i) => ({ moveY: i < 150 ? 1 : 0 })], ['stops and goes', 98, (i) => ({ moveY: i % 120 < 60 ? 1 : 0 })], ['back', 108, (i) => ({ moveY: i < 90 ? 1 : i < 240 ? -1 : 0 })], ['sideways', 104, (i) => ({ moveX: i % 200 < 100 ? 1 : -1 })], ['road sideways', 70, (i) => ({ moveX: i % 200 < 100 ? 1 : -1, moveY: 0.6 })], ['road back', 75, (i) => ({ moveY: i < 90 ? 1 : i < 200 ? -1 : 1 })], ['runs up', 88, (i) => ({ moveY: G.street.way < 114 ? 1 : 0, run: true })], ['road runs', 64, (i) => ({ moveY: i < 160 ? 1 : 0, run: true })]]) {
      G.toStreet(from, ['ewa', 'magda', 'tomek']); S.ready = () => false; G.tick(4); let atGate = 0; const w = watch(420, inp, (t, v) => { if (G.street.way > 106) atGate = Math.max(atGate, ...v); }); out.ways.push([name, w.top, w.jump, +atGate.toFixed(2)]);
    }
    S.ready = ready;
    // the letter: only when you look, for a second, once; after a loaded cassette never again. And whoever does not look, misses it
    const letter = (look) => { let lit = 0, times = 0, was = false, said = ''; for (let i = 0; i < 420 && G.scene === 'fence_gate'; i++) { if (look && G.street.sign === 1) { const q = G.pos(); G.teleport(q.x, q.z, -0.24, 0.55, q.f); } G.tick(dt); const on = G.street.sign === 2; if (on) { lit += dt; if (G.subtitle) said = G.subtitle; } if (on && !was) times++; was = on; } return { lit: +lit.toFixed(2), times, said, sign: G.street.sign }; };
    const gate = () => { G.toStreet(104); for (let i = 0; i < 300 && G.scene !== 'fence_gate'; i++) G.tick(dt, { moveY: 1 }); G.teleport(31, 59, 0, 0, G.pos().f); };
    // you stand exactly where somebody would like to stand: the scene goes on all the same
    gate(); { const q = G.pos(); G.teleport(30.2, 59.9, q.yaw, 0, q.f); } let wait = 0; for (; wait < 25 && !G.choice; wait += dt) G.tick(dt); out.blocked = +wait.toFixed(1);
    G.toStreet(24, ['ewa', 'magda', 'tomek']); out.chat = []; for (let i = 0; i < 3600 && G.street.way < 60; i++) { G.tick(dt, G.street.way < 38 || G.scenesDone.includes('street_boss') ? { moveY: 1 } : {}); if (G.scene === 'street_boss' && G.subtitle && !out.chat.includes(G.subtitle)) out.chat.push(G.subtitle); } // whoever stops on the way hears them talk about the boss
    gate(); out.seen = letter(true); G.save(2); G.forget(); G.load(2); G.tick(0.1); out.again = [G.scene, letter(true)]; gate(); out.missed = letter(false);
    // the lighter: from your hand into theirs and back, a flame between; you stand meanwhile and may look round; the cigarette is smoked and lies in the snow before the corner
    out.fire = ['ewa magda tomek', 'ewa tomek zbyszek'].map((t) => {
      const go = (ans, run) => { G.toStreet(8, t.split(' ')); for (let i = 0; i < 400 && !(G.choice && G.scene === 'street_lighter'); i++) G.tick(dt, { moveY: 1, run }); G.choose(ans); };
      go(1); let nothing = true; for (let i = 0; i < 300; i++) { G.tick(dt); const f = G.street.fire; nothing &&= !f.on && !f.hand && !f.lighter && !f.shown; }
      go(0, true); const seq = []; let flame = 0, moved = 0, secs = 0, turned = 0, gone = 0; for (let i = 0; i < 900; i++) { const q = G.pos(), f0 = G.street.fire; G.tick(dt, { moveY: 1, lookX: 0.002 }); const f = G.street.fire, e = G.pos(); if (seq.length && !f.on) break; if (!f.on) continue; secs += dt; if (f.t > 0) { moved += Math.hypot(e.x - q.x, e.z - q.z); turned += Math.abs(e.yaw - q.yaw); } if (seq.at(-1) !== f.holder) seq.push(f.holder); if (f.flame > 0.5) flame += dt; if (f0.shown && !f.shown) gone++; }
      const after = G.street.fire, bad = []; G.save(2); const early = JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')).data.street.cig; for (let i = 0; i < 400 && (G.scene === 'street_lighter' || G.radio.busy); i++) G.tick(dt); G.save(2); G.forget(); G.load(2); G.tick(dt); const kept = G.street.fire.cig; let shown = G.street.fire.shown, fell = 0; S.ready = () => false; for (let i = 0; i < 1300 && G.street.way < 58; i++) { G.tick(dt, { moveY: 1 }); const f = G.street.fire; if (!f.shown) bad.push(i); if (f.cig === 'snow' && !fell) fell = G.street.way; } S.ready = ready;
      return { t, nothing, seq: seq.join('>'), flame: +flame.toFixed(2), moved: +moved.toFixed(2), secs: +secs.toFixed(1), turned: +turned.toFixed(2), gone, after: [after.hand, after.lighter, after.cig], early, kept, shown, bad: bad.length, fell: +fell.toFixed(1) };
    });
    return out;
  });
  if (process.env.VERBOSE) console.log(JSON.stringify(r, null, 1));
  for (const t of r.teams) { ok(t.top <= 1.42 && t.jump < 6, `gate ${t.team}: they walk up, nobody runs (${t.top} m/s, ${t.jump} m/s²)`); ok(t.far.every((d) => d >= 1.9 && d <= 5.3) && t.apart > 0.8 && !t.hides.length && new Set(t.stops).size === 3, `gate ${t.team}: a loose group ${t.far} m from you, not before the gate or the candles ${t.hides}, each stops at their own moment (${t.stops} s)`); }
  ok(r.ways.every(([n, top, jump, g]) => g <= (/runs up/.test(n) ? 1.65 : 1.42) && jump < 9 && (/run/.test(n) || top <= 1.75)), `street: whatever you do, only your run makes them run, never at the gate ${JSON.stringify(r.ways)}`);
  ok(r.chat.length >= 2, `street: whoever stops on the way hears the talk about the boss (${r.chat})`);
  ok(r.blocked <= 8, `gate: at most 8 s until you choose, also when you stand in somebody's place (${r.blocked} s)`);
  ok(r.seen.times === 1 && r.seen.lit > 0.9 && r.seen.lit < 1.3 && r.again[0] === 'fence_gate' && r.again[1].times === 0 && r.missed.times === 0 && r.missed.sign === -1, `the letter lights up once, for whoever looks (${JSON.stringify([r.seen, r.again, r.missed])})`);
  for (const f of r.fire) { ok(f.nothing, `lighter ${f.t}: "I quit": no hand, no lighter, no cigarette`); ok(f.seq === 'me>them>me' && f.flame > 0.9 && f.moved < 0.05 && f.turned > 0.1 && f.secs < 9 && !f.gone && !f.after[0] && !f.after[1], `lighter ${f.t}: from hand to hand and back in ${f.secs} s, you stand and look round (${JSON.stringify(f)})`); ok(f.after[2] === 'hand' && !f.early && f.kept === 'hand' && f.shown && !f.bad && f.fell > 25 && f.fell < 57, `lighter ${f.t}: smoked on the way, also from a cassette, into the snow at ${f.fell} m`); }
  await noErrors(p);
});

// the three ways in, each with the four crews: hands stay on the bars, nobody blacks out, jumps or goes through the wire; everybody ends up inside, by the door
['A', 'B', 'C'].forEach((way, w) => suite('fence ' + way, async () => {
  const p = await open('phone-fence-' + way, 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(([way, w]) => {
    const G = window.__game, dt = 1 / 30, G1 = 67, Z1 = 56, tape = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')); G.debugPanel(false); G.pause(true);
    const choose = (team) => { G.toStreet(104, team); for (let i = 0; i < 1500 && !G.choice; i++) G.tick(dt, { moveY: G.street.way < 114 ? 1 : 0 }); G.choose(w); };
    const runs = [['ewa', 'magda', 'tomek'], ['ewa', 'magda', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['magda', 'tomek', 'zbyszek'], ['ewa', 'tomek', 'zbyszek', 'you stay']].map((all) => { // the last time you stand where you came in until all of them are there
      const team = all.slice(0, 3), stay = all.length > 3; let off = null;
      choose(team); const o = { team: team.map((t) => t[0]).join('') + (stay ? ', you stay' : ''), mine: [], theirs: [], dark: 0, jump: 0, cross: [], my: 0, pass: 0, order: [], said: [], fast: 0, held: 0, calls: 0 }; let t = 0, was = null, me = G.pos(), st = null, line = '', inside = null, land = {};
      for (; t < 150 && G.street; t += dt) {
        const q = G.pos(), s0 = G.street, at = G.task.at, d = Math.atan2(q.x - at.x, q.z - at.z) - q.yaw, turn = Math.atan2(Math.sin(d), Math.cos(d));
        if (inside !== null && (!stay || o.all)) off ??= t; G.tick(dt, inside === null ? { moveY: 1, lookX: G.street.fence.on ? Math.sin(t * 1.3) * 0.01 : 0, lookY: G.street.fence.on ? Math.sin(t) * 0.008 : 0 } : off === null ? {} : { moveY: Math.abs(turn) < 1 ? 1 : 0, lookX: -turn / 10 }); const s = G.street; if (!s) break; const f = s.fence, e = G.pos(); if (f.on && s0.where === s.where) o.turn = Math.max(o.turn || 0, Math.abs(Math.atan2(Math.sin(e.yaw - q.yaw), Math.cos(e.yaw - q.yaw))), Math.abs(e.pitch - q.pitch)); if (inside !== null) { const near = Math.hypot(e.x - 31.5, e.z - 42) < 2.5; if (near && !s.leaving) o.wait = (o.wait || 0) + dt; if (s.leaving && !o.behind) o.behind = s.crew.map((c) => +Math.hypot(c.x - e.x, c.z - e.z).toFixed(1)); }
        if (f.t > 0 || s.where === 'grounds') { o.dark = Math.max(o.dark, inside === null || !s.leaving ? G.dark : 0); o.my = Math.max(o.my, Math.hypot(e.x - me.x, e.z - me.z)); if (f.on && !s.leaving) o.pass += dt; } me = e;
        o.mine.push(...f.mine); o.theirs.push(...f.theirs); if (f.mine.length || f.theirs.length) o.held++;
        if (inside !== null) for (const c of G.streetParts().crewOf()) if (!c.busy && !c.zone && !c.hands) for (const q of ['L', 'R']) { const b = c.fig.bones['shin' + q].rotation; o.knee = Math.max(o.knee || 0, Math.abs(b.y), Math.abs(b.z)); }
        if (was && was.where === s.where || (was && s.where === 'grounds')) s.crew.forEach((c, i) => { const b = was.crew[i], v = Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z); o.jump = Math.max(o.jump, v); if (!c.act) o.fast = Math.max(o.fast, Math.hypot(c.x - b.x, c.z - b.z) / dt);
          if (b.x > G1 !== c.x > G1) o.cross.push([c.id, 'east', +c.z.toFixed(2), +c.y.toFixed(2)]); if (b.z >= Z1 !== c.z >= Z1 && c.x < G1) o.cross.push([c.id, 'south', +c.x.toFixed(2), +c.y.toFixed(2)]); });
        if (!st || st.wires !== f.wires) o.order.push('wire' + f.wires); if (st?.picks && !f.picks) land.out = t; if (st && !st.fall && f.fall) land.fell = t; if (st && f.blood !== st.blood) o.order.push('blood' + f.blood); if (st && !st.cutters && f.cutters) o.order.push('cutters'); st = f; was = s;
        const now = G.subtitle; if (now && now !== line) { o.said.push(now); o.order.push('say'); } line = now; if (inside === null && s.where === 'grounds') { inside = t; o.way0 = s.crew.filter((c) => c.zone).length; o.outside = s.crew.filter((c) => (way === 'A' ? c.z > Z1 : c.x > G1)).length; } if (inside !== null && !o.all && s.crew.every((c) => !c.zone)) o.all = +(t - inside).toFixed(1);
      }
      const most = (a) => (a.length ? Math.max(...a) : 0); return { ...o, mine: [o.mine.length, most(o.mine)], theirs: [o.theirs.length, most(o.theirs)], jump: +o.jump.toFixed(3), my: +o.my.toFixed(3), fast: +o.fast.toFixed(2), pass: +o.pass.toFixed(1), inside: +inside?.toFixed(1), walk: +(t - off).toFixed(1), slip: land.fell && +(land.fell - land.out).toFixed(2), trace: st && [st.cut, st.bend, st.ajar, st.fall, st.blood], hotel: !G.street, entry: G.sceneFlags.entry, hurt: G.sceneFlags.hurt || null };
    });
    // a cassette from the middle of it: you stand at the gate again and it begins from the beginning, once
    const saves = [0.2, 0.5, 0.8, 1.004, 1.1].map((part) => { choose(['magda', 'tomek', 'zbyszek']); let t = 0; for (; t < runs[3].inside * part || (part < 1 && t < 0.2); t += dt) G.tick(dt); const early = part < 1 || /^fence_[abc]$/.test(G.scene); G.save(2); const kept = localStorage.getItem('noc-otwarcia.tape.2'), s = tape().data.street; G.toHotel(); localStorage.setItem('noc-otwarcia.tape.2', kept); G.forget(); G.load(2); G.tick(dt); const q = G.pos(), f = G.street.fence, ok = !early ? s.where === 'grounds' && G.street.crew.every((c) => !c.zone && (c.z < Z1 && c.x < G1)) : s.where === 'road' && G.street.where === 'road' && !f.blood && !f.cut && !f.fall && !f.ajar && Math.hypot(q.x - 31, q.z - 59) < 6; const said = window.__street({ max: 200 }).said.length; return [part, ok, !G.street, G.sceneFlags.entry, said]; });
    return { runs, saves };
  }, [way, w]);
  if (process.env.VERBOSE) console.log(JSON.stringify(r, null, 1));
  const LONGEST = { A: 27, B: 20, C: 28 }[way];
  for (const t of r.runs) {
    ok(t.hotel && t.entry === way && t.outside > 0 && (t.all ?? 0) < 30 && t.walk < 45 && (t.wait || 0) < 4 && Math.max(...t.behind) < 20, `fence ${way} ${t.team}: inside after ${t.inside} s, the others ${t.all ?? 'just before the door,'} s later, on foot to the door in ${t.walk} s, there you wait ${(t.wait || 0).toFixed(1)} s, they are ${t.behind} m behind`);
    ok(!t.dark && t.inside < LONGEST && t.pass >= 3 && t.pass <= 6.8 && t.my < 0.16 && t.turn < 0.09, `fence ${way} ${t.team}: your own passage takes ${t.pass} s, without a black screen (${t.dark}), a jump (${t.my} m) or a jerk (${t.turn?.toFixed(3)} rad), also when you look round`);
    ok(t.jump < 0.24 && t.fast < 1.9 && (t.knee || 0) < 0.01, `fence ${way} ${t.team}: nobody appears, runs or walks on with twisted knees (${t.jump} m in a frame, ${t.fast} m/s)`);
    ok(new Set(t.cross.map((c) => c[0])).size === t.cross.length && (t.cross.length === 3 || !/stay/.test(t.team)) && t.cross.every(([, side, at, y]) => (way === 'A' ? side === 'south' && y > 1.3 && at > 30 && at < 32.6 : side === 'east' && (way === 'B' ? at > 26.2 && at < 27.4 : at > 38.2 && at < 39.4))), `fence ${way} ${t.team}: all three go through the way that has been opened ${JSON.stringify(t.cross)}`);
    if (way === 'A') ok(t.mine[0] > 60 && t.theirs[0] > 200 && t.mine[1] <= 0.05 && t.theirs[1] <= 0.05 && t.order.join() === `wire0,say,say,bloodtrue,say,say,say${/z/.test(t.team) ? ',say' : ''}` && t.hurt && t.hurt !== 'zbyszek', `fence A ${t.team}: hands on the bars (yours ${t.mine[1]} m, theirs ${t.theirs[1]} m), first the cut, then the words (${t.order})`);
    if (way === 'B') ok(t.order.join() === 'wire0,say,say,cutters,wire1,wire2,wire3,wire4,wire5,wire7' && t.trace[0] === 1 && t.trace[1] === 1, `fence B ${t.team}: wire after wire, from the bottom up (${t.order})`);
    if (way === 'C') ok(t.slip > 0.5 && t.slip < 2 && t.said.length === (/m/.test(t.team) ? 4 : 3) && t.trace[2] === 1 && t.trace[3] === 1, `fence C ${t.team}: the lock gives ${t.slip} s after the wires have left it`);
  }
  ok(r.saves.every((s) => s[1] && s[2] && s[3] === way), `fence ${way}: from a cassette it begins again at the gate, once, and leads inside ${JSON.stringify(r.saves)}`);
  await noErrors(p);
}));

suite('street edges', async () => {
  const p = await open('phone-street-edges', 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, out = {}, S = G.streetParts(), ready = S.ready;
    G.debugPanel(false); G.pause(true);
    // standing still: the talk that has begun ends, then nobody starts another, nobody walks away or back and forth
    G.toStreet(0); G.tick(30); const a = G.street.crew.map((c) => [c.x, c.z]), way = G.street.way; G.tick(40); const b = G.street.crew.map((c) => [c.x, c.z]);
    out.stand = { same: a.every(([x, z], i) => Math.hypot(x - b[i][0], z - b[i][1]) < 0.4), scene: G.scene, silent: !G.radio.busy, near: Math.max(...b.map(([x, z]) => Math.hypot(x - G.pos().x, z - G.pos().z))), way };
    // going back: they wait, they do not run after you
    G.toStreet(30); G.tick(3); { const q = G.pos(); G.teleport(q.x, q.z, 0, 0, q.f); } let most = 0; for (let i = 0; i < 100; i++) { G.tick(0.1, { moveY: 1 }); most = Math.max(most, ...G.street.crew.map((c) => c.gait)); } out.back = most;
    // off the road in every direction, from everywhere: stopped at the edge, never stuck, never off it
    out.edge = [];
    for (const from of [0, 8, 20, 33, 47, 58, 62, 75, 90, 104, 112]) for (let k = 0; k < 8; k++) {
      G.toStreet(from); S.ready = () => false; const y = (k / 8) * Math.PI * 2, q = G.pos(); G.teleport(q.x, q.z, y, 0, q.f); G.tick(6, { moveY: 1, run: true });
      const e = G.pos(); if (S.map.heightAt(1, Math.floor(e.x), Math.floor(e.z)) === null) out.edge.push(['off', from, k]);
const gap = () => Math.hypot(G.task.at.x - G.pos().x, G.task.at.z - G.pos().z), g0 = gap(), from0 = G.street.way; let t = 0; window.__street({ run: true, till: () => gap() < 5 || (t += 0.1) > 6 }); if (gap() > Math.max(5, g0 - 4) && G.street.way < from0 + 4) out.edge.push(['stuck', from, k, g0, gap(), G.pos().x, G.pos().z]);
         }
    S.ready = ready; return out;
  });
  ok(r.stand.same && !r.stand.scene && r.stand.silent && r.stand.near < 6, `street: whoever stands still is waited for (${JSON.stringify(r.stand)})`);
  ok(r.back < 1.7, `street: going back does not set them running (${r.back.toFixed(2)})`);
  ok(!r.edge.length, `street: the edges of the road stop you and never hold you ${JSON.stringify(r.edge.slice(0, 5))}`);
  await noErrors(p);
});

// v0.20.9: through the front door on your own feet; saved with a hand on the knob, or while the others are still coming in: everybody gets inside before the slam. Without the recordings the game goes on
suite('front door', async () => {
  const p = await open('phone-front-door', 844, 390, true); await p.route('**/sfx/*.mp3', (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: 'broken' }));
  await startGame(p, true, false, true);
  const r = await p.evaluate(() => {
    const G = window.__game, dt = 1 / 30, out = []; G.debugPanel(false); G.pause(true);
    for (const at of [null, 'knob', 'dark', 0.5, 1.5, 2.5]) {
      G.toStreet(104, ['ewa', 'magda', 'zbyszek']); window.__street({ answers: { fence_gate: 1 }, till: () => G.street?.leaving });
      const again = () => { G.save(2); const kept = localStorage.getItem('noc-otwarcia.tape.2'); G.toHotel(); localStorage.setItem('noc-otwarcia.tape.2', kept); G.forget(); G.load(2); };
      let t = 0; if (at === 'knob') { G.tick(1); again(); } if (at === 'dark') { G.tick(2.4); again(); }
      for (; t < 20 && G.street; t += dt) G.tick(dt); const walked = t; if (typeof at === 'number') { G.tick(at); again(); }
      let slam = 0; for (; slam < 30 && G.sceneFlags.front !== false; slam += dt) { const q = G.pos(); G.tick(dt, { moveY: q.z > 34 ? 1 : 0, lookX: q.yaw / 10 }); }
      out.push([at, +walked.toFixed(1), !G.street, +slam.toFixed(1), G.sceneFlags.front === false && G.crew.every((c) => c.visible && c.z < 39.5), !!G.hall.carried.seen]);
    }
    return out;
  });
  ok(r.every(([, w, hotel, slam, all, bag]) => w < 5 && hotel && slam < 12 && all && bag), `front door: a few seconds, everybody is inside before it slams, also from a cassette ${JSON.stringify(r)}`);
  await noErrors(p);
});

suite('street saves', async () => {
  const p = await open('phone-street-saves', 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, out = { mid: [] }, tape = (n) => JSON.parse(localStorage.getItem('noc-otwarcia.tape.' + n)), roads = { street_snow: 0, street_lighter: 9, street_plan: 11, street_plan2: 24, street_boss: 32, street_self: 38, street_corner: 59, street_hotel: 85, street_back: 93, fence_gate: 105 };
    G.debugPanel(false); G.pause(true);
    // saved in the middle of any talk or of any scene at the fence: it begins again from there, in the same place, and goes on to the hotel
    for (const { id } of G.scenes.filter((s) => /^(street|fence)_/.test(s.id))) for (const way of id === 'fence_in' ? [0, 1, 2] : [0]) {
      G.toStreet(roads[id] ?? 104, ['ewa', 'magda', 'tomek']);
      for (let i = 0; i < 700 && G.scene !== id; i++) { G.tick(0.1, G.street.where === 'road' && G.street.way < 110 && !G.street.fence.on && (roads[id] ?? 105) > 104 ? { moveY: 1 } : {}); if (G.choice && G.scene !== id) G.choose(G.scene === 'fence_gate' ? { fence_b: 1, fence_c: 2 }[id] ?? way : 0); if (id === 'fence_in' && G.street.where === 'grounds' && !/^fence_[abc]$/.test(G.scene)) break; }
      if (id !== 'fence_in') G.tick(1.3);
      const was = G.scene, q = G.pos(); G.save(2); const kept = localStorage.getItem('noc-otwarcia.tape.2'); G.toHotel(); const away = !G.street; localStorage.setItem('noc-otwarcia.tape.2', kept); G.forget(); G.load(2); G.tick(0.05);
      const back = G.pos(), same = G.street && (was ? G.scene === was : G.street.where === 'grounds' && G.street.light > 0 && G.street.torches), near = Math.hypot(back.x - q.x, back.z - q.z);
      const w = window.__street({ max: 240 });
      out.mid.push([id + (way || ''), away && same && (near < 0.3 || /^fence_[abc]/.test(id)) && !G.street && !!G.sceneFlags.entry, G.sceneFlags.entry, Math.round(w.seconds)]);
    }
    // autosaves: at the start, behind the corner, on the grounds
    G.toStreet(0); out.auto = [tape(2).data.street?.where, tape(2).info.clock]; { const q = G.pos(); G.teleport(q.x, 57, q.yaw, 0, q.f); } G.tick(0.5); for (let i = 0; i < 60 && !G.street.corner; i++) { G.teleport(-28.5 + i * 0.2, 61, -Math.PI / 2, 0, 1); G.tick(0.2); } out.auto.push(tape(2).data.street.corner);
    // the window happens once, by itself: he draws the curtain, the light goes out, nobody turns the view
    G.toStreet(47, ['ewa', 'magda', 'tomek']); const S = G.streetParts(); G.tick(4); const yaw0 = G.pos().yaw, log = []; let sub = ''; for (let i = 0; i < 130; i++) { G.tick(0.1, { moveY: G.street.way < 50 ? 1 : 0 }); const s = G.street; log.push([s.window, +s.curtain.toFixed(2), s.lit > 0.2, s.person]); if (s.quiet > 0) sub += G.subtitle; }
    out.window = { states: [...new Set(log.map((l) => l[0]))].join(), first: log[0], mid: log.find((l) => l[1] > 1.5 && l[2]) || null, end: log.at(-1), turned: G.pos().yaw - yaw0, sub }; G.save(2); G.load(2); out.window.again = G.street.window;
    // cassettes from before the street: in the hotel nothing changes, one from the end of the office goes on to the street
    G.toHotel(); G.teleport(43.5, 34.5); G.save(2); const s = tape(2); out.had = s.data.street; delete s.data.street; G.toStreet(20); localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify(s)); G.forget(); G.load(2); const h = G.pos(); out.old = !G.street && Math.abs(h.x - 43.5) < 0.1;
    G.toOffice('office_end'); G.save(2); const e = tape(2); delete e.data.street; localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify(e)); G.forget(); G.load(2); G.tick(20); out.end = !!G.street;
    // a broken one: back at the start of the street, not a crash
    G.save(2); const x = tape(2); x.data.street = { x: 'a', where: 7, entry: 5 }; localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify(x)); G.forget(); G.load(2); G.tick(0.1); out.broken = G.street?.where === 'road' && Number.isFinite(G.pos().x);
    // in and out again and again: nothing stays in the memory of the graphics card, no sound goes on
    const frame = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))), mem = []; for (let i = 0; i < 7; i++) { G.toStreet([0, 64, 110][i % 3]); G.tick(1); await frame(); G.toHotel(); G.tick(0.2); await frame(); const m = G.stats(); mem.push([m.geometries, m.textures, G.programs]); } out.mem = mem; out.jobs = G.stats().jobs;
    return out;
  });
  ok(r.mid.every((m) => m[1]) && r.mid.length === 16, `street: saved in the middle of any scene it goes on from there to the hotel (${r.mid.map(([id, g, e, t]) => `${id}${g ? '' : ' FAIL'} ${e} ${t}s`).join(', ')})`);
  ok(r.auto[0] === 'road' && /^20:4/.test(r.auto[1]) && r.auto[2] === true, `street: saved by itself at the start and behind the corner (${r.auto})`);
  ok(r.window.states === '0,1,2,3' && r.window.first[3] && r.window.mid && !r.window.end[2] && !r.window.end[3] && r.window.turned === 0 && !r.window.sub && r.window.again === 3, `street: somebody in the window draws the curtain, the light goes out; once, without a word, your view stays yours (${JSON.stringify(r.window)})`);
  ok(r.had === null && r.old && r.end && r.broken, `old cassettes: the hotel as it was, the office goes on to the street, a broken one starts the street again (${[r.had, r.old, r.end, r.broken]})`);
  ok(JSON.stringify(r.mem[3]) === JSON.stringify(r.mem[6]), `street: seven times there and back, nothing stays in memory (${JSON.stringify(r.mem)})`);
  // the debug panel: places and crews
  const names = Object.values(PL.debug.street), panel = await p.evaluate((names) => { const G = window.__game, sel = [...document.querySelectorAll('#debug select')].find((s) => s.value === '' && s.options.length === 5); return names.map((n, i) => { sel.selectedIndex = i + 1; [...document.querySelectorAll('#debug .btns button')].find((b) => b.textContent === n).click(); return [Math.round(G.street.way), G.street.crew.map((c) => c.id).join('+')]; }); }, names);
  ok(panel.join(' ') === '1,ewa+magda+tomek 64,ewa+magda+zbyszek 110,ewa+tomek+zbyszek', `debug: the street, the corner, the gate and the crew (${panel.join(' ')})`);
  // the pictures: draw calls on the way, on a real screen
  await p.evaluate(() => { document.querySelector('#debug').style.display = 'none'; });
  for (const [i, m] of [0, 30, 48, 70, 88, 112].entries()) { await p.evaluate((m) => { const G = window.__game; G.toStreet(m, ['ewa', 'magda', 'tomek']); G.tick(4); }, m); await shot(p, `phone-street-${i + 1}-${m}m`); }
  await noErrors(p);
});

// ---------- v0.11: a new tape, the prologue, and all of Act I with each of the four crews ----------
[
  { team: CREWS[0], calls: ['tomek', 'ewa', 'magda'], answers: { office_boss: 0, office_call_tomek: 1, office_call_ewa: 0, office_call_magda: 0, office_note: 0 }, phone: true, flags: { boss: 'loyal', wife_call: 'answered', tomek: 'forced', ewa_child: 'your_idea', trust_magda: 'doubt', note: 'taken' } },
  { team: CREWS[1], calls: ['pawel', 'tomek', 'zbyszek', 'ewa', 'magda'], answers: { office_boss: 1, office_call_tomek: 0, office_call_zbyszek: 0, office_call_ewa: 1, office_call_magda: 1, office_note: 1 }, phone: false, flags: { boss: 'cold', wife_call: 'ignored', tomek: 'let_go', asked_zbyszek: true, ewa_child: 'her_idea', trust_magda: 'trust', note: 'left' } },
  { team: CREWS[2], calls: ['zbyszek', 'tomek', 'ewa'], answers: { office_boss: 2, office_call_tomek: 1, office_call_zbyszek: 1, office_note: 0 }, phone: true, flags: { boss: 'silent', wife_call: 'answered', tomek: 'forced', asked_zbyszek: false, note: 'taken' } },
  { team: CREWS[3], calls: ['magda', 'pawel', 'zbyszek', 'tomek'], answers: { office_boss: 0, office_call_tomek: 1, office_note: 1 }, phone: false, flags: { boss: 'loyal', wife_call: 'ignored', tomek: 'forced', asked_zbyszek: true, note: 'left' } },
].forEach(({ team, calls, answers, phone, flags }) => suite('crew ' + team.join(' '), async () => {
  const p = await open('phone-crew-' + team.join('-'), 844, 390, true), who = cast(withCrew(team));
  await startGame(p, true, false, true);
  const r = await p.evaluate(({ calls, answers, phone }) => {
    const G = window.__game, office = new Set(), said = new Set(), idle = {}, hear = (set) => { const x = document.querySelector('#subs b')?.textContent.replace(/[📻: ]/gu, ''); if (x) set.add(x); };
    G.debugPanel(false); G.pause(true);
    const log = window.__course(), seconds = window.__office({ calls, answers, phone, each: () => hear(office) }) + window.__street({ answers }).seconds, flags = G.sceneFlags, crew = Object.fromEntries(G.crew.map((c) => [c.role, c.who])), clock = G.clock;
    G.save(2); G.load(2); const loaded = JSON.stringify(G.sceneFlags) === JSON.stringify(flags) && G.crew.every((c) => crew[c.role] === c.who);
    G.tick(1.5, { moveY: 1 }); G.tick(20); const each = () => { hear(said); window.__talk(); };
    const order = window.__tasks(each, 40, __half);
    let waited = 0; for (; waited < 400 && !__half(); waited += 0.5) { G.tick(0.5); each(); }
    return { seconds, flags, crew, clock, loaded, office: [...office], said: [...said], order, ended: __half(), waited, kept: G.sceneFlags, log };
  }, { calls, answers, phone });
  writeFileSync(`screenshots/przebieg-${team.join('-')}.txt`, r.log.join('\n'));
  const named = Object.entries(flags).filter(([k, v]) => r.flags[k] !== v || r.kept[k] !== v).map(([k]) => k + '=' + r.flags[k]);
  ok(!named.length && r.loaded && JSON.stringify(r.crew) === JSON.stringify(who) && Math.abs(r.clock - T.night.start * 3600) < 60, `crew ${team}: from a new tape to the hotel in ${Math.round(r.seconds)} s of play; the flags of the prologue are in the hotel, also after loading (${JSON.stringify(r.crew)}) ${named}`);
  const nobody = r.office.filter((n) => !Object.values(PL.names).some((x) => x.replace(/ /g, '') === n));
  ok(r.office.length > 3 && !nobody.length, `crew ${team}: in the office and on the way only people speak (${r.office}) ${nobody}`);
  const others = r.said.filter((n) => ![...team.map((id) => PL.crew[id].kto), PL.names.ty, PL.names.nowak, PL.names.child].includes(n));
  ok(!others.length && team.every((id) => r.said.includes(PL.crew[id].kto)), `crew ${team}: in the hotel only they speak (${r.said})`);
  ok(r.ended && !r.order.some((o) => /: /.test(o)) && r.order.includes('cable') && r.order.includes('song') && r.order.includes('leave'), `crew ${team}: all of Act I can be played to its end (${r.order.length} tasks, ${r.order.slice(-1)})`);
  // everything of the hotel that is not in Act I: every scene and message by itself, with other answers
  const all = await p.evaluate(({ messages, team }) => {
    const G = window.__game, stuck = [], said = new Set(), hear = () => { const x = document.querySelector('#subs b')?.textContent.replace(/[📻: ]/gu, ''); if (x) said.add(x); };
    G.toOffice('office_calm'); G.load(2);
    // everybody at work already (the entrance hall itself: suites 'hall …'); not the cassette: it saves by itself in between
    const d = G.snapshot(); Object.assign(d.scenes.flags, { front: false, door_done: true, tape_out: true, spray_done: true, cellar: team[0], entrance: true, packed: true }); d.scenes.done.push('arrive', 'enter_hall', 'door_leave', 'window_plan', 'hall_talk', 'tape', 'spray_no', 'split'); d.scenes.current = null; d.tasks = null; d.hall = null;
    const start = JSON.stringify(d), again = () => { if (G.ended) G.stay(); G.restoreSnapshot(JSON.parse(start)); };
    again(); G.tick(1); G.drain();
    const run = (id, a) => { let t = 0; for (; t < 240 && (G.scene || G.radio.busy || G.radio.ask); t += 0.25) { G.tick(0.25); hear(); if (G.computer) break; window.__talk(a); const w = G.waits; if (w) for (const k in w) G.setFlag(k, w[k]); if (document.querySelector('#choices [data-hand]')) G.action('hand'); } if (t >= 240) stuck.push(id + '/' + a); };
    for (const a of [1, 2]) for (const { id } of G.scenes.filter((s) => !/^(office|street|fence|door|spray)_|^(arrive|enter_hall|window_plan|hall_talk|tape|split)$/.test(s.id))) { again(); G.tick(0.5); if (id === 'lift_empty') G.teleport(39.5, 21.5, -Math.PI / 2, 0, 1); if (['knock', 'push_back'].includes(id)) G.teleport(8.4, 25.7, 0, 0, 0); if (id === 'photo') G.teleport(33.3, 10.5, -Math.PI / 2, -0.4, 0); G.startScene(id); run(id, a); }
    for (const a of [0, 1]) for (const id of messages) { again(); G.tick(0.2); G.say(id, true); run(id, a); }
    return { stuck, said: [...said], idle: ['idle1', 'idle2', 'idle3', 'idle4'].filter((id) => { again(); return G.say(id, true); }) };
  }, { messages: Object.keys(RADIO), team });
  const own = { idle1: 'magda', idle2: 'ewa', idle3: 'tomek', idle4: 'zbyszek' };
  ok(!all.stuck.length && !all.said.some((n) => ![...team.map((id) => PL.crew[id].kto), PL.names.ty, PL.names.nowak, PL.names.child].includes(n)), `crew ${team}: no scene and no message gets stuck, nobody else speaks (${all.said}) ${all.stuck}`);
  ok(all.idle.join() === Object.keys(own).filter((k) => team.includes(own[k])).join(), `crew ${team}: their own lives only from themselves (${all.idle})`);
  await noErrors(p);
}));

// ---------- v0.8: the hotel in the game: doors by flags, floors, saves, what is drawn (own night) ----------
suite('hotel', async () => {
  const h = await open('phone-hotel', 844, 390, true);
  await startGame(h, true);
  await nightUnderWay(h);
  // doors: shut at the start, opened by the flag of the same name, kept on the cassette
  const d = await h.evaluate(() => {
    const G = window.__game, L = G.level, pass = () => Object.fromEntries(Object.entries(G.doors).map(([k, v]) => [k, v.passable])), at = (c) => L.find(c)[0];
    const push = (name, x, z, f, yaw) => { G.teleport(x, z, yaw, 0, f); return G.tick(3, { moveY: 1 }); };
    const night = G.snapshot(), start = pass(), front = G.doors.front.open;
    const B = at('B'), N = at('N');
    const shut = { balcony: push('b', B.x + 0.5, B.z + 1.5, 2, 0).z > B.z + 1, wardrobe: push('n', N.x + 1.5, N.z + 1.5, 0, 0).z > N.z + 1 };
    for (const k of ['gates', 'balcony', 'wardrobe']) G.setFlag(k, true);
    G.tick(4);
    const open = pass();
    const through = { balcony: push('b', B.x + 0.5, B.z + 1.5, 2, 0).z < B.z, wardrobe: push('n', N.x + 1.5, N.z + 1.5, 0, 0).z < N.z };
    const saved = G.snapshot();
    G.restoreSnapshot(night); G.tick(0.1); const back = pass();
    G.restoreSnapshot(saved); const again = Object.fromEntries(Object.entries(G.doors).map(([k, v]) => [k, v.passable && v.angle > 0.5])); // at once, no swinging
    G.restoreSnapshot(night);
    // the lift is shut: walking into it from the hall
    const L0 = L.find('L').find((t) => t.f === 1);
    const lift = L0 ? push('l', L0.x - 0.5, L0.z + 0.5, 1, -Math.PI / 2).x < L0.x : false;
    G.setFlag('front', false); G.tick(1); const slam = G.doors.front.open;
    G.restoreSnapshot(night);
    return { start, front, shut, open, through, back, again, lift, slam, frontAgain: G.doors.front.open };
  });
  ok(!d.start.gates && !d.start.balcony && !d.start.wardrobe && !d.front && d.shut.balcony && d.shut.wardrobe, `doors: gates, balcony and wardrobe are shut at the start, so is the front door since it slammed (${JSON.stringify(d.start)})`);
  ok(d.open.gates && d.open.balcony && d.open.wardrobe && d.through.balcony && d.through.wardrobe, 'doors: the flags open them and the player walks through');
  ok(!d.back.gates && !d.back.wardrobe && d.again.gates && d.again.balcony && d.again.wardrobe, 'doors: a cassette remembers which are open');
  ok(d.lift && !d.slam && !d.frontAgain, 'the lift is shut; the front door stays shut, also after loading');
  // every room: a save keeps the floor, and only what can be seen is drawn (< 100 draw calls everywhere, all doors open)
  const rooms = await h.evaluate(async () => {
    const G = window.__game, frame = (k = 2) => new Promise((done) => { const f = () => (--k > 0 ? requestAnimationFrame(f) : done()); requestAnimationFrame(f); });
    for (const k of ['entrance', 'gates', 'balcony', 'wardrobe']) G.setFlag(k, true);
    G.tick(4);
    const lost = [], out = [];
    const places = [...G.level.rooms, { name: 'main stairs', x: 26.5, z: 26.5, f: 1 }, { name: 'upper main stairs', x: 36.5, z: 25.5, f: 2 }, { name: 'service stairs', x: 16, z: 28.5, f: 1 }];
    for (const r of places) {
      G.teleport(r.x, r.z, 1, 0.1, r.f);
      const a = G.pos(), s = G.snapshot();
      G.to('Hol', 0); G.restoreSnapshot(JSON.parse(JSON.stringify(s)));
      const b = G.pos();
      if (['x', 'y', 'z', 'f', 'yaw', 'pitch'].some((k) => Math.abs(a[k] - b[k]) > 1e-6) || a.f !== r.f) lost.push(r.name);
      let calls = 0, tris = 0;
      for (let k = 0; k < 4; k++) { G.teleport(r.x, r.z, (k * Math.PI) / 2 + 0.4, 0, r.f); await frame(3); const c = G.stats(); calls = Math.max(calls, c.calls); tris = Math.max(tris, c.triangles); }
      out.push({ name: r.name, calls, tris, visible: G.visible() });
    }
    return { lost, out };
  });
  const top = [...rooms.out].sort((a, b) => b.calls - a.calls)[0], seen = (n) => rooms.out.find((o) => o.name === n).visible.join();
  maxCalls = Math.max(maxCalls, top.calls);
  ok(!rooms.lost.length, `save and load on every floor and halfway up the stairs: the same place (${rooms.out.length} places)${rooms.lost.length ? ' — lost: ' + rooms.lost : ''}`);
  ok(top.calls < 100, `draw calls in every room, looking 4 ways: at most ${top.calls} (${top.name}), ${(Math.max(...rooms.out.map((o) => o.tris)) / 1000).toFixed(1)}k triangles`);
  ok(!seen('Bunkier').includes('ground') && !seen('Kuchnia').includes('cellar') && !seen('Kuchnia').includes('attic') && ['ground', 'floor1', 'floor2'].every((k) => seen('Hol').includes(k)) && seen('Klatka: parter').includes('cellar') && seen('Klatka: parter').includes('attic') && !seen('Strych').includes('ballroom') && !seen('Pokój 101').includes('cellar') && seen('Sala balowa').includes('ballroom'), `only what can be seen is drawn (bunker: ${seen('Bunkier')}; kitchen: ${seen('Kuchnia')}; attic: ${seen('Strych')}; ballroom: ${seen('Sala balowa')})`);
  // the arrow on other floors: towards the next stairs, with "up" / "down"
  const ar = await h.evaluate(() => {
    const G = window.__game, L = G.level, run = (n) => 'A/\\'.includes(L.at(n.f, Math.floor(n.x), Math.floor(n.z))), out = [];
    G.drain(); G.tick(11);
    for (const [from, spot] of [['Hol', 'upstairs'], ['Kuchnia', 'upstairs'], ['Kotłownia', 'bell'], ['Strych', 'bell'], ['Galeria: piętro 2', 'bell'], ['Pokój 103', 'bell'], ['Galeria: piętro 1', 'bell'], ['Bunkier', 'upstairs']]) {
      const r = L.rooms.find((o) => o.name === from);
      G.setTask('test_' + from, spot); { const w = L.route(r, G.task.at)[2]; G.teleport(r.x, r.z, Math.atan2(r.x - w.x, r.z - w.z) + 2, 0, r.f); } G.tick(1.2); // the way is behind you, to the side
      const a = G.task.arrow, p = G.pos(), way = L.route(p, G.task.at), off = way.slice(0, way.findIndex(run) + 1).filter((n) => L.lineOfSight({ ...p, y: p.y + 1.6 }, { ...n, y: n.y + 1.2 })).map((n) => { const dx = n.x - p.x, dz = n.z - p.z, want = (Math.atan2(dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw), -dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)) * 180) / Math.PI; return a ? Math.abs((((a.angle - want) % 360) + 540) % 360 - 180) : 999; });
      out.push({ from, way: a?.way, off: Math.round(Math.min(...off)) }); // off = degrees beside the way to the stairs, the part of it you can see
    }
    // at the foot of a flight, looking at it: "up"; halfway up nothing, until you turn away; at the top the label goes away
    G.setTask('test_up', 'upstairs'); const flight = L.route({ x: 31.5, z: 33.5, f: 1 }, G.task.at).find(run); G.teleport(flight.x, flight.z + 1.6, 0, 0, 1); G.tick(0.6); const foot = G.task.arrow?.way;
    G.teleport(26.5, 26.5, 0, 0, 1); G.tick(0.6); const on = G.task.arrow; G.teleport(26.5, 26.5, 2.2, 0, 1); G.tick(1); const mid = foot && !on && G.task.arrow?.way;
    G.teleport(33.5, 34.5, 0, 0, 2); G.tick(0.6); const there = G.task.arrow?.way;
    G.doneTask('test_up');
    return { out, mid, there };
  });
  const UP = ['Hol', 'Kuchnia', 'Kotłownia', 'Bunkier'], wrong = ar.out.filter((o) => o.off > 15 || o.way !== (UP.includes(o.from) ? PL.tasks.up : PL.tasks.down));
  ok(!wrong.length && ar.mid === PL.tasks.up && ar.there === '', `the arrow to another floor points at the next stairs and says "${PL.tasks.up}" / "${PL.tasks.down}" (8 places, and halfway up)${wrong.length ? ' — ' + JSON.stringify(wrong) : ''} ${JSON.stringify([ar.mid, ar.there])}`);
  // scenes and rooms know the floor: on the gallery above the hall nothing of the hall starts
  const z = await h.evaluate(() => {
    const G = window.__game;
    G.restoreSnapshot({ ...G.snapshot(), scenes: { flags: { door_done: true, front: false, entrance: true }, done: [], current: null } });
    G.teleport(24.5, 35.5, 0, 0, 2); G.tick(3); // floor 1, over the window of the hall
    const up = { zone: G.zone(), scene: G.scene, done: G.scenesDone };
    G.teleport(25.5, 34.5, 0); G.tick(0.3);
    return { up, down: { zone: G.zone(), scene: G.scene } };
  });
  ok(z.up.zone === 'Galeria: piętro 1' && z.up.scene !== 'window_plan' && !z.up.done.includes('window_plan') && z.down.zone === 'Hol' && z.down.scene === 'window_plan', `a scene in the hall does not start from the gallery above it (${JSON.stringify(z)})`);
  // from the kitchen into the base without entering the hall: scene 13 opens the gates there, seen on the monitor first
  const k = await h.evaluate(() => {
    const G = window.__game;
    G.drain(); for (const n of ['gates', 'balcony', 'wardrobe']) G.setFlag(n, false);
    G.restoreSnapshot({ ...G.snapshot(), scenes: { flags: { entrance: true, setup: true, computer: true, monitor_on: true, cams_done: true, boiler: true, fire_out: true, gates_due: true }, done: ['hear', 'demo_upstairs', 'setup', 'computer_on', 'program_on', 'cams_online', 'first_unease', 'hall_song', 'paper_seen', 'newspaper', 'paper_call', 'whose_joke', 'window_out', 'boarded_window', 'embers', 'boiler_open', 'cold_furnace'], current: null } });
    G.to('Kuchnia', 0); const before = G.doors.gates.open, zones = new Set(); let early = false;
    const there = window.__walk(G.level.rooms.find((r) => r.name === 'Baza'), { each: () => { zones.add(G.zone()); if (G.zone() !== 'Baza') early ||= G.doors.gates.passable; } });
    G.tick(1); G.sit(); for (let i = 0; i < 12 && G.zone() === 'Baza'; i++) G.tick(1);
    return { there, before: before || early, after: G.doors.gates.open, zones: [...zones] };
  });
  ok(k.there && !k.before && k.after && !k.zones.includes('Hol'), `from the kitchen the player walks straight into the base, and only there scene 13 opens the gates (${JSON.stringify(k)})`);
  // the base looked at while another scene waits for an answer: the scenes of the monitor come after it (no dead end in Act I)
  const late = await h.evaluate(() => {
    const G = window.__game, b = G.sightTargets().base, seen = {};
    for (const n of ['gates', 'balcony', 'wardrobe']) G.setFlag(n, false);
    G.restoreSnapshot({ ...G.snapshot(), sights: seen, scenes: { flags: { entrance: true, front: false }, done: ['arrive', 'window_plan', 'hall_talk'], current: null } });
    G.teleport(31.5, 35, 0); G.startScene('enter_hall'); for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25);
    G.teleport(b.x, b.z - 2, Math.PI, Math.atan2(b.y - 1.6, 2)); G.tick(4);
    const inBase = { seen: 'base' in G.sights, task: G.task?.id, choice: !!G.choice };
    G.teleport(31.5, 30.5, 0); G.choose(1); G.drain(); G.to('Baza', 0); G.tick(4);
    return { inBase, after: G.task?.id };
  });
  ok(late.inBase.seen && late.inBase.choice && late.inBase.task !== 'computer' && late.after === 'computer', `the room looked at while a scene waits for an answer: the task with the computer comes right after it (${JSON.stringify(late)})`);
  // debug panel: pick a floor, tap its map and a room
  const dbg = await h.evaluate(async () => {
    const G = window.__game, sel = document.querySelector('#debug select.floor'), cv = document.querySelector('#debug .tab-tools canvas');
    G.debugPanel(true);
    sel.value = 3; sel.onchange();
    const names = [...document.querySelectorAll('#debug .rooms button')].map((b) => b.textContent);
    const r = cv.getBoundingClientRect(), tap = (x, z) => cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: r.left + (x / G.level.w) * r.width, clientY: r.top + (z / G.level.h) * r.height, bubbles: true }));
    tap(46.5, 36.5); const map = G.pos();
    tap(5.5, 5.5); const wall = G.pos(); // a wall: nothing happens
    [...document.querySelectorAll('#debug .rooms button')].find((b) => b.textContent.includes('201')).click();
    const room = G.zone();
    return { names, map: [map.f, map.x, map.z], wall: wall.x === map.x, room };
  });
  ok(dbg.names.length === 4 && dbg.map.join() === '3,46.5,36.5' && dbg.wall && dbg.room === 'Apartament 201', `debug panel: pick a floor, tap the map or a room to go there (${JSON.stringify(dbg)})`);
  await h.evaluate(() => window.__game.pause(false));
  await frames(h, 30);
  await h.screenshot({ path: 'screenshots/phone-40-debug-floor.png', animations: 'disabled' });
  await h.evaluate(() => { const G = window.__game; G.debugPanel(false); G.pause(true); for (const k of ['gates', 'balcony', 'wardrobe']) G.setFlag(k, true); G.setTask('test_way', 'upstairs'); G.tick(4); });
  await shot(h, 'phone-41-arrow-up', 31.5, 33.5, 40, 33);
  await shot(h, 'phone-42-balcony', 23.4, 12.5, 34, 8, -0.35, 2);
  await shot(h, 'phone-43-tunnel', 8.5, 21.6, 8.5, 12, 0, 0);
  await shot(h, 'phone-44-bunker', 26.5, 8, 36, 13, 0, 0);
  await shot(h, 'phone-45-gates-open', 31.5, 27, 31.5, 8);
  // from the gates, 14 m away: the balloon and the boy draw the eye, more than the green exit behind them; the nearest doll can be told from the dark
  const eye = await h.evaluate(async () => {
    const G = window.__game, canvas = document.querySelector('canvas'), copy = document.createElement('canvas'), W = (copy.width = canvas.width), H = (copy.height = canvas.height), g = copy.getContext('2d', { willReadFrequently: true });
    G.setFlag('gates', true); G.tick(4); G.teleport(31.5, 19.4, 0, 0, 1);
    const tan = Math.tan((62 * Math.PI) / 360), at = (x, y, z) => { const d = 19.4 - z; return [Math.round(W / 2 + ((x - 31.5) / d / tan) * (H / 2)), Math.round(H / 2 - ((y - 1.6) / d / tan) * (H / 2))]; };
    const mean = ([x, y], r) => { const p = g.getImageData(x - r, y - r, r * 2 + 1, r * 2 + 1).data, s = [0, 0, 0]; for (let i = 0; i < p.length; i++) if (i % 4 < 3) s[i % 4] += p[i] / (p.length / 4); return s.map((v) => +v.toFixed(1)); }; // tenths: the walls are at 5 of 255
    const best = {};
    for (let n = 0; n < 25; n++) { // the noise and the rolling band spoil a frame now and then: take the median
      const last = G.rendered;
      await new Promise((done) => { const t = () => (G.rendered > last ? done() : requestAnimationFrame(t)); requestAnimationFrame(t); });
      g.drawImage(canvas, 0, 0);
      for (const [k, p, r] of [['balloon', at(31.38, 3, 5.35), 1], ['boy', at(31.5, 1.65, 5.3), 1], ['door', at(31.95, 2.2, 5.3), 1], ['doll', at(29.4, 0.62, 15.6), 3], ['wall', at(40, 3, 6), 6]]) (best[k] ??= []).push(mean(p, r));
    }
    return Object.fromEntries(Object.entries(best).map(([k, l]) => [k, [0, 1, 2].map((c) => l.map((v) => v[c]).sort((a, b) => a - b)[12])]));
  });
  const lum = ([r, g, b]) => r * 0.3 + g * 0.59 + b * 0.11;
  ok(eye.balloon[0] > 130 && eye.balloon[0] > eye.balloon[1] * 3 && eye.balloon[0] > Math.max(...eye.door) * 2 && lum(eye.boy) > lum(eye.door) * 1.5 && lum(eye.doll) > lum(eye.wall) * 1.5 && lum(eye.wall) < 25, `from the gates: the red balloon and the boy stand out from the green exit, the nearest doll from the dark, the walls stay dark (${JSON.stringify(eye)})`);
  await shot(h, 'phone-46-service-shaft', 20.3, 33.5, 17.5, 26, -0.35, 4);
  await noErrors(h);
});

// ---------- v0.7: Act I with nothing but the tasks: a new night, walk to each target (v0.8: on foot, through doors and rooms), look at it, until the ending ----------
const STORY = ['computer', 'program', 'monitor', 'cams', 'watch', 'cable', 'prints', 'go_up', 'song', 'back_base', 'watch', 'paper', 'crew', 'window2', 'handle', 'fire', 'furnace', 'back_crew', 'ballroom', 'exit', 'leave']; // the tasks of the monitor (v0.9), of the first fright (v0.13.2), of the fear of all of them (v0.13.3) and of the ballroom (v0.14)
suite('act 1', async () => {
  const a1 = await open('phone-act1-tasks', 844, 390, true);
  await startGame(a1, true);
  const r = await a1.evaluate(() => {
    const G = window.__game;
    G.pause(true);
    G.tick(1);
    const first = G.task?.text;
    const log = window.__course(); // the course of the night: screenshots/przebieg.txt
    let heard = null, opened = null, early = false; // heard: was everything in the hall over before the gates opened? opened: where the player was then
    const order = window.__tasks(() => {
      if (G.doors.gates.open && opened === null) { opened = Math.hypot(G.pos().x - 41.5, G.pos().z - 35.5) < 4 ? 'Baza' : G.zone(); heard = ['enter_hall', 'window_plan', 'hall_talk', 'tape', 'split'].every((s) => G.scenesDone.includes(s)) && G.sceneFlags.sign_hall; early = !G.scenesDone.includes('cold_furnace'); }
      window.__talk();
    }, 40, __half);
    const t0 = G.clock, count = Object.keys(G.sights).length, zone = G.zone(), flags = G.sceneFlags;
    let waited = 0;
    for (; waited < 400 && !__half(); waited += 0.5) { G.tick(0.5); window.__talk(); }
    return { log, first, order, count, zone, t0, heard, opened, early, waited, ended: __half(), room: flags.room101, seen: flags.seen_gates_open };
  });
  writeFileSync('screenshots/przebieg.txt', r.log.join('\n')); delete r.log;
  const want = ['enter', 'door', 'ram', 'window', 'bag', 'sign', 'gather', 'radio', 'cellar', 'look:base', ...STORY];
  ok(r.heard === true, `Act I: the door, the window, the bag, the sign and the work come before the gates open, for a player who follows the tasks (${r.heard})`);
  ok(r.first === PL.tasks.enter.text && r.count === 1 && r.order.filter((o, i, all) => o !== all[i - 1]).join() === want.join() && r.zone === 'Hol', `Act I can be walked with the tasks alone: ${r.order.join(' → ')} (${JSON.stringify(r)})`);
  ok(r.opened === 'Baza' && !r.early && !r.seen && r.room === 0.12, `the gates open only when the player is back at the base after the cellar, the tune and the cold furnace; nobody has to watch the tape; room 101 stays ajar (${r.opened})`);
  ok(r.ended && r.waited < 10, `…and a few seconds after leaving the ballroom the first half ends (${r.waited} s)`);
  await noErrors(a1);
});

// ---------- v0.9: the same way, saved and loaded in the middle of every scene of the monitor, with other answers and without rewinding ----------
suite('monitor saves', async () => {
  const ms = await open('phone-monitor-saves', 844, 390, true);
  await startGame(ms, true);
  await nightUnderWay(ms);
  const r = await ms.evaluate(() => {
    const G = window.__game, loaded = [], bad = [];
    let last = null, t = 0;
    G.teleport(44.5, 36.5, Math.PI); G.tick(4); const early = G.doors.gates.open; // in the base before the scenes: the gates stay shut
    const each = () => {
      const s = G.scene;
      if (s !== last) { last = s; t = 0; } else t++;
      if (s && !loaded.includes(s) && t === (s.endsWith('_on') ? 1 : 5)) { // well inside (turning the computer on takes 2 s) the scene
        loaded.push(s);
        const f = JSON.stringify([G.sceneFlags.k1, G.sceneFlags.k3, G.sceneFlags.computer, G.sceneFlags.monitor_on, G.sceneFlags.room101, G.sceneFlags.gates]), sat = G.monitor.sitting;
        G.restoreSnapshot(JSON.parse(JSON.stringify(G.snapshot())));
        if (f !== JSON.stringify([G.sceneFlags.k1, G.sceneFlags.k3, G.sceneFlags.computer, G.sceneFlags.monitor_on, G.sceneFlags.room101, G.sceneFlags.gates])) bad.push(s + ': flags');
        if (G.monitor.sitting) bad.push(s + ': still sitting');
        G.tick(0.2);
        if (sat && G.task && ['monitor', 'cams', 'watch'].includes(G.task.id)) { G.sit(); } // sits down again, as the task says
      }
      window.__talk(1);
    };
    const order = window.__tasks(each, 40, () => G.scenesDone.includes('ballroom_walk'));
    const f = G.sceneFlags;
    return { early, order, loaded, bad, pushed: f.pushed_pietro, room: f.room101, angle: G.doors.room101.angle, count: ['base'].filter((s) => s in G.sights).length, done: G.scenesDone };
  });
  const all = ['computer_on', 'cams_online', 'first_unease', 'k4_snow', 'cable', 'wardrobe_open', 'wardrobe_ask', 'smoke', 'hall_song', 'ballroom_open'];
  ok(!r.early, 'the gates do not open when the player walks into the base before scenes 3–5');
  ok(all.every((s) => r.loaded.includes(s)) && !r.bad.length, `saved and loaded inside every scene of the monitor: ${r.loaded.join(', ')}${r.bad.length ? ' — ' + r.bad : ''}`);
  ok(r.count >= 1 && !r.order.some((o) => o.includes(': ')) && r.done.includes('ballroom_walk'), `…and Act I still goes on to the ballroom (${r.order.join(' → ')})`);
  ok(r.pushed === true && Math.abs(r.angle - 0.12 * 2.9) < 0.01, `the second answer sets pushed_pietro; the door of room 101 stays ajar in the hotel too (${r.angle.toFixed(2)} rad)`);
  // a cassette with the old task to rewind K2: now it is the way to the ballroom; and room 101 can be pushed open
  const s = await ms.evaluate(() => {
    const G = window.__game, d = G.snapshot();
    d.scenes.done = d.scenes.done.filter((x) => !['gates_seen', 'ballroom_walk', 'ballroom_dolls', 'balcony_open'].includes(x)); delete d.scenes.flags.seen_gates_open; delete d.scenes.flags.dolls_seen; delete d.scenes.flags.to_ballroom; d.scenes.current = null; delete d.sights.ballroom; d.clock = 22 * 3600;
    d.tasks = { task: { id: 'rewind', at: 'monitor' } }; d.player = { x: 31.5, z: 24.5, f: 1, yaw: 0, pitch: 0 };
    localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 9, savedAt: 1, info: {}, data: d })); G.forget(); G.load(3); G.tick(0.3); const first = G.task?.id;
    const way = window.__walk({ x: 31.5, z: 16.5, f: 1 }, { each: () => window.__talk() }); for (let i = 0; i < 120 && !G.scenesDone.includes('ballroom_dolls'); i++) { G.tick(0.5); window.__talk(); } const task = G.task?.id;
    G.teleport(7.5, 33, Math.PI / 2, 0, 2); G.tick(0.5); const far = G.doors.room101.passable;
    G.teleport(4.5, 32.6, 0, 0, 2); G.tick(2); const near = G.doors.room101.passable; G.tick(2, { moveY: 1 });
    return { way, first, task, left: G.scenesDone.includes('ballroom_dolls'), far, near, zone: G.zone() };
  });
  ok(s.way && s.first === 'ballroom' && s.left && s.task === 'exit', `an old cassette with the task to rewind goes on into the ballroom (${s.first} → ${s.task})`);
  ok(!s.far && s.near && s.zone === 'Pokój 101', `room 101: ajar until you walk up to it, then it opens and you go in (${JSON.stringify(s)})`);
  await noErrors(ms);
});

// ---------- v0.20.6: "Sprawdź 4 kamery": how long it takes, the wardrobe, the counter after a cassette, whoever does not tap ----------
suite('cameras', async () => {
  const p = await open('phone-cameras', 844, 390, true);
  await startGame(p, true);
  const r = await p.evaluate((crews) => {
    const G = window.__game, out = { runs: [] }, line = (s) => JSON.parse(JSON.stringify(s)); G.debugPanel(false); G.pause(true);
    const begin = (team, cellar) => { G.toHall('cameras', team, { cellar }); for (let i = 0; i < 600 && !G.monitor.sitting; i++) { G.teleport(G.sceneFlags.monitor_on ? 45.3 : 46.4, 38.8, Math.PI, -0.3, 1); G.tick(0.1); if (G.sceneFlags.monitor_on) G.sit(); else if (document.querySelector('#choices [data-hand]')) G.action('hand'); } };
    const play = (answer, tap, each = () => {}, till = () => G.scenesDone.includes('k4_snow')) => { // seconds: from the first camera on
      let t = 0, first = null, pickAt = 0; const at = {}; for (; t < 400 && !till(); t += 0.1) { G.tick(0.1); const f = G.sceneFlags; if (f.k1) first ??= t; if (tap) window.__tap(); if (G.choice) { if ((pickAt += 0.1) > 1) { pickAt = 0; G.choose(typeof answer === 'number' ? Math.min(answer, G.choice.length - 1) : answer(G.choice)); } } else pickAt = 0; each(at, first === null ? 0 : t - first, f); } at.end = first === null ? null : t - first; return at; };
    for (const [n, team] of crews.entries()) for (const cellar of team) {
      begin(team, cellar); const said = []; let last = '', k3 = 0;
      const at = play((n + team.indexOf(cellar)) % 3, true, (a, t, f) => {
        if (G.subtitle !== last) { last = G.subtitle; if (last) said.push(last); }
        if (f.wardrobe || G.doors.wardrobe.angle) a.ajar = t; // never while you look at it live
        if (f.room101 === false) { a.slam ??= t; a.seen ??= G.monitor.one === 2 && G.monitor.states[2] !== undefined; const q = G.crew.find((x) => x.role === 'pietro'); a.past ??= q.x > 5.6 && q.x < 9 && q.f === 2; a.lit ??= f.k4; }
        if (f.calm) a.calm ??= t;
        if (f.k4 === 'snow') a.snow ??= t; for (const i of [1, 2, 3, 4]) if (f['checked_k' + i]) a['c' + i] ??= G.task?.text;
      });
      out.runs.push({ who: team.join('+') + '/' + cellar, k3: Math.round(k3), ...at, down: G.doors.wardrobe.angle, task: G.task?.id, said: said.length, tape: G.monitor.tape.map((c) => c.id).join() });
    }
    // the tape, with the camera still broken: the wardrobe shut, then ajar, then snow
    out.tape = []; G.enlarge(3); G.wind(-1); for (let i = 0; i < 200 && G.monitor.wind; i++) G.tick(0.1); G.wind(0);
    for (let i = 0, last = ''; i < 400 && G.playing('wardrobe_ajar') !== null; i++) { G.tick(0.05); const now = `${G.playing('wardrobe_ajar') > 0.35 && G.monitor.states[3]}`; if (now !== last) out.tape.push(last = now); if (G.playing('wardrobe_ajar') > 0) out.leaf = Math.max(out.leaf || 0, G.playing('wardrobe_ajar') < 1.8 ? 0 : 1); }
    // a cassette after each camera: the counter goes on from there
    out.saves = [1, 2, 3, 4].map((n) => { begin(['ewa', 'magda', 'tomek'], 'magda'); play(0, true, () => {}, () => G.sceneFlags['checked_k' + n]); G.tick(0.3); const was = G.task?.text, d = line(G.snapshot()); G.restoreSnapshot(d); G.tick(0.3); G.sit(); G.tick(0.5); const now = G.task?.text; play(1, true); return [was, now, G.task?.id, G.sceneFlags.k4, !!G.sceneFlags.wardrobe].join('|'); });
    // …and one from the noise just before the slam, and from right after it
    out.mid = []; for (const after of [false, true]) { begin(['ewa', 'magda', 'tomek'], 'magda'); play(0, true, () => {}, () => (after ? G.sceneFlags.room101 === false : G.sceneFlags.k3_past)); G.tick(0.2); const d = line(G.snapshot()); G.restoreSnapshot(d); G.tick(0.3); G.sit(); play(0, true); out.mid.push([d.scenes.current, G.sceneFlags.room101, G.sceneFlags.k4, G.task?.id, G.monitor.tape.length].join()); }
    // …and from after the failure: while they ask who goes down, and right after the answer
    for (const answered of [false, true]) { begin(['ewa', 'magda', 'tomek'], 'magda'); play(0, true, () => {}, () => G.sceneFlags.k4 === 'snow' && G.choice); if (answered) G.choose(1); const d = line(G.snapshot()); G.restoreSnapshot(d); G.tick(0.3); G.sit(); play(1, true); out.mid.push(d.scenes.current + ' ' + G.task?.id); }
    // the door on K3 can still be rewound to, though K4 came on after it
    begin(['ewa', 'magda', 'tomek'], 'magda'); play(0, true); G.enlarge(2); out.door = false; for (let i = 0; i < 3000 && !out.door; i++) { G.wind(-1); G.tick(0.05); G.wind(0); out.door = G.playing('kids_door') !== null; }
    // whoever runs straight to the security room, before the bag: no battery to connect yet, then everything goes on
    G.toHall('split', ['ewa', 'magda', 'tomek']); for (let i = 0; i < 900 && !G.sceneFlags.entrance; i++) { G.tick(0.1); if (G.choice) G.choose(0); } out.early = [!!G.sceneFlags.packed];
    for (let i = 0; i < 1200 && !G.sceneFlags.k1; i++) { if (!G.monitor.sitting) { G.teleport(G.sceneFlags.monitor_on ? 45.3 : 46.4, 38.8, Math.PI, -0.3, 1); if (G.sceneFlags.monitor_on) G.sit(); else if (document.querySelector('#choices [data-hand]')) { out.early.push(!!G.sceneFlags.packed); G.action('hand'); } } G.tick(0.1); } out.early.push(G.sceneFlags.k1);
    // whoever only looks: urged for each camera, and waited for
    begin(['ewa', 'tomek', 'zbyszek'], 'tomek'); const heard = new Set(); let t = 0; for (; t < 60 && !G.sceneFlags.k2; t += 0.1) { G.tick(0.1); if (G.subtitle) heard.add(G.subtitle); } out.idle = [[...heard].some((x) => /Stuknij w obraz/.test(x)), !!G.sceneFlags.k2, G.task?.text];
    // „Zostań jeszcze chwilę”: they have had enough a little later
    begin(['ewa', 'magda', 'tomek'], 'magda'); play((c) => Math.max(0, c.findIndex((x) => /Zostań/.test(x))), true); let enough = 0; for (let i = 0; i < 200 && !enough; i++) { G.tick(0.1); if (/Wystarczy/.test(G.subtitle)) enough = i / 10; } out.enough = enough;
    return out;
  }, CREWS);
  for (const x of r.runs) ok(x.slam >= 18 && x.slam <= 26 && x.snow - x.slam < 0.3 && x.end <= 47 && x.seen && x.past && !x.ajar && x.task === 'cable' && x.tape === 'kids_door,wardrobe_ajar', `cameras ${x.who}: the door slams after ${x.slam?.toFixed(1)} s behind whoever has just passed it, you see it, K4 dead with it, over after ${x.end?.toFixed(0)} s, the wardrobe never ajar live (${JSON.stringify(x)})`);
  ok(r.saves.every((s, i) => { const [was, now, task, k4, open] = s.split('|'); return (i === 2 || (now === was && now.endsWith(`${[1, 3, 0, 2][i]}/4`))) && task === 'cable' && k4 === 'snow' && open === 'false'; }), `cameras: a cassette after each of them: the counter goes on (${r.saves.join(' ; ')})`);
  ok(r.tape.filter((x) => x !== 'false').join() === 'live,snow', `cameras: the tape rewound with K4 still broken: the picture first, then the snow (${r.tape})`);
  ok(r.mid.length === 4 && r.mid.slice(0, 2).every((x) => x === 'first_unease,false,snow,cable,2'), `cameras: a cassette from just before the slam and from right after it: it slams once, and on to the cable (${r.mid.slice(0, 2)})`);
  ok(r.mid.slice(2).every((x) => /^(first_unease|k4_snow) cable$/.test(x)), `cameras: a cassette from after the failure (the question open, answered): goes on to the cable (${r.mid.slice(2)})`);
  ok(r.door, 'cameras: the door on K3 can still be rewound to');
  ok(!r.early[0] && r.early.slice(1, -1).every(Boolean) && r.early.length > 2 && r.early[r.early.length - 1] === 'live', `cameras: whoever is there before the bag waits for it and goes on (${r.early})`);
  ok(r.idle[0] && !r.idle[1] && r.idle[2].endsWith('0/4') && r.enough > 5, `cameras: whoever does not tap is asked to (${r.idle}); "stay a while" ends with "enough" (${r.enough})`);
  await noErrors(p);
});

// ---------- v0.9: what the independent review found: an ignored radio, a late answer, a cassette loaded after the door has moved ----------
suite('monitor detours', async () => {
  const md = await open('phone-monitor-detours', 844, 390, true);
  await startGame(md, true);
  await nightUnderWay(md);
  const r = await md.evaluate((hold) => {
    const G = window.__game, out = {}, fresh = G.snapshot(), hand = () => !document.getElementById('choices').hidden && !!document.querySelector('#choices [data-hand]');
    const begin = (flags, done, sights = [], more = {}) => { const d = JSON.parse(JSON.stringify(fresh)); d.scenes = { flags: { entrance: true, ...flags }, done, current: null }; for (const s of sights) d.sights[s] = d.clock; delete d.monitor; d.tasks = {}; G.restoreSnapshot({ ...d, ...more }); };
    const ALL = ['base'];
    // a line of a scene waits on the radio and nobody ever picks it up: ✋ at the computer must come back
    begin({}, [], ALL);
    G.scenes.find((s) => s.id === 'guestbook').steps = [{ say: 'pietro', line: 'last', radio: true }, { wait: 0.5 }]; G.startScene('guestbook'); for (let i = 0; i < 60 && G.radio.state !== 'signal'; i++) G.tick(0.5); out.waits = [G.scene, G.radio.state].join();
    G.teleport(46.85, 38.6, Math.PI, -0.2); G.tick(45); out.book = [G.scene, G.task?.id, hand()].join();
    // the clock never passes 23:20 while the gates are shut, also inside a scene
    begin({ setup: true, computer: true, monitor_on: true }, ['hear', 'demo_upstairs', 'setup', 'computer_on', 'program_on'], ALL);
    G.setClock(23, 19); G.teleport(45.3, 38.4, Math.PI); G.tick(0.5); G.sit(); let top = 0;
    for (let i = 0; i < 200 && !G.choice; i++) { G.tick(0.5); window.__tap(); top = Math.max(top, G.clock); } out.clock = [!!G.choice, top <= hold * 3600 + 1].join();
    // loaded after the door has moved, and after the gates have opened: the clip stays where it was on the tape
    out.tape = [];
    for (const [scene, flag, id, done] of [['first_unease', 'room101', 'kids_door', []], ['ballroom_open', 'gates', 'gates_open', ['first_unease', 'hall_song', 'paper_seen', 'newspaper', 'whose_joke', 'window_out', 'boarded_window', 'door_hand', 'embers', 'boiler_open', 'cold_furnace']]]) {
      begin({ setup: true, computer: true, monitor_on: true, cams_done: true, k1: 'live', k2: 'live', k3: 'live', k4: 'live', room101: done.length ? 0.12 : 0.6 }, ['hear', 'demo_upstairs', 'setup', 'computer_on', 'program_on', 'cams_online', ...done], ALL);
      G.teleport(45.3, 38.4, Math.PI); G.sit(); if (flag === 'gates') G.setFlag('gates_due', true); else G.startScene(scene); for (let i = 0; i < 100 && !(flag === 'gates' ? G.sceneFlags.gates : G.sceneFlags.room101 === false); i++) G.tick(0.2); G.tick(2);
      const at = G.monitor.tape[0].at; G.restoreSnapshot(JSON.parse(JSON.stringify(G.snapshot()))); const again = G.scene; G.sit(); G.tick(6);
      out.tape.push([id, G.monitor.tape.filter((c) => c.id === id).length, G.monitor.tape[0].at === at].join());
    }
    return out;
  }, T.night.hold);
  ok(r.waits === 'guestbook,signal' && r.book === ',computer,true', `a message of a scene that nobody picks up speaks after ${T.radio.patience} s: the scene ends and ✋ is there (${r.waits} → ${r.book})`);
  ok(r.clock === 'true,true', 'with the gates shut the clock never passes 23:20, not even inside a scene');
  ok(r.tape.join(' ') === 'kids_door,1,true gates_open,1,true', `a cassette loaded after the door (the gates) moved: the tape stays true (${r.tape.join(' ')})`);
  // the keyboard: a pause while ← is held, let go in the pause
  await md.evaluate(() => { const G = window.__game; for (const k of ['k1', 'k2']) G.setFlag(k, 'live'); G.pause(false); if (!G.monitor.sitting) G.sit(); }); await frames(md, 3);
  await md.keyboard.down('ArrowLeft'); await frames(md, 3); const held = await md.evaluate(() => window.__game.monitor.wind);
  await md.evaluate(() => window.__game.action('pause')); await md.keyboard.up('ArrowLeft'); await md.tap('#pause [data-go="resume"]'); await frames(md, 3);
  ok(held === -1 && await md.evaluate(() => window.__game.monitor.wind === 0), 'a pause while ◀◀ is held stops the tape');
  await noErrors(md);
});

// ---------- v0.9: the monitor itself: four pictures, taps, the tape (own night, cameras switched on by hand) ----------
suite('monitor', async () => {
  const m = await open('phone-monitor', 844, 390, true);
  await startGame(m, true);
  await nightUnderWay(m);
  await m.evaluate(() => {
    const G = window.__game;
    for (const f of ['setup', 'computer', 'monitor_on', 'cams_done']) G.setFlag(f, true);
    for (const k of ['k1', 'k2', 'k3', 'k4']) G.setFlag(k, 'live');
    G.setFlag('gates', false);
    const d = G.snapshot(); d.scenes.done.push('setup', 'computer_on', 'program_on', 'cams_online', 'first_unease', 'hall_song', 'paper_seen', 'newspaper', 'whose_joke', 'window_out', 'boarded_window', 'door_hand', 'embers', 'boiler_open', 'cold_furnace', 'ballroom_open', 'hear'); G.restoreSnapshot(d);
    G.crewWalk('pietro', 'k3', 'k3'); G.teleport(45.3, 38.4, Math.PI, -0.1); G.tick(8);
    window.__w = G.monitorPicture(0).w;
    window.__frame = () => new Promise((done) => { const n = G.rendered, f = () => (G.rendered > n ? done() : requestAnimationFrame(f)); requestAnimationFrame(f); });
    window.__pics = async () => { G.redraw(); for (let i = 0; i < 8; i++) { G.tick(0.26); await window.__frame(); } return [0, 1, 2, 3].map((i) => Array.from(G.monitorPicture(i).data)); }; // all four drawn anew
    window.__mean = (d) => [0, 1, 2].map((c) => { let s = 0; for (let i = c; i < d.length; i += 4) s += d[i]; return s / (d.length / 4); });
    // how different two pictures are around the gates (the middle of K2), 0–255
    window.__far = (a, b) => { let s = 0, n = 0; const w = window.__w, k = w / 160; for (let y = 45 * k | 0; y < 80 * k; y++) for (let x = 60 * k | 0; x < 112 * k; x++) { s += Math.abs(a[(y * w + x) * 4 + 1] - b[(y * w + x) * 4 + 1]); n++; } return s / n; };
  });
  // once a second, one at a time, only in the base
  const rate = await m.evaluate(async () => {
    const G = window.__game, sum = (i) => { const d = G.monitorPicture(i).data; let s = 0; for (let k = 0; k < d.length; k += 28) s = (s * 31 + d[k + 1]) % 1e9; return s; };
    await window.__pics();
    G.pause(false);
    const from = G.monitor.shots, t0 = G.clock; let last = from, pics = [0, 1, 2, 3].map(sum), most = 0, wrong = 0, calls = 0;
    while (G.clock - t0 < 50) { // 5 s of play
      await window.__frame();
      const now = G.monitor.shots, next = [0, 1, 2, 3].map(sum), d = now.map((n, i) => n - last[i]);
      most = Math.max(most, d.reduce((a, b) => a + b));
      d.forEach((n, i) => { if ((n > 0) !== (next[i] !== pics[i])) wrong++; });
      calls = Math.max(calls, G.stats().calls);
      last = now; pics = next;
    }
    G.pause(true);
    const drawn = last.map((n, i) => n - from[i]);
    const out = []; // out of the base, and with the monitor off: nothing is drawn
    for (const go of [() => G.to('Hol', 0), () => G.to('Kuchnia', 0), () => { G.to('Baza', Math.PI); G.setFlag('monitor_on', false); G.tick(0.1); }]) { go(); const a = G.monitor.shots.join(); for (let i = 0; i < 6; i++) { G.tick(0.3); await window.__frame(); } out.push(G.monitor.shots.join() === a); }
    G.setFlag('monitor_on', true); G.teleport(45.3, 38.4, Math.PI, -0.1); G.tick(0.1);
    return { drawn, most, wrong, calls, out };
  });
  maxCalls = Math.max(maxCalls, rate.calls);
  ok(rate.drawn.every((n) => n >= 4 && n <= 6) && !rate.wrong, `each camera's picture changes once a second and not in between (${rate.drawn} times in 5 s)`);
  // sitting in front of it: whoever is in the picture moves smoothly, the empty ones are seldom drawn, enlarged = only this one
  const smooth = await m.evaluate(async () => {
    const G = window.__game, out = {};
    const play = async (s) => { const a = G.monitor.shots; let most = 0, was = a, t0 = G.clock; G.pause(false); while (G.clock - t0 < s * 10) { await window.__frame(); const n = G.monitor.shots; most = Math.max(most, n.reduce((x, y, i) => x + y - was[i], 0)); was = n; } G.pause(true); return { n: was.map((x, i) => (x - a[i]) / s), most }; };
    G.sit(); G.tick(0.5); for (let i = 0; i < 6; i++) await window.__frame(); out.lively = G.monitor.lively; out.four = await play(4);
    G.enlarge(3); for (let i = 0; i < 3; i++) await window.__frame(); out.one = await play(2); G.stand(); return out;
  });
  ok(smooth.lively[2] && !smooth.lively[3] && smooth.four.n.every((n, i) => (smooth.lively[i] ? n >= 7.5 && n <= 12 : n <= 0.8)) && smooth.one.n[3] >= 24 && smooth.one.n[3] <= 31 && smooth.one.n.every((n, i) => i === 3 || !n) && smooth.four.most === 1, `in front of the monitor: about ten pictures a second where somebody is, thirty in the enlarged one, the empty ones seldom (${JSON.stringify(smooth)})`);
  ok(rate.most === 1 && rate.calls < 100, `never more than one camera in a frame; the base with the monitor: ${rate.calls} draw calls`);
  ok(rate.out.every(Boolean), `outside the base, or with the monitor off, no camera is drawn (hall, kitchen, off: ${rate.out})`);
  // the pictures: colours, and the hotel as it was after each one; the tape shows the gates shut, "now" shows them open
  const tape = await m.evaluate(async () => {
    const G = window.__game, out = {}, same = async () => { G.redraw(); G.tick(0.26); const a = G.monitor.world, n = G.monitor.shots.join(); await window.__frame(); return n !== G.monitor.shots.join() && a === G.monitor.world; };
    const shut = await window.__pics();
    out.means = shut.map((d) => window.__mean(d).map(Math.round));
    out.standing = [await same(), await same(), await same(), await same()];
    G.sit(); G.record('kids_door'); G.tick(1); G.setFlag('room101', 0.12); G.tick(12);
    G.record('gates_open'); G.tick(3); G.setFlag('gates', 1); G.tick(12);
    const open = await window.__pics(); out.calls = G.stats().calls;
    out.real = [G.doors.gates.angle > 1.6, G.doors.gates.passable];
    G.enlarge(1); G.wind(-1);
    out.winding = [await same(), await same()];
    for (let i = 0; i < 40 && G.monitor.wind; i++) G.tick(0.1);
    const lead = () => { const t = G.snapshot().monitor; return t.tape.at(-1).at - (t.time - G.monitor.back); }; // seconds of the tape before the last thing that happened
    out.back = lead(); G.wind(0);
    const past = (await window.__pics())[1];
    out.sameBack = [await same(), await same(), await same(), await same()];
    out.stays = [G.doors.gates.angle > 1.6, G.doors.gates.passable, G.sceneFlags.gates]; // really they are open all the time
    out.seenEarly = !!G.sceneFlags.seen_gates_open;
    G.tick(12); out.seen = !!G.sceneFlags.seen_gates_open; // played up to its end
    G.wind(1); for (let i = 0; i < 60 && G.monitor.wind; i++) G.tick(0.1); G.wind(0); out.now = G.monitor.back;
    const again = (await window.__pics())[1];
    out.far = { shutOpen: window.__far(shut[1], open[1]), pastShut: window.__far(past, shut[1]), pastOpen: window.__far(past, open[1]), nowOpen: window.__far(again, open[1]) };
    G.tick(80); G.wind(-1); for (let i = 0; i < 200 && G.monitor.wind; i++) G.tick(0.1); out.lead = lead(); G.wind(0); out.stop = G.monitor.back; // much later: back to what happened, farther than T.monitor.back
    G.stand(); out.stood = G.monitor.back; out.room101 = [G.doors.room101.angle, G.sceneFlags.room101];
    G.tick(0.5); await window.__frame(); out.after = [ /* one frame first: the monitor has to be in view */await same(), await same()];
    return out;
  });
  const [c1, ...green] = tape.means;
  ok(green.every(([r, g, b]) => g > 25 && g > r * 1.8 && g > b * 1.8) && c1[0] > 20 && c1[1] < c1[0] * 1.3, `K1 is in colour, K2, K3 and K4 in green night vision (mean colours ${JSON.stringify(tape.means)})`);
  ok([...tape.standing, ...tape.winding, ...tape.sameBack, ...tape.after].every(Boolean), `after a camera is drawn the floors, the flashlight, the light, the doors, the crew and the dolls are as before, also on a rewound tape (${[tape.standing, tape.winding, tape.sameBack, tape.after].join(' | ')})`);
  ok(tape.far.pastShut < tape.far.shutOpen * 0.6 && tape.far.pastOpen > tape.far.shutOpen * 0.7 && tape.far.nowOpen < tape.far.shutOpen * 0.6, `rewound K2 shows the gates shut, "now" shows them open (differences ${JSON.stringify(Object.fromEntries(Object.entries(tape.far).map(([k, v]) => [k, +v.toFixed(1)])))})`);
  ok(tape.real.every(Boolean) && tape.stays.every(Boolean) && tape.now === 0 && tape.stood === 0, 'the gates in the hotel stay open all the time; ▶▶ ends at "now", getting up too');
  ok(!tape.seenEarly && tape.seen && [tape.back, tape.lead].every((s) => Math.abs(s - T.monitor.lead) < 0.2) && tape.stop > T.monitor.back, `◀◀ stops ${T.monitor.lead} s before what happened, also a long time after (${tape.back.toFixed(1)} s, ${tape.lead.toFixed(1)} s before it, ${tape.stop.toFixed(0)} s back); watched to the end = seen`);
  ok(Math.abs(tape.room101[0] - 0.348) < 0.01 && tape.room101[1] === 0.12, 'the door of room 101 stays ajar in the hotel after the tape');
  // a doll put on the tape by a clip can be seen on every camera, on the floor in front of it (scenes 20 and 27 will need it)
  const doll = await m.evaluate(async () => {
    const G = window.__game, out = {}, diff = (p, a, b) => { let n = 0; for (let i = 1; i < p.length; i += 4) if (Math.abs(p[i] - a[i]) > 35 && Math.abs(p[i] - b[i]) > 35) n++; return n; }; // unlike both empty pictures: torn lines shake the edges, a doll stays
    const median3 = async (i) => { const p = []; for (let k = 0; k < 3; k++) p.push((await window.__pics())[i]); return p[0].map((v, k) => [v, p[1][k], p[2][k]].sort((a, b) => a - b)[1]); }; // the middle one of three: the band of noise rolls through only one of them
    G.sit();
    for (const [i, x, z] of [[0, 31.4, 32.5], [1, 31.5, 24.5], [2, 5.5, 33], [3, 5.5, 31.5]]) {
      G.clips.test = { cam: 'k' + (i + 1), seconds: 50, doll: [[0], [32, x, z]] };
      G.record('test'); G.tick(51);
      G.wind(-1); for (let k = 0; k < 80 && G.monitor.wind; k++) G.tick(0.1); G.wind(0); G.tick(8);
      const empty = await median3(i), again = await median3(i), control = await median3(i); G.tick(8);
      const with1 = await median3(i);
      out['k' + (i + 1)] = [diff(control, empty, again), diff(with1, empty, again)];
      G.wind(1); for (let k = 0; k < 80 && G.monitor.wind; k++) G.tick(0.1); G.wind(0);
      window.__dolls = window.__dolls || []; const c = document.createElement('canvas'); c.width = window.__w; c.height = window.__w * 0.75; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(with1), window.__w, window.__w * 0.75), 0, 0); window.__dolls.push(c.toDataURL());
    }
    delete G.clips.test; G.record('test'); /* off the tape too */ G.stand(); return out;
  });
  writeFileSync('screenshots/phone-56-doll-k1.png', Buffer.from((await m.evaluate(() => window.__dolls[0])).split(',')[1], 'base64'));
  ok(Object.values(doll).every(([noise, seen]) => seen > noise + 15), `a doll of a clip shows on each of the four cameras (pixels changed without / with it: ${JSON.stringify(doll)})`);
  // ✋ comes back after the buttons of a choice or of the radio took its place
  const again = await m.evaluate(() => {
    const G = window.__game, c = document.getElementById('choices'), up = () => !c.hidden && !!c.querySelector('[data-hand]');
    G.drain(); G.teleport(45.3, 38.4, Math.PI, -0.1); G.tick(0.3); const first = up();
    G.say('bell'); G.tick(0.3); G.reach(); for (let i = 0; i < 200 && !G.radio.ask; i++) G.tick(0.1);
    const asked = G.radio.ask, hidden = !up();
    G.drain(); G.tick(0.3);
    return { first, asked, hidden, after: up() };
  });
  ok(again.first && again.asked && again.hidden && again.after, `✋ comes back after the radio's buttons (${JSON.stringify(again)})`);
  // on the phone: real taps
  await m.evaluate(() => { const G = window.__game; G.drain(); G.teleport(45.3, 38.4, Math.PI, -0.1); G.tick(0.3); G.pause(false); });
  await frames(m, 50);
  await m.screenshot({ path: 'screenshots/phone-50-monitor-room.png', animations: 'disabled' });
  await m.tap('#choices button');
  await frames(m, 50);
  await m.screenshot({ path: 'screenshots/phone-51-monitor-grid.png', animations: 'disabled' });
  const lay = await m.evaluate(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return { id: e.id || e.className, x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const all = [...document.querySelectorAll('#monitor button:not([hidden]), #top button:not([hidden])')].map(box), glass = box(document.querySelector('#monitor .glass')), hit = (a, b) => a.x < b.r && b.x < a.r && a.y < b.b && b.y < a.b;
    return { small: all.filter((b) => b.w < 48 || b.h < 48).map((b) => b.id), out: all.filter((b) => b.x < 0 || b.y < 0 || b.r > innerWidth || b.b > innerHeight).map((b) => b.id), over: all.flatMap((a, i) => [...all.slice(i + 1), glass].filter((b) => hit(a, b)).map((b) => a.id + '/' + b.id)), glass: [glass.w, glass.h], n: all.length, sitting: window.__game.monitor.sitting };
  });
  ok(lay.sitting && !lay.small.length && !lay.out.length && !lay.over.length && lay.glass[1] > 340, `sitting at 844×390: ${lay.n} buttons of at least 48 px, inside the screen, none over another or over the picture of ${lay.glass.map(Math.round).join('×')} (${JSON.stringify(lay)})`);
  const names = [];
  for (let i = 0; i < 4; i++) {
    await m.tap(`#monitor .f${i}`); await frames(m, 34);
    names.push(await m.evaluate(() => [window.__game.monitor.one, [...document.querySelectorAll('#monitor .f')].filter((f) => !f.hidden).map((f) => f.textContent).join('|')].join(' ')));
    await m.screenshot({ path: `screenshots/phone-52-monitor-k${i + 1}.png`, animations: 'disabled' });
    await m.tap(`#monitor .f${i}`);
  }
  const four = await m.evaluate(() => window.__game.monitor.one);
  ok(four === -1 && names.every((n, i) => n.startsWith(`${i} K${i + 1} `) && /1[45]\.01\.2000 \d\d:\d\d/.test(n)), `a tap enlarges a field, another tap brings back all four; name, date and hour on it (${names.join('; ')})`);
  // two fingers: one holds ◀◀, the other takes the radio and enlarges; the player does not walk
  const multi = await m.evaluate(async () => {
    const G = window.__game, at = (sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const ev = (type, id, [x, y]) => (document.elementFromPoint(x, y) || document.body).dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
    const p = JSON.stringify(G.pos()), b = at('#monitor .back'), radio = at('#btn-radio');
    ev('pointerdown', 21, b); for (let i = 0; i < 5; i++) await window.__frame();
    const mid = G.monitor;
    ev('pointerdown', 22, radio); ev('pointerup', 22, radio); const held = G.radio.held;
    ev('pointerdown', 23, at('#monitor .f1')); ev('pointerup', 23, at('#monitor .f1')); const one = G.monitor.one;
    for (let i = 0; i < 5; i++) await window.__frame();
    const still = G.monitor;
    ev('pointerup', 21, b); await window.__frame(); const end = G.monitor;
    ev('pointerdown', 24, [100, 250]); ev('pointermove', 24, [100, 180]); for (let i = 0; i < 5; i++) await window.__frame(); ev('pointerup', 24, [100, 180]);
    if (G.radio.held) G.reach();
    return { wind: [mid.wind, still.wind, end.wind], back: still.back > mid.back && end.back > 0, held, one, moved: JSON.stringify(G.pos()) !== p };
  });
  ok(multi.wind.join() === '-1,-1,0' && multi.back && multi.held && multi.one === 1 && !multi.moved, `two fingers: ◀◀ keeps rewinding while the other one takes the radio and enlarges K2; nobody walks away from the monitor (${JSON.stringify(multi)})`);
  await m.evaluate(() => { const G = window.__game; G.record('gates_open'); G.pause(true); G.tick(14); G.wind(-1); G.tick(0.2); G.pause(false); });
  await frames(m, 5); await m.screenshot({ path: 'screenshots/phone-53-monitor-rewinding.png', animations: 'disabled' });
  await m.evaluate(() => { const G = window.__game; G.pause(true); for (let i = 0; i < 60 && G.monitor.wind; i++) G.tick(0.1); G.wind(0); G.tick(9); G.pause(false); });
  await frames(m, 40); await m.screenshot({ path: 'screenshots/phone-54-monitor-tape.png', animations: 'disabled' });
  // pause in front of the monitor: the tape waits too
  await m.tap('#btn-pause'); await frames(m, 3);
  const p0 = await m.evaluate(() => [window.__game.state, window.__game.monitor.back, window.__game.monitor.shots.join()].join());
  await m.waitForTimeout(700);
  const p1 = await m.evaluate(() => [window.__game.state, window.__game.monitor.back, window.__game.monitor.shots.join()].join());
  await m.tap('#pause [data-go="resume"]'); await frames(m, 3);
  ok(p0.startsWith('paused') && p0 === p1 && await m.evaluate(() => window.__game.state === 'play' && window.__game.monitor.sitting), 'the pause works in front of the monitor and stops it; after it the player still sits there');
  await m.tap('#monitor .now'); await m.tap('#monitor .up'); await frames(m, 3);
  ok(await m.evaluate(() => { const g = window.__game.monitor; return !g.sitting && g.back === 0 && document.getElementById('monitor').hidden; }), 'WSTAŃ: back on your feet, the tape at "now"');
  // keyboard
  const key = async (k, hold = 0) => { await m.keyboard.down(k); await frames(m, 2 + hold); if (k === 'ArrowRight') for (let i = 0; i < 40 && await m.evaluate(() => window.__game.monitor.back > 0); i++) await frames(m, 5); await m.keyboard.up(k); await frames(m, 2); return m.evaluate(() => { const g = window.__game.monitor; return [g.sitting, g.one, g.back > 0, window.__game.state].join(); }); };
  await m.evaluate(() => { const G = window.__game; G.teleport(45.3, 38.4, Math.PI, -0.1); }); await frames(m, 4);
  const keys = [await key('KeyE'), await key('Digit4'), await key('Digit4'), await key('Digit2'), await key('ArrowLeft', 8), await key('ArrowRight'), await key('Escape')];
  ok(keys.join(' ') === 'true,-1,false,play true,3,false,play true,-1,false,play true,1,false,play true,1,true,play true,1,false,play false,-1,false,play', `keyboard: E sits down, 1–4 cameras, arrows the tape, Esc gets up without a pause (${keys.join(' ')})`);
  // the states of a camera; K2 in the attic; a cassette without anything about the monitor
  const st = await m.evaluate(async () => {
    const G = window.__game; G.pause(true); G.sit();
    const text = (i) => document.querySelectorAll('#monitor .f')[i].textContent, before = (await window.__pics())[1];
    G.setFlag('k1', undefined); G.setFlag('k3', 'snow'); G.setFlag('k4', 'dead'); G.setFlag('k2_attic', true); G.tick(0.1); const n = G.monitor.shots, attic = (await window.__pics())[1], k = G.monitor.shots;
    const out = { off: text(0), attic: text(1), dead: text(3), drawn: k.map((v, i) => v > n[i]), far: window.__far(before, attic), sees: ['k1', 'k2', 'k3', 'k4'].map((c) => !!G.sceneFlags['sees_' + c]) };
    const s = JSON.parse(JSON.stringify(G.snapshot())); G.setFlag('k4', 'live'); G.setFlag('k2_attic', false); G.restoreSnapshot(s); G.tick(0.1);
    out.loaded = [G.sceneFlags.k3, G.sceneFlags.k4, G.sceneFlags.k2_attic, G.monitor.tape.length > 0, G.monitor.sitting].join();
    delete s.monitor; G.restoreSnapshot(s); G.tick(0.1); out.bare = G.monitor.tape.length;
    G.pause(false); return out;
  });
  await m.evaluate(() => window.__game.sit()); await frames(m, 40);
  await m.screenshot({ path: 'screenshots/phone-55-monitor-states.png', animations: 'disabled' });
  ok(st.off.includes(PL.monitor.off) && st.dead.includes(PL.monitor.dead) && st.drawn.join() === 'false,true,true,false' && st.sees.join() === 'false,true,false,false', `states of a camera: no signal, works, snow, dead; the dark ones are not drawn (${JSON.stringify(st)})`);
  ok(st.attic.startsWith(PL.monitor.cams.k2_attic) && st.far > 15, `the flag k2_attic moves camera 2 to the attic (${st.far.toFixed(0)})`);
  ok(st.loaded === 'snow,dead,true,true,false' && st.bare === 0, `the cameras and the tape are on the cassette; one without them loads too (${st.loaded})`);
  await noErrors(m);
});

// ---------- v0.7 review: talks, answers and scenes at the same time (own night) ----------
suite('radio review', async () => {
  const rv = await open('phone-radio-review', 844, 390, true);
  await startGame(rv, true);
  const r = await rv.evaluate(() => {
    const G = window.__game, out = {};
    const until = (cond, s = 60) => { for (let i = 0; i < s * 10 && !cond(); i++) G.tick(0.1); return !!cond(); };
    const labels = () => (document.getElementById('choices').hidden ? [] : [...document.querySelectorAll('#choices button')].map((b) => b.textContent));
    G.pause(true);
    G.toHall('cameras'); G.teleport(31.5, 37.5, 0, 0, 1); G.tick(1); G.drain();
    const night = G.snapshot(); // everybody is at work
    // a question open while a scene with a radio line starts: answering must not lock the game
    G.restoreSnapshot(night);
    const heard = () => { G.say('bell', true); G.tick(0.2); G.pickUp(); until(() => G.radio.ask === 'after', 30); };
    heard();
    G.scenes.find((s) => s.id === 'guestbook').steps = [{ say: 'pietro', line: 'last', radio: true }, { wait: 0.5 }];
    G.startScene('guestbook'); G.tick(3);
    out.openInScene = labels().length;
    G.action('choose1'); G.action('choose0');
    let reply = false;
    out.unlocked = until(() => { reply ||= G.radio.current?.id === 'bell_calm'; if (G.choice) G.choose(0); if (G.radio.state === 'signal') G.pickUp(); return G.scenesDone.includes('guestbook') && !G.scene && !G.radio.talking; }, 90);
    out.reply = reply;
    // no answer in time: the question stays, reaching brings "Odpowiedz" back, also after a save
    G.restoreSnapshot(night);
    heard(); G.tick(20);
    const belt = G.radio.held;
    G.reach(); G.tick(0.1);
    out.kept = { belt, labels: labels().length };
    const s = G.snapshot(); G.restoreSnapshot(s); G.tick(0.3);
    out.afterLoad = { state: G.radio.state, queue: G.radio.queue };
    G.pickUp(); until(() => G.radio.ask === 'after', 30); G.action('choose1'); G.action('choose1'); G.tick(0.1);
    out.answered = G.sceneFlags.bell_lie;
    until(() => !G.radio.busy, 20); G.tick(5);
    G.reach(); G.tick(0.1); out.closed = labels().length; G.reach();
    // answering, then saving during the reply: the message is not repeated
    G.restoreSnapshot(night);
    heard(); G.action('choose1'); G.action('choose0'); G.tick(0.3);
    const d = G.snapshot(); G.restoreSnapshot(d); G.tick(0.3);
    out.noRepeat = { state: G.radio.state, queue: G.radio.queue };
    // an important message does not wait behind one nobody picked up
    G.restoreSnapshot(night);
    G.beat('footsteps', [['pietro', 'a']]); G.beat('midnight', [['baza', 'b'], ['piwnica', 'c']], true); G.beat('wrapUp', [['baza', 'd']], true);
    G.say('footsteps', true); G.tick(1); G.say('midnight', true); G.say('wrapUp', true); G.tick(0.3);
    out.important = []; for (let i = 0; i < 400 && G.radio.current?.id !== 'footsteps_l0' && out.important.length < 3; i++) { const c = G.radio.current?.id; if (c && !out.important.includes(c)) out.important.push(c); G.tick(0.1); }
    // answering while the question is being repeated closes it for good
    G.restoreSnapshot(night);
    heard(); G.action('choose0'); G.tick(0.3); G.reach(); G.reach(); G.action('choose1'); G.action('choose0');
    until(() => !G.radio.busy, 30);
    out.once = { ask: G.radio.ask, open: G.snapshot().radio.open.length };
    // a face-to-face scene ending under the radio's buttons leaves them on the screen
    G.restoreSnapshot(night);
    heard();
    G.scenes.find((s) => s.id === 'guestbook').steps = [{ wait: 0.5 }]; G.startScene('guestbook');
    until(() => !G.scene, 30); G.tick(0.1);
    out.buttons = { ask: G.radio.ask, labels: labels().length };
    G.pause(false);
    return out;
  });
  ok(r.openInScene === 2 && r.unlocked && r.reply, `radio: answering while a scene waits with a radio line does not lock the game (scene ends ${r.unlocked}, reply ${r.reply})`);
  ok(!r.kept.belt && r.kept.labels === 2 && r.answered === false && r.closed === 1, `radio: a question without an answer stays open until answered (${JSON.stringify(r.kept)}, then ${r.closed} button)`);
  ok(r.afterLoad.state === 'signal' && r.afterLoad.queue.join() === 'bell_bell', `radio: the open question signals again after loading (${JSON.stringify(r.afterLoad)})`);
  ok(r.noRepeat.state === 'held' && r.noRepeat.queue.join() === 'bell_me,bell_calm', `radio: a save during the reply does not repeat the message, only what you were saying and the reply (${JSON.stringify(r.noRepeat)})`);
  ok(r.once.ask === null && r.once.open === 0, `radio: a question answered during its repeat does not open again (${JSON.stringify(r.once)})`);
  ok(r.important.join() === 'midnight_l0,midnight_l1,wrapUp_l0', `radio: an important message goes before one nobody picked up (${r.important})`);
  ok(r.buttons.ask === 'after' && r.buttons.labels === 2, `radio: a scene that ends leaves the radio's answer buttons (${JSON.stringify(r.buttons)})`);
  await noErrors(rv);
});

// ---------- v0.13: docs/AKT-1.md word for word: what it says in quotes in ch. 0–7 is in pl.js (no browser) ----------
suite('hall lines', async () => {
  const akt = readFileSync('docs/AKT-1.md', 'utf8'), upTo8 = akt.slice(akt.indexOf('## 0.'), akt.indexOf('## 8.')), words = JSON.stringify(PL);
  const lines = [...upTo8.matchAll(/„([^”]+)”/g)].map((m) => m[1].trim()).concat([...upTo8.matchAll(/\*\*SZEF:\*\* (.+)/g)].map((m) => m[1].trim()));
  const missing = lines.filter((l) => !words.includes(JSON.stringify(l).slice(1, -1).replace(/\.$/, '')) && !/^(Policja milczy…|jeśli tam nic nie ma|z głowy|BRAK SYGNAŁU)/.test(l));
  // the boss says his two lines in several pieces
  ok(lines.length > 25 && missing.every((l) => l.split(/(?<=[.?!]) /).every((s) => words.includes(s))), `AKT-1.md: all ${lines.length} lines of ch. 0–7 are in the game word for word${missing.length ? ' (in pieces: ' + missing.length + ')' : ''} ${missing.filter((l) => !l.split(/(?<=[.?!]) /).every((s) => words.includes(s)))}`);
});

// Play the entrance hall like a player who stands where the task sends them. o: door, paint = which answer (0 yes, 1 no), cellar = who; each() ten times a second. Returns what was said and by whom
const hallPlayer = (page) => page.evaluate(() => {
  const NEAR = { enter: [31.5, 35.5, 0], door: [31.5, 39.3, Math.PI], window: [27.5, 34, 2.6], bag: [35.3, 35, -1.9], sign: [27, 34, 2], gather: [31.5, 35, 0], cellar: [31.5, 35, 0] };
  window.__hall = ({ door = 1, paint = 1, cellar = 0, each, till = () => false, max = 300, go = true, hands = true } = {}) => { // hands = false: nobody taps at the door or takes the walkie-talkie
    const G = window.__game, said = [], asked = [];
    let t = 0, last = '';
    for (; t < max && !till() && !(G.sceneFlags.packed && !G.scene); t += 0.1) {
      const n = go && NEAR[G.task?.id], p = G.pos();
      if (n && Math.hypot(p.x - n[0], p.z - n[1]) > (G.task.id === 'door' ? 0.5 : 2.5)) G.teleport(n[0], n[1], n[2], 0, 1); // the door: close, and face it
      G.tick(0.1); each?.();
      const s = G.subtitle; if (s && s !== last) said.push(s); last = s;
      if (G.scene === 'door_try' && (hands || G.task?.id === 'door') && document.querySelector('#choices [data-hand]')) G.action('hand');
      if (hands && G.scene === 'radio_test' && G.task?.id === 'radio' && G.radio.state !== 'talking') G.action('radio');
      if (G.choice && !till()) { asked.push(G.choice.join('|')); const names = G.choice; G.choose(G.scene === 'enter_hall' ? door : G.scene === 'tape' ? paint : typeof cellar === 'string' ? names.indexOf(cellar) : cellar); }
    }
    return { said, asked, t: Math.round(t), scene: G.scene, task: G.task?.id };
  };
});

// ---------- v0.13: the entrance with each of the four crews: each of the three goes down, both answers at the door and at the can ----------
CREWS.forEach((team) => suite('hall ' + team.join(' '), async () => {
  const p = await open('phone-hall-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  await hallPlayer(p);
  const runs = await p.evaluate(({ team, names }) => {
    const G = window.__game, out = [];
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      const door = i % 2, paint = i === 1 ? 0 : i === 0 ? 1 : 0;
      let radio = 0, low = 0, leaf = 0, gap = 0; const mute = [], bag = [], test = [];
      G.toHall('entrance', team);
      const r = window.__hall({ door, paint, cellar: names[who], each: () => {
        const tried = G.scene === 'radio_test', h = G.hall, q = h.carried, own = team.includes('zbyszek') ? 'zbyszek' : 'magda'; gap = Math.max(gap, h.gap);
        if ((q.seen || (h.form === 'in' && q.who === own) ? 1 : 0) + (h.kept ? 1 : 0) !== 1 || (!G.sceneFlags.bag_down && q.who !== own && !['door_try', 'hall_talk', 'tape'].includes(G.scene))) bag.push([G.scene, q, h.kept]);
        if (tried && G.subtitle.includes('📻')) { if (!test.includes(G.subtitle)) test.push(G.subtitle); }
        if (G.subtitle.includes('📻') && !tried) radio++; const c = G.radio.current; if (c && !tried && c.voice !== (c.who === 'nowak' ? 'face' : 'hall') && !mute.includes(c.id)) mute.push(c.id); if (!G.doors.front.open) leaf = Math.max(leaf, Math.abs(G.doors.front.leaf) * (G.scene === 'door_try')); } });
      const f = { ...G.sceneFlags }, cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who])), sign = G.hall.sign;
      for (let k = 0; k < 900; k++) { G.tick(0.1); if (G.crew.some((q) => q.role === 'piwnica' && q.f === 0)) low = 1; } // everybody walks to their place
      out.push({ who, door, paint, ...r, radio, mute, leaf, gap, bag: bag.slice(0, 2), test, radioOk: f.radio_ok, flags: { door_try: f.door_try, fake_signs: f.fake_signs, cellar: f.cellar, sign: !!f.sign_hall }, cast, sign, front: G.doors.front.open, task: G.task?.id, places: G.crew.map((q) => ({ role: q.role, f: q.f, x: Math.round(q.x), z: Math.round(q.z), visible: q.visible })), done: G.scenesDone });
    }
    return out;
  }, { team, names: Object.fromEntries(team.map((id) => [id, PL.crew[id].kto])) });
  const kto = team.map((id) => PL.crew[id].kto);
  for (const r of runs) {
    const speakers = [...new Set(r.said.map((s) => s.split(':')[0].replace('📻 ', '')))], home = r.said.find((s) => s.includes(PL.scenes.split[r.who])), said = (id, k) => { const l = PL.scenes[id][k]; return r.said.findIndex((s) => (typeof l === 'object' ? Object.values(l) : [l]).some((x) => s.includes(x))); };
    ok(!r.bag.length, `hall ${team}: the bag is always in exactly one place, in its owner's hand until it stands on the counter ${JSON.stringify(r.bag)}`);
    ok(r.door || (['jammed', 'three', 'stuck'].map((k) => said('door_try', k)).every((n, i, a) => n >= 0 && (!i || n > a[i - 1])) && r.gap > 0.1), `hall ${team}: "we have to try and break it open", on three, three blows, it stands ajar for a moment, stuck (${r.gap})`);
    ok(['not_mine', 'calm'].every((k) => said('tape', k) >= 0) && said('tune_talk', 'quick') > said('tape', 'calm') && said('tune_talk', 'foil') > 0, `hall ${team}: the cassette should have been empty; they come back to it afterwards`);
    ok(r.test.length === 3 && r.test[1].includes(PL.scenes.radio_test.yes) && r.radioOk, `hall ${team}: the walkie-talkies tried out over the radio (${r.test})`);
    ok(!r.scene && r.flags.door_try === !r.door && r.flags.fake_signs === !r.paint && r.flags.sign === !r.paint && (r.sign === 1) === !r.paint && r.flags.cellar === r.who && r.cast.piwnica === r.who && !r.front && r.task === 'look:base',
      `hall ${team}: ${r.who} goes to the cellar, the door ${r.door ? 'left' : 'tried'}, ${r.paint ? 'no sign' : 'the sign painted'} (${r.t} s; ${JSON.stringify([r.flags, r.cast, r.task])})`);
    ok(speakers.length >= 3 && speakers.every((n) => kto.includes(n) || n === PL.names.nowak) && !r.radio && home, `hall ${team}: only they speak, face to face, and ${r.who} answers for themselves (${speakers}; "${home}")${r.radio ? ' radio!' : ''}`);
    ok(!r.mute.length && (r.door ? r.leaf === 0 : r.leaf > 0.005), `hall ${team}: every line is heard from whoever says it; the door gives a little under the shoulder and holds (${r.leaf.toFixed(3)} rad) ${r.mute}`);
    const at = Object.fromEntries(r.places.map((q) => [q.role, q]));
    ok(at.piwnica.f === 0 && at.pietro.f === 2 && Math.hypot(at.baza.x - 38.5, at.baza.z - 32.5) < 2 && at.baza.f === 2 && r.places.every((q) => q.visible), `hall ${team}: everybody has really gone to their camera (${JSON.stringify(r.places)})`);
  }
  // all three answers name the three of them
  ok(runs.every((r) => team.every((id) => r.asked.at(-1).includes(PL.crew[id].kto))), `hall ${team}: the choice has their three names (${runs[0].asked.at(-1)})`);
  await noErrors(p);
}));

// ---------- v0.13: saving in every scene of the entrance ----------
suite('hall saves', async () => {
  const p = await open('phone-hall-saves', 844, 390, true);
  await startGame(p, true);
  await hallPlayer(p);
  const r = await p.evaluate(([PL_DOOR, PL_REMIND]) => {
    const G = window.__game, out = {}, tape = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data;
    G.debugPanel(false); G.pause(true);
    // a save in every scene (and one more a few seconds later): goes on to the end
    G.toHall('entrance'); const cuts = []; let seen = {};
    window.__hall({ door: 0, paint: 0, cellar: 0, each: () => { const s = G.scene; if (!s) return; seen[s] = (seen[s] || 0) + 1; if ([3, 30, 60].includes(seen[s])) cuts.push([s, seen[s], G.snapshot()]); } });
    const line = (s) => JSON.parse(JSON.stringify(s));
    out.saves = cuts.map(([s, n, d]) => { G.restoreSnapshot(line(d)); G.tick(0.1); const e = window.__hall({ door: 0, paint: 0, cellar: 0 }); return [s + '@' + n, !!G.sceneFlags.packed && !e.scene && !!G.sceneFlags.sign_hall, e.t]; });
    // saved right after the last stroke: the sign stays as it is, nobody paints it again
    G.toHall('bag'); window.__hall({ paint: 0, till: () => G.sceneFlags.sign_hall }); G.tick(0.2); const dry = line(G.snapshot()); G.restoreSnapshot(dry); let least = 1; const again = window.__hall({ till: () => { least = Math.min(least, G.hall.sign); return G.scene === 'split' && G.choice; } });
    out.sign = [dry.scenes.current, least, again.scene, Math.max(...G.crew.map((q) => Math.hypot(q.x - 31, q.z - 32))) < 4];
    // saved while the first of them is still walking away with the bag
    G.toHall('split'); window.__hall({ till: () => G.sceneFlags.entrance }); G.tick(6); const w = line(G.snapshot()); G.restoreSnapshot(w); for (let i = 0; i < 600 && !G.sceneFlags.packed; i++) G.tick(0.1); out.bag = !!G.sceneFlags.packed;
    // a cassette from before v0.20.5: the bag stood on the counter all the time; and one from the way there
    G.toHall('split'); const o = line(G.snapshot()); for (const k of ['bag_down', 'radio_ok']) delete o.scenes.flags[k]; o.scenes.done = o.scenes.done.filter((x) => !['tune_talk', 'radio_test'].includes(x)); G.restoreSnapshot(o); G.tick(0.1); out.old = [G.hall.carried.who]; out.old.push(!!window.__hall({ cellar: 1 }) && !!G.sceneFlags.packed);
    G.toHall('bag'); const o2 = line(G.snapshot()); G.restoreSnapshot(o2); G.tick(0.1); out.old.push(G.hall.carried.who, !!window.__hall({ cellar: 1 }) && !!G.sceneFlags.packed);
    // nobody taps at all: they urge you, finish it themselves and go on after the walkie-talkies
    G.toHall('entrance'); let push = 0, wait = 0; const idle = window.__hall({ door: 0, paint: 1, hands: false, max: 400, each: () => { if (G.task?.id === 'ram') push += 0.1; if (G.task?.id === 'radio') wait += 0.1; } }); out.idle = { packed: !!G.sceneFlags.packed, push: Math.round(push), wait: Math.round(wait), said: ['hurry', 'again', 'once'].filter((k) => idle.said.some((x) => x.includes(PL_DOOR[k]))).length, remind: idle.said.some((x) => x.includes(PL_REMIND)), ok: G.sceneFlags.radio_ok ?? null };
    // you pull at the door and run: you stay with them, nobody drags you through a wall
    G.toHall('entrance'); let far = 0, was = null; window.__hall({ door: 0, till: () => G.task?.id === 'door' }); G.teleport(31.5, 39.3, Math.PI, 0, 1); G.tick(0.1); G.action('hand');
    for (let i = 0; i < 80; i++) { const a = G.pos(); G.tick(0.1, { moveY: -1, run: true }); const b = G.pos(); far = Math.max(far, Math.hypot(b.x - 31.5, b.z - 40)); if (G.hall.holding) was = Math.max(was || 0, Math.hypot(b.x - a.x, b.z - a.z)); } out.run = [+far.toFixed(1), was && +was.toFixed(2)];
    // the can goes back into the pocket after the painting too
    G.toHall('bag'); let held = false; window.__hall({ paint: 0, each: () => { held ||= G.hall.can; }, till: () => G.sceneFlags.sign_hall }); G.tick(0.3); out.can = [held, G.hall.can];
    // the walkie-talkie: a tap while they are still asking is the answer; a reminder from far away does not stand in its way
    const test = (far, tap) => { G.toHall('radio'); const said = []; let t = 0, last = '', taps = 0; for (; t < 60 && !G.scenesDone.includes('radio_test'); t += 0.1) { if (far && G.scene === 'radio_test') G.teleport(31.5, 14, 0, 0, 1); G.tick(0.1); if (G.subtitle !== last) { last = G.subtitle; if (last) said.push(last); } if (!taps && tap(said, last)) { taps++; G.action('radio'); } } G.tick(0.3); return [!!G.sceneFlags.radio_ok, taps, Math.round(t), G.radio.held, said.filter((x) => /📻 Nowak/.test(x)).length]; };
    out.early = test(false, (said, now) => /Słychać mnie/.test(now)); out.far = test(true, (said, now) => said.some((x) => x.includes(PL_REMIND)) && !now);
    // saves by itself: after the door, after the recorder, after the cameras
    G.toHall('entrance'); const auto = {};
    window.__hall({ door: 1, paint: 0, each: () => { const f = tape().scenes.flags; for (const x of ['door_done', 'tape_out', 'spray_done', 'cellar']) if (f[x] && !(x in auto)) auto[x] = !!G.sceneFlags[x]; } });
    out.auto = Object.keys(auto).join();
    G.toHall('cameras'); G.tick(0.5); const c = G.snapshot(); Object.assign(c.scenes.flags, { setup: true, computer: true, monitor_on: true }); c.scenes.done.push('setup', 'computer_on', 'program_on'); c.scenes.current = 'cams_online'; c.sights.base = 1; G.restoreSnapshot(c); G.teleport(45.3, 38.4, Math.PI); G.tick(1); G.sit();
    for (let i = 0; i < 1500 && !G.sceneFlags.cams_done; i++) { G.tick(0.1); window.__tap(); if (G.choice) G.choose(1); }
    out.cams = [!!G.sceneFlags.cams_done, !!tape().scenes.flags.cams_done];
    return out;
  }, [PL.scenes.door_try, PL.scenes.radio_test.remind]);
  ok(r.saves.length >= 14 && r.saves.every((s) => s[1]) && r.bag, `hall: saved in the middle of any scene, it goes on to the end (${r.saves.map((s) => s[0] + (s[1] ? '' : ' FAIL') + ' ' + s[2] + 's').join(', ')}; the bag ${r.bag})`);
  ok(r.old.join() === 'down,true,magda,true', `hall: older cassettes: the bag is on the counter, or in the hand before that (${r.old})`);
  ok(r.idle.packed && r.idle.push > 15 && r.idle.push < 42 && r.idle.wait >= 29 && r.idle.wait < 40 && r.idle.said === 3 && r.idle.remind && r.idle.ok === null, `hall: whoever does not tap is urged, and it goes on without them (${JSON.stringify(r.idle)})`);
  ok(r.run[0] < 5 && r.run[1] !== null && r.run[1] < 0.6, `hall: whoever runs from the door after the pull stays with them (${r.run} m)`);
  ok(r.can.join() === 'true,false', `hall: the can comes out and goes back into the pocket (${r.can})`);
  ok([r.early, r.far].every((x) => x[0] && x[1] === 1 && !x[3] && x[4] === 1) && r.far[2] < r.early[2] + 25, `hall: one tap answers, also a hasty one, also from far away after the reminder; the radio is back on the belt (${JSON.stringify([r.early, r.far])})`);
  ok(r.sign.join() === 'spray_paint,1,split,true', `hall: saved right after the sign is finished, it is not painted again and everybody comes to the split (${r.sign})`);
  ok(['door_done', 'tape_out', 'cellar'].every((f) => r.auto.includes(f)) && r.cams.every(Boolean), `hall: saves by itself after the door, the recorder and the cameras (${r.auto}; ${r.cams})`);
  await noErrors(p);
});

// ---------- v0.13: walking away, running, the door that stays shut, the window, the choice on the screen ----------
suite('hall moments', async () => {
  const p = await open('phone-hall-moments', 844, 390, true);
  await startGame(p, true);
  await hallPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {};
    G.debugPanel(false); G.pause(true);
    // walks off in the middle of every talk: nothing gets stuck, every line is still said once they are back
    G.toHall('entrance');
    let away = 0, was = null; const first = [];
    const off = () => { const s = G.scene; if (s !== was) { was = s; if (['window_plan', 'hall_talk', 'tape', 'tune_talk', 'radio_test', 'split'].includes(s)) { G.tick(1.5); G.teleport(47.5, 30.5, 0, 0, 1); for (let i = 0; i < 120; i++) { G.tick(0.1); if (G.subtitle) first.push(G.subtitle); const v = G.radio.current?.voice; if (v === 'face') out.mute = G.radio.current.id; if (v === 'walkie') out.called = true; } away++; } } };
    const a = window.__hall({ door: 0, paint: 0, cellar: 1, each: off, max: 400 });
    out.away = { away, n: new Set([...first, ...a.said]).size, scene: a.scene, done: !!G.sceneFlags.packed, choices: a.asked.length };
    // runs through: straight at the gates and round the hall, without stopping anywhere
    G.toHall('entrance'); let k = 0;
    G.tick(6, { moveY: 1, run: true });
    const ring = [[31.5, 24.5], [24.5, 30.5], [27.5, 34.5], [35.5, 34.5], [31.5, 33.5]];
    const b = window.__hall({ door: 1, paint: 1, cellar: 2, go: false, max: 400, each: () => { if (!(k++ % 25)) { const [x, z] = ring[(k / 25 | 0) % 5]; window.__walk({ x, z, f: 1 }, { run: true, max: 6, each: () => { if (G.choice) G.choose(1); } }); } } });
    out.run = { scene: b.scene, packed: !!G.sceneFlags.packed, t: b.t };
    // the task always has an arrow or its place in the picture, and a text
    G.toHall('entrance'); const lost = new Set(); let quiet = 0, most = 0;
    window.__hall({ door: 0, paint: 0, each: () => { const t = G.task; if (!t && !G.choice && !G.scene) { quiet += 0.1; most = Math.max(most, quiet); } else quiet = 0; if (t && (!t.text || !t.at)) lost.add(t.id); } });
    out.tasks = { lost: [...lost], most: +most.toFixed(1) };
    // the door: again and again, it never gives way; the first time another shoulder helps only who has not tried before
    G.toHall('cameras', undefined, { door_try: false }); G.tick(1); G.drain(); G.teleport(31.5, 39.3, Math.PI); G.tick(0.3); const label = document.querySelector('#choices [data-hand]')?.textContent, pulls = [];
    for (let i = 0; i < 3; i++) { G.action('hand'); for (let j = 0; j < 40; j++) { G.tick(0.1); } pulls.push([G.doors.front.open, G.scene, !!document.querySelector('#choices [data-hand]')].join()); }
    out.door = { label, pulls };
    // the board over the window: only by its flag
    G.toHall('cameras'); G.tick(0.2);
    out.window = [undefined, true, undefined].map((on) => { G.setFlag('window_boarded', on); G.tick(0.2); return G.windowBoarded; }).join();
    return out;
  });
  ok(r.away.away === 6 && r.away.done && !r.away.scene && r.away.choices === 3 && r.away.n >= 14 && !r.mute && r.called, `hall: somebody who walks off in the middle of each talk loses no line (they call after you over the radio) and nothing gets stuck (${JSON.stringify(r.away)}) ${r.mute ?? ''}`);
  ok(r.run.packed && !r.run.scene, `hall: running round and round the whole time: everything happens (${JSON.stringify(r.run)})`);
  ok(!r.tasks.lost.length && r.tasks.most < 6, `hall: there is always a task with a place, or somebody is talking (${JSON.stringify(r.tasks)})`);
  ok(r.door.label && r.door.pulls.every((x) => x === 'false,,true'), `hall: the front door can be pulled again and again, it stays shut (${JSON.stringify(r.door)})`);
  ok(r.window === 'false,true,false', `hall: the window is whole, the scorched boards only come with their flag (${r.window})`);
  // the pictures: the choice leaves the middle of the picture and whoever speaks free, a thumb reaches it; draw calls
  for (const [name, W, H] of [['phone', 844, 390], ['small', 667, 375]]) {
    await p.setViewportSize({ width: W, height: H });
    for (const [at, scene] of [['entrance', 'enter_hall'], ['bag', 'tape'], ['split', 'split']]) {
      await p.evaluate(([at, scene]) => { const G = window.__game; G.toHall(at); window.__hall({ door: 1, paint: 1, till: () => G.scene === scene && G.choice }); }, [at, scene]);
      await frames(p, 4);
      const lay = await p.evaluate(() => {
        const G = window.__game, b = [...document.querySelectorAll('#choices button')].map((x) => x.getBoundingClientRect()), said = document.getElementById('subs').getBoundingClientRect(), hits = (r, x, y) => x > r.left && x < r.right && y > r.top && y < r.bottom;
        return { n: b.length, low: b.every((r) => r.bottom <= innerHeight && r.right <= innerWidth && r.height >= 48 && r.left > innerWidth * 0.45), middle: b.some((r) => hits(r, innerWidth / 2, innerHeight / 2)), subs: b.some((r) => said.height && r.left < said.right && r.top < said.bottom && said.top < r.bottom), calls: G.stats().calls };
      });
      ok(lay.n >= 2 && lay.low && !lay.middle && !lay.subs && lay.calls < 100, `hall ${name}: the choice in "${scene}" sits in the lower right corner, off the middle and the subtitles (${JSON.stringify(lay)})`);
    }
  }
  await p.setViewportSize({ width: 844, height: 390 });
  await noErrors(p);
});

// ---------- v0.13.2: the first fright (AKT-1.md ch. 5–7). Plays it like a player who does what the task says, from the doors on K3 to the open gates.
// o: answer (0, 1), run, each() after every step, till() = stop here (left out: the gates are open). Returns the lines, the tasks and what went wrong
const cellarPlayer = (page) => page.evaluate(() => {
  const G = window.__game;
  window.__cellar = ({ answer = 0, run = false, each, till = () => G.scenesDone.includes('hall_song') } = {}) => {
    const said = [], bad = []; let last = '', seen = [];
    const step = () => {
      const s = G.subtitle; if (s && s !== last) said.push(s); last = s;
      if (G.choice) { seen.push(G.choice.join('|')); G.choose(answer); }
      if (G.doors.wardrobe.passable) bad.push('the tunnel is open');
      const p = G.pos(); if (p.f === 0 && p.z < 24) bad.push('inside the wardrobe');
      if (p.f === 0 && G.crew.some((q) => q.f === 0 && q.visible)) bad.push('somebody is in the cellar');
      each?.();
    };
    const order = window.__tasks(step, 60, till, run);
    return { said, asked: seen, bad: [...new Set(bad)], order, flags: { ...G.sceneFlags }, done: G.scenesDone };
  };
});
CREWS.forEach((team, n) => suite('cellar ' + team.join(' '), async () => {
  const p = await open('phone-cellar-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  await cellarPlayer(p);
  const runs = await p.evaluate(({ team, n }) => {
    const G = window.__game, out = [];
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      G.toHall('k3', team, { cellar: who, fake_signs: i !== 1 }); G.tick(0.2); const cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who])); const r = window.__cellar({ answer: (i + n) % 2, run: i === 2 });
      out.push({ who, cast, answer: (i + n) % 2, ...r });
    }
    return out;
  }, { team, n });
  const kto = (id) => PL.crew[id].kto, S = PL.scenes;
  for (const r of runs) {
    const line = (t) => r.said.findIndex((s) => s.endsWith(': ' + t)), by = (t) => r.said[line(t)]?.replace('📻 ', '').split(':')[0], H = S.hall_song, owner = kto(team.includes('zbyszek') ? 'zbyszek' : 'magda'), timid = team.includes('ewa') ? 'ewa' : 'tomek', third = by(H.pipes);
    const want = [S.first_unease.door, S.k4_snow.dead, S.k4_snow.cable, S.cable.check, S.cable.picture, S.wet_prints.what, S.wardrobe_ask.why, r.answer ? S.wardrobe_ask.faster : S.wardrobe_ask.what_prints, S.wardrobe_ask.alone, r.answer ? S.wardrobe_ask.somebody : S.wardrobe_ask.you_made.replace(/\{baza (.+?)\|(.+?)\}/, PL.crew[r.cast.baza].she ? '$2' : '$1'), S.wardrobe_ask.swear, S.wardrobe_ask.enough, S.smoke.panting, S.smoke.fine, H.stop, H.what, H.recorder, H.counter, H.damn, H.too[timid], H.pipes].map(line);
    ok(want.every((at, k) => at >= 0 && (!k || at > want[k - 1])), `cellar ${team}, ${r.who} was down there: every line, in this order (${want})`);
    ok(by(S.k4_snow.dead) === kto(r.cast.baza) && by(S.first_unease.door) === kto(r.cast.pietro) && by(S.wardrobe_ask.why) === kto(r.cast.baza) && by(H.what) === owner && by(H.counter) === owner && by(H.too[timid]) === kto(timid) && third && third !== kto(timid) && r.said.every((s) => [...team.map(kto), PL.names.ty, PL.names.nowak].includes(s.replace('📻 ', '').split(':')[0])), `cellar ${team}, ${r.who}: everybody says what is theirs (the base ${kto(r.cast.baza)}, the recorder ${owner}, "too" ${kto(timid)}, "pipes" ${third})`);
    ok(!r.bad.length && !r.order.some((o) => o.includes(': ')) && !r.flags.gates && r.flags.heard === ['insist', 'doubt'][r.answer] && r.flags.told_prints === !r.answer && r.flags.wardrobe === T.cellar.open.angle && r.flags.marks && r.flags.smoked && r.flags.k4 === 'live', `cellar ${team}, ${r.who}: from K3 to the end of the tune with the tasks alone; nobody is down there, the tunnel stays shut (${r.order.join(' → ')}) ${r.bad}`);
  }
  await noErrors(p);
}));

// ---------- v0.13.3: now everybody is afraid (AKT-1.md ch. 8–9). From the end of the tune to the picture of the gates that open by themselves, like a player who does
// what the task says. Nothing may change in front of the player's eyes. o as in __cellar; returns the lines, the tasks and what went wrong
const fearPlayer = (page) => page.evaluate(() => {
  const G = window.__game;
  window.__fear = ({ answer = 0, run = false, each, till = () => G.scenesDone.includes('ballroom_walk') } = {}) => {
    const F = G.fearParts(), P = { ...F.points, feet: G.cellarParts().points }, said = [], bad = [], when = {}, at = {}; let last = '', was = null;
    const now = () => ({ window: !!G.sceneFlags.window_boarded, boiler: G.sceneFlags.boiler === false, gates: G.doors.gates.open, paper: G.gatesSeen.paper || F.taken, feet: G.cellar.shown.prints });
    const step = () => {
      const s = G.subtitle; if (s && s !== last) said.push(s); last = s;
      if (G.choice) G.choose(answer);
      const n = now(), p = G.pos(); if (was) for (const k in n) if (n[k] !== was[k] && !(k === 'boiler' && !n[k])) { when[k] ??= `${G.zone()} ${Math.round(p.x)},${Math.round(p.z)}`; if (G.inPicture(P[k], G.eye(), false) && !G.monitor.sitting) bad.push(k + ' changes in front of your eyes at ' + when[k]); }
      was = n;
      for (const q of G.crew) { if (at[q.role]?.visible && q.visible && Math.hypot(q.x - at[q.role].x, q.z - at[q.role].z) > 4 && q.f === at[q.role].f) bad.push(`${q.role} jumps in ${G.scene}`); at[q.role] = q; } // they walk, they are never just there
      if (G.scene === 'cold_furnace' && G.crew.some((q) => q.visible && q.f === 1 && q.x > 22 && q.x < 40 && q.z > 20 && q.z < 36)) bad.push('somebody is left in the hall');
      each?.();
    };
    const order = window.__tasks(step, 60, till, run);
    return { said, bad: [...new Set(bad)], order, when, flags: { ...G.sceneFlags }, done: G.scenesDone, scene: G.scene };
  };
});
CREWS.forEach((team, n) => suite('fear ' + team.join(' '), async () => {
  const p = await open('phone-fear-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  await fearPlayer(p);
  const runs = await p.evaluate(({ team, n }) => {
    const G = window.__game, out = [];
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      const o = { cellar: who, entry: 'ABC'[(i + n) % 3], fake_signs: i !== 1, heard: i % 2 ? 'doubt' : 'insist', told_prints: i === 2 }, answer = (i + n) % 2;
      G.toHall('paper', team, o); G.tick(0.2); const cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who])), hurt = G.sceneFlags.hurt;
      out.push({ who, cast, answer, ...o, hurt, ...window.__fear({ answer, run: i === 2 }) });
    }
    return out;
  }, { team, n });
  const kto = (id) => PL.crew[id].kto, S = PL.scenes, has = (x) => team.includes(x);
  for (const r of runs) {
    const line = (t) => r.said.findIndex((s) => s.endsWith(': ' + t)), by = (t) => r.said[line(t)]?.replace('📻 ', '').split(':')[0], J = S.whose_joke, B = S.boarded_window, D = S.door_hand, E = S.embers, C = r.cast, owner = has('zbyszek') ? 'zbyszek' : 'magda';
    const way = r.entry === 'A' ? [] : r.entry === 'B' ? [B.wired, B.our_hole] : [B.delivery, B.chain];
    const want = [S.paper_seen.what, S.paper_call.all, S.paper_call.coming, J.read, J.joke, J['yours_' + owner], J.not_mine[owner], r.fake_signs ? J.you_sign : J.you_plain, J.not_me, r.heard === 'insist' ? J.insist : J.doubt, J.first, J.when, J.no_papers, r.answer ? J.then_who : J.fax, S.window_out.out, B.who_shut, B.nobody, B.were_not, B.inside, ...(r.entry === 'C' ? [B.delivery, B.stuck, B.burnt, B.chain] : [B.stuck, B.burnt, ...way]), D.blood, ...(r.entry === 'A' ? [D.mine] : []), D.whose, D.paint, D.own, D.clean, D.away, E.hear, E.below, E.cams, E.with_you, E.behind, ...(r.told_prints ? [] : [S.child_hands.nothing]), S.cold_furnace.cold, S.ballroom_open.open, S.ballroom_open.nobody, S.ballroom_walk.exit, S.ballroom_walk.together, S.ballroom_walk.stay].map(line);
    ok(want.every((at, k) => at >= 0 && (!k || at > want[k - 1])), `fear ${team}, ${r.who} was in the cellar, entry ${r.entry}: every line, in this order (${want})`);
    const base = kto(C.baza), low = kto(C.piwnica), up = kto(C.pietro);
    ok(r.heard !== 'insist' || by(J.insist) === kto(has('ewa') && has('tomek') ? 'tomek' : 'magda'), `fear ${team}, ${r.who}: "we talked you into pipes" comes from whoever said it was the pipes`);
    ok([[S.paper_seen.what, base], [S.paper_call.coming, up], [J.not_mine[owner], kto(owner)], [E.cams, base], [E.with_you, low], [E.behind, up], [S.cold_furnace.cold, up], [S.ballroom_open.open, base], [S.ballroom_walk.together, low], [S.ballroom_walk.exit, up], [D.own, up], [D.clean, up], ...(r.entry === 'A' ? [[D.mine, kto(r.hurt)]] : [])].every(([t, w]) => by(t) === w) && by(J['yours_' + owner]) !== kto(owner) && by(J.read) !== by(J.joke) && (r.entry !== 'A' || by(D.blood) !== kto(r.hurt)) && by(D.paint) !== by(D.blood) && ![by(D.blood), by(D.paint)].includes(up), `fear ${team}, ${r.who}: everybody says what is theirs (the base ${base}, the cellar ${low}, along ${up})`);
    ok(!r.bad.length && !r.order.some((o) => o.includes(': ')) && r.flags.paper === ['boss', 'nobody'][r.answer] && r.flags.window_boarded && r.flags.curtains === 'open' && r.order.includes('handle') && r.flags.fire_out && r.flags.gates && r.flags.prints === false && r.flags.marks, `fear ${team}, ${r.who}: from the newspaper to the open gates with the tasks alone, nothing changes in front of your eyes, nobody is left in the hall (${r.order.join(' → ')}; ${JSON.stringify(r.when)}) ${r.bad}`);
  }
  await noErrors(p);
}));
suite('fear saves', async () => {
  const p = await open('phone-fear-saves', 844, 390, true);
  await startGame(p, true);
  await fearPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s)), tape = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data;
    G.debugPanel(false); G.pause(true);
    const cuts = [], seen = {}, auto = {};
    G.toHall('paper', undefined, { entry: 'C' }); window.__fear({ each: () => {
      const s = G.scene || 'between', key = s === 'between' ? 'after ' + G.scenesDone.slice(-1) : s; seen[key] = (seen[key] || 0) + 1; if ([2, 16, 45].includes(seen[key])) cuts.push([key, seen[key], line(G.snapshot())]);
      const d = tape(), done = d.scenes.done; for (const [k, s, next] of [['paper', 'newspaper', 'whose_joke'], ['joke', 'whose_joke', 'boarded_window'], ['window', 'boarded_window', 'embers'], ['fire', 'cold_furnace', 'ballroom_open'], ['gates', 'ballroom_walk', 'x']]) if (done.includes(s)) auto[k] ??= !done.includes(next);
    } });
    out.auto = auto;
    out.saves = cuts.filter(([s]) => !/gates|balcony|after ballroom_walk/.test(s)).map(([s, k, d]) => {
      G.restoreSnapshot(line(d)); G.tick(0.1); const f = d.scenes.flags, c = G.fear, same = c.burning === (!!f.embers && !f.fire_out) && c.holding === (s === 'newspaper') && document.body.classList.contains('reading') === c.holding && G.fear.boarded === !!f.window_boarded && G.fear.drawn.every((k) => k === +(f.curtains !== 'shut')) && G.doors.boiler.open === (f.boiler !== false);
      const n = d.scenes.done.length + 2, e = window.__fear({ till: () => G.scenesDone.includes('ballroom_walk') || G.scenesDone.length >= n });
      return [s + '@' + k, same && G.scenesDone.length >= n - 1 && !e.order.some((o) => o.includes(': ')) && !e.bad.length, same, e.bad.join(), e.order.join(' '), G.scene];
    });
    return out;
  });
  ok(r.saves.length >= 24 && r.saves.every((s) => s[1]), `fear: saved in the middle of any scene and between them: the boards, the door, the fire as they were, the next two scenes come (${r.saves.map((s) => s[0] + (s[1] ? '' : ' FAIL ' + s.slice(2))).join(', ')})`);
  ok(['paper', 'joke', 'window', 'fire', 'gates'].every((k) => r.auto[k]), `fear: saves by itself after the newspaper, the quarrel, the window, the fire and the gates (${JSON.stringify(r.auto)})`);
  await noErrors(p);
});
suite('fear moments', async () => { // running away, coming late, looking elsewhere; cassettes from v0.13.2 (save version 8)
  const p = await open('phone-fear-moments', 844, 390, true);
  await startGame(p, true);
  await fearPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s)), until = (ok, s = 60, each) => { let t = 0; for (; t < s && !ok(); t += 0.1) { G.tick(0.1); each?.(); if (G.choice) G.choose(0); } return ok() ? +t.toFixed(1) : null; }, at = (id, x, z, yaw, f = 1, o) => { G.toHall(id, undefined, o); G.teleport(x, z, yaw, -0.15, f); G.tick(0.2); }, done = (s) => G.scenesDone.includes(s);
    G.debugPanel(false); G.pause(true);
    // turns back in the hall instead of sitting down: the newspaper is noticed, too; whoever stares at the gates never sees it come
    at('paper', 45, 35, 0); G.teleport(31.5, 27, 0, -0.1, 1); G.tick(12); out.stare = G.gatesSeen.paper; G.teleport(31.5, 27, Math.PI, -0.1, 1); G.tick(3); G.teleport(31.5, 26, 0, -0.2, 1); out.found = [G.gatesSeen.paper, until(() => done('paper_seen'), 20)];
    // the newspaper in your hands: no steps, some looking round, nothing but your ✋ puts it away
    G.teleport(31.6, 22.4, 0, -0.4, 1); G.tick(0.3); G.action('hand'); G.tick(1.5); const a = G.pos(); G.tick(2, { moveY: 1, run: true, lookX: 0.05 }); const b = G.pos(); out.held = [G.fear.held, Math.hypot(a.x - b.x, a.z - b.z), Math.abs(b.yaw - a.yaw), G.gatesSeen.paper]; G.tick(30); out.still = G.fear.held && G.scene === 'newspaper'; out.boards = [G.fear.boarded]; G.action('hand'); G.tick(1.2); out.back = [G.fear.held, G.gatesSeen.paper];
    // walks off while everybody comes and quarrels: far away in the attic; it goes on when they are back, every line once
    const heard = []; let last = ''; const each = () => { const s = G.subtitle; if (s && s !== last) heard.push(s); last = s; };
    G.teleport(47.5, 30.5, 0, 0, 1); G.tick(20); out.away = until(() => done('whose_joke'), 200, each); out.twice = heard.length - new Set(heard).size;
    // to the cellar instead of the window: they wait there
    G.teleport(8, 29, 0, 0, 0); G.tick(25); out.waits = !done('boarded_window') && G.task?.id === 'window2'; G.teleport(26, 32, Math.PI, 0, 1); out.window = until(() => done('boarded_window'), 110); // entry A: they wait a while for you to come to the door
    // already in the cellar when it begins to crackle; through the door at a run, before anybody has come after
    at('fire', 8, 29, Math.PI, 0); G.tick(16); out.dark = G.fear.burning; until(() => done('embers'), 60); G.teleport(7.5, 34, Math.PI, 0, 0); G.tick(0.3); G.action('hand'); G.tick(0.4); out.cut = [G.fear.burning, G.fear.sound, G.doors.boiler.open]; G.teleport(7.4, 37.4, Math.PI, -0.4, 0); out.cold = until(() => done('cold_furnace'), 60);
    // looks at the gates all the time: they do not open; from the door of the base, looking away, they do
    at('gates', 31.5, 30, 0); G.tick(15); out.shut = !G.doors.gates.open; G.teleport(39, 35.5, -Math.PI / 2, 0, 1); out.open = until(() => G.doors.gates.open, 10);
    // straight into the ballroom without the picture: no task is left behind
    until(() => G.task?.id === 'ballroom', 30); out.skipped = [G.task?.id, G.monitor.sitting, G.crew.filter((q) => q.follow).length];
    // where the door of the boiler room shuts: not while you are inside, not while you look
    G.toHall('snow'); G.teleport(7.5, 30, 0, 0, 0); G.setFlag('k4', 'snow'); G.tick(6); out.first = G.doors.boiler.open; G.setFlag('boiler_due', true); G.teleport(4, 38, 0, 0, 0); G.tick(6); out.inside = G.doors.boiler.open; G.teleport(7.5, 30, Math.PI, 0, 0); G.tick(4); out.looked = G.doors.boiler.open; G.teleport(7.5, 30, 0, 0, 0); G.tick(3); out.behind = G.doors.boiler.open;
    // cassettes from v0.13.2
    G.toHall('paper'); G.tick(0.3); const s = line(G.snapshot()), old = {};
    const put = (name, more, flags, task, current = null, till = 'paper_seen') => { const d = line(s); delete d.haunt; d.scenes = { flags: { ...d.scenes.flags, gates_look: 'knob', boiler: undefined, ...flags }, done: [...d.scenes.done, ...more], current }; d.tasks = { task }; d.player = { x: 45, z: 37, f: 1, yaw: 0, pitch: 0 }; if (flags.gates) d.monitor = { time: 90, since: 0, tape: [{ id: 'gates_open', at: 60, watched: 0 }] }; localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 8, savedAt: 1, info: {}, data: d })); G.forget(); G.load(3); G.tick(1); const first = [G.scene, G.task?.id].join(), e = window.__fear({ till: () => G.scenesDone.includes(till) }); old[name] = [G.scenesDone.includes(till) && !e.bad.length && !e.order.some((o) => o.includes(': ')), first, e.order.join(' '), !!G.sceneFlags.gates]; };
    put('after the tune', [], {}, { id: 'back_base', at: 'base' }); put('the cable was mended', [], { k4: 'live' }, { id: 'back_base', at: 'base' }, null, 'cold_furnace'); put('gates about to open', [], {}, { id: 'monitor', at: 'monitor' }, 'ballroom_open');
    put('gates open', ['ballroom_open'], { gates: true }, { id: 'rewind', at: 'monitor' }, null, 'balcony_open');
    // from v0.12–v0.13.2: went into the ballroom without rewinding; those versions did not note it in a flag
    put('in the ballroom without the picture', ['ballroom_open', 'gates_skipped'], { gates: true, seen_gates_open: undefined }, null, null, 'ballroom_walk');
    out.old = old; out.boarded = G.fear.boarded;
    return out;
  });
  ok(!r.stare && r.found[0] && r.found[1] !== null, `fear: the newspaper never comes while you look; found in the hall it needs no monitor (${JSON.stringify([r.stare, r.found])})`);
  ok(r.held[0] && r.held[1] < 0.05 && r.held[2] > 0.1 && r.held[2] < 0.7 && !r.held[3] && r.still && !r.back[0] && r.back[1] && r.boards[0], `fear: the newspaper stays in your hands until you put it back; meanwhile the window is boarded up (${JSON.stringify([r.held, r.still, r.boards, r.back])})`);
  ok(r.away !== null && !r.twice && r.waits && r.window !== null, `fear: whoever walks off loses nothing: the quarrel and the window wait or go on over the radio (${JSON.stringify([r.away, r.twice, r.waits, r.window])})`);
  ok(r.dark && !r.cut[0] && !r.cut[1] && r.cut[2] && r.cold !== null, `fear: the light and the sound are gone as soon as the door opens, also when nobody has come along yet (${JSON.stringify([r.dark, r.cut, r.cold])})`);
  ok(r.shut && r.open !== null && r.skipped.join() === 'ballroom,false,2', `fear: the gates open only behind your back; then the task is the ballroom at once, with two of them, without the monitor (${JSON.stringify([r.shut, r.open, r.skipped])})`);
  ok(r.first && r.inside && r.looked && !r.behind, `fear: the boiler room stands open the first time; its door shuts only when you are out of it and look elsewhere (${JSON.stringify([r.first, r.inside, r.looked, r.behind])})`);
  ok(Object.values(r.old).every((o) => o[0]) && !r.old['after the tune'][3] && !r.old['gates about to open'][3] && r.old['gates open'][3] && r.boarded, `cassettes from v0.13.2: the newspaper comes, or all of it is behind you once the gates are open (${JSON.stringify(r.old)})`);
  await noErrors(p);
});

// ---------- v0.20.7: the curtains somebody has drawn, what is behind them ----------
suite('fear window', async () => {
  const p = await open('phone-fear-window', 844, 390, true);
  await startGame(p, true);
  const r = await p.evaluate((L) => {
    const G = window.__game, out = {}, DT = 1 / 30, copy = (s) => JSON.parse(JSON.stringify(s)), until = (ok, s = 60, each) => { let t = 0; for (; t < s && !ok(); t += DT) { G.tick(DT); each?.(t); } return ok() ? +t.toFixed(1) : null; };
    G.debugPanel(false); G.pause(true); out.runs = [];
    for (const [team, entry] of [[['ewa', 'magda', 'tomek'], 'A'], [['ewa', 'magda', 'zbyszek'], 'B'], [['ewa', 'tomek', 'zbyszek'], 'C'], [['magda', 'tomek', 'zbyszek'], 'A']]) {
      G.toHall('window', team, { entry }); G.tick(0.1); const o = { team: team.join(), entry, shut: G.fear.drawn.join(), boards: G.fear.boarded }; G.teleport(27, 32.6, 2.75, 0, 1);
      o.asked = until(() => G.subtitle.includes(L.who_shut), 40) !== null && G.fear.drawn.join() === '0,0';
      let was = G.fear.drawn, jump = 0, held = 0, first = null, sway = 0, z = {}, back = 0, spots = {}, pops = 0, dark = null;
      until(() => G.subtitle.includes(L.were_not), 40, (t) => {
        const d = G.fear.drawn; jump = Math.max(jump, ...d.map((k, i) => Math.abs(k - was[i]))); was = d; if (d[0] > 0 && first === null) first = d[1] === 0; if (d.join() === '1,1' && !G.subtitle) dark ??= t; if (dark !== null) sway = t - dark;
        for (const q of G.crew) { if (!q.visible) continue; if (spots[q.who] && Math.hypot(q.x - spots[q.who].x, q.z - spots[q.who].z) > 0.2) pops++; spots[q.who] = q; if (dark !== null) { z[q.who] ??= q.z; back = Math.max(back, z[q.who] - q.z); } }
      });
      Object.assign(o, { jump: +jump.toFixed(3), first, silent: +sway.toFixed(1), back: +back.toFixed(2), pops, flag: G.sceneFlags.curtains, open: G.fear.drawn.join() });
      const s = copy(G.snapshot()); if (entry === 'C') { G.toHall('paper'); G.tick(0.1); o.other = G.fear.drawn.join(); G.restoreSnapshot(s); G.tick(0.1); } o.kept = G.fear.drawn.join();
      o.done = until(() => G.scenesDone.includes('boarded_window'), 60); out.runs.push(o);
    }
    // a cassette from before: boarded up, and nobody had drawn anything
    G.toHall('window', undefined, { entry: 'B' }); G.tick(0.1); const s = copy(G.snapshot()); delete s.scenes.flags.curtains; G.restoreSnapshot(s); G.tick(0.1); G.teleport(27, 32.6, 2.75, 0, 1); const old = G.fear.drawn.join(); let asked = false; out.old = [old, until(() => G.scenesDone.includes('boarded_window'), 90, () => { asked ||= G.subtitle.includes(L.who_shut); }) !== null, asked];
    return out;
  }, PL.scenes.boarded_window);
  ok(r.runs.every((o) => o.shut === '0,0' && o.boards && o.asked && o.first && o.jump > 0 && o.jump < 0.12 && !o.pops && o.flag === 'open' && o.open === '1,1' && o.kept === '1,1' && o.done !== null), `window: the curtains are drawn, somebody asks who did it, then one is pulled aside and after it the other, and so they stay, also on a cassette (${JSON.stringify(r.runs)})`);
  ok(r.runs.every((o) => o.silent >= 2 && o.silent <= 5 && o.back > 0.5), `window: nobody says a word for ${r.runs.map((o) => o.silent)} s when they see the boards, and somebody staggers back (${r.runs.map((o) => o.back)} m)`);
  ok(r.old[0] === '1,1' && r.old[1] && !r.old[2], `window: an old cassette with the boards but without the curtains goes on as it was (${r.old})`);
  await noErrors(p);
});

// ---------- v0.20.14: the hand on the front door fits the one who stands beside you; the same one on the landing after the fall ----------
suite('out of the way', async () => { // whoever comes along is never in front of you: into a room with one way out, a look back, and out again (PLAYTEST: "we have to push Tomek through the door")
  const p = await open('phone-way', 844, 390, true); await startGame(p, true);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}; G.debugPanel(false); G.pause(true);
    // [the jump, from, into the room, how many come along]
    const PLACES = { boiler: ['gates', { x: 10.5, z: 32.6, f: 0 }, { x: 7.4, z: 37.4, f: 0 }], room101: ['ladder', { x: 9.5, z: 32.8, f: 2 }, { x: 4.5, z: 29.5, f: 2 }], base: ['argument', { x: 38, z: 34, f: 1 }, { x: 45, z: 38, f: 1 }] };
    for (const [name, [jump, from, to]] of Object.entries(PLACES)) for (const run of [false, true]) {
      G.toHall(jump); if (name === 'room101') G.setFlag('room101', true); G.teleport(from.x, from.z, 0, 0, from.f); for (let i = 0; i < 40; i++) G.tick(0.1);
      let near = 9, touch = 0, last = G.pos(), stuck = 0; const m = () => { const q = G.pos(), going = Math.hypot(q.x - last.x, q.z - last.z) > 0.04, d = Math.min(9, ...G.crew.filter((c) => c.visible && c.follow && c.f === q.f).map((c) => { const dx = c.x - q.x, dz = c.z - q.z; return -dx * Math.sin(q.yaw) - dz * Math.cos(q.yaw) > 0 ? Math.hypot(dx, dz) : 9; })); near = Math.min(near, d); if (going && d < 0.6) touch += 0.1; if (!going) stuck += 0.1; last = q; };
      const inn = window.__walk(to, { run, each: m, max: 40 }), q = G.pos(); for (let i = 0; i < 30; i++) G.tick(0.1);
      G.teleport(q.x, q.z, q.yaw + Math.PI, 0, q.f); G.tick(0.1); let face = 9; for (let i = 0; i < 12; i++) { G.tick(0.1); m(); } face = near; near = 9; stuck = 0;
      const back = window.__walk(from, { run, each: m, max: 40 }); out[name + (run ? ' run' : '')] = [inn && back, +face.toFixed(2), +near.toFixed(2), +touch.toFixed(1), +stuck.toFixed(1), G.crew.filter((c) => c.follow).length];
    }
    // wherever you stop, after a while none of them stands in a doorway: in the middle of room 101, right inside its door, in the base, in the kitchen
    const doors = [['ladder', [6, 32.6], [4.5, 29.6], 2], ['ladder', [6, 32.6], [4.5, 30.6], 2], ['argument', [38, 34], [45, 38], 1], ['argument', [20, 31], [20, 25], 1]].map(([jump, from, to, f]) => { G.toHall(jump); if (f === 2) G.setFlag('room101', true); G.teleport(...from, 0, 0, f); for (let i = 0; i < 30; i++) G.tick(0.1); G.teleport(...to, Math.PI, 0, f); for (let i = 0; i < 150; i++) G.tick(0.1); return G.crew.filter((c) => c.follow && (c.moving || c.f !== f || G.level.mouth(c.f, Math.floor(c.x), Math.floor(c.z)))).length; });
    // you stand right beside where somebody is going: they arrive all the same (the railing in the attic waits for it)
    G.toHall('rail'); G.teleport(17.3, 32.4, 0, 0, 4); let arrived = -1; for (let i = 0; i < 600 && arrived < 0; i++) { G.tick(0.1); if (G.sceneFlags.at_rail) arrived = i; }
    return { out, doors, arrived };
  });
  if (process.env.SHOW) console.log(JSON.stringify(r));
  ok(r.arrived >= 0, `out of the way: you stand where somebody is going, and the scene goes on all the same (${r.arrived / 10} s)`);
  ok(!r.doors.some(Boolean), `out of the way: wherever you stop, nobody stays in a doorway (${r.doors})`);
  ok(Object.values(r.out).every(([there, face, near, touch]) => there && face >= 0.95 && touch < 0.35), `out of the way: in, a look back and out again, and nobody is in front of you (there and back, closest when you look back, closest on the way out, seconds in somebody, seconds standing, how many come along: ${JSON.stringify(r)})`);
  await noErrors(p);
});
suite('door hand', async () => {
  const p = await open('phone-door-hand', 844, 390, true);
  await startGame(p, true);
  const r = await p.evaluate(([L, crews]) => {
    const G = window.__game, out = { runs: [] }, DT = 1 / 30, copy = (s) => JSON.parse(JSON.stringify(s)), until = (ok, s = 60, each) => { let t = 0; for (; t < s && !ok(); t += DT) { G.tick(DT); each?.(); } return ok() ? +t.toFixed(1) : null; }, done = (s) => G.scenesDone.includes(s), H = () => G.fear.hand, mate = () => G.crewParts().people.find((q) => q.role === 'pietro');
    G.debugPanel(false); G.pause(true);
    crews.forEach((team, i) => {
      const entry = 'ABCA'[i], press = i % 2 === 0; G.toHall('hand', team, { entry, cellar: team[i % 3] }); G.teleport(31.4, 38.9, Math.PI, 0, 1); const o = { team: team.join(), entry, press }, said = []; let last = '', least = {}, frozen = 0;
      const each = () => { const s = G.subtitle; if (s && s !== last) said.push(s); last = s; if (press && G.scene === 'door_hand' && document.querySelector('#choices [data-hand], [data-hand]:not([hidden])') && G.subtitle === '') G.action('hand'); const h = H(); for (const k in h.live) least[k] = Math.min(least[k] ?? 9, h.live[k]); if (h.frozen) frozen += DT; };
      o.done = until(() => done('door_hand'), 120, each); o.order = [L.blood, ...(entry === 'A' ? [L.mine] : []), L.whose, L.paint, L.own, L.clean, L.away].map((t) => said.findIndex((x) => x.endsWith(': ' + t))); o.least = Object.fromEntries(Object.entries(least).map(([k, v]) => [k, +v.toFixed(3)])); o.frozen = +frozen.toFixed(1);
      G.tick(3); const e = G.eye().position, q = G.pos(); o.after = [G.fear.holding, G.task?.id === 'handle', +Math.hypot(e.x - q.x, e.z - q.z).toFixed(2), mate().busy, mate().fig.bones.armL.scale.x, Object.keys(H().live).length]; o.next = until(() => G.sceneFlags.embers, 12); out.runs.push(o);
    });
    // whoever does not come: they say it, then wait; it goes on when you do
    G.toHall('hand', crews[0], { entry: 'B' }); G.teleport(8, 29, 0, 0, 0); G.tick(75); out.waits = [done('door_hand'), G.scene, G.task?.id]; G.teleport(31.4, 38.9, Math.PI, 0, 1); out.comes = until(() => done('door_hand'), 60);
    // saved while the hand lies on the door: the scene begins again from the door, not from the window, and nothing is left over
    G.toHall('hand', crews[0]); G.teleport(31.4, 38.9, Math.PI, 0, 1); until(() => H().frozen, 90); const s = copy(G.snapshot()); G.restoreSnapshot(s); G.tick(0.2); out.again = [G.scene, G.fear.holding, H().frozen, Object.keys(H().live).length, mate().fig.bones.armL.scale.x, !!G.sceneFlags.hand_fits, until(() => done('door_hand'), 120) !== null];
    // cassettes from before: at the door it still comes; whoever has already heard the fire never gets it
    G.toHall('hand', crews[0]); const old = copy(G.snapshot()); G.restoreSnapshot(old); G.tick(3); out.old = [G.scene]; G.toHall('boiler', crews[0]); const past = copy(G.snapshot()); past.scenes.done = past.scenes.done.filter((x) => x !== 'door_hand'); delete past.scenes.flags.hand_print; G.restoreSnapshot(past); G.tick(5); out.old.push(G.scene === 'door_hand');
    // the landing: only for whoever shines at it
    const wall = (yaw) => { G.toHall('smear', crews[0]); G.teleport(17, 33.2, yaw, 0, 2); G.setFlag('cut_at', -40); until(() => done('landing'), 60); G.teleport(17, 33.2, yaw, 0, 2); G.tick(4); return done('same_finger'); }; out.wall = [wall(0), wall(Math.PI)];
    return out;
  }, [PL.scenes.door_hand, CREWS]);
  ok(r.runs.every((o) => o.done !== null && o.order.every((k, i) => k >= 0 && (!i || k > o.order[i - 1])) && o.next !== null), `door hand: every crew and every way in, with ✋ and without, every line in this order, then the fire (${JSON.stringify(r.runs)})`);
  ok(r.runs.every((o) => o.least.they < 0.001 && !!o.least.you === o.press && (!o.press || (o.least.you > 0.015 && o.least.you < 0.04)) && o.frozen > 2 && o.after.join() === 'false,false,0,false,1,0'), 'door hand: theirs lies exactly on the print, yours stops in front of it, and afterwards nothing is left over');
  ok(!r.waits[0] && r.waits[1] === 'door_hand' && r.waits[2] === 'handle' && r.comes !== null, `door hand: whoever does not come is waited for (${JSON.stringify([r.waits, r.comes])})`);
  ok(r.again.join() === 'door_hand,false,false,0,1,false,true' && r.old.join() === 'door_hand,false', `door hand: a cassette from the middle of it begins at the door; an older one that is already further leaves it out (${JSON.stringify([r.again, r.old])})`);
  ok(!r.wall[0] && r.wall[1], `the landing: the same finger, only for whoever shines at it (${r.wall})`);
  await noErrors(p);
});

// ---------- v0.14: the ballroom and the balloon ----------
const ballPlayer = (p) => p.evaluate(() => {
  const G = window.__game;
  window.__ball = ({ answer = 0, run = false, each, till = __half } = {}) => {
    const said = [], bad = [], when = {}, at = {}, her = () => G.dolls.find((d) => d.id === 'princess'), heads = () => G.dolls.map((d) => d.look.join()).join(' '); let last = '', was = null, fast = 0, prev = null, t = 0;
    const step = () => {
      const s = G.subtitle; if (s && s !== last) said.push(s); last = s;
      if (G.choice) { if (G.scene === 'fire_exit' && G.crew.some((q) => q.role !== 'baza' && q.visible && q.z > 3 && q.z < 20) && t > 1e9) bad.push('late'); G.choose(answer); }
      const p = G.pos(), n = { balloon: G.haunt.balloon, heads: heads() };
      if (was) {
        if (n.balloon && !was.balloon) { when.balloon = [G.zone(), Math.round(p.x), Math.round(p.z), G.scene].join(' '); if (G.inPicture(G.balloonAt)) bad.push('balloon seen'); }
        if (n.heads !== was.heads) { when.head = (when.head || []).concat([[G.scene || 'between', Math.round(p.x), Math.round(p.z)].join(' ')]); if (G.inPicture(G.body(her()))) bad.push('head seen'); }
      }
      for (const q of G.crew) { if (at[q.role]?.visible && q.visible && Math.hypot(q.x - at[q.role].x, q.z - at[q.role].z) > 4 && q.f === at[q.role].f) bad.push(q.role + ' jumps in ' + G.scene); at[q.role] = q; }
      was = n; each?.();
    };
    const order = window.__tasks(step, 30, till, run);
    for (let i = 0; i < 60 && !till(); i++) { G.tick(0.2); step(); }
    return { said, bad: [...new Set(bad)], order, when, done: G.scenesDone, flags: { ...G.sceneFlags }, ended: __half(), turned: her().look };
  };
});
CREWS.forEach((team, n) => suite('ballroom ' + team.join(' '), async () => {
  const p = await open('phone-ballroom-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  await ballPlayer(p);
  const runs = await p.evaluate(({ team, n }) => {
    const G = window.__game, out = [];
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      G.toHall('ballroom', team, { cellar: who }); G.tick(0.2); const cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who]));
      out.push({ who, cast, answer: (i + n) % 3, ...window.__ball({ answer: (i + n) % 3, run: i === 2 }) });
      if (G.ended) G.stay();
    }
    return out;
  }, { team, n });
  const kto = (id) => PL.crew[id].kto, S = PL.scenes;
  for (const r of runs) {
    const line = (t) => r.said.findIndex((s) => s.endsWith(': ' + t)), by = (t) => r.said[line(t)]?.replace('📻 ', '').split(':')[0], C = r.cast, B = S.balloon;
    const want = [S.ballroom_dolls.what, S.ballroom_dolls.kids, S.ballroom_dolls.only, ...(r.answer === 2 ? [S.fire_exit.help] : []), S.fire_exit.welded, B.who, B.react[C.pietro], B.react[C.piwnica], B.noise, S.doll_turned.she].map(line);
    ok(want.every((at, k) => at >= 0 && (!k || at > want[k - 1])), `ballroom ${team}, ${r.who} was in the cellar: every line, in this order (${want})`);
    ok([[S.ballroom_dolls.kids, C.pietro], [S.ballroom_dolls.only, C.piwnica], [B.react[C.pietro], C.pietro], [B.react[C.piwnica], C.piwnica], [B.noise, C.baza], [S.doll_turned.she, C.pietro]].every(([t, w]) => by(t) === kto(w)), `ballroom ${team}, ${r.who}: everybody says what is theirs`);
    ok(!r.bad.length && !r.order.some((o) => o.includes(': ')) && r.ended && r.flags.exit_try === ['shoulder', 'kick', 'call'][r.answer] && r.when.head?.length === 1 && r.when.balloon && r.flags.balcony, `ballroom ${team}, ${r.who}: from the gates to the title with the tasks alone; the balloon and one head, and nobody sees it happen (${r.order.join(' → ')}; ${JSON.stringify(r.when)}) ${r.bad}`);
  }
  await noErrors(p);
}));
suite('ballroom saves', async () => {
  const p = await open('phone-ballroom-saves', 844, 390, true);
  await startGame(p, true);
  await ballPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, line = (s) => JSON.parse(JSON.stringify(s)), cuts = [], seen = {}, tape = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data; let auto = null;
    G.debugPanel(false); G.pause(true);
    G.toHall('ballroom'); window.__ball({ answer: 2, each: () => { if (__half()) return; const s = G.scene || 'between', key = s === 'between' ? 'after ' + G.scenesDone.slice(-1) : s; seen[key] = (seen[key] || 0) + 1; if ([2, 16, 45].includes(seen[key])) cuts.push([key, seen[key], line(G.snapshot())]); const d = tape(); if (d.scenes.done.includes('balloon')) auto ??= !!d.haunt.balloon && !d.scenes.flags.first_half; } });
    if (G.ended) G.stay();
    return { auto, saves: cuts.map(([s, k, d]) => { G.restoreSnapshot(line(d)); G.tick(0.1); const same = G.haunt.balloon === !!d.haunt.balloon, e = window.__ball({ answer: 1 }); const got = [s + '@' + k, same && e.ended && !e.bad.length && !e.order.some((o) => o.includes(': ')), same, e.ended, e.bad.join(), e.order.join(' '), G.scene]; if (G.ended) G.stay(); return got; }) };
  });
  ok(r.saves.length >= 14 && r.saves.every((s) => s[1]) && r.auto, `ballroom: saved in the middle of any scene and between them: it goes on to the title; saves by itself after the balloon (${r.auto}; ${r.saves.map((s) => s[0] + (s[1] ? '' : ' FAIL ' + s.slice(2))).join(', ')})`);
  await noErrors(p);
});
suite('ballroom moments', async () => { // running ahead, running away, staring, never turning round; cassettes from v0.13.3
  const p = await open('phone-ballroom-moments', 844, 390, true);
  const small = {}, fits = async (box) => { // the settings on a small phone and on one with the browser's bars
    for (const [w, h] of [[568, 320], [667, 331], [844, 390]]) {
      const n = await p.evaluate(() => window.__game.rendered); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
      small[`${box} ${w}`] = await p.evaluate(([box, n]) => { const r = [...document.querySelectorAll(`${box} [data-page=settings] > *, ${box} [data-page=settings] input`)].map((e) => e.getBoundingClientRect()); return [r.length > 8 && r.every((b) => b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth), Math.min(...[...document.querySelectorAll(`${box} [data-page=settings] input`)].map((e) => e.getBoundingClientRect().height)), window.__game.rendered - n]; }, [box, n]);
      if (box === '#menu' || w !== 844) await p.screenshot({ path: `screenshots/settings-${box.slice(1)}-${w}.png` });
    }
  };
  await p.tap('#menu [data-go="settings"]').catch(() => {}); await fits('#menu'); await p.tap('#menu [data-page="settings"] [data-go="main"]');
  await startGame(p, true);
  await ballPlayer(p);
  const first = await p.evaluate(async () => { const G = window.__game, two = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))), n = () => G.stats().geometries; G.debugPanel(false); G.pause(true); await two(); const a = n(); G.toHall('ballroom'); G.teleport(31.5, 17, 0, 0, 1); G.tick(0.2); await two(); G.teleport(31.5, 4, Math.PI, 0, 1); G.tick(0.2); await two(); return [a, n()]; });
  ok(first[1] <= first[0], `everything in the ballroom has reached the graphics chip while the game was loading: no hitch at the first look through the open gates (${first} geometries)`);
  await p.evaluate(() => window.__game.action('pause')); await p.tap('#pause [data-go="settings"]');
  const bright = await p.evaluate(async () => { const G = window.__game, wait = () => new Promise((d) => setTimeout(d, 120)), i = document.querySelector('#pause [data-set=brightness]'), was = i.value, n = G.rendered; i.value = 1.6; i.dispatchEvent(new Event('input', { bubbles: true })); await wait(); const drawn = G.rendered - n; i.value = was; i.dispatchEvent(new Event('input', { bubbles: true })); const r = [...document.querySelectorAll('#pause [data-page=settings] > *')].map((e) => e.getBoundingClientRect()); return { drawn, fits: r.every((b) => b.top >= 0 && b.bottom <= innerHeight), state: G.state }; });
  ok(bright.drawn >= 1 && bright.fits && bright.state === 'paused', `settings in the pause: all of them fit on a phone, and the game behind them shows the new brightness (${JSON.stringify(bright)})`);
  await fits('#pause');
  ok(Object.values(small).every((s) => s[0] && s[1] >= 32) && small['#pause 568'][2] >= 1, `settings fit on small phones too, the sliders are as high as a thumb needs, and after the screen turns the game is drawn again behind them (${JSON.stringify(small)})`);
  await p.tap('#pause [data-page="settings"] [data-go="main"]'); await p.tap('#pause [data-go="resume"]');
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, done = (id) => G.scenesDone.includes(id), until = (cond, s = 60, each) => { for (let t = 0; t < s; t += 0.1) { if (cond()) return Math.round(t * 10) / 10; if (G.choice) G.choose(0); G.tick(0.1); each?.(); } return null; };
    G.debugPanel(false); G.pause(true);
    // among the dolls you cannot run; afterwards you can
    const speed = () => { const a = G.pos(); for (let i = 0; i < 10; i++) G.tick(0.1, { moveY: 1, run: true }); const b = G.pos(); return Math.hypot(a.x - b.x, a.z - b.z); };
    G.toHall('ballroom'); G.teleport(31.5, 30, 0, 0, 1); G.tick(1); const hall = speed(); G.teleport(33, 17, 0, 0, 1); G.tick(1); out.speed = [hall, speed()];
    // nothing is said until the torch finds a doll; and it goes on when you look at the wall all the time
    G.toHall('ballroom'); G.teleport(31.5, 18.5, Math.PI, 0, 1); G.tick(1); out.quiet = G.ballroom.slow && !G.subtitle; out.dark = until(() => G.sceneFlags.dolls_seen, 20);
    // never turning round after the squeak; turning at once
    const before = () => { G.toHall('balloon'); G.teleport(31.5, 2, 0, 0, 1); return until(() => G.ballroom.back >= 0, 20); };
    out.squeak = before(); out.never = until(() => G.sceneFlags.balloon_seen, 30); before(); G.tick(0.5); G.teleport(31.5, 2, Math.PI, 0.25, 1); out.turns = until(() => G.sceneFlags.balloon_seen, 5);
    // staring at the boy all the time: the view is led to the door once, and nothing changes in the picture
    G.toHall('balloon'); G.teleport(31.5, 2, Math.PI, 0.2, 1); let bad = 0, had = false; until(() => G.haunt.balloon, 40, () => { if (G.haunt.balloon && !had) { had = true; if (G.inPicture(G.balloonAt)) bad++; } }); out.stare = [G.haunt.balloon, bad];
    // away in the middle of it: out into the hall, and it still ends
    before(); G.teleport(31.5, 26, Math.PI, 0, 1); out.fled = until(__half, 90);
    // back out before the torch has found anybody: the task is still there; both of them never in one place
    G.toHall('ballroom'); G.teleport(31.5, 18.8, Math.PI, 0, 1); G.tick(0.5); G.teleport(31.5, 27, 0, 0, 1); G.tick(4); out.out = [G.scene, G.task?.id].join();
    G.toHall('ballroom'); G.tick(0.5); let close = 0, shut = 0; const two = () => { const [a, b] = G.crew.filter((q) => q.follow); if (!a || !b || a.f !== b.f) return; const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < 0.45) { shut += 0.2; close = Math.max(close, shut); } else shut = 0; };
    window.__walk({ x: 31.5, z: 15, f: 1 }, { each: two }); for (let i = 0; i < 30; i++) { G.tick(0.2); two(); } out.close = close;
    // at the door you stay there until the squeak
    G.toHall('exit'); G.teleport(31.5, 2.2, 0, 0, 1); until(() => G.ballroom.holding, 10); const at = G.pos(); for (let i = 0; i < 10; i++) G.tick(0.1, { moveY: -1 }); out.held = Math.hypot(G.pos().x - at.x, G.pos().z - at.z);
    // away before the door: the scene waits
    G.toHall('exit'); G.teleport(31.5, 30, 0, 0, 1); G.tick(20); out.waits = [G.scene, G.task?.id, done('fire_exit')].join();
    // into the ballroom without the recording: they come after you
    G.toHall('gates'); G.teleport(45.3, 38.4, Math.PI, 0, 1); until(() => G.doors.gates.open, 15); until(() => done('ballroom_open'), 30); G.teleport(31.5, 16, 0, 0, 1); out.alone = [until(() => done('ballroom_walk'), 30) !== null, until(() => done('ballroom_dolls'), 60) !== null, G.crew.filter((q) => q.f === 1 && q.z < 20).map((q) => q.role).sort().join('+'), G.task?.id];
    // a cassette from v0.13.3: after the recording, and one whose night was over
    const tape = (d) => { localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 9, savedAt: 1, info: {}, data: d })); G.forget(); G.load(3); G.tick(1); };
    G.toHall('ballroom'); G.tick(0.2); const d = JSON.parse(JSON.stringify(G.snapshot())); delete d.scenes.flags.to_ballroom; d.scenes.done = d.scenes.done.filter((x) => x !== 'ballroom_walk'); d.tasks = { task: null };
    tape(d); out.old = until(() => G.task?.id === 'ballroom', 30) !== null; const e = JSON.parse(JSON.stringify(d)); e.events.flags.ended = true; e.scenes.done.push('balcony_open'); e.clock = 85800; tape(e); out.over = [until(() => G.task?.id === 'ballroom', 30) !== null, G.ended];
    // the panel
    out.jumps = ['ballroom', 'exit', 'balloon', 'leave'].map((id) => { G.toHall(id); G.tick(1); const x = [id, G.zone(), G.task?.id ?? G.scene, G.haunt.balloon].join(':'); return x; });
    return out;
  });
  ok(r.speed[0] > 1.5 && r.speed[1] < r.speed[0] * 0.6, `ballroom: you do not run among the dolls (${r.speed.map((x) => x.toFixed(2))} m in a second)`);
  ok(r.quiet && r.dark !== null, `ballroom: silence until the torch finds one of them, but not for ever (${r.dark} s)`);
  ok(r.squeak !== null && r.never > 15 && r.turns !== null && r.turns < 2, `balloon: the squeak comes behind you; the scene goes on when you turn round, or after a while anyway (${JSON.stringify([r.squeak, r.never, r.turns])})`);
  ok(r.stare[0] && !r.stare[1], `balloon: whoever stares at the boy never sees him let go (${r.stare})`);
  ok(r.fled !== null && r.waits === ',exit,false' && r.out === 'ballroom_dolls,ballroom' && r.held < 0.05, `ballroom: running away does not lock anything (${JSON.stringify([r.fled, r.waits, r.out, r.held])})`);
  ok(r.close < 1.5, `ballroom: the two behind you do not stand in each other (${r.close} s at most)`);
  ok(r.alone[0] && r.alone[1] && r.alone[2] === 'pietro+piwnica' && r.alone[3] === 'exit', `ballroom: whoever goes in alone is caught up with (${JSON.stringify(r.alone)})`);
  ok(r.old && r.over[0] && !r.over[1], `cassettes from v0.13.3 go on into the ballroom, also when that night was over (${JSON.stringify([r.old, r.over])})`);
  ok(r.jumps.join() === 'ballroom:Hol:ballroom:false,exit:Sala balowa:exit:false,balloon:Sala balowa:balloon:false,leave:Sala balowa:leave:true', `debug: jumps to the ballroom, the door, the balloon and the way out (${r.jumps})`);
  await noErrors(p);
});

// ---------- v0.15: the rooms of the children, the crying, 203, the lift (docs/AKT-2.md, scenes 17–23) ----------
const kidsPlayer = (p) => p.evaluate(() => {
  const G = window.__game;
  // from where you are to the title with the tasks alone; answers = { scene: which one }; each change of the signs, the girl, the others in her room, the one in the hall and the prints is looked at in the picture
  window.__kids = ({ answers = {}, run = false, each, till = () => G.ended || G.scenesDone.includes('attic_camera'), max = 40 } = {}) => {
    const over = () => G.ended || G.scenesDone.includes('attic_camera'); // v0.16 goes on from there
    const said = [], bad = [], when = {}, at = {}, K = G.kidsParts(), look = () => { const s = G.kids; return { corridor: s.signs.includes('corridor'), behind: s.signs.includes('behind'), landing: s.signs.includes('landing'), girl: s.dolls.girl, ring: s.dolls.ring, hall: G.gatesLook === 'doll', up: s.up }; };
    const D = G.dollParts(), points = { corridor: () => K.places.corridor, behind: () => K.places.behind, landing: () => K.places.landing, girl: () => G.body(D.up[0]), ring: () => D.up.slice(1).flatMap(G.body), hall: () => D.spots('doll').slice(1).flatMap(G.body), up: () => K.steps };
    let last = '', was = look(), t = 0, talked = 0;
    const step = () => {
      const s = G.subtitle; if (s && s !== last) said.push(s); last = s; t += 0.2;
      if (G.choice) G.choose(Math.min(answers[G.scene] ?? 0, G.choice.length - 1));
      const now = look(), f = G.sceneFlags;
      for (const k in now) if (now[k] !== was[k]) { when[(now[k] ? '+' : '-') + k] = [G.scene || 'between', G.zone(), G.kids.dark > 0 ? 'dark' : ''].join(' ').trim(); if (!(G.kids.dark > 0) && G.inPicture(points[k]().filter((q) => f.fake_signs || !q.many))) bad.push(k + ' seen'); }
      was = now;
      for (const q of G.crew) { if (at[q.role]?.visible && q.visible && q.f === at[q.role].f && Math.hypot(q.x - at[q.role].x, q.z - at[q.role].z) > 4) bad.push(q.role + ' jumps in ' + G.scene); at[q.role] = q; }
      if (f.gone_piwnica) { const q = G.crew.find((c) => c.role === 'piwnica'); if (q.visible) bad.push('the lost one is here'); if (G.radio.current?.who === f.lost) bad.push('the lost one speaks'); }
      if (G.kids.trail && G.inPicture([G.kids.trail]) && G.kids.sobs !== talked && Math.abs(G.pos().yaw - Math.PI / 2) < 0.6) talked = G.kids.sobs;
      each?.();
    };
    const order = window.__tasks(step, max, till, run);
    for (let i = 0; i < 100 && !till(); i++) { G.tick(0.2); step(); }
    return { said, bad: [...new Set(bad)], order, when, seconds: Math.round(t), done: G.scenesDone, flags: { ...G.sceneFlags }, ended: over(), scene: G.scene, pos: G.pos() };
  };
});
CREWS.forEach((team, n) => suite('kids ' + team.join(' '), async () => {
  const p = await open('phone-kids-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  await kidsPlayer(p);
  const { runs, log } = await p.evaluate(({ team, n }) => {
    const G = window.__game, out = [], log = window.__course();
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      log.push(`--- ${who}`);
      const o = { cellar: who, fake_signs: (i + n) % 2 === 0, paper: i % 2 ? 'nobody' : 'boss', heard: (i + n) % 2 ? 'doubt' : 'insist', turn_back: ['promise', 'honest', 'human'][i] };
      G.toHall('argument', team, o); G.tick(0.2); const cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who]));
      const answers = { argument: i % 2, child_seen: (i + n) % 2, cry_near: (i + (n >> 1)) % 2, rewind_seen: i % 2, occult_signs: n % 2, lift_plan: i % 2 };
      out.push({ who, o, answers, cast, ...window.__kids({ answers, run: i === 2 }) });
      if (G.ended) G.stay();
    }
    return { runs: out, log };
  }, { team, n });
  writeFileSync(`screenshots/przebieg-2-${team.join('-')}.txt`, log.join('\n'));
  if (process.env.SHOW) for (const r of runs) console.log(r.who, JSON.stringify(r.cast), r.seconds + ' s', r.order.join(' → '), '\n', JSON.stringify(r.when), r.scene, JSON.stringify(r.pos), '\n  ' + r.said.join('\n  '));
  const kto = (id) => PL.crew[id].kto, S = PL.scenes;
  for (const r of runs) {
    const C = r.cast, F = r.flags, fill = (t) => t.replace('{piwnica}', kto(C.piwnica)), line = (t) => r.said.findIndex((s) => s.endsWith(': ' + fill(t))), by = (t) => r.said[line(t)]?.replace('📻 ', '').split(':')[0], own = (o, id) => (typeof o === 'string' ? o : o[id]);
    const help = !r.answers.cry_near, seer = F.seer, mate = [C.pietro, C.piwnica].find((x) => x !== seer);
    const want = [S.argument[r.o.paper], S.argument.ladder, S.kids_corridor.theirs, S.kids_room.sunday, S.kids_room.packed[[C.pietro, C.piwnica].includes('ewa') ? 'ewa' : 'magda'], S.child_seen.there[seer], S.child_seen['calm_' + seer][mate], S.child_seen.only_you, own(S.ladder.was_not, C.pietro), S.ladder.welded, r.o.fake_signs ? S.signs_seen.how_many : S.signs_seen.never, S.signs_seen.wet, S.crying.someone, help ? S.cry_help.out : S.cry_leave.dont_turn, S.hurry.quick, S.rewind_seen.minute, S.rewind_seen.keys, S.occult_signs.burnt, S.occult_signs.occult[team.includes('tomek') ? 'tomek' : 'zbyszek'], S.occult_signs.empty, S.lift_plan.lift[C.piwnica], S.lift_ride.riding, S.lift_ride.talk[C.piwnica], S.lift_ride.call, S.lift_empty[{ ewa: 'scarf', magda: 'token', tomek: 'rosary', zbyszek: 'flask' }[C.piwnica]], S.lift_empty.who, S.stairs_prints.where, S.stairs_prints.maybe, S.to_attic.feet, S.to_attic.up, S.attic_camera.have].map(line);
    ok(want.every((at, k) => at >= 0 && (!k || at > want[k - 1])), `kids ${team}, ${r.who} was in the cellar: every line, in this order (${want})`);
    ok([[S.argument.ladder, C.pietro], [S.kids_corridor.theirs, C.piwnica], [S.kids_room.sunday, mate], [S.child_seen.there[seer], seer], [S.child_seen.only_you, C.baza], [S.lift_ride.riding, C.piwnica], [S.lift_ride.call, C.pietro]].every(([t, w]) => by(t) === kto(w)) && seer !== C.baza, `kids ${team}, ${r.who}: everybody says what is theirs`);
    ok(!r.bad.length && !r.order.some((o) => o.includes(': ')) && r.ended && F.second && F.lost === C.piwnica && r.when['+corridor'] && r.when['+hall'] && r.when['-hall'] && r.when['+up'] && !!r.when['+ring'] === help && F.ran_2, `kids ${team}, ${r.who}: from the quarrel to the title with the tasks alone; nothing changes in sight, whoever is lost stays lost (${r.order.join(' → ')}; ${JSON.stringify(r.when)}; ${r.seconds} s) ${r.bad} ${r.ended ? '' : r.scene + JSON.stringify(r.pos)}`);
  }
  await noErrors(p);
}));

suite('kids saves', async () => {
  const p = await open('phone-kids-saves', 844, 390, true);
  await startGame(p, true);
  await kidsPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, line = (s) => JSON.parse(JSON.stringify(s)), cuts = [], seen = {}, scenes = new Set(), autos = new Set();
    G.debugPanel(false); G.pause(true);
    for (const cry of [0, 1]) { // two nights: help her, leave her
      G.toHall('argument', undefined, { fake_signs: !cry });
      window.__kids({ answers: { cry_near: cry }, each: () => { if (G.ended) return; const s = G.scene || 'between', key = cry + (s === 'between' ? 'after ' + G.scenesDone.slice(-1) : s); scenes.add(s); seen[key] = (seen[key] || 0) + 1; if ((cry ? /cry_leave|crying/.test(key) : true) && [3, 30].includes(seen[key])) cuts.push([key, seen[key], line(G.snapshot())]); const d = JSON.parse(localStorage.getItem('noc-otwarcia.tape.1') || 'null')?.data; if (d) for (const id of d.scenes.done) autos.add(id); } });
      if (G.ended) G.stay();
    }
    return { autos: [...autos], scenes: [...scenes], cuts };
  });
  const parts = await Promise.all([0, 1, 2].map(async (k) => { // three pages play on from the cuts
    const q = k ? await open('phone-kids-saves-' + k, 844, 390, true) : p;
    if (k) { await startGame(q, true); await kidsPlayer(q); }
    const got = await q.evaluate((cuts) => { const G = window.__game; G.debugPanel(false); G.pause(true); return cuts.map(([s, n, d]) => { if (G.ended) G.stay(); G.restoreSnapshot(JSON.parse(JSON.stringify(d))); G.tick(0.1); const had = G.scenesDone.length, more = () => G.ended || G.scenesDone.includes("attic_camera") || (!G.scene && G.scenesDone.length >= had + 4), e = window.__kids({ answers: { child_seen: 1, cry_near: 1 }, till: more }), bad = e.bad.filter((b) => !b.includes('jumps')), fine = more() && !bad.length && !e.order.some((o) => o.includes(': ')) && !G.ended; return [s + '@' + n, fine, e.ended, bad.join(), e.order.join(' '), e.scene, JSON.stringify(e.pos)]; }); }, r.cuts.filter((_, i) => i % 3 === k));
    if (k) await noErrors(q);
    return got;
  }));
  const saves = parts.flat();
  ok(saves.length >= 50 && saves.every((s) => s[1]), `kids: saved in the middle of any scene and between them, it goes on, four more scenes or to the title (${saves.length} cassettes; ${saves.filter((s) => !s[1]).map((s) => s.join(' ')).join(' | ')})`);
  const must = ['argument', 'child_seen', 'ladder', 'cry_help', 'cry_leave', 'rewind_seen', 'occult_signs', 'lift_ride', 'lift_empty', 'stairs_prints'];
  ok(must.every((id) => r.autos.includes(id)), `kids: the game saves by itself after every scene (${must.filter((id) => !r.autos.includes(id))})`);
  await noErrors(p);
});
suite('kids moments', async () => { // running ahead, running away, staring, coming late; cassettes from the end of the first half; the panel
  const p = await open('phone-kids-moments', 844, 390, true);
  await startGame(p, true);
  await kidsPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, done = (id) => G.scenesDone.includes(id), until = (cond, s = 60, each) => { for (let t = 0; t < s; t += 0.1) { if (cond()) return Math.round(t * 10) / 10; if (G.choice) G.choose(0); G.tick(0.1); each?.(); } return null; };
    const go = (each) => { const e = window.__kids({ each }); const fine = e.ended && !e.bad.length && !e.order.some((o) => o.includes(': ')); if (G.ended) G.stay(); return fine || [e.scene, e.bad.join(), e.order.join(' '), JSON.stringify(e.pos)].join(' '); };
    G.debugPanel(false); G.pause(true);
    // the prologue of it: straight past everything to the window, and away again at once
    G.toHall('kids'); G.teleport(1.8, 33, Math.PI / 2, 0, 2); G.tick(6); out.ahead = go();
    G.toHall('ladder'); G.teleport(3, 33, Math.PI / 2, 0, 2); G.tick(2); G.teleport(31.5, 30, 0, 0, 1); G.tick(20); out.fled = go();
    // staring at the corridor from the window: the signs wait until you look away, and the game does not hang
    G.toHall('ladder'); G.teleport(3, 33, Math.PI / 2, 0, 2); until(() => G.sceneFlags.signs_due, 30); G.teleport(1.6, 33, -Math.PI / 2, 0, 2); let stare = 0; for (let i = 0; i < 100; i++) { G.tick(0.1); if (i > 20) G.teleport(1.6, 33, -Math.PI / 2, 0, 2); if (G.kids.signs.includes('corridor') && i > 25) stare++; } out.stare = stare; G.teleport(3, 33, Math.PI / 2, 0, 2); out.then = until(() => G.kids.signs.includes('corridor'), 10) !== null;
    // away from her while it asks; the dark: three seconds, the girl gone, five others, and nobody in your way
    G.toHall('cry'); until(() => G.task?.id === 'crying', 30); out.cries = G.kids.sobs; G.teleport(11.9, 29.6, -2, -0.2, 2); until(() => G.choice, 10); out.asked = G.choice?.length; G.teleport(31.5, 30, 0, 0, 1); G.tick(1); out.dropped = [G.choice, G.sceneFlags.cry]; out.away = go();
    // beside her while they still talk in the corridor: that is not walking past; the wall between you and her: no question
    G.toHall('cry'); until(() => G.sceneFlags.crying, 30); G.teleport(13.45, 29.7, -2, -0.2, 2); G.tick(3); out.beside = [G.sceneFlags.cry_passed, until(() => G.choice, 20) !== null]; G.toHall('cry'); until(() => G.task?.id === 'crying', 30); G.teleport(13, 32.3, 0, 0, 2); G.tick(2); out.wall = G.choice;
    G.toHall('cry'); until(() => G.task?.id === 'crying', 30); G.teleport(11.9, 29.6, -2, -0.2, 2); for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.1); G.choose(0); const t0 = until(() => G.kids.dark > 0, 30), lit = []; let dark = 0; while (G.kids.dark > 0 && dark < 10) { lit.push(G.kids.light); G.tick(0.1); dark += 0.1; } const at = G.pos(); for (let i = 0; i < 10; i++) G.tick(0.1, { moveY: 1, lookX: 0.05 });
    out.dark = [t0 !== null, Math.round(dark * 10) / 10, Math.max(...lit), G.kids.light > 0, G.kids.dolls.girl, G.kids.dolls.ring, G.crew.some((c) => c.dark)]; G.teleport(12.4, 29.8, 0.6, 0, 2); out.solid = G.level.isSolid(2, 11, 28); out.out = window.__walk({ x: 11.5, z: 33, f: 2 }); out.ring = go();
    // walked past her door: she comes after you, and is silent when you turn round
    G.toHall('cry'); until(() => G.task?.id === 'crying', 30); G.teleport(13.6, 33, -Math.PI / 2, 0, 2); until(() => done('cry_leave') || G.sceneFlags.cry === 'leave', 20); G.teleport(8, 33, -Math.PI / 2, 0, 2); G.tick(0.5); const s0 = G.kids.sobs; G.tick(6); const s1 = G.kids.sobs; G.teleport(8, 33, Math.PI / 2, 0, 2); G.tick(1); const s2 = G.kids.sobs; G.tick(6); out.trail = [s1 - s0, G.kids.sobs - s2, G.kids.trail?.x < 8]; out.left = go();
    // straight to the hall past the monitor: you meet her there, and need no tape
    G.toHall('k1'); G.teleport(45, 38.4, Math.PI, 0, 1); until(() => G.sceneFlags.hall_doll, 40); G.teleport(45.5, 27, 0, 0, 3); G.tick(2); out.stays = G.gatesLook; G.teleport(31.5, 38, 0, -0.05, 1); out.met = [until(() => G.sceneFlags.hall_known, 5) !== null, G.gatesLook]; out.missing = G.dollParts().list.length; out.hall = go();
    // the lift: into it yourself; not waiting for whoever goes; down before the voice breaks off
    G.toHall('lift'); G.teleport(41.9, 21.5, -Math.PI / 2, 0, 3); G.tick(3); out.inside = G.level.isSolid(3, 41, 21); out.lift = go();
    G.toHall('lift'); G.tick(1); G.teleport(37, 23, -1, 0, 3); until(() => G.sceneFlags.aboard, 40); G.teleport(39, 22, -1.5, 0, 1); out.soon = [until(() => done('lift_ride'), 60) !== null, G.sceneFlags.gone_piwnica, G.crew.find((c) => c.role === 'piwnica').visible]; out.empty = go();
    // nothing of theirs is left on the radio either: a message nobody has picked up, the last sentence
    G.toHall('lift'); G.tick(1); G.say({ magda: 'idle1', ewa: 'idle2', tomek: 'idle3', zbyszek: 'idle4' }[G.crew.find((c) => c.role === 'piwnica').who], true); const kept = G.radio.queue.length; G.teleport(37, 23, -1, 0, 3); until(() => G.sceneFlags.gone_piwnica, 90); G.tick(0.2); G.reach(); G.tick(0.2); out.after = [G.radio.queue.length, G.radio.current?.who === G.sceneFlags.lost, G.radio.ask, kept];
    // a cassette saved with the thing already in your hand: it is not asked for again
    G.toHall('lift'); G.tick(1); G.teleport(37, 23, -1, 0, 3); until(() => G.sceneFlags.aboard, 40); G.teleport(39.5, 21.5, -Math.PI / 2, 0, 1); until(() => G.scene === 'lift_empty' && G.task?.id === 'lift_item', 60); until(() => { G.action('hand'); return G.sceneFlags.lift_taken; }, 10); G.save(3); G.load(3); G.tick(3); out.again = [G.sceneFlags.lift_taken, G.task?.id === 'lift_item']; out.taken = go();
    // whoever is lost: not on any camera, not on the radio, not in the way
    G.toHall('empty'); G.tick(1); out.lost = [G.crew.find((c) => c.role === 'piwnica').visible, ['idle1', 'idle2', 'idle3', 'idle4'].filter((id) => G.say(id, true)).length]; G.drain();
    // the prints: not while you stand on the stairs, and they lead to the door
    G.toHall('prints'); G.teleport(18, 32.6, 0, 0, 1); G.tick(2); out.early = G.kids.up; G.teleport(45, 38.4, Math.PI, 0, 1); until(() => G.scene === 'stairs_prints', 10); G.tick(1); G.teleport(18, 32.6, 0, 0, 1); out.waits = until(() => G.sceneFlags.prints_up, 5) !== null; out.prints = go();
    // a cassette from the end of the first half, v0.14.1
    G.toHall('argument'); G.tick(0.2); const d = JSON.parse(JSON.stringify(G.snapshot())); delete d.scenes.flags.second; Object.assign(d.scenes.flags, { first_half: true, half_over: true }); d.scenes.done = d.scenes.done.filter((x) => x !== 'regroup'); d.scenes.current = null; d.tasks = { task: null }; d.events.flags.ended = true; d.player = { ...d.player, x: 31.5, z: 27, f: 1 };
    localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 9, savedAt: 1, info: { ended: true }, data: d })); G.forget(); G.load(3); out.old = [until(() => G.task?.id === 'regroup', 20) !== null, G.ended, G.crew.filter((c) => c.visible).length]; out.goes = go();
    out.jumps = ['argument', 'kids', 'ladder', 'signs', 'cry', 'back', 'k1', 'burnt', 'lift', 'empty', 'prints', 'attic'].map((id) => { G.toHall(id); G.tick(1); return [id, G.zone(), G.task?.id ?? '-', G.scene ?? '-'].join(':'); });
    return out;
  });
  const { jumps, ...rest } = r, say = JSON.stringify(rest);
  if (process.env.SHOW) console.log(say, jumps);
  for (const k of ['ahead', 'fled', 'away', 'ring', 'left', 'hall', 'lift', 'empty', 'taken', 'prints', 'goes']) ok(r[k] === true, `kids: whoever runs ahead, away or the other way still gets to the end (${k}: ${r[k]})`);
  ok(r.dropped[0] === null && r.dropped[1] === 'leave' && !r.beside[0] && r.beside[1] && !r.wall && r.solid && r.stays === 'doll' && r.waits, `kids: walking away is an answer, no question through a wall, the five are solid, the one in the hall waits to be seen, the prints come while you stand on the stairs (${JSON.stringify([r.dropped, r.beside, r.wall, r.solid, r.stays, r.waits])})`);
  ok(!r.after[1] && !r.after[0] && !r.after[2] && r.after[3] && r.again[0] && !r.again[1], `the lift: nothing of theirs is left on the radio; a thing taken is not asked for again (${JSON.stringify([r.after, r.again])})`);
  ok(!r.stare && r.then, `kids: no sign appears on a wall you look at (${r.stare}, ${r.then})`);
  ok(r.cries > 0 && r.asked === 2 && r.dark[0] && Math.abs(r.dark[1] - T.kids.dark) < 0.25 && !r.dark[2] && r.dark[3] && !r.dark[4] && r.dark[5] && r.out, `crying: ${T.kids.dark} s without any light, then the corner is empty and they stand behind you; there is a way out between them (${JSON.stringify([r.cries, r.asked, r.dark, r.out])})`);
  ok(r.trail[0] > 0 && !r.trail[1] && r.trail[2], `crying: left alone she comes after you, and is silent as soon as you look back (${r.trail})`);
  ok(r.met[0] && r.met[1] === 'doll', `the hall: whoever meets her there needs no tape (${r.met})`);
  ok(r.inside && r.soon[0] && r.soon[1] && !r.soon[2] && !r.lost[0] && r.lost[1] < 3, `the lift: nobody gets into it but the one who goes; whoever is lost is nowhere (${JSON.stringify([r.inside, r.soon, r.lost])})`);
  ok(!r.early && r.old[0] && !r.old[1] && r.old[2] === 3, `cassettes from the end of the first half go on (${JSON.stringify(r.old)})`);
  ok(jumps.join() === ['argument:Hol:regroup', 'kids:Korytarz:ladder', 'ladder:Korytarz:ladder', 'signs:Korytarz:way_back', 'cry:Korytarz', 'back:Klatka: piętro 1:way_back', 'k1:Hol', 'burnt:Apartament 203', 'lift:Galeria: piętro 2', 'empty:Hol:lift_down', 'prints:Hol', 'attic:Klatka: strych:attic'].map((s, i) => (jumps[i]?.startsWith(s) ? jumps[i] : s)).join(), `debug: jumps to every scene of it (${jumps})`);
  await noErrors(p);
});

// ---------- v0.16: the fall, the smear, the tapes, alone (docs/AKT-2.md, scenes 24–28) ----------
const fallPlayer = (p) => p.evaluate(() => {
  const G = window.__game;
  // from where you are to the title with the tasks alone: turns round when the small feet come, looks away from her in the cellar. phone = picks it up
  window.__fall = ({ answers = {}, run = false, phone = false, turn = true, each, till = () => G.scenesDone.includes('cellar_doll'), max = 30 } = {}) => { // v0.17 goes on from there
    const said = [], bad = [], when = {}, P = G.fallParts(), role = (r) => G.crew.find((q) => q.role === r), look = () => ({ broken: G.fall.broken, lies: !!G.sceneFlags.fell && role('pietro').visible, blood: G.fall.blood, doll: G.fall.taken && !G.sceneFlags.doll_gone, baza: role('baza').visible });
    const points = { broken: () => P.points.edge, lies: () => [], blood: () => [], doll: () => P.points.she, baza: () => G.body(role('baza')) };
    let last = '', was = look(), t = 0, blank = 0, called = false;
    const step = () => {
      const s = G.subtitle, f = G.sceneFlags, st = G.fall; if (s && s !== last) said.push(s); last = s; t += 0.2;
      if (G.choice) G.choose(Math.min(answers[G.scene] ?? 0, G.choice.length - 1));
      const p = G.pos(), away = (at) => G.teleport(p.x, p.z, Math.atan2(at.x - p.x, at.z - p.z), 0, p.f);
      if (turn && f.fall_due && st.due > 6.2 && p.f === 4) away({ x: 17.5, z: 31 });
      if (st.taken && !f.doll_gone && st.met > 1.2) away({ x: 5.75, z: 32.9 });
      if (phone && st.rang && !f.hotel_phone && !called && p.f === 1) { G.teleport(37, 34.2, -Math.PI / 2, -0.2, 1); G.tick(0.2); called = G.action('hand') !== false; for (let k = 0; called && k < 200 && P.holding; k++) { G.tick(0.2); step(); } G.teleport(p.x, p.z, p.yaw, 0, p.f); }
      if (!f.face) blank = st.empty || blank;
      const now = look(); for (const k in now) if (now[k] !== was[k]) { when[(now[k] ? '+' : '-') + k] = [G.scene || 'between', G.zone(), st.dark > 0 ? 'dark' : ''].join(' ').trim(); if (!(st.dark > 0) && !G.monitor.sitting && G.inPicture(points[k](), undefined, k !== 'broken')) bad.push(k + ' seen in ' + (G.scene || 'between')); } was = now;
      if (now.lies && !G.monitor.sitting && G.inPicture(P.points.lies, undefined, false)) bad.push('the one who fell is seen');
      const c = G.radio.current?.who; for (const r of ['pietro', 'piwnica', 'baza']) if (f['gone_' + r]) { if (role(r).visible) bad.push(r + ' is still here'); if (c === role(r).who) bad.push(r + ' still speaks'); }
      each?.();
    };
    const order = window.__tasks(step, max, till, run);
    for (let i = 0; i < 150 && !till(); i++) { G.tick(0.2); step(); }
    return { said, bad: [...new Set(bad)], order, when, blank, seconds: Math.round(t), done: G.scenesDone, flags: { ...G.sceneFlags }, ended: till(), scene: G.scene, pos: G.pos() };
  };
});
CREWS.forEach((team, n) => suite('fall ' + team.join(' '), async () => {
  const p = await open('phone-fall-' + team.join('-'), 844, 390, true);
  await startGame(p, true); await fallPlayer(p);
  const { runs, log } = await p.evaluate(({ team, n }) => {
    const G = window.__game, out = [], log = window.__course();
    G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      log.push(`--- ${who}`); const o = { cellar: who, wife_call: i % 2 ? 'answered' : 'ignored' }, answers = { fall_voice: (i + n) % 2, trail_ends: i % 2, phone: (i + (n >> 1)) % 2 };
      G.toHall('attic', team, o); for (let k = 0; k < 600 && !G.scenesDone.includes('attic_camera'); k++) { const t = G.task; if (t?.id === 'attic') G.teleport(13, 33, Math.PI / 2, 0, 4); G.tick(0.2); if (G.choice) G.choose(0); }
      G.tick(0.2); const cast = Object.fromEntries(G.crew.map((q) => [q.role, q.who])), before = G.ended;
      out.push({ who, o, answers, cast, before, phone: i < 2, ...window.__fall({ answers, run: i === 2, phone: i < 2 }), things: G.fall.things });
      if (G.ended) G.stay();
    }
    return { runs: out, log };
  }, { team, n });
  writeFileSync(`screenshots/przebieg-3-${team.join('-')}.txt`, log.join('\n'));
  if (process.env.SHOW) for (const r of runs) console.log(r.who, JSON.stringify(r.cast), r.seconds + ' s', r.order.join(' → '), '\n', JSON.stringify(r.when), r.scene, JSON.stringify(r.pos), '\n  ' + r.said.join('\n  '));
  const S = PL.scenes, crew = PL.crew;
  for (const r of runs) {
    const C = r.cast, F = r.flags, she = (id) => !!crew[id].she, own = (o, id) => (typeof o === 'string' ? o : o[id]);
    const fill = (t) => t.replace(/\{(\w+) ([^}]+)\}/g, (_, role, k) => (k.includes('|') ? k.split('|')[she(C[role]) ? 1 : 0] : crew[C[role]][k])), line = (t) => r.said.findIndex((s) => s.endsWith(': ' + fill(t)));
    const want = [S.attic_fall.rail, S.attic_fall.seen, S.attic_fall.stay, ...(r.who === team[2] ? [] : [S.fall_voice.what, S.fall_voice.name, S.fall_voice.here, own(S.fall_voice.leg, C.pietro), S.fall_voice.slipped, S.fall_voice.near, S.fall_voice.turned]), own(S.dragged.talk, C.pietro), S.taken.name, S.landing.what, S.landing.torch, S.trail_ends.no_way, S.trail_ends.back, own(S.tapes.waited, C.baza), S.tape_k2.no, S.tape_k3.who, S.tape_k1.down, S.tape_k4.name, ...(r.phone ? [...(r.o.wife_call === 'ignored' ? [S.phone.mum] : []), S.phone.friday] : [])].map(line);
    ok(want.every((at, k) => at >= 0 && (!k || at > want[k - 1])) && !r.said.some((s) => /[{}|]|undefined/.test(s)), `fall ${team}, ${r.who} was lost in the lift: every line, in this order (${want})`);
    const after = r.said.slice(line(S.tape_k1.down) + 1).filter((s) => !/^(Nowak|Dziecko|Ty)/.test(s)); ok(!after.length, `fall ${team}, ${r.who}: once the base is empty only Nowak speaks (${after})`);
    ok(!r.before && !r.bad.length && !r.order.some((o) => o.includes(': ')) && r.ended && !F.title_shown && F.alone && F.doll_gone && F.gone_pietro && F.gone_baza && r.things.join() === C.baza && F.hotel_phone === (r.phone ? 'answered' : 'ignored') && r.blank >= 5, `fall ${team}, ${r.who}: from the attic to the empty place in front of the camera with the tasks alone; nothing changes in sight; five seconds of nothing before the face (${r.blank}; ${r.order.join(' → ')}; ${JSON.stringify(r.when)}; ${r.seconds} s; ${r.bad}; ${r.things}; ${F.hotel_phone})`);
  }
  await noErrors(p);
}));

suite('fall saves', async () => {
  const p = await open('phone-fall-saves', 844, 390, true);
  await startGame(p, true); await fallPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, cuts = [], seen = {}, autos = new Set(); G.debugPanel(false); G.pause(true); G.toHall('attic');
    for (let k = 0; k < 600 && !G.scenesDone.includes('attic_camera'); k++) { if (G.task?.id === 'attic') G.teleport(13, 33, Math.PI / 2, 0, 4); G.tick(0.2); if (G.choice) G.choose(0); }
    window.__fall({ phone: true, each: () => { if (G.ended) return; const s = G.scene || 'after ' + G.scenesDone.slice(-1); seen[s] = (seen[s] || 0) + 1; if ([2, 14, 40].includes(seen[s])) cuts.push([s, seen[s], JSON.parse(JSON.stringify(G.snapshot()))]); const d = JSON.parse(localStorage.getItem('noc-otwarcia.tape.1') || 'null')?.data; if (d) for (const id of d.scenes.done) autos.add(id); } });
    if (G.ended) G.stay();
    return { cuts, autos: [...autos] };
  });
  const parts = await Promise.all([0, 1, 2].map(async (k) => {
    const q = k ? await open('phone-fall-saves-' + k, 844, 390, true) : p;
    if (k) { await startGame(q, true); await fallPlayer(q); }
    const got = await q.evaluate((cuts) => { const G = window.__game; G.debugPanel(false); G.pause(true); return cuts.map(([s, n, d]) => { if (G.ended) G.stay(); G.restoreSnapshot(d); G.tick(0.1); const e = window.__fall(); return [s + '@' + n, e.ended && !e.bad.length && !e.order.some((o) => o.includes(': ')), e.bad.join(), e.order.join(' '), e.scene, JSON.stringify(e.pos)]; }); }, r.cuts.filter((_, i) => i % 3 === k));
    if (k) await noErrors(q);
    return got;
  }));
  const saves = parts.flat();
  ok(saves.length >= 30 && saves.every((s) => s[1]), `fall: saved in the middle of any scene and between them, it goes on to the title (${saves.length} cassettes; ${saves.filter((s) => !s[1]).map((s) => s.join(' ')).join(' | ')})`);
  const must = ['attic_fall', 'fall_voice', 'dragged', 'taken', 'landing', 'trail_ends', 'tapes', 'tape_k2', 'tape_k3', 'tape_k1', 'tape_k4', 'phone'];
  ok(must.every((id) => r.autos.includes(id)), `fall: the game saves by itself after every scene (${must.filter((id) => !r.autos.includes(id))})`);
  await noErrors(p);
});
// Loudness: every sound has some chance in it, so the wardrobe, which the others are held against, is the mean of five; 2 s between two sounds, or the echo of one is counted into the next
suite('fall loudness', async () => { // the only sudden fright: the face on camera 4, not louder than the wardrobe. Everything of this part measured where it goes to the loudspeaker
  const loud = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await loud.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioDestinationNode) { const an = (window.__an ??= this.context.createAnalyser()); an.fftSize = 2048; c.call(this, an); } return c.call(this, to, ...a); }; }); const p = await open('phone-fall-loud', 844, 390, true, '?debug', loud);
  await startGame(p, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, A = G.sounds(), F = A.fall, out = {}, buf = new Float32Array(2048), at = () => { const q = G.pos(); return { x: q.x, y: q.y + 1.4, z: q.z - 1.5 }; };
    G.debugPanel(false); G.pause(true); G.toHall('doll'); G.teleport(8, 26, 0, 0, 0); G.tick(0.1); A.silence(0.1);
    const measure = async (name, play, s = 1.6) => { let peak = 0, sum = 0, n = 0; await new Promise((d) => setTimeout(d, 2000)); play(); for (const t0 = performance.now(); performance.now() - t0 < s * 1000;) { await new Promise((d) => setTimeout(d, 30)); window.__an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) { peak = Math.max(peak, Math.abs(v)); e += v * v; } sum = Math.max(sum, Math.sqrt(e / buf.length)); n++; } out[name] = [+peak.toFixed(3), +sum.toFixed(3)]; };
    await measure('nothing', () => {}); { const five = []; for (let i = 0; i < 5; i++) { await measure('wardrobe', () => A.cellar.jerk(at())); five.push(out.wardrobe); } out.wardrobe = [0, 1].map((k) => five.reduce((q, v) => q + v[k], 0) / 5); } await measure('face', () => F.face()); await measure('slam', () => F.slam(at())); await measure('crack', () => F.crack(at())); await measure('land', () => F.land(at())); await measure('cry', () => F.cry(at(), 200)); await measure('ring', () => A.office.ring(at()), 2.4); await measure('drag', () => F.tug(at(), 3)); await measure('rustle', () => F.rustle(), 2.4); await measure('creak', () => F.creak(at())); await measure('laugh', () => A.kids.laugh(at(), 1.5));
    let stop; await measure('line', () => { stop = F.line(); }); stop(); await measure('notes', () => A.hall.song(at(), { volume: 0.5, muffle: 0.35, near: 3, seconds: 0.68 }));
    return out;
  });
  if (process.env.SHOW) console.log(JSON.stringify(r));
  ok(r.wardrobe[1] > 0.01 && r.face[0] <= r.wardrobe[0] * 1.05 && r.face[1] <= r.wardrobe[1] * 1.05 && Object.values(r).every((v) => v[0] < 1), `the face on camera 4 is not louder than the wardrobe, nothing distorts (peak, rms: ${JSON.stringify(r)})`);
  ok(Object.entries(r).every(([k, v]) => k === 'nothing' || v[1] > r.nothing[1] * 1.1 + 0.001), 'every sound of this part can be heard');
  await noErrors(p);
});
suite('fall moments', async () => { // staring at the railing, running away, running down, standing up from the tape, calling when nobody is left; old cassettes; the panel
  const p = await open('phone-fall-moments', 844, 390, true);
  await startGame(p, true); await fallPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, F = () => G.sceneFlags, P = G.fallParts(), done = (id) => G.scenesDone.includes(id), until = (cond, s = 60, each) => { for (let t = 0; t < s; t += 0.1) { if (cond()) return Math.round(t * 10) / 10; if (G.choice) G.choose(0); G.tick(0.1); each?.(); } return null; };
    const go = (o) => { const e = window.__fall(o); const fine = e.ended && !e.bad.length && !e.order.some((x) => x.includes(': ')); if (G.ended) G.stay(); return fine || [e.scene, e.bad.join(), e.order.join(' '), JSON.stringify(e.pos)].join(' '); };
    const rail = () => { G.toHall('rail'); until(() => F().fall_due, 60, () => G.task?.id === 'rail' && G.teleport(15.9, 33.2, -0.75, -0.1, 4)); }, lost = () => G.crew.find((c) => c.role === 'pietro').visible;
    G.debugPanel(false); G.pause(true);
    // staring at them: they fall in the second without light, and only then
    rail(); let sawLit = 0; out.stared = until(() => F().fell, 40, () => { G.teleport(15.9, 33.2, -0.75, -0.1, 4); }); out.dark = G.fall.dark > 0 && G.fall.light === 0 && !G.fall.others; G.tick(3); out.lit = G.fall.others; out.back = G.fall.light > 0; out.stare = go();
    // turning round by yourself, at once: not before the feet have been heard
    rail(); G.teleport(15.9, 33.2, 2.4, 0, 4); out.turned = until(() => F().fell, 40, () => G.teleport(15.9, 33.2, 2.4, 0, 4)); let hush = 0; until(() => G.radio.current, 20, () => hush += 0.1); out.hush = hush; out.turn = go();
    // away from it before anything happens, right to the landing under it: nobody lies there in front of you
    rail(); G.teleport(16, 31.7, -2.2, -0.3, 2); let lay = 0; out.fled = until(() => F().fell, 60, () => { if (F().fell && lost() && G.inPicture(P.points.lies, undefined, false)) lay++; }); out.under = lay; G.teleport(31.5, 36, 0, 0, 1); out.fled2 = until(() => F().fell, 60) !== null; out.flee = go();
    // down as fast as anybody could: some of their words, and nobody there
    rail(); until(() => F().fell, 40, () => G.teleport(15.9, 33.2, 2.4, 0, 4)); G.teleport(16.5, 27.5, Math.PI, -0.3, 2); let seen = 0, talk = 0; const at = []; until(() => done('taken'), 60, () => { G.teleport(16, 30, -2.6, -0.3, 2); if (lost() && G.inPicture(P.points.lies, undefined, false)) seen++; if (G.radio.current?.id.startsWith('dragged_talk')) talk += 0.1; }); out.run = [seen, talk > 1, talk < 4, F().gone_pietro, G.fall.sway > 0]; out.runner = go();
    // the empty picture: getting up starts the wait again; the face stays
    G.toHall('tapes'); for (const k of ['k2', 'k3', 'k1']) G.setFlag('seen_fall_' + k, true); G.teleport(45, 38.6, Math.PI, -0.2, 1); until(() => G.task?.id === 'tape_k4', 60); G.sit(); G.enlarge(3); G.tick(0.3); for (const w of [1, -1]) if (G.playing('fall_k4') === null) { G.wind(w); until(() => !G.monitor.wind, 20); G.wind(0); } until(() => G.fall.empty > 3, 10); G.stand(); G.tick(1); out.up = [G.fall.empty, F().face]; G.sit(); G.enlarge(3); out.tape = go();
    // nobody is left: you call, there is only noise. The telephone rings until you are on the stairs
    G.toHall('alone'); out.nobody = ['idle1', 'idle2', 'idle3', 'idle4'].filter((id) => G.say(id, true)).length; G.reach(); G.tick(0.5); out.call = [G.radio.ask, G.radio.current?.text ?? null, G.crew.filter((c) => c.visible).length]; G.teleport(39.4, 36.2, -1, 0, 1); G.tick(1); out.rings = G.fall.rang; G.teleport(20.5, 32.5, 1.5, 0, 1); G.tick(0.3); out.ignored = F().hotel_phone; out.phone = go();
    // while you hold the receiver you stand; a cassette saved then has the telephone behind it
    G.toHall('alone'); G.teleport(37, 34.2, -Math.PI / 2, -0.2, 1); G.tick(0.5); G.action('hand'); G.tick(1); const x0 = G.pos().x; G.tick(1, { moveY: -1 }); out.held = [P.holding, Math.abs(G.pos().x - x0) < 0.05, F().hotel_phone]; G.save(3); G.load(3); G.tick(1); out.again = go();
    // she is solid, stands still while you look, and is gone in the dark when you will not look away
    G.toHall('doll'); G.teleport(10, 32.5, Math.PI / 2 + 0.1, -0.1, 0); G.tick(0.2); const solid = G.level.isSolid(0, 5, 32); let moved = 0, k0 = JSON.stringify(G.dollParts().drawn()); const t = until(() => F().doll_gone, 40, () => { G.teleport(10, 32.5, Math.PI / 2 + 0.1, -0.1, 0); if (!F().doll_gone && JSON.stringify(G.dollParts().drawn()) !== k0) moved++; }); out.doll = [solid, G.level.isSolid(0, 6, 32), t, moved, G.fall.dark > 0]; out.after = go();
    // backing away from her through the door of the storage, eyes on her: she stays
    G.toHall('doll'); let gone = 0; for (let x = 9; x < 17; x += 0.12) { G.teleport(x, 32.9, Math.PI / 2, -0.05, 0); G.tick(0.1); if (F().doll_gone && !(G.fall.dark > 0) && G.inPicture(P.points.she)) gone++; } out.backing = [gone, G.fall.met > 1];
    // a cassette saved just before the fall: they are asked again, and nothing happens while they still talk
    rail(); G.tick(1); G.save(3); G.load(3); G.tick(0.1); out.due = [F().fall_due, F().at_rail]; G.tick(2); const early = until(() => F().fell, 6); out.due.push(early); out.reload = go();
    // past the torch and on along the smear without a stop: the way to the wardrobe is known anyway
    G.toHall('fallen'); until(() => F().fell, 5); G.teleport(16, 30, -2.6, -0.3, 2); until(() => F().gone_pietro, 60, () => G.teleport(16, 30, -2.6, -0.3, 2)); G.teleport(17.5, 32.4, 0, 0, 2); G.tick(0.2); G.teleport(8, 26.5, 0, 0, 0); out.past = until(() => done('trail_ends'), 60) !== null; out.passer = go();
    // a cassette from the end of v0.15: on it goes, no title
    G.toHall('rail'); const d = JSON.parse(JSON.stringify(G.snapshot())); Object.assign(d.scenes.flags, { title_shown: 15 }); d.scenes.current = null; d.tasks = { task: null }; d.events.flags.ended = true;
    localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 9, savedAt: 1, info: { ended: true }, data: d })); G.forget(); G.load(3); out.old = [until(() => G.task?.id === 'rail', 40) !== null, G.ended]; out.goes = go();
    out.jumps = ['rail', 'fallen', 'smear', 'tapes', 'alone', 'doll'].map((id) => { G.toHall(id); G.tick(1); return [id, G.zone(), G.task?.id ?? '-', G.scene ?? '-'].join(':'); });
    return out;
  });
  const { jumps, ...rest } = r; if (process.env.SHOW) console.log(JSON.stringify(rest), jumps);
  for (const k of ['stare', 'turn', 'flee', 'runner', 'tape', 'phone', 'again', 'after', 'goes', 'reload', 'passer']) ok(r[k] === true, `fall: whoever stares, runs or turns back still gets to the end (${k}: ${r[k]})`);
  ok(r.stared > T.fall.stare - 0.5 && r.dark && r.lit && r.back && r.turned >= T.fall.steps && r.hush >= 3, `fall: never before the feet, never in the light while you look; then at least three seconds of nothing (${JSON.stringify([r.stared, r.dark, r.back, r.turned, r.hush])})`);
  ok(!r.under && r.fled2 && !r.run[0] && r.run[1] && r.run[2] && r.run[3] && r.run[4], `fall: nobody ever sees them lie there, however fast; a few of their words are heard, the torch still sways (${JSON.stringify([r.under, r.fled, r.fled2, r.run])})`);
  ok(!r.up[0] && !r.up[1], `fall: getting up from the empty picture starts the wait again (${r.up})`);
  ok(!r.nobody && !r.call[0] && !r.call[1] && !r.call[2] && r.rings && r.ignored === 'ignored' && r.held[0] && r.held[1] && r.held[2] === 'answered', `alone: the walkie-talkie gives only noise; the telephone (${JSON.stringify([r.nobody, r.call, r.rings, r.ignored, r.held])})`);
  ok(r.doll[0] && r.doll[1] && !r.doll[3] && r.doll[4] && !r.backing[0] && r.backing[1] && !r.due[0] && !r.due[1] && r.due[2] === null && r.past && r.old[0] && !r.old[1], `the one in front of the lens never moves while you look; a cassette from the end of v0.15 goes on without a title (${JSON.stringify([r.doll, r.backing, r.due, r.past, r.old])})`);
  ok(jumps.join() === ['rail:Strych', 'fallen:Klatka: strych:-:fall_voice', 'smear:Klatka: piętro 1:-:landing', 'tapes:Hol:to_base', 'alone:Baza:k4', 'doll:Klatka: piwnica:k4'].map((s, i) => (jumps[i]?.startsWith(s) ? jumps[i] : s)).join(), `debug: jumps to every scene of it (${jumps})`);
  await noErrors(p);
});

// ---------- v0.17: behind the wardrobe, the tunnel, the bunker, the blow (AKT-2.md, scenes 29–30) ----------
const bunkerPlayer = (p) => p.evaluate(() => {
  const G = window.__game;
  // from where you are to the title with the tasks alone. photo = looks at it
  window.__bunker = ({ run = false, each, till = () => G.ended, max = 12 } = {}) => {
    const said = [], bad = [], P = G.bunkerParts(); let last = '', t = 0, was = G.bunker.trails, title = 0;
    const step = () => {
      const s = G.subtitle, b = G.bunker, f = G.sceneFlags; if (s && s !== last) said.push(s); last = s; t += 0.2;
      if (b.held && document.querySelector('#choices [data-hand]')) { G.tick(1); G.action('hand'); }
      b.trails.forEach((on, i) => { if (on && !was[i] && !(G.fall.dark > 0) && G.inPicture(P.feet[i], undefined, false)) bad.push('footprints appear in sight'); }); was = b.trails;
      if (G.crew.some((c) => c.visible)) bad.push('somebody is here'); const c = G.radio.current?.who; if (c && c !== 'nowak') bad.push(c + ' speaks');
      if (f.struck && G.dark < 1 && !G.ended) bad.push('not black after the blow'); if (b.song && f.song_over) bad.push('the song goes on');
      if (G.ended) title++;
      each?.();
    };
    const order = window.__tasks(step, max, till, run);
    for (let i = 0; i < 400 && !till(); i++) { G.tick(0.2); step(); }
    return { said, bad: [...new Set(bad)], order, seconds: Math.round(t), flags: { ...G.sceneFlags }, ended: till(), scene: G.scene, pos: G.pos() };
  };
});
CREWS.forEach((team, n) => suite('bunker ' + team.join(' '), async () => {
  const p = await open('phone-bunker-' + team.join('-'), 844, 390, true);
  await startGame(p, true); await bunkerPlayer(p);
  const { runs, log } = await p.evaluate(({ team }) => {
    const G = window.__game, out = [], log = window.__course(); G.debugPanel(false); G.pause(true);
    for (const [i, who] of team.entries()) {
      log.push(`--- ${who}`); G.toHall('doll', team, { cellar: who }); G.teleport(10, 32.5, Math.PI / 2 + 0.1, -0.1, 0); G.tick(2); G.teleport(10, 32.5, -0.6, 0, 0);
      const before = G.ended; out.push({ who, before, ...window.__bunker({ run: i === 2 }), dark: G.dark }); if (G.ended) { G.stay(); G.tick(4); out.at(-1).light = G.dark; out.at(-1).again = G.ended; }
    }
    return { runs: out, log };
  }, { team, n });
  writeFileSync(`screenshots/przebieg-4-${team.join('-')}.txt`, log.join('\n'));
  if (process.env.SHOW) for (const r of runs) console.log(r.who, r.seconds + ' s', r.order.join(' → '), r.scene, JSON.stringify(r.pos), r.bad.join(), '\n  ' + r.said.join('\n  '));
  const S = PL.scenes, words = [S.knock.hollow, S.under_hall.under, S.hooks.twenty];
  for (const r of runs) {
    ok(r.said.length === 3 && r.said.every((s, i) => s.endsWith(': ' + words[i])), `bunker ${team}, ${r.who} was lost: only Nowak speaks, three times (${r.said.join(' | ')})`);
    ok(!r.before && !r.bad.length && !r.order.some((o) => o.includes(': ')) && r.ended && r.flags.title_shown === PART && r.flags.struck && r.dark === 1 && !r.light && !r.again, `bunker ${team}, ${r.who}: from the footprints to the blow and the title with the tasks alone; the light comes back for whoever stays (${r.order.join(' → ')}; ${r.seconds} s; ${r.bad}; ${r.scene}; ${JSON.stringify(r.pos)}; ${[r.dark, r.light, r.again]})`);
  }
  await noErrors(p);
}));
suite('bunker saves', async () => {
  const p = await open('phone-bunker-saves', 844, 390, true);
  await startGame(p, true); await bunkerPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, cuts = [], seen = {}, autos = new Set(); G.debugPanel(false); G.pause(true); G.toHall('knock');
    window.__bunker({ each: () => { if (G.ended) return; const s = G.scene || 'after ' + G.scenesDone.slice(-1); seen[s] = (seen[s] || 0) + 1; if ([2, 14, 40].includes(seen[s])) cuts.push([s, seen[s], JSON.parse(JSON.stringify(G.snapshot()))]); const d = JSON.parse(localStorage.getItem('noc-otwarcia.tape.1') || 'null')?.data; if (d) for (const id of d.scenes.done) autos.add(id); } });
    if (G.ended) G.stay();
    return { autos: [...autos], saves: cuts.map(([s, n, d]) => { if (G.ended) G.stay(); G.restoreSnapshot(d); const black = G.dark; G.tick(0.1); const e = window.__bunker(); return [s + '@' + n, e.ended && !e.bad.length && !e.order.some((o) => o.includes(': ')) && black === (s === 'the_blow' ? 1 : 0), black, e.bad.join(), e.order.join(' '), e.scene, JSON.stringify(e.pos)]; }) };
  });
  ok(r.saves.length >= 12 && r.saves.every((s) => s[1]), `bunker: saved in the middle of any scene and between them, it goes on to the title (${r.saves.length} cassettes; ${r.saves.filter((s) => !s[1]).map((s) => s.join(' ')).join(' | ')})`);
  const must = ['all_prints', 'knock', 'push_back', 'under_hall', 'bunker', 'photo', 'hooks'];
  ok(must.every((id) => r.autos.includes(id)), `bunker: the game saves by itself after every scene (${must.filter((id) => !r.autos.includes(id))})`);
  await noErrors(p);
});
suite('bunker loudness', async () => { // nothing down there is louder than the wardrobe of the first act
  const loud = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await loud.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioDestinationNode) { const an = (window.__an ??= this.context.createAnalyser()); an.fftSize = 2048; c.call(this, an); } return c.call(this, to, ...a); }; }); const p = await open('phone-bunker-loud', 844, 390, true, '?debug', loud);
  await startGame(p, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, A = G.sounds(), B = A.bunker, out = {}, buf = new Float32Array(2048), at = () => { const q = G.pos(); return { x: q.x, y: q.y + 1.4, z: q.z - 1.5 }; };
    G.debugPanel(false); G.pause(true); G.toHall('knock'); G.teleport(8, 26, 0, 0, 0); G.tick(0.1); A.silence(0.1);
    const measure = async (name, play, s = 1.6) => { let peak = 0, sum = 0; await new Promise((d) => setTimeout(d, 2000)); play(); for (const t0 = performance.now(); performance.now() - t0 < s * 1000;) { await new Promise((d) => setTimeout(d, 30)); window.__an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) { peak = Math.max(peak, Math.abs(v)); e += v * v; } sum = Math.max(sum, Math.sqrt(e / buf.length)); } out[name] = [+peak.toFixed(3), +sum.toFixed(3)]; };
    await measure('nothing', () => {}); { const five = []; for (let i = 0; i < 5; i++) { await measure('wardrobe', () => A.cellar.jerk(at())); five.push(out.wardrobe); } out.wardrobe = [0, 1].map((k) => five.reduce((q, v) => q + v[k], 0) / 5); } await measure('knock', () => B.knock(at())); await measure('answer', () => B.knock(at(), true)); await measure('ajar', () => B.ajar(at())); await measure('push', () => B.push(at()));
    const over = (n) => Array.from({ length: n }, () => ({ x: G.pos().x, y: G.pos().y + 3.9, z: G.pos().z })); await measure('feet', () => { B.feet(over(3), 1); B.feet(over(3), 1); }); await measure('paper', () => B.paper()); await measure('step', () => B.step(at())); await measure('blow', () => B.blow()); await measure('snap', () => B.snap());
    return out;
  });
  if (process.env.SHOW) console.log(JSON.stringify(r));
  ok(r.wardrobe[1] > 0.01 && Object.entries(r).every(([k, v]) => k === 'wardrobe' || (v[0] <= r.wardrobe[0] * 1.05 && v[1] <= r.wardrobe[1] * 1.05)) && r.feet[1] < r.step[1], `behind the wardrobe nothing is louder than the wardrobe, the small feet are the quietest (peak, rms: ${JSON.stringify(r)})`);
  ok(Object.entries(r).every(([k, v]) => k === 'nothing' || v[1] > r.nothing[1] * 1.1 + 0.001), 'every sound behind the wardrobe can be heard');
  await noErrors(p);
});
suite('hotel loudness', async () => { // the first half and the children: the slam of the front door, the wardrobe and nothing above them; people can be heard over it
  const loud = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }); await loud.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (to, ...a) { if (to instanceof AudioDestinationNode) { const an = (window.__an ??= this.context.createAnalyser()); an.fftSize = 2048; c.call(this, an); } return c.call(this, to, ...a); }; }); const p = await open('phone-hotel-loud', 844, 390, true, '?debug', loud);
  await startGame(p, true);
  const r = await p.evaluate(async () => {
    const G = window.__game, A = G.sounds(), out = {}, buf = new Float32Array(2048), at = () => { const q = G.pos(); return { x: q.x, y: q.y + 1.4, z: q.z - 1.5 }; };
    G.debugPanel(false); G.pause(true); G.toHall('knock'); G.teleport(8, 26, 0, 0, 0); G.tick(0.1); A.silence(0.1);
    const measure = async (name, play, s = 1.4) => { let peak = 0, sum = 0; await new Promise((d) => setTimeout(d, 2000)); play(); for (const t0 = performance.now(); performance.now() - t0 < s * 1000;) { await new Promise((d) => setTimeout(d, 30)); window.__an.getFloatTimeDomainData(buf); let e = 0; for (const v of buf) { peak = Math.max(peak, Math.abs(v)); e += v * v; } sum = Math.max(sum, Math.sqrt(e / buf.length)); } out[name] = [Math.round(peak * 1000) / 1000, Math.round(sum * 1000) / 1000]; };
    await measure('nothing', () => {}); { const five = []; for (let i = 0; i < 5; i++) { await measure('wardrobe', () => A.cellar.jerk(at())); five.push(out.wardrobe); } out.wardrobe = [0, 1].map((k) => five.reduce((q, v) => q + v[k], 0) / 5); }
    for (const [m, names] of Object.entries({ hall: ['bang', 'blow', 'splinter', 'burst', 'settle', 'bag', 'thump', 'shake', 'tug', 'key'], cellar: ['bulbOut', 'plug', 'flick', 'blow'], fear: ['pull'], kids: ['laugh'], office: ['slam', 'ring', 'click'] })) for (const k of names) await measure(m + '.' + k, () => A[m][k](at(), 1));
    await measure('scratch', () => A.cellar.scratch(1.5, at())); await measure('beep', () => A.beep()); await measure('creak', () => A.doorCreak(at()));
    await measure('omen feet', () => { for (let i = 0; i < 6; i++) setTimeout(() => A.kids.foot(at(), G.tuning.omens.loud), i * 190); }); { const O = G.tuning.omens, q = at(), L = [{ volume: O.volume, near: 3, muffle: 0.3, detune: -40 }, { volume: O.volume * 0.7, near: 2, muffle: 0.36, detune: -72 }, { volume: O.volume * 0.75, near: 24, muffle: 0.62, detune: -110 }]; await measure('omen song', () => L.forEach((how) => A.hall.song(q, { seconds: 3, pace: 0.95, ...how })), 3.2); }
    await measure('radio', () => A.radioVoice(1.2, 'walkie')); const all = { ...out }; for (const k of A.files.filter((f) => !['cisza-hotelu', 'wiatr'].includes(f))) await measure(k, () => A.file(k, at())); await measure('roomSlam', () => A.roomSlam(at())); const files = Object.fromEntries(Object.entries(out).filter(([k]) => !all[k])); for (const k in files) delete out[k]; out.files = files; return out;
  });
  const { files } = r; delete r.files; ok(Object.keys(files).length >= 9 && Object.values(files).every((v) => v[1] > r.nothing[1] * 1.5 + 0.002 && v[0] < 1), `every recording can be heard, none distorts (${JSON.stringify(files)})`);
  if (process.env.SHOW) console.log(JSON.stringify(r));
  const top = Math.max(r.wardrobe[1], r['hall.bang'][1]);
  ok(top > 0.01 && Object.values(r).every((v) => v[0] < 1 && v[1] <= top * 1.05), `the hotel: nothing is louder than the front door and the wardrobe, nothing distorts (peak, rms: ${JSON.stringify(r)})`);
  ok(r.radio[1] > r.nothing[1] * 1.5 + 0.002, 'the radio can be heard over the hotel');
  ok(r['omen feet'][1] > r.nothing[1] * 1.3 + 0.001 && r['omen song'][1] > r.nothing[1] * 1.5 + 0.002, 'the feet that run past and the singing radios can be heard');
  await noErrors(p);
});
suite('bunker moments', async () => { // walking off after the knock, waiting, standing still in the tunnel, going back, leaving the photograph alone, backs to the wall; old cassettes; the panel
  const p = await open('phone-bunker-moments', 844, 390, true);
  await startGame(p, true); await bunkerPlayer(p);
  const r = await p.evaluate(async () => {
    const drawn = async () => { for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); return G.visible(); };
    const G = window.__game, out = {}, F = () => G.sceneFlags, B = () => G.bunker, done = (id) => G.scenesDone.includes(id), way = () => !!G.level.route({ f: 0, x: 8.5, z: 26.5 }, { x: 8.5, z: 12.5, f: 0 }), hand = () => !!document.querySelector('#choices [data-hand]');
    const until = (cond, s = 60, each) => { for (let t = 0; t < s; t += 0.1) { if (cond()) return Math.round(t * 10) / 10; G.tick(0.1); each?.(); } return null; };
    const go = (o) => { const e = window.__bunker(o); const fine = e.ended && !e.bad.length && !e.order.some((x) => x.includes(': ')); if (G.ended) G.stay(); return fine || [e.scene, e.bad.join(), e.order.join(' '), JSON.stringify(e.pos)].join(' '); };
    const look = (z = 25.7) => G.teleport(8.4, z, 0, -0.05, 0);
    G.debugPanel(false); G.pause(true);
    // you knock and walk off: it answers all the same, four seconds after the last word; no way through before you push; nobody hurries you
    G.toHall('knock'); out.shut = [B().back, way(), B().under]; look(); G.tick(1); out.offer = hand(); G.action('hand'); until(() => G.radio.current, 10); until(() => !G.radio.current, 10); G.teleport(12, 30, 2, 0, 0);
    out.wait = until(() => F().answered, 20, () => { if (B().back && !F().answered) out.early = true; }); G.tick(1); out.ajar = [B().back, way()]; G.tick(60); out.calm = [G.scene, G.task?.id, F().wardrobe === true, B().back, G.radio.current?.text ?? null];
    look(); G.tick(0.3); out.push = hand(); G.action('hand'); G.tick(3); out.open = [way(), B().back, G.level.isSolid(0, 7, 23), G.doors.wardrobe.passable];
    // the tunnel: the feet go while you go and stop when you stop, the tune does not; back in the cellar it is quiet, and the door is still open
    G.teleport(14, 10.5, -Math.PI / 2, 0, 0); G.tick(1, { moveY: 1 }); const w = [B().walked > 0, B().song]; G.tick(0.7); w.push(B().walked > 0, B().song); out.feet = w; G.teleport(8.5, 27, 0, 0, 0); G.tick(1); out.home = [B().song, way(), G.lulled]; G.teleport(39, 34, 0, 0, 1); G.tick(0.5); out.drawn = (await drawn()).includes('under'); G.teleport(31, 11, 0, 0, 0); G.tick(0.2); out.below = (await drawn()).join(); out.tunnel = go();
    // the photograph: you stand, the tune breaks off; loaded meanwhile it lies on the table again
    G.toHall('photo'); G.teleport(33.3, 10.5, -Math.PI / 2, -0.4, 0); G.tick(1.5); const song = B().song; G.action('hand'); G.tick(1.2); const x0 = G.pos().x; G.tick(1, { moveY: -1 }); out.photo = [song, B().held, B().song, Math.abs(G.pos().x - x0) < 0.05]; G.save(3); G.load(3); G.tick(0.5); out.table = [B().held, hand()]; out.photographer = go();
    // the blow: never before twenty seconds, one step first, then at the latest in a good second; sooner when you turn. Nobody is there
    G.toHall('blow'); let quick = 0; const heard = [], snd = G.sounds().bunker, own = { ...snd }; for (const k of ['step', 'blow', 'snap']) snd[k] = (...a) => { heard.push(k); own[k](...a); }; const t1 = until(() => B().step, 60, () => { quick += 0.1; }), t2 = until(() => F().struck, 5); out.blow = [t1, t2, G.dark, G.crew.filter((c) => c.visible).length]; until(() => G.ended, 20); out.end = G.ended; Object.assign(snd, own); out.heard = heard.join(); G.stay(); G.tick(4); const a = G.pos(); G.tick(1, { moveY: -1 }); const b = G.pos(); G.tick(70); out.after = [G.dark, Math.hypot(a.x - b.x, a.z - b.z) > 0.3, G.ended, G.scene];
    G.toHall('blow'); until(() => B().step, 60); G.tick(0.3, { lookX: 1.2 }); out.turned = until(() => F().struck, 5); until(() => G.ended, 20); G.stay();
    // back to the wall, far from the cards; or up in the cellar: nothing happens there, and it waits for you
    G.toHall('blow'); G.teleport(25.4, 7, -Math.PI / 2, 0, 0); out.wall = until(() => F().struck, 80); until(() => G.ended, 20); G.stay();
    G.toHall('blow'); G.teleport(8.5, 27, 0, 0, 0); out.away = until(() => F().struck, 90); out.back = go();
    // whoever does not touch the photograph but has seen the room
    G.toHall('photo'); let k = 0; out.none = until(() => F().struck, 140, () => { const q = [[27, 13], [31, 8], [35.5, 12.6], [30.6, 11]][Math.floor(k++ / 40) % 4]; G.teleport(q[0], q[1], 0.5, 0, 0); }); until(() => G.ended, 20); out.none2 = G.ended; G.stay(); G.tick(4); for (const s of [[33.3, 10.5], [31, 7.6]]) { G.teleport(...s, 0, 0, 0); G.tick(10); } out.once = !G.ended && !G.dark && !G.scene;
    // saved right after the answer, and right after the push: on from there, nothing is asked twice
    out.halves = ['answered', 'pushed'].map((f) => { G.toHall('knock'); look(); until(() => F()[f], 40, () => { if (hand()) G.action('hand'); }); G.save(3); G.load(3); look(); let asked = 0; const end = until(() => done('push_back'), 20, () => { if (hand()) { asked++; G.action('hand'); } }); return end !== null && G.task?.id === 'tunnel' && asked === (f === 'answered' ? 1 : 0) || [f, end, asked, G.task?.id].join(':'); });
    // a cassette from the end of v0.16: on it goes
    G.toHall('knock'); const d = JSON.parse(JSON.stringify(G.snapshot())); Object.assign(d.scenes.flags, { title_shown: 16 }); d.scenes.current = null; d.tasks = { task: null }; d.events.flags.ended = true;
    localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 9, savedAt: 1, info: { ended: true }, data: d })); G.forget(); G.load(3); out.old = [until(() => G.task?.id === 'last_prints', 20) !== null, G.ended]; out.goes = go();
    out.jumps = ['knock', 'tunnel', 'bunker', 'photo', 'blow'].map((id) => { G.toHall(id); G.tick(1); return [id, G.zone(), G.task?.id ?? '-'].join(':'); });
    return out;
  });
  const { jumps, ...rest } = r; if (process.env.SHOW) console.log(JSON.stringify(rest), jumps);
  for (const k of ['tunnel', 'photographer', 'back', 'goes']) ok(r[k] === true, `bunker: whoever turns back or loads still gets to the end (${k}: ${r[k]})`);
  ok(!r.shut[0] && !r.shut[1] && !r.shut[2] && r.offer && r.wait >= 4 && r.wait < 6 && !r.early && r.ajar[0] > 0 && r.ajar[0] < 0.3 && !r.ajar[1], `the wardrobe: you knock, four seconds of nothing, it knocks back; only then the back is ajar, and still no way through (${JSON.stringify([r.shut, r.offer, r.wait, r.ajar])})`);
  ok(r.calm[0] === 'push_back' && r.calm[1] === 'behind' && !r.calm[2] && r.calm[3] < 0.3 && !r.calm[4] && r.push && r.open[0] && r.open[1] > 1.3 && r.open[2] && r.open[3], `going in is your own decision: a minute later nothing has happened; pushed, the right half is open (${JSON.stringify([r.calm, r.push, r.open])})`);
  ok(r.feet.join() === 'true,true,false,true' && !r.home[0] && r.home[1] && !r.home[2] && !r.drawn && r.below.includes('under') && !r.below.includes('cellar'), `the tunnel: the feet above stop when you stop, nothing shuts behind you, it is drawn only when needed (${JSON.stringify([r.feet, r.home, r.drawn, r.below])})`);
  ok(r.photo.join() === 'true,true,false,true' && !r.table[0] && r.table[1], `the photograph: the tune breaks off when you lift it, you stand (${JSON.stringify([r.photo, r.table])})`);
  ok(r.blow[0] >= T.bunker.soon - 0.2 && r.blow[0] < 40 && r.blow[1] <= T.bunker.turn + 0.2 && r.blow[2] === 1 && !r.blow[3] && r.end && !r.after[0] && r.after[1] && !r.after[2] && !r.after[3] && r.turned <= 0.3, `the blow: time to look round, one step, darkness, nobody; afterwards the hotel goes on without a second one (${JSON.stringify([r.blow, r.after, r.turned])})`);
  ok(r.heard === 'step,blow,snap', `the blow: one step is heard, then the blow, then the tape (${r.heard})`);
  ok(r.wall >= T.bunker.last - 1 && r.away === null && r.none >= T.bunker.last - 1 && r.none2 && r.once, `the blow finds you with your back to the wall and without the photograph, but only in the bunker (${JSON.stringify([r.wall, r.away, r.none, r.once])})`);
  ok(r.halves.join() === 'true,true', `the wardrobe: a cassette saved right after the answer or the push goes on from there (${r.halves})`);
  ok(r.old[0] && !r.old[1], `a cassette from the end of v0.16 goes on without a title (${r.old})`);
  ok(jumps.join() === 'knock:Magazyn:last_prints,tunnel:Magazyn:tunnel,bunker:Tunel:tunnel,photo:Bunkier:photo,blow:Bunkier:names', `debug: jumps to every scene behind the wardrobe (${jumps})`);
  await noErrors(p);
});

// ---------- v0.13.2: a save in every scene of it, and cassettes from v0.13.1 ----------
// ---------- v0.20.6: the arrow: the whole game is walked by somebody who knows nothing but the arrow (no arrow = straight on) ----------
const arrowWalker = (p) => p.evaluate(() => {
  const G = window.__game, straight = window.__walk, rad = Math.PI / 180, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const A = (window.__arrow = { flips: [], stuck: [], lost: [], walks: 0, metres: 0, way: 0 });
  let t = 0, stands = 0, seen = null, turned = []; // the last time the arrow was there: { side, t }
  const watch = (yaw, what) => { t += 0.1; turned.push(yaw); if (turned.length > 15) turned.shift(); const a = G.task?.arrow, p = G.pos();
    if (a) { let turn = 0, least = 0, most = 0; for (let i = 1; i < turned.length; i++) { turn += wrap(turned[i] - turned[i - 1]); least = Math.min(least, turn); most = Math.max(most, turn); } if (seen && seen.id === G.task.id && seen.side !== a.side && t - seen.t < 0.6 && most - least < 25 * rad && (what === 'walking' || ++stands > 1)) A.flips.push(`${G.task.id} ${what} ${p.x.toFixed(1)},${p.z.toFixed(1)},${p.f} ${seen.angle}→${a.angle}`); seen = { id: G.task.id, side: a.side, t, angle: a.angle }; } return a; };
  window.__walk = (to, { run = false, each, max = 240, till } = {}) => {
    const at = G.task?.at, id = G.task?.id, from = G.pos(), path = G.level.route(from, to); if (!at || !path || path.length < 4) return straight(to, { run, each, max, till });
    let s = 0, still = 0, n = 0, away = 0, last = from; A.walks++; A.way += path.length;
    for (; s < max; s += 0.1, n++) {
      if (till?.() || G.task?.id !== id) return true;
      const q = G.pos(), a = watch(q.yaw, 'walking'), shake = Math.sin(n * 1.7) * 0.03; // nobody holds a phone still
      if (dist(q, to) < 1.5 || (!a && q.f === (at.f ?? 1) && dist(q, at) < 2.6)) return straight(to, { run, each, max: 30, till });
      const turn = a ? a.angle * rad : away, step = Math.max(-0.35, Math.min(0.35, turn)) + shake; if (!a) away *= 0.6;
      G.tick(0.1, { moveY: Math.abs(turn) < 60 * rad ? 1 : 0, run, lookX: step / 6 }); each?.();
      const now = G.pos(); A.metres += dist(now, last); still = dist(now, last) < 0.05 && Math.abs(turn) < 60 * rad && !G.scene ? still + 0.1 : 0; last = now;
      if (still > 0.7) { still = 0; away = (A.stuck.length % 2 ? 1 : -1) * 0.7; A.stuck.push(`${id} ${now.x.toFixed(1)},${now.z.toFixed(1)},${now.f}`); } // against a wall: looks a little to the side
      if (n % 80 === 40 && !G.scene && !G.radio.busy) { // stands still and looks about a little, in all four directions
        const c = G.pos(); for (const d of [0, 1, 2, 3]) { G.teleport(c.x, c.z, c.yaw + d * Math.PI / 2, 0, c.f); G.tick(0.5); seen = null; turned = []; stands = 0; for (let i = 0; i < 12; i++) { const w = Math.sin(i * 2.3) * 0.09; G.teleport(c.x + w * 0.5, c.z - w * 0.5, c.yaw + d * Math.PI / 2 + w, 0, c.f); G.tick(0.1); watch(G.pos().yaw, 'standing'); if (till?.()) return true; } }
        if (G.pos().f === c.f) G.teleport(c.x, c.z, c.yaw, 0, c.f); G.tick(0.5); seen = null; turned = [];
      }
    }
    A.lost.push(`${id} from ${from.x.toFixed(1)},${from.z.toFixed(1)},${from.f} at ${last.x.toFixed(1)},${last.z.toFixed(1)},${last.f}`); return straight(to, { run, each, max, till });
  };
  // the street: from the office to the front door, by one of the three ways in
  window.__streetArrow = (entry, run) => {
    let s = 0, n = 0, last = G.pos(), still = 0, away = 0; seen = null; turned = [];
    for (; s < 420 && G.street; s += 0.1, n++) {
      const q = G.pos(), a = watch(q.yaw, 'street ' + entry), turn = a ? a.angle * rad : away; if (!a) away *= 0.6;
      G.tick(0.1, { moveY: Math.abs(turn) < 60 * rad ? 1 : 0, run, lookX: (Math.max(-0.35, Math.min(0.35, turn)) + Math.sin(n * 1.7) * 0.03) / 6 }); if (G.choice) G.choose(G.scene === 'fence_gate' ? 'ABC'.indexOf(entry) : 0);
      const now = G.pos(); still = dist(now, last) < 0.05 && !G.scene ? still + 0.1 : 0; last = now; if (still > 2) { still = 0; away = (A.stuck.length % 2 ? 1 : -1) * 0.7; A.stuck.push(`street ${entry} ${now.x.toFixed(1)},${now.z.toFixed(1)}`); }
    }
    if (G.street) A.lost.push(`street ${entry} at ${last.x.toFixed(1)},${last.z.toFixed(1)}`); A.street = [...(A.street || []), entry + ' ' + Math.round(s) + ' s'];
  };
});
[CREWS[0], CREWS[3]].forEach((team, n) => suite('arrow ' + team.join(' '), async () => {
  const p = await open('phone-arrow-' + team.join('-'), 844, 390, true);
  await startGame(p, true);
  for (const f of [hallPlayer, cellarPlayer, fearPlayer, ballPlayer, kidsPlayer, fallPlayer, bunkerPlayer]) await f(p);
  await arrowWalker(p);
  const r = await p.evaluate(({ team, run }) => {
    const G = window.__game, A = window.__arrow, parts = []; G.debugPanel(false); G.pause(true);
    const part = (from, play) => { const n = [A.flips.length, A.lost.length]; G.toHall(from, team); const e = play(); parts.push([from, G.scenesDone.slice(-1)[0], ...(e.order || []).filter((o) => o.includes(': '))].join(' ')); };
    for (const entry of ['A', 'B', 'C']) { G.toStreet(0, team); window.__streetArrow(entry, run); }
    part('cameras', () => window.__cellar({ run })); part('song', () => window.__cellar({ run })); part('paper', () => window.__fear({ run })); part('ballroom', () => window.__ball({ run })); part('argument', () => window.__kids({ run })); part('rail', () => window.__fall({ run })); part('doll', () => window.__bunker({ run }));
    return { ...A, parts, metres: Math.round(A.metres) };
  }, { team, run: n === 1 });
  ok(!r.flips.length, `arrow ${team}${n ? ', running' : ''}: ${r.walks} walks, ${r.metres} m: it never jumps to the other side unless you turn (${r.flips.length}: ${r.flips.slice(0, 12).join(' ; ')})`);
  ok(!r.lost.length && r.stuck.length <= r.walks && !r.parts.some((x) => x.includes(': ')), `arrow ${team}: whoever knows only the arrow gets everywhere (${r.metres} m for a way of ${r.way} m; against a wall ${r.stuck.length} times: ${r.stuck.slice(0, 20).join(' ; ')}; lost: ${r.lost.join(' ; ')}; ${r.street}; ${r.parts.join(' | ')})`);
  await noErrors(p);
}));

suite('cellar saves', async () => {
  const p = await open('phone-cellar-saves', 844, 390, true);
  await startGame(p, true);
  await cellarPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s)), tape = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data;
    G.debugPanel(false); G.pause(true);
    const cuts = [], seen = {}, auto = {};
    G.toHall('k3'); window.__cellar({ each: () => {
      const s = G.scene || 'between', key = s === 'between' ? 'after ' + G.scenesDone.slice(-1) : s; seen[key] = (seen[key] || 0) + 1; if ([2, 14, 32].includes(seen[key])) cuts.push([key, seen[key], line(G.snapshot())]);
      const d = tape(); if (d.scenes.done.includes('first_unease')) auto.before ??= !d.scenes.done.includes('cable'); if (d.scenes.flags.wardrobe) auto.wardrobe ??= !d.scenes.done.includes('smoke'); if (d.scenes.flags.heard) auto.song ??= !d.scenes.flags.gates;
    } });
    out.auto = auto;
    out.saves = cuts.filter(([s]) => !/gates|ballroom|balcony/.test(s)).map(([s, k, d]) => {
      G.restoreSnapshot(line(d)); G.tick(0.1); const f = d.scenes.flags, c = G.cellar, same = c.shown.prints === !!f.prints && c.shown.marks === !!f.marks && Math.abs(G.doors.wardrobe.angle - (f.wardrobe || 0) * 3.05) < 0.02 && !c.holding === (s !== 'cable' && !(s === 'wardrobe_open' && !f.wardrobe)) && (!f.bulb_out || c.bulb === 0);
      let jerks = 0, pulled = (q) => q > 0.5, was = pulled(f.wardrobe); const n = d.scenes.done.length + 2, e = window.__cellar({ till: () => G.scenesDone.includes('hall_song') || G.scenesDone.length >= n, each: () => { if (!was && pulled(G.sceneFlags.wardrobe)) { jerks++; was = true; } } });
      return [s + '@' + k, same && (G.scenesDone.includes('hall_song') || G.scenesDone.length >= n) && !e.order.some((o) => o.includes(': ')) && !e.bad.length && jerks === +(!pulled(f.wardrobe) && pulled(G.sceneFlags.wardrobe)) /* ajar on K4 is not a pull */, same, e.bad.join(), e.order.join(' ')]; // two scenes further: from there on the next save goes on
    });
    return out;
  });
  ok(r.saves.length >= 18 && r.saves.every((s) => s[1]), `cellar: saved in the middle of any scene and between them: prints, marks, the bulb and the wardrobe as they were, the next two scenes come (up to the tune) and nothing happens twice (${r.saves.map((s) => s[0] + (s[1] ? '' : ' FAIL ' + s.slice(2))).join(', ')})`);
  ok(r.auto.before && r.auto.wardrobe && r.auto.song, `cellar: saves by itself before the cellar, after the wardrobe and after the tune (${JSON.stringify(r.auto)})`);
  await noErrors(p);
});
suite('cellar cassettes', async () => { // from v0.13.1 (save version 7)
  const p = await open('phone-cellar-cassettes', 844, 390, true);
  await startGame(p, true);
  await cellarPlayer(p);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s));
    G.debugPanel(false); G.pause(true);
    G.toHall('k3'); G.tick(0.3); const s = line(G.snapshot()), old = {}; s.scenes.flags.k4 = 'live'; for (const k of [1, 2, 3]) delete s.scenes.flags['checked_k' + k];
    const put = (name, done, flags, more = {}, current = null) => {
      const d = line(s); delete d.haunt; d.scenes = { flags: { ...d.scenes.flags, ...flags }, done: [...d.scenes.done, ...done], current }; Object.assign(d, more);
      localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version: 7, savedAt: 1, info: {}, data: d })); G.forget(); G.load(3); G.tick(1);
      const first = [G.scene, G.task?.id].join(), e = window.__cellar({ till: () => (name.startsWith('gates open') ? G.scenesDone.includes('balcony_open') : G.scenesDone.includes('hall_song')) }); old[name] = [!e.order.some((o) => o.includes(': ')) && !!G.sceneFlags.gates === name.startsWith('gates open') && !e.bad.length && G.scenesDone.includes('hall_song'), first, e.order.join(' ')];
    };
    const at = (x, z) => ({ player: { x, z, f: 1, yaw: 0, pitch: 0 } });
    put('watching', [], {}); put('on K3', [], {}, {}, 'first_unease');
    put('to the reception', ['first_unease'], { room101: 0.35, lied: true }, { tasks: { task: { id: 'meet', at: 'bell' } }, ...at(37, 33) });
    put('at the reception', ['first_unease'], { room101: 0.35 }, { tasks: { task: { id: 'meet', at: 'bell' } }, ...at(37, 34) }, 'meet_pietro');
    put('back to the base', ['first_unease', 'meet_pietro'], { room101: 0.35 }, { tasks: { task: { id: 'back_base', at: 'base' } }, ...at(37, 34) });
    put('gates on K2', ['first_unease', 'meet_pietro'], { room101: 0.35 }, { tasks: { task: { id: 'monitor', at: 'monitor' } } }, 'ballroom_open'); old['gates on K2 paper'] = [G.scenesDone.includes('hall_song') && !G.scenesDone.includes('ballroom_open') && ['paper_seen', null].includes(G.scene), G.scene, ''];
    put('gates open', ['first_unease', 'meet_pietro', 'ballroom_open'], { room101: 0.35, gates: 1 }, { tasks: { task: { id: 'rewind', at: 'monitor' } }, monitor: { time: 90, since: 0, tape: [{ id: 'gates_open', at: 60, watched: 0 }] } });
    out.old = old; out.cellar = { ...G.cellar.shown, door: G.doors.wardrobe.angle };
    return out;
  });
  ok(Object.values(r.old).every((o) => o[0]) && /cable/.test(r.old['to the reception'][2]) && /cable/.test(r.old['back to the base'][2]) && !/cable/.test(r.old['gates on K2'][2]) && !/cable/.test(r.old['gates open'][2]) && !r.cellar.prints && Math.abs(r.cellar.door - 0.6 * 3.05) < 0.05, `cassettes from v0.13.1: nobody has to be met any more, the cellar comes, or is behind them once the gates are open (${JSON.stringify(r.old)})`);
  await noErrors(p);
});

// ---------- v0.13.2: running away in the middle, looking away, coming back later; what the cameras show; the calm ----------
suite('cellar moments', async () => {
  const p = await open('phone-cellar-moments', 844, 390, true);
  await startGame(p, true);
  await cellarPlayer(p);
  const r = await p.evaluate(async () => {
    const G = window.__game, out = {}, at = (id, x, z, yaw, f = 0, o) => { G.toHall(id, undefined, o); G.teleport(x, z, yaw, -0.2, f); G.tick(0.2); }, until = (ok, s = 60, inp) => { let t = 0; for (; t < s && !ok(); t += 0.1) G.tick(0.1, inp); return ok() ? +t.toFixed(1) : null; };
    const talk = () => { if (G.choice) G.choose(0); };
    G.debugPanel(false); G.pause(true);
    // turning round and round in the hall between the cameras and the gates: no bell, no small talk
    at('cable', 31.5, 30.5, 0, 1); let said = 0; for (let i = 0; i < 1400; i++) { G.tick(0.1, { lookX: 0.05 }); if (G.subtitle) said++; } out.quiet = [said, G.snapshot().events.flags.bell];
    // the cable is mended, "is there a picture?", then the view turns round by itself, goes to the first print and along all of them to the wardrobe; whoever pushes the stick does not get away before
    at('cable', 2.4, 33.5, 2.4); G.action('hand'); until(() => G.sceneFlags.cable_fixed); const from = G.pos(), first = G.cellarParts().points[0]; let near = 9, most = 0, t0 = null, t1 = null, last = null, jump = 0; const came = [], P = G.cellarParts().points;
    for (let i = 0; i < 900 && !(t0 !== null && !G.cellar.holding); i++) {
      G.tick(1 / 30, { moveY: 1, run: true, lookX: 0.02 }); const e = G.eye().position, q = G.pos(), d = Math.hypot(e.x - first.x, e.z - first.z); most = Math.max(most, Math.hypot(q.x - from.x, q.z - from.z)); near = Math.min(near, d);
      if (last) jump = Math.max(jump, Math.hypot(e.x - last.x, e.y - last.y, e.z - last.z)); last = e; if (G.cellar.steps > came.length) came.push([i / 30, came.length < 2 || G.inPicture([P[came.length]], G.eye(), false)]); if (t0 === null && came.length) t0 = i / 30; if (G.sceneFlags.prints_seen && t1 === null) t1 = i / 30;
    } const W = { x: 8, z: 24 }, q1 = G.pos(), e1 = G.eye().position; out.found = { n: came.length === P.length, gaps: came.slice(1).map((c, k) => +(c[0] - came[k][0]).toFixed(2)), ajar: G.cellarParts().parts && !G.sceneFlags.wardrobe, most, near, turn: +(t1 - t0).toFixed(1), jump, ends: Math.abs(Math.atan2(Math.sin(Math.atan2(-(W.x - q1.x), -(W.z - q1.z)) - q1.yaw), Math.cos(Math.atan2(-(W.x - q1.x), -(W.z - q1.z)) - q1.yaw))) < 0.5, back: Math.hypot(e1.x - q1.x, e1.z - q1.z) };
    // saved while they come: loaded, there is not one of them on the floor, and it begins again from the cable
    at('cable', 2.4, 33.5, 2.4); G.action('hand'); until(() => G.cellar.steps > 5); { const s = JSON.parse(JSON.stringify(G.snapshot())); G.restoreSnapshot(s); G.tick(0.1); out.midway = [G.cellar.shown.prints, until(() => G.sceneFlags.prints_seen, 40) !== null, G.pos().f === 0]; }
    // cassettes on which the cable was mended before the view did that (up to v0.20.6): the prints come behind the back, or are shown at the way out
    const mended = (x, z, yaw) => { at('cable', x, z, yaw); const s = JSON.parse(JSON.stringify(G.snapshot())); Object.assign(s.scenes.flags, { k4: 'live', cable_fixed: true }); s.scenes.done.push('cable'); s.scenes.current = null; s.tasks = { task: null }; G.restoreSnapshot(s); G.teleport(x, z, yaw, -0.1, 0); };
    mended(2.4, 33.5, 2.4); const far = []; let looked = false;
    for (let i = 0; i < 260 && !G.sceneFlags.prints_seen; i++) { const q = G.pos(), yaw = Math.atan2(-(14.5 - q.x), -(33 - q.z)); if (!looked) G.teleport(q.x, q.z, yaw, 0.6, 0); G.tick(0.1, { moveY: 1, run: true }); looked ||= G.sceneFlags.prints && G.pos().pitch < 0.4 && i > 20; far.push(G.pos().x); } out.blind = [!!G.sceneFlags.prints_seen, Math.max(...far) < 14];
    // looks into the room all the way to the door and turns round only there (the prints come behind their back, 8 m away): held once, never for ever; the same from a cassette saved there
    const late = []; for (const [x, z] of [[13.4, 33], [13.6, 32.6], [12.6, 33.4], [10.4, 33.2]]) for (const load of [false, true]) {
      mended(x, z, Math.atan2(-(6 - x), -(31.5 - z))); G.tick(1.2); const before = !!G.sceneFlags.prints; G.teleport(x, z, -1.57, 0, 0); let t = 0; for (; t < 4 && !G.sceneFlags.prints; t += 0.1) G.tick(0.1);
      if (load) G.restoreSnapshot(JSON.parse(JSON.stringify(G.snapshot()))); const seen = until(() => G.sceneFlags.prints_seen, 12); until(() => !G.scene, 10); const q = G.pos(); G.teleport(q.x, q.z, 1.57, 0, 0); G.tick(1, { moveY: 1 }); late.push([!before, seen !== null && seen < 3, Math.hypot(G.pos().x - q.x, G.pos().z - q.z) > 0.5].join());
    } out.late = late;
    // the wardrobe from the side, or while you look at the floor: the hand and the doors are in the middle of the picture when it opens
    out.side = [[9.5, 24.7, 0.35], [6.6, 25.2, -0.6], [9.2, 25.3, 1], [8, 25.9, 0]].map(([x, z, yaw]) => { at('wardrobe', x, z, Math.atan2(-(8 - x), -(24.1 - z))); if (!document.querySelector('#choices [data-hand]')) return 'no hand'; G.teleport(x, z, G.pos().yaw, -0.8, 0); G.action('hand'); until(() => G.sceneFlags.wardrobe); const q = G.pos(), d = Math.atan2(-(8 - q.x), -(24.1 - q.z)) - q.yaw; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < 0.25 && Math.abs(q.pitch) < 0.7; }).join();
    // back at the cable, for what comes next
    at('cable', 2.4, 33.5, 2.4); G.action('hand'); until(() => G.sceneFlags.prints_seen, 40);
    // …and away up the stairs with the wardrobe still shut: allowed; the prints and the task wait
    until(() => G.task?.id === 'prints', 20); const up = window.__walk({ x: 31.5, z: 33.5, f: 1 }, { run: true, max: 90 }); G.tick(20); out.fled = [up, G.scene, G.task?.id, G.sceneFlags.wardrobe === undefined]; window.__walk({ x: 8.5, z: 25.5, f: 0 }, { run: true, max: 90 }); G.teleport(8, 25.4, 0, 0, 0); G.tick(0.2); out.back = [G.cellar.shown.prints, document.querySelector('#choices [data-hand]')?.textContent.trim()];
    // the wardrobe: a moment, then open within a fifth of a second; empty; nobody walks through; then silence
    G.action('hand'); const slow = until(() => G.sceneFlags.wardrobe); let fast = 0; for (; fast < 1 && G.doors.wardrobe.angle < 1.8; fast += 1 / 60) G.tick(1 / 60); out.jerk = [slow, +fast.toFixed(2), G.cellar.shown.inside, G.silent]; const sw = []; for (let i = 0; i < 20; i++) { G.tick(0.1); sw.push(Math.abs(G.cellar.swing)); } out.swing = Math.max(...sw) > 0.3; out.hush = until(() => G.subtitle);
    G.simulate({ moveY: 1, run: true }, 3, () => {}); out.inside = +G.pos().z.toFixed(2); out.tunnel = !G.level.route(G.pos(), { x: 8.5, z: 12.5, f: 0 });
    // straight to the way out: nobody leaves without the cigarette, from anywhere, walking or running
    const smoke = [], hands = []; for (const [x, z, run] of [[13.2, 32.4, true], [13.2, 33.7, false], [10, 33.5, true], [13.5, 29.6, true], [7.5, 27, true]]) {
      at('smoke', x, z, -1.57); let hold = 0, most = 0, y0 = null, turn = 0, started = null, dark = 0; const line = [];
      for (let i = 0; i < 600 && !G.sceneFlags.smoked; i++) { const q = G.pos(), h = G.cellar.holding; if (!h) G.teleport(q.x, q.z, Math.atan2(-(14.5 - q.x), -(32.9 - q.z)), 0, 0); G.tick(0.1, h ? { moveY: 1, run: true, lookX: 0.03 } : { moveY: 1, run }); most = Math.max(most, G.pos().x); if (G.cellar.smoke.t >= 0 || started) { started ??= i; hold = (i - started) / 10; const c = G.cellar; line.push([hold, +c.fire.toFixed(2), c.shown.marks, c.smoke.lighter && c.smoke.left, c.smoke.gap, c.lean, c.smoke.cig, c.ember]); if (c.fire > 0.9) dark += 0.1; } }
      const first = line.find((l) => l[2]); smoke.push([G.sceneFlags.smoked === true, most < 14, +hold.toFixed(1), +dark.toFixed(1), first[0] > Math.max(...line.filter((l) => l[1] > 0.05).map((l) => l[0])), G.cellar.lowered, G.cellar.holding]); hands.push([line.filter((l) => l[1] > 0).every((l) => l[3] && l[4] < 0.09 && l[6]), Math.max(...line.map((l) => l[5])) === 1, line.filter((l, i) => l[1] > 0.05 && !(line[i - 1]?.[1] > 0.05)).length, G.cellar.panic > 5 && line.every((l) => !l[2] || !l[7]), !G.cellar.smoke.lighter && !G.cellar.smoke.cig]);
      const y = G.pos(); G.tick(0.5, { moveY: -1 }); if (Math.hypot(G.pos().x - y.x, G.pos().z - y.z) < 0.3) smoke.at(-1).push('stuck');
    } out.smoke = smoke; out.hands = hands;
    // the marks and the prints: what is on the tape does not have them
    G.setFlag('gates', undefined); const pic = async (on) => { at('song', 45.3, 38.4, Math.PI, 1); G.setFlag('wardrobe', undefined); G.setFlag('prints', on); G.setFlag('marks', on); G.tick(0.1); G.sit(); const n = G.monitor.shots[3] ?? 0; for (let i = 0; i < 90 && (G.monitor.shots[3] ?? 0) < n + 2; i++) { G.tick(0.3); await new Promise(requestAnimationFrame); } const { data } = G.monitorPicture(3); let s = 0; for (let i = 0; i < data.length; i += 4) s += data[i + 1]; return [s, G.cellar.shown.prints, G.monitor.shots[3]]; };
    out.tape = [await pic(undefined), await pic(true)];
    // the tune: from the stairs, close to the gates, going away, standing still
    const cut = (x, z, f = 1, open = false) => { at('song', 23.5, 32.5, -1.4, 1); until(() => G.cellar.song, 10); G.tick(5); G.teleport(x, z, 0, 0, f); if (open) { G.tick(3); if (G.sceneFlags.song_cut) return -1; G.action('hand'); } return until(() => G.sceneFlags.song_cut, 100); };
    out.song = { near: cut(31.5, 21.9, 1, true), gone: cut(45, 37), still: cut(31.5, 30.5) };
    at('song', 23.5, 32.5, -1.4, 1); until(() => G.cellar.song, 10); G.tick(5); G.teleport(31.5, 22, 0, 0, 1); G.tick(0.2); G.action('hand'); until(() => G.sceneFlags.gates_tried); { const s = JSON.parse(JSON.stringify(G.snapshot())); G.restoreSnapshot(s); G.tick(5.5); G.teleport(31.5, 22, 0, 0, 1); G.tick(0.3); out.again = [G.cellar.song, document.querySelector('#choices [data-hand]')?.textContent.trim()]; G.action('hand'); } until(() => G.sceneFlags.song_cut); out.hall = [G.lulled]; for (let i = 0; i < 900 && !G.sceneFlags.heard; i++) { G.tick(0.1); talk(); } out.hall.push(G.lulled); until(() => !G.scene, 10); G.tick(1); G.teleport(37.3, 35.7, -1.75, -0.4, 1); G.tick(0.3);
    out.recorder = [G.hall.tape, G.hall.playing, document.querySelector('#choices [data-hand]')?.textContent.trim(), G.gatesLook]; G.action('hand'); out.look = until(() => G.radio.current?.id.startsWith('tape_look_off'), 10) !== null; until(() => !G.scene, 20); G.tick(0.3); out.book = document.querySelector('#choices [data-hand]')?.textContent.trim();
    return out;
  });
  ok(!r.quiet[0] && !r.quiet[1], `cellar: until the gates open no bell and no small talk get in the way (${r.quiet})`);
  ok(r.found.most < 0.6 && r.found.near < 1.2 && r.found.n && r.found.gaps.every((g, k, all) => g > 0.25 && (!k || g < all[k - 1] + 0.05)) && r.found.turn >= 8 && r.found.turn <= 13 && r.found.jump < 0.12 && r.found.ends && r.found.back < 0.05, `cellar: after the cable the view turns to the first print and goes close to it; the others come one by one, quicker and quicker, as far as the wardrobe, 8–13 s, and you are back where you stood (${JSON.stringify(r.found)})`);
  ok(!r.midway[0] && r.midway[1] && r.midway[2], `cellar: saved while the prints come: they are not there yet, and come again (${r.midway})`);
  ok(r.blind.every(Boolean) && r.fled.join() === 'true,,prints,true' && r.back[0] && r.back[1]?.includes(PL.scenes.wardrobe_open.hand), `cellar: whoever runs is shown the prints at the way out, may flee upstairs, and finds it all when they come back (${JSON.stringify([r.blind, r.fled, r.back])})`);
  ok(r.late.length === 8 && r.late.every((s) => s === 'true,true,true'), `cellar: whoever sees the prints for the first time from the way out is shown them once and can walk on, also from a cassette saved there (${r.late.join(' ')})`);
  ok(r.side === 'true,true,true,true', `cellar: the wardrobe opens in the middle of the picture, wherever you stood (${r.side})`);
  ok(r.hall.join() === 'true,false', `cellar: after the tune the wind and the creaking of the building come back (${r.hall})`);
  ok(r.jerk[0] > 1 && r.jerk[0] < 2 && r.jerk[1] < 0.25 && r.jerk[2] && r.jerk[3] && r.swing && r.hush >= 1.5 && r.hush < 3.5, `cellar: the hand waits ${r.jerk[0]} s, the wardrobe is open in ${r.jerk[1]} s and empty, one hanger swings, then silence (${r.hush + 2} s to the first word)`);
  ok(r.inside > 24.2 && r.tunnel, `cellar: nobody walks into the wardrobe, there is no way into the tunnel (z ${r.inside})`);
  ok(r.smoke.every((s) => s[0] && s[1] && s[2] <= 24 && s[3] >= 2.2 && s[4] && s[5] === 0 && !s[6] && s.length === 7), `cellar: nobody leaves without the cigarette, whichever way they come; it takes at most 24 s, the scratches are there only after the flame has gone, then you can walk (${JSON.stringify(r.smoke)})`);
  ok(r.hands.every((h) => h[0] && h[1] && h[2] >= 1 && h[2] <= 3 && h[3] && h[4]), `cellar: while there is a flame the lighter is in the hand and the cigarette between the lips; the flame lies down flat before it is gone; the ember is out before the marks are there; then the quick breath; nothing is left in front of the eyes (${JSON.stringify(r.hands)})`);
  ok(r.tape[0][2] > 0 && Math.abs(r.tape[0][0] / r.tape[1][0] - 1) < 0.04 && r.tape[1][1], `cellar: K4 shows neither the prints nor the marks (${JSON.stringify(r.tape)})`);
  ok(r.song.near > 15 && r.song.near < 21 && r.song.gone > 15 && r.song.gone < 26 && r.song.still !== null && r.song.still < 90 && r.again[0] && r.again[1]?.includes(PL.scenes.hall_song.open), `cellar: the tune goes away for 15 s after you have tried the gates, or when you are gone, or after a while; saved in the middle of it you can try them again (${JSON.stringify([r.song, r.again])})`);
  ok(r.recorder[0] && !r.recorder[1] && r.recorder[2]?.includes(PL.scenes.tape_look.hand) && r.look && r.book?.includes(PL.scenes.guestbook.hand), `cellar: the recorder lies on the counter, silent; you can look at it, and at the guestbook after it (${JSON.stringify([r.recorder, r.look, r.book])})`);
  // draw calls where it matters, and the choice in front of the wardrobe
  for (const [id, x, z, yaw, f, flags] of [['cable', 1.7, 33.2, -0.75, 0], ['wardrobe', 7.6, 29, 0, 0], ['smoke', 12.4, 31.7, -1.57, 0], ['cable', 15.8, 26.6, 3.14, 1], ['song', 24, 32.5, -1.2, 1]]) {
    await p.evaluate(([id, x, z, yaw, f]) => { const G = window.__game; G.toHall(id); G.teleport(x, z, yaw, -0.1, f); G.tick(0.3); }, [id, x, z, yaw, f]);
    await frames(p, 3); const calls = await p.evaluate(() => window.__game.stats().calls); maxCalls = Math.max(maxCalls, calls);
    ok(calls < 100, `cellar: ${calls} draw calls (${id}, ${x} ${z})`);
  }
  await noErrors(p);
});

// ---------- v0.6.1: the game does not get interrupted (own browser, clean storage) ----------
suite('interruptions', async () => {
  const exCtx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
  const ex = await open('phone-exits', 844, 390, true, '?debug', exCtx);
  await ex.evaluate(() => window.__game.debugPanel(false));
  await startGame(ex, true);
  await ex.evaluate(() => window.__game.toHall('cameras')); // no scene begins (and saves) by itself
  await ex.evaluate(() => { window.__sameDocument = true; }); // gone after any reload or navigation
  const same = () => ex.evaluate(() => window.__sameDocument === true).catch(() => false);
  // "back" (edge swipe / back button): pause, not leaving the page
  const trapped = await ex.evaluate(() => history.state?.noc === 1);
  await ex.evaluate(() => history.back());
  await ex.waitForFunction(() => window.__game?.state === 'paused' && history.state?.noc === 1, null, { timeout: 5000 }).catch(() => {});
  const back = await ex.evaluate(() => ({ state: window.__game.state, trap: history.state?.noc === 1 })).catch(() => ({}));
  ok(trapped && back.state === 'paused' && back.trap && (await same()), `"back" pauses the game instead of leaving the page (${JSON.stringify(back)})`);
  await ex.tap('#pause [data-go="resume"]');
  // a touch starting at the very edge of the screen starts no joystick (it is the system swipe)
  const edge = await ex.evaluate((g) => {
    const c = document.querySelector('canvas'), joy = document.getElementById('joy');
    const ev = (type, x) => c.dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', clientX: x, clientY: 250, bubbles: true }));
    ev('pointerdown', g - 5); const atEdge = getComputedStyle(joy).display; ev('pointerup', g - 5);
    ev('pointerdown', g + 30); const inside = getComputedStyle(joy).display; ev('pointerup', g + 30);
    return { atEdge, inside };
  }, T.edgeGuard);
  ok(edge.atEdge === 'none' && edge.inside === 'block', `no joystick in the ${T.edgeGuard} px strip at the screen edge (${JSON.stringify(edge)})`);
  // saving always: when the page is closed, every T.autosaveEvery seconds, and even with broken storage
  const sv = await ex.evaluate((every) => {
    const G = window.__game, pos = () => JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data.player;
    G.pause(true);
    G.teleport(33.5, 30.5, 1);
    dispatchEvent(new Event('pagehide'));
    const hide = pos();
    G.teleport(29.5, 32.5, 0);
    G.tick(every - 1);
    const early = pos();
    G.tick(2);
    const timed = pos();
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new Error('QuotaExceededError'); };
    let broken;
    try { G.teleport(31.5, 28.5, 0); broken = G.save(1); G.tick(1, { moveY: 1 }); } finally { Storage.prototype.setItem = set; }
    G.pause(false);
    return { hide: [hide.x, hide.z], early: [early.x, early.z], timed: [timed.x, timed.z], broken, state: G.state };
  }, T.autosaveEvery);
  ok(sv.hide[0] === 33.5 && sv.hide[1] === 30.5, `closing the page (pagehide) saves (${sv.hide})`);
  ok(sv.early[0] === 33.5 && sv.timed[0] === 29.5, `autosave every ${T.autosaveEvery} s of play (${sv.early} → ${sv.timed})`);
  ok(sv.broken && sv.state === 'play', `with broken storage the save does not stop the game (${JSON.stringify(sv)})`);
  // the phone reloads the page in the middle of the night (memory, crash): the menu offers "▶ KONTYNUUJ"
  await ex.evaluate(() => { window.__game.teleport(29.5, 33.5, 2); window.__game.save(1); });
  const errs = ex.errors;
  await ex.reload();
  await ex.waitForFunction(() => window.__game?.ready);
  ex.errors = errs;
  const cont = await ex.evaluate(() => document.querySelector('#menu [data-cont]')?.textContent || '');
  await ex.screenshot({ path: 'screenshots/phone-28-continue.png', animations: 'disabled' });
  await ex.tap('#menu [data-cont]');
  await ex.waitForFunction(() => window.__game.state === 'play');
  const cp = await ex.evaluate(() => { window.__sameDocument = true; return window.__game.pos(); });
  ok(cont.startsWith('▶ KONTYNUUJ (KASETA 1') && Math.hypot(cp.x - 29.5, cp.z - 33.5) < 0.01, `after a reload mid-game the menu has "${cont}" and the game comes back in the same place (x ${cp.x.toFixed(2)}, z ${cp.z.toFixed(2)})`);
  // rewinding a cassette with nothing usable on it: back to the start of the night, no page reload
  const rw = await ex.evaluate(() => {
    const G = window.__game;
    G.pause(true);
    G.teleport(33.5, 30.5, 1);
    localStorage.setItem('noc-otwarcia.tape.1', JSON.stringify({ version: 999, data: {} })); // unreadable
    G.load(1);
    const p = G.pos(), prologue = G.office && G.scene !== 'office_end';
    G.toHotel(); // the rest of this suite happens there
    G.pause(false);
    return { x: p.x, z: p.z, prologue: !!prologue, start: G.level.start, door: G.doors.front.open && !G.doors.gates.open, state: G.state };
  });
  ok((await same()) && Math.hypot(rw.x - rw.start.x, rw.z - rw.start.z) < 0.01 && rw.door && rw.prologue && rw.state === 'play', `rewinding without a save goes back to the start of the cassette, no reload (${JSON.stringify(rw)})`);
  // the pause button reacts on lifting the finger on it; "main menu" needs a second tap
  const pz = await ex.evaluate(() => {
    const press = (id, slide) => { // finger down on the button, lifted on it or 200 px away
      const b = document.getElementById(id), r = b.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      const ev = (type, x, y) => b.dispatchEvent(new PointerEvent(type, { pointerId: 11, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
      ev('pointerdown', cx, cy); ev('pointerup', slide ? cx - 200 : cx, slide ? cy + 150 : cy);
      return Math.round(r.width);
    };
    const held = () => window.__game.radio.held;
    press('btn-radio', true); const notesBrushed = held();
    press('btn-radio'); const notesTapped = held();
    window.__game.reach(); // back on the belt
    const size = press('btn-pause', true); // brushed and slid off: nothing
    const slid = window.__game.state;
    press('btn-pause');
    return { slid, tapped: window.__game.state, size, notesBrushed, notesTapped };
  });
  ok(pz.slid === 'play' && pz.tapped === 'paused' && pz.size >= 48 && !pz.notesBrushed && pz.notesTapped, `pause (and 📻) only when the finger is lifted on the button (${JSON.stringify(pz)})`);
  await ex.tap('#pause [data-go="quit"]');
  const q = await ex.evaluate(() => ({ state: window.__game.state, text: document.querySelector('#pause [data-go="quit"]').textContent }));
  await ex.screenshot({ path: 'screenshots/phone-29-quit-sure.png', animations: 'disabled' });
  ok((await same()) && q.state === 'paused' && q.text.includes('NA PEWNO'), `"main menu" in the pause asks for a second tap (${q.text})`);
  await ex.tap('#pause [data-go="resume"]');
  // lost WebGL context that comes back: the game continues (in the pause menu), no reload
  await ex.evaluate(() => { window.__lose = document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context'); window.__lose.loseContext(); });
  await ex.waitForFunction(() => window.__game.state === 'lost');
  await ex.evaluate(() => window.__lose.restoreContext());
  await ex.waitForFunction(() => window.__game.state === 'paused', null, { timeout: 10000 }).catch(() => {});
  const rs = await ex.evaluate(() => ({ state: window.__game.state, lost: !document.getElementById('lost').hidden }));
  await ex.tap('#pause [data-go="resume"]').catch(() => {});
  const n0 = await ex.evaluate(() => window.__game.rendered);
  await frames(ex, 10);
  const n1 = await ex.evaluate(() => window.__game.rendered);
  await ex.screenshot({ path: 'screenshots/phone-30-context-restored.png', animations: 'disabled' });
  ok((await same()) && rs.state === 'paused' && !rs.lost && n1 > n0, `WebGL context lost and restored: back in the game without a reload (${JSON.stringify(rs)}, ${n1 - n0} frames after)`);
  // an error in one frame (or in one planned job) is caught, logged, and the game goes on
  await ex.evaluate(() => { window.__game.pause(false); window.__game.breakFrame(); });
  const b0 = await ex.evaluate(() => window.__game.rendered);
  await frames(ex, 10);
  const br = await ex.evaluate(() => {
    const G = window.__game;
    G.pause(true);
    let after = false;
    G.later(0.01, () => { throw new Error('test: broken job'); });
    G.later(0.01, () => { after = true; });
    G.tick(0.1);
    G.pause(false);
    const log = JSON.parse(localStorage.getItem('noc-otwarcia.log') || '[]').map((e) => e.text.split('\n')[0]);
    return { state: G.state, rendered: G.rendered, after, logged: log.filter((t) => t.includes('test: broken')) };
  });
  ok(br.state === 'play' && br.rendered > b0 && br.after && br.logged.length === 2, `an error in one frame or one planned job does not stop the game and goes to the log (${JSON.stringify(br.logged)})`);
  // turning the phone upright pauses the game (sound too)
  await ex.setViewportSize({ width: 390, height: 844 });
  await ex.waitForFunction(() => window.__game.state === 'paused', null, { timeout: 3000 }).catch(() => {});
  ok((await ex.evaluate(() => window.__game.state)) === 'paused', 'turning the phone upright pauses the game');
  await ex.setViewportSize({ width: 844, height: 390 });
  // "new tape" on a cassette with a saved night asks first
  {
    const nt = await open('phone-new-over-saved', 844, 390, true, '?debug', exCtx);
    await nt.tap('#menu [data-go=slots-new]');
    await nt.tap('[data-slot="1"]');
    const once = await nt.evaluate(() => ({ text: document.querySelector('[data-slot="1"]').textContent, calib: !document.querySelector('[data-page="calib"]').hidden }));
    await nt.tap('[data-slot="1"]');
    const twice = await nt.evaluate(() => !document.querySelector('[data-page="calib"]').hidden);
    ok(once.text.includes('STUKNIJ JESZCZE RAZ') && !once.calib && twice, `a saved cassette is recorded over only after a second tap (${once.text})`);
    await nt.close();
  }
  await ex.tap('#pause [data-go="resume"]'); // still paused from turning the phone upright
  // a scene step that throws ends the scene (an open scene would hold back the radio, scares and the ending)
  const bs = await ex.evaluate(() => {
    const G = window.__game;
    G.pause(true); G.drain();
    G.breakStep();
    G.startScene('guestbook');
    G.tick(3);
    const r = { scene: G.scene, state: G.state, logged: JSON.parse(localStorage.getItem('noc-otwarcia.log') || '[]').some((e) => e.text.includes('test: broken scene')) };
    G.pause(false);
    return r;
  });
  ok(bs.scene === null && bs.state === 'play' && bs.logged, `a broken scene step ends the scene and goes to the log (${JSON.stringify(bs)})`);
  // a deliberate exit to the main menu: no "▶ KONTYNUUJ" after the reload (its own hide/pagehide must not save)
  await ex.evaluate(() => window.__game.action('pause'));
  await ex.tap('#pause [data-go="quit"]');
  await Promise.all([ex.waitForEvent('load'), ex.tap('#pause [data-go="quit"]')]);
  await ex.waitForFunction(() => window.__game?.ready, null, { timeout: 30000 });
  const qm = await ex.evaluate(() => ({ playing: localStorage.getItem('noc-otwarcia.playing'), cont: [...document.querySelectorAll('#menu button')].some((b) => b.textContent.includes('KONTYNUUJ') && b.offsetParent) }));
  ok(qm.playing === 'null' && !qm.cont, `"main menu" in the pause: no KONTYNUUJ afterwards (${JSON.stringify(qm)})`);
  ex.errors = ex.errors.filter((e) => !/context|CONTEXT_LOST|test: broken/i.test(e));
  ok(!ex.errors.length, `interruptions: no console errors${ex.errors.length ? ' ' + ex.errors : ''}`);
  await exCtx.close();
});

// ---------- Desktop ----------
suite('desktop', async () => {
  const desk = await open('desktop', 1280, 720, false);
  await desk.evaluate(() => window.__game.debugPanel(false));
  await startGame(desk, false);
  {
    const before = await desk.evaluate(() => window.__game.pos());
    await desk.keyboard.down('KeyW');
    await desk.waitForTimeout(1200);
    await desk.keyboard.up('KeyW');
    const after = await desk.evaluate(() => window.__game.pos());
    ok(before.z - after.z > 0.05, `W key walks forward (${(before.z - after.z).toFixed(2)} m)`);
  }
  await desk.keyboard.press('KeyP');
  ok((await desk.evaluate(() => window.__game.fpsCap)) === T.fpsCap.desktop, `computer: frame limit ${T.fpsCap.desktop}`);
  ok(await desk.evaluate(() => window.__game.state === 'paused'), 'P pauses the game');
  await desk.screenshot({ path: 'screenshots/desktop-03-pause.png', animations: 'disabled' });
  await desk.click('#pause button:text-is("USTAWIENIA")');
  ok(await desk.evaluate(() => window.__game.audioState !== 'running'), 'sound stays paused while tapping around the pause menu');
  await desk.click('#pause button:text-is("WRÓĆ")');
  await desk.click('#pause [data-go=resume]');
  ok(await desk.evaluate(() => window.__game.state === 'play'), 'resume from the pause menu');
  await shot(desk, 'desktop-01-start', 31.5, 39.5, 31.5, 20);
  await shot(desk, 'desktop-02-hall', 23.5, 34.5, 36, 24, 0.1);
  await shot(desk, 'desktop-04-gallery', 39.5, 34.5, 28, 26, -0.3, 2);
  {
    await desk.evaluate(() => { const G = window.__game; G.pause(true); G.toHall('entrance'); G.tick(1); G.teleport(31.5, 35, 0); for (let i = 0; i < 120 && !G.choice; i++) G.tick(0.25); });
    await frames(desk);
    await desk.screenshot({ path: 'screenshots/desktop-06-choice.png', animations: 'disabled' });
    await desk.keyboard.press('Digit2');
    const k = await desk.evaluate(() => { const G = window.__game, tried = G.sceneFlags.door_try; G.tick(4); return { tried, done: G.scenesDone }; }); // Nowak says it first
    await desk.evaluate(() => { const G = window.__game; G.toHall('cameras'); G.tick(1); G.drain(); G.teleport(36.8, 35.5, -Math.PI / 2); G.tick(0.1); }); // drain: ✋ waits while the crew talks on the radio
    await frames(desk);
    await desk.screenshot({ path: 'screenshots/desktop-07-hand.png', animations: 'disabled' });
    await desk.keyboard.press('KeyE');
    const e = await desk.evaluate(() => window.__game.scene);
    ok(e === 'guestbook', `computer: E uses ✋ (${e})`);
    ok(k.done.includes('door_leave') && k.tried === false, `computer: key 2 picks the second choice (${k.done})`);
    // R reaches for the radio, 1 listens
    await desk.evaluate(() => { const G = window.__game; G.drain(); G.say('idle3', true); G.tick(0.2); });
    await desk.keyboard.press('KeyR');
    const rh = await desk.evaluate(() => ({ held: window.__game.radio.held, ask: window.__game.radio.ask }));
    await desk.keyboard.press('Digit1');
    const rl = await desk.evaluate(() => { const G = window.__game; G.tick(0.2); const id = G.radio.current?.id; G.drain(); return id; });
    ok(rh.held && rh.ask === 'listen' && rl === 'idle3_mum', `computer: R takes the radio, 1 listens (${rl})`);
    await desk.evaluate(() => window.__game.pause(false));
  }
  await desk.evaluate(() => document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());
  await desk.waitForFunction(() => !document.getElementById('lost').hidden);
  await desk.screenshot({ path: 'screenshots/desktop-05-context-lost.png', animations: 'disabled' });
  desk.errors = desk.errors.filter((e) => !/context|CONTEXT_LOST/i.test(e));
  await noErrors(desk);
});

// ---------- Phone, portrait ----------
suite('portrait', async () => {
  const port = await open('portrait', 390, 844, true, '');
  ok(await port.evaluate(() => getComputedStyle(document.getElementById('rotate')).display === 'flex'), '"Obróć telefon" shown in portrait');
  await port.screenshot({ path: 'screenshots/phone-portrait.png', animations: 'disabled' });
  await noErrors(port);
});

// ---------- v0.18.1: the longest texts that dialogi:wczytaj lets in fit on a phone, with the largest subtitles ----------
suite('dialogues', async () => {
  const p = await open('phone-dialogues', 844, 390, true);
  const words = (n) => 'Zbyszek wymawia długie zdania, '.repeat(9).slice(0, n - 1) + '.';
  for (const place of ['hotel', 'monitor']) {
    const r = await p.evaluate(([place, line, option]) => {
      const G = window.__game, box = (el) => { const q = document.createRange(); q.selectNodeContents(el); const b = q.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom }; };
      document.getElementById('menu').hidden = true; G.drain?.(); G.pause(true); document.documentElement.style.setProperty('--subs', '27px'); document.body.classList.toggle('sitting', place === 'monitor');
      G.showChoices([option, option, option]); G.showSubtitle(`Zbyszek: ${line}`, 60);
      const s = box(document.getElementById('subs')), c = [...document.querySelectorAll('#choices button')].map((b) => { const q = b.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom, cut: b.scrollWidth > b.clientWidth + 1 }; });
      const inside = (q) => q.l >= 0 && q.t >= 0 && q.r <= innerWidth && q.b <= innerHeight;
      return { s, c, inside: inside(s) && c.every(inside), hit: c.some((q) => q.cut || (q.l < s.r && s.l < q.r && q.t < s.b && s.t < q.b)), high: s.b - s.t };
    }, [place, words(LIMIT.say), words(LIMIT.choice)]);
    await p.screenshot({ path: `screenshots/phone-dialogues-${place}.png`, animations: 'disabled' });
    ok(r.inside && !r.hit && r.high < 390 / 2.5, `dialogues, ${place}: ${LIMIT.say} letters and three choices of ${LIMIT.choice} fit with the largest subtitles (${JSON.stringify(r)})`);
  }
  await noErrors(p);
});

// ---------- v0.20.8: what the camcorder writes over the picture: every choice of the game on four phones with three sizes of letters, our own signs, one tap = one answer ----------
suite('captions', async () => {
  const p = await open('phone-captions', 844, 390, true); await startGame(p, true);
  const asked = [...SCENES.flatMap((sc) => { const all = [sc.steps].flat(), out = []; const go = (steps, said) => { for (const st of steps) { if (st.say) said = [PL.scenes[sc.id]?.[st.line]].flatMap((x) => (typeof x === 'object' ? Object.values(x) : [x])).filter(Boolean).sort((a, b) => b.length - a.length)[0] || said; if (st.choose) { out.push({ id: sc.id, said, radio: !!st.radio, list: st.choose.map((o) => (o.who ? PL.crew[o.who].kto : named(PL.scenes[sc.id][o.text], { seer: 'zbyszek', with_ewa: true, with_magda: true, with_zbyszek: true }))).slice(0, 3) }); for (const o of st.choose) go(o.then || [], said); } } }; go(all, ''); return out; }),
    ...Object.entries(RADIO).filter(([, m]) => m.replies).map(([id, m]) => ({ id, said: '', radio: true, list: m.replies.map((o) => PL.radio[id][o.text]) }))];
  const hands = SCENES.flatMap((sc) => [sc.trigger, ...sc.steps].filter((x) => x?.hand && x.label).map((x) => PL.scenes[sc.id]?.[x.label] ?? x.label));
  for (const [w, h] of [[667, 375], [844, 390], [932, 430], [1280, 720]]) {
    await p.setViewportSize({ width: w, height: h });
    const bad = await p.evaluate(async ([asked, hands]) => {
      const G = window.__game, out = [], choices = document.getElementById('choices'), rect = (e) => { const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, hit = (a, b) => a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5;
      document.getElementById('hint').hidden = true; G.debugPanel(false); G.pause(true); G.toHall('cable'); G.tick(0.3); await new Promise((d) => setTimeout(d, 200));
      for (const size of ['18px', '22px', '27px']) for (const place of ['', 'sitting four', 'sitting']) {
        document.documentElement.style.setProperty('--subs', size); for (const k of ['sitting', 'four']) document.body.classList.toggle(k, place.split(' ').includes(k));
        for (const q of asked) {
          if (place && !q.radio) continue;
          G.hud.choices(q.list, q.radio); G.showSubtitle(q.said, 60, 'Zbyszek');
          const b = [...choices.children].map(rect), text = document.createRange(); text.selectNodeContents(document.getElementById('subs')); const said = q.said ? rect(text) : null, others = [...document.querySelectorAll('#top button, #task')].filter((e) => e.offsetWidth).map(rect);
          const say = (what) => out.push(`${q.id} ${size} ${place}: ${what}`);
          if (b.length !== q.list.length || b.some((r) => r.l < 0 || r.t < 0 || r.r > innerWidth || r.b > innerHeight)) say('off the screen');
          if (b.some((r) => r.b - r.t < 48)) say('too low to tap'); if (b.some((r, i) => i && r.t - b[i - 1].b < 7.5)) say('too close');
          if ([...choices.querySelectorAll('em')].some((e) => e.offsetHeight > parseFloat(getComputedStyle(e).fontSize) * 2.3)) say('more than two lines');
          if (said && (b.some((r) => hit(r, said)) || said.l < 0 || said.t < 0)) say('over the subtitles'); if (b.some((r) => others.some((x) => hit(r, x)))) say('over the task or a button');
        }
        if (!place) for (const t of hands) { G.hud.hand(null); G.hud.hand(t); const r = rect(choices.children[0]); if (r.l < 0 || r.b > innerHeight || r.b - r.t < 48 || choices.querySelector('em').offsetHeight > parseFloat(size) * 2.4) out.push(`${t} ${size}: does not fit`); }
      }
      // the letters grow and you stand up while the answers are there
      document.body.classList.add('sitting'); document.documentElement.style.setProperty('--subs', '18px'); G.hud.choices(asked.find((q) => q.id === 'first_unease').list, true); G.showSubtitle('Zostań tam, gdzie stoisz, i powiedz mi dokładnie, co widzisz.', 60, 'Zbyszek'); document.body.classList.remove('sitting', 'four'); document.documentElement.style.setProperty('--subs', '27px');
      await new Promise((d) => setTimeout(d, 250)); const text = document.createRange(); text.selectNodeContents(document.getElementById('subs')); const said = rect(text); if ([...choices.children].map(rect).some((r) => hit(r, said)) || said.r - said.l < innerWidth * 0.2) out.push('the subtitles did not move with the answers');
      document.documentElement.style.setProperty('--subs', '22px'); G.hud.choices(null); G.showSubtitle('', 0); return out;
    }, [asked, hands]);
    ok(asked.length > 25 && !bad.length, `captions ${w}×${h}: ${asked.length} choices and ${hands.length} things for the hand, three sizes: on the screen, two lines at most, off the subtitles${bad.length ? ' — ' + bad.slice(0, 6).join('; ') + ` (${bad.length})` : ''}`);
  }
  await p.setViewportSize({ width: 844, height: 390 });
  // the letters: every one of the texts is in our font; the signs it has not are pictures of our own
  const words = new Set(), collect = (x) => { if (typeof x === 'string') for (const c of x) words.add(c); else if (x && typeof x === 'object') for (const k in x) if (!['debug', 'signs', 'chart', 'letter'].includes(k)) collect(x[k]); }; collect(PL); collect('ąćęłńóśźżĄĆĘŁŃÓŚŹŻ„”…–0123456789?!');
  const letters = await p.evaluate(async (all) => {
    await document.fonts.load('40px VT323', 'aż'); await document.fonts.ready; const g = document.createElement('canvas').getContext('2d'), wide = (c, f) => { g.font = `40px VT323, ${f}`; return g.measureText(c).width; }, one = wide('a', 'serif');
    const box = document.createElement('div'); box.innerHTML = all.map((c) => window.__game.pix(c)).join(' '); const signs = [...box.querySelectorAll('.ic')].map((i) => i.textContent);
    return { missing: all.filter((c) => !signs.join('').includes(c) && c !== '\uFE0E' && c !== '\n' && (wide(c, 'serif') !== one || wide(c, 'monospace') !== one)), signs: signs.length, loaded: [...document.fonts].filter((f) => f.status === 'loaded').length };
  }, [...words]);
  ok(!letters.missing.length && letters.loaded === 2 && letters.signs >= 9, `captions: all ${words.size} characters of the texts are in the font or drawn by us (${letters.signs} signs)${letters.missing.length ? ' — missing: ' + letters.missing.join(' ') : ''}`);
  const loose = await p.evaluate(() => { const out = []; for (const e of document.querySelectorAll('button, #msg, #task, #subs, .osd, #rotate')) { const c = e.cloneNode(true); c.querySelectorAll('.ic').forEach((i) => i.remove()); if (/[\u2190-\u2BFF\u{1F000}-\u{1FAFF}]/u.test(c.textContent) && !e.closest('#debug')) out.push(c.textContent); } return out; });
  ok(!loose.length, `captions: no signs of the telephone itself on the screen${loose.length ? ' — ' + loose.join(' | ') : ''}`);
  // two quick taps: one answer; it works at once, however the letters come
  const two = await p.evaluate(async () => {
    const G = window.__game, out = {}; G.toHall('split'); for (let i = 0; i < 900 && !(G.scene === 'split' && G.choice); i++) { G.teleport(31.5, 35, 0, 0, 1); G.tick(0.1); }
    const b = document.querySelector('#choices [data-i="1"]'), r = b.getBoundingClientRect(), x = r.left + 60, y = r.top + 24; out.there = document.elementFromPoint(x, y)?.closest('button') === b;
    const tap = () => { for (const type of ['pointerdown', 'pointerup']) document.elementFromPoint(x, y).dispatchEvent(new PointerEvent(type, { pointerId: 9, pointerType: 'touch', clientX: x, clientY: y, bubbles: true })); };
    G.pause(false); const want = G.choice[1]; tap(); out.at_once = !G.choice; out.light = !!document.querySelector('.picks.done .on'); const taken = G.sceneFlags.cellar; G.pause(true); out.taken = !!taken;
    // the next question stands in the same place already: the second tap of a double one is not an answer to it, a later one is
    G.toHall('split'); G.tick(0.1); const again = []; G.hud.choices(['Ewa', 'Magda', 'Tomek']); const spy = G.hud.picked; G.hud.picked = (i) => { again.push(i); spy(i); }; G.pause(false); tap(); out.quick = again.length; await new Promise((d) => setTimeout(d, 350)); G.hud.choices(['Ewa', 'Magda', 'Tomek']); tap(); out.later = again.length; G.hud.picked = spy; G.pause(true); out.want = want; await new Promise((d) => setTimeout(d, 400)); out.gone = !document.querySelector('.picks.done'); return out;
  });
  ok(two.there && two.at_once && two.light && two.taken && two.quick === 0 && two.later === 1 && two.gone, `captions: a tap answers at once, the row stays light for a moment, the second of two quick taps does not answer the next question (${JSON.stringify(two)})`);
  await noErrors(p);
});

// ---------- v0.20.1: the answer you pick is said out loud (the order in every scene: "answers" above; here with fingers, legs, radio and cassettes) ----------
suite('answers', async () => {
  const p = await open('phone-answers', 844, 390, true);
  await startGame(p, true);
  await p.evaluate(() => {
    const G = window.__game, A = G.sounds(), was = A.radioVoice; G.debugPanel(false); window.__voices = []; A.radioVoice = (s, v, pitch) => { window.__voices.push(v + (pitch || '')); return was(s, v, pitch); };
    // the lines from now on, with the seconds: [[id, from, to, over the radio, subtitle]…]
    window.__lines = () => { const out = [], tick = G.tick; let t = 0, now = null; G.tick = (dt, inp) => { for (let left = dt; left > 1e-6; left -= 0.05) { tick(Math.min(left, 0.05), inp); t += 0.05; const c = G.radio.current; if (c?.id !== now?.[0]) { if (now) now[2] = t; now = c ? [c.id, t, null, c.voice === 'walkie', G.subtitle] : null; if (now) out.push(now); } } }; out.time = () => t; out.stop = () => { G.tick = tick; }; return out; };
    G.pause(true); G.teleport(31.5, 35, 0); G.startScene('enter_hall'); for (let i = 0; i < 300 && !G.choice; i++) G.tick(0.1);
  });
  // two quick taps on the real button, and at once you run
  const b = await p.evaluate(() => { const r = document.querySelector('#choices button').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  await p.touchscreen.tap(b.x, b.y); await p.touchscreen.tap(b.x, b.y);
  const r = await p.evaluate(() => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s)), F = () => G.sceneFlags, ids = (l) => l.map((x) => x[0]);
    let L = window.__lines(); out.scene = [G.scene, G.choice, F().door_try, document.getElementById('choices').hidden]; const at = G.pos(); G.tick(4, { moveY: 1, run: true });
    out.tap = L.slice(); out.ran = Math.hypot(G.pos().x - at.x, G.pos().z - at.z) > 1; out.next = [G.scene, G.scenesDone.includes('enter_hall')]; out.murmur = window.__voices.slice(); L.stop();
    // saved while Nowak speaks: what you chose is on the cassette, and after loading it is said once
    const ask = (id) => { for (let i = 0; i < 600 && !G.choice; i++) G.tick(0.1); return G.scene === id; };
    G.toHall('bag'); G.tick(0.1); if (G.scene !== 'tape') G.startScene('tape'); out.tape = ask('tape'); G.choose(1); for (let i = 0; i < 40 && G.radio.current?.id !== 'tape_leave'; i++) G.tick(0.05); G.tick(0.3); G.save(3); const flag = F().fake_signs; G.load(3); L = window.__lines(); let asked = 0;
    for (let i = 0; i < 700 && G.scene !== 'spray_no' && !G.scenesDone.includes('spray_no'); i++) { if (G.choice) asked++; G.tick(0.1); } out.loaded = [flag, F().fake_signs, asked, ids(L).filter((x) => x === 'tape_leave').length, G.scenesDone.includes('tape')]; L.stop();
    // over the radio: your answer, their answer; somebody else is still waiting on the belt while you choose
    G.toHall('cameras'); for (let i = 0; i < 100 && (G.scene || G.radio.busy); i++) G.tick(0.1); G.setFlag('bell_lie', undefined);
    const listen = () => { G.say('bell', true); for (let i = 0; i < 300 && G.radio.ask !== 'after'; i++) { if (G.radio.state === 'signal') G.pickUp(); G.tick(0.1); } G.action('choose1'); };
    listen(); L = window.__lines(); G.action('choose0'); G.tick(12); out.radio = L.slice(); out.lie = F().bell_lie; L.stop();
    listen(); G.action('choose1'); for (let i = 0; i < 40 && G.radio.current?.id !== 'bell_not_me'; i++) G.tick(0.05); const s = line(G.snapshot()); G.restoreSnapshot(s); L = window.__lines(); G.tick(14); out.radioLoaded = ids(L); L.stop();
    G.toHall('rail'); for (let i = 0; i < 900 && !(G.choice && G.scene === 'fall_voice'); i++) { if (!F().fell) G.teleport(15.9, 33.2, F().fall_due ? 2.4 : -0.75, 0, 4); G.tick(0.1); } // up in the attic: they have fallen
    // the wounded one: you answer and run at once; the answer is heard to its end, then the sentence that breaks off
    L = window.__lines(); out.idle = G.say('idle1', true) || G.say('idle2', true) || G.say('idle3', true); G.choose(0); window.__walk({ x: 15.5, z: 31, f: 2 }, { run: true, max: 9 }); G.tick(6); out.fall = L.slice(); L.stop();
    // the telephone: after your answer nothing is heard until the two notes
    G.toHall('alone'); G.teleport(37, 34.2, -Math.PI / 2, -0.2, 1); G.tick(0.5); G.action('hand'); for (let i = 0; i < 200 && !G.choice; i++) G.tick(0.1); L = window.__lines(); G.choose(0); G.tick(9); out.phone = L.slice(); L.stop();
    return out;
  });
  const gap = (l) => l[1][1] - l[0][2];
  ok(r.scene[0] === 'enter_hall' && !r.scene[1] && r.scene[2] === true && r.scene[3] && r.tap[0]?.[0] === 'enter_hall_check' && r.tap.filter((l) => l[0] === 'enter_hall_check').length === 1 && /^Nowak: Sprawdźmy je/.test(r.tap[0][4]) && r.tap[0][1] < 0.5 && r.ran && r.next[1] && r.murmur.includes('face112'), `answers: two taps and running, Nowak says it once, with his own voice (${JSON.stringify([r.scene, r.tap, r.ran, r.next, r.murmur.slice(-3)])})`);
  ok(r.tape && r.loaded.join() === 'false,false,0,1,true', `answers: saved while he speaks: the choice stays, nobody asks again, it is said once (${r.loaded})`);
  ok(r.lie === true && r.radio[0]?.[0] === 'bell_me' && r.radio[1]?.[0].startsWith('bell_calm') && r.radio.slice(0, 2).every((l) => l[3] && l[4].startsWith('📻')) && gap(r.radio) >= 0.4 && gap(r.radio) <= 0.8 && r.radioLoaded[0] === 'bell_not_me' && r.radioLoaded[1]?.startsWith('bell_rat') && r.radioLoaded.length === 2, `answers: over the walkie-talkie too, also from a cassette saved in the middle (${JSON.stringify([r.radio, r.radioLoaded])})`);
  ok(r.fall[0]?.[0] === 'fall_voice_go' && r.fall[0][3] && r.fall[0][2] - r.fall[0][1] >= T.scenes.answer.least + 0.5 && r.fall[1]?.[0].startsWith('dragged_talk') && gap(r.fall) <= 0.9, `answers: running to the wounded one you finish your sentence, and theirs still breaks off (${JSON.stringify(r.fall)})`);
  ok(r.phone.length === 1 && r.phone[0][0] === 'phone_soon' && !r.phone[0][3], `answers: into the receiver, and then silence (${JSON.stringify(r.phone)})`);
  await p.evaluate(() => { const G = window.__game; G.toHall('bag'); G.startScene('tape'); for (let i = 0; i < 600 && !G.choice; i++) G.tick(0.1); G.choose(0); G.tick(0.8); }); await frames(p); await p.screenshot({ path: 'screenshots/phone-answers-said.png' });
  await noErrors(p);
});

// ---------- v0.20: the wishes from before: feet and a shadow, all radios singing, the burnt gates, the walkie-talkie, the picture tube ----------
suite('omens', async () => {
  const p = await open('phone-omens', 844, 390, true);
  await startGame(p, true);
  const r = await p.evaluate((spots) => {
    const G = window.__game, out = {}, line = (s) => JSON.parse(JSON.stringify(s)); G.debugPanel(false); G.pause(true);
    const down = () => { G.toHall('cable'); out.before = G.omens.ran[0]; window.__walk({ x: 6, z: 31.5, f: 0 }, { till: () => G.pos().f === 0, each: () => { if (G.choice) G.choose(0); if (G.omens.ran[0] && !out.ran1) out.ran1 = G.pos().f + 1; } }); }; // on the way to the cellar, when K4 is gone
    down(); { const s = line(G.snapshot()); out.k1 = G.sceneFlags.ran_1; G.restoreSnapshot(s); out.kept = G.omens.ran[0]; }
    // not later in the night, whatever a cassette knows about it: on the way to the ballroom nobody runs any more
    G.toHall('ballroom'); G.setFlag('ran_1', false); G.teleport(31.5, 30, 0, 0, 1); for (let i = 0; i < 300; i++) G.tick(0.1); out.late = G.omens.ran[0];
    // the gallery: only while you look along it, and only once
    G.toHall('ladder'); G.teleport(31, 33, 0, 0, 2); for (let i = 0; i < 20; i++) G.tick(0.1); out.away = G.omens.ran[1];
    const T = G.tuning.omens, see = []; G.teleport(31, 33, Math.PI / 2, 0, 2); for (let i = 0; i < 30 && !G.omens.shadow; i++) G.tick(0.05); for (let i = 0; i < 40; i++) { if (G.omens.shadow) see.push(G.omens.at[2]); G.tick(0.05); }
    out.shadow = [see.length * 0.05, see[0], see.at(-1), G.omens.shadow, G.omens.ran[1]]; for (let i = 0; i < 100; i++) { G.tick(0.05); if (G.omens.shadow) out.twice = true; }
    // the attic door: they sing for six seconds, it is quiet for four, and the night goes on; loaded in the middle it begins again
    G.toHall('prints'); G.teleport(45, 38.4, Math.PI, 0, 1); for (let i = 0; i < 400 && !G.sceneFlags.prints_up_seen; i++) { const t = G.task; if (t?.id === 'attic') G.teleport(18, 32.6, 0, 0, 1); if (G.choice) G.choose(0); G.tick(0.1); }
    const up = () => { for (let i = 0; i < 600 && G.scene !== 'radios_sing'; i++) { const a = spots.attic_door; G.teleport(a.x, a.z, 0, 0, a.f); if (G.choice) G.choose(0); G.tick(0.1); } return G.scene; };
    const sing = () => { let on = 0, all = 0; for (; all < 20 && G.scene === 'radios_sing'; all += 0.1) { G.tick(0.1); if (G.omens.singing) on += 0.1; } return [Math.round(on * 10) / 10, Math.round(all * 10) / 10]; };
    out.up = up(); { G.tick(0.5); const q = G.pos(); G.teleport(q.x, q.z - 0.6, 0, 0, 4); G.tick(0.1); const n = G.pos(), s = G.omens.songs; out.with = [s.length, Math.hypot(s[0][0] - n.x, s[0][2] - n.z) < 0.3, q.z !== n.z]; } G.tick(1.4); out.early = line(G.snapshot()); out.look = [document.getElementById('walkie').className, getComputedStyle(document.getElementById('walkie')).display];
    out.sung = sing(); out.done = [!!G.omens.sang, document.getElementById('walkie').classList.contains('sing')]; for (let i = 0; i < 300; i++) { if (G.scene === 'radios_sing') out.again = true; G.tick(0.1); }
    G.restoreSnapshot(out.early); delete out.early; for (let i = 0; i < 20; i++) G.tick(0.1); up(); out.loaded = [sing()[0] > 3.5, !!G.omens.sang];
    // all of it switched off: nothing runs, nothing sings, the way up is open
    Object.assign(T, { run: 0, song: 0 }); const was = out.ran1; out.ran1 = 0; down(); out.off = [out.ran1, G.omens.ran[0]]; out.ran1 = was;
    G.toHall('attic'); for (let i = 0; i < 600 && !G.scenesDone.includes('attic_camera'); i++) { if (G.task?.id === 'attic') G.teleport(13, 33, Math.PI / 2, 0, 4); if (G.choice) G.choose(0); G.tick(0.1); } out.off.push(G.scenesDone.includes('attic_camera'), G.omens.sang);
    return out;
  }, SPOTS);
  ok(!r.before && r.ran1 === 2 && r.k1 && r.kept && !r.late, `omens: feet run past once on the way to the cellar, before the stairs down (${JSON.stringify([r.before, r.ran1, r.kept, r.late])})`);
  ok(!r.away && r.shadow[0] > 0.3 && r.shadow[0] < 0.9 && r.shadow[2] < r.shadow[1] - 4 && !r.shadow[3] && r.shadow[4] && !r.twice, `omens: a shadow crosses the far end of the gallery for half a second, once, only while you look there (${JSON.stringify([r.away, r.shadow, r.twice])})`);
  ok(r.up === 'radios_sing' && r.with[0] === 3 && r.with[1] && r.with[2] && Math.abs(r.sung[0] + 2 - 6) < 0.4 && Math.abs(r.sung[1] + 2 - 10.2) < 0.8 && r.done[0] && !r.done[1] && !r.again && /sing/.test(r.look[0]) && r.look[1] === 'block', `omens: all walkie-talkies sing in front of the attic: 6 s, then 4 s of nothing, once (${JSON.stringify(r)})`);
  ok(r.loaded.every(Boolean), `omens: a cassette from the middle of the song sings it from the beginning and goes on (${r.loaded})`);
  ok(!r.off[0] && !r.off[1] && r.off[2] && !r.off[3], `omens: with the numbers at 0 nobody runs, nobody sings, and the way to the attic is open (${r.off})`);
  { // the walkie-talkie: a photograph with a lamp of its own, inside the screen, above it the subtitles
    const w = await p.evaluate(() => { const G = window.__game, el = document.getElementById('walkie'), c = el.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let full = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) full++; el.hidden = false; el.classList.add('talk'); const b = el.getBoundingClientRect(), led = getComputedStyle(el, '::after').backgroundColor; el.classList.remove('talk'); const dark = getComputedStyle(el, '::after').backgroundColor; el.hidden = true; return { real: el.classList.contains('real'), full: full / (c.width * c.height), top: b.top, h: innerHeight, led, dark }; });
    ok(w.real && w.full > 0.15 && w.full < 0.7 && w.h - w.top > 80 && w.h - w.top < 120 && w.led !== w.dark, `the walkie-talkie is a picture of the model, and its light goes on when somebody speaks (${JSON.stringify(w)})`);
  }
  { // the monitor: bulging glass (its corners are dark), every camera readable; the wood and leather of the gates
    await p.evaluate(() => { const G = window.__game; Object.assign(G.tuning.omens, { run: 1, song: 6 }); G.toHall('ballroom'); G.teleport(45.3, 38.4, Math.PI); G.tick(0.2); G.sit(); for (let i = 0; i < 40; i++) G.tick(0.1); G.pause(false); }); await p.waitForTimeout(1500);
    const m = await p.evaluate(() => { const g = document.querySelector('#monitor .glass').getBoundingClientRect(); return { x: g.x, y: g.y, width: g.width, height: g.height }; }), png = await p.screenshot({ path: 'screenshots/phone-omens-monitor.png' });
    const v = await p.evaluate(async ({ b, m }) => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'), k = i.width / innerWidth; c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const mean = (x, y, w, h) => { const d = g.getImageData((m.x + x * m.width) * k, (m.y + y * m.height) * k, w * m.width * k, h * m.height * k).data; let s = 0; for (let j = 0; j < d.length; j += 4) s += d[j] + d[j + 1] + d[j + 2]; return Math.round((s / (d.length / 4) / 3) * 10) / 10; }; return { corner: mean(0.003, 0.09, 0.006, 0.05), four: [mean(0.08, 0.14, 0.34, 0.2), mean(0.58, 0.14, 0.34, 0.2), mean(0.08, 0.64, 0.34, 0.2), mean(0.58, 0.64, 0.34, 0.2)] }; }, { b: png.toString('base64'), m });
    ok(v.corner < 14 && v.four.every((q) => q > 18), `the monitor is an old tube and all four cameras can still be read (${JSON.stringify(v)})`);
    await p.evaluate(() => { const G = window.__game; G.pause(true); G.stand(); G.toHall('smoke'); G.teleport(31.5, 23.2, 0, 0, 1); G.tick(0.1); G.pause(false); }); await p.waitForTimeout(400); await p.screenshot({ path: 'screenshots/phone-omens-gates.png' });
  }
  await noErrors(p);
});

// ---------- v0.19: people: bodies, fear, the face in the walkie-talkie, real models ----------
suite('people', async () => {
  const p = await open('phone-people', 844, 390, true);
  await p.route('**/assets/people/*.glb', (r) => { const u = r.request().url(); return u.includes('missing') ? r.fulfill({ status: 404, body: '' }) : r.fulfill({ body: u.includes('broken') ? 'not a model' : testModel({ faces: u.includes('heavy') ? 15000 : 0, ...(u.includes('bare') && { clips: [] }), ...(u.includes('-walk') && { clips: ['Armature|Walking'], away: true }), ...(u.includes('-idle') && { clips: ['Idle'], away: true }) }), contentType: 'model/gltf-binary' }); });
  await startGame(p, true);
  await p.evaluate(() => { const G = window.__game; G.toHall('cameras'); G.pause(true); G.debugPanel(false); G.teleport(31.5, 27.5, Math.PI, 0, 1); G.tick(0.2); });
  const R = ['baza', 'piwnica', 'pietro'];
  { // the bodies: light enough, as tall as they should be, feet on the floor, each standing in their own way, bent by fear
    const r = await p.evaluate((R) => {
      const G = window.__game, out = {}, at = (o) => { const e = o.matrixWorld.elements; return [e[12], e[13], e[14]]; };
      for (const role of R) {
        const { fig } = G.crewFigure(role), b = fig.bones, base = () => { fig.mesh.updateMatrixWorld(true); return at(fig.mesh)[1]; }, see = (how) => { fig.pose(how); const y = base(); return { head: at(b.head)[1] - y, hand: at(b.torch)[1] - y, hips: at(b.hips)[1] - y, lean: b.torso.rotation.x, turn: b.head.rotation.y, elbow: b.foreL.rotation.x }; };
        let faces = 0; fig.mesh.traverse((o) => { if (o.isMesh) faces += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; });
        const many = (how) => Array.from({ length: 80 }, (_, i) => see({ ...how, t: i * 0.25 })), mean = (l, k) => l.reduce((s, q) => s + q[k], 0) / l.length, span = (l, k) => Math.max(...l.map((q) => q[k])) - Math.min(...l.map((q) => q[k]));
        const calm = many({}), afraid = many({ fear: 1 }), lit = see({ torch: true }), step = Array.from({ length: 40 }, (_, i) => see({ walked: i * 0.05, gait: 1 }));
        out[fig.id] = { faces, tall: fig.height, head: calm[0].head, lean: mean(calm, 'lean'), bent: mean(afraid, 'lean'), look: span(calm, 'turn'), elbow: mean(calm, 'elbow'), hand: lit.hand, bob: span(step, 'hips'), bad: [...calm, ...afraid, ...step].some((q) => Object.values(q).some((v) => !Number.isFinite(v))) };
      }
      return out;
    }, R), list = Object.values(r), ids = Object.keys(r);
    ok(list.length === 3 && list.every((q) => !q.bad && q.faces < 14000 && q.head > q.tall * 0.82 && q.head < q.tall * 0.95 && q.hand > q.tall * 0.4 && q.hand < q.tall * 0.72 && q.bob > 0.01 && q.bob < 0.12), `people: light bodies of the right height, the torch at the belt, a step with weight (${JSON.stringify(r)})`);
    ok(list.every((q) => q.bent < q.lean - 0.1) && new Set(ids.map((id) => r[id].elbow.toFixed(1) + r[id].lean.toFixed(2))).size === ids.length, 'people: everybody stands in their own way, and fear bends all of them');
  }
  { // fear comes with what has happened, slowly; somebody in a cassette is afraid from the start
    const r = await p.evaluate(() => { const G = window.__game, out = [G.scare]; G.setFlag('gates', true); G.tick(0.5); out.push(G.scare); G.tick(6); out.push(G.scare); return out; }), most = T.crew.fear.find(([f]) => f === 'gates')[1];
    ok(r[0] === 0 && r[1] > 0 && r[1] < most && Math.abs(r[2] - most) < 0.01, `people: fear grows with the night (${r.map((v) => v.toFixed(2))})`);
  }
  { // …and never throws their heads about while it grows, however long the night has lasted
    const r = await p.evaluate((R) => R.map((role) => { const { fig } = window.__game.crewFigure(role), b = fig.bones; let was = null, jumps = 0; for (let i = 0; i < 150; i++) { fig.pose({ t: 900 + i / 30, fear: i / 150 }); const now = [b.head.rotation.y, b.torso.rotation.x]; if (was && (Math.abs(now[0] - was[0]) > 0.25 || Math.abs(now[1] - was[1]) > 0.03)) jumps++; was = now; } return jumps; }), R);
    ok(r.every((n) => n < 8), `people: heads and chests move smoothly while fear grows (${r} jumps in 5 s)`);
  }
  { // the face: only when somebody speaks over the radio; moods; snow; the setting; clear of everything else on the screen, also on a small phone and at the monitor
    const r = await p.evaluate(async () => {
      const G = window.__game, out = {}, F = G.faces, line = (who, text) => ({ who, text });
      const see = (...a) => { F.update(0.05, ...a); return F.shown; };
      out.none = see(null, 0); out.calm = see(line('magda', 'Halo.'), 0); out.fear = see(line('magda', 'Halo.'), 0.5); out.shout = see(line('magda', 'Halo!'), 1); out.quiet = see(line('magda', 'Halo.'), 1); out.stranger = see(line('nowak', 'Halo.'), 0); out.end = see(null, 0);
      out.lost = see(null, 1, 1); for (let i = 0; i < 60; i++) see(null, 1, 1); out.after = F.shown; F.load(); out.loaded = see(null, 1, 2); out.dead = see(null, 1, 2, true); for (let i = 0; i < 4; i++) see(null, 1, 2); out.down = F.shown;
      F.off = true; out.off = see(line('magda', 'Halo.'), 0); F.off = false; F.load();
      const g = F.sheet.getContext('2d'), look = (id, m) => { const [x, y] = F.cells[id][m], d = g.getImageData(x, y, 72, 60).data; let s = 0, h = 0; for (let i = 0; i < d.length; i += 4) { s += d[i] + d[i + 1] + d[i + 2]; h = (h * 31 + d[i] * 7 + d[i + 1]) | 0; } return [s / (72 * 60 * 3), h]; };
      out.cells = Object.keys(F.cells).flatMap((id) => ['calm0', 'calm1', 'fear0', 'scream1'].map((m) => look(id, m)));
      return out;
    });
    ok(r.none === null && r.calm === 'magda calm' && r.fear === 'magda fear' && r.shout === 'magda scream' && r.quiet === 'magda fear' && r.stranger === null && r.end === null, `face: who speaks and how afraid they are (${JSON.stringify({ ...r, cells: 0 })})`);
    ok(r.lost === 'snow' && r.after === null && r.loaded === null && r.dead === 'snow' && r.down === null && r.off === null, 'face: snow when somebody vanishes and when nobody is left to answer; the setting turns it off');
    ok(r.cells.length === 16 && new Set(r.cells.map((c) => c[1])).size === 16 && r.cells.every(([l]) => l > 12 && l < 140), `face: sixteen different pictures, none black or burnt (${r.cells.map((c) => c[0].toFixed(0))})`);
    for (const [w, h, sitting, four] of [[844, 390, false], [844, 390, true], [844, 390, true, true], [667, 375, false], [667, 375, true], [667, 375, true, true], [1280, 720, false]]) {
      await p.setViewportSize({ width: w, height: h });
      const q = await p.evaluate(([sitting, four, line, option]) => {
        const G = window.__game, box = (el) => { const b = el.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; document.body.classList.toggle('sitting', sitting); document.body.classList.toggle('four', !!four); document.body.classList.add('held'); document.documentElement.style.setProperty('--subs', '27px');
        G.faces.update(0.3, { who: 'magda', text: 'Halo.' }, 0); G.showChoices([option, option, option]); G.showSubtitle('Zbyszek: ' + line, 60);
        const f = box(document.getElementById('face')), text = document.createRange(); text.selectNodeContents(document.getElementById('subs')); const others = { subs: box(text), ...Object.fromEntries([...document.querySelectorAll('#task, #choices button, body > button, #hud button, #radio')].filter((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').filter((e) => e.getBoundingClientRect().width && getComputedStyle(e).visibility !== 'hidden').map((e, i) => [(e.id || e.textContent.trim()).slice(0, 14) + i, box(e)])) };
        return { f, hit: Object.keys(others).filter((k) => { const b = others[k]; return f[0] < b[2] && b[0] < f[2] && f[1] < b[3] && b[1] < f[3]; }), middle: f[2] > innerWidth * 0.3 && f[3] > innerHeight * 0.3 && f[1] < innerHeight * 0.7, inside: f[0] >= 0 && f[1] >= 0 && f[3] <= innerHeight };
      }, [sitting, four, 'Zbyszek wymawia długie zdania, '.repeat(4).slice(0, LIMIT.say), 'Zbyszek wymawia długie zdania, i jeszcze'.slice(0, LIMIT.choice)]);
      await p.screenshot({ path: `screenshots/phone-people-face-${w}${sitting ? '-monitor' : ''}${four ? '-4' : ''}.png`, animations: 'disabled' });
      ok(q.inside && !q.hit.length && !q.middle, `face ${w}×${h}${sitting ? ' at the monitor' : ''}${four ? ', four pictures' : ''}: covers nothing (${JSON.stringify(q)})`);
    }
    await p.setViewportSize({ width: 844, height: 390 }); await p.evaluate(() => { document.body.classList.remove('sitting', 'four', 'held'); window.__game.showChoices([]); window.__game.showSubtitle('', 0); });
  }
  { // a real model: bones, clips, the torch in its hand; a missing or broken file leaves the figure from the code; a heavy one says so in the log
    const r = await p.evaluate(async () => {
      const G = window.__game, out = {}, id = (role) => G.crewFigure(role).fig.id, wear = async (f) => { await G.crewModel(id('piwnica'), f); return G.crewFigure('piwnica').model; };
      out.missing = await wear('people/missing.glb'); out.broken = await wear('people/broken.glb'); out.still = !!G.crewFigure('piwnica').fig.bones.torch;
      out.good = await wear('people/good.glb'); const { fig } = G.crewFigure('piwnica'), y = (v) => v.y - fig.mesh.getWorldPosition(v.clone()).y;
      fig.pose({}); fig.mesh.updateMatrixWorld(true); out.mouth = y(fig.mouthAt()) / fig.height; const a = fig.bones.head.quaternion.clone(); fig.pose({ yaw: 0.8 }); out.turned = a.angleTo(fig.bones.head.quaternion);
      const legs = [0, 0.3].map((walked) => { fig.pose({ walked, gait: 1 }); fig.mesh.updateMatrixWorld(true); return fig.bones.hand.quaternion.clone(); }); out.swing = legs[0].angleTo(legs[1]);
      const spin = [0, 0, 0, 0, 0].map(() => { fig.pose({ yaw: 0.3, t: 1 }); return a.angleTo(fig.bones.head.quaternion); }); out.spin = Math.max(...spin) - Math.min(...spin);
      const bodies = () => { let n = 0; fig.mesh.traverseVisible((o) => { if (o.isSkinnedMesh) n++; }); return n; }; fig.mesh.traverse((o) => { o.visible = true; }); fig.pose({}); out.bodies = bodies();
      const lit = () => { let k = null; fig.mesh.traverseVisible((o) => { if (o.isSkinnedMesh) k = o.material.emissive.r; }); return k; }; G.crewLit(0.5); out.lit = lit(); G.crewLit(0);
      out.parts = (await wear(['people/bare.glb', 'people/bare-walk.glb', 'people/bare-idle.glb']))?.clips.sort().join(); const at = (walked) => { fig.pose({ walked, gait: 1 }); fig.mesh.updateMatrixWorld(true); const v = fig.mouthAt(), w = fig.mesh.getWorldPosition(v.clone()); return Math.hypot(v.x - w.x, v.z - w.z); }; out.away = Math.max(at(0), at(0.4), at(0.8), at(1.2));
      const mem = []; for (let i = 0; i < 6; i++) { await wear('people/good.glb'); G.tick(0.2); await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))); mem.push(G.stats().geometries); }
      out.mem = mem; out.heavy = await wear('people/heavy.glb'); out.log = localStorage.getItem('noc-otwarcia.log') ; return out;
    });
    ok(r.missing === null && r.broken === null && r.still, 'model: a missing or broken file leaves the figure from the code');
    ok(r.good?.clips.sort().join() === 'stand,talk,walk' && r.mouth > 0.8 && r.mouth < 1 && r.turned > 0.5 && r.swing > 0.01, `model: a .glb walks, stands, talks, turns its head and holds the torch (${JSON.stringify({ ...r, log: 0 })})`);
    ok(r.spin < 0.001 && r.bodies === 1 && r.lit > 0.4, `model: the head does not spin, one body and not two, seen by the infrared cameras (${r.spin}, ${r.bodies}, ${r.lit})`);
    ok(r.parts === 'stand,walk' && r.away < 0.35, `model: movements from separate files, told apart by the names of the files; a walk that runs away is held in place (${r.parts}, ${r.away.toFixed(2)} m)`);
    ok(r.mem.at(-1) <= r.mem[1], `model: changing it leaves nothing behind (${r.mem})`);
    ok(r.heavy?.faces > T.model.triangles && r.log.includes('trójkątów'), 'model: one too heavy for a phone says so in the log');
  }
  ok(!readdirSync('public/assets', { recursive: true }).some((f) => f.endsWith('.glb')) || Object.values(PEOPLE).some((q) => q.model), 'model: no test file on the site');
  p.errors = p.errors.filter((e) => !/404/.test(e)); // the missing file above
  await noErrors(p);
});

// ---------- Phone, landscape ----------
suite('phone', async () => {
  const phone = await open('phone', 844, 390, true);
  await phone.evaluate(() => window.__game.debugPanel(false));
  ok(await phone.evaluate(() => window.__game.state === 'menu'), 'starts on the "Włóż kasetę" screen');
  { // …with sound still locked. Every evaluate() counts as a tap for the browser, so this page is only listened to
    const quiet = await (await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })).newPage(), heard = [];
    quiet.on('console', (m) => m.text().startsWith('AC ') && heard.push(m.text().slice(3)));
    await quiet.addInitScript(() => { const AC = window.AudioContext; window.AudioContext = class extends AC { constructor(...a) { super(...a); setInterval(() => console.log('AC ' + this.state), 100); } }; });
    await quiet.goto(url); for (let i = 0; i < 600 && heard.length < 8; i++) await new Promise((r) => setTimeout(r, 100));
    const before = heard.at(-1); await quiet.tap('#menu button'); for (let i = 0; i < 50 && heard.at(-1) !== 'running'; i++) await new Promise((r) => setTimeout(r, 100));
    ok(before === 'suspended' && heard.at(-1) === 'running', `the sound waits for the first tap (${before} → ${heard.at(-1)})`); await quiet.context().close();
  }
  await startGame(phone, true, true);
  const unlocked = await phone.waitForFunction(() => window.__game.audioState === 'running', null, { timeout: 5000 }).then(() => true, () => false); // resume() is async
  ok(unlocked, 'tapping the start screen unlocks the AudioContext');
  await phone.evaluate(() => { window.__game.pause(true); window.__night = window.__game.snapshot(); window.__game.toHall('cameras'); window.__game.tick(1); }); // tests step the game themselves (tick)

  {
    const s = await phone.evaluate(() => window.__game.stats());
    ok(s.height === T.renderHeight && Math.abs(s.width - Math.round((T.renderHeight * 844) / 390)) <= 1, `render resolution ${s.width}x${s.height} (${T.renderHeight} px tall, screen aspect)`);
  }

  // Sliding: pushing diagonally into a wall still moves you along it
  {
    const p = await phone.evaluate(() => {
      window.__game.teleport(28.5, 36.5, 0); // hall, its south wall right behind
      return window.__game.simulate({ moveX: -0.7, moveY: -0.7 }, 1); // back-left: into the wall + sideways
    });
    ok(p.x < 28.5 - 0.3 && p.z > 37 - T.playerRadius - 0.01, `slides along a wall when pushing diagonally into it (x ${p.x.toFixed(2)}, z ${p.z.toFixed(2)})`);
  }

  // Touch controls: left thumb = move, right thumb = look, both at once
  {
    await phone.evaluate(() => window.__game.pause(false));
    const res = await phone.evaluate(async () => {
      const G = window.__game, c = document.querySelector('canvas');
      G.teleport(31.5, 30.5, 0); // the hall, away from the entrance scene trigger
      const before = G.pos();
      const ev = (type, id, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, isPrimary: id === 1 }));
      ev('pointerdown', 1, 150, 300);
      ev('pointerdown', 2, 650, 200);
      ev('pointermove', 1, 150, 245);
      ev('pointermove', 2, 690, 200);
      await new Promise((r) => setTimeout(r, 1200));
      const joyShown = getComputedStyle(document.getElementById('joy')).display === 'block';
      ev('pointerup', 1, 150, 245);
      ev('pointerup', 2, 690, 200);
      const after = G.pos();
      return { moved: Math.hypot(after.x - before.x, after.z - before.z), turned: before.yaw - after.yaw, joyShown, joyHidden: getComputedStyle(document.getElementById('joy')).display === 'none' };
    });
    ok(res.moved > 0.05, `left thumb moves the player (${res.moved.toFixed(2)} m)`);
    ok(Math.abs(res.turned - 40 * T.touchLook) < 0.01, `right thumb turns the camera at the same time (${res.turned.toFixed(3)} rad)`);
    ok(res.joyShown && res.joyHidden, 'joystick appears under the thumb and hides on release');
    await phone.evaluate(() => window.__game.pause(true));
  }

  // Run on the joystick: far out to start, well inside to stop (a thumb on the edge does not flicker)
  {
    const r = await phone.evaluate(() => {
      const c = document.querySelector('canvas'), base = document.getElementById('joy');
      const ev = (type, x) => c.dispatchEvent(new PointerEvent(type, { pointerId: 5, pointerType: 'touch', clientX: x, clientY: 250, bubbles: true }));
      const runAt = (x) => { ev('pointermove', x); return base.className === 'run'; };
      ev('pointerdown', 150);
      const out = { push: runAt(150 + 55), far: runAt(150 + 95), edge: runAt(150 + 75), back: runAt(150 + 50) };
      // a thumb that drifted far out drags the ring along: a short move back (50 px) is walking again
      out.drift = runAt(450); out.shortBack = runAt(400);
      ev('pointerup', 150);
      return out;
    });
    ok(!r.push && r.far && r.edge && !r.back && r.drift && !r.shortBack, `run starts only far out (${T.joyRunAt} × joystick) and stops only well inside (${T.joyWalkAt} ×), the ring follows a far thumb: ${JSON.stringify(r)}`);
  }

  {
    const p = await phone.evaluate(() => window.__game.simulate({ lookY: -10 }, 1 / 60));
    ok(p.pitch <= T.pitchLimit + 1e-6, `looking up is limited (pitch ${p.pitch.toFixed(2)})`);
  }

  // Screenshots around the hotel: [file, x, z, look-at x, look-at z, pitch, floor]
  const VIEWS = [
    ['01-start', 31.5, 39.5, 31.5, 20],
    ['02-hall-gates', 31.5, 32.5, 31.5, 20, 0.08],
    ['03-hall-reception', 30.5, 30.5, 38.5, 35.5],
    ['04-main-stairs', 27.5, 32.5, 26, 22, 0.15],
    ['05-dining', 43.5, 31, 53, 25],
    ['06-kitchen', 51.5, 33.5, 56, 39],
    ['07-base', 43.5, 36, 45.5, 40],
    ['08-service-stairs', 19.5, 34.5, 18, 24, 0.1],
    ['09-gallery-1', 24.2, 34.5, 32, 27, -0.25, 2],
    ['10-corridor-1', 13.5, 33, 1.5, 32.6, 0, 2],
    ['11-gallery-2', 38.7, 35.5, 31, 25, -0.35, 3],
    ['12-apartment', 43.5, 34, 48, 39, 0, 3],
    ['12b-attic', 12.5, 34, 3, 28, 0, 4],
    ['12c-storage', 7.5, 34.5, 7.5, 24, 0, 0],
  ];
  for (const [file, x, z, tx, tz, pitch, f] of VIEWS) await shot(phone, 'phone-' + file, x, z, tx, tz, pitch, f);

  // ---------- v0.9: nothing in the player's hand: no camera buttons, viewfinder, REC or night vision ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game, el = (s) => document.querySelectorAll(s).length;
      G.teleport(31.5, 30.5, 0);
      for (const code of ['KeyC', 'KeyN']) dispatchEvent(new KeyboardEvent('keydown', { code }));
      if (G.tester.page === 'note') G.tester.close(); // N is the note of the tester now (?debug is on here); a player has no such key: suite "notes"
      G.tick(1);
      return { ui: el('[id^="cam"], [id^="btn-cam"], #btn-rec, #btn-nv, #buttons'), api: 'camcorder' in G, state: G.state, text: /\bREC\b|🎥/.test(document.body.innerText) };
    });
    ok(!r.ui && !r.api && !r.text && r.state === 'play', `no camera in the hand: no buttons, viewfinder or keys (${JSON.stringify(r)})`);
    ok(!readFileSync('src/levels/ground.txt', 'utf8').split(/\r?\n\r?\n/)[0].includes('+'), 'no battery (+) on the map');
    const top = await phone.evaluate(() => {
      document.getElementById('btn-hint').hidden = false; // shows up after 2 min without progress; measured here
      const out = ['btn-radio', 'btn-hint', 'btn-pause'].filter((id) => { const b = document.getElementById(id).getBoundingClientRect(); return b.width < 48 || b.height < 48; });
      document.getElementById('btn-hint').hidden = true;
      return out;
    });
    ok(!top.length, `top buttons are at least 48 px${top.map((id) => ' ' + id)}`);
  }

  // ---------- v0.13: a few steps in, the front door slams behind you, for the rest of the game ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game;
      G.restoreSnapshot(window.__night); // nothing has happened yet
      G.tick(3); // standing still at the start: nothing happens, the crew walks in
      const idle = { open: G.doors.front.open, task: G.task?.id, scene: G.scene, light: G.hall.light > 0 };
      G.tick(3.2, { moveY: 1 });
      const inside = { zone: G.zone(), scene: G.scene };
      G.tick(2); const slam = { open: G.doors.front.open, angle: G.doors.front.angle, light: G.hall.light };
      for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25);
      G.choose(1); G.tick(1);
      G.teleport(31.5, 39.5, Math.PI);
      const p = G.tick(3, { moveY: 1, run: true });
      return { idle, inside, slam, z: p.z };
    });
    ok(r.idle.open && r.idle.task === 'enter' && !r.idle.scene && r.idle.light, `standing still at the start: the door is open, the night comes in, the task says to go in (${JSON.stringify(r.idle)})`);
    ok(r.inside.zone === 'Hol' && r.inside.scene === 'enter_hall' && !r.slam.open && Math.abs(r.slam.angle) < 0.05 && r.slam.light === 0, `a few steps into the hall and it slams; the light of the night is gone (${JSON.stringify([r.inside, r.slam])})`);
    ok(Math.abs(r.z - (41 - T.playerRadius)) < 0.02, `…and it holds (z ${r.z.toFixed(2)})`);
  }
  await shot(phone, 'phone-16-front-door', 31.5, 36.5, 31.5, 42);
  // ---------- A2: scene engine ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game;
      G.restoreSnapshot(window.__night); G.tick(2); // in the vestibule
      const outside = G.scene;
      G.teleport(31.5, 35.5, 0); // into the hall
      for (let i = 0; i < 10 && !G.scene; i++) G.tick(0.1);
      return { outside, started: G.scene, saved: JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).data.scenes.current };
    });
    ok(r.outside === null && r.started === 'enter_hall', `a scene starts when you walk into its zone (${r.outside} → ${r.started})`);
    ok(r.saved === 'enter_hall', 'autosave at the start of the scene');
    // the pause stops the scene: real time passes, the scene does not move on
    await phone.evaluate(() => window.__game.action('pause'));
    await phone.waitForTimeout(3000);
    const paused = await phone.evaluate(() => ({ choice: window.__game.choice, scene: window.__game.scene }));
    await phone.tap('#pause [data-go="resume"]');
    ok(paused.scene === 'enter_hall' && !paused.choice, 'the pause stops the scene');
    const c = await phone.evaluate(() => {
      const G = window.__game;
      for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25);
      const choice = G.choice, before = G.snapshot();
      G.choose(0);
      const yes = { tried: G.sceneFlags.door_try };
      G.tick(4); yes.scene = G.scene; // Nowak says it first
      const yesTask = (G.tick(0.2), G.task?.id);
      // load the cassette from before the choice: same flags, the scene starts again from its beginning
      window.__oldJob = false;
      G.later(1, () => { window.__oldJob = true; });
      G.restoreSnapshot(before);
      G.tick(0.1);
      const back = { scene: G.scene, choice: G.choice, flags: JSON.stringify(G.sceneFlags) === JSON.stringify(before.scenes.flags) };
      G.tick(2);
      const oldJob = window.__oldJob;
      for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25);
      G.choose(1);
      const no = { scene: G.scene, tried: G.sceneFlags.door_try };
      G.tick(8);
      return { choice, yes, yesTask, back, oldJob, no, noDone: G.scenesDone.includes('door_leave') };
    });
    ok(c.choice?.length === 2, `the scene stops at a choice (${c.choice})`);
    ok(c.yes.scene === 'door_try' && c.yes.tried === true && c.yesTask === 'door', 'choosing "check it" from code sets the flag and starts door_try');
    ok(c.no.tried === false && c.noDone, 'after loading, choosing "leave it" sets the flag and goes on');
    ok(c.back.scene === 'enter_hall' && !c.back.choice && c.back.flags, 'after loading: same flags, the scene starts again from its beginning');
    ok(!c.oldJob, 'after loading no old game-clock job runs');
  }

  // ---------- A2: choices on screen, ✋, look at (real taps at 844×390) ----------
  {
    await phone.evaluate(() => {
      const G = window.__game;
      window.__ask = () => { G.restoreSnapshot(window.__night); G.tick(1); G.teleport(31.5, 35, 0); for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25); G.teleport(31.5, 35, 0); }; // until the first choice
      window.__ask();
      for (let i = 0; i < 100 && !G.choice; i++) G.tick(0.25);
      G.tick(0.1, { moveY: -1 }); // walking while the choice is on
    });
    await frames(phone);
    await phone.screenshot({ path: 'screenshots/phone-30-choice.png', animations: 'disabled' });
    const lay = await phone.evaluate(() => {
      const r = (el) => el.getBoundingClientRect();
      const btns = [...document.querySelectorAll('#choices button')].map(r), tops = [...document.querySelectorAll('#top button')].filter((b) => !b.hidden).map(r), subs = r(document.getElementById('subs'));
      const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return {
        n: btns.length,
        inside: btns.every((b) => b.left >= innerWidth / 2 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && b.height >= 48),
        free: btns.every((b) => !tops.some((c) => hit(b, c)) && !(subs.height && hit(b, subs))),
        sub: document.getElementById('subs').textContent,
      };
    });
    ok(lay.n === 2 && lay.inside, 'choice buttons: 2, at least 48 px, on the right half, inside the screen at 844×390');
    ok(lay.free, 'choice buttons do not cover the top buttons or the subtitles');
    ok(/^(Ewa|Magda|Tomek): /.test(lay.sub), `subtitle starts with the speaker's name (${lay.sub.slice(0, 30)}…)`);
    // left thumb holds the joystick, right thumb taps the choice: the view does not turn, the walk goes on
    const t = await phone.evaluate(() => {
      const G = window.__game, c = document.querySelector('canvas');
      window.__ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: 11, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
      __ev('pointerdown', 150, 300); __ev('pointermove', 150, 250);
      G.pause(false);
      const p = G.pos();
      return { yaw: p.yaw, pitch: p.pitch, x: p.x, z: p.z };
    });
    await phone.tap('#choices button[data-i="0"]');
    await phone.waitForTimeout(300);
    const a = await phone.evaluate(() => { const G = window.__game, p = G.pos(), tried = G.sceneFlags.door_try, hidden = document.getElementById('choices').hidden; G.pause(true); __ev('pointerup', 150, 250); G.tick(4); return { yaw: p.yaw, pitch: p.pitch, x: p.x, z: p.z, scene: G.scene, tried, hidden }; });
    await frames(phone);
    await phone.screenshot({ path: 'screenshots/phone-33-choice-yes.png', animations: 'disabled' });
    ok(a.yaw === t.yaw && a.pitch === t.pitch, `tapping a choice while holding the joystick does not turn the view (yaw ${t.yaw.toFixed(3)} → ${a.yaw.toFixed(3)})`);
    ok(Math.hypot(a.x - t.x, a.z - t.z) > 0.05, 'the joystick keeps walking during the tap');
    ok(a.scene === 'door_try' && a.tried === true && a.hidden, 'the tapped choice sets the flag, starts door_try and the buttons go away');
    // real two-finger touch (CDP): left thumb holds the joystick, right thumb taps "no" on a fresh choice
    {
      await phone.evaluate(() => { const G = window.__game; window.__ask(); });
      await frames(phone);
      const b = await phone.evaluate(() => { const r = document.querySelector('#choices button[data-i="1"]').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const cdp = await phone.context().newCDPSession(phone);
      const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
      const joy = { x: 150, y: 300, id: 1 }, tap = { x: b.x, y: b.y, id: 2 };
      await touch('touchStart', [joy]);
      await touch('touchMove', [{ ...joy, y: 250 }]);
      await touch('touchStart', [{ ...joy, y: 250 }, tap]);
      await touch('touchEnd', [tap]); // the tap is lifted, the joystick stays held
      const two = await phone.evaluate(() => { const G = window.__game, tried = G.sceneFlags.door_try, yaw = G.pos().yaw; G.tick(4); return { tried, done: G.scenesDone.includes('door_leave'), yaw }; });
      await touch('touchEnd', [{ ...joy, y: 250 }]);
      await phone.evaluate(() => window.__game.tick(1));
      await frames(phone);
      await phone.screenshot({ path: 'screenshots/phone-34-choice-no.png', animations: 'disabled' });
      ok(two.done && two.tried === false && two.yaw === 0, `a choice works with a real tap while the other thumb holds the joystick (${two.done})`);
      // looking around in the right half works while the buttons are up
      await phone.evaluate(() => { const G = window.__game; window.__ask(); });
      await phone.evaluate(() => window.__game.pause(false));
      await touch('touchStart', [{ x: 520, y: 90, id: 3 }]);
      for (const x of [540, 560, 580, 600]) { await touch('touchMove', [{ x, y: 90, id: 3 }]); await frames(phone, 2); }
      await touch('touchEnd', [{ x: 600, y: 90, id: 3 }]);
      const look = await phone.evaluate(() => { const G = window.__game; G.pause(true); const y = G.pos().yaw; G.choose(0); G.tick(10); return y; });
      ok(look !== two.yaw, `the right thumb still looks around over the choice area (yaw ${two.yaw.toFixed(3)} → ${look.toFixed(3)})`);
    }
    // ✋ only close to its spot and when facing it
    const h = await phone.evaluate(() => {
      const G = window.__game, shown = () => !document.getElementById('choices').hidden && !!document.querySelector('#choices [data-hand]');
      G.toHall('cameras'); G.tick(1); G.drain(); // everybody is at work
      G.teleport(31.5, 30.5, 0); G.tick(0.1); const far = shown();
      G.teleport(36.8, 35.5, Math.PI / 2); G.tick(0.1); const away = shown();
      G.teleport(36.8, 35.5, -Math.PI / 2); G.tick(0.1); const near = shown();
      return { far, away, near, label: document.getElementById('choices').textContent };
    });
    await frames(phone);
    await phone.screenshot({ path: 'screenshots/phone-31-hand.png', animations: 'disabled' });
    ok(!h.far && !h.away && h.near && h.label.includes(S.guestbook.hand), `✋ shows only close to the reception desk and facing it (far ${h.far}, back turned ${h.away}, near ${h.near})`);
    await phone.tap('#choices [data-hand]');
    const lk = await phone.evaluate(() => {
      const G = window.__game, b = { x: 38.5, z: 35.5 }, scene = G.scene;
      G.tick(0.6);
      const p = G.pos(), want = Math.atan2(-(b.x - p.x), -(b.z - p.z));
      return { scene, off: Math.abs(Math.atan2(Math.sin(p.yaw - want), Math.cos(p.yaw - want))), pitch: p.pitch };
    });
    await frames(phone);
    await phone.screenshot({ path: 'screenshots/phone-32-look.png', animations: 'disabled' });
    const back = await phone.evaluate(() => {
      const G = window.__game;
      G.tick(1.0); // look is over after at most 1.5 s
      const y0 = G.pos().yaw, y1 = G.tick(0.2, { lookX: 0.01 }).yaw;
      G.tick(15);
      return { turned: y0 - y1, done: G.scenesDone.includes('guestbook'), read: G.sceneFlags.read_book };
    });
    ok(lk.scene === 'guestbook' && lk.off < 0.1 && lk.pitch < 0, `tapping ✋ starts the guestbook scene and the view turns to the book (off by ${lk.off.toFixed(3)} rad)`);
    // pause in the middle of a scene
    await phone.evaluate(() => { const G = window.__game; G.startScene('guestbook'); G.action('pause'); });
    await frames(phone);
    await phone.screenshot({ path: 'screenshots/phone-35-scene-pause.png', animations: 'disabled' });
    await phone.tap('#pause [data-go="resume"]');
    await phone.evaluate(() => { const G = window.__game; G.pause(true); G.tick(10); });
    ok(back.turned > 0.05, 'after "look at" (≤ 1.5 s) looking around works again');
    ok(back.done && back.read === true, 'the guestbook scene ends and sets read_book');
  }

  // ---------- v0.3: ballroom and dolls (A1: stand-ins that never move); v0.8: behind the gates ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game;
      G.drain();
      G.teleport(31.5, 23, 0);
      const shut = G.tick(4, { moveY: 1 }); // straight at the closed gates
      const before = G.doors.gates;
      G.to('Baza', 0); G.setFlag('gates', true); G.tick(4);
      const opened = G.doors.gates;
      G.teleport(31.5, 23, 0);
      G.tick(4, { moveY: 1, run: true });
      return { shut: shut.z, before, opened, zone: G.zone(), z: G.pos().z, dolls: G.dolls.length, seated: G.dolls.filter((d) => d.seated).length };
    });
    ok(!r.before.open && !r.before.passable && Math.abs(r.shut - (20 + T.playerRadius)) < 0.02, `the ballroom gates are shut and hold (z ${r.shut.toFixed(2)})`);
    ok(r.opened.open && r.opened.passable, 'the flag "gates" opens them');
    ok(r.zone === 'Sala balowa', `…and you can walk into the ballroom (${r.zone}, z ${r.z.toFixed(1)})`);
    ok(r.dolls === 20 && r.seated === 9, `20 dolls in the ballroom, 9 of them seated at the long table, one chair empty (${r.dolls}, ${r.seated})`);
  }
  // A doll from the front: [file, which one, distance, how far down to look]
  const dollShot = async (file, pick, dist, pitch) => {
    const [x, z, tx, tz] = await phone.evaluate(([pick, dist]) => { const d = window.__game.dolls.filter((d) => d.seated === (pick === 'seated'))[1]; return [d.x - Math.sin(d.yaw) * dist, d.z - Math.cos(d.yaw) * dist, d.x, d.z]; }, [pick, dist]);
    await shot(phone, file, x, z, tx, tz, pitch);
  };
  await shot(phone, 'phone-18-ballroom', 31.5, 18, 31.5, 4, 0.05);
  await shot(phone, 'phone-19-stage', 35, 9, 31, 4, 0.05);
  await shot(phone, 'phone-19b-long-table', 29.5, 17, 25, 10, -0.1);
  await dollShot('phone-20-doll-seat', 'seated', 1.6, -0.3);
  await dollShot('phone-21-doll-standing', 'standing', 1.5, -0.2);
  {
    const r = await phone.evaluate(() => {
      const G = window.__game, D = G.dolls.find((d) => !d.seated && [1, 2].every((k) => G.level.heightAt(d.f, Math.floor(d.x), Math.floor(d.z) + k) === 0)); // a standing doll with room on its south side
      const before = JSON.stringify(G.dolls);
      G.teleport(D.x, D.z + 2, Math.PI); G.tick(30); // looking away from it (it is behind you)
      G.teleport(D.x, D.z + 2, 0); G.tick(30); // looking at it
      const were = JSON.parse(before), still = G.dolls.every((d, i) => d.x === were[i].x && d.z === were[i].z && d.yaw === were[i].yaw);
      G.teleport(D.x, D.z + 1.2, Math.PI); G.tick(20); // right next to it, back turned
      const alive = G.state === 'play';
      G.teleport(D.x, D.z + 1.5, 0); G.tick(2, { moveY: 1 }); // walk into it
      return { still, alive, blocked: G.pos().z > D.z + 0.5 };
    });
    ok(r.still, 'a doll never walks or turns round by itself: the same place after 60 s of play');
    ok(r.alive, 'standing next to a doll with your back to it does not end the game');
    ok(r.blocked, 'a standing doll blocks the way');
  }
  // ---------- v0.9: "go up to it and look": close, in the middle of the view, for about a second; only the current task ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game, T = G.sightTargets(), t = T.base, out = {}, night = G.snapshot();
      const only = (...left) => G.restoreSnapshot({ ...night, scenes: { flags: { entrance: true }, done: night.scenes.done, current: null }, tasks: { task: null }, sights: Object.fromEntries(Object.keys(T).filter((k) => !left.includes(k)).map((k) => [k, 80000])) });
      const at = (x, z, turn = 0) => G.teleport(x, z, Math.atan2(-(t.x - x), -(t.z - z)) + turn, Math.atan2(t.y - 1.6, Math.hypot(t.x - x, t.z - z)));
      const seen = () => 'base' in G.sights;
      only('base');
      at(t.x, t.z - 2, 0.6); G.tick(3); out.aside = seen();
      at(t.x, t.z - t.near - 1); G.tick(3); out.far = seen();
      at(t.x, t.z - 2); G.tick(0.7); out.glance = seen();
      at(t.x, t.z - 2, Math.PI); G.tick(0.2); at(t.x, t.z - 2); G.tick(0.7); out.twice = seen(); // two glances are not one look
      G.tick(0.5); out.look = seen(); out.msg = document.getElementById('msg').textContent;
      only('base', 'ballroom'); at(t.x, t.z - 2); G.tick(3); out.current = seen(); // the base comes before the ballroom
      only('base'); G.setFlag('entrance', undefined); at(t.x, t.z - 2); G.tick(3); out.notYet = seen(); G.setFlag('entrance', true); // before the work has been divided
      out.wall = 'no such place';
      for (const [id, b] of Object.entries(T)) { // near enough and aimed at, but behind a wall
        for (let dx = -b.near; dx <= b.near && out.wall === 'no such place'; dx += 0.5) for (let dz = -b.near; dz <= b.near; dz += 0.5) {
          const x = b.x + dx, z = b.z + dz;
          if (Math.hypot(dx, dz) > b.near - 0.5 || G.level.heightAt(1, Math.floor(x), Math.floor(z)) !== 0 || G.level.lineOfSight({ x, y: 1.6, z }, b)) continue;
          only(id); G.teleport(x, z, Math.atan2(dx, dz), Math.atan2(b.y - 1.6, Math.hypot(dx, dz))); G.tick(2);
          out.wall = id in G.sights; out.wallOf = id; break;
        }
      }
      return out;
    });
    ok(!r.aside && !r.far && !r.glance && !r.twice, `a sight does not count from the side, from afar or after a glance (${JSON.stringify(r)})`);
    ok(r.look && r.msg === '✓ ' + PL.sights.base.title, `looking at the desk in the base from up close for a second counts (${r.msg})`);
    ok(r.current && !r.notYet && r.wall !== true, `only the current task counts, never through a wall (${r.wallOf ?? 'today no place behind a wall is close enough'})`);
  }
  {
    // every sight can actually be seen: stand near it with a free view and look
    const r = await phone.evaluate(() => {
      const G = window.__game, L = G.level, T = G.sightTargets(), out = {}, s = G.snapshot();
      G.restoreSnapshot({ ...s, sights: {} });
      G.setFlag('gates', true); G.tick(6);
      for (const [id, t] of Object.entries(T)) {
        let spot = null;
        for (const d of [2.2, 1.6, 2.8, 3.8, 5]) for (let k = 0; k < 16 && !spot && d < t.near; k++) {
          const a = (k / 16) * Math.PI * 2, x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
          if ([[0, 0], [0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]].every(([ox, oz]) => L.heightAt(1, Math.floor(x + ox), Math.floor(z + oz)) === 0) && L.lineOfSight({ x, y: 1.6, z }, t)) spot = { x, z, d };
        }
        if (!spot) { out[id] = 'no spot'; continue; }
        G.teleport(spot.x, spot.z, Math.atan2(-(t.x - spot.x), -(t.z - spot.z)), Math.atan2(t.y - 1.6, spot.d));
        G.tick(1.3);
        out[id] = id in G.sights;
      }
      return out;
    });
    const missing = Object.entries(r).filter(([, v]) => v !== true).map(([k, v]) => k + (v === false ? '' : ': ' + v));
    ok(Object.keys(r).length === 1 && !missing.length, `the sight of Act I can be looked at${missing.length ? ' — failed: ' + missing : ''}`);
  }
  await noErrors(phone);
});
suite('radio, tasks, crew', async () => {
  const phone = await open('phone-radio', 844, 390, true);
  await startGame(phone, true);
  await nightUnderWay(phone);
  // ---------- v0.7: walkie-talkie 2.0 ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game, sub = () => document.getElementById('subs').textContent, btn = document.getElementById('btn-radio');
      G.pause(true); // the test steps the game itself
      const quiet = G.drain();
      // a message: signal + blinking, no subtitle until the player reaches
      G.say('bell', true); G.tick(0.2);
      const sig = { state: G.radio.state, call: btn.classList.contains('call'), sub: sub(), n: G.radio.signals };
      G.tick(20); // nobody picks up: it waits and signals again
      const waited = { state: G.radio.state, more: G.radio.signals - sig.n, sub: sub(), queue: G.radio.queue };
      return { quiet, sig, waited };
    });
    ok(r.quiet && r.sig.state === 'signal' && r.sig.call && !r.sig.sub.includes('Magda') && r.sig.n >= 1, `radio: a message gives a signal and a blinking 📻, no subtitle before reaching (${JSON.stringify(r.sig)})`);
    ok(r.waited.state === 'signal' && r.waited.more >= 3 && !r.waited.sub.includes('Magda') && r.waited.queue.includes('bell_bell'), `radio: an unanswered message waits and the signal repeats (${r.waited.more} more in 20 s)`);
    // the pause stops the radio
    await phone.evaluate(() => window.__game.action('pause'));
    const ps = await phone.evaluate(() => { const G = window.__game, n = G.radio.signals; G.tick(15); return { n, after: G.radio.signals, state: G.state }; });
    await phone.tap('#pause [data-go="resume"]');
    ok(ps.state === 'paused' && ps.after === ps.n, `radio: the pause stops it (signals ${ps.n} → ${ps.after})`);
    // save and load during the signal: the message is still waiting
    const sl = await phone.evaluate(() => { const G = window.__game; G.pause(true); G.save(3); G.drain(); G.load(3); G.tick(0.2); return { state: G.radio.state, queue: G.radio.queue }; });
    ok(sl.state === 'signal' && sl.queue.includes('bell_bell'), `radio: save and load during the signal keep the message (${JSON.stringify(sl)})`);
    // reach: the radio in hand, "Posłuchaj" + "Odpowiedz" as choice buttons; listen → subtitle with the name
    const h = await phone.evaluate(() => {
      const G = window.__game, labels = () => [...document.querySelectorAll('#choices button')].map((b) => b.textContent);
      G.reach(); G.tick(0.1);
      const up = { held: G.radio.held, drawn: !document.getElementById('walkie').hidden, labels: labels() };
      G.action('choose0'); G.tick(0.2);
      const sub = document.getElementById('subs').textContent;
      for (let i = 0; i < 40 && G.radio.talking; i++) G.tick(0.25);
      const after = labels();
      G.action('choose1'); G.tick(0.1); // Odpowiedz
      const answers = labels();
      G.action('choose0'); G.tick(0.5); const mine = G.radio.current?.id, flag = G.sceneFlags.bell_lie; // "To ja."
      for (let i = 0; i < 80 && G.radio.current?.id !== 'bell_calm'; i++) G.tick(0.1);
      return { up, sub, after, answers, flag, mine, reply: G.radio.current?.id };
    });
    await phone.screenshot({ path: 'screenshots/phone-31-radio-in-hand.png', animations: 'disabled' });
    ok(r && h.up.held && h.up.drawn && h.up.labels.length === 2 && /Posłuchaj/.test(h.up.labels[0]) && /Odpowiedz/.test(h.up.labels[1]), `radio: reaching shows it in hand with "Posłuchaj" / "Odpowiedz" (${h.up.labels.join(' | ')})`);
    ok(/^📻 Magda: /.test(h.sub), `radio: "Posłuchaj" plays the message with the speaker's name (${h.sub.slice(0, 24)}…)`);
    ok(h.after.length === 2 && h.answers.length === 2 && h.answers.every((t) => t.startsWith('📻')) && h.flag === true && h.mine === 'bell_me' && h.reply === 'bell_calm', `radio: "Odpowiedz" → an answer sets the flag and the other side answers (${h.answers.join(' | ')} → bell_lie ${h.flag})`);
    // an important message speaks by itself
    const im = await phone.evaluate(() => { const G = window.__game; G.drain(); G.beat('wrapUp', [['baza', 'd']], true); G.say('wrapUp', true); G.tick(0.2); const o = { held: G.radio.held, talking: G.radio.current?.id, sub: document.getElementById('subs').textContent }; G.drain(); return o; });
    ok(im.held && im.talking === 'wrapUp_l0' && /^📻 Ewa: /.test(im.sub), `radio: an important message speaks by itself (${im.sub.slice(0, 20)}…)`);
    // one voice at a time: a scene and radio messages together for 2 minutes of play
    const one = await phone.evaluate(() => {
      const G = window.__game;
      G.drain();
      G.scenes.find((s) => s.id === 'guestbook').steps = [{ say: 'pietro', line: 'last', radio: true }, { wait: 1 }, { say: 'ty', line: 'below' }, { say: 'baza', line: 'last', radio: true }];
      G.startScene('guestbook');
      G.beat('footsteps', [['pietro', 'a']]); G.say('footsteps', true); G.say('idle1', true); G.say('bell', true);
      let both = 0, sceneLines = 0, radioLines = 0, subs = new Set();
      for (let i = 0; i < 1200; i++) { // 120 s in steps of 0.1 s
        if (G.choice && i % 20 === 0) G.choose(1);
        if (G.radio.state === 'signal' && i % 30 === 0) G.pickUp();
        if (G.radio.ask === 'after' && i % 30 === 0) G.reach(); // no answer this time: back on the belt
        G.tick(0.1);
        const c = G.radio.current;
        if (c && G.scene && !c.scene) both++; // a radio message while a scene talks
        if (c) { if (c.scene) sceneLines++; else radioLines++; subs.add(c.id); }
      }
      G.drain();
      return { both, sceneLines, radioLines, n: subs.size };
    });
    ok(one.both === 0 && one.sceneLines > 0 && one.radioLines > 0, `radio: a scene line and a radio message never play at once (${one.n} lines in 2 min, overlaps ${one.both})`);
    await phone.evaluate(() => window.__game.pause(false));
  }
  {
    // two thumbs: the left holds the joystick, the right taps 📻 (real touch through CDP)
    const cdp = await phone.context().newCDPSession(phone);
    const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p) => ({ x: p.x, y: p.y, id: p.id, radiusX: 5, radiusY: 5, force: 1 })) });
    const b = await phone.evaluate(() => { const G = window.__game; G.say('idle2', true); const r = document.getElementById('btn-radio').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, right: r.right, top: r.top, half: r.left > innerWidth / 2 }; });
    const joy = { x: 150, y: 300, id: 1 }, tap = { x: b.x, y: b.y, id: 2 };
    await touch('touchStart', [joy]);
    await touch('touchMove', [{ ...joy, y: 250 }]);
    await touch('touchStart', [{ ...joy, y: 250 }, tap]);
    await touch('touchEnd', [tap]); // the tap is lifted, the joystick stays held (as in the A2 choice test)
    const held = await phone.evaluate(() => window.__game.radio.held);
    await touch('touchEnd', [{ ...joy, y: 250 }]);
    await phone.evaluate(() => { const G = window.__game; G.pause(true); G.drain(); G.pause(false); });
    ok(held && b.w >= 48 && b.half && b.right <= 844 && b.top >= 0, `radio: the 📻 button (${Math.round(b.w)} px, right half) works while the other thumb holds the joystick`);
  }
  // ---------- v0.7: tasks and guidance ----------
  {
    // the arrow points at the target from several places on the ground floor (±15°), on the side it is on
    const r = await phone.evaluate(() => {
      const G = window.__game;
      G.pause(true); G.drain(); G.tick(11); // no scare a moment ago
      G.setTask('test_reception', 'bell'); G.tick(0.1);
      const t = G.task.at, out = [];
      // [x, z, turn]: turn = where the target is relative to the view (deg; 0 = ahead)
      for (const [x, z, turn] of [[31.5, 30.5, 90], [23.5, 21.5, -100], [47.5, 30.5, 150], [54.5, 35.5, -170], [18.5, 33.5, 120], [45.5, 36.5, -70]]) {
        const toT = Math.atan2(-(t.x - x), -(t.z - z)); // yaw that looks straight at the target
        G.teleport(x, z, toT - (turn * Math.PI) / 180); G.tick(0.05);
        const p = G.pos(), f = { x: -Math.sin(p.yaw), z: -Math.cos(p.yaw) }, rt = { x: Math.cos(p.yaw), z: -Math.sin(p.yaw) };
        const angle = (q) => { const dx = q.x - p.x, dz = q.z - p.z; return (Math.atan2(dx * rt.x + dz * rt.z, dx * f.x + dz * f.z) * 180) / Math.PI; };
        const a = G.task.arrow, el = document.getElementById('guide').getBoundingClientRect();
        const way = [t, ...G.level.route(p, t).slice(1)], off = (q) => (a ? Math.abs((((a.angle - angle(q)) % 360) + 540) % 360 - 180) : 999), best = way.reduce((m, q) => (off(q) < off(m) ? q : m)); // the place on the way it points at
        out.push({ at: `${x},${z}`, want: Math.round(angle(best)), got: a?.angle, ok: !!a && off(best) <= 5 && G.level.lineOfSight({ ...p, y: p.y + 1.6 }, { ...best, y: p.y + 1.4 }) && (angle(best) > 0) === (el.left > innerWidth / 2) });
      }
      // the target in the frame: no arrow; right next to it: none either
      G.teleport(31.5, 33.5, Math.atan2(-(t.x - 31.5), -(t.z - 33.5))); G.tick(0.05);
      const inView = G.task.arrow;
      G.teleport(t.x - 1.2, t.z, -Math.PI / 2); G.tick(0.05);
      const near = G.task.arrow;
      return { out, inView, near };
    });
    const bad = r.out.filter((o) => !o.ok);
    ok(!bad.length, `the arrow points along the way from 6 places of the ground floor, at a bit of it you can see (±5°)${bad.length ? ' — ' + JSON.stringify(bad) : ''}`);
    ok(!r.inView && !r.near, 'no arrow when the target is in the frame or close');
    await phone.evaluate(() => window.__game.teleport(31.5, 33.5, Math.PI / 2));
    await frames(phone, 4);
    await phone.screenshot({ path: 'screenshots/phone-32-task-arrow.png', animations: 'disabled' });
    // "?" after T.hintAfter s without progress; tap = the hint; gone after progress
    const h = await phone.evaluate((after) => {
      const G = window.__game, msg = () => document.getElementById('msg').textContent;
      G.setClock(21, 30); // long waits move the night's clock 10× faster: keep it far from the ending
      G.to('Jadalnia z barem', 0); G.setTask('test_bar', 'bell'); G.tick(0.1);
      G.tick(after - 5);
      const early = G.task.hint;
      G.tick(6);
      const shown = G.task.hint;
      G.action('hint');
      const said = msg(), gone = !G.task.hint;
      G.setClock(21, 30);
      G.tick(after + 1);
      const again = G.task.hint;
      G.teleport(37.5, 31.5, 0); G.tick(0.6); // 10 m closer: progress
      return { early, shown, said, gone, again, progress: !G.task.hint };
    }, T.hintAfter);
    ok(!h.early && h.shown && h.said && h.gone, `"?" shows after ${T.hintAfter} s without progress and gives a hint ("${h.said}")`);
    ok(h.again && h.progress, '"?" goes away after progress (getting closer)');
    // save and load keep the current task; { done } ends it
    const sv = await phone.evaluate(() => {
      const G = window.__game;
      G.setTask('test_saved', 'G'); G.save(3);
      G.setTask('test_other', 'bell'); G.load(3); G.tick(0.1);
      const loaded = G.task.id;
      G.doneTask('test_saved'); G.tick(0.1);
      const after = G.task?.id ?? null;
      G.pause(false);
      return { loaded, after };
    });
    ok(sv.loaded === 'test_saved' && sv.after !== 'test_saved', `save and load keep the current task (${sv.loaded}); "done" ends it (next: ${sv.after})`);
  }
  {
    // nothing overlaps at 844×390: task, arrow, "?", top buttons, radio in hand, its buttons, subtitles, joystick
    const lay = await phone.evaluate((after) => {
      const G = window.__game;
      G.pause(true); G.drain();
      G.setClock(21, 30);
      G.setTask('test_reception', 'upstairs'); G.teleport(36.5, 33, 2.7); G.tick(0.1); // the arrow with „w górę” on the right
      G.tick(after + 1); // "?" up
      G.setClock(21, 40);
      G.say('bell', true); G.tick(0.1); G.reach(); G.action('choose0'); G.tick(0.3); // radio in hand, Magda talks
      for (let i = 0; i < 40 && G.radio.talking; i++) G.tick(0.25);
      G.tick(0.1); // worst case: her subtitle still up and the answer buttons already there
      const c = document.querySelector('canvas'), ev = (type, x, y) => c.dispatchEvent(new PointerEvent(type, { pointerId: 21, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
      ev('pointerdown', 120, 300); ev('pointermove', 120, 280); // the left thumb on the joystick
      return true;
    }, T.hintAfter).catch((e) => e.message);
    await frames(phone, 3);
    const L = await phone.evaluate(() => {
      const rect = (el) => { const r = el.getBoundingClientRect(); return r.width && getComputedStyle(el).display !== 'none' ? { l: r.left, t: r.top, r: r.right, b: r.bottom } : null; };
      const subs = document.getElementById('subs'), range = document.createRange(); range.selectNodeContents(subs);
      const sr = range.getBoundingClientRect();
      const items = {
        task: rect(document.getElementById('task')), arrow: rect(document.getElementById('guide')), way: rect(document.getElementById('guide-way')), hint: rect(document.getElementById('btn-hint')),
        radioBtn: rect(document.getElementById('btn-radio')), pause: rect(document.getElementById('btn-pause')),
        walkie: rect(document.getElementById('walkie')), joy: rect(document.getElementById('joy')),
        subs: sr.width ? { l: sr.left, t: sr.top, r: sr.right, b: sr.bottom } : null,
      };
      [...document.querySelectorAll('#choices button')].forEach((b, i) => (items['choice' + i] = rect(b)));
      const names = Object.keys(items).filter((k) => items[k]), hits = [];
      for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
        const a = items[names[i]], b = items[names[j]];
        if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) hits.push(names[i] + '×' + names[j]);
      }
      const inside = names.filter((k) => k !== 'walkie' /* drawn rising from the bottom edge, as if held */).every((k) => items[k].l >= 0 && items[k].t >= 0 && items[k].r <= innerWidth && items[k].b <= innerHeight);
      return { names, hits, inside };
    });
    await phone.screenshot({ path: 'screenshots/phone-33-layout.png', animations: 'disabled' });
    await phone.evaluate(() => { const c = document.querySelector('canvas'); c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 21, pointerType: 'touch', clientX: 120, clientY: 280, bubbles: true })); const G = window.__game; G.drain(); G.doneTask('test_reception'); G.pause(false); });
    ok(lay === true && !L.hits.length && L.inside && L.names.length >= 11, `at 844×390 nothing overlaps (${L.names.join(', ')}; inside ${L.inside})${L.hits.length ? ' — overlaps: ' + L.hits.join(', ') : ''}`);
  }
  // ---------- v0.7: the crew ----------
  {
    // walking to a spot from several places on every floor: never inside a wall, always on a floor
    const w = await phone.evaluate(() => {
      const G = window.__game, L = G.level, out = [];
      G.pause(true); G.drain();
      const spots = { computer: { x: 46.85, z: 40.1 }, bell: { x: 38.5, z: 35.5 } };
      for (const [to, from] of [['computer', 'Hol'], ['computer', 'Jadalnia z barem'], ['computer', 'Klatka: parter'], ['bell', 'Jadalnia z barem'], ['bell', 'Kuchnia'], ['bell', 'Strych'], ['bell', 'Kotłownia'], ['computer', 'Apartament 203: sypialnia']]) {
        G.crewWalk('baza', to, L.rooms.find((r) => r.name === from));
        let bad = 0, i = 0;
        for (; i < 1800 && G.crew[0].moving; i++) { G.tick(0.1); const c = G.crew[0], y = L.heightAt(c.f, Math.floor(c.x), Math.floor(c.z), c.z); if (y === null || Math.abs(y - c.y) > 0.02) bad++; }
        const c = G.crew[0], t = spots[to];
        out.push({ from, to, bad, f: c.f, d: +Math.hypot(c.x - t.x, c.z - t.z).toFixed(1), s: Math.round(i / 10) });
      }
      return out;
    });
    const bad = w.filter((o) => o.bad || o.d > 1.6 || o.f !== 1);
    ok(!bad.length, `someone from the crew reaches the spot from 8 places on all floors, over the stairs, never inside a wall or above the steps (${w.map((o) => o.s + ' s').join(', ')})${bad.length ? ' — ' + JSON.stringify(bad) : ''}`);
    // following: keeps 2–4 m behind through 3 rooms and up the main stairs, never in a wall, does not stop in a doorway
    const f = await phone.evaluate(() => {
      const G = window.__game, L = G.level, tom = () => G.crew.find((c) => c.role === 'pietro');
      let wall = 0, far = 0;
      const each = () => { const c = tom(); if (L.heightAt(c.f, Math.floor(c.x), Math.floor(c.z)) === null) wall++; far = Math.max(far, Math.hypot(c.x - G.pos().x, c.z - G.pos().z)); };
      const legs = [];
      G.teleport(31.5, 30.5, 0);
      G.crewWalk('pietro', { x: 31.5, z: 33.5 }, { x: 31.5, z: 33.5 }); G.tick(0.1);
      G.crewFollow('pietro');
      for (const to of [{ x: 47.5, z: 30.5, f: 1 }, { x: 54.5, z: 36.5, f: 1 }, { x: 45.5, z: 34.5, f: 1 }, { x: 24, z: 34, f: 2 }]) { // dining room, kitchen, base, the gallery upstairs
        const there = window.__walk(to, { each });
        for (let i = 0; i < 80; i++) { G.tick(0.1); each(); }
        const p = G.pos(), c = tom();
        legs.push({ there, f: c.f, d: +Math.hypot(c.x - p.x, c.z - p.z).toFixed(1), tile: L.at(c.f, Math.floor(c.x), Math.floor(c.z)), way: L.mouth(c.f, Math.floor(c.x), Math.floor(c.z)) });
      }
      return { wall, far: +far.toFixed(1), legs };
    });
    ok(!f.wall && f.far < 7 && f.legs.every((l) => l.there && l.d >= 1 && l.d <= 4 && !l.way) && f.legs[3].f === 2, `"follow me": 1–4 m behind through 3 rooms and up the stairs, never in a wall, not in a doorway (${JSON.stringify(f)})`);
    await phone.evaluate(() => { // turn around and look at Tomek walking after you
      const G = window.__game, p = G.pos(), t = G.crew.find((c) => c.role === 'pietro');
      G.teleport(p.x, p.z, Math.atan2(-(t.x - p.x), -(t.z - p.z)), -0.05, p.f); G.tick(0.05);
    });
    await phone.evaluate(() => window.__game.pause(false));
    await frames(phone, 6);
    await phone.screenshot({ path: 'screenshots/phone-35-crew-follow.png', animations: 'disabled' });
    // the whole crew in the frame, from afar in the hall: draw calls
    const dc = await phone.evaluate(async () => {
      const G = window.__game, n = (k) => new Promise((done) => { const f = () => (--k ? requestAnimationFrame(f) : done()); requestAnimationFrame(f); });
      G.pause(true);
      for (const r of ['baza', 'piwnica', 'pietro']) G.crewStay(r);
      G.crewWalk('baza', { x: 29.5, z: 26.5 }, { x: 29.5, z: 26.5 }); G.crewWalk('piwnica', { x: 33.5, z: 25.5 }, { x: 33.5, z: 25.5 }); G.crewWalk('pietro', { x: 31.5, z: 23.5 }, { x: 31.5, z: 23.5 });
      G.teleport(31.5, 31.5, 0, 0.02); G.tick(0.1);
      G.pause(false); await n(6);
      const withCrew = G.stats().calls;
      return withCrew;
    });
    await phone.screenshot({ path: 'screenshots/phone-34-crew-far.png', animations: 'disabled' });
    const dc0 = await phone.evaluate(async () => {
      const G = window.__game, n = (k) => new Promise((done) => { const f = () => (--k ? requestAnimationFrame(f) : done()); requestAnimationFrame(f); });
      G.pause(true); for (const r of ['baza', 'piwnica', 'pietro']) G.crewHide(r); G.pause(false); await n(6);
      return G.stats().calls;
    });
    ok(dc <= 100 && dc - dc0 <= 4, `the whole crew in the frame: ${dc} draw calls (${dc - dc0} for the crew, at most 4)`);
    // save and load keep where they are
    const sl = await phone.evaluate(() => {
      const G = window.__game;
      G.pause(true);
      G.crewWalk('piwnica', { x: 23.5, z: 33.5 }, { x: 23.5, z: 33.5 }); G.tick(0.1);
      G.save(3);
      G.crewWalk('piwnica', 'bell'); G.tick(4);
      const moved = G.crew.find((c) => c.role === 'piwnica');
      G.load(3); G.tick(0.1);
      const back = G.crew.find((c) => c.role === 'piwnica');
      G.crewHide('piwnica'); G.pause(false);
      return { moved: Math.hypot(moved.x - 23.5, moved.z - 33.5), back: Math.hypot(back.x - 23.5, back.z - 33.5), visible: back.visible };
    });
    ok(sl.moved > 1 && sl.back < 0.05 && sl.visible, `save and load keep where the crew stands (${sl.moved.toFixed(1)} m away → ${sl.back.toFixed(2)} m)`);
  }
  await noErrors(phone);
});
suite('saves', async () => {
  const phone = await open('phone-saves', 844, 390, true);
  await startGame(phone, true);
  await nightUnderWay(phone);
  {
    const r = await phone.evaluate(() => {
      const G = window.__game;
      const saved = G.save(3);
      const a = G.snapshot();
      // change everything that a save holds
      G.to('Strych', 1); G.tick(2, { moveY: 1 });
      G.setClock(22, 0);
      G.say('idle1', true);
      G.load(3);
      const b = G.snapshot();
      const same = (k) => JSON.stringify(a[k]) === JSON.stringify(b[k]);
      return { a, ok: ['player', 'clock', 'sights', 'radio', 'events', 'scenes', 'tasks', 'crew', 'hall'].filter((k) => !same(k)), flags: true };
    });
    ok(!r.ok.length && r.flags, `save → change things → load: state restored${r.ok.length ? ' — differs: ' + r.ok : ''}`);
    // a brand new page loads cassette 3 from the start menu
    const p2 = await open('phone-reload', 844, 390, true, '?debug', phone.context()); // same browser storage
    await p2.tap('#menu [data-go=slots-load]');
    await p2.screenshot({ path: 'screenshots/phone-25-load-cassette.png', animations: 'disabled' });
    await p2.tap('[data-slot="3"]');
    await p2.waitForFunction(() => window.__game.state === 'play');
    const b = await p2.evaluate(() => window.__game.snapshot());
    ok(Math.hypot(b.player.x - r.a.player.x, b.player.z - r.a.player.z) < 0.01 && Math.abs(b.clock - r.a.clock) < 120 && // the in-game clock keeps running in real time
       JSON.stringify(b.sights) === JSON.stringify(r.a.sights), 'after reloading the page, cassette 3 continues where it was saved');
    ok(!p2.errors.length, `reloaded page: no console errors${p2.errors.length ? ' ' + p2.errors : ''}`);
    // A1: a cassette from v0.4 (save version 1, with batteries and clowns) still loads; a broken one shows as empty
    await p2.evaluate(() => {
      const s = window.__game.snapshot(); // turned back into the v0.4 shape (save version 1)
      const d = { player: s.player, shots: s.sights, flags: s.events.flags, scares: s.events.scares, radio: s.radio.played, ballroomOpen: true };
      d.cam = { tape: 12, clock: s.clock, battery: 0.4, spares: 1, dead: false };
      d.pickups = [true, false];
      d.clowns = { keys: { bombel: { x: 16.5, z: 12.5, state: 'hunter' } }, extra: false, act2: false };
      d.player = { x: 5.5, z: 20.5, yaw: 1, pitch: 0 };
      const { leftBallroom, ...flags } = d.flags;
      d.flags = { ...flags, bombelAwake: true, counted: [23], hallTurned: false }; // v0.4 flags
      d.radio = [...d.radio.filter((b) => b !== 'footsteps'), 'bombelAwake'];
      localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify({ version: 1, savedAt: Date.now(), info: { clock: '22:10', shots: '2/7' }, data: d }));
      localStorage.setItem('noc-otwarcia.tape.1', '{broken');
    });
    {
      const p4 = await open('phone-v1-cassette', 844, 390, true, '?debug', phone.context());
      await p4.tap('#menu [data-go=slots-load]');
      const list = await p4.evaluate(() => ({ two: document.querySelector('[data-slot="2"]').textContent, oneOff: document.querySelector('[data-slot="1"]').disabled }));
      await p4.tap('[data-slot="2"]');
      await p4.waitForFunction(() => window.__game.state === 'play');
      const v = await p4.evaluate(() => {
        const G = window.__game, p = G.snapshot().player;
        G.save(2);
        const raw = localStorage.getItem('noc-otwarcia.tape.2');
        const fl = G.flags;
        return { oldFlags: !('bombelAwake' in fl) && !('counted' in fl), hall: p.x === G.level.hall.x && p.z === G.level.hall.z && p.f === 1, zone: G.zone(), version: JSON.parse(raw).version, clean: !/battery|spares|pickups|clowns|"cam"|"shots"/.test(raw) };
      });
      ok(list.two.includes('22:10') && v.hall && v.zone === 'Hol', `a version 1 cassette loads after migration: the player stands in the hall of the new hotel (${list.two})`);
      ok(v.oldFlags, 'flags of v0.4 that nobody reads any more are gone');
      ok(v.version === 9 && v.clean, 'after the next save it is version 9 without battery, camera and clown fields');
      ok(list.oneOff, 'a cassette with broken data shows as empty');
      ok(!p4.errors.length, `old and broken cassettes: no console errors${p4.errors.length ? ' ' + p4.errors : ''}`);
      await p4.close();
    }
    // A2: a cassette from v0.5 (save version 2) loads after migration
    await p2.evaluate(() => {
      const s = window.__game.snapshot();
      const d = { player: { x: 5.5, z: 20.5, yaw: 1, pitch: 0 }, cam: { tape: 0, clock: s.clock }, shots: s.sights, flags: { ...s.events.flags, entrance: 'done' }, scares: s.events.scares, radio: s.radio.played, ballroomOpen: true };
      localStorage.setItem('noc-otwarcia.tape.1', JSON.stringify({ version: 2, savedAt: Date.now(), info: { clock: '22:20', shots: '3/6' }, data: d }));
    });
    {
      const p5 = await open('phone-v2-cassette', 844, 390, true, '?debug', phone.context());
      await p5.tap('#menu [data-go=slots-load]');
      await p5.tap('[data-slot="1"]');
      await p5.waitForFunction(() => window.__game.state === 'play');
      const v = await p5.evaluate(() => {
        const G = window.__game, p = G.snapshot().player, f = G.sceneFlags, gates = G.doors.gates.open, hall = p.x === G.level.hall.x && p.z === G.level.hall.z && p.f === 1;
        G.save(1);
        return { hall, entrance: f.entrance, gates, version: JSON.parse(localStorage.getItem('noc-otwarcia.tape.1')).version };
      });
      ok(v.hall && v.entrance === true && !v.gates && v.version === 9, `a version 2 cassette loads after migration (in the hall, gates shut) and saves as version 9 (${JSON.stringify(v)})`);
      ok(!p5.errors.length, `v2 cassette: no console errors${p5.errors.length ? ' ' + p5.errors : ''}`);
      // v0.7: a cassette from v0.6 (save version 3, radio = list of heard messages) loads; the radio keeps what was heard
      const v3 = await p5.evaluate(() => {
        const s = window.__game.snapshot();
        const d = { ...s, radio: ['afterEntrance', 'bell'] };
        localStorage.setItem('noc-otwarcia.tape.2', JSON.stringify({ version: 3, savedAt: Date.now(), info: { clock: '22:40', shots: '1/6' }, data: d }));
        const G = window.__game; G.forget(); G.load(2);
        const r = G.snapshot().radio; G.save(2);
        return { r, version: JSON.parse(localStorage.getItem('noc-otwarcia.tape.2')).version, state: G.radio.state };
      });
      ok(v3.version === 9 && v3.r.played.includes('bell') && Array.isArray(v3.r.waiting) && v3.state === 'quiet', `a version 3 cassette loads after migration (radio ${JSON.stringify(v3.r)}) and saves as version 9`);
      // v0.8: a cassette from v0.7 (save version 4) saved in the middle of the demo, in the old bar; and a damaged place in a new one
      const v4 = await p5.evaluate(() => {
        const G = window.__game, s = G.snapshot(), at = () => { const p = G.pos(); return p.x === G.level.hall.x && p.z === G.level.hall.z && p.f === 1; };
        const put = (version, data) => { localStorage.setItem('noc-otwarcia.tape.3', JSON.stringify({ version, savedAt: Date.now(), info: { clock: '22:50', shots: '2/6' }, data })); G.forget(); G.load(3); G.tick(0.2); };
        G.pause(true);
        put(4, { ...s, player: { x: 5.5, z: 27.5, yaw: 1, pitch: 0 }, crew: { pietro: { x: 6.5, z: 26.5, yaw: 0, visible: true, follow: true, goal: null } }, tasks: { task: { id: 'demo_back', at: 'bell' } }, level: { ballroomOpen: true },
          scenes: { flags: { entrance: true, pietro_down: true, tomek_back: false, read_book: true }, done: ['hear', 'guestbook', 'demo_meet', 'demo_bar'], current: 'demo_follow' }, shots: { door: 78000, poster: 78100 } });
        const old = { hall: at(), scene: G.scene, done: G.scenesDone, tomek: G.crew.find((c) => c.role === 'pietro').follow, task: G.task?.id, sights: Object.keys(G.sights), book: G.sceneFlags.read_book, gates: G.doors.gates.open };
        // saved before the first steps: the entrance scene must still come, in the hall (without it Act I has no ending)
      put(4, { ...s, player: { x: 21.5, z: 29.5, yaw: 0, pitch: 0 }, events: { flags: { ...s.events.flags, entrance: 'waiting', played: 0 }, scares: [] }, scenes: { flags: {}, done: [], current: null }, shots: {} });
      const early = { hall: at() }; G.tick(10); early.scene = G.scene; early.front = G.doors.front.open;
      put(6, { ...s, player: { x: 18, z: 28.5, f: 2, yaw: 0, pitch: 0 } }); const hole = at(); // in the shaft of the service stairs
        put(6, { ...s, player: { x: 9999, z: null, f: 77, yaw: 'a', pitch: 0 } }); const broken = at();
        // v0.13: cassettes from v0.12 (save version 6): in the hotel after the first scares, in the middle of the old "Też to słyszysz?"; before the first steps; and in the middle of the cameras
        const { hall, ...old6 } = s, six = {}, v6 = (entrance, scenes, more = {}) => ({ ...old6, events: { ...s.events, flags: { ...s.events.flags, entrance, played: 3 } }, scenes, tasks: { task: null }, crew: undefined, ...more });
        const look6 = () => ({ scene: G.scene, task: G.task?.id, front: G.doors.front.open, cast: G.crew.map((c) => c.role).sort().join(), bad: Object.keys(G.sceneFlags).filter((k) => /pietro_down|heard|tomek_back/.test(k)).join() });
        put(6, v6('done', { flags: { entrance: true, heard: true, pietro_down: true }, done: ['hear'], current: 'demo_meet' }, { tasks: { task: { id: 'demo_reception', at: 'bell' } }, player: { x: 34.5, z: 30.5, f: 1, yaw: 0, pitch: 0 } })); G.tick(3); six.inside = look6();
        put(6, v6('waiting', { flags: {}, done: [], current: null }, { player: { x: 31.5, z: 39.5, f: 1, yaw: 0, pitch: 0 } })); G.tick(2); six.start = look6();
        put(6, v6('done', { flags: { entrance: true, setup: true, computer: true, monitor_on: true, saw_base: true, with_magda: true, with_tomek: true, with_zbyszek: true }, done: ['hear', 'hear_yes', 'demo_upstairs', 'setup', 'computer_on', 'program_on'], current: 'cams_online' }, { player: { x: 45.3, z: 38.4, f: 1, yaw: Math.PI, pitch: 0 }, sights: { door: 1, reception: 1, clock: 1, bar: 1, base: 1 } })); G.tick(1); six.cameras = look6(); G.sit(); for (let i = 0; i < 1500 && !G.sceneFlags.cams_done; i++) { G.tick(0.1); window.__tap(); if (G.choice) G.choose(1); } six.cameras.end = !!G.sceneFlags.cams_done;
        put(7, { ...s, scenes: { flags: {}, done: [], current: 'no_such_scene' } }); six.unknown = look6();
        // v0.9: a cassette from v0.8 (save version 5): the time of the night was in the camera, and what was filmed counts as seen
        const { clock, sights, ...rest } = s, v08 = (cam) => ({ ...rest, player: { x: 43.5, z: 34.5, f: 1, yaw: 1, pitch: 0 }, cam, shots: { door: 78000, reception: 78100 }, radio: { played: ['afterEntrance', 'firstShot'], waiting: ['firstShot'], open: [] } });
        put(5, v08({ tape: 33, clock: 82800 }));
        const p = G.pos(), five = { near: Math.hypot(p.x - 43.5, p.z - 34.5) < 0.5, clock: Math.abs(G.clock - 82800) < 60, sights: Object.keys(G.sights), radio: G.snapshot().radio, task: G.task?.id };
        G.save(3); five.saved = JSON.parse(localStorage.getItem('noc-otwarcia.tape.3')).version;
        put(5, v08({ tape: 33, clock: null })); five.noClock = G.clock;
        put(5, v08(undefined)); five.noCam = G.clock;
        const gates = (visited, player) => { const o = v08({ tape: 33, clock: 82800 }); if (player) o.player = player; o.scenes = { flags: { entrance: true, gates: true }, done: ['hear'], current: null }; o.events = { ...s.events, flags: { ...s.events.flags, ballroomVisited: visited } }; put(5, o); G.tick(3); return [G.doors.gates.open, !!G.sceneFlags.monitor_on, G.scenesDone.includes('ballroom_open')].join(); };
        five.gates = [gates(false), gates(true), gates(false, { x: 31.5, z: 10.5, f: 1, yaw: 0, pitch: 0 })].join(' ');
        G.pause(false);
        return { old, early, hole, broken, five, six };
      });
      ok(v4.old.hall && !v4.old.scene?.startsWith('demo_') && !v4.old.done.some((d) => /demo_(meet|bar)/.test(d)) && v4.old.done.includes('guestbook') && !v4.old.tomek && v4.old.task === 'look:base' && v4.old.sights.includes('door') && v4.old.book && !v4.old.gates, `a version 4 cassette from the middle of the demo: the hall, no old scene, task or follower; what was seen stays (${JSON.stringify(v4.old)})`);
      ok(v4.early.scene === 'enter_hall' && !v4.early.front && v4.early.hall, `a version 4 cassette from before the first steps: the entrance scene comes in the hall (${JSON.stringify(v4.early)})`);
      const five = v4.five, start = (t) => Math.abs(t - 21.5 * 3600) < 60;
      ok(five.near && five.clock && five.sights.join() === 'door,reception' && five.radio.played.includes('firstLook') && !JSON.stringify(five.radio).includes('firstShot') && five.saved === 9, `a version 5 cassette (v0.8): the same place, hour, seen things and radio, saved as version 9 (${JSON.stringify(five)})`);
      ok(five.gates === 'false,false,false true,true,true true,true,true', `a version 5 cassette with the gates open: shut again before the ballroom was seen (the monitor's scenes come), after it, or saved inside it, they stay open and the monitor works (${five.gates})`);
      ok(start(five.noClock) && start(five.noCam), 'a version 5 cassette without a clock starts at 21:30 instead of stopping the game');
      const six = v4.six;
      ok(!six.inside.scene && six.inside.task === 'look:base' && !six.inside.front && !six.inside.bad && !six.start.scene && six.start.task === 'enter' && six.start.front && six.cameras.scene === 'cams_online' && six.cameras.end && six.unknown.scene !== 'no_such_scene', `version 6 cassettes (v0.12): inside the hotel the door is shut and the work goes on, before the first steps everything still comes, the cameras go on to their end (${JSON.stringify(six)})`);
    ok(v4.hole && v4.broken, 'a cassette with a place outside the maps starts in the hall');
      await p5.close();
    }
    // A1: lost WebGL context (iPhone): save, "tap to resume", reload, the next tap loads the same cassette
    await p2.evaluate(() => {
      window.__game.teleport(33.5, 34.5, 1, 0, 2);
      document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext();
    });
    await p2.waitForFunction(() => !document.getElementById('lost').hidden);
    const lostR = await p2.evaluate(() => ({ text: document.getElementById('lost').textContent, state: window.__game.state }));
    ok(lostR.state === 'lost' && lostR.text === PL.lost, `after webglcontextlost: "${lostR.text}" (${lostR.state})`);
    // a tap right away waits for the picture to come back; after 3 s it reloads (last resort)
    await p2.tap('#lost');
    const waited = await p2.evaluate(() => window.__game.state === 'lost');
    ok(waited, 'a tap on the black screen in the first 3 s waits for the picture instead of reloading');
    await p2.screenshot({ path: 'screenshots/phone-26-context-lost.png', animations: 'disabled' }); // after the tap: on a busy computer it takes longer than those 3 s
    await p2.waitForTimeout(3100);
    await Promise.all([p2.waitForEvent('load'), p2.tap('#lost')]);
    await p2.waitForFunction(() => window.__game?.ready);
    await p2.tap('#menu [data-cont]');
    await p2.waitForFunction(() => window.__game.state === 'play');
    const back = await p2.evaluate(() => window.__game.snapshot().player);
    ok(Math.hypot(back.x - 33.5, back.z - 34.5) < 0.01 && back.f === 2, `after the reload one tap on "▶ KONTYNUUJ" continues the same cassette (floor ${back.f}, x ${back.x.toFixed(2)}, z ${back.z.toFixed(2)})`);
    p2.errors = p2.errors.filter((e) => !/context|CONTEXT_LOST/i.test(e)); // WebGL warns about the lost context itself
    ok(!p2.errors.length, `context loss and resume: no console errors${p2.errors.length ? ' ' + p2.errors : ''}`);
    await p2.close();
  }
  await noErrors(phone);
});
// ---------- v0.8 part 3: the look: gates readable from the front door, their states, cost of the hall ----------
suite('look', async () => {
  const phone = await open('phone-look', 844, 390, true);
  await startGame(phone, true);
  await nightUnderWay(phone);
  // average brightness (0–255) of rectangles of the world seen by a level camera at (31.5, 1.6, z) looking north: [x0, y0, x1, y1] at depth zAt
  const bright = async (z, zAt, rects) => {
    await phone.evaluate((z) => { const G = window.__game; G.teleport(31.5, z, 0, 0, 1); G.tick(1); G.view({ from: [31.5, 1.6, z], to: [31.5, 1.6, z - 5], fov: 60 }); }, z);
    await frames(phone);
    const png = (await phone.screenshot({ animations: 'disabled' })).toString('base64');
    return phone.evaluate(async ([png, rects, d]) => {
      const img = new Image(); img.src = 'data:image/png;base64,' + png; await img.decode();
      const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
      const g = c.getContext('2d'); g.drawImage(img, 0, 0);
      const k = img.height / 2 / Math.tan(Math.PI / 6) / d, X = (x) => Math.round(img.width / 2 + (x - 31.5) * k), Y = (y) => Math.round(img.height / 2 - (y - 1.6) * k);
      return rects.map(([x0, y0, x1, y1]) => {
        const p = g.getImageData(X(x0), Y(y1), Math.max(1, X(x1) - X(x0)), Math.max(1, Y(y0) - Y(y1))).data;
        let s = 0;
        for (let i = 0; i < p.length; i += 4) s += p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11;
        return +(s / (p.length / 4)).toFixed(1);
      });
    }, [png, rects, z - zAt]);
  };
  {
    const shaders = await phone.evaluate(async () => {
      const G = window.__game, n = G.programs, wait = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)));
      G.setFlag('gates', true); G.setFlag('balcony', true); G.setFlag('wardrobe', true);
      for (const r of G.level.rooms) { G.to(r.name, 0); G.tick(1); await wait(); G.to(r.name, 2); G.tick(0.1); await wait(); }
      for (const f of ['gates', 'balcony', 'wardrobe']) G.setFlag(f, false);
      G.tick(6);
      return [n, G.programs];
    });
    ok(shaders[0] === shaders[1], `every shader is ready before the first step (${shaders[0]}, after a walk through every room ${shaders[1]})`);
  }
  {
    const [lintel, leaves, floor] = await bright(39.5, 20, [[29.2, 3.65, 33.8, 4.2], [29.6, 1.6, 33.4, 2.0], [29.2, -0.1, 33.8, 0]]);
    ok(lintel > 20 && lintel > leaves * 1.6 && floor > leaves, `the gilded portal of the gates shows from the front door, 20 m away (brightness ${lintel}, the leaves ${leaves}, the floor before them ${floor})`);
  }
  {
    const r = await phone.evaluate(() => {
      const G = window.__game, out = {}, look = (want, yaw, open = false) => { const doll = want === 'doll' || G.gatesLook === 'doll'; G.setFlag('gates_look', want); G.setFlag('gates', open); if (doll) G.teleport(45.3, 38.4, Math.PI, 0, 1); else G.teleport(31.5, 26, yaw, 0, 1); G.tick(5); return G.gatesLook; };
      out.start = G.gatesLook;
      out.watched = look('torn', 0); // looking at the gates: nothing changes…
      const edge = (want, x, z, yaw) => { G.setFlag('gates_look', want); G.teleport(x, z, yaw, 0, 1); G.tick(3); return G.gatesLook; };
      out.edge = edge('torn', 31.5, 22.5, Math.PI / 2); // only one end of the gates is on the screen: still nothing
      out.away = look('torn', Math.PI); // …until you turn away
      // what is drawn: strips across, strips hanging, the newspaper, a turning knob
      const drawn = () => { const s = G.gatesSeen; let turn = 0; for (let i = 0; i < 60; i++) { G.tick(0.1); turn = Math.max(turn, Math.abs(G.gatesSeen.knob)); } return [s.cross, s.hanging, +s.paper, +(turn > 0.3)].join(''); };
      out.drawn = ['sealed', 'torn', 'knob', 'paper', 'shut'].map((k) => (look(k, Math.PI) === k ? drawn() : 'not set')).join(' ');
      out.junk = look('nonsense', Math.PI);
      const before = G.dolls, inside = G.gatesSeen.inside;
      look('shut', Math.PI, true);
      out.beside = edge('doll', 33, 17, Math.PI / 2); // in the ballroom, the doll that is to leave is right there
      out.onSpot = edge('doll', 32.3, 32.5, -Math.PI / 2); // standing where it is to appear, with your back to it
      out.doll = look('doll', Math.PI, true);
      out.fewer = inside - G.gatesSeen.inside; out.open = drawn();
      const after = G.dolls, moved = after.filter((d, i) => d.x !== before[i].x || d.z !== before[i].z);
      out.moved = moved.length; out.inHall = moved[0]?.z > 20; out.count = after.length;
      out.blocked = G.level.isSolid(1, Math.floor(moved[0].x), Math.floor(moved[0].z)); // you cannot walk through it
      out.leaves = [28, 34].every((x) => G.level.isSolid(1, x, 21)); // nor through the open leaves
      const d = G.snapshot();
      look('sealed', Math.PI);
      out.back = G.dolls.every((q, i) => q.x === before[i].x && q.z === before[i].z) && ![28, 34].some((x) => G.level.isSolid(1, x, 21));
      G.restoreSnapshot({ ...d, player: { ...d.player, yaw: 0 } }); // a cassette brings the look back at once, also when you look at the gates
      out.cassette = G.gatesLook === 'doll' && G.dolls.some((q) => q.z > 20) && G.doors.gates.open;
      return out;
    });
    ok(r.start === 'sealed' && r.watched === 'sealed' && r.edge === 'sealed' && r.away === 'torn' && r.junk === 'shut' && r.beside === 'shut' && r.onSpot === 'shut', `the gates change by the flag gates_look, never while the gates or the doll are in view (${JSON.stringify(r)})`);
    ok(r.drawn === '2000 1100 1101 1110 1100' && r.open === '0200', `each look draws its own details: strips across, strips hanging, newspaper, turning knob (${r.drawn}; open ${r.open})`);
    ok(r.doll === 'doll' && r.count === 20 && r.moved === 1 && r.fewer === 1 && r.inHall && r.blocked, 'after scene 20: one doll stands in the hall, one fewer in the ballroom');
    ok(r.leaves && r.back, 'the open leaves of the gates cannot be walked through, shut again they leave the way free');
    ok(r.cassette, 'the look of the gates comes back with the cassette');
  }
  {
    const r = await phone.evaluate(async () => {
      const G = window.__game;
      G.setFlag('gates_look', 'sealed'); G.setFlag('gates', false); G.teleport(45.3, 38.4, Math.PI, 0, 1); G.tick(6); // shut first: the tile is free again
      G.teleport(28.5, 21.5, Math.PI, 0, 1); G.tick(0.5);
      const on = G.pos(); if (Math.hypot(on.x - 28.5, on.z - 21.5) > 0.1) return { top: NaN, moved: NaN };
      G.setFlag('gates', true);
      let top = 0; for (let i = 0; i < 240; i++) { const b = G.tick(1 / 60); top = Math.max(top, Math.hypot(b.vx, b.vz)); }
      const p = G.pos();
      return { top, moved: Math.hypot(p.x - 28.5, p.z - 21.5), solid: G.level.isSolid(1, Math.floor(p.x), Math.floor(p.z)) };
    });
    ok(r.moved < 1.6 && !r.solid && r.top <= T.runSpeed + 0.01, `a leaf opening onto the player only pushes them aside (${r.moved.toFixed(2)} m, at most ${r.top.toFixed(2)} m/s)`);
  }
  for (const [file, look, gates, z] of [['look-01-sealed', 'sealed', false, 30], ['look-02-torn', 'torn', false, 26], ['look-03-paper', 'paper', false, 24], ['look-04-open', 'shut', true, 30], ['look-05-doll', 'doll', true, 38]]) {
    await phone.evaluate(([look, gates]) => { const G = window.__game; G.setFlag('gates_look', look); G.setFlag('gates', gates); G.teleport(45.3, 38.4, Math.PI, 0, 1); G.tick(5); }, [look, gates]);
    await shot(phone, file, 31.5, z, 31.5, 20, 0.03);
    if (gates && look === 'shut') { const s = await phone.evaluate(() => window.__game.stats()); ok(s.calls < 60, `the hall with the gates open: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`); }
  }
  await noErrors(phone);
});
// ---------- v0.10: the dolls change only while nobody looks (docs/ETAP-LALKI.md ch. 7) ----------
suite('dolls, ten minutes', async () => {
  const p = await open('desk-dolls-long', 844, 390, false);
  await startGame(p, false);
  await nightUnderWay(p);
  // 10 minutes at 60 steps a second: walking and looking around at random in the ballroom, the hall and the base, all cameras on, dolls coming and going.
  // Every change is checked against the real pictures (three.js frustums, not eyes.js) of the second before it
  const r = await p.evaluate(async () => {
    const G = window.__game, out = { above: 0, stuck: 0, heads: 0, back: 0, moves: 0, balloons: 0, boards: 0, seen: [], early: [], most: 0, wrong: 0, fewer: 0 };
    let seed = 11; const rnd = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
    G.pause(true); G.setFlag('gates', true); G.setFlag('gates_look', 'shut'); G.setFlag('monitor_on', true); for (const k of ['k1', 'k2', 'k3', 'k4']) G.setFlag(k, 'live');
    G.teleport(45.3, 38.4, Math.PI, 0, 1); G.tick(6); G.drain();
    const home = Object.fromEntries(G.dolls.map((d) => [d.id, d])), PLACES = [[31.5, 15], [31.5, 12], [33, 8.5], [30, 9.5], [36, 16], [34.5, 9], [31.5, 3.4], [32.6, 6], [31.5, 24], [35.5, 32.5], [45.3, 38.4], [27.5, 34.5, 2], [24.5, 6.5, 2]]; // …the gallery over the hall, the balcony of the ballroom
    let before = G.dolls, balloon = false, creak = false, last = -1e6, input = {}, eyes = [], high = false, turnedFor = 0;
    const STEP = 1 / 60;
    for (let n = 0; n < 36000; n++) {
      if (n % 1200 === 0) { const [x, z, f = 1] = PLACES[(n / 1200 * 5) % PLACES.length]; high = f > 1; if (high) out.above++; G.teleport(x, z, rnd(-3.1, 3.1), high ? rnd(-1.1, -0.6) : rnd(-0.3, 0.3), f); G.setClock(21, 40); }
      if (n % 40 === 0) input = { moveX: high ? 0 : rnd(-1, 1) * (rnd() < 0.5), moveY: high ? 0 : rnd(-0.4, 1) * (rnd() < 0.7), lookX: rnd() < 0.4 ? 0 : rnd(-0.07, 0.07), lookY: rnd(-0.004, 0.004) };
      if (n % 420 === 0) G.hauntNow('head');
      if (n % 2400 === 1000) G.setFlag('gates_look', G.sceneFlags.gates_look === 'doll' ? 'shut' : 'doll');
      if (balloon && n % 3000 === 2999) { G.hauntNow('balloon'); balloon = false; }
      if (G.radio.state === 'signal') G.pickUp(); if (G.radio.ask) G.action('choose1'); if (G.choice) G.choose(0);
      G.tick(STEP, input);
      const now = G.dolls, state = G.haunt, changed = [];
      now.forEach((d, i) => { const b = before[i]; if (d.look.join() !== b.look.join() || d.x !== b.x || d.z !== b.z) changed.push([d.id, [...G.body(b), ...G.body(d)]]); });
      if (state.balloon && !balloon) { changed.push(['balloon', G.balloonAt]); out.balloons++; }
      eyes.push(G.eye()); if (eyes.length > 55) eyes.shift();
      for (const [id, points] of changed) {
        if (G.inPicture(points)) out.seen.push(id + ' at ' + n);
        else if (eyes.some((e) => G.inPicture(points, e))) out.early.push(id + ' at ' + n);
        const d = now.find((o) => o.id === id), b = before.find((o) => o.id === id);
        if (d && d.x !== b.x) out.moves++; else if (d) out[d.look.join() === home[id].look.join() ? 'back' : 'heads']++;
      }
      const turned = now.filter((d) => d.look.join() !== home[d.id].look.join()).length, inHall = now.filter((d) => d.z > 20).length;
      out.most = Math.max(out.most, turned); turnedFor = turned ? turnedFor + STEP : 0; out.stuck = Math.max(out.stuck, turnedFor);
      if (inHall + G.gatesSeen.inside !== 19 || inHall !== +(G.gatesLook === 'doll')) out.wrong++; // 19 = all but the boy
      if (state.creaking && !creak) { out.boards++; out.between = Math.min(out.between ?? 1e9, (n - last) / 60); last = n; }
      before = now; balloon = state.balloon; creak = state.creaking;
      if (n % 3000 === 0) await new Promise((d) => setTimeout(d));
    }
    return out;
  });
  ok(!r.seen.length && !r.early.length && r.heads >= 8 && r.back >= 5 && r.moves >= 5 && r.balloons >= 1, `10 minutes of looking around at random: no doll ever changed in the picture of the player or of a camera, nor within a second of it (${r.heads} heads turned, ${r.back} turned back, ${r.moves} dolls came or went, the balloon let go ${r.balloons}×${r.seen.concat(r.early).length ? '; SEEN: ' + r.seen.concat(r.early).slice(0, 5) : ''})`);
  ok(r.most === 1, `at most one head is turned at a time (${r.most})`);
  ok(r.above >= 2 && r.stuck < 120, `also from the gallery and the balcony, looking down (${r.above}×); no head stays turned for good, with all cameras on (the longest ${Math.round(r.stuck)} s)`);
  ok(r.wrong === 0, 'one doll in the hall = one fewer in the ballroom, at every step');
  ok(r.boards <= 4 && (r.between ?? 999) >= T.dolls.boardEvery[0] - 1, `a floorboard creaks at most once every few minutes (${r.boards}×, at least ${Math.round(r.between)} s apart)`);
  await noErrors(p);
});
suite('dolls', async () => {
  const p = await open('phone-dolls', 844, 390, true);
  await startGame(p, true);
  await nightUnderWay(p);
  const r = await p.evaluate(async () => {
    const G = window.__game, out = {}, own = () => JSON.stringify([G.dolls, G.haunt.balloon, G.gatesLook]), BASE = [45.3, 38.4, Math.PI, 0, 1], turned = () => G.dolls.filter((d, i) => d.look.join() !== start[i].look.join());
    G.pause(true); G.setFlag('gates', true); G.setFlag('gates_look', 'shut'); G.teleport(...BASE); G.tick(6); G.drain();
    const start = G.dolls;
    // a head: not before its time, then somebody out of view looks at you
    G.teleport(31.5, 15, 0, 0, 1); G.tick(20); out.calm = turned().length;
    G.hauntNow('head'); for (let i = 0; i < 100 && !G.haunt.head; i++) G.tick(0.1);
    const [d] = turned(), me = G.pos();
    out.head = d && Math.abs(Math.atan2(Math.sin(d.yaw + d.look[0] - Math.atan2(d.x - me.x, d.z - me.z)), Math.cos(d.yaw + d.look[0] - Math.atan2(d.x - me.x, d.z - me.z))));
    // the boy: nothing while you stand in front of him, or behind him and watch; then you turn to the exit
    G.teleport(31.5, 9, Math.PI, 0, 1); G.tick(5); out.front = G.haunt.balloon;
    G.teleport(31.5, 3.2, Math.PI, 0, 1); G.tick(5); out.watched = G.haunt.balloon;
    G.teleport(31.5, 3.2, 0, 0, 1); G.tick(0.8); out.soon = G.haunt.balloon; G.tick(0.6); out.free = G.haunt.balloon;
    // in the hall, unseen, with K1 on: noise first, then the doll, and a clip of it on the tape
    for (const k of ['computer', 'monitor_on']) G.setFlag(k, true); for (const k of ['k1', 'k2', 'k3', 'k4']) G.setFlag(k, 'live');
    G.teleport(...BASE); G.tick(1); G.setFlag('gates_look', 'doll'); out.noise = [];
    for (let i = 0; i < 40; i++) { G.tick(0.1); out.noise.push((G.disturbed('k1') ? 1 : 0) + (G.gatesLook === 'doll' ? 2 : 0)); }
    out.noise = out.noise.join('').replace(/(.)\1*/g, '$1'); out.clip = G.monitor.tape.map((c) => c.id).join(); out.fewer = G.gatesSeen.inside; out.inHall = G.dolls.filter((o) => o.z > 20).map((o) => o.id).join();
    // a cassette brings all of it back, also after everything has changed; an old one without it starts as new
    const saved = G.snapshot(), as = own(); out.kept = !!saved.haunt.head;
    G.setFlag('gates_look', 'shut'); G.tick(5); G.hauntNow('balloon'); G.hauntNow('head'); G.tick(8); out.other = own() !== as;
    G.restoreSnapshot(JSON.parse(JSON.stringify(saved))); out.same = own() === as; G.tick(0.5); out.stays = own() === as;
    const old = JSON.parse(JSON.stringify(saved)); delete old.haunt; G.restoreSnapshot(old); out.old = !G.haunt.head && !G.haunt.balloon && G.gatesLook === 'doll';
    return out;
  });
  ok(r.calm === 0 && r.head < 0.35, `a head turns to the player, and only at its time (${r.calm} in the first 20 s; ${r.head?.toFixed(2)} rad off the player a moment later)`);
  ok(!r.front && !r.watched && !r.soon && r.free, 'the boy lets go of the balloon only behind you: after you have passed him and looked away for a second');
  ok(r.noise === '132' + (r.noise.endsWith('0') ? '0' : '') && r.clip === 'hall_doll' && r.fewer === 18 && r.inHall === 'fireman', `one doll moves to the hall between two moments of noise on K1 and is on the tape (${r.noise}, ${r.clip}, ${r.fewer} left)`);
  ok(r.kept && r.other && r.same && r.stays && r.old, `a cassette keeps the turned head, the free balloon and the doll in the hall (${JSON.stringify([r.kept, r.other, r.same, r.stays, r.old])})`);
  // the doll of the hall waits: seen by the player (also over a save), and while somebody of the crew stands in its place
  const w = await p.evaluate(() => {
    const G = window.__game, out = {}, BASE = [45.3, 38.4, Math.PI, 0, 1];
    G.setFlag('gates_look', 'shut'); G.teleport(...BASE); G.tick(6); G.setFlag('gates_look', 'doll'); G.teleport(35.5, 32.5, Math.PI / 2, 0, 1); G.tick(3); out.watched = G.gatesLook;
    G.teleport(27.5, 34.5, -2.5, -1.1, 2); G.tick(3); out.gallery = G.gatesLook; G.teleport(35.5, 32.5, Math.PI / 2, 0, 1); G.tick(0.1);
    const saved = JSON.parse(JSON.stringify(G.snapshot())); saved.monitor.tape = []; G.restoreSnapshot(saved); G.tick(1); out.loaded = G.gatesLook; out.none = G.monitor.tape.length;
    G.teleport(...BASE); G.tick(6); out.after = G.gatesLook; out.clip = G.monitor.tape.map((c) => c.id).join();
    G.setFlag('gates_look', 'shut'); G.tick(6); const c = JSON.parse(JSON.stringify(G.snapshot())), who = Object.keys(c.crew)[0]; Object.assign(c.crew[who], { x: 32.5, z: 32.5, y: 0, f: 1, visible: true, follow: false, goal: null });
    G.restoreSnapshot(c); G.setFlag('gates_look', 'doll'); G.tick(8); out.crowded = G.gatesLook; c.crew[who].visible = false; G.restoreSnapshot(c); G.setFlag('gates_look', 'doll'); G.tick(8); out.free = G.gatesLook;
    const bad = JSON.parse(JSON.stringify(G.snapshot())); bad.haunt.head = { id: 'cat' }; bad.haunt.gates = 7; G.restoreSnapshot(bad); out.bad = !G.haunt.head && G.gatesLook === 'doll';
    return out;
  });
  ok(w.watched === 'shut' && w.gallery === 'shut' && w.loaded === 'shut' && w.none === 0 && w.after === 'doll' && w.clip === 'hall_doll' && w.crowded === 'shut' && w.free === 'doll' && w.bad, `the doll of the hall waits while it would be seen, also from the gallery and after loading, keeps its clip, and never lands on somebody (${JSON.stringify(w)})`);
  // the dolls leave the way free: gates → stage → emergency exit and back, on foot, whichever dolls are where
  const way = await p.evaluate(() => {
    const G = window.__game, door = G.level.find('E')[0], out = [];
    for (const look of ['shut', 'doll']) {
      G.setFlag('gates_look', look); G.teleport(45.3, 38.4, Math.PI, 0, 1); G.tick(6);
      G.teleport(31.5, 23.5, 0, 0, 1); G.tick(0.2);
      for (const [x, z] of [[33.5, 5.5], [door.x + 0.5, door.z + 1.5], [31.5, 23.5]]) { const ok = window.__walk({ x, z, f: 1 }, { max: 60 }), q = G.pos(); out.push(ok && Math.hypot(q.x - x, q.z - z) < 0.8); }
    }
    return out;
  });
  ok(way.length === 6 && way.every(Boolean), `the dolls leave the way free from the gates to the stage, to the emergency exit and back (${way})`);
  // the board behind you: it stops the moment you turn round; the balloon and its swaying thread; the cost of the ballroom
  const b = await p.evaluate(() => {
    const G = window.__game; G.teleport(31.5, 12, 0, 0, 1); G.tick(0.2); G.hauntNow('board'); const on = G.haunt.creaking; G.tick(0.5); const still = G.haunt.creaking;
    G.teleport(31.5, 12, Math.PI, 0, 1); G.tick(1 / 60); const off = !G.haunt.creaking; G.teleport(31.5, 12, 0, 0, 1); G.hauntNow('board'); G.tick(4);
    return { on, still, off, ends: !G.haunt.creaking };
  });
  ok(b.on && b.still && b.off && b.ends, `the floorboard behind you falls silent the moment you turn round (${JSON.stringify(b)})`);
  await p.evaluate(() => { const G = window.__game; G.teleport(31.5, 3.2, Math.PI, 0, 1); G.tick(0.3); if (!G.haunt.balloon) G.hauntNow('balloon'); G.teleport(31.5, 3.2, 0, 0, 1); G.tick(2); });
  await shot(p, 'dolls-01-balloon', 32.3, 3.7, 31.4, 6.5, 0.1);
  await shot(p, 'dolls-02-hall', 33.5, 34.4, 31.4, 32.5, -0.1);
  await p.evaluate(() => { const G = window.__game; G.teleport(31.5, 19.5, 0, 0, 1); G.tick(0.1); });
  await frames(p, 6);
  const s = await p.evaluate(() => window.__game.stats());
  ok(s.calls < 70, `the ballroom from the threshold: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles`);
  await noErrors(p);
});
suite('panel, clock, ending', async () => {
  const phone = await open('phone-panel', 844, 390, true);
  await startGame(phone, true);
  await nightUnderWay(phone);
  await phone.evaluate(() => window.__game.debugPanel(true));
  await frames(phone, 20);
  await shot(phone, 'phone-13-debug-panel', 31.5, 31.5, 31.5, 20);
  await phone.evaluate(() => { const G = window.__game; G.tick(0.5); G.drain(); }); // so near the gates "Też to słyszysz?" begins: finish it first
  // v0.6.1: event log tab and "Kopiuj raport" (text for Claude)
  {
    await phone.tap('#debug [data-tab="log"]');
    await phone.screenshot({ path: 'screenshots/phone-13b-debug-log.png', animations: 'disabled' });
    const d = await phone.evaluate(() => ({ log: document.querySelector('#debug .tab-log').textContent, report: window.__game.report(), stats: document.querySelector('#debug .stats').textContent }));
    await phone.tap('#debug [data-tab="tools"]');
    ok(/start: v0(\.\d+)+(-\w+)? .*Mozilla/.test(d.log) && /save ×?\d*:? ?kaseta|save.*kaseta/.test(d.log), `log tab shows the start (browser, screen) and the saves`);
    ok(/FPS \(10 s\): średnio \d+, najgorzej \d+/.test(d.report) && /geometrie \d+ · tekstury \d+/.test(d.report) && d.report.includes('Dziennik:'), 'report: FPS of the last 10 s, GPU memory, the log');
    ok(/FPS \d+ \(najgorzej \d+\)/.test(d.stats) && /geometrie \d+/.test(d.stats), `debug panel shows average/worst FPS and memory (${d.stats.split('\n').slice(0, 2).join(' | ')})`);
  }

  // ---------- A1: frame limit ----------
  {
    const r = await phone.evaluate(async () => {
      const G = window.__game, n0 = G.rendered;
      await new Promise((done) => setTimeout(done, 2000));
      return { cap: G.fpsCap, frames: G.rendered - n0 };
    });
    ok(r.cap === T.fpsCap.touch && r.frames <= 2 * r.cap + 3 && r.frames > 10, `phone: at most ${T.fpsCap.touch} frames a second (${r.frames} in 2 s)`);
  }

  // ---------- A1: one game clock (stops in the pause) ----------
  {
    const before = await phone.evaluate(() => {
      const G = window.__game;
      G.debugPanel(false);
      G.showSubtitle('test napisu', 3);
      G.silence(3);
      G.action('pause');
      return { clock: G.clock, time: G.flags.time, state: G.state };
    });
    await phone.screenshot({ path: 'screenshots/phone-27-pause.png', animations: 'disabled' });
    await phone.waitForTimeout(4000); // real time passes, game time must not
    const paused = await phone.evaluate(() => ({ sub: window.__game.subtitle, clock: window.__game.clock, time: window.__game.flags.time, silent: window.__game.silent }));
    ok(before.state === 'paused' && paused.sub === 'test napisu', 'in the pause a subtitle does not disappear');
    ok(paused.clock === before.clock && paused.time === before.time, 'in the pause the game clock stands still');
    await phone.tap('#pause [data-go="resume"]');
    const after = await phone.evaluate(() => { const G = window.__game; G.pause(true); G.tick(3.5); G.pause(false); return { sub: G.subtitle, state: G.state }; });
    ok(after.state === 'play' && after.sub === '', 'after the pause the subtitle goes away on game time');
    const timers = readdirSync('src').filter((n) => n.endsWith('.js')).flatMap((n) => (readFileSync('src/' + n, 'utf8').match(/set(Timeout|Interval)\(/g) || []).map(() => n));
    ok(timers.every((n) => ['audio.js', 'ui.js', 'main.js'].includes(n)) && timers.filter((n) => n === 'main.js').length <= 1 && timers.filter((n) => n === 'ui.js').length === 2, `no setTimeout in gameplay code, only sound clean-up, the menu and the row of answers that fades (${timers.join(', ')})`);
  }

  // ---------- v0.4: the end of Act I (run last on the phone: it ends the game) ----------
  {
    const r = await phone.evaluate(() => {
      const G = window.__game;
      G.debugPanel(false); G.pause(true);
      G.toHall('blow'); // the last scene that is ready: in front of the cards
      for (let i = 0; i < 400 && !G.ended; i++) G.tick(0.2);
      return { state: G.state, ended: G.ended };
    });
    ok(r.state === 'ended' && r.ended, 'after the last scene that is ready: "Ciąg dalszy nastąpi…"');
    const es = await phone.evaluate(() => { const k = Object.keys(localStorage).filter((k) => k.startsWith('noc-otwarcia.tape.')).map((k) => JSON.parse(localStorage.getItem(k))).sort((a, b) => b.savedAt - a.savedAt)[0]; return { ended: k.data.scenes.flags.title_shown, flag: k.data.scenes.flags.title_shown && !k.data.scenes.flags.title, playing: localStorage.getItem('noc-otwarcia.playing') }; });
    ok(es.ended === PART && es.flag && es.playing === 'null', `the ending is saved (the cassette shows it and does not end again) and there is no "Kontynuuj" (${JSON.stringify(es)})`);
    await phone.screenshot({ path: 'screenshots/phone-26-to-be-continued.png', animations: 'disabled' });
    await phone.tap('#ending [data-stay]');
    const on = await phone.evaluate(() => { const G = window.__game, a = G.pos(), t = G.clock; G.pause(true); G.tick(1, { moveY: -1 }); G.tick(20); const b = G.pos(); return { state: G.state, moved: Math.hypot(a.x - b.x, a.z - b.z) > 0.5, again: G.ended, clock: G.clock > t, half: G.sceneFlags.first_half, scene: G.scene }; });
    ok(on.state === 'play' && on.moved && !on.again && on.clock && on.half && !on.scene, `after the title you can stay in the hotel, and it does not end twice (${JSON.stringify(on)})`);
  }
  await noErrors(phone);
});

// ---------- moments and notes (tester.js): every place of the list, there and back, for the four crews ----------
{
  const bad = [], ids = new Set(SCENES.map((s) => s.id)), doc = readFileSync('docs/MOMENTY.md', 'utf8'), numbers = MOMENTS.map((m) => m.n);
  if (new Set(numbers).size !== numbers.length) bad.push('a number twice');
  if (MOMENTS.some((m, i) => i && parseInt(m.n) < parseInt(numbers[i - 1]))) bad.push('not in order');
  for (const m of MOMENTS) {
    for (const id of [...(m.on || []), ...(m.after || [])]) ids.has(id) || bad.push(`${m.n}: no scene ${id}`);
    CHAPTERS.includes(m.chapter) || bad.push(`${m.n}: no chapter ${m.chapter}`);
    if (!doc.includes(`| ${m.n} | ${m.name} | ${m.words} |`)) bad.push(`${m.n}: docs/MOMENTY.md has another line`);
  }
  const first = (t) => search(t).found[0]?.n;
  if (first('wróć 12') !== '12' || first('12') !== '12' || first('OKNO') !== '24' || first('wroc okno') !== '24' || first('Wróć do szafa') !== '19' || !search(' Wróć ').last || search('żyrafa').found.length || first('zdjecie') !== '44' || first('ZDJĘCIE') !== '44') bad.push('the search');
  console.log(`${bad.length ? 'FAIL' : 'ok  '} moments: ${MOMENTS.length} places, each with its scene, chapter and line in MOMENTY.md; the search does without capitals and Polish signs${bad.length ? ' — ' + bad.join('; ') : ''}`);
  if (bad.length) process.exitCode = 1;
}
CREWS.forEach((team, c) => suite('moments ' + team.join(' '), async () => {
  const p = await open('moments ' + team[2] + c, 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(({ list, team, c }) => {
    const G = window.__game, M = G.tester, bad = []; let slow = 0, n = 0;
    G.debugPanel(false); G.pause(true);
    const state = () => `${G.office ? 'Biuro' : G.street ? 'Ulica' : G.zone()}`;
    const check = (m, when) => {
      const t0 = performance.now(); M.go(m.n); const ms = performance.now() - t0; n++;
      if (!m.go[0].startsWith('off') && !m.go[0].startsWith('str') && !m.go[0].startsWith('fen')) slow = Math.max(slow, ms); // the hotel stands already
      const say = (t) => bad.push(`${m.n} ${when}: ${t}`);
      if (G.radio.current && G.radio.queue.length > 3) say('old talk goes on');
      if (G.subtitle) say('old subtitle ' + G.subtitle);
      if (G.choice) say('old choice'); if (G.radio.held) say('radio in hand'); if (G.monitor.sitting) say('still sitting'); if (G.computer) say('computer');
      if (document.body.classList.contains('reading') || (G.hall && (G.hall.holding || G.fear.held))) say('something in the hands');
      G.tick(0.2);
      if (M.here().n !== m.n) say(`is ${M.here().n}`);
      const place = G.office ? 'office' : G.street ? 'street' : 'hall';
      if (place !== (m.go[0] === 'fence' ? 'street' : m.go[0])) say('is in ' + place);
      const f = G.sceneFlags, crew = team.every((id) => f['with_' + id]);
      if (place !== 'office' && !crew) say('another crew');
      if (place === 'hall') {
        const gone = ['baza', 'pietro', 'piwnica'].filter((q) => f['gone_' + q]).length, seen = G.crew.filter((q) => q.visible);
        if (seen.length !== 3 - gone && f.entrance) say(`${seen.length} people, ${gone} gone`);
        for (const q of seen) if (!Number.isFinite(q.x) || G.level.isSolid(q.f, Math.floor(q.x), Math.floor(q.z))) say(`${q.who} stands in a wall`);
        if (G.dark > 0.01) say('dark');
      }
      if (place === 'street' && G.dark > 0.99) G.tick(1);
    };
    const play = (seconds) => { for (let t = 0; t < seconds; t += 0.25) { G.tick(0.25); if (G.choice) G.choose((n + c) % G.choice.length); if (G.radio.state === 'signal') G.pickUp(); if (G.ended) G.stay(); } if (G.state !== 'play') bad.push('state ' + G.state); };
    M.go('12'); M.close?.();
    // his crew: as if picked on the screen
    M.open('choices'); for (let i = 0; i < 4 && (M.known.team || []).join() !== team.join(); i++) document.querySelector('#tester .rows button').onclick({ timeStamp: 1e9, currentTarget: null });
    if ((M.known.team || []).join() !== team.join()) bad.push('the crew cannot be picked');
    document.querySelector('#tester .bar button').onclick({ timeStamp: 1e9 }); M.close();
    for (const m of list) { check(m, 'forward'); play(20); }
    for (const m of [...list].reverse().filter((_, i) => i % 3 === c % 3)) { check(m, 'back'); check(m, 'twice'); play(3); }
    return { bad, slow: Math.round(slow), n };
  }, { list: MOMENTS, team, c });
  ok(!r.bad.length, `${team.join(', ')}: ${r.n} jumps forward, back and twice: the right place, task and crew, nothing left of the scene before, 20 s of play after each${r.bad.length ? ' — ' + r.bad.slice(0, 10).join('; ') : ''}`);
  ok(r.slow < 2000, `a jump in the hotel takes at most ${r.slow} ms`);
  await noErrors(p);
}));
suite('moments places', async () => { // saved in the middle of a scene: back at the same step; the cassette of the player stays as it is
  const p = await open('moments-places', 844, 390, true);
  await startGame(p, true, false, true);
  const r = await p.evaluate(() => {
    const G = window.__game, M = G.tester, bad = []; let n = 0, slow = 0;
    G.debugPanel(false); G.pause(true); G.toHotel(); G.tick(3); G.save(1);
    const tapes = () => JSON.stringify([1, 2, 3].map((k) => localStorage.getItem('noc-otwarcia.tape.' + k)).concat(localStorage.getItem('noc-otwarcia.playing'))), at = G.pos(); let before;
    const look = () => { const s = G.snapshot().scenes, f = { ...s.flags }; for (const k in f) if (f[k] == null || k.startsWith('sees_') || k === 'sitting' || k === 'balloon_due') delete f[k]; return { scene: s.current, step: G.marks()?.count, last: G.marks()?.last, aired: G.marks()?.aired, picks: JSON.stringify(G.marks()?.picks), task: G.task?.id, choice: G.choice?.join(), flags: JSON.stringify(Object.entries(f).sort()) }; };
    for (const m of ['1', '3', '5', '8', '9', '10', '11', '13', '14', '17', '23', '24', '25', '29', '30', '34', '40', '44', '45']) for (const wait of [2, 7, 12]) {
      M.go(m); before ??= tapes(); /* the first jump keeps what has been played */ for (let t = 0; t < wait; t += 0.25) { G.tick(0.25); if (G.choice && t % 2 < 0.3) G.choose(n % 2); }
      if (!G.scene) continue;
      const a = look(); M.save(); M.go(n % 2 ? '45' : '3'); G.tick(0.6);
      const t0 = performance.now(); M.back(0); slow = Math.max(slow, performance.now() - t0);
      const b = look(), diff = Object.keys(a).filter((k) => a[k] !== b[k] && !(k === 'step' && Math.abs(a[k] - b[k]) < 3)); n++;
      if (diff.length) bad.push(`${m} +${wait} ${a.scene}#${a.step}: ${diff.map((k) => `${k} ${a[k]} → ${b[k]}`.slice(0, 160)).join(', ')}`);
      G.tick(5); if (G.state !== 'play') bad.push(`${m}: ${G.state}`);
    }
    // jumps in the middle of a telephone call, at the monitor, with the newspaper in the hands, in front of a choice
    M.go('3'); for (let i = 0; i < 60 && !G.choice; i++) { G.tick(0.25); if (document.querySelector('#choices [data-hand]')) G.action('hand'); } M.go('16'); G.tick(1); if (G.office || G.subtitle.includes('kurtce')) bad.push('the call goes on');
    G.sit(); G.tick(1); M.go('22'); G.tick(0.5); if (G.monitor.sitting || document.body.classList.contains('sitting')) bad.push('sits at the monitor');
    const kept = tapes() === before, slot = G.slot, places = M.places.length;
    M.open('moments'); const home = [...document.querySelectorAll('#tester button')].find((b) => /kasety 1/.test(b.textContent)); home?.onclick({ timeStamp: 1e9 });
    return { bad, n, slow: Math.round(slow), kept, slot, places, home: G.slot, hall: G.zone(), there: Math.hypot(G.pos().x - at.x, G.pos().z - at.z) };
  });
  ok(!r.bad.length && r.n > 35, `${r.n} places saved in the middle of a scene: back at the same step, with the same flags and the same task${r.bad.length ? ' — ' + r.bad.slice(0, 8).join('; ') : ''}`);
  ok(r.slow < 2000, `the way back takes at most ${r.slow} ms`);
  ok(r.kept && r.slot === 'test' && r.places === 10, `the cassettes of the player and "Kontynuuj" are as before the jumps, the last ten places are kept (${JSON.stringify([r.kept, r.slot, r.places])})`);
  ok(r.home === 1 && r.hall && r.there < 0.1, `…and one button leads back to the player's own cassette (${r.home}, ${r.hall})`);
  await noErrors(p);
});
suite('notes', async () => {
  const p = await open('notes', 844, 390, true);
  await startGame(p, true, false, true);
  await p.evaluate(() => { const G = window.__game; G.debugPanel(false); G.pause(true); G.tester.go('13'); G.tick(9); });
  const at = await p.evaluate(() => ({ scene: window.__game.scene, x: window.__game.pos().x }));
  await p.keyboard.press('n'); await p.keyboard.type('Magda mówi za cicho, wróć do „mzn” 1'); await p.keyboard.press('Enter');
  await p.evaluate(() => { const G = window.__game; G.tester.go('2'); G.tick(1); G.tester.open('note'); }); await p.keyboard.type('szef'); await p.keyboard.press('Escape'); // thrown away
  await p.keyboard.press('n'); await p.keyboard.type('Szef za głośno'); await p.keyboard.press('Shift+Enter'); await p.keyboard.type('druga linia'); await p.keyboard.press('Enter');
  const a = await p.evaluate(() => { const G = window.__game; return { state: G.state, n: G.tester.notes.length, text: G.tester.text(), moved: G.scene }; });
  ok(a.state === 'play' && a.n === 2 && /2\. Szef wchodzi \(Biuro\)\n- Szef za głośno\ndruga linia\n {2}\[office_boss · Biuro · [^\]]*v0\.\d+/.test(a.text) && a.text.indexOf('2. Szef') < a.text.indexOf('13. Torba'), `notes: typing does not steer the game, Enter keeps, Esc throws away, the copy is grouped by moments (${JSON.stringify(a.text).slice(0, 260)})`);
  // after closing the page they are still there; back to the exact place
  await p.reload(); await p.waitForFunction(() => window.__game?.ready);
  await p.tap('#menu [data-go=slots-new]'); await p.tap('[data-slot="2"]'); await p.tap('#menu [data-go=play]'); await p.waitForFunction(() => window.__game.state === 'play');
  await p.evaluate(() => { const G = window.__game; G.debugPanel(false); G.pause(true); G.tester.open('notes'); }); await p.waitForTimeout(400);
  await p.screenshot({ path: 'screenshots/phone-80-notes.png' });
  await p.tap('#tester .item:last-child button:text-is("Wróć tutaj")');
  const b = await p.evaluate(() => ({ scene: window.__game.scene, x: window.__game.pos().x, here: window.__game.tester.here().n, state: window.__game.state }));
  ok(b.scene === at.scene && Math.abs(b.x - at.x) < 0.1 && b.here === '13' && b.state === 'play', `notes live longer than the page, and "Wróć tutaj" leads to the exact place (${JSON.stringify([at, b])})`);
  // a note from another version of the game: like a cassette; with a state that means nothing any more: the moment with its number
  const c = await p.evaluate(() => {
    const G = window.__game, k = 'noc-otwarcia.notes', l = JSON.parse(localStorage.getItem(k)), M = G.tester, res = [];
    M.notes[0].v = 'v0.1'; M.open('notes'); [...document.querySelectorAll('#tester .item:last-child button')].find((x) => x.textContent === 'Wróć tutaj').onclick({ timeStamp: 1e9 }); G.tick(0.5); res.push(M.here().n, G.scene);
    M.notes[0].tape = { version: 99, data: { nonsense: true } }; M.open('notes'); [...document.querySelectorAll('#tester .item:last-child button')].find((x) => x.textContent === 'Wróć tutaj').onclick({ timeStamp: 1e9 }); G.tick(0.5); res.push(M.here().n, G.zone(), G.state);
    return [l.length, ...res];
  });
  ok(c[1] === '13' && c[2] === at.scene && c[3] === '13' && c[4] === 'Hol' && c[5] === 'play', `a note from another version leads to the same scene, a broken one to its moment (${JSON.stringify(c)})`);
  // the storage of the browser is full: the text of the notes is what stays
  const d = await p.evaluate(() => {
    const G = window.__game, M = G.tester; let fill = 'x'.repeat(200000), k = 0;
    try { for (;;) localStorage.setItem('fill' + k++, fill); } catch {} fill = 'x'.repeat(500); try { for (;;) localStorage.setItem('fill' + k++, fill); } catch {}
    for (let i = 0; i < 3; i++) { M.go('15'); G.tick(1); M.open('note'); document.querySelector('#tester textarea').value = 'pełna ' + i; document.querySelector('#tester .bar button').onclick({ timeStamp: 1e9 }); }
    const kept = JSON.parse(localStorage.getItem('noc-otwarcia.notes')).map((x) => x.text), said = document.getElementById('msg').textContent, inMemory = M.notes.length;
    M.go('17'); G.tick(3); const state = G.state;
    for (let i = 0; i < k; i++) localStorage.removeItem('fill' + i);
    return { kept, said, inMemory, state };
  });
  ok(d.inMemory === 5 && d.state === 'play' && (d.kept.includes('pełna 2') || /pełna/.test(d.said)), `full storage: the game goes on, the notes are kept or he is told (${JSON.stringify(d)})`);
  await p.evaluate(() => { const G = window.__game; G.tester.open('notes'); const b = document.querySelector('#tester .item .acts button:last-child'); b.onclick({ timeStamp: 1e9, currentTarget: b }); b.onclick({ timeStamp: 1e9, currentTarget: b }); });
  ok(await p.evaluate(() => window.__game.tester.notes.length) === 4, 'a note goes away after a second tap on "Usuń"');
  // the screens: every button big enough, nothing over the edge
  for (const [w, h] of [[667, 375], [844, 390], [932, 430]]) {
    await p.setViewportSize({ width: w, height: h });
    const small = await p.evaluate((pages) => pages.flatMap((page) => { const G = window.__game; G.tester.close(); G.tester.open(page); const box = document.getElementById('tester'); return [...(box.scrollWidth > innerWidth ? [page + ' is too wide'] : []), ...[...box.querySelectorAll('button, input, textarea')].filter((b) => b.getBoundingClientRect().height < 47.5).map((b) => `${page}: ${b.textContent}`)]; }), ['moments', 'note', 'notes', 'choices']);
    ok(!small.length, `${w}×${h}: the buttons of the tester are at least 48 px high${small.length ? ' — ' + small.slice(0, 5).join('; ') : ''}`);
  }
  await noErrors(p);
  // a player sees none of it; the switch in the settings brings it, and the phone remembers
  const q = await open('no-tester', 844, 390, true, ''), tap = (s) => q.tap(s);
  await tap('#menu [data-go=slots-new]'); await tap('[data-slot="1"]'); await tap('#menu [data-go=play]'); await q.waitForSelector('#top:not([hidden])', { timeout: 120000 });
  await q.keyboard.press('m'); await q.keyboard.press('n'); await q.keyboard.press('z'); await q.waitForTimeout(200);
  const hidden = await q.evaluate(() => document.getElementById('tester').hidden && !document.getElementById('msg').textContent);
  await tap('#btn-pause'); const pair = await q.isVisible('#pause .pair');
  await tap('#pause [data-go="settings"]'); await q.evaluate(() => { const i = document.querySelector('#pause [data-set="tester"]'); i.value = 1; i.dispatchEvent(new Event('input', { bubbles: true })); }); await tap('#pause [data-page="settings"] [data-go="main"]');
  const now = await q.isVisible('#pause .pair'); await tap('#pause [data-go="moments"]'); await q.waitForTimeout(400); const open1 = await q.isVisible('#tester input');
  await q.fill('#tester input', 'wroc 7'); await q.keyboard.press('Enter'); await q.waitForFunction(() => document.body.classList.contains('street'), null, { timeout: 120000 }); // the hotel and the street are still being built: a cassette winds first
  const kept = await q.evaluate(() => JSON.parse(localStorage.getItem('noc-otwarcia.settings')).tester);
  ok(hidden && !pair && now && open1 && kept === 1, `without "Tryb testera" there are no moments and no notes, M, N and Z do nothing; with it they are in the pause (${JSON.stringify([hidden, pair, now, open1, kept])})`);
  await noErrors(q);
});

// ---------- Global ----------
const AT_ONCE = +process.env.AT_ONCE || (process.env.CHROME_PATH ? 2 : 4), only = process.argv.slice(2), waiting = suites.filter((s) => !only.length || only.includes(s.name));
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let s; (s = waiting.shift());) {
    const t0 = Date.now();
    await s.fn().catch((e) => ok(false, `${s.name}: ${e.stack}`));
    console.log(`     suite "${s.name}": ${Math.round((Date.now() - t0) / 1000)} s`);
  }
}));
ok((maxCalls > 0 || only.length) && maxCalls < 100, `draw calls under budget (max ${maxCalls} < 100)`);

await Promise.race([browser.close(), new Promise((r) => setTimeout(r, 3000))]); // sometimes hangs for a minute on Windows; Playwright stops its browser on exit anyway
server.httpServer.close();
console.log(failures ? `\n${failures} check(s) FAILED` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
