import { PL } from './content/pl.js';
import { pix } from './icons.js';
import { PEOPLE } from './content/people.js';
import { TEAM, team } from './cast.js';
import { FACE, TOP, paintFace } from './figuremaker.js';
import { write } from './handwriting.js';
import { mulberry32 } from './textures.js';
import { pressed } from './input.js';
import { T } from './tuning.js';

// The computer on the desk of the office (docs/PROLOG-BIURO.md, P3): the list of the staff, a file for each, "ZADZWOŃ", who is going.
// One picture tube, one movement: the head goes to the monitor (office.js) and the page (index.html: #computer) lies exactly on its glass all the way,
// so that the letters are sharp when it is close. On the desk the same program is painted on the glass (officemaker.js: paintScreen).
// A scene opens it with the step { computer: true } and waits: open(answer) → answer('ewa') = call her, answer(null) = got up from it.
// What it shows is in the flags of the scenes: with_<person> = going, no_<person> = not going. With three people it only shows them, and closes.
// Texts: PL.office.screen and PL.office.files.
const READY = 0.55, DEAF = 0.5, FULL = 6; // seconds: until the screen is close enough; a new page does not hear the tap that opened it; how long the three names stay
const LINES = 13; // of a file, as they come from the disk
// Paweł never goes, so he has no figure; only this photograph
const FACES = { ...FACE, pawel: { tone: '#a98a76', brow: '#2e241c', lips: '#7d4c45', eye: '#4b4238', age: 0.15, tired: 0.3, stubble: 0.25, wide: 0.001, long: 0.002, jaw: 0.003, thin: 0.3, freckles: 0 } };

