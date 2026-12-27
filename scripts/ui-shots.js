// node scripts/ui-shots.js [name …]: everything on the screen that is tapped or read (menu, choices, task, subtitles, monitor, tester), in screenshots/ui/ (OUT=name: another folder there; W, H: size of the screen; DPR: pixels of the screen for each of them, a phone has 3; SUBS=0, 1, 2: size of the letters). Run `vite build` first.
import { chromium } from 'playwright-core';
import { preview } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2), out = `screenshots/${process.env.OUT || 'ui'}`, W = +process.env.W || 844, H = +process.env.H || 390, subs = +(process.env.SUBS ?? 1);
const want = (name) => !only.length || only.some((x) => name.startsWith(x));
mkdirSync(out, { recursive: true });
const server = await preview({ preview: { port: 4181 } });
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist'] });
const context = await browser.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1000, isMobile: W < 1000, deviceScaleFactor: +process.env.DPR || 1 }), page = await context.newPage();
page.on('pageerror', (e) => console.log('  error:', e.message));
await page.addInitScript((subs) => { try { const s = JSON.parse(localStorage.getItem('noc-otwarcia.settings') || '{}'); localStorage.setItem('noc-otwarcia.settings', JSON.stringify({ ...s, subs })); } catch {} }, subs);
await page.goto(server.resolvedUrls.local[0] + '?debug', { timeout: 90000 });
await page.evaluate(() => document.fonts.ready);
const shot = async (name) => { if (want(name)) { await page.screenshot({ path: `${out}/${name}.png`, animations: 'disabled' }); console.log(name); } };
const menu = (text) => page.click(`#menu button:text-is("${text}")`);

await page.waitForFunction(() => window.__game?.ready);
await shot('01-menu');
await menu('USTAWIENIA'); await shot('02-settings'); await page.click('#menu [data-page=settings] [data-go=main]');
await page.click("#menu [data-go=slots-new]"); await shot('03-slots');
await page.click('[data-slot="1"]'); await shot('04-calibration');
await page.evaluate(() => { const t = document.getElementById('tape'); t.hidden = false; t.style.setProperty('--k', 0.4); t.querySelector('u').style.width = '40%'; t.querySelector('.pct').textContent = '40%'; }); await shot('05-tape');
await page.evaluate(() => { document.getElementById('tape').hidden = true; const l = document.getElementById('lost'); l.hidden = false; }); await shot('06-lost'); await page.evaluate(() => { document.getElementById('lost').hidden = true; });
await page.click("#menu [data-go=play]");
await page.waitForFunction(() => window.__game.state === 'play');
await page.waitForFunction(() => window.__game.toHall && window.__game.level); 

