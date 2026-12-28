// npm run dialogi          writes docs/DIALOGI.md: everything that is said in the game, in the order of the game, for somebody who does not touch code
// npm run dialogi:wczytaj  brings the changed texts back into src/content/pl.js: all of them, or (one mistake is enough) none
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseAst } from 'vite';
import { SCENES, RADIO } from '../src/content/scenes.js';
import { OPISY, RADIA } from './dialogi-opisy.js';

const HERE = new URL('..', import.meta.url), TEXTS = new URL('src/content/pl.js', HERE), FILE = new URL('docs/DIALOGI.md', HERE);
// How long a text may be, so that it fits on a phone with the largest subtitles (checked in scripts/check.js: suite "dialogues")
export const LIMIT = { say: 120, choice: 40, hand: 24 };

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
const NAME = { ty: 'TY (NOWAK)', nowak: 'TY (NOWAK)', boss: 'SZEF', wife: 'ŻONA', radio: 'RADIO', child: 'DZIECKO', ewa: 'EWA', magda: 'MAGDA', tomek: 'TOMEK', zbyszek: 'ZBYSZEK', pawel: 'PAWEŁ', baza: 'OSOBA W BAZIE', piwnica: 'OSOBA OD PIWNICY', pietro: 'OSOBA OD PIĘTRA', same: 'TA SAMA OSOBA', tester: 'MAGDA albo TOMEK albo ZBYSZEK' };
const PERSON = { ewa: ['Ewa', 'Ewy'], magda: ['Magda', 'Magdy'], tomek: ['Tomek', 'Tomka'], zbyszek: ['Zbyszek', 'Zbyszka'] };
const WHEN = {
  'k4=live': null, 'radio_ok=true': 'gdy gracz odpowiedział przez krótkofalówkę', 'radio_ok=undefined': null,
  'tomek=forced': 'gdy Tomek usłyszał o etatach', 'fake_signs=true': 'gdy ekipa namalowała znak', 'fake_signs=false': 'gdy ekipa nie malowała', 'heard=insist': 'gdy gracz upierał się przy melodii', 'heard=doubt': 'gdy gracz przyznał rację rurom',
  'entry=A': 'gdy weszli przez bramę', 'entry=B': 'gdy weszli przez siatkę', 'entry=C': 'gdy weszli od dostaw', 'told_prints=false': 'gdy gracz nie powiedział o śladach', 'told_prints=true': 'gdy gracz powiedział o śladach', 'curtains=shut': null, 'mate_in=true': 'gdy ktoś jest obok', 'mate_in=undefined': 'gdy gracz jest sam',
  'paper=boss': 'gdy gracz obwinił szefa o gazetę', 'paper=nobody': 'gdy gracz powiedział, że to nikt z nich', 'turn_back=promise': 'gdy obiecał „godzina i nas nie ma”', 'turn_back=honest': 'gdy przyznał, że boi się o pracę', 'turn_back=human': 'gdy powiedział, że też wolałby do domu',
  'ewa_child=your_idea': 'gdy gracz kazał jej wziąć synka ze sobą', 'cry_passed=undefined': null, 'room_dolls=undefined': null, 'asked_zbyszek=false': 'gdy gracz spytał przez telefon „Jesteś trzeźwy?”', 'asked_zbyszek=true': 'gdy gracz spytał przez telefon „I jak było?”', 'blame=lost': 'gdy gracz nie uwierzył tej osobie w dziecko na korytarzu', 'blame=mate': 'gdy gracz nie uwierzył mówiącemu w dziecko na korytarzu',
  'lead=baza': 'gdy ta osoba nie jest skaleczona', 'lead=piwnica': 'gdy skaleczona jest osoba w bazie', 'try_hand=true': null, 'fell=undefined': null, 'trust_magda=doubt': 'gdy gracz spytał przez telefon „Dasz radę?”', 'wife_call=ignored': 'gdy gracz nie odebrał telefonu żony', 'answered=undefined': null,
};
const when = (flags) => Object.entries(flags || {}).map(([k, v]) => {
  const known = WHEN[`${k}=${v}`]; if (known !== undefined) return known;
  let m; if ((m = k.match(/^with_(\w+)$/))) return v ? `gdy jest ${PERSON[m[1]][0]}` : `gdy nie ma ${PERSON[m[1]][1]}`;
  if (k === 'hurt') return `gdy skaleczenie ma ${PERSON[v][0]}`; if (k === 'lost') return `gdy w windzie znikła osoba, którą jest ${PERSON[v][0]}`; if (k === 'seer') return `gdy dziecko widzi ${PERSON[v][0]}`;
  if (v === undefined) return null; // only: has not happened yet
  throw new Error(`dialogi.js: brak opisu warunku ${k}=${v} (WHEN)`);
}).filter(Boolean).join(', ');

