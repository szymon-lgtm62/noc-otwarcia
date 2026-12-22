import { PL } from './content/pl.js';
import { T } from './tuning.js';
import { WALLS } from './legend.js';
import { SCENES } from './content/scenes.js';
import { logEntries, perf, VERSION } from './log.js';
import { pending } from './clock.js';

// Debug panel (?debug in the URL, triple tap in the top-left corner, or the ` key):
// FPS (average and worst of the last 10 s), draw calls, GPU memory, map from above (tap = teleport), room teleports,
// fog/flashlight/light toggles; tab "Dziennik" with the event log and "Kopiuj raport" (text to paste to Claude).
// Also exposes window.__game for automated tests (scripts/check.js).
// "true" → true, "3" → 3, anything else stays text
const parseValue = (v) => (v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(v) ? +v : v);

export function createDebug(game) {
  const { level, player, renderer, scene, fx } = game;
  const panel = document.createElement('div');
  panel.id = 'debug';
  panel.innerHTML = `<div class="tabs"><button data-tab="tools">${PL.debug.tools}</button><button data-tab="log">${PL.debug.log}</button><button class="copy">${PL.debug.copy}</button></div>` +
    `<div class="stats"></div><div class="tab-tools"><canvas></canvas><small>${PL.debug.tapMap}</small><div class="btns"></div></div><pre class="tab-log" hidden></pre>`;
  document.body.append(panel);
  const stats = panel.querySelector('.stats'), cv = panel.querySelector('canvas'), btns = panel.querySelector('.btns');
  const tools = panel.querySelector('.tab-tools'), logView = panel.querySelector('.tab-log'), copyBtn = panel.querySelector('.copy');
  const logText = () => logEntries().map((e) => `${e.at.slice(5, 19).replace('T', ' ')} ${e.type}${e.n > 1 ? ' ×' + e.n : ''}: ${e.text}`).join('\n') || '-';
  panel.querySelector('.tabs').addEventListener('click', (e) => {
    const tab = e.target.dataset?.tab;
    if (!tab) return;
    tools.hidden = tab !== 'tools';
    logView.hidden = tab !== 'log';
    panel.classList.toggle('wide', tab === 'log');
    if (tab === 'log') logView.textContent = logText();
  });

  const S = 4; // minimap pixels per tile
  cv.width = level.w * S;
  cv.height = level.h * S;
  const g = cv.getContext('2d');
  const bg = document.createElement('canvas');
  bg.width = cv.width;
  bg.height = cv.height;
  const gb = bg.getContext('2d');
  for (let z = 0; z < level.h; z++)
    for (let x = 0; x < level.w; x++) {
      const c = level.at(x, z);
      gb.fillStyle = WALLS.includes(c) ? (c === '#' ? '#333' : '#866') : level.isSolid(x, z) ? '#575' : c === 'D' ? '#aa8' : '#9a9a9a';
      gb.fillRect(x * S, z * S, S, S);
    }

  const button = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => fn(b);
    btns.append(b);
    return b;
  };
  const toggle = (label, get, set) => {
    const b = button(label, () => { set(!get()); b.classList.toggle('off', !get()); });
    b.classList.toggle('off', !get());
  };
  const fog = scene.fog;
  toggle(PL.debug.fog, () => !!scene.fog, (on) => { scene.fog = on ? fog : null; });
  toggle(PL.debug.flashlight, () => player.light.visible, (on) => { player.light.visible = on; });
  toggle(PL.debug.bright, () => fx.bright, (on) => { fx.bright = on; });
  button(PL.debug.cooldown, () => { game.events.cooldown = 0; });
  button(PL.debug.clock, () => { game.camcorder.state.clock += 600; });
  for (const room of level.rooms) button(room.name, () => player.teleport(room.x, room.z));
  // scenes: jump to a scene, answer the open choice, set a flag ("name=value")
  const pick = document.createElement('select');
  pick.innerHTML = SCENES.map((s) => `<option>${s.id}</option>`).join('');
  btns.append(pick);
  button(PL.debug.scene, () => game.scenes.start(pick.value));
  for (const i of [0, 1, 2]) button(PL.debug.choose(i + 1), () => game.scenes.choose(i));
  const flagIn = document.createElement('input');
  flagIn.placeholder = 'flaga=wartość';
  btns.append(flagIn);
  button(PL.debug.flag, () => { const [k, v = 'true'] = flagIn.value.split('='); if (k) game.scenes.flags[k.trim()] = parseValue(v.trim()); });
  button(PL.debug.close, () => setVisible(false));

  cv.addEventListener('pointerdown', (e) => {
    const rect = cv.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * level.w), z = Math.floor(((e.clientY - rect.top) / rect.height) * level.h);
    if (!level.isSolid(x, z)) player.teleport(x + 0.5, z + 0.5);
  });

  let acc = 0, visible = false, times = [];
  function setVisible(on) {
    visible = on;
    acc = 0;
    panel.style.display = on ? 'block' : 'none';
  }
  // FPS of the last 10 s of play (real time): average, and the worst = the longest gap between two frames.
  // A gap over 1 s is a pause or the page being away, not a frame (a real hitch that long is in the log as 'slow').
  function fps() {
    let gap = 0, span = 0, n = 0;
    for (let i = 1; i < times.length; i++) {
      const d = times[i] - times[i - 1];
      if (d > 1000) continue;
      span += d; n++; gap = Math.max(gap, d);
    }
    return n ? { avg: Math.round((n * 1000) / span), worst: Math.round(1000 / gap) } : { avg: 0, worst: 0 };
  }
  const memory = () => { const m = renderer.info.memory; return `geometrie ${m.geometries} · tekstury ${m.textures} · programy ${renderer.info.programs?.length ?? '-'} · zadania ${pending()}`; };

  // Everything Claude needs to know about this phone and this session, as plain text
  function report() {
    const p = player.state, info = renderer.info.render, f = fps();
    return [
      `Noc Otwarcia ${VERSION} · raport ${new Date().toLocaleString('pl-PL')}`,
      `Przeglądarka: ${navigator.userAgent}`,
      `Ekran: ${innerWidth}×${innerHeight} @${devicePixelRatio} · obraz ${renderer.domElement.width}×${renderer.domElement.height} · limit ${game.fpsCap} kl./s`,
      `FPS (10 s): średnio ${f.avg}, najgorzej ${f.worst} · najdłuższa klatka ${Math.round(perf.longest)} ms`,
      `Rysowanie: ${info.calls} wywołań, ${(info.triangles / 1000).toFixed(1)}k trójkątów · ${memory()}`,
      `Gra: ${game.state} · kaseta ${game.slot} · x ${p.x.toFixed(1)} z ${p.z.toFixed(1)} · ${game.events.zoneOf(p.x, p.z) || '-'} · scena ${game.scenes.current || '-'} · dźwięk ${game.audio.ctx.state}`,
      'Dziennik:',
      logText(),
    ].join('\n');
  }
  copyBtn.addEventListener('click', () => {
    const text = report(), done = (ok) => { copyBtn.textContent = ok ? PL.debug.copied : PL.debug.copyFail; };
    // fallback (no clipboard permission): show the report in the log tab, selected, for a manual copy
    const manual = () => {
      tools.hidden = true; logView.hidden = false; logView.textContent = text; panel.classList.add('wide');
      try { getSelection().selectAllChildren(logView); done(document.execCommand('copy')); } catch { done(false); }
    };
    try { navigator.clipboard.writeText(text).then(() => done(true), manual); } catch { manual(); }
  });

  function frame(dt) {
    const now = performance.now();
    times.push(now);
    while (now - times[0] > 10000) times.shift();
    acc += dt;
    if (!visible || acc < 0.5) return;
    const p = player.state, info = renderer.info.render, f = fps();
    stats.textContent = `FPS ${f.avg} (najgorzej ${f.worst}) · DC ${info.calls} · ${(info.triangles / 1000).toFixed(1)}k tri\n` +
      `${memory()}\n` +
      `${renderer.domElement.width}×${renderer.domElement.height} · x ${p.x.toFixed(1)} z ${p.z.toFixed(1)}
` +
      `${game.events.zoneOf(p.x, p.z) || '-'} · obroty ${game.events.flags.turns} · cd ${Math.round(game.events.flags.cooldown)}s\n` +
      `scena ${game.scenes.current || '-'}${game.scenes.choice ? ' · wybór: ' + game.scenes.choice.join(' / ') : ''}\n` +
      `flagi ${JSON.stringify(game.scenes.flags)}`;
    acc = 0;
    g.drawImage(bg, 0, 0);
    g.fillStyle = '#f33';
    g.fillRect(p.x * S - 2, p.z * S - 2, 4, 4);
    g.fillStyle = '#ff0';
    for (const d of game.dolls.list) g.fillRect(d.x * S - 1, d.z * S - 1, 2, 2);
    g.strokeStyle = '#f33';
    g.beginPath();
    g.moveTo(p.x * S, p.z * S);
    g.lineTo((p.x - Math.sin(p.yaw) * 2.5) * S, (p.z - Math.cos(p.yaw) * 2.5) * S);
    g.stroke();
  }

  // Test hooks
  window.__game = {
    ready: true,
    get state() { return game.state; },
    get camcorder() { return { ...game.camcorder.state }; },
    get flags() { return { ...game.events.flags }; },
    get door() { return level.entrance && { open: level.entrance.open, angle: level.entrance.angle, x: level.entrance.x, z: level.entrance.z }; },
    get audioState() { return game.audio.ctx.state; },
    get scene() { return game.scenes.current; },
    get choice() { return game.scenes.choice; },
    get sceneFlags() { return { ...game.scenes.flags }; },
    get scenesDone() { return [...game.scenes.done]; },
    startScene: (id) => game.scenes.start(id),
    choose: (i) => game.scenes.choose(i),
    setFlag: (k, v) => { game.scenes.flags[k] = v; },
    later: (seconds, fn) => game.later(seconds, fn),
    get fpsCap() { return game.fpsCap; },
    get rendered() { return game.rendered; },
    get dolls() { return game.dolls.list.map((d) => ({ ...d })); },
    set cooldown(v) { game.events.cooldown = v; },
    get ballroomDoor() { return level.grandDoor && { open: level.grandDoor.open, x: level.grandDoor.x, z: level.grandDoor.z }; },
    get subtitle() { return document.getElementById('subs').textContent; },
    showSubtitle: (text, seconds) => game.hud.subtitle(text, seconds),
    get silent() { return game.audio.silent; },
    silence: (seconds) => game.audio.silence(seconds),
    zone: (x, z) => game.events.zoneOf(x, z),
    pause: (on) => { game.paused = on; },
    // the next game step throws once (test: one broken frame must not stop the game)
    breakFrame: () => { const u = game.shots.update; game.shots.update = () => { game.shots.update = u; throw new Error('test: broken frame'); }; },
    // the next "look at" step throws once (test: a broken scene step ends the scene, the game goes on)
    breakStep: () => { const l = player.lookAt; player.lookAt = () => { player.lookAt = l; throw new Error('test: broken scene'); }; },
    save: (slot) => { const old = game.slot; game.slot = slot; const r = game.autosave(); game.slot = old; return r; },
    load: (slot) => { game.slot = slot; game.rewind(); },
    snapshot: () => game.snapshot(),
    restoreSnapshot: (d) => { game.clearClock(); game.restore(d); }, // like loading a cassette
    get shots() { return { ...game.shots.done }; },
    shotTargets: () => Object.fromEntries(game.shots.list.filter((s) => s.at && s.at()).map((s) => [s.id, { x: s.at().x, z: s.at().z, y: s.y }])),
    get shotList() { return game.shots.list.map((s) => s.id); },
    get radio() { const r = game.radio; return { current: r.current, queue: r.queue, silent: r.silent, state: r.state, held: r.held, ask: r.ask, owns: r.owns, signals: r.signals, talking: r.talking, busy: r.busy }; },
    say: (beat, force) => game.radio.say(beat, force),
    reach: () => game.radio.reach(),
    // pick the radio up and listen to the waiting message (tests, soak)
    // finish every talk and scene (listen to everything, first answer / choice), radio back on the belt
    drain() {
      const r = game.radio, sc = game.scenes;
      for (let i = 0; i < 600 && (r.busy || sc.busy || r.ask); i++) {
        if (sc.choice) sc.choose(0);
        else if (r.state === 'signal') { r.reach(); r.choose(0); } else if (r.ask === 'replies') r.choose(2) || r.choose(1); // the last answer (after the entrance: Tomek stays upstairs, no demo)
        else if (r.ask) r.choose(r.ask === 'listen' ? 0 : 1);
        this.tick(0.5);
      }
      if (r.held) r.reach();
      return !r.busy && !sc.busy;
    },
    // the current task and its guidance as the player sees it
    get task() {
      const t = game.objectives.current, a = document.getElementById('guide');
      return t && { ...t, arrow: a.hidden ? null : { angle: +a.dataset.angle, side: a.className }, hint: !document.getElementById('btn-hint').hidden };
    },
    setTask: (id, at, sound) => game.objectives.set(id, at, sound),
    get crew() { return game.crew.list; },
    crewWalk: (role, to, from) => game.crew.walk(role, to, from),
    crewFollow: (role) => game.crew.follow(role),
    crewStay: (role) => game.crew.stay(role),
    crewHide: (role) => game.crew.hide(role),
    mapAt: (x, z) => level.at(x, z),
    doneTask: (id) => game.objectives.done(id),
    scareNow: () => { game.events.flags.scareAt = game.events.flags.time; },
    pickUp: () => { const r = game.radio; if (r.state !== 'signal') return false; r.reach(); return r.choose(0); },
    setClock: (h, m) => { game.camcorder.state.clock = h * 3600 + m * 60; },
    get ended() { return !document.getElementById('ending').hidden; },
    action: (name) => game.actions[name](),
    // Full game step (player, camcorder, events, sound) with a fixed input, 60 steps/s
    tick(seconds, input = {}) {
      const inp = { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0, ...input };
      for (let i = 0; i < Math.round(seconds * 60); i++) game.update(1 / 60, inp);
      return { ...player.state };
    },
    level: { w: level.w, h: level.h, rooms: level.rooms, start: level.start, radius: T.playerRadius, isSolid: level.isSolid, lineOfSight: level.lineOfSight, openable: (x, z) => level.at(x, z) === 'G' },
    pos: () => ({ ...player.state }),
    teleport: (x, z, yaw, pitch) => player.teleport(x, z, yaw, pitch),
    // Run the player with a fixed input for `seconds` at 60 steps/s; onStep(pos) after each step
    simulate(input, seconds, onStep) {
      const inp = { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0, ...input };
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        player.update(1 / 60, inp);
        onStep?.(player.state);
      }
      return { ...player.state };
    },
    audioSpots: () => game.audio.spots(),
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, width: renderer.domElement.width, height: renderer.domElement.height, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, jobs: pending() }),
    report: () => report(),
    debugPanel: setVisible,
  };

  return { frame, setVisible, toggle: () => setVisible(!visible) };
}