// what has to happen first: [name, place, what to wait for, then]
const G = [
  ['10-office-hint', 'office:office_fire', '() => true'],
  ['11-office-talk', 'office:office_boss', '() => G.choice'],
  ['12-office-hand', 'office:office_phone', '() => document.querySelector("#choices [data-hand]")'],
  ['20-street-hint', 'street:0', '() => true', '() => {}'],
  ['21-street-talk', 'street:64', '() => G.choice'],
  ['22-gate', 'street:114.2', '() => G.choice'],
  ['30-talk', 'entrance', '() => { follow(); return G.scene === "enter_hall" && G.choice; }'],
  ['31-hand', 'entrance', '() => { follow(); if (G.choice) G.choose(0); if (G.task?.id === "door") G.teleport(31.5, 39.3, Math.PI, 0, 1); return document.querySelector("#choices [data-hand]"); }'],
  ['32-who', 'split', '() => G.scene === "split" && G.choice'],
  ['33-radio-call', 'cable', '() => true', '() => { G.say("idle2", true); G.tick(1); }'],
  ['34-radio-held', 'cable', '() => true', '() => { G.drain(); G.say("idle2", true); G.tick(0.5); G.action("radio"); G.tick(0.3); }'],
  ['35-done', 'cable', '() => true', '() => { G.doneTask(G.task.id); }'],
  ['36-help', 'cable', '() => true', '() => { G.action("hint"); }'],
  ['37-act', 'exit', '() => { G.teleport(31.5, 2.7, 0, 0, 1); return G.scene === "fire_exit" && G.choice; }'],
  ['40-monitor', 'k3', '() => true', '() => { G.sit(); G.tick(1); }'],
  ['41-monitor-radio', 'k3', '() => { if (!G.monitor.sitting) G.sit(); return G.scene === "first_unease" && G.choice; }'],
  ['42-monitor-one', 'k3', '() => { if (!G.monitor.sitting) G.sit(); return G.scene === "first_unease" && G.choice; }', '() => { G.enlarge(2); G.tick(1); }'],
  ['43-monitor-wind', 'snow', '() => { if (!G.monitor.sitting) G.sit(); return true; }', '() => { G.enlarge(0); G.tick(6); G.wind(-1); G.tick(2); }'],
];
await page.evaluate(() => {
  const near = { enter: [31.5, 35.5, 0], window: [27.5, 34, 2.6], bag: [35.3, 35, -1.9], gather: [31.5, 35, 0] };
  window.follow = () => { const G = window.__game, n = near[G.task?.id], p = G.pos(); if (n && Math.hypot(p.x - n[0], p.z - n[1]) > 2.5) G.teleport(n[0], n[1], n[2], 0, 1); };
});
for (const [name, place, until, then] of G) {
  if (!want(name)) continue;
  const state = await page.evaluate(async ([place, until, then]) => {
    const G = window.__game, [kind, at] = place.split(':'); G.debugPanel(false); G.pause(true); if (G.monitor.sitting) G.stand(); document.getElementById('msg').textContent = '';
    kind === 'office' ? G.toOffice(at) : kind === 'street' ? G.toStreet(+at) : G.toHall(kind);
    const ok = new Function('G', `return ${until}`)(G); G.tick(0.5); let i = 0; for (; i < 1200 && !ok(); i++) { G.tick(0.1); if (i % 40 === 0) await new Promise(requestAnimationFrame); }
    if (then) new Function('G', `return ${then}`)(G)();
    await new Promise((d) => setTimeout(d, 350));
    return `${i < 1200 ? '' : '!! '}${G.scene} ${G.task?.id} ${JSON.stringify(G.choice)}`;
  }, [place, until, then]);
  await page.screenshot({ path: `${out}/${name}.png` }); console.log(name, state);
}
// the moment after a tap: yours stays, light, the others go out
if (want('38')) { await page.evaluate(() => { const G = window.__game; G.showChoices(['Sprawdźmy je.', 'Zostaw. Do roboty.', 'Wracamy.']); G.hud.picked(1); G.showChoices(null); }); await page.waitForTimeout(60); await page.screenshot({ path: `${out}/38-picked.png` }); console.log('38-picked'); }
// the brightest and the darkest place, and the three longest answers
if (want('5')) {
  const long = ['Zostań jeszcze chwilę, nagrywa się.', 'To przeciąg, wracaj do roboty.', 'Od tyłu, przez dostawy.'];
  for (const [name, place] of [['50-snow', 'street:20'], ['51-paper', 'paper'], ['52-dark', 'smoke']]) {
    await page.evaluate(async ([place, long]) => {
      const G = window.__game, [kind, at] = place.split(':'); G.pause(true); if (G.monitor.sitting) G.stand();
      if (kind === 'street') { G.toStreet(+at); G.tick(1); G.lookAt?.(); } else { G.toHall(kind); G.tick(0.5); }
      document.getElementById('msg').textContent = '';
      if (kind === 'paper') { G.teleport(45, 38.9, Math.PI, -0.3, 1); G.tick(3); if (G.monitor.sitting) G.stand(); G.teleport(31.7, 22, 0, -0.5, 1); for (let i = 0; i < 400 && !document.querySelector('#choices [data-hand]'); i++) G.tick(0.1); G.action('hand'); G.tick(3.5); }
      G.showChoices(long); G.showSubtitle('W Nowy Rok gazety nie wychodzą. Więc kto to wydrukował i kiedy?', 60, 'Magda');
      await new Promise((d) => setTimeout(d, 300));
    }, [place, long]);
    await page.screenshot({ path: `${out}/${name}.png` }); console.log(name);
  }
}
await page.evaluate(() => { const G = window.__game; G.showChoices(null); G.toHall('cable'); G.tick(0.5); G.pause(false); G.action('pause'); }); await page.waitForTimeout(200);
await shot('60-pause');
await page.click('#pause [data-go=settings]'); await shot('61-pause-settings'); await page.click('#pause [data-page=settings] [data-go=main]');
for (const [i, name] of ['moments', 'note', 'notes', 'choices'].entries()) { await page.evaluate((n) => { const t = window.__game.tester; t.close(); t.open(n); }, name); await page.waitForTimeout(100); await shot(`6${i + 2}-tester-${name}`); }
await page.evaluate(() => { window.__game.tester.close(); document.getElementById('ending').hidden = false; }); await shot('70-ending'); await page.evaluate(() => { document.getElementById('ending').hidden = true; });
if (W < 1000 && want('71')) { await page.setViewportSize({ width: H, height: W }); await shot('71-upright'); await page.setViewportSize({ width: W, height: H }); }
// a cassette with a night on it
if (want('72')) { await page.evaluate(() => { window.__game.save(1); }); await page.reload(); await page.waitForFunction(() => window.__game?.ready); await shot('72-menu-again'); await page.click("#menu [data-go=slots-load]"); await shot('73-slots-load'); }
await browser.close(); await new Promise((done) => server.httpServer.close(done)); process.exit(0);
