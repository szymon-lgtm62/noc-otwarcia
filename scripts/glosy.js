// npm run glosy   writes docs/glosy/<person>.csv (what everybody has to record) and docs/glosy/RAPORT.md (what there is, what is missing, what is wrong)
// The column "jak powiedzieć" belongs to whoever writes it: it is read from the old files first and stays.
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PL } from '../src/content/pl.js';
import { SCENES, RADIO } from '../src/content/scenes.js';
import { PEOPLE } from '../src/content/people.js';
import { calling, lineFor, named, ROLES } from '../src/cast.js';
import { OPISY, RADIA } from './dialogi-opisy.js';

const HERE = new URL('..', import.meta.url), VOICE = new URL('public/assets/voice/', HERE), OUT = new URL('docs/glosy/', HERE), DONE = new URL('nagrane.json', OUT);
export const WHO = { nowak: 'Nowak (gracz)', boss: 'Szef', wife: 'Żona', radio: 'Radio', child: 'Dziecko', ewa: 'Ewa', magda: 'Magda', tomek: 'Tomek', zbyszek: 'Zbyszek', pawel: 'Paweł' };
// What a good file is. level = how loud the speech itself is (dB, the loud parts of it), peak = above this it distorts
export const GOOD = { level: [-26, -10], peak: -0.3, silence: 0.6, kb: 600, seconds: [0.2, 15] };
const HEAD = ['id', 'tekst', 'jak powiedzieć', 'gdzie to słychać'], TYPE = /\.(mp3|m4a|wav)$/i;

// ---------- every line that can be heard: [{ id, who, text, where }] with each crew, each division of the work and each name in it ----------
export function lines() {
  const out = new Map(), crews = [['ewa', 'magda', 'tomek'], ['ewa', 'magda', 'zbyszek'], ['ewa', 'tomek', 'zbyszek'], ['magda', 'tomek', 'zbyszek']];
  const nights = crews.flatMap((t) => [undefined, ...t].map((cellar) => ({ team: t, flags: { ...Object.fromEntries(t.map((p) => [`with_${p}`, true])), cellar } })));
  const add = (who, id, text, where) => { if (text && !/^\(.*\)$/.test(text) && !out.has(id)) out.set(id, { id, who, text, where }); }; // (odkłada słuchawkę) is only a subtitle
  const how = (s, prologue) => (s.voice === 'phone' ? 'w słuchawce telefonu' : s.voice === 'set' ? 'z radia na biurku' : s.voice === 'wall' ? 'zza ściany' : s.voice === 'hall' ? 'z daleka, w dużym pomieszczeniu' : s.radio ? 'przez krótkofalówkę albo z bliska' : prologue ? 'z bliska' : 'z bliska (przez krótkofalówkę, gdy gracz odszedł)');
  for (const s of SCENES) {
    const steps = (list) => (list || []).flatMap((x) => [x, ...(x.choose || []).flatMap((o) => steps(o.then))]), office = s.id.startsWith('office_');
    for (const st of steps(s.steps)) {
      if (!st.say || st.say === 'ty') continue;
      const words = PL.scenes[s.id]?.[st.line] ?? st.line, where = `${(OPISY[s.id] || [s.place])[0]}, ${how(st, office || /^(street|fence|arrive)/.test(s.id))}`, base = `${s.id}_${st.line}`, any = Array.isArray(st.say) || st.say === 'same';
      for (const { team, flags } of office ? [nights[0]] : nights) {
        if (Object.entries(st.if || {}).some(([k, v]) => k.startsWith('with_') && !!flags[k] !== !!v)) continue;
        for (const name of any ? (st.say === 'same' ? team : st.say.filter((p) => team.includes(p))) : [st.say]) {
          if (PEOPLE[name] && !office && !team.includes(name)) continue;
          const id = any ? `${base}_${name}` : base, l = office || name === 'nowak' ? { who: name, text: words, id } : lineFor(flags, name, words, id);
          if (l && typeof l.text === 'string') add(l.who, calling(l.id, l.text, flags), named(l.text, flags), where);
        }
      }
    }
  }
  for (const [id, m] of Object.entries(RADIO)) for (const [who, key] of [...m.lines, ...(m.replies || []).flatMap((o) => o.then || [])]) for (const { flags } of nights) {
    const l = lineFor(flags, who, PL.radio[id][key], `${id}_${key}`); if (l) add(l.who, l.id, l.text, `${RADIA[id]}, przez krótkofalówkę`);
  }
  return [...out.values()];
}

