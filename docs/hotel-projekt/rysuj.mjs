// Draws the hotel plans in docs/hotel-projekt/*.png (docs only, not part of the game).
// Run: node docs/hotel-projekt/rysuj.mjs   (uses playwright-core + Chromium, like npm run check)
// Units: metres. x = west→east, y = north→south (plans), z = height (section). Layout: docs/HOTEL.md.
import { chromium } from 'playwright-core';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('.', import.meta.url));
const C = {
  paper: '#f4efe3', ink: '#2a2420', parter: '#ecd0d0', p1: '#d3e6d3', p2: '#e2d6ee', cellar: '#d6d6d6',
  attic: '#e8d8bf', stair: '#f6b26b', base: '#ffe680', burnt: '#8d8780', bunker: '#b9a3a3', none: '#cfc8bb',
  cam: '#d0201a', route: '#1f5fbf', blood: '#a00000', doll: '#5a2d82', win: '#3a7bd5',
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// One plan drawn at scale S (px per metre) with its origin (metres x0, y0) at pixel (ox, oy)
function planner(S, ox, oy, x0, y0) {
  const X = (x) => ox + (x - x0) * S, Y = (y) => oy + (y - y0) * S;
  const out = [];
  const api = {
    out,
    room(a, b, c, d, label, fill, o = {}) {
      out.push(`<rect x="${X(a)}" y="${Y(b)}" width="${(c - a) * S}" height="${(d - b) * S}" fill="${fill}" stroke="${C.ink}" stroke-width="${o.thin ? 1.5 : 3}" ${o.dash ? 'stroke-dasharray="8 6"' : ''}/>`);
      if (o.hatch) out.push(`<rect x="${X(a)}" y="${Y(b)}" width="${(c - a) * S}" height="${(d - b) * S}" fill="url(#hatch)"/>`);
      if (label) api.text((o.lx ?? (a + c) / 2), (o.ly ?? (b + d) / 2), label, o.fs || 24, o.color || C.ink, o.sub);
    },
    text(x, y, str, fs = 22, color = C.ink, sub, anchor = 'middle', weight = 700) {
      const lines = String(str).split('\n');
      const h = fs * 1.15, top = Y(y) - ((lines.length - 1) * h) / 2 + fs * 0.35 - (sub ? fs * 0.45 : 0);
      lines.forEach((l, i) => out.push(`<text x="${X(x)}" y="${top + i * h}" font-size="${fs}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(l)}</text>`));
      if (sub) String(sub).split('\n').forEach((l, i) => out.push(`<text x="${X(x)}" y="${top + lines.length * h - fs * 0.1 + i * fs * 0.8}" font-size="${fs * 0.7}" fill="${color}" text-anchor="${anchor}">${esc(l)}</text>`));
    },
    // opening in a wall: horizontal (h) or vertical (v), centred at x,y
    door(x, y, dir, len = 1.4, color = C.paper) {
      const [a, b] = dir === 'h' ? [[x - len / 2, y], [x + len / 2, y]] : [[x, y - len / 2], [x, y + len / 2]];
      out.push(`<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${color}" stroke-width="7"/>`);
    },
    win(x, y, dir, len = 2, color = C.win) { api.door(x, y, dir, len, color); },
    line(pts, color, w = 3, dash = '') {
      out.push(`<polyline points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" stroke-linejoin="round"/>`);
    },
    stairs(a, b, c, d, n = 6, vertical = true) {
      for (let i = 1; i < n; i++) {
        if (vertical) { const y = b + ((d - b) * i) / n; api.line([[a, y], [c, y]], C.ink, 1.5); }
        else { const x = a + ((c - a) * i) / n; api.line([[x, b], [x, d]], C.ink, 1.5); }
      }
    },
    // static camera: dot + 60° view cone towards (tx, ty)
    cam(x, y, tx, ty, label, len = 11, lx, ly, half = 30) {
      const ang = Math.atan2(ty - y, tx - x), f = (half * Math.PI) / 180;
      const p = (a) => [x + Math.cos(a) * len, y + Math.sin(a) * len];
      const [p1, p2] = [p(ang - f), p(ang + f)];
      out.push(`<polygon points="${X(x)},${Y(y)} ${X(p1[0])},${Y(p1[1])} ${X(p2[0])},${Y(p2[1])}" fill="${C.cam}" fill-opacity="0.16" stroke="${C.cam}" stroke-width="1.5" stroke-dasharray="5 4"/>`);
      out.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="${C.cam}" stroke="#fff" stroke-width="2"/>`);
      out.push(`<rect x="${X(lx ?? x) - 24}" y="${Y(ly ?? y) - 38}" width="48" height="28" rx="5" fill="${C.cam}"/>`);
      out.push(`<text x="${X(lx ?? x)}" y="${Y(ly ?? y) - 17}" font-size="21" font-weight="800" fill="#fff" text-anchor="middle">${label}</text>`);
    },
    mark(x, y, n, r = 15) {
      const w = Math.max(r * 2, String(n).length * 11 + 12);
      out.push(`<rect x="${X(x) - w / 2}" y="${Y(y) - r}" width="${w}" height="${r * 2}" rx="${r}" fill="${C.route}" stroke="#fff" stroke-width="2"/>`);
      out.push(`<text x="${X(x)}" y="${Y(y) + 6}" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">${n}</text>`);
    },
    dot(x, y, color = C.doll, r = 5) { out.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${color}"/>`); },
    col(x, y) { out.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="#b8962e" stroke="${C.ink}"/>`); },
  };
  return api;
}

const defs = `<defs><pattern id="hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
<line x1="0" y1="0" x2="0" y2="12" stroke="#8a8170" stroke-width="2"/></pattern>
<marker id="arr" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.route}"/></marker>
<marker id="arrR" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="${C.blood}"/></marker></defs>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Segoe UI, Arial, sans-serif">${defs}<rect width="${w}" height="${h}" fill="${C.paper}"/>${body}</svg>`;
const title = (x, y, t, fs = 40) => `<text x="${x}" y="${y}" font-size="${fs}" font-weight="800" fill="${C.ink}">${esc(t)}</text>`;
const legend = (x, y, rows, fs = 22) => rows.map(([sw, t], i) => {
  const yy = y + i * (fs + 14);
  const swatch = sw.startsWith('cam') ? `<circle cx="${x + 14}" cy="${yy - 7}" r="10" fill="${C.cam}"/>`
    : sw === 'mark' ? `<rect x="${x}" y="${yy - 22}" width="30" height="30" rx="15" fill="${C.route}"/>`
    : sw === 'doll' ? `<circle cx="${x + 14}" cy="${yy - 7}" r="7" fill="${C.doll}"/>`
    : sw === 'win' ? `<rect x="${x}" y="${yy - 12}" width="30" height="8" fill="${C.win}"/>`
    : sw === 'blood' ? `<line x1="${x}" y1="${yy - 7}" x2="${x + 30}" y2="${yy - 7}" stroke="${C.blood}" stroke-width="4" stroke-dasharray="6 5"/>`
    : `<rect x="${x}" y="${yy - 24}" width="30" height="30" fill="${sw}" stroke="${C.ink}" stroke-width="2"/>`;
  return swatch + `<text x="${x + 42}" y="${yy}" font-size="${fs}" fill="${C.ink}">${esc(t)}</text>`;
}).join('');

// ---------------------------------------------------------------- 1. PARTER
function parter() {
  const S = 21, P = planner(S, 150, 150, -6, -8);
  const r = P.room;
  // grounds: fence, street
  r(-5, -7, 63, 43, '', '#e9e4d4', { dash: true, thin: true });
  P.text(29, 46.5, 'ULICA (dojście od strony miasta)', 24, '#6b6255');
  P.text(-0.5, -5.2, 'PODWÓRZE', 18, '#6b6255', null, 'start');
  P.door(27, 43, 'h', 4, C.paper); P.text(27, 41.2, 'brama (łańcuch)', 18, '#6b6255');
  // wing
  r(0, 0, 14, 12, 'KUCHNIA', C.parter);
  r(14, 0, 20, 12, 'ZAPLECZE', C.parter, { fs: 18, sub: 'drzwi dostaw' });
  r(0, 12, 14, 20, 'BAR', C.parter);
  r(14, 12, 20, 20, 'KLATKA\nSCHODOWA', C.stair, { fs: 18, sub: '↓ piwnica  ↑ 1, strych' });
  r(0, 20, 20, 32, 'JADALNIA', C.parter, { sub: 'okna z kratami' });
  // main block
  r(20, 4, 34, 32, '', '#f1dcae');
  P.text(27, 16.2, 'HOL', 34); P.text(27, 18.3, 'złoto, żyrandol,', 16); P.text(27, 19.4, 'otwarty do piętra 2', 16);
  r(23, 4, 29, 10, '', '#e9cf92'); P.stairs(23, 4, 29, 10, 7); P.text(26, 8.2, 'SCHODY GŁÓWNE ↑', 16);
  r(30, 4, 34, 8, 'WINDA', '#c9b27a', { fs: 17 });
  r(32, 18, 33.2, 25, '', '#a7884a', { thin: true }); P.text(31.2, 21.5, 'RECEPCJA', 15, C.ink, null, 'end');
  [[24, 13], [30, 13], [24, 23], [30, 23]].forEach(([x, y]) => P.col(x, y));
  r(24, 32, 30, 36, 'WIATROŁAP', '#f1dcae', { fs: 16 });
  r(34, 4, 40, 16, 'FOYER', C.parter, { fs: 20, sub: 'taśma policyjna', ly: 7 });
  r(34, 16, 40, 25, 'BAZA', C.base, { fs: 24, sub: 'setup:\nkomputery,\nmonitory', ly: 18.6 });
  r(34, 25, 40, 32, 'SZATNIA', C.parter, { fs: 18, sub: 'kurtki dzieci' });
  // ballroom
  r(40, 4, 58, 28, '', C.burnt);
  r(52, 6, 58, 26, '', '#6f6962'); P.line([[54, 6], [54, 26]], '#b3261e', 6); P.stairs(51, 7, 52, 9.5, 3);
  P.text(55.9, 10, 'SCENA', 18, '#fff'); P.text(53, 24.5, 'kurtyna', 15, '#fff');
  P.text(49, 5.3, 'SALA BALOWA (spalona, 2 kondygnacje)', 18, '#fff');
  r(42, 8, 50, 20, '', '#a09a90', { thin: true }); P.text(46, 18.8, 'parkiet', 16, '#fff');
  r(43, 23, 51, 24.4, '', '#5c4a3a', { thin: true }); P.text(47, 26.6, 'długi stół', 16, '#fff');
  [[43.5, 10], [45, 12.5], [47.5, 9.5], [48.5, 14], [44, 16], [46.5, 17.5], [49, 18]].forEach(([x, y]) => P.dot(x, y));
  for (let x = 43.6; x < 51; x += 1.6) { P.dot(x, 22.4); P.dot(x + 0.8, 25); }
  P.dot(52.7, 15.5, '#e0b000', 9); P.text(52.9, 13.2, 'chłopiec\nz balonem', 14, '#fff');
  // openings
  P.door(27, 36, 'h', 2.4, '#7a5a2a'); P.text(27, 38.2, 'WEJŚCIE GŁÓWNE', 18);
  P.door(27, 32, 'h', 2); P.win(22.6, 32, 'h', 2.4); P.text(20.8, 33.9, 'okno → później deski', 17, C.win, null, 'end');
  P.door(20, 16, 'v', 3); P.door(20, 26, 'v'); P.door(7, 20, 'h'); P.door(7, 12, 'h'); P.door(14, 6, 'v'); P.door(20, 7, 'v');
  P.door(17, 0, 'h', 1.6, '#7a5a2a'); P.door(34, 10, 'v'); P.door(34, 22.5, 'v'); P.door(34, 28.5, 'v');
  P.door(40, 10, 'v', 3, '#7a1a12'); P.text(41.2, 13.1, 'drzwi sali', 14, '#fff', null, 'start');
  P.door(58, 16, 'v', 2, '#2fbf4f'); P.text(58.8, 14.4, 'drzwi\newak.', 15, C.ink, null, 'start');
  [[4, 32], [10, 32], [16, 32], [0, 24], [0, 28], [44, 28], [50, 28], [3, 0]].forEach(([x, y]) => P.win(x, y, x === 0 ? 'v' : 'h', 2));
  // ways in (choice P6)
  P.mark(23, 43, 'A'); P.mark(-5, 30, 'B'); P.mark(10, -7, 'C');
  // cameras
  P.cam(33, 30.6, 22, 13, 'K1', 21, 31.5, 33.2);
  P.cam(35, 15.2, 40, 10, 'K2', 7, 36.3, 15.2);
  // scenes
  P.mark(27, 27, '1'); P.mark(31, 25.5, '2'); P.mark(37, 23.6, '3–5·13·17·20·27'); P.mark(36.8, 10.5, '7–9');
  P.mark(24.5, 29.5, '10–11'); P.mark(10, 16, '12'); P.mark(45.5, 7, '14'); P.mark(56, 19.5, '15'); P.mark(51, 15.5, '16');
  const w = 2120, h = 1380;
  return svg(w, h, title(150, 70, 'Hotel X: PARTER') + `<text x="150" y="108" font-size="22" fill="#6b6255">1 kratka planu = 1 m · północ u góry · kamery K1–K4 z polem widzenia · niebieskie numery = sceny z docs/SCENY.md</text>`
    + P.out.join('') + legend(1660, 200, [
      [C.base, 'baza (pokój za recepcją)'], [C.stair, 'klatka schodowa (pion)'], [C.burnt, 'spalona sala balowa'],
      [C.parter, 'parter: bordo i złoto'], ['cam', 'kamera statyczna'], ['doll', 'lalka'], ['win', 'okno'], ['mark', 'scena (nr) / wejście A–C'],
    ]) + `<text x="1660" y="560" font-size="21" fill="${C.ink}"><tspan x="1660" dy="0" font-weight="800">Wejście na teren (P6):</tspan><tspan x="1660" dy="30">A przeskoczyć płot przy bramie</tspan><tspan x="1660" dy="30">B dziura w płocie (zachód)</tspan><tspan x="1660" dy="30">C brama dostaw (podwórze)</tspan><tspan x="1660" dy="44" font-weight="800">Kamery na parterze:</tspan><tspan x="1660" dy="30">K1 hol: schody, winda,</tspan><tspan x="1660" dy="28">   wejście na klatkę</tspan><tspan x="1660" dy="30">K2 foyer: drzwi sali balowej</tspan></text>`);
}

// ---------------------------------------------------------------- 2. PIWNICA, PIĘTRA, STRYCH
function floors() {
  const S = 15.5, PW = 76 * S + 60, PH = 38 * S + 90;
  const panel = (col, row, name, draw) => {
    const ox = 40 + col * PW, oy = 140 + row * PH;
    const P = planner(S, ox + 10, oy + 50, -18, -2);
    draw(P, P.room);
    return `<text x="${ox + 10}" y="${oy + 30}" font-size="30" font-weight="800" fill="${C.ink}">${esc(name)}</text>` + P.out.join('');
  };
  const ghostMain = (r, label) => { r(20, 4, 40, 32, label, C.none, { thin: true, fs: 15, color: '#6b6255' }); r(40, 4, 58, 28, '', C.none, { thin: true }); };
  const cellar = panel(0, 0, 'PIWNICA (otwarta od początku)', (P, r) => {
    r(-16, 12, -6, 24, 'BUNKIER', C.bunker, { fs: 20, sub: 'schron z lat 80.' });
    r(-6, 16.8, 0, 18.2, '', '#a99', { thin: true }); P.text(-3, 15.6, 'tunel', 15);
    r(0, 0, 14, 12, 'KOTŁOWNIA', C.cellar, { fs: 18 });
    r(0, 12, 14, 24, 'SKŁADZIK', C.cellar, { fs: 18, sub: 'krzesła, graty', lx: 8, ly: 18 });
    r(0.2, 15.8, 1.4, 19.2, '', '#7a5230', { thin: true }); P.text(1.9, 14.2, 'szafa', 15, C.ink, null, 'start');
    r(14, 12, 20, 20, 'KLATKA', C.stair, { fs: 15, sub: '↑ parter' });
    r(20, 8, 32, 20, 'PRALNIA', C.cellar, { fs: 17 });
    P.door(7, 12, 'h'); P.door(14, 14.5, 'v'); P.door(20, 16, 'v'); P.door(0, 17.5, 'v', 1.2, '#7a5230');
    P.line([[17, 17], [14.5, 14.5], [10, 15], [5, 17.2], [1.6, 17.5]], C.blood, 4, '7 6');
    P.cam(13.4, 23.4, 5, 14, 'K4', 13, 15.6, 26.6);
    P.mark(10.5, 3, '6'); P.mark(5, 22.4, '26·28'); P.mark(-11, 21.5, '29–30');
  });
  const first = panel(1, 0, 'PIĘTRO 1 (zieleń)', (P, r) => {
    r(0, 0, 7, 15, '101', C.p1, { fs: 18, sub: 'dzieci' }); r(7, 0, 14, 15, '102', C.p1, { fs: 18, sub: 'dzieci' }); r(14, 0, 20, 12, '103', C.p1, { fs: 18, sub: 'dzieci' });
    r(0, 17, 7, 32, '104', C.p1, { fs: 18, sub: 'dzieci' }); r(7, 17, 14, 32, '105', C.p1, { fs: 18, sub: 'dzieci' }); r(14, 20, 20, 32, '106', C.p1, { fs: 16, sub: 'wychowawczyni' });
    r(0, 15, 14, 17, '', '#bcd6bc');
    r(14, 12, 20, 20, 'KLATKA', C.stair, { fs: 15, sub: '↑ strych ↓ 0' });
    r(20, 4, 34, 32, '', C.p1); r(22.5, 10.5, 31.5, 29.5, 'pustka\nnad holem', C.none, { hatch: true, fs: 15, thin: true });
    r(23, 4, 29, 10, '', '#bcd6bc'); P.stairs(23, 4, 29, 10, 7); P.text(26, 8.6, 'schody ↑2', 14);
    r(30, 4, 34, 8, 'winda', '#c9b27a', { fs: 14 }); P.text(27, 31, 'galeria', 15);
    r(34, 4, 40, 16, 'GALERIA\nnad salą', C.p1, { fs: 15 }); r(34, 16, 40, 24, '107', C.p1, { fs: 18 }); r(34, 24, 40, 32, '108', C.p1, { fs: 18 });
    r(40, 4, 58, 28, 'sala balowa\n(pustka, 2 kondygnacje)', C.none, { hatch: true, fs: 16 });
    [[3.5, 15], [10.5, 15], [3.5, 17], [10.5, 17], [17, 12], [17, 20]].forEach(([x, y]) => P.door(x, y, 'h', 1.2));
    P.door(14, 16, 'v', 2); P.door(20, 16, 'v', 3); P.door(40, 10, 'v', 8, '#8a8170');
    P.win(0, 16, 'v', 1.6, '#2fbf4f'); P.text(-0.6, 19.3, 'okno,\ndrabina\npożarowa', 13, C.ink, null, 'end');
    P.cam(1.4, 16, 20, 16, 'K3', 14, 4.2, 20.6, 9);
    P.mark(3.5, 11, '18–19'); P.mark(17, 22.6, '25');
  });
  const second = panel(0, 1, 'PIĘTRO 2 (fiolet, ciemne drewno; tylko korpus)', (P, r) => {
    r(0, 0, 20, 32, 'strych skrzydła\n(bez przejścia)', C.none, { thin: true, fs: 16, color: '#6b6255' });
    r(20, 4, 34, 32, '', C.p2); r(22.5, 10.5, 31.5, 29.5, 'pustka\nnad holem', C.none, { hatch: true, fs: 15, thin: true });
    r(23, 4, 29, 10, '', '#cdbfe0'); P.stairs(23, 4, 29, 10, 7); P.text(26, 8.6, 'schody ↓', 14);
    r(30, 4, 34, 8, 'winda', '#c9b27a', { fs: 14 }); P.text(27, 31, 'galeria', 15);
    r(34, 4, 40, 12, '201', C.p2, { fs: 18 }); r(34, 12, 40, 20, '202', C.p2, { fs: 18 });
    r(34, 20, 40, 32, '203', C.p2, { fs: 18, sub: 'apartament,\nznaki\nokultystów' });
    r(40, 4, 58, 28, 'dach sali balowej', C.none, { thin: true, fs: 15, color: '#6b6255' });
    P.door(34, 8, 'v'); P.door(34, 16, 'v'); P.door(34, 26, 'v');
    P.mark(37, 30.2, '21–22');
  });
  const attic = panel(1, 1, 'STRYCH (tylko nad skrzydłem)', (P, r) => {
    r(0, 0, 20, 32, '', C.attic);
    r(14, 12, 20, 20, 'KLATKA', C.stair, { fs: 15, sub: '↓ 1 · barierka' }); P.line([[14.4, 12.6], [14.4, 19.4]], '#7a1a12', 5);
    r(2, 3, 8, 7, 'skrzynie:\nozdoby balowe', '#d6c2a0', { thin: true, fs: 13 });
    r(3, 22, 11, 28, 'meble pod\nprześcieradłami', '#d6c2a0', { thin: true, fs: 13 });
    P.win(10, 0, 'h', 2.4); P.text(10, -1.3, 'okienko dachowe', 13);
    P.text(1, 12, '① szelest, chichot', 15, C.blood, null, 'start'); P.text(1, 18.5, '② kroki za plecami', 15, C.blood, null, 'start');
    ghostMain(r, 'dach korpusu');
    P.mark(10.5, 15.3, '23–24');
  });
  const w = 2 * PW + 40, h = 2 * PH + 180;
  return svg(w, h, title(50, 70, 'Hotel X: PIWNICA, PIĘTRA I STRYCH') + `<text x="50" y="108" font-size="22" fill="#6b6255">Te same współrzędne co na planie parteru: klatka schodowa (pomarańczowa) jest zawsze w tym samym miejscu. Czerwona przerywana linia = ślad krwi (scena 25–26).</text>`
    + cellar + first + second + attic);
}

// ---------------------------------------------------------------- 3. PRZEKRÓJ
function section() {
  const SX = 20, SZ = 34, ox = 120, oz = 640; // ground level (z = 0) at pixel oz
  const X = (x) => ox + (x + 18) * SX, Z = (z) => oz - z * SZ;
  const o = [];
  const box = (a, z0, c, z1, label, fill, fs = 18, color = C.ink, tl = true) => {
    o.push(`<rect x="${X(a)}" y="${Z(z1)}" width="${(c - a) * SX}" height="${(z1 - z0) * SZ}" fill="${fill}" stroke="${C.ink}" stroke-width="2.5"/>`);
    if (label && tl) label.split('\n').forEach((l, i) => o.push(`<text x="${X(a) + 8}" y="${Z(z1) + fs + 4 + i * fs * 1.15}" font-size="${fs}" font-weight="700" fill="${color}">${esc(l)}</text>`));
    else if (label) label.split('\n').forEach((l, i, all) => o.push(`<text x="${(X(a) + X(c)) / 2}" y="${(Z(z0) + Z(z1)) / 2 + 6 + (i - (all.length - 1) / 2) * fs * 1.15}" font-size="${fs}" font-weight="700" fill="${color}" text-anchor="middle">${esc(l)}</text>`));
  };
  const line = (pts, color, w = 3, extra = '') => o.push(`<polyline points="${pts.map(([x, z]) => `${X(x)},${Z(z)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`);
  const txt = (x, z, s, fs = 18, color = C.ink, anchor = 'middle', weight = 700) => o.push(`<text x="${X(x)}" y="${Z(z)}" font-size="${fs}" font-weight="${weight}" fill="${color}" text-anchor="${anchor}">${esc(s)}</text>`);
  // earth
  o.push(`<rect x="${X(-18)}" y="${Z(0)}" width="${80 * SX}" height="${8 * SZ}" fill="#cbbd9f"/>`);
  line([[-18, 0], [62, 0]], C.ink, 2);
  txt(-17.5, 0.4, 'teren / ogród', 16, '#6b6255', 'start');
  // wing
  box(0, -3, 14, 0, 'piwnica: składzik, kotłownia', C.cellar, 16);
  box(0, 0, 14, 3.5, 'parter: bar, jadalnia', C.parter, 16);
  box(0, 3.5, 14, 7, 'piętro 1: pokoje dzieci', C.p1, 16);
  o.push(`<polygon points="${X(0)},${Z(7)} ${X(20)},${Z(7)} ${X(10)},${Z(11.5)}" fill="${C.attic}" stroke="${C.ink}" stroke-width="2.5"/>`);
  txt(8, 8.2, 'STRYCH', 18);
  // stair tower: flights zig-zag
  box(14, -3, 20, 7, '', C.stair);
  for (const [z0, z1] of [[-3, 0], [0, 3.5], [3.5, 7]]) {
    line([[14.5, z0 + 0.15], [19.5, (z0 + z1) / 2], [14.5, z1 - 0.15]], '#8a4b12', 3);
    line([[14, z1], [20, z1]], C.ink, 2);
  }
  line([[14.3, 7], [14.3, 8.1]], '#7a1a12', 4); txt(17, 9.5, 'KLATKA (pion)', 16, '#8a4b12');
  // main block
  box(20, -3, 34, 0, 'pralnia', C.cellar, 16);
  box(20, 0, 34, 10.5, '', '#f1dcae');
  line([[20, 3.5], [23, 3.5]], C.ink, 4); line([[31, 3.5], [34, 3.5]], C.ink, 4);
  line([[20, 7], [23, 7]], C.ink, 4); line([[31, 7], [34, 7]], C.ink, 4);
  txt(26.5, 9.6, 'HOL (otwarty do dachu)', 17); txt(21.5, 3.9, 'galeria 1', 13, C.ink, 'start', 400); txt(21.5, 7.4, 'galeria 2', 13, C.ink, 'start', 400);
  box(31.5, 0, 33.5, 7.6, '', '#c9b27a'); txt(32.5, 8.1, 'winda', 14);
  line([[24, 0], [28.5, 3.5]], '#8a6a2a', 4); line([[28.5, 3.5], [24, 7]], '#8a6a2a', 4); txt(26.3, 5.5, 'schody główne', 13, '#6a4a1a', 'middle', 400);
  box(34, 0, 40, 3.5, 'baza / foyer', C.base, 15);
  box(34, 3.5, 40, 7, 'galeria nad salą\npokoje 107–108', C.p1, 13);
  box(34, 7, 40, 10.5, '201–203', C.p2, 15);
  // ballroom
  box(40, 0, 58, 7, '', C.burnt);
  box(53, 0, 58, 1, '', '#6f6962'); line([[55, 1], [55, 7]], '#b3261e', 5); txt(47, 6.1, 'SALA BALOWA (2 kondygnacje)', 17, '#fff');
  txt(56.5, 2.2, 'scena', 14, '#fff'); line([[58, 1], [58, 3.2]], '#2fbf4f', 6);
  // bunker + tunnel
  box(-16, -6, -6, -3.2, 'BUNKIER (lata 80.)', C.bunker, 16);
  o.push(`<polygon points="${X(-6)},${Z(-4.2)} ${X(0)},${Z(-2.2)} ${X(0)},${Z(-3)} ${X(-6)},${Z(-5)}" fill="#a99" stroke="${C.ink}" stroke-width="2"/>`);
  txt(-3, -5.4, 'tunel za szafą', 14);
  // level labels
  [['STRYCH', 7.3], ['PIĘTRO 2', 7.3], ['PIĘTRO 1', 3.8], ['PARTER', 0.3], ['PIWNICA', -2.7]].forEach(([n, z], i) => { if (i !== 1) txt(-17.5, z + 0.6, n, 16, '#6b6255', 'start'); });
  txt(36.5, 11.2, 'PIĘTRO 2 tylko w korpusie', 15, '#6b6255');
  // the fall and the drag (scene 24–25)
  o.push(`<line x1="${X(17)}" y1="${Z(7.6)}" x2="${X(17)}" y2="${Z(3.9)}" stroke="${C.blood}" stroke-width="5" marker-end="url(#arrR)"/>`);
  line([[17.8, 3.7], [18.6, 0.3], [18.6, -2.6], [2, -2.6]], C.blood, 4, 'stroke-dasharray="8 6" marker-end="url(#arrR)"');
  txt(13.6, 6.0, 'upadek ↓', 16, C.blood, 'end');
  // cameras (side view): small red dots
  [[33.2, 2.6, 'K1'], [38.5, 2.4, 'K2'], [2, 4.6, 'K3'], [13.2, -0.6, 'K4']].forEach(([x, z, k]) => {
    o.push(`<circle cx="${X(x)}" cy="${Z(z)}" r="8" fill="${C.cam}"/><text x="${X(x)}" y="${Z(z) - 13}" font-size="16" font-weight="800" fill="${C.cam}" text-anchor="middle">${k}</text>`);
  });
  // player route: numbered stops in story order
  const at = { 1: [26, 0.7], 2: [29.5, 0.7], 3: [35.5, 0.55], 6: [9, -1.9], 8: [39, 1.7], 10: [23.5, 2.2], 12: [7, 1.2], 14: [47, 2.8], 16: [52, 1.4], 18: [7, 4.7], 21: [37, 8.1], 24: [8, 7.6], 26: [3.5, -1.1], 29: [-11, -2.4] };
  const order = [1, 2, 3, 6, 8, 10, 12, 3, 14, 16, 3, 18, 21, 24, 26, 3, 26, 29];
  line(order.map((n) => at[n]), C.route, 2, 'stroke-dasharray="2 7" stroke-opacity="0.45"');
  const lab = { 1: '1', 2: '2', 3: '3–5·13·17·20·27', 6: '6', 8: '7–9', 10: '10–11', 12: '12', 14: '14–15', 16: '16', 18: '18–19', 21: '21–22', 24: '23–24', 26: '26·28', 29: '29–30' };
  for (const [n, [x, z]] of Object.entries(at)) {
    const s = lab[n], w = Math.max(30, s.length * 10.5 + 14);
    o.push(`<rect x="${X(x) - w / 2}" y="${Z(z) - 15}" width="${w}" height="30" rx="15" fill="${C.route}" stroke="#fff" stroke-width="2"/><text x="${X(x)}" y="${Z(z) + 6}" font-size="16" font-weight="800" fill="#fff" text-anchor="middle">${s}</text>`);
  }
  // scene list
  const scenes = [
    'PROLOG P1–P6: biuro, szef, wybór ekipy, ulica, płot', '1 wejście do holu (drzwi zostają otwarte)', '2 odprawa: kto rozstawia którą kamerę', '3–5 baza: setup, kamery po kolei, pierwszy niepokój',
    '6 piwnica: popraw kabel K4 (pusto, rury)', '7–9 sala balowa zza drzwi, gazeta, śpiew w radiu', '10–11 drzwi główne zamknięte, okno zabite', '12 szukanie wyjścia (zaplecze, jadalnia)',
    '13 baza: na K2 drzwi sali są otwarte', '14–16 sala balowa: lalki, drzwi ewak., balon', '— koniec pierwszej połowy —', '17 baza: kłótnia, plan: drabina pożarowa',
    '18–19 piętro 1: pokoje dzieci, płacz', '20 baza: przewijanie, lalka w holu', '21–22 piętro 2: znaki; pierwsze zniknięcie', '23–24 klatka w górę, strych: upadek',
    '25 ranny na piętrze 1, wciągany w dół', '26 piwnica: ślad krwi kończy się przy szafie', '27 baza: nagrania, ostatnia osoba znika', '28 piwnica: lalka przed kamerą K4', '29–30 tunel, bunkier, cios',
  ];
  const lx = 120, ly = 960;
  o.push(`<text x="${lx}" y="${ly - 20}" font-size="24" font-weight="800" fill="${C.ink}">Trasa gracza (numery scen z docs/SCENY.md)</text>`);
  scenes.forEach((s, i) => o.push(`<text x="${lx + (i % 3) * 590}" y="${ly + 22 + Math.floor(i / 3) * 34}" font-size="20" fill="${i === 10 ? C.blood : C.ink}" font-weight="${i === 10 ? 800 : 400}">${esc(s)}</text>`));
  return svg(1820, 1240, title(120, 70, 'Hotel X: PRZEKRÓJ (zachód → wschód)') + `<text x="120" y="108" font-size="22" fill="#6b6255">Schemat, wysokości powiększone. Klatka schodowa idzie prosto: strych → piętro 1 → parter → piwnica. Czerwone strzałki: upadek i droga rannego.</text>` + o.join(''));
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, channel: process.env.CHROME_PATH ? undefined : 'chromium' });
const page = await browser.newPage();
for (const [file, s] of [['1-parter.png', parter()], ['2-piwnica-pietra-strych.png', floors()], ['3-przekroj.png', section()]]) {
  const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/);
  await page.setViewportSize({ width: +w, height: +h });
  await page.setContent(`<html><body style="margin:0">${s}</body></html>`);
  await page.screenshot({ path: OUT + file });
  console.log('wrote', file, w + '×' + h);
}
await browser.close();
