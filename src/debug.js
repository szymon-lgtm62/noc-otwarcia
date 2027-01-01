import { PL } from './content/pl.js';
import { pix } from './icons.js';
import { body } from './eyes.js';
import { T } from './tuning.js';
import { WALLS, WINDOWS, VOID, RUNS, FLOORS } from './legend.js';
import { GATE_LOOKS } from './level.js';
import { SCENES, RADIO } from './content/scenes.js';
import { logEntries, perf, VERSION } from './log.js';
import { pending, night } from './clock.js';
import { forget } from './save.js';
import { FIELDS, STATES } from './monitor.js';
import * as THREE from 'three';
import { CAMS, CLIPS } from './content/cameras.js';

// Debug panel (?debug in the URL, triple tap in the top-left corner, or the ` key):
// FPS (average and worst of the last 10 s), draw calls, GPU memory, floor picker with the map from above (tap = teleport) and
// room teleports of that floor, doors, fog/flashlight/light toggles; tab "Dziennik" with the event log and "Kopiuj raport" (text to paste to Claude).
// Also exposes window.__game for automated tests (scripts/check.js).
// "true" → true, "3" → 3, anything else stays text
const parseValue = (v) => (v === 'true' ? true : v === 'false' ? false : v !== '' && !isNaN(v) ? +v : v);

const PLACES = { start: 0, corner: 64, gate: 110 }, TEAMS = ['ewa,magda,tomek', 'ewa,magda,zbyszek', 'ewa,tomek,zbyszek', 'magda,tomek,zbyszek']; // metres on the road; the four crews there can be

