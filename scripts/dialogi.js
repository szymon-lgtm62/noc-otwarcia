// npm run dialogi          writes docs/DIALOGI.md: everything that is said in the game, in the order of the game, for somebody who does not touch code
// npm run dialogi:wczytaj  brings the changed texts back into src/content/pl.js: all of them, or (one mistake is enough) none
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseAst } from 'vite';
import { SCENES, RADIO } from '../src/content/scenes.js';
import { OPISY, RADIA } from './dialogi-opisy.js';

const HERE = new URL('..', import.meta.url), TEXTS = new URL('src/content/pl.js', HERE), FILE = new URL('docs/DIALOGI.md', HERE);
// How long a text may be, so that it fits on a phone with the largest subtitles (checked in scripts/check.js: suite "dialogues")
export const LIMIT = { say: 120, choice: 48, hand: 24 };

// ---------- where every text is in pl.js: { path: { text, start, end } }; a text that is used in two places is one text (alias) ----------
export function locate(source) {
  const top = {}, out = {}, seen = new Map();
  let root;
  for (const n of parseAst(source).body) { const d = n.declaration || n; if (d.type === 'VariableDeclaration') for (const v of d.declarations) { top[v.id.name] = v.init; if (v.id.name === 'PL') root = v.init; } }
  const prop = (o, name) => o.properties.find((p) => (p.key?.name ?? p.key?.value) === name)?.value;
  const walk = (node, path) => {
    if (node.type === 'Identifier') node = top[node.name];
    if (node?.type === 'ObjectExpression') { for (const p of node.properties) { if (p.type === 'SpreadElement') walk(p.argument, path); else walk(p.value, [...path, p.key.name ?? p.key.value]); } return; }
    if (node?.type !== 'Literal' || typeof node.value !== 'string') throw new Error(`pl.js: ${path.join('.')} nie jest zwykłym tekstem w cudzysłowie`);
    const id = path.join('.'), first = seen.get(node.start); if (!first) seen.set(node.start, id);
    out[id] = { text: node.value, start: node.start, end: node.end, alias: first };
  };
  walk(prop(root, 'scenes'), []); walk(prop(root, 'radio'), ['radio']);
  return out;
}

// ---------- the file ----------
const NAME = { ty: 'TY (NOWAK)', nowak: 'TY (NOWAK)', boss: 'SZEF', wife: 'ŻONA', radio: 'RADIO', child: 'DZIECKO', ewa: 'EWA', magda: 'MAGDA', tomek: 'TOMEK', zbyszek: 'ZBYSZEK', pawel: 'PAWEŁ', baza: 'OSOBA W BAZIE', piwnica: 'OSOBA OD PIWNICY', pietro: 'OSOBA OD PIĘTRA', same: 'TA SAMA OSOBA' };
const PERSON = { ewa: ['Ewa', 'Ewy'], magda: ['Magda', 'Magdy'], tomek: ['Tomek', 'Tomka'], zbyszek: ['Zbyszek', 'Zbyszka'] };
const WHEN = {
  'tomek=forced': 'gdy Tomek usłyszał o etatach', 'fake_signs=true': 'gdy ekipa namalowała znak', 'fake_signs=false': 'gdy ekipa nie malowała', 'heard=insist': 'gdy gracz upierał się przy melodii', 'heard=doubt': 'gdy gracz przyznał rację rurom',
  'entry=A': 'gdy weszli przez bramę', 'entry=B': 'gdy weszli przez siatkę', 'entry=C': 'gdy weszli od dostaw', 'told_prints=false': 'gdy gracz nie powiedział o śladach', 'mate_in=true': 'gdy ktoś jest obok', 'mate_in=undefined': 'gdy gracz jest sam',
  'paper=boss': 'gdy gracz obwinił szefa o gazetę', 'paper=nobody': 'gdy gracz powiedział, że to nikt z nich', 'turn_back=promise': 'gdy obiecał „godzina i nas nie ma”', 'turn_back=honest': 'gdy przyznał, że boi się o pracę', 'turn_back=human': 'gdy powiedział, że też wolałby do domu',
  'ewa_child=your_idea': 'gdy gracz kazał jej wziąć synka ze sobą', 'cry_passed=undefined': null, 'room_dolls=undefined': null, 'asked_zbyszek=false': 'gdy gracz go o to nie zapytał', 'asked_zbyszek=true': 'gdy gracz go o to zapytał', 'blame=lost': 'gdy gracz nie uwierzył tej osobie w dziecko na korytarzu', 'blame=mate': 'gdy gracz nie uwierzył mówiącemu w dziecko na korytarzu',
  'fell=undefined': null, 'trust_magda=doubt': 'gdy gracz spytał przez telefon „Dasz radę?”', 'wife_call=ignored': 'gdy gracz nie odebrał telefonu żony', 'answered=undefined': null,
};
const when = (flags) => Object.entries(flags || {}).map(([k, v]) => {
  const known = WHEN[`${k}=${v}`]; if (known !== undefined) return known;
  let m; if ((m = k.match(/^with_(\w+)$/))) return v ? `gdy jest ${PERSON[m[1]][0]}` : `gdy nie ma ${PERSON[m[1]][1]}`;
  if (k === 'hurt') return `gdy skaleczenie ma ${PERSON[v][0]}`; if (k === 'lost') return `gdy w windzie znikła osoba, którą jest ${PERSON[v][0]}`; if (k === 'seer') return `gdy dziecko widzi ${PERSON[v][0]}`;
  if (v === undefined) return null; // only: has not happened yet
  throw new Error(`dialogi.js: brak opisu warunku ${k}=${v} (WHEN)`);
}).filter(Boolean).join(', ');