// ---------- the tables: for a Polish Excel (semicolons, UTF-8 with a mark at the beginning); one that Excel has saved in its own encoding is read too ----------
const cell = (t) => (/[";\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t);
export const csv = (rows) => '\uFEFF' + [HEAD, ...rows].map((r) => r.map((t) => cell(t || '')).join(';')).join('\r\n') + '\r\n';
export function parse(bytes) {
  let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { t = new TextDecoder('windows-1250').decode(bytes); }
  t = t.replace(/^\uFEFF/, ''); const by = t.split('\n')[0].includes(';') ? ';' : t.split('\n')[0].includes('\t') ? '\t' : ',', rows = [[]]; let cur = '', open = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (open) { if (c !== '"') cur += c; else if (t[i + 1] === '"') { cur += '"'; i++; } else open = false; } else if (c === '"' && !cur) open = true;
    else if (c === by) { rows.at(-1).push(cur); cur = ''; } else if (c === '\n') { rows.at(-1).push(cur.replace(/\r$/, '')); cur = ''; rows.push([]); } else cur += c;
  }
  if (cur || rows.at(-1).length) rows.at(-1).push(cur.replace(/\r$/, ''));
  return rows.slice(1).filter((r) => r[0]);
}

// ---------- what is wrong with a recording; m = what measure() found, null = it cannot be opened ----------
export function judge(m) {
  if (!m) return ['nie da się go otworzyć: zapisz jako MP3'];
  const bad = [], db = (v) => `${Math.round(v)} dB`;
  if (m.seconds < GOOD.seconds[0] || m.level === null) bad.push('jest pusty');
  else {
    if (m.seconds > GOOD.seconds[1]) bad.push(`trwa ${Math.round(m.seconds)} s, za długo jak na jedną kwestię`);
    if (m.level < GOOD.level[0]) bad.push(`za cichy (${db(m.level)}, ma być od ${GOOD.level[0]} do ${GOOD.level[1]})`);
    if (m.level > GOOD.level[1]) bad.push(`za głośny (${db(m.level)}, ma być od ${GOOD.level[0]} do ${GOOD.level[1]})`);
    if (m.peak > GOOD.peak) bad.push('przesterowany: nagraj ciszej');
    if (m.before > GOOD.silence) bad.push(`${m.before.toFixed(1)} s ciszy na początku: przytnij`);
    if (m.after > GOOD.silence * 2) bad.push(`${m.after.toFixed(1)} s ciszy na końcu: przytnij`);
  }
  if (m.kb > GOOD.kb) bad.push(`waży ${Math.round(m.kb)} kB: zapisz jako MP3 mono, 64–96 kb/s`);
  return bad;
}
// the browser of the tests opens them, as the game would: { file: { seconds, level, peak, before, after, kb } | null }
export async function measure(files) {
  if (!files.length) return {};
  const { chromium } = await import('playwright-core'), browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chromium' }), out = {};
  try {
    const page = await browser.newPage();
    for (const [name, bytes] of files) {
      const m = await page.evaluate(async (b64) => {
        try {
          const ctx = new OfflineAudioContext(1, 1, 44100), buf = await ctx.decodeAudioData(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer), d = buf.getChannelData(0), n = Math.round(buf.sampleRate * 0.05), parts = []; let peak = 0;
          for (let i = 0; i < d.length; i += n) { let e = 0, k = 0; for (let j = i; j < Math.min(i + n, d.length); j++, k++) { e += d[j] ** 2; peak = Math.max(peak, Math.abs(d[j])); } parts.push(Math.sqrt(e / k)); }
          const top = Math.max(...parts), said = (v) => v > Math.max(top * 0.06, 0.0015), first = parts.findIndex(said), last = parts.findLastIndex(said), loud = parts.filter((v) => v > top * 0.3), mean = Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / loud.length), db = (v) => 20 * Math.log10(v);
          return { seconds: buf.duration, level: first < 0 ? null : db(mean), peak: db(peak || 1e-9), before: Math.max(0, first) * 0.05, after: (parts.length - 1 - last) * 0.05 };
        } catch { return null; }
      }, bytes.toString('base64'));
      out[name] = m && { ...m, kb: bytes.length / 1024 };
    }
  } finally { await browser.close(); }
  return out;
}