const HEAD = `# Dialogi gry

1. To są wszystkie kwestie, wybory gracza i napisy na przycisku ✋, scena po scenie, w kolejności z gry.
2. Zmieniaj tylko słowa między dwukropkiem a nawiasem kwadratowym na końcu linii.
3. Nawiasów kwadratowych, na przykład \`[office_boss.bars]\`, nie zmieniaj i nie usuwaj żadnej linii: po nich gra poznaje, gdzie wstawić tekst.
4. Kwestia musi zostać w jednej linii i mieć najwyżej ${LIMIT.say} znaków (wybór gracza ${LIMIT.choice}, napis na przycisku ✋ ${LIMIT.hand}).
5. Na koniec zapisz plik i wpisz w terminalu \`npm run dialogi:wczytaj\`: jeśli coś jest nie tak, zobaczysz numer linii, a gra zostanie bez zmian.

**Słowa w klamrach** gra zamienia na imię osoby, która akurat jest w bazie, w piwnicy albo na piętrze. Dla piętra: \`{pietro}\` = Tomek, \`{pietro kogo}\` = Tomka, \`{pietro kim}\` = z Tomkiem, \`{pietro o}\` = wołanie „Tomek!”, \`{pietro go|ją}\` = pierwsze słowo dla mężczyzny, drugie dla kobiety. Tak samo \`{baza}\` i \`{piwnica}\`. \`{seer}\` to osoba, która widziała dziecko na korytarzu (tylko w tamtej scenie i później).

**Kto mówi:** „OSOBA W BAZIE”, „OSOBA OD PIWNICY” i „OSOBA OD PIĘTRA” to ta osoba z ekipy, która dostała to zadanie. „MAGDA albo TOMEK” znaczy: mówi pierwsza z nich, która jest w ekipie i nie odezwała się przed chwilą. Taką kwestię może więc powiedzieć i kobieta, i mężczyzna: unikaj w niej słów typu „byłam” i „widziałem”.

**Wybory gracza:** wybrane zdanie Nowak mówi na głos, zanim ktoś mu odpowie. Wybór z dopiskiem „czynność, bez słów” to coś, co robi, a nie mówi.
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
      if (s.say) said(depth, s.say, [c, s.radio ? 'z bliska albo przez radio' : s.line === 'hangs' ? 'tylko napis' : s.voice === 'phone' ? 'w słuchawce' : s.voice === 'hall' ? 'z dołu, z daleka' : s.voice === 'wall' ? 'zza ściany' : ''].filter(Boolean).join(', '), `${id}.${s.line}`);
      if (s.hand && at[`${id}.${s.label}`]) line(depth, 'PRZYCISK ✋' + (c ? ` (${c})` : ''), `${id}.${s.label}`, 'hand');
      if (s.urge) said(depth, s.urge[2] || 'same', 'gdy gracz długo nic nie robi', `${id}.${s.urge[1]}`);
      if (s.choose) {
        const mine = s.choose.filter((o) => o.text); if (!mine.length) { out.push(`${'  '.repeat(depth)}- GRACZ WYBIERA OSOBĘ, Nowak mówi jej imię, a ona odpowiada:`); for (const o of s.choose) { said(depth + 1, 'nowak', '', `${id}.call_${o.who}`); steps(id, o.then, depth + 2); } continue; }
        out.push(`${'  '.repeat(depth)}- GRACZ WYBIERA:`);
        s.choose.forEach((o, i) => { line(depth + 1, `wybór ${i + 1}${o.silent ? ' (czynność, bez słów)' : ''}`, `${id}.${o.text}`, 'choice'); steps(id, o.then, depth + 2); if (o.next) out.push(`${'  '.repeat(depth + 2)}- (dalej: ${Object.keys(at).some((k) => k.startsWith(o.next + '.')) ? `scena \`${o.next}\`` : `${OPISY[o.next]?.[1] ?? o.next} Bez słów.`})`); });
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
const ROLES = ['baza', 'piwnica', 'pietro', 'seer'], FORMS = ['kto', 'kogo', 'kim', 'o'];
export function read(text, at) {
  const errors = [], notes = [], changes = {}, where = {}, { kinds } = render(at), wrong = (n, m) => errors.push(`Linia ${n}: ${m}`);
  // everything but the texts has to be as it was written here: a changed speaker, condition or order would be lost without a word
  const flat = (l) => l.trim().replace(/^[-*–—•]\s+/, '- ').replace(/\s+/g, ' '), split = (l) => l.match(/^(.*?):(.*)\[([\w.]+)\]$/), names = {}, order = [], plain = new Set();
  render(at).text.split('\n').forEach((l) => { const m = flat(l).match(/^- /) && split(flat(l)); if (m) { names[m[3]] = m[1]; order.push(m[3]); } else if (l.trim()) plain.add(flat(l)); });
  if (text.includes('\uFFFD')) return { changes, notes, errors: ['Plik jest zapisany w złym kodowaniu i polskie litery się zepsuły. Zapisz go jeszcze raz, wybierając kodowanie UTF-8.'] };
  let step = 0;
  text.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((raw, i) => {
    const n = i + 1, l = flat(raw), item = l.startsWith('- '), tag = l.match(/\[([\w.]+)\]$/);
    if (!tag) {
      if (!l || plain.has(l)) return;
      if (/\(ta sama kwestia co wyżej|\(te same kwestie co wyżej/.test(l)) return wrong(n, 'ta kwestia jest już wyżej i tam ją zmień. Tę linię przywróć, jak była');
      return wrong(n, `${/\[[\w.]*$|^[\w.]+\]$/.test(l) ? 'znacznik w nawiasie kwadratowym jest przerwany' : item ? 'na końcu brakuje znacznika w nawiasie kwadratowym (coś stoi za nim, kwestia ma dwie linie albo to nowa linia)' : 'tej linii gra nie zna (kwestia musi być w jednej linii)'}: „${l.slice(0, 60)}”. W tym pliku można zmieniać tylko słowa kwestii; nową kwestię albo scenę opisz Claude'owi`);
    }
    const id = tag[1], old = at[id];
    if (!item) return wrong(n, 'linia z kwestią musi się zaczynać od myślnika i spacji');
    if (!old || old.alias) return wrong(n, `nie ma takiego znacznika w grze: [${id}]`);
    if (where[id]) return wrong(n, `znacznik [${id}] jest drugi raz (pierwszy raz w linii ${where[id]})`);
    where[id] = n;
    const body = l.slice(0, tag.index), cut = body.indexOf(':');
    if (cut < 0) return wrong(n, 'brakuje dwukropka po tym, kto mówi');
    if (body.slice(0, cut) !== names[id]) return wrong(n, `przed dwukropkiem powinno być „${names[id].slice(2)}”. Kto i kiedy mówi, tu się nie zmieni; opisz to Claude'owi`);
    if (order.indexOf(id) < step) return wrong(n, `ta linia stoi nie na swoim miejscu [${id}]. Kolejności tu się nie zmieni; opisz ją Claude'owi`);
    step = order.indexOf(id);
    const t = body.slice(cut + 1).trim(), kind = kinds[id], max = LIMIT[kind];
    if (!t) return wrong(n, `kwestia jest pusta [${id}]`);
    if (t === old.text) return;
    if (/[<>\\`]/.test(t)) return wrong(n, 'znaków < > \\ ` nie można używać');
    if (t.replace(/\{[^{}]*\}/g, '').match(/[{}]/)) return wrong(n, 'klamra { } nie jest zamknięta albo otwarta');
    if (/\{/.test(t) && (kind === 'hand' || id.startsWith('radio.'))) return wrong(n, 'tutaj nie można użyć imienia w klamrach');
    for (const m of t.match(/\{[^{}]*\}/g) || []) {
      const [, role, form] = m.match(/^\{(\S+)(?: (.+))?\}$/) || [];
      if (!ROLES.includes(role) || (form && !FORMS.includes(form) && !/^[^|]+\|[^|]+$/.test(form))) return wrong(n, `nie znam ${m}. Dobre są na przykład {pietro}, {pietro kogo}, {baza kim}, {piwnica o}, {pietro go|ją}`);
    }
    const long = t.replace(/\{[^{}|]*\}/g, 'Zbyszek').replace(/\{\S+ ([^|]+)\|([^}]+)\}/g, (_, a, b) => (a.length > b.length ? a : b)).length;
    if (long > max) return wrong(n, `za długie na telefon: ${long} znaków, a mieści się ${max} (skróć o ${long - max})`);
    if ((old.text.match(/\{/g) || []).length > (t.match(/\{/g) || []).length) notes.push(`Linia ${n}: w tej kwestii było imię w klamrach (${old.text.match(/\{[^}]*\}/)[0]}), a teraz go nie ma. Może tak być, ale sprawdź.`);
    changes[id] = t;
  });
  const prev = (id) => { const p = order.slice(0, order.indexOf(id)).reverse().find((q) => where[q]); return p ? ` (powinna być za linią ${where[p]})` : ''; };
  for (const id of order) if (!where[id]) errors.push(`Brakuje linii${prev(id)}. Wklej ją z powrotem:\n    ${names[id]}: ${at[id].text} [${id}]`);
  return { changes, errors, notes };
}
export function apply(source, at, changes) {
  for (const id of Object.keys(changes).sort((a, b) => at[b].start - at[a].start)) source = source.slice(0, at[id].start) + `'${changes[id].replace(/'/g, "\\'")}'` + source.slice(at[id].end);
  const now = locate(source); // read again: exactly what was asked for has changed, and nothing else
  for (const id in at) if (now[id]?.text !== (changes[at[id].alias || id] ?? at[id].text)) throw new Error(`kontrola: ${id}`);
  return source;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const source = readFileSync(TEXTS, 'utf8'), at = locate(source), opened = () => new TextDecoder().decode(readFileSync(FILE)); // letters that are not UTF-8 become \uFFFD
  if (process.argv[2] !== 'wczytaj') {
    const mine = existsSync(FILE) && read(opened(), at);
    if (mine && !process.argv.includes('--od-nowa') && (mine.errors.length || Object.keys(mine.changes).length)) { console.log('W docs/DIALOGI.md są zmiany, których gra jeszcze nie ma. Nic nie nadpisuję.\nNajpierw: npm run dialogi:wczytaj\nAlbo, żeby je porzucić: npm run dialogi -- --od-nowa'); process.exit(1); }
    writeFileSync(FILE, render(at).text); console.log(`Gotowe: docs/DIALOGI.md (${Object.values(at).filter((t) => !t.alias).length} kwestii)`);
  } else {
    if (!existsSync(FILE)) { console.log('Nie ma pliku docs/DIALOGI.md. Zrób go: npm run dialogi'); process.exit(1); }
    const { changes, errors, notes } = read(opened(), at), n = Object.keys(changes).length;
    if (errors.length) { console.log(`Nic nie zmieniłem w grze. Do poprawienia (${errors.length}; jeśli wolisz porzucić swoje zmiany i dostać świeży plik: npm run dialogi -- --od-nowa):\n\n${errors.slice(0, 40).join('\n')}${errors.length > 40 ? '\n…' : ''}`); process.exit(1); }
    if (n) { const now = apply(source, at, changes); writeFileSync(TEXTS, now); writeFileSync(FILE, render(locate(now)).text); }
    console.log([...notes, n ? `Gotowe. Zmienione kwestie: ${n}` : 'Żadna kwestia się nie zmieniła.', ...Object.entries(changes).map(([id, t]) => `  [${id}] ${t}`)].join('\n'));
  }
}