const HEAD = `# Dialogi gry

Tu są wszystkie kwestie, wybory i napisy przy ✋, scena po scenie, w kolejności z gry. Zmieniaj tylko słowa między dwukropkiem a nawiasem kwadratowym na końcu linii. Nawiasu kwadratowego, na przykład \`[office_boss.bars]\`, nie ruszaj i nie usuwaj całych linii, bo po nim gra poznaje, gdzie wstawić tekst. Słowa w klamrach, na przykład \`{pietro kogo}\`, gra zamienia na imię (kto? \`{pietro}\`, kogo? \`{pietro kogo}\`, z kim? \`{pietro kim}\`, zawołanie \`{pietro o}\`, a \`{pietro go|ją}\` wybiera słowo dla mężczyzny albo kobiety). Gdy skończysz, zapisz plik i uruchom \`npm run dialogi:wczytaj\`: jeśli coś jest nie tak, dostaniesz numer linii i nic się nie zmieni, a kwestia może mieć najwyżej ${LIMIT.say} znaków, wybór ${LIMIT.choice}, a napis przy ✋ ${LIMIT.hand}.
`;
export function render(at) {
  const out = [HEAD], done = new Set(), kinds = {};
  const line = (depth, label, id, kind) => {
    const t = at[id]; if (!t) throw new Error(`brak tekstu ${id}`);
    const own = t.alias || id; kinds[own] ??= kind;
    if (done.has(own)) { out.push(`${'  '.repeat(depth)}- ${label}: (ta sama kwestia co wyżej, „${t.text}”)`); return; }
    done.add(own); out.push(`${'  '.repeat(depth)}- ${label}: ${t.text} [${own}]`);
  };
  // a text for everybody, or one for each person
  const said = (depth, who, cond, id, kind = 'say') => {
    const many = Object.keys(at).filter((k) => k.startsWith(id + '.')), c = cond ? ` (${cond})` : '', list = Array.isArray(who) ? who : [who], label = list.map((w) => NAME[w]).join(' albo ');
    if (at[id]) return line(depth, label + c, id, kind);
    const people = list.every((w) => PERSON[w]) ? many.filter((k) => list.includes(k.slice(id.length + 1))) : many;
    if (people.every((k) => done.has(at[k].alias || k))) { out.push(`${'  '.repeat(depth)}- ${label}${c}: (te same kwestie co wyżej)`); return; }
    if (people.length === 1) return line(depth, NAME[people[0].slice(id.length + 1)] + c, people[0], kind);
    out.push(`${'  '.repeat(depth)}- ${label}${c}, każdy po swojemu:`);
    for (const k of people) line(depth + 1, NAME[k.slice(id.length + 1)], k, kind);
  };
  const steps = (id, list, depth) => {
    for (const s of list || []) {
      const c = s.say || s.hand || s.choose ? when(s.if) : '';
      if (s.say) said(depth, s.say, [c, s.radio ? 'z bliska albo przez radio' : s.voice === 'phone' ? 'w słuchawce' : s.voice === 'wall' ? 'zza ściany' : ''].filter(Boolean).join(', '), `${id}.${s.line}`);
      if (s.hand && at[`${id}.${s.label}`]) line(depth, 'PRZYCISK ✋' + (c ? ` (${c})` : ''), `${id}.${s.label}`, 'hand');
      if (s.choose) {
        const mine = s.choose.filter((o) => o.text); if (!mine.length) { out.push(`${'  '.repeat(depth)}- GRACZ WYBIERA OSOBĘ, a ona odpowiada:`); for (const o of s.choose) steps(id, o.then, depth + 1); continue; }
        out.push(`${'  '.repeat(depth)}- GRACZ WYBIERA:`);
        s.choose.forEach((o, i) => { line(depth + 1, `wybór ${i + 1}`, `${id}.${o.text}`, 'choice'); steps(id, o.then, depth + 2); if (o.next) out.push(`${'  '.repeat(depth + 2)}- (dalej: scena \`${o.next}\`)`); });
      }
    }
  };
  let n = 0;
  for (const s of SCENES) {
    const mine = Object.keys(at).filter((k) => k.startsWith(s.id + '.')); if (!mine.length) continue;
    const [where, what] = OPISY[s.id] || [s.place, '']; if (!OPISY[s.id]) throw new Error(`dialogi-opisy.js: brak opisu sceny ${s.id}`);
    out.push(`\n## ${++n}. ${where} (\`${s.id}\`)\n\nCo się dzieje: ${what}\n`);
    if (s.trigger?.label && at[`${s.id}.${s.trigger.label}`]) line(0, 'PRZYCISK ✋', `${s.id}.${s.trigger.label}`, 'hand');
    steps(s.id, s.steps, 0);
    for (const k of mine) if (!done.has(at[k].alias || k)) line(0, NAME[k.split('.')[2]] || 'INNY NAPIS W TEJ SCENIE', k, 'say');
  }
  out.push('\n## Krótkofalówka: rozmowy poza scenami\n');
  for (const [id, m] of Object.entries(RADIO)) {
    out.push(`\n### ${RADIA[id]} (\`${id}\`)\n`);
    for (const [who, k] of m.lines) said(0, who, '', `radio.${id}.${k}`);
    if (m.replies) { out.push('- GRACZ ODPOWIADA:'); m.replies.forEach((r, i) => { line(1, `wybór ${i + 1}`, `radio.${id}.${r.text}`, 'choice'); for (const [who, k] of r.then || []) said(2, who, '', `radio.${id}.${k}`); }); }
  }
  const rest = Object.keys(at).filter((k) => !at[k].alias && !done.has(k));
  if (rest.length) { out.push('\n## Pozostałe napisy\n'); for (const k of rest) line(0, 'NAPIS', k, k.startsWith('radio.') ? 'choice' : 'say'); }
  return { text: out.join('\n') + '\n', kinds };
}