// ---------- the report ----------
// all = lines(), files = names in the folder, found = measure(), before = { id: text it was recorded with }, hints = { id: how to say it }
export function report(all, files, found, before = {}, hints = {}) {
  const known = new Map(all.map((l) => [l.id, l])), has = new Map(), wrong = [];
  for (const f of files) {
    const id = f.replace(TYPE, '');
    if (!TYPE.test(f)) { wrong.push([f, 'zły format: ma być .mp3 (albo .m4a, .wav)']); continue; }
    if (!known.has(id)) { const near = [...known.keys()].find((k) => k.toLowerCase() === id.trim().toLowerCase().replaceAll(' ', '_')); wrong.push([f, near ? `zła nazwa: ma być ${near}${f.match(TYPE)[0].toLowerCase()}` : 'gra nie zna kwestii o takiej nazwie']); continue; }
    if (has.has(id)) wrong.push([f, `ta kwestia ma już plik ${has.get(id)}: zostaw jeden`]); has.set(id, f);
    for (const w of judge(found[f])) wrong.push([f, w]);
    if (before[id] && before[id] !== known.get(id).text) wrong.push([f, `tekst zmienił się po nagraniu. Teraz: „${known.get(id).text}”`]);
  }
  const out = [`# Raport z nagrań\n\nZrobiony przez \`npm run glosy\`. Nie zmieniaj go ręcznie.\n\n**Nagrane: ${has.size} z ${all.length} kwestii.**${wrong.length ? ` **Do poprawy: ${wrong.length}.**` : ''}\n\n| Osoba | Nagrane | Brakuje | Lista |\n|---|---|---|---|`];
  for (const who in WHO) { const mine = all.filter((l) => l.who === who), n = mine.filter((l) => has.has(l.id)).length; if (mine.length) out.push(`| ${WHO[who]} | ${n} | ${mine.length - n} | [${who}.csv](${who}.csv) |`); }
  out.push('\n## Do poprawy\n', ...(wrong.length ? wrong.map(([f, w]) => `- \`${f}\`: ${w}`) : ['Nic.']));
  const mute = all.filter((l) => !hints[l.id]); if (mute.length) out.push(`\n## Bez wskazówki „jak powiedzieć”\n`, ...mute.map((l) => `- \`${l.id}\` (${WHO[l.who]})`));
  out.push('\n## Czego brakuje\n'); let any = false;
  for (const who in WHO) { const left = all.filter((l) => l.who === who && !has.has(l.id)); if (!left.length) continue; any = true; out.push(`\n### ${WHO[who]} (${left.length})\n`, ...left.map((l) => `- \`${l.id}\`: ${l.text}`)); }
  if (!any) out.push('Niczego. Wszystko nagrane.');
  return { text: out.join('\n') + '\n', recorded: has.size, wrong };
}

// How somebody else says the same line, or the same line with another name in it, will do until there is a hint of its own
export function hintFor(hints, id) {
  const base = id.replace(/(-\w+)+$/, ''), line = base.replace(new RegExp(`_(${Object.keys(PEOPLE).join('|')})$`), '');
  return hints[id] || hints[base] || hints[line] || Object.keys(PEOPLE).map((p) => hints[`${line}_${p}`]).find(Boolean) || '';
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const all = lines(), hints = {}; mkdirSync(OUT, { recursive: true }); mkdirSync(VOICE, { recursive: true });
  for (const f of readdirSync(OUT)) if (f.endsWith('.csv')) for (const r of parse(readFileSync(new URL(f, OUT)))) if (r[2]) hints[r[0]] = r[2].trim();
  for (const l of all) { const h = hintFor(hints, l.id); if (h) hints[l.id] = h; }
  const files = readdirSync(VOICE).filter((f) => f !== 'CZYTAJ.txt' && !f.startsWith('.')), before = existsSync(DONE) ? JSON.parse(readFileSync(DONE, 'utf8')) : {};
  const found = await measure(files.filter((f) => TYPE.test(f)).map((f) => [f, readFileSync(new URL(encodeURIComponent(f), VOICE))])), known = new Map(all.map((l) => [l.id, l.text])), now = {};
  for (const f of files) { const id = f.replace(TYPE, ''), at = `${Math.round(statSync(new URL(encodeURIComponent(f), VOICE)).mtimeMs)}`; if (known.has(id)) { const old = before[id]; now[id] = old?.at === at ? old : { at, text: known.get(id) }; } } // a new file: recorded with the text of today
  const r = report(all, files, found, Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v.text])), hints);
  for (const who in WHO) { const rows = all.filter((l) => l.who === who).map((l) => [l.id, l.text, hints[l.id], l.where]); if (!rows.length) continue; try { writeFileSync(new URL(who + '.csv', OUT), csv(rows)); } catch { console.log(`Nie mogę zapisać docs/glosy/${who}.csv. Zamknij go w Excelu i spróbuj jeszcze raz.`); process.exitCode = 1; } }
  writeFileSync(new URL('RAPORT.md', OUT), r.text); if (Object.keys(now).length || existsSync(DONE)) writeFileSync(DONE, JSON.stringify(now, null, 1) + '\n');
  console.log(`Kwestii do nagrania: ${all.length}. Nagrane: ${r.recorded}. Do poprawy: ${r.wrong.length}.`); for (const [f, w] of r.wrong) console.log(`  ${f}: ${w}`);
  console.log('Listy dla każdej osoby: docs/glosy/<osoba>.csv, raport: docs/glosy/RAPORT.md');
}
