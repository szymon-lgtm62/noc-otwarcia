// node scripts/street-shots.js [name …]: pictures of the street and the fence of the prologue, 844×390 as on a phone, in screenshots/street/ (OUT=name: another folder there; W, H: another size). Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2), out = `screenshots/${process.env.OUT || 'street'}`;
// metres on the road, how far to the left of its middle, seconds to let go by, what to do then:
//   look: [yaw, pitch]; crew: the three people; hud: with buttons and subtitles; choose: [number of the answer, seconds after it]; near: a person from this many metres; from/to: a picture from anywhere; quiet: no talks;
//   fire: [the crew's M or Z, second of the hand-over (negative: before they have come up)]; sign: seconds after the letter has lit up; every: a row of pictures every so many seconds (n of them) while walking on
const E = Math.PI / 2, ALL = ['ewa', 'magda', 'tomek'];
const SHOTS = [
  ['01-start', 0, 0, 2.6, {}],
  ['02-start-talk', 0, 0, 5, { hud: true }],
  ['03-lamp1', 9, 1, 2, { quiet: true }],
  ['04-choice', 9.2, 0, 4.5, { hud: true, crew: ['magda', 'tomek', 'zbyszek'] }],
  ...['M', 'Z'].flatMap((who) => [['a-comes', -0.1], ['b-takes', 0.55], ['c-spark', 1.38], ['d-flame', 2.5], ['e-smoke', 3.45], ['f-gives-back', 3.68], ['g-pocket', 4.15], ['h-walks-on', 8.6]].map(([n, t]) => [`50-${who}-${n}`, 8.6, 0, 0, { fire: t, crew: who === 'M' ? ALL : ['ewa', 'tomek', 'zbyszek'] }])),
  ...[65, 75, 85, 95, 105, 115].map((m) => [`60-hotel-${String(m).padStart(3, '0')}`, m, 0, 1, { quiet: true, look: [-Math.atan2(31.5 - (m - 88.5), 31), 0.1 + (m - 65) * 0.005] }]),
  ...[['a-buzz', -1], ['b-lit', 0.5], ['c-out', 1.6]].map(([n, t]) => [`61-letter-${n}`, 114, 0, 0, { sign: t, look: [-0.24, 0.52] }]),
  ...Array.from({ length: 24 }, (_, i) => [`62-gate-${String(i).padStart(2, '0')}`, 103, 0, 0, { quiet: true, walk: 1 + i * 0.5, look: [-0.95, 0] }]),
  ['05-lamp2', 23, -1, 2, { quiet: true }],
  ['06-lamp3', 36, 1, 2, { quiet: true }],
  ['07-block', 30, 0, 1, { quiet: true, look: [Math.PI + 0.9, 0.2] }],
  ['08-window', 45, 0, 1, { quiet: true, look: [Math.PI, 0.17] }],
  ['09-window-drawn', 49, 0, 1.6, { quiet: true, look: [Math.PI, 0.17], window: true }],
  ['10-back', 48, 0, 1, { quiet: true, look: [0, 0.02] }],
  ['11-corner', 57, 0, 1, { quiet: true, look: [-2.35, 0.02] }],
  ['12-after-corner', 64, 0, 1, { quiet: true }],
  ['13-glow', 70, 0, 1, { quiet: true, look: [-E + 0.25, 0.1] }],
  ['14-hall', 77, 0, 1, { quiet: true, look: [-E + 0.6, 0.08] }],
  ['14a-hall-early', 71, 0, 1, { quiet: true, look: [-E + 0.8, 0.08] }],
  ['14b-straight', 78, 0, 1, { quiet: true }],
  ['15-front', 88, 0, 1, { quiet: true, look: [-E + 0.4, 0.12] }],
  ['16-front-near', 100, 0, 1, { quiet: true, look: [-E + 0.75, 0.16] }],
  ['17-gate', 116, 0, 1, { quiet: true, look: [-0.35, 0.18] }],
  ['18-candles', 113, 1.2, 1, { quiet: true, look: [-0.9, -0.2] }],
  ['19-gate-choice', 114.2, 0, 26, { hud: true, look: [-0.1, 0.05] }],
  ['20-climb', 114.2, 0, 26, { look: [0, 0.05], choose: [0, 6.6] }],
  ['21-after-a', 114.2, 0, 26, { hud: true, choose: [0, 19] }],
  ['22-cut', 114.2, 0, 26, { choose: [1, 8.6] }],
  ['23-after-b', 114.2, 0, 26, { choose: [1, 19] }],
  ['24-pick', 114.2, 0, 26, { choose: [2, 6.6], crew: ['magda', 'tomek', 'zbyszek'] }],
  ['25-after-c', 114.2, 0, 26, { choose: [2, 21], crew: ['magda', 'tomek', 'zbyszek'] }],
  // the three ways in, every half a second from the answer to the first steps inside: through your eyes (me) and from the side; a sheet of all pictures of each row beside them
  ...['A', 'B', 'C'].flatMap((way, i) => ['EMT', 'EMZ', 'ETZ', 'MTZ'].flatMap((team) => ['me', 'side'].map((v) => [`70-${way}-${v}-${team}`, 114.2, 0, 26, { seq: { way: i, view: v }, crew: [...team].map((c) => ({ E: 'ewa', M: 'magda', T: 'tomek', Z: 'zbyszek' })[c]) }]))),
  ['71-side-1', 114.2, 0, 1, { inside: [64.6, 27.5, 0.6], look: [0, 0] }], ['71-side-2', 114.2, 0, 1, { inside: [63.5, 30, Math.PI], look: [0, 0] }], ['71-side-3', 114.2, 0, 1, { inside: [62.5, 38, Math.PI + 0.5], look: [0, 0] }], ['71-side-4', 114.2, 0, 1, { inside: [61.5, 45, 1.9], look: [0, 0] }], ['71-side-5', 114.2, 0, 1, { inside: [57, 47.5, 1.5], look: [0, 0] }], ['71-side-6', 114.2, 0, 1, { inside: [63.5, 26, -0.1], look: [0, 0] }],
  ['26-front-full', 120, 0, 1, { quiet: true, from: [31.5, 1.7, 65], to: [31.5, 9, 42], hide: true }],
  ['27-hall-side', 120, 0, 1, { quiet: true, from: [-12, 1.7, 61], to: [22, 7, 14], hide: true }],
  ...['ewa', 'magda', 'tomek', 'zbyszek'].flatMap((id) => [[`3${'ewa magda tomek zbyszek'.split(' ').indexOf(id)}-${id}-near`, 9, 0, 1.5, { quiet: true, near: [id, 1.5] }], [`4${'ewa magda tomek zbyszek'.split(' ').indexOf(id)}-${id}-5m`, 9, 0, 1.5, { quiet: true, near: [id, 5] }]]),
];
const server = await preview({ preview: { port: 4177 } });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
mkdirSync(out, { recursive: true });
const todo = SHOTS.filter(([name]) => !only.length || only.some((x) => name.startsWith(x)));
await Promise.all(Array.from({ length: Math.min(4, todo.length) }, async () => { // four pages at once
const page = await browser.newPage({ viewport: { width: +process.env.W || 844, height: +process.env.H || 390 } });
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('  console:', m.text().slice(0, 600)));
page.on('pageerror', (e) => { console.log('  error:', e.message, e.stack); process.exit(1); });
await page.goto(server.resolvedUrls.local[0] + '?debug');
await page.waitForFunction(() => window.__game?.ready);
await page.click('#menu button:text-is("▶ NOWA TAŚMA")');
await page.click('[data-slot="1"]');
await page.click('#menu button:text-is("▶ GRAJ")');
await page.waitForFunction(() => window.__game.state === 'play');
while (todo.length) {
  const [name, road, left, wait, o] = todo.shift(); const files = [];
  const s = await page.evaluate(async ([road, left, wait, o, ALL]) => {
    const G = window.__game, Q = G.streetParts();
    G.debugPanel(false); G.pause(true);
    const team = o.crew || (o.near?.[0] === 'zbyszek' ? ['magda', 'tomek', 'zbyszek'] : ALL);
    G.toStreet(road, team);
    const p = G.pos();
    if (left) G.teleport(p.x + (road < 60 ? left : 0), p.z - (road < 60 ? 0 : left), p.yaw, p.pitch, p.f);
    if (o.look) G.teleport(G.pos().x, G.pos().z, o.look[0], o.look[1], p.f);
    window.__ready ??= Q.ready; Q.ready = o.quiet ? () => false : window.__ready;
    G.tick(2.4 + wait);
    if (o.look) { G.teleport(G.pos().x, G.pos().z, o.look[0], o.look[1], p.f); G.tick(0.05); }
    if (o.fire !== undefined) { for (let i = 0; i < 300 && !(G.choice && G.scene === 'street_lighter'); i++) G.tick(0.1, { moveY: i < 12 ? 1 : 0 }); G.choose(0); for (let i = 0; i < 900 && !(G.street.fire.on && (o.fire < 0 ? G.street.fire.hand && G.street.fire.shown : G.street.fire.t >= Math.min(o.fire, 4.5))); i++) G.tick(1 / 30); if (o.fire < 0) G.tick(0.5); if (o.fire > 5) for (let i = 0; i < (o.fire - 4.5) * 30; i++) G.tick(1 / 30, { moveY: 1 }); }
    if (o.walk) { G.teleport(G.pos().x, G.pos().z, -Math.PI / 2, 0, p.f); G.tick(1.5); for (let i = 0; i < o.walk * 30; i++) G.tick(1 / 30, { moveY: G.street.way < 114 ? 1 : 0 }); G.teleport(G.pos().x, G.pos().z, o.look[0], o.look[1], p.f); G.tick(0.01); }
    if (o.sign !== undefined) { const up = () => G.teleport(G.pos().x, G.pos().z, o.look[0], o.look[1], p.f); for (let i = 0; i < 900 && G.street.sign < (o.sign < 0 ? 1 : 2); i++) { G.tick(1 / 30); if (o.sign > 0) up(); } if (o.sign > 0) G.tick(o.sign); up(); G.tick(0.01); }
    if (o.inside) { for (let i = 0; i < 1200 && !G.choice; i++) G.tick(1 / 30); G.choose(1); for (let i = 0; i < 900 && G.street.where !== 'grounds'; i++) G.tick(1 / 30); G.tick(8); G.teleport(...o.inside, 0, p.f); G.tick(0.1); }
    if (o.seq) { for (let i = 0; i < 1200 && !G.choice; i++) G.tick(1 / 30); G.choose(o.seq.way); }
    if (o.choose) { G.choose(o.choose[0]); G.tick(o.choose[1]); }
    if (o.near) {
      const c = Q.crewOf().find((c) => c.id === o.near[0]), d = o.near[1];
      for (const other of Q.crewOf()) if (other !== c) other.fig.mesh.visible = false;
      c.fig.pose({ walked: 0.3, gait: d > 3 ? 1 : 0, yaw: 0.25, pitch: 0, talk: d > 3 ? 0 : 0.5, t: 1 }); const a = c.yaw + 0.35; G.view({ from: [c.x - Math.sin(a) * d, d > 3 ? 1.6 : 1.55, c.z - Math.cos(a) * d], to: [c.x, d > 3 ? 1 : 1.35, c.z], fov: d > 3 ? 40 : 50 });
    }
    if (o.from) { if (o.hide) for (const c of Q.crewOf()) c.fig.mesh.visible = false; G.view({ from: o.from, to: o.to, fov: 62 }); }
    document.getElementById('hint').hidden = true;
    for (const id of ['top', 'subs', 'choices', 'task', 'guide', 'guide-way']) { const e = document.getElementById(id); if (e) e.style.visibility = o.hud ? '' : 'hidden'; }
    await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(d))));
    const r = G.stats();
    return { ...r, way: G.street?.way, scene: G.scene, choice: G.choice };
  }, [road, left, wait, o, ALL]);
  if (o.seq) { // walk on by yourself as soon as you stand inside; three seconds later it is over
    const step = +process.env.STEP || 0.5; let after = 0;
    for (let i = 0; i < 160 && after < (+process.env.AFTER || 7); i++) {
      const t = await page.evaluate(async ([v, way, step]) => { const G = window.__game; for (let k = 0; k < step * 30; k++) { const inn = G.street?.where === 'grounds'; if (inn && way === 0) { const p = G.pos(); G.tick(1 / 30, { moveY: 0, lookX: Math.abs(p.yaw) < 2.9 ? -0.06 : 0 }); } else G.tick(1 / 30, { moveY: inn ? 1 : 0 }); }
        if (v === 'side') G.view([{ from: [34.2, 1.7, 57.9], to: [32, 1.55, 56.1], fov: 60 }, { from: [69.3, 1.5, 24.9], to: [67.3, 0.9, 27.3], fov: 60 }, { from: [69.3, 1.6, 37], to: [67.2, 1, 39.1], fov: 60 }][way]);
        document.getElementById('guide')?.style.setProperty('visibility', 'hidden'); await new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d))); return { inside: G.street?.where === 'grounds', calls: G.stats().calls, sub: G.subtitle, dark: G.dark }; }, [o.seq.view, o.seq.way, step]);
      if (t.inside) after++; s.calls = Math.max(s.calls, t.calls); files.push([(await page.screenshot({ animations: 'disabled', type: 'jpeg', quality: 80 })).toString('base64'), `${((i + 1) * step).toFixed(1)} s${t.inside ? ' · w środku' : ''}${t.sub ? ' · ' + t.sub : ''}`]);
    }
    if (process.env.FROM) files.splice(0, files.length, ...files.filter((_, i) => (i + 1) * step >= +process.env.FROM && (i + 1) * step <= +process.env.TO)); const sheet = await browser.newPage({ viewport: { width: 1688, height: 400 } }), PER = 24; for (let n = 0; n * PER < files.length; n++) { const COLS = +process.env.COLS || 4; await sheet.setContent(`<body style="margin:0;background:#111;color:#fff;font:15px sans-serif;display:grid;grid-template-columns:repeat(${COLS},1fr);gap:3px">${files.slice(n * PER, (n + 1) * PER).map(([d, t]) => `<div><img style="width:100%;display:block" src="data:image/jpeg;base64,${d}">${t}</div>`).join('')}`); await sheet.waitForTimeout(150); await sheet.screenshot({ path: `${out}/${name}-${n + 1}.jpg`, fullPage: true, type: 'jpeg', quality: 82 }); } await sheet.close();
    console.log(`${name}: ${files.length} pictures, up to ${s.calls} draw calls`); continue;
  }
  await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' });
  console.log(`${name}: ${s.calls} draw calls, ${(s.triangles / 1000).toFixed(1)}k triangles, ${s.way?.toFixed(1)} m ${s.scene || ''} ${s.choice || ''}`);
}
}));
await browser.close();
await new Promise((done) => server.httpServer.close(done));
process.exit(0);