// ---------- and back: { changes: { id: text }, errors: ['Linia 12: …'], notes } ----------
const ROLES = ['baza', 'piwnica', 'pietro'], FORMS = ['kto', 'kogo', 'kim', 'o'];
export function read(text, at) {
  const errors = [], notes = [], changes = {}, where = {}, { kinds } = render(at), wrong = (n, m) => errors.push(`Linia ${n}: ${m}`);
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1, l = raw.trimEnd(), item = /^\s*[-*] /.test(l), tag = l.match(/\[([\w.]+)\]$/);
    if (!tag) {
      if (item && !/:$/.test(l) && !/^\s*[-*] \(dalej: /.test(l) && !/: \((ta sama kwestia|te same kwestie) co wyżej/.test(l)) wrong(n, `na końcu brakuje znacznika w nawiasie kwadratowym (albo coś stoi za nim, albo kwestia ma dwie linie): „${l.trim().slice(0, 60)}”`);
      else if (!item && l && /\[[\w.]*$|^[\w.]+\]$/.test(l)) wrong(n, 'znacznik w nawiasie kwadratowym jest przerwany');
      else if (!item && l && where.last && where.last === n - 1) wrong(n, `ta linia nie należy do żadnej kwestii (kwestia musi być w jednej linii): „${l.trim().slice(0, 60)}”`);
      return;
    }
    const id = tag[1], old = at[id];
    if (!item) return wrong(n, 'linia z kwestią musi się zaczynać od myślnika i spacji');
    if (!old || old.alias) return wrong(n, `nie ma takiego znacznika w grze: [${id}]`);
    if (where[id]) return wrong(n, `znacznik [${id}] jest drugi raz (pierwszy raz w linii ${where[id]})`);
    where[id] = n; where.last = n;
    const body = l.slice(0, tag.index), cut = body.indexOf(':');
    if (cut < 0) return wrong(n, 'brakuje dwukropka po tym, kto mówi');
    const t = body.slice(cut + 1).trim(), kind = kinds[id], max = LIMIT[kind];
    if (!t) return wrong(n, `kwestia jest pusta [${id}]`);
    if (t === old.text) return;
    if (/[<>\\`]/.test(t)) return wrong(n, 'znaków < > \\ ` nie można używać');
    if (t.replace(/\{[^{}]*\}/g, '').match(/[{}]/)) return wrong(n, 'klamra { } nie jest zamknięta albo otwarta');
    for (const m of t.match(/\{[^{}]*\}/g) || []) {
      const [, role, form] = m.match(/^\{(\S+)(?: (.+))?\}$/) || [];
      if (!ROLES.includes(role) || (form && !FORMS.includes(form) && !/^[^|]+\|[^|]+$/.test(form))) return wrong(n, `nie znam ${m}. Dobre są na przykład {pietro}, {pietro kogo}, {baza kim}, {piwnica o}, {pietro go|ją}`);
    }
    const long = t.replace(/\{[^{}|]*\}/g, 'Zbyszek').replace(/\{\S+ ([^|]+)\|([^}]+)\}/g, (_, a, b) => (a.length > b.length ? a : b)).length;
    if (long > max) return wrong(n, `za długie na telefon: ${long} znaków, a mieści się ${max} (skróć o ${long - max})`);
    if ((old.text.match(/\{/g) || []).length > (t.match(/\{/g) || []).length) notes.push(`Linia ${n}: w tej kwestii było imię w klamrach (${old.text.match(/\{[^}]*\}/)[0]}), a teraz go nie ma. Może tak być, ale sprawdź.`);
    changes[id] = t;
  });
  for (const id in at) if (!at[id].alias && !where[id]) errors.push(`Brakuje kwestii [${id}]: „${at[id].text.slice(0, 60)}”. Dopisz ją z powrotem albo zrób plik od nowa.`);
  return { changes, errors, notes };
}
export function apply(source, at, changes) {
  for (const id of Object.keys(changes).sort((a, b) => at[b].start - at[a].start)) source = source.slice(0, at[id].start) + `'${changes[id].replace(/'/g, "\\'")}'` + source.slice(at[id].end);
  const now = locate(source); // read again: exactly what was asked for has changed, and nothing else
  for (const id in at) if (now[id]?.text !== (changes[at[id].alias || id] ?? at[id].text)) throw new Error(`kontrola: ${id}`);
  return source;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = readFileSync(TEXTS, 'utf8'), at = locate(source);
  if (process.argv[2] !== 'wczytaj') {
    let old = null; try { old = readFileSync(FILE, 'utf8'); } catch {}
    const mine = old && read(old, at);
    if (mine && !process.argv.includes('--od-nowa') && (mine.errors.length || Object.keys(mine.changes).length)) { console.log('W docs/DIALOGI.md są zmiany, których gra jeszcze nie ma. Nic nie nadpisuję.\nNajpierw: npm run dialogi:wczytaj\nAlbo, żeby je porzucić: npm run dialogi -- --od-nowa'); process.exit(1); }
    writeFileSync(FILE, render(at).text); console.log(`Gotowe: docs/DIALOGI.md (${Object.values(at).filter((t) => !t.alias).length} kwestii)`);
  } else {
    let text; try { text = readFileSync(FILE, 'utf8'); } catch { console.log('Nie ma pliku docs/DIALOGI.md. Zrób go: npm run dialogi'); process.exit(1); }
    const { changes, errors, notes } = read(text, at), n = Object.keys(changes).length;
    if (errors.length) { console.log(`Nic nie zmieniłem w grze. Do poprawienia (${errors.length}):\n\n${errors.slice(0, 40).join('\n')}${errors.length > 40 ? '\n…' : ''}`); process.exit(1); }
    if (n) { const now = apply(source, at, changes); writeFileSync(TEXTS, now); writeFileSync(FILE, render(locate(now)).text); }
    console.log([...notes, n ? `Gotowe. Zmienione kwestie: ${n}` : 'Żadna kwestia się nie zmieniła.', ...Object.entries(changes).map(([id, t]) => `  [${id}] ${t}`)].join('\n'));
  }
}