export function createComputer({ office, audio, flags, onSit }) {
  const el = document.getElementById('computer'), S = PL.office.screen, F = PL.office.files, ids = Object.keys(PEOPLE), photos = {};
  let answer = null, page = null, t = 0, loaded = 0, deaf = 0, shown = 0, minute = null, box = null, flat = ''; // page: null = not there yet, 'list', 'full', or whose file

  const status = (id) => (flags()[`with_${id}`] ? S.going : flags()[`no_${id}`] ? F[id].no : '');
  const name = (id) => PL.crew[id].kto.toUpperCase();
  const kind = (id, i, all) => (flags()[`with_${id}`] ? 'going' : flags()[`no_${id}`] ? 'off' : all.findIndex((x) => !status(x)) === i ? 'on' : ''); // on: the bar stands on the first one who can still be called
  office.staff = () => ids.map((id, i) => [name(id), F[id].post, status(id), kind(id, i, ids)]);
  const canvas = (w, h, draw) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); draw(c.getContext('2d'), w, h); return c; };
  const hour = () => `${Math.floor(office.clock / 3600)}:${String(Math.floor(office.clock / 60) % 60).padStart(2, '0')}`;
  const keys = (s) => `<footer>${s.split(/ {2,}/).map((k) => k.replace(/^(\S+) (.*)$/, '<b>$1</b><i>$2</i>')).join('')}</footer>`;

  function draw(p) {
    const head = (a, b) => `<header><b>${a}</b><span>${b}</span><em>${S.team} ${team(flags()).length}/${TEAM}</em><time>${hour()}</time></header>`;
    let body;
    if (p === 'list') body = `${head(S.staff, S.pick)}<div class="frame"><h2>${S.duty}</h2>${ids.map((id, i) => `<button class="row ${kind(id, i, ids)}" data-id="${id}"><b>${name(id)}</b><i>${F[id].post}</i><u>${status(id)}</u></button>`).join('')}</div>${keys(S.keys2)}`;
    else if (p === 'full') body = `${head(S.staff, '')}<div class="frame full"><h2>${S.duty}</h2><p>${S.full}</p>${team(flags()).map((id) => `<strong>${name(id)}<i>${F[id].post}</i></strong>`).join('')}</div>${keys(S.keys2)}`;
    else body = `${head(`${S.file}: ${name(p)}`, '')}<div class="card ${kind(p, -1, ids)}"><div class="photo"></div><h3>${PL.crew[p].kto}, ${F[p].job}</h3><ul${F[p].facts.length > 6 ? ' class="many"' : ''}>${F[p].facts.map((x) => `<li>${x}</li>`).join('')}</ul></div><div class="scan"></div>
        <nav><button class="list">${pix(S.list)}</button>${status(p) ? `<u>${status(p)}</u>` : `<button class="call">${pix(S.call)}</button>`}</nav>`;
    el.innerHTML = `<div class="glass">${body}</div><button class="up">${S.up}</button>`;
    if (F[p]) { el.querySelector('.photo').append((photos[p] ??= photo(p))); if (F[p].pencil) el.querySelector('.card').append(note(F[p])); }
    minute = hour(); flat = ''; place();
  }
  function show(p) { page = p; t = 0; loaded = 0; draw(p); reveal(); }
  // A file comes from the disk line by line; a tap shows all of it at once
  function reveal() {
    const card = el.querySelector('.card'); if (!card) return;
    const k = Math.min(1, Math.floor((loaded / T.office.file) * LINES) / LINES), scan = el.querySelector('.scan');
    card.style.clipPath = k < 1 ? `inset(0 0 ${(1 - k) * 100}% 0)` : ''; scan.hidden = k === 1; scan.style.setProperty('--at', k);
  }
  const loading = () => !!F[page] && loaded < T.office.file;

  // ---------- where the glass is ----------
  function place() { // as big as fits: a bit of the case is seen below the glass, more of it on both sides; the height of the glass = 22 em
    const css = getComputedStyle(el), w = innerWidth - 2 * parseFloat(css.paddingLeft), room = innerHeight, spare = Math.max(8, Math.min(46, (room - 300) * 0.5), room * 0.1 - 20), h = Math.floor(Math.min(room - spare, w / T.office.glass));
    const next = { h, w: Math.round(h * T.office.glass), x: innerWidth / 2, y: Math.round((room - h) * (room - h > 90 ? 0.4 : 0.22) + h / 2), at: innerWidth + 'x' + room };
    if (box?.at === next.at && box.h === h) return;
    const turned = box && answer; box = next; flat = '';
    el.style.setProperty('--h', h + 'px'); if (turned) office.toScreen(box, shown > 0);
  }
  // After every step of the office: the page is laid on the four corners of the glass, wherever the head is
  function glue() {
    const g = el.firstElementChild; if (!g || el.hidden) return;
    let m = `translate(${box.x - box.w / 2}px, ${box.y - box.h / 2}px)`;
    if (office.close < 1) m = `matrix3d(${onto(office.glass(), box.w, box.h)})`; // close: whole pixels, sharp letters
    if (m !== flat) g.style.transform = flat = m;
    el.style.opacity = shown;
  }

  // An identity card photograph: the painted face of the figure (figuremaker.js) taken off its round head and seen from the front, hair, a collar, a grey wall, grain, a stamp across the corner
  const photo = (id) => canvas(168, 212, (g, w, h) => {
    const r = mulberry32(id.length * 31 + id.charCodeAt(1)), [hair, cut] = PEOPLE[id].hair, face = canvas(128, 128, (q) => paintFace(q, 128, 128, mulberry32(7), FACES[id])), M = 640, R = 0.0745, chin = 158, cx = w / 2 + 1;
    const blob = (c, x, y, rx, ry, turn = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, 7); g.fill(); }, fade = (x, y, a, b, stops) => { const k = g.createRadialGradient(x, y, a, x, y, b); stops.forEach((c, i) => k.addColorStop(i / (stops.length - 1), c)); g.fillStyle = k; g.fillRect(0, 0, w, h); };
    fade(cx, 80, 20, 150, ['#a4a89f', '#6f736c']);
    const jacket = '#' + PEOPLE[id].jacket.toString(16).padStart(6, '0'), dome = chin - 0.2 * M;
    if (cut === 'bun') { blob(hair, cx + 4, dome - 12, 17, 13); blob(hair, cx, dome + 26, 45, 34); }
    if (id === 'magda') { blob(hair, cx, chin - 62, 53, 66); g.fillRect(cx - 52, chin - 62, 104, 56); } // down to the jaw
    blob(jacket, cx, h + 26, 82, 58); g.fillStyle = FACES[id].tone; g.fillRect(cx - 21, chin - 20, 42, 42); fade(cx, chin + 14, 4, 60, ['#1c0f0b90', '#1c0f0b00']); // the neck in the shadow of the chin
    g.fillStyle = '#d5d2c6'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 24, chin + 6); g.lineTo(cx + s * 3, chin + 32); g.lineTo(cx + s * 30, chin + 38); g.fill(); }
    for (const s of [-1, 1]) blob(FACES[id].tone, cx + s * 46, chin - 0.098 * M, 6, 12, s * 0.15);
    g.save(); g.beginPath(); g.moveTo(cx, chin + 3); // the outline: the chin, the jaw, the temples, the top of the head
    for (const s of [1, -1]) { const p = [[24, chin + 2, 33, chin - 14], [44, chin - 36, 46, chin - 62], [49, chin - 96, 40, dome + 14], [26, dome - 4, 0, dome - 4]]; if (s === 1) for (const [a, b, c, d] of p) g.quadraticCurveTo(cx + a, b, cx + c, d); else for (const [a, b, c, d] of [[-26, dome - 4, -40, dome + 14], [-49, chin - 96, -46, chin - 62], [-44, chin - 36, -33, chin - 14], [-24, chin + 2, 0, chin + 3]]) g.quadraticCurveTo(cx + a, b, cx + c, d); }
    g.clip(); for (let x = -48; x < 48; x++) { const a = Math.asin(Math.max(-1, Math.min(1, x / M / R))) / (Math.PI / 180); g.drawImage(face, Math.max(0, Math.min(127, 64 + (a / 200) * 128)), 0, 1, 128, cx + x, chin - TOP * M, 1.6, TOP * M); }
    g.restore();
    // the hair: strand by strand, from the top of the head to its edge
    const thin = cut === 'thin'; g.lineCap = 'round';
    for (let i = 0; i < 620; i++) { const u = (r() - 0.5) * 2, side = Math.abs(u) ** 3, x0 = cx + (cut === 'bun' ? u * 8 : 10 + u * 14), y0 = dome - 7 + r() * 5, x1 = cx + u * 47, y1 = dome + (thin ? 6 : cut === 'bun' ? 9 + 5 * (1 - u * u) : 13 - u * 6) + side * (thin ? 46 : 38) + r() * (cut === 'short' ? 7 : 3); if (thin && Math.abs(u) < 0.72 && r() < 0.86) continue; g.strokeStyle = hair; g.globalAlpha = 0.55 + r() * 0.45; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx + u * 44, y0 + 2, x1, y1); g.stroke(); if (r() < 0.12) { g.strokeStyle = '#d8cbb8'; g.globalAlpha = 0.12; g.stroke(); } }
    g.globalAlpha = 1; fade(cx - 16, 78, 10, 130, ['#fff4e024', '#1a141000', '#120d0a70']); // the flash
    const px = g.getImageData(0, 0, w, h), d = px.data; for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.35 + d[i + 1] * 0.5 + d[i + 2] * 0.15, n = (r() - 0.5) * 34; for (let k = 0; k < 3; k++) d[i + k] = (l * 0.62 + d[i + k] * 0.38) * 1.12 + n + [7, 2, -6][k]; } g.putImageData(px, 0, 0); // faded colours, grain
    g.translate(w - 34, h - 32); g.rotate(-0.35); g.globalAlpha = 0.62; g.strokeStyle = g.fillStyle = '#2f3f92'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, 33, 0, 7); g.stroke(); g.textAlign = 'center'; g.font = 'bold 17px monospace'; g.fillText(PL.signs.station, 0, -3); g.font = 'bold 14px monospace'; g.fillText(S.stamp, 0, 13);
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.globalAlpha = r() * 0.25; g.fillRect(r() * 84 - 42, r() * 84 - 42, 2, 1); }
  });
  // Something somebody wrote in the file by hand. Pencil: grey, and the grain of the paper shows through it
  const note = ({ pencil, pen }) => canvas(360, 64, (g, w, h) => {
    const r = mulberry32(pencil.length * 7);
    write(g, pencil, { x: 16, y: 12, size: 27, r, ink: pen ? 'rgba(38,52,120,.85)' : 'rgba(58,56,60,.88)', width: pen ? 1.8 : 2.3, grown: true });
    if (pen) return;
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`; g.fillRect(r() * w, r() * h, 1, 1); }
  });

  function close(a) { // the list stays on the glass while the head goes away
    const done = answer;
    answer = page = null; draw('list'); el.classList.add('away'); office.repaint(); office.toScreen(null); audio.office.screen(0);
    done(a);
  }
  const open = (id) => { audio.office.key(); if (F[id]) audio.office.disk(); show(id); };
  const hurry = () => { if (!loading()) return false; loaded = T.office.file; deaf = 0.2; reveal(); return true; }; // the whole file at once; that tap does nothing else
  el.addEventListener('pointerup', (e) => {
    if (!page || deaf > 0) return;
    if (pressed(e, '.up')) return close(null);
    if (hurry() || t < DEAF) return;
    if (pressed(e, '.list')) return open('list');
    if (pressed(e, '.call')) return close(page);
    const row = pressed(e, '.row');
    if (row) open(row.dataset.id);
  });

  const api = {
    get on() { return !!answer; },
    get page() { return page; },
    glue,
    open(done) {
      answer = done; page = null; t = deaf = 0; onSit?.(); el.hidden = false; el.classList.remove('away'); box = null; draw(whole() ? 'full' : 'list'); office.repaint(); office.toScreen(box); audio.office.screen(1);
    },
    shut() { if (answer) audio.office.screen(0); answer = page = null; shown = 0; el.hidden = true; el.innerHTML = ''; }, // also when a cassette is loaded: nobody gets an answer
    // keys: 1–5 a file, Enter calls, Esc or E goes back; true = used up
    key(code, down) {
      if (!answer) return false;
      if (down && page && !(code === 'Enter' && hurry()) && t >= DEAF && !(deaf > 0)) {
        const n = ids[/^Digit(\d)$/.exec(code)?.[1] - 1], file = PEOPLE[page];
        if (n && page !== 'full') open(n);
        else if (code === 'Enter' && file && !status(page)) close(page);
        else if (code === 'Escape' || code === 'KeyE') file ? open('list') : close(null);
      }
      return code !== 'KeyP';
    },
    update(dt) {
      if (el.hidden) return;
      shown = Math.max(0, Math.min(1, shown + (answer && office.close > 0.3 ? dt : -dt) / 0.25)); // the painted glass turns into the page, and back
      if (!answer) { if (!shown) api.shut(); return; }
      t += dt; deaf -= dt;
      if (loading()) { loaded += dt; reveal(); }
      if (box.at !== innerWidth + 'x' + innerHeight) place();
      if (hour() !== minute) { minute = hour(); el.querySelector('time').textContent = minute; }
      if (!page && t > READY) { page = whole() ? 'full' : 'list'; t = 0; }
      else if (page === 'full' && t > FULL) close(null);
    },
  };
  const whole = () => team(flags()).length >= TEAM;
  return api;
}

// The CSS matrix that lays a box w × h (from its top left corner) on four points of the window
function onto([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], w, h) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  return [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(7)).join();
}
