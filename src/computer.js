import { PL } from './content/pl.js';
import { PEOPLE } from './content/people.js';
import { TEAM, team } from './cast.js';
import { write } from './handwriting.js';
import { mulberry32 } from './textures.js';
import { pressed } from './input.js';

// The computer on the desk of the office (docs/PROLOG-BIURO.md, P3): the list of the staff, a file for each, "ZADZWOŃ", who is going.
// The head goes to the screen (office.js) and the screen fills the phone (index.html: #computer), like the monitor in the base.
// A scene opens it with the step { computer: true } and waits: open(answer) → answer('ewa') = call her, answer(null) = got up from it.
// What it shows is in the flags of the scenes: with_<person> = going, no_<person> = not going. With three people it only shows them, and closes.
// Texts: PL.office.screen and PL.office.files.
const READY = 0.55, DEAF = 0.5, FULL = 6; // seconds: until the screen is close enough; a new page does not hear the tap that opened it; how long the three names stay
export function createComputer({ office, audio, flags, onSit }) {
  const el = document.getElementById('computer'), S = PL.office.screen, F = PL.office.files, ids = Object.keys(PEOPLE);
  let answer = null, page = null, t = 0; // page: null = not there yet, 'list', 'full', or whose file

  const status = (id) => (flags()[`with_${id}`] ? S.going : flags()[`no_${id}`] ? F[id].no : '');
  const name = (id) => PL.crew[id].kto.toUpperCase();
  const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); return c; };

  function show(p) {
    page = p; t = 0;
    const count = `<em>${S.team} ${team(flags()).length}/${TEAM}</em>`, off = (id) => (flags()[`no_${id}`] ? ' off' : '');
    const head = (a, b) => `<header><b>${a}</b><span>${b}</span>${count}</header>`;
    if (p === 'list') el.innerHTML = `<div class="glass">${head(S.staff, S.duty)}${ids.map((id) => `<button class="row${off(id)}" data-id="${id}"><b>${name(id)}</b><i>${F[id].post}</i><u>${status(id)}</u></button>`).join('')}</div>`;
    else if (p === 'full') el.innerHTML = `<div class="glass full">${head(S.staff, S.duty)}<p>${S.full}</p>${team(flags()).map((id) => `<strong>${name(id)}<i>${F[id].post}</i></strong>`).join('')}</div>`;
    else {
      el.innerHTML = `<div class="glass">${head(`${S.file}: ${name(p)}`, '')}<div class="card${off(p)}"><div class="photo"></div><h3>${PL.crew[p].kto}, ${F[p].job}</h3><ul${F[p].facts.length > 6 ? ' class="many"' : ''}>${F[p].facts.map((x) => `<li>${x}</li>`).join('')}</ul></div>
        <nav><button class="list">${S.list}</button>${status(p) ? `<u>${status(p)}</u>` : `<button class="call">${S.call}</button>`}</nav></div>`;
      el.querySelector('.photo').append(photo(p));
      if (F[p].pencil) el.querySelector('.card').append(note(F[p]));
    }
    el.insertAdjacentHTML('beforeend', `<button class="up">${S.up}</button>`);
    el.hidden = false;
  }
  // A photograph nobody can make a face out of: a few soft shapes, drawn tiny and stretched
  const photo = (id) => canvas(22, 28, (g, w, h) => {
    const [hair, cut] = PEOPLE[id].hair, blob = (c, x, y, rx, ry) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
    g.fillStyle = '#8b8d86'; g.fillRect(0, 0, w, h);
    if (cut === 'long') blob(hair, 11, 14, 7.4, 9);
    if (cut === 'bun') blob(hair, 11, 3.6, 3, 2.6);
    blob(`#${PEOPLE[id].jacket.toString(16).padStart(6, '0')}`, 11, 29, 10.5, 8); blob('#a98f7c', 11, 20, 2.6, 4);
    blob(hair, 11, 10.4, 6.2, 7); blob('#c0a48f', 11, cut === 'thin' ? 11.6 : 13, 4.9, cut === 'thin' ? 7.4 : 6.2);
    g.globalAlpha = 0.4; for (const x of [9, 13]) blob('#3b2d25', x, 12.4, 1.3, 0.8); blob('#6d3f35', 11, 16.4, 1.7, 0.6);
  });
  // Something somebody wrote in the file by hand. Pencil: grey, and the grain of the paper shows through it
  const note = ({ pencil, pen }) => canvas(360, 64, (g, w, h) => {
    const r = mulberry32(pencil.length * 7);
    write(g, pencil, { x: 16, y: 12, size: 27, r, ink: pen ? 'rgba(38,52,120,.85)' : 'rgba(58,56,60,.88)', width: pen ? 1.8 : 2.3, grown: true });
    if (pen) return;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; g.fillRect(r() * w, r() * h, 1, 1); }
  });

  function close(a) {
    const done = answer;
    api.shut();
    office.toScreen(false);
    done(a);
  }
  const open = (id) => { audio.office.key(); show(id); };
  el.addEventListener('pointerup', (e) => {
    if (!page || t < DEAF) return;
    if (pressed(e, '.up')) return close(null);
    if (pressed(e, '.list')) return open('list');
    if (pressed(e, '.call')) return close(page);
    const row = pressed(e, '.row');
    if (row) open(row.dataset.id);
  });

  const api = {
    get on() { return !!answer; },
    get page() { return page; },
    open(done) { answer = done; page = null; t = 0; onSit?.(); office.toScreen(true); },
    shut() { answer = page = null; el.hidden = true; el.innerHTML = ''; }, // also when a cassette is loaded: nobody gets an answer
    // keys: 1–5 a file, Enter calls, Esc or E goes back; true = used up
    key(code, down) {
      if (!answer) return false;
      if (down && page && t >= DEAF) {
        const n = ids[/^Digit(\d)$/.exec(code)?.[1] - 1], file = PEOPLE[page];
        if (n && page !== 'full') open(n);
        else if (code === 'Enter' && file && !status(page)) close(page);
        else if (code === 'Escape' || code === 'KeyE') file ? open('list') : close(null);
      }
      return code !== 'KeyP';
    },
    update(dt) {
      if (!answer) return;
      t += dt;
      if (!page && t > READY) show(team(flags()).length >= TEAM ? 'full' : 'list');
      else if (page === 'full' && t > FULL) close(null);
    },
  };
  return api;
}