export function createDebug(game) {
  const { level, player, renderer, scene, fx } = game;
  const panel = document.createElement('div');
  panel.id = 'debug';
  panel.innerHTML = `<div class="tabs"><button data-tab="tools">${PL.debug.tools}</button><button data-tab="log">${PL.debug.log}</button><button class="copy">${PL.debug.copy}</button></div>` +
    `<div class="stats"></div><div class="tab-tools"><select class="floor">${PL.debug.floors.map((n, i) => `<option value="${i}">${n}</option>`).reverse().join('')}</select><canvas></canvas><small>${PL.debug.tapMap}</small><div class="rooms"></div><div class="btns"></div></div><pre class="tab-log" hidden></pre>`;
  document.body.append(panel);
  const stats = panel.querySelector('.stats'), cv = panel.querySelector('canvas'), btns = panel.querySelector('.btns');
  const floorPick = panel.querySelector('select.floor'), roomBtns = panel.querySelector('.rooms');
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
  let shown = -1; // the floor on the map; follows the player until another one is picked
  function showFloor(f) {
    shown = f;
    floorPick.value = f;
    for (let z = 0; z < level.h; z++)
      for (let x = 0; x < level.w; x++) {
        const c = level.at(f, x, z);
        gb.fillStyle = WALLS.includes(c) ? (WINDOWS.includes(c) ? '#48a' : c === '#' ? '#333' : '#866') : VOID.includes(c) ? '#111' : level.isSolid(f, x, z) ? '#575' : RUNS.includes(c) ? '#b84' : c === 'D' ? '#aa8' : '#9a9a9a';
        gb.fillRect(x * S, z * S, S, S);
      }
    roomBtns.replaceChildren();
    for (const room of level.rooms) if (room.f === f) button(room.name, () => player.teleport(room.x, room.z, undefined, 0, f), roomBtns);
  }
  floorPick.onchange = () => showFloor(+floorPick.value);

  const button = (label, fn, to = btns) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = () => fn(b);
    to.append(b);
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
  for (const [id, name] of Object.entries(PL.debug.office)) button(name, () => { game.tester.away(); game.toOffice(id); });
  // the street: three places on the road, with the three people picked here (the first one = as they were chosen in the office)
  const team = document.createElement('select');
  team.innerHTML = [`<option value="">${PL.debug.crew}</option>`, ...TEAMS.map((t) => `<option value="${t}">${t.split(',').map((id) => PL.crew[id].kto).join(', ')}</option>`)].join('');
  btns.append(team);
  for (const [id, name] of Object.entries(PL.debug.street)) button(name, () => { game.tester.away(); game.toStreet(PLACES[id], team.value ? team.value.split(',') : undefined); });
  for (const [id, name] of Object.entries(PL.debug.hall)) button(name, () => { game.tester.away(); game.toHall(id, team.value ? team.value.split(',') : undefined); });
  button(PL.debug.hotel, () => { game.tester.away(); game.toHotel(); });
  button(PL.debug.clock, () => { night.time += 600; });
  for (const d of Object.values(level.doors)) button(PL.debug.doors[d.id], () => { game.scenes.flags[d.id] = !d.open; });
  // the monitor: on with all four cameras, or off; each camera through its states
  const flags = game.scenes.flags, camName = (k) => PL.debug.cam(k, flags[k]), cams = [];
  button(PL.debug.monitor, () => { const on = !flags.monitor_on; flags.computer = flags.monitor_on = on; FIELDS.forEach((k, i) => { flags[k] = on ? 'live' : undefined; cams[i].textContent = camName(k); }); });
  for (const k of FIELDS) cams.push(button(camName(k), (b) => { flags[k] = STATES[(STATES.indexOf(flags[k]) + 1) % STATES.length]; b.textContent = camName(k); }));
  button(PL.debug.attic, () => { flags.k2_attic = !flags.k2_attic; });
  // the next look of the gates, at once, also while you are watching them
  button(PL.debug.gatesLook(level.gatesLook), (b) => {
    const f = game.scenes.flags;
    f.gates_look = GATE_LOOKS[(GATE_LOOKS.indexOf(level.gatesLook) + 1) % GATE_LOOKS.length];
    f.gates = f.gates_look === 'doll';
    level.load(f);
    b.textContent = PL.debug.gatesLook(level.gatesLook);
  });
  // the dolls (haunt.js): each of these happens as in the game, so only once you are not looking
  button(PL.debug.dollHead, () => game.haunt.now.head());
  button(PL.debug.dollBalloon, () => game.haunt.now.balloon());
  button(PL.debug.dollHall, () => { const f = game.scenes.flags, on = f.gates_look !== 'doll'; f.gates = on; f.gates_look = on ? 'doll' : 'shut'; });
  button(PL.debug.dollBoard, () => game.haunt.now.board());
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
    if (!level.isSolid(shown, x, z)) player.teleport(x + 0.5, z + 0.5, undefined, 0, shown);
  });
  let lastFloor = -1;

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
      `Gra: ${game.state} · kaseta ${game.slot} · ${PL.debug.floors[p.f]} x ${p.x.toFixed(1)} z ${p.z.toFixed(1)} · ${game.events.zoneOf(p) || '-'} · ${game.office.on ? 'biuro' : game.street.on ? 'ulica' : 'hotel'} · scena ${game.scenes.current || '-'} · dźwięk ${game.audio.ctx.state}`,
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
      `${renderer.domElement.width}×${renderer.domElement.height} · x ${p.x.toFixed(1)} z ${p.z.toFixed(1)} y ${p.y.toFixed(1)}
` +
      `${PL.debug.floors[p.f]}: ${game.events.zoneOf(p) || '-'}\n` +
      `scena ${game.scenes.current || '-'}${game.scenes.choice ? ' · wybór: ' + game.scenes.choice.join(' / ') : ''}\n` +
      `lalki ${JSON.stringify(game.haunt.state)}\n` +
      `flagi ${JSON.stringify(game.scenes.flags)}`;
    acc = 0;
    if (p.f !== lastFloor) showFloor((lastFloor = p.f));
    g.drawImage(bg, 0, 0);
    g.fillStyle = '#ff0';
    for (const d of game.dolls.list) if (d.f === shown) g.fillRect(d.x * S - 1, d.z * S - 1, 2, 2);
    if (p.f !== shown) return;
    g.fillStyle = g.strokeStyle = '#f33';
    g.fillRect(p.x * S - 2, p.z * S - 2, 4, 4);
    g.beginPath();
    g.moveTo(p.x * S, p.z * S);
    g.lineTo((p.x - Math.sin(p.yaw) * 2.5) * S, (p.z - Math.cos(p.yaw) * 2.5) * S);
    g.stroke();
  }

  // Test hooks
  let viewed = false;
  window.__game = {
    ready: true,
    get state() { return game.state; },
    get clock() { return night.time; },
    get flags() { return { ...game.events.flags }; },
    get doors() { return Object.fromEntries(Object.values(level.doors).map((d) => [d.id, { open: d.open, angle: d.angle, leaf: d.leaves[0].mesh.rotation.y, passable: !level.isSolid(d.f, d.tiles.at(-1).x, d.tiles.at(-1).z), f: d.f, x: d.x, y: d.y, z: d.z }])); },
    tester: game.tester, marks: () => game.scenes.mark, get slot() { return game.slot; },
    get audioState() { return game.audio.ctx.state; },
    get scene() { return game.scenes.current; },
    scenes: SCENES, inFrame: (q) => { const c = game.camera; return new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)).containsPoint(q); },
    get office() { return game.office.on ? game.office.state : null; },
    officeParts: () => game.office, toOffice: (id, past) => game.toOffice(id, past), toHotel: () => game.toHotel(),
    get street() { return game.street.on ? game.street.state : null; },
    streetParts: () => game.street, toStreet: (where, team) => game.toStreet(where, team), get dark() { return game.curtain.now; }, toHall: (id, team, o) => game.toHall(id, team, o), get hall() { return game.hall.state; }, get fall() { return game.fall.state; }, fallParts: () => game.fall, get bunker() { return game.bunker.state; }, bunkerParts: () => game.bunker, playing: (id) => game.monitor.playing(id), get kids() { return game.kids.state; }, get fear() { return game.fear.state; }, get ballroom() { return game.ballroom.state; }, ballroomParts: () => game.ballroom, fearParts: () => game.fear, crewParts: () => game.crew, kidsParts: () => game.kids, dollParts: () => game.dolls, get cellar() { return game.cellar.state; }, cellarParts: () => game.cellar, hallParts: () => game.hall, people: () => game.crew.people, get windowBoarded() { return game.level.pane.boarded; },
    get choice() { return game.scenes.choice; },
    get waits() { return game.scenes.waitsFor; },
    get computer() { return game.computer.on ? game.computer.page || 'soon' : null; },
    get sceneFlags() { return { ...game.scenes.flags }; },
    get scenesDone() { return [...game.scenes.done]; },
    startScene: (id) => game.scenes.start(id),
    choose: (i) => game.scenes.choose(i),
    setFlag: (k, v) => { game.scenes.flags[k] = v; },
    later: (seconds, fn) => game.later(seconds, fn),
    get fpsCap() { return game.fpsCap; },
    get rendered() { return game.rendered; },
    get dolls() { return game.dolls.list.map((d) => ({ ...d })); },
    get haunt() { return game.haunt.state; },
    hauntNow: (what) => game.haunt.now[what](),
    // Is any of these points really in the picture of the player or of a camera that is on? For the tests only: real frustums, apart from eyes.js
    inPicture(points, eye = game.camera, cameras = true) {
      const inside = (c) => { c.updateMatrixWorld(); const f = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); return points.some((q) => f.containsPoint(q) && level.lineOfSight(c.position, q)); };
      const cams = FIELDS.filter((k) => cameras && game.scenes.flags[k] === 'live' && !game.monitor.disturbed(k)).map((k) => { const c = CAMS[k === 'k2' && game.scenes.flags.k2_attic ? 'k2_attic' : k], o = new THREE.PerspectiveCamera(c.fov, T.monitor.width / T.monitor.height, 0.05, 40); o.position.set(...c.at); o.lookAt(...c.to); return o; });
      return [eye, ...cams].some(inside);
    },
    eye: () => game.camera.clone(),
    disturbed: (id) => game.monitor.disturbed(id),
    body, balloonAt: game.dolls.balloonAt,
    turnHead: (id, look) => game.dolls.turnHead(id, look),
    get gatesLook() { return level.gatesLook; },
    get gatesSeen() { return { ...level.gatesSeen, inside: game.dolls.drawnInside() }; }, // what is really drawn
    get programs() { return renderer.info.programs.length; },
    get subtitle() { return document.getElementById('subs').textContent; },
    showSubtitle: (text, seconds, who) => game.hud.subtitle(text, seconds, who),
    showChoices: (list) => game.hud.choices(list), hud: game.hud, pix,
    get silent() { return game.audio.silent; }, get lulled() { return game.audio.lulled; },
    silence: (seconds) => game.audio.silence(seconds),
    zone: (p = player.state) => game.events.zoneOf(p),
    pause: (on) => { game.paused = on; },
    // the next game step throws once (test: one broken frame must not stop the game)
    breakFrame: () => { const u = game.sights.update; game.sights.update = () => { game.sights.update = u; throw new Error('test: broken frame'); }; },
    // the next "look at" step throws once (test: a broken scene step ends the scene, the game goes on)
    breakStep: () => { const l = player.lookAt; player.lookAt = () => { player.lookAt = l; throw new Error('test: broken scene'); }; },
    save: (slot) => { const old = game.slot; game.slot = slot; const r = game.autosave(); game.slot = old; return r; },
    load: (slot) => { game.slot = slot; game.rewind(); },
    forget, // after a test has put a cassette into localStorage by hand
    snapshot: () => game.snapshot(),
    restoreSnapshot: (d) => { game.clearClock(); game.restore(d); }, // like loading a cassette
    get sights() { return { ...game.sights.done }; },
    sightTargets: () => Object.fromEntries(game.sights.list.map((s) => [s.id, { ...s.at, near: s.near }])),
    get radio() { const r = game.radio; return { current: r.current, queue: r.queue, state: r.state, held: r.held, ask: r.ask, owns: r.owns, signals: r.signals, talking: r.talking, busy: r.busy }; },
    say: (beat, force) => game.radio.say(beat, force),
    beat(id, lines, important = false) { RADIO[id] = { lines: lines.map(([who], i) => [who, 'l' + i]), important }; PL.radio[id] = Object.fromEntries(lines.map(([, text], i) => ['l' + i, text])); }, // a radio message only for the tests
    reach: () => game.radio.reach(),
    // pick the radio up and listen to the waiting message (tests, soak)
    // finish every talk and scene (listen to everything, first answer / choice), radio back on the belt
    drain() {
      const r = game.radio, sc = game.scenes, stood = !game.monitor.sitting;
      for (let i = 0; i < 600 && (r.busy || sc.busy || r.ask); i++) {
        if (sc.waitsFor) game.monitor.sit(); // a scene waits for you in front of the monitor
        if (sc.choice) sc.choose(0);
        else if (r.state === 'signal') { r.reach(); r.choose(0); } else if (r.ask === 'replies') r.choose(2) || r.choose(1); // the last answer
        else if (r.ask) r.choose(r.ask === 'listen' ? 0 : 1);
        this.tick(0.5);
      }
      if (r.held) r.reach();
      if (stood) game.monitor.stand();
      return !r.busy && !sc.busy;
    },
    // the current task and its guidance as the player sees it
    get task() {
      const t = game.objectives.current, a = document.getElementById('guide'), way = document.getElementById('guide-way');
      return t && { ...t, arrow: a.hidden ? null : { angle: +a.dataset.angle, side: a.className, way: way.hidden ? '' : way.textContent }, hint: !document.getElementById('btn-hint').hidden };
    },
    setTask: (id, at, sound) => game.objectives.set(id, at, sound),
    get crew() { return game.crew.list; },
    crewWalk: (role, to, from) => game.crew.walk(role, to, from),
    get faces() { return game.faces; }, get omens() { return game.omens.state; }, tuning: T, get scare() { return game.crew.scare; }, crewModel: (id, file) => game.crew.wear(id, file), crewLit: (k) => game.crew.lit(k), crewFigure: (role) => { const p = game.crew.people.find((q) => q.role === role); return { model: p.fig.model, visible: p.visible, fig: p.fig }; },
    crewFollow: (role) => game.crew.follow(role),
    crewStay: (role) => game.crew.stay(role),
    crewHide: (role) => game.crew.hide(role),
    doneTask: (id) => game.objectives.done(id),
    pickUp: () => { const r = game.radio; if (r.state !== 'signal') return false; r.reach(); return r.choose(0); },
    setClock: (h, m) => { night.time = h * 3600 + m * 60; },
    stay: () => document.querySelector('#ending [data-stay]').click(),
    get ended() { return !document.getElementById('ending').hidden; },
    action: (name) => game.actions[name](),
    // Full game step (player, events, sound) with a fixed input, 60 steps/s
    tick(seconds, input = {}) {
      const inp = { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0, ...input };
      if (viewed) { viewed = false; game.vhs.nv.value = 0; game.camera.fov = T.fov; game.camera.updateProjectionMatrix(); } // the end of view()
      for (let i = 0; i < Math.round(seconds * 60); i++) game.update(1 / 60, inp);
      return { ...player.state };
    },
    level: { w: level.w, h: level.h, rooms: level.rooms, start: level.start, hall: level.hall, radius: T.playerRadius, at: level.at, find: level.find, isSolid: level.isSolid, heightAt: level.heightAt, reach: level.reach, near: level.near, route: level.route, mouth: level.mouth, nook: level.nook, lineOfSight: level.lineOfSight, stains: level.stains },
    visible: () => Object.keys(level.groups).filter((k) => level.groups[k].visible).map((k) => FLOORS[k]?.id ?? k), // parts of the hotel being drawn
    pos: () => ({ ...player.state }),
    teleport: (x, z, yaw, pitch, f) => player.teleport(x, z, yaw, pitch, f),
    // look from anywhere ({ from, to: [x, y, z], fov, nv }) until the next tick(): pictures from the places of the design (scripts/views.js)
    view({ from, to, fov, nv }) {
      const { camera, ambient, vhs } = game, light = player.light;
      viewed = true;
      camera.position.set(...from); camera.lookAt(...to); camera.fov = fov; camera.updateProjectionMatrix();
      light.position.set(from[0] + 0.15, from[1] - 0.2, from[2]); light.target.position.set(...to);
      vhs.nv.value = nv ? 1 : 0; ambient.intensity = T.ambient.intensity * (nv ? T.vhs.nvAmbient : 1);
    },
    to: (name, yaw, pitch) => { const r = level.rooms.find((o) => o.name === name); player.teleport(r.x, r.z, yaw, pitch, r.f); }, // by the name under the map
    // Run the player with a fixed input for `seconds` at 60 steps/s; onStep(pos) after each step
    simulate(input, seconds, onStep) {
      const inp = { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0, ...input };
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        player.update(1 / 60, inp);
        onStep?.(player.state);
      }
      return { ...player.state };
    },
    get monitor() { const m = game.monitor; return { sitting: m.sitting, one: m.one, back: m.back, wind: m.winding, tape: m.tape, shots: [...m.shots], lively: m.lively, states: m.states, 
      // everything a camera borrows for its picture: must be the same before and after
      world: JSON.stringify([[...'intensity distance angle penumbra decay'.split(' ').map((k) => player.light[k])], player.light.position, player.light.target.position, game.ambient.intensity, scene.fog?.density, this.visible(), Object.values(level.doors).map((d) => [d.angle, d.leaves[0].mesh.rotation.y]), level.gatesSeen, game.crew.drawn(), game.dolls.drawn()]) }; },
    sit: () => game.monitor.sit(), stand: () => game.monitor.stand(), enlarge: (i) => game.monitor.enlarge(i), redraw: () => game.monitor.refresh(), wind: (dir) => game.monitor.wind(dir), record: (clip) => game.monitor.record(clip), clips: CLIPS,
    // the picture of camera i as it is in the big texture: { w, h, data } (RGBA, the bottom row first)
    monitorPicture(i) { const { width: w, height: h } = T.monitor, data = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(game.monitor.wall, (i % 2) * w, i < 2 ? h : 0, w, h, data); return { w, h, data }; },
    audioSpots: () => game.audio.spots(), sounds: () => game.audio,
    stats: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, width: renderer.domElement.width, height: renderer.domElement.height, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, jobs: pending() }),
    report: () => report(),
    debugPanel: setVisible,
  };

  return { frame, setVisible, toggle: () => setVisible(!visible) };
}
