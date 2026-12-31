import * as THREE from 'three';
import { T } from './tuning.js';
import { PL } from './content/pl.js';
import { SURFACE, FLOORS } from './legend.js';
import { createRenderer } from './render.js';
import { loadLevel } from './level.js';
import { createPlayer } from './player.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createEvents } from './events.js';
import { createHud, goFullscreen } from './ui.js';
import { settings, sound, tape } from './main.js';
import { createLoader } from './loader.js';
import { createDolls } from './dolls.js';
import { createEyes } from './eyes.js';
import { createHaunt } from './haunt.js';
import { createRadio } from './radio.js';
import { createScenes } from './scenes.js';
import { createSights } from './sights.js';
import { createObjectives } from './objectives.js';
import { createComputer } from './computer.js';
import { createOffice } from './office.js';
import { createStreet } from './street.js';
import { ROAD, at as onRoad } from './streetmaker.js';
import { PEOPLE } from './content/people.js';
import { ROLES, cast } from './cast.js';
import { SCENES } from './content/scenes.js';
import { createCrew } from './crew.js';
import { createHall } from './hall.js';
import { createCellar } from './cellar.js';
import { createFear } from './fear.js';
import { createK3 } from './k3.js';
import { createBallroom } from './ballroom.js';
import { createKids } from './kids.js';
import { createFall } from './fall.js';
import { createBunker } from './bunker.js';
import { createFaces } from './faces.js';
import { createOmens } from './omens.js';
import { createMonitor } from './monitor.js';
import { readSlot, keepDamaged, writeSlot, setPlaying, playingSlot, setPrologueSeen, TEST } from './save.js';
import { createTester } from './tester.js';
import { createDebug } from './debug.js';
import { night, later, tick as clockTick, clear as clearClock, createLimiter } from './clock.js';
import { log, logError, noteFrame, perf } from './log.js';
import cellarMap from './levels/cellar.txt?raw';
import ground from './levels/ground.txt?raw';
import floor1 from './levels/floor1.txt?raw';
import floor2 from './levels/floor2.txt?raw';
import attic from './levels/attic.txt?raw';

// The game behind the menu (main.js). First what the prologue needs: picture, sound, words, the scenes. The hotel with everything in it (hotel() below)
// is built little by little (loader.js), while the player is in the menu or sits in the office.
THREE.AudioContext.setContext(sound());
const scene = new THREE.Scene();
scene.background = new THREE.Color(T.fog.color);
scene.fog = new THREE.FogExp2(T.fog.color, T.fog.density);
const camera = new THREE.PerspectiveCamera(T.fov, 1, 0.05, 40);
scene.add(camera); // the audio listener rides on the camera
const { renderer, vhs, render, film, prepare } = createRenderer(camera);
const audio = createAudio(camera, scene);
const fx = { bright: false }; // debug panel
const ambient = new THREE.AmbientLight(T.ambient.color, T.ambient.intensity);
scene.add(ambient);
// everything of the hotel: there once it has been built (hotel() below)
let level, player, dolls, events, sights, street, objectives, crew, hall, cellar, k3, fear, ballroom, kids, fall, bunker, monitor, eyes, haunt, faces, omens;
let redraw = false; // the brightness or the size of the screen has changed in the pause: draw the game behind it once more
const resized = () => (redraw = true); // after the listeners of render.js, which clear the picture
addEventListener('resize', resized);
window.visualViewport?.addEventListener('resize', resized);
const applySettings = (st) => {
  redraw = true;
  vhs.gamma.value = st.brightness;
  audio.setVolume(st.volume);
  if (faces) faces.off = !st.faces;
  document.documentElement.style.setProperty('--subs', ['18px', '22px', '27px'][st.subs] || '22px');
};

const hud = createHud({
  settings, onSettings: applySettings,
  onResume: () => resume(), onStay: () => { curtain.want = 0; curtain.slow = 3; resume(); autosave(); }, onQuit: () => quit(), testing: () => tester.on, onTester: (page) => tester.open(page), onEndingMenu: () => { log('reload', 'menu po zakończeniu'); location.reload(); }, onChoose: (i) => game.state === 'play' && choose(i), onHand: () => game.state === 'play' && scenes.useHand(),
});
// the radio asks the scenes (created below) whether one is on and whether its choice is open; answers set scene flags
const radio = createRadio({ audio, hud, flags: () => scenes.flags, sceneOn: () => !!scenes.current, choiceOpen: () => !!scenes.choice, handsFull: () => !!fear?.holding || !!cellar?.busy || !!bunker?.holding, beside: (id, call) => inHotel() && crew.beside(id, call), far: (id) => inHotel() && crew.far(id), called: () => scenes.calling, onCall: () => scenes.answer(), onReply: (set) => { Object.assign(scenes.flags, set); autosave(); } });
const inHotel = () => !!crew && !office.on && !street.on;
// The picture goes into the dark and comes out of it (the street, the way into the hotel): now moves to want (0 = seen, 1 = black)
const curtain = { now: 0, want: 0, step(dt) { const d = this.want - this.now; this.now += Math.sign(d) * Math.min(Math.abs(d), dt / (d > 0 ? T.street.fade : this.slow || T.street.fade)); vhs.black.value = this.now ** 0.8; }, set(v, slow) { this.now = this.want = v; this.slow = slow; vhs.black.value = v; } };
const office = createOffice({ camera, renderer, audio, prepare }); // the prologue: a place of its own (office.js)
Object.assign(office.labels, PL.office.touch);
const freeHands = () => { input.reset(); try { document.exitPointerLock?.(); } catch {} }; // in front of a screen: the mouse is free for the buttons
const computer = createComputer({ office, audio, flags: () => scenes.flags, onSit: freeHands });
const scenes = createScenes({ hud, audio, radio, desk: () => monitor, sees: (at) => eyes.byPlayer([at]), office, computer, checkpoint: () => autosave() });

// ---------- the hotel, piece by piece ----------
const maps = { cellar: cellarMap, ground, floor1, floor2, attic };
let hotel = null; // the night as it starts, at the door of the hotel (no page reload); null = the hotel is not there yet
const empty = { clock: night.time, radio: radio.save(), scenes: scenes.save() }; // a night nothing has happened in
let laid = {}; // the cassette the prologue began from, as long as there is no hotel to put the rest of it in
function* buildHotel() {
const hands = new Set(camera.children); // what the modules below hang in front of the eyes
level = yield* loadLevel(FLOORS.map((f) => maps[f.id]), scene);
player = createPlayer(camera, level, scene);
if (office.on) office.update(0, {}); // the camera is still in the office
yield;
dolls = yield* createDolls({ level });
events = createEvents({
  level, player, audio, radio,
  ui: { sceneBusy: () => scenes.busy, flag: (k) => scenes.flags[k], atWork: () => !!scenes.flags.entrance, checkpoint: () => autosave() },
});
sights = createSights({ level, camera, atWork: () => !!scenes.flags.entrance, audio, hud });
yield;
street = createStreet({ camera, renderer, audio, player, prepare, flags: () => scenes.flags, talk: () => radio.current, busy: () => scenes.busy || radio.busy, scene: () => scenes.current, dark: (v) => { curtain.want = v; }, checkpoint: () => autosave() }); // the second place of the prologue (street.js)
objectives = createObjectives({ camera, level, player, audio, hud, sights, events, flags: () => scenes.flags, street });
yield;
crew = yield* createCrew({ scene, level, player, audio, flags: () => scenes.flags, talk: () => radio.current });
hall = yield* createHall({ scene, level, player, audio, crew, flags: () => scenes.flags }); // the beginning of Act I (hall.js)
yield;
monitor = createMonitor({ scene, level, player, ambient, audio, crew, dolls, film, vhs, flags: scenes.flags, zoneOf: events.zoneOf, onSit: freeHands, seenBy: (points) => eyes?.byCameras(points) || [], offTape: (on, cam, at, past) => { cellar?.offTape(on); const dim = dolls.film?.(cam); return fall?.film(on, cam, at, past) || [dim]; } });
sights.onSeen = (s) => { scenes.flags['saw_' + s.id] = true; autosave(); };
yield;
eyes = createEyes({ level, player, camera, flags: scenes.flags, cameraOn: (id) => !monitor.disturbed(id) });
haunt = createHaunt({ level, player, dolls, eyes, audio, monitor, crew, flags: scenes.flags, zoneOf: events.zoneOf });
yield;
cellar = yield* createCellar({ scene, camera, level, player, audio, eyes, hall, flags: scenes.flags, zoneOf: events.zoneOf, dark: (v) => curtain.set(v) }); // the first fright (cellar.js)
yield;
k3 = createK3({ hall, crew, monitor, audio, level, flags: () => scenes.flags });
fear = yield* createFear({ offer: () => scenes.offer, scene, camera, level, player, audio, eyes, hall, cellar, crew, monitor, flags: scenes.flags, zoneOf: events.zoneOf }); // …and now all of them are afraid (fear.js)
ballroom = createBallroom({ level, player, audio, eyes, hall, crew, dolls, haunt, monitor, flags: scenes.flags, zoneOf: events.zoneOf }); // …until the balloon (ballroom.js)
yield;
kids = yield* createKids({ level, player, audio, eyes, hall, crew, dolls, monitor, flags: scenes.flags }); // the second half: the rooms of the children, the lift (kids.js)
yield;
fall = yield* createFall({ camera, level, player, audio, eyes, hall, cellar, crew, dolls, monitor, radio, flags: scenes.flags, zoneOf: events.zoneOf }); // …until you are alone (fall.js)
yield;
bunker = yield* createBunker({ camera, level, player, audio, cellar, fall, flags: scenes.flags, zoneOf: events.zoneOf, dark: (v) => curtain.set(v) }); // …and behind the wardrobe (bunker.js)
yield;
omens = createOmens({ level, player, audio, crew, radio, flags: scenes.flags, zoneOf: events.zoneOf, busy: () => scenes.busy, base: level.rooms.find((r) => r.f === 1 && r.id === '7').name }); // …and three things nobody explains (omens.js)
yield;
scenes.move({ player, objectives, crew, street, zoneOf: events.zoneOf, hall: { get still() { return hall.still; }, stage: hall.stage, act: (name) => [hall, cellar, fear, ballroom, kids, fall, bunker, omens].find((m) => m.acts[name])?.act(name) } });
Object.assign(game, { level, player, events, dolls, eyes, haunt, sights, objectives, crew, hall, cellar, fear, ballroom, kids, fall, bunker, omens, monitor, street });
// all of it really drawn once, also what is hidden now: shaders, geometry and textures reach the graphics chip here, not at the first look through the open gates (0.1–0.3 s on a phone)
const mine = camera.children.filter((c) => !hands.has(c) && c !== office.face);
yield* prepare(scene, mine, camera);
yield* monitor.warm();
faces = game.faces = yield* createFaces({ renderer }); faces.off = !settings.faces;
yield* prepare(monitor.room); // the monitor's screen: otherwise the first look at it stops the game for 0.1–0.25 s
yield;
hotel = { ...empty, ...savedHotel(), office: null, street: null };
if (office.on) { // the player is in the office: what the cassette knows about the hotel
  try { furnish({ player: hotel.player, ...laid }); } catch (e) { logError('furnish', e); keepDamaged(game.slot); furnish(hotel); } // damaged: the hotel as new, the office goes on
  office.update(0, {});
}
laid = {};
}
const loader = createLoader({ office: { make: () => office.prepare(), ...T.start.jobs.office }, hotel: { make: buildHotel, ...T.start.jobs.hotel }, street: { make: () => street.prepare(), ...T.start.jobs.street } });
const game = { state: 'menu', slot: 1, camera, audio, radio, hud, scenes, office, curtain, computer, loader, when, toOffice, toStreet, toHotel, toHall, resume, pauseGame: () => pauseGame(), loadSlot: (n) => loadSlot(n), safeRestore, placesOf: (d) => placesOf(d), STILL: { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0 }, renderer, vhs, scene, ambient, fx, update, later, clearClock, rewind: () => rewind(), snapshot, restore, autosave: () => autosave() };
// These places have to be there first: finished on the spot, with a cassette winding on the screen; then go on
let bar = null;
function when(names, then) {
  tape.hide(); // main.js may have shown it already
  names = names.filter((n) => !loader.ready(n));
  if (!names.length) return then();
  loader.want(...names);
  if (debugged) { while (!names.every(loader.ready)) loader.work(Infinity); return then(); } // the panel and the tests jump at once
  bar = { names, then };
  game.state = 'loading';
  tape.show(loader.progress(names));
}

// ---------- saving: the whole state of the night on a "cassette" ----------
const fresh = () => ({ ...hotel, ...empty, office: {}, scenes: { ...empty.scenes, current: 'office_fire' } }); // a new tape, or one with nothing usable on it: the prologue
const skipped = () => ({ ...hotel, scenes: { ...empty.scenes, flags: { ...empty.scenes.flags, with_ewa: true, with_magda: true, with_tomek: true, entry: 'A', hurt: 'magda' } } }); // without the prologue: Ewa, Magda and Tomek have come over the gate
const two = (n) => String(Math.floor(n)).padStart(2, '0');
// Every module saves and loads its own state; main.js only puts the pieces together (save version 8; a module
// missing from an older cassette, like tasks or crew, starts as new)
const savedHotel = () => ({ player: street.on ? hotel.player : player.save(), sights: sights.save(), events: events.save(), tasks: objectives.save(), crew: crew.save(), hall: hall.save(), monitor: monitor.save(), haunt: haunt.save() });
function snapshot() {
  return { ...(hotel ? savedHotel() : laid), clock: night.time, radio: radio.save(), scenes: scenes.save(), office: office.save(), street: street?.save() ?? null };
}
function restore(d) {
  scenes.load(d.scenes); // first: the doors follow its flags, and events may set one while loading
  night.load(d.clock);
  radio.load(d.radio); // before events too: events may add a radio message while loading
  if (hotel) furnish(d); else if (d.office) laid = d; else throw new Error('no hotel yet');
  office.load(d.office); // last: it takes the camera over. Not on the cassette (all from before v0.11) = in the hotel
  if (!d.office) office.forget();
  street?.load(d.street);
  if (!d.office && !d.street) { street.forget(); loader.forget('street'); } // the prologue is over: its places go
  if (!d.office) loader.forget('office');
  curtain.set(bunker?.down ? 1 : 0);
  vhs.disturbance.value = 0.6; // the tape settles
}
// everything of the cassette that is in the hotel; a piece that is missing starts as new
function furnish(d) {
  level.load(scenes.flags, d.haunt?.gates); // before anyone is put on the map: a door tile can only be stood on when it is open
  dolls.update();
  if (street.on && !d.street) street.leave(); // the player is back on the map of the hotel
  if (!d.street) player.load(d.player);
  sights.load(d.sights);
  for (const id in sights.done) scenes.flags['saw_' + id] = true;
  events.load(d.events ?? hotel.events);
  objectives.load(d.tasks);
  crew.load(d.crew); faces?.load(); omens.load();
  hall.load(d.hall);
  monitor.load(d.monitor);
  haunt.load(d.haunt);
  k3.load(); cellar.load(); fear.load(); ballroom.load(); kids.load(); fall.load(); bunker.load(); // all of it is in the flags
}
// Into the office at one of its scenes (debug panel), and out of it to the hotel: at the end of the prologue, or a jump. What the scenes
// of the office have set (flags) goes along; the night starts at its beginning
// known = what the player has answered so far (tester.js): whatever had been asked before this moment is answered like that
const OFFICE = SCENES.filter((s) => s.id.startsWith('office_')).map((s) => s.id);
function answered(flags, done, known) {
  for (const s of SCENES) if (done.includes(s.id)) for (const o of s.steps.flatMap((st) => st.choose || [])) for (const k in o.set) if (known[k] !== undefined && !['cellar', 'entry'].includes(k)) flags[k] = known[k];
  return flags;
}
function toOffice(id, past = { office_fire: 0, office_boss: 0.2, office_phone: 0.45 }[id] ?? 0.5, known) {
  const done = known ? OFFICE.slice(0, OFFICE.indexOf(id)).filter((x) => x !== 'office_silence') : [], base = known ? { flags: answered({ ...empty.scenes.flags, ...(done.includes('office_phone') && { wife_call: known.wife_call }) }, done, known), done } : hotel.scenes;
  clearClock(); safeRestore({ ...fresh(), office: { past }, scenes: { ...empty.scenes, ...base, current: id } }); showHint();
}
// Out of the office onto the street: out of the dark (the same dark the office ends in). where = metres on the road, 0 = the start; what was said before that place counts as said
function toStreet(where = 0, team, known, scene = null) { // scene = one of the three ways in: at the gate, and it begins
  const s = known ? { ...JSON.parse(JSON.stringify(empty.scenes)), done: OFFICE.filter((id) => id !== 'office_silence') } : office.on || street.on ? scenes.save() : JSON.parse(JSON.stringify(hotel.scenes));
  if (team) for (const id in PEOPLE) { s.flags[`with_${id}`] = team.includes(id) || undefined; s.flags[`no_${id}`] = undefined; }
  clearClock();
  const q = onRoad(Math.max(0.6, where)), skipped = SCENES.filter((x) => x.trigger?.road !== undefined && x.trigger.road < where - 0.5).map((x) => x.id).concat(scene ? 'fence_gate' : []), prolog = new Set(SCENES.filter((x) => /^(street|fence)_/.test(x.id)).map((x) => x.id));
  if (known) { Object.assign(s.flags, { wife_call: known.wife_call, ...(scene && { entry: known.entry }) }); answered(s.flags, [...s.done, ...skipped], known); }
  safeRestore({ ...hotel, street: { x: q.x, z: q.z, yaw: where < ROAD.turn ? Math.PI : -Math.PI / 2, pitch: 0.02, where: 'road', window: where > 50, corner: where > 63 }, scenes: { ...s, done: [...s.done.filter((id) => !prolog.has(id)), ...skipped], current: scene } });
  curtain.set(1, T.street.wake); curtain.want = 0; vhs.disturbance.value = 0;
  log('street', `ulica, ${Math.round(where)} m`);
  autosave();
  showHint();
}
function toHotel() {
  const s = scenes.save(), inside = office.on || street.on, walked = street.finished;
  if (s.done.includes('office_end')) setPrologueSeen();
  clearClock();
  hud.message(''); // the timer that would have cleared it is gone
  safeRestore({ ...hotel, scenes: inside ? { ...s, current: null } : hotel.scenes });
  if (walked) { curtain.set(1, 0.9); curtain.want = 0; vhs.disturbance.value = 0; } // in through the door: no jump of the light
  log('street', 'koniec prologu: hotel');
  autosave();
  if (walked) hall.act('step_in');
  showHint();
}
// Debug and tests: into the story at one of its moments (docs/AKT-1.md, SCENY.md 14–16, AKT-2.md), with what has been decided by then. team = three people, cellar = who goes down
const MOMENTS = ['entrance', 'bag', 'radio', 'split', 'cameras', 'k3', 'snow', 'cable', 'wardrobe', 'smoke', 'song', 'paper', 'joke', 'window', 'fire', 'boiler', 'gates', 'ballroom', 'exit', 'balloon', 'leave', 'argument', 'kids', 'ladder', 'signs', 'cry', 'back', 'k1', 'burnt', 'lift', 'empty', 'prints', 'attic', 'rail', 'fallen', 'smear', 'tapes', 'alone', 'doll', 'knock', 'tunnel', 'bunker', 'photo', 'blow'];
function toHall(id, team, { cellar, door_try = false, fake_signs = true, told_prints = true, heard = 'insist', entry = 'A', paper = 'boss', turn_back = 'promise', believed_2 = false, cry = 'help', wife_call, known } = {}) {
  const flags = { ...skipped().scenes.flags, wife_call }, n = MOMENTS.indexOf(id === 'hand' ? 'fire' : id), after = (k) => n > MOMENTS.indexOf(k), done = [], all = team || ['ewa', 'magda', 'tomek'];
  for (const p in PEOPLE) flags[`with_${p}`] = all.includes(p) || undefined;
  Object.assign(flags, { entry, hurt: entry === 'A' ? ['magda', 'ewa', 'tomek'].find((p) => all.includes(p)) : undefined });
  if (n > 0) { Object.assign(flags, { front: false, door_try, door_done: true }); done.push('arrive', 'enter_hall', door_try ? 'door_try' : 'door_leave', 'window_plan', 'hall_talk'); }
  if (n > 1) { Object.assign(flags, { bag_down: true, tape_out: true, fake_signs, sign_hall: fake_signs || undefined, spray_done: true }); done.push('tape', fake_signs ? 'spray_paint' : 'spray_no'); }
  if (n > 2) { flags.radio_ok = true; done.push('tune_talk', 'radio_test'); }
  if (n > 3) { Object.assign(flags, { cellar: all.includes(cellar) ? cellar : all[1], entrance: true, packed: true }); done.push('split'); }
  if (n > 4) { Object.assign(flags, { saw_base: true, setup: true, computer: true, monitor_on: true, k1: 'live', k2: 'live', k3: 'live', k4: 'live', checked_k1: true, checked_k2: true, checked_k4: true, cams_done: true, room101: 0.6 }); done.push('setup', 'computer_on', 'program_on', 'cams_online'); }
  if (n > 5) { Object.assign(flags, { room101: false, k4: 'snow', checked_k3: true, calm: true }); done.push('first_unease'); }
  if (n > 6) done.push('k4_snow');
  if (n > 7) { Object.assign(flags, { room101: 0.12, k4: 'live', bulb_out: true, cable_fixed: true, prints: true, prints_seen: true }); done.push('cable', 'wet_prints'); }
  if (n > 8) { Object.assign(flags, { wardrobe: T.cellar.open.angle, told_prints, asked: true, prints: false }); done.push('wardrobe_open', 'wardrobe_ask'); }
  if (n > 9) { Object.assign(flags, { marks: true, smoked: true }); done.push('smoke'); }
  if (n > 6) flags.boiler = false;
  if (n > 10) { Object.assign(flags, { gates_look: 'knob', song_cut: true, heard }); done.push('hall_song'); }
  if (n > 11) { Object.assign(flags, { gates_look: 'paper', paper_known: true, window_boarded: true, curtains: 'shut' }); done.push('paper_seen', 'newspaper'); }
  if (n > 12) { flags.paper = paper; done.push('paper_call', 'whose_joke'); }
  if (n > 13) { Object.assign(flags, { out: 'none', curtains: 'open' }); done.push('window_out', 'boarded_window'); if (id !== 'hand') { flags.hand_print = true; done.push('door_hand'); } }
  if (n > 14) { Object.assign(flags, { embers: true, prints: false, mate_in: true }); done.push('embers', 'child_hands'); }
  if (n > 15) { Object.assign(flags, { boiler: true, fire_out: true, gates_due: true }); done.push('boiler_open', 'cold_furnace'); }
  if (n > 16) { delete flags.gates_due; Object.assign(flags, { gates: true, gates_look: 'shut', seen_gates_open: true, to_ballroom: true, balcony: n > 17 || undefined }); done.push('ballroom_open', 'gates_rewind', 'gates_seen', 'ballroom_walk'); }
  if (n > 17) { flags.dolls_seen = true; done.push('balcony_open', 'ballroom_dolls'); }
  if (n > 18) { flags.exit_try = 'shoulder'; done.push('fire_exit'); }
  if (n > 19) { Object.assign(flags, { balloon: true, balloon_seen: true, head_due: true }); done.push('balloon'); }
  if (after('leave')) { delete flags.head_due; Object.assign(flags, { doll_turned: true, first_half: true, second: true, turn_back }); done.push('doll_turned', 'half_end', 'regroup'); }
  if (after('argument')) { flags.base_stays = 'refused'; done.push('argument'); }
  if (after('kids')) { Object.assign(flags, { seer: ['magda', 'tomek'].find((p) => all.includes(p) && p !== cast(flags).baza), looked_down: true, believed_2 }); done.push('kids_corridor', 'kids_room', 'child_seen'); }
  if (after('ladder')) { Object.assign(flags, { signs_due: true, signs_corridor: true }); done.push('ladder'); }
  if (after('signs')) { Object.assign(flags, { signs_known: true }); done.push('signs_seen'); }
  if (after('cry')) { Object.assign(flags, { crying: true, cry, girl_gone: true, room_dolls: cry === 'help' || undefined, signs_behind: true, signs_landing: true }); done.push('crying', cry === 'help' ? 'cry_help' : 'cry_leave'); }
  if (after('back')) { flags.cry_done = true; done.push('hurry'); }
  if (after('k1')) { Object.assign(flags, { gates_look: 'doll', hall_doll: true, seen_hall_doll: true, hall_known: true, checked_hall: false }); done.push('rewind_1', 'rewind_seen'); }
  if (after('burnt')) { Object.assign(flags, { lift: 'up', filmed_signs: false }); done.push('occult_signs'); }
  if (after('lift')) { Object.assign(flags, { lift: 'down', lost: cast(flags).piwnica, let_go: true, gone_piwnica: true, gates_look: 'shut' }); done.push('lift_plan', 'lift_ride'); }
  if (after('empty')) { Object.assign(flags, { lift: 'open', lift_taken: true }); done.push('lift_empty'); }
  if (after('prints')) { Object.assign(flags, { prints_up: true, prints_up_seen: true, k2: 'dead' }); done.push('stairs_prints', 'to_attic'); }
  if (after('attic')) { Object.assign(flags, { k2_attic: true, k2: 'live' }); done.push('attic_camera'); }
  if (after('rail')) { Object.assign(flags, { at_rail: true, fell: true, fell_at: -60 }); done.push('attic_fall'); }
  if (after('fallen')) { Object.assign(flags, { on_stairs: true, went_down: 'for_them', pulled: true, at_landing: true, gone_pietro: true, cut_at: -40 }); done.push('fall_voice', 'dragged', 'taken'); }
  if (after('smear')) { flags.wardrobe_checked = true; done.push('landing', 'trail_ends'); }
  if (after('tapes')) { Object.assign(flags, { seen_fall_k2: true, seen_fall_k3: true, seen_fall_k1: true, face: true, gone_baza: true, cam_taken: true, alone: true, k4: 'dead' }); done.push('tapes', 'tape_k2', 'tape_k3', 'tape_k1', 'tape_k4'); }
  if (after('alone')) flags.hotel_phone = 'ignored';
  if (after('doll')) { flags.doll_gone = true; done.push('cellar_doll'); }
  if (after('knock')) { Object.assign(flags, { answered: true, wardrobe: true }); done.push('all_prints', 'knock', 'push_back'); }
  if (after('tunnel')) done.push('under_hall');
  if (after('bunker')) { flags.in_bunker = true; done.push('bunker'); }
  if (after('photo')) { Object.assign(flags, { photo_seen: true, song_over: true }); done.push('photo'); }
  if (known) answered(flags, [...SCENES.filter((s) => /^(office|street)_/.test(s.id)).map((s) => s.id), ...done], known);
  if (flags.lift_taken) flags.blame = flags.believed_2 === false ? (flags.seer === flags.lost ? 'lost' : 'mate') : null; // as in kids.js
  const at = [null, { x: 33.5, z: 31.5, yaw: -2 }, ...[0, 1].map(() => ({ x: 31.5, z: 35, yaw: 0 })), { x: 37, z: 31.5, yaw: -2.4 }, ...[0, 1].map(() => ({ x: 45, z: 38.9, yaw: Math.PI, pitch: -0.3 })), { x: 15.5, z: 26.4, yaw: Math.PI }, { x: 7.2, z: 28, yaw: 0, f: 0 }, { x: 9.5, z: 31.6, yaw: -1.9, f: 0 }, { x: 20.2, z: 32.6, yaw: -Math.PI / 2 }, { x: 36.5, z: 32.6, yaw: -2.2 }, { x: 31.9, z: 22, yaw: 0 }, { x: 31.9, z: 22.4, yaw: 0 }, { x: 26, z: 33.4, yaw: Math.PI - 0.25 }, { x: 11.6, z: 32.8, yaw: 1, f: 0 }, { x: 20.2, z: 32.6, yaw: -Math.PI / 2 }, { x: 31.5, z: 24.5, yaw: 0 }, { x: 34.5, z: 5, yaw: 1 }, { x: 31.5, z: 2, yaw: 0 }, { x: 31.5, z: 2, yaw: Math.PI },
    { x: 40, z: 34.6, yaw: -2.4 }, { x: 12, z: 33, yaw: Math.PI / 2, f: 2 }, { x: 5.6, z: 32.8, yaw: Math.PI / 2, f: 2 }, { x: 2.2, z: 33, yaw: Math.PI / 2, f: 2 }, { x: 7.6, z: 33, yaw: -Math.PI / 2, f: 2 }, { x: 18.6, z: 33, yaw: -Math.PI / 2, f: 2 }, { x: 39.4, z: 34, yaw: -2.4 }, { x: 46, z: 37.2, yaw: -Math.PI / 2, f: 3 }, { x: 39.4, z: 30, yaw: 0, f: 3 }, { x: 36.5, z: 30.6, yaw: 0 }, { x: 39.4, z: 34.4, yaw: -2.4 }, { x: 18, z: 33, yaw: Math.PI / 2, f: 4 },
    { x: 11, z: 33, yaw: -Math.PI / 2, f: 4 }, { x: 16.4, z: 32.8, yaw: -Math.PI / 2, f: 4 }, { x: 16, z: 31.7, yaw: -2.2, f: 2 }, { x: 39.4, z: 34.4, yaw: -2.4 }, { x: 44, z: 37.6, yaw: 1, f: 1 }, { x: 15.7, z: 33, yaw: Math.PI / 2, f: 0 },
    { x: 8.4, z: 28, yaw: 0, f: 0 }, { x: 8.5, z: 25, yaw: 0, f: 0 }, { x: 23.4, z: 10.5, yaw: -Math.PI / 2, f: 0 }, { x: 32.9, z: 10.5, yaw: -Math.PI / 2, pitch: -0.35, f: 0 }, { x: 31, z: 8.2, yaw: 0, f: 0 }][n];
  clearClock();
  safeRestore({ ...hotel, player: at ? { ...hotel.player, ...at } : hotel.player, hall: { 1: { form: 'desk', eyes: 'bag' }, 2: { form: 'split', eyes: 'around' }, 3: { form: 'split', eyes: 'around' }, 13: { form: 'paper', eyes: 'paper' }, 14: { form: 'boards', eyes: 'window' } }[n] || null, sights: n > 4 ? { base: night.time } : hotel.sights, scenes: { flags, done, current: { snow: 'k4_snow', joke: 'paper_call', balloon: 'balloon', fallen: 'fall_voice' }[id] || null } });
  if (n === 1) objectives.set('bag', 'bag');
  const task = { k3: ['cams', 'monitor'], cable: ['cable', 'cable'], wardrobe: ['prints', 'wardrobe'], smoke: ['go_up', 'base'], song: ['go_up', 'base'], paper: ['back_base', 'base'], boiler: ['fire', 'boiler_door'], gates: ['back_crew', 'base'], ballroom: ['ballroom', 'G'], exit: ['exit', 'exit'], leave: ['leave', 'outside'], argument: ['regroup', 'base'], kids: ['ladder', 'ladder'], ladder: ['ladder', 'ladder'], signs: ['way_back', 'base'], back: ['way_back', 'base'], k1: ['way_back', 'base'], burnt: ['keys', 'bedroom'], lift: ['go_down', 'lift_up'], empty: ['lift_down', 'lift_hall'], prints: ['to_base', 'base'], attic: ['attic', 'attic_in'], smear: ['wounded', 'landing'], tapes: ['to_base', 'base'], alone: ['k4', 'crate'], doll: ['k4', 'crate'], tunnel: ['tunnel', 'bunker_in'], bunker: ['tunnel', 'bunker_in'], photo: ['photo', 'photo'], blow: ['names', 'hooks'] }[id];
  if (task) objectives.set(...task);
  if (after('leave')) { // the one in the base, and those who come along
    crew.walk('baza', 'base_in', 'base_in');
    for (const [role, k] of [['pietro', 1], ['piwnica', 2]]) { const by = level.near({ x: at.x + Math.sin(at.yaw) * k * 1.1, z: at.z + Math.cos(at.yaw) * k * 1.1, f: at.f ?? 1 }); crew.walk(role, by, by); crew.follow(role); }
  } else if (n > 3 && n !== 13 && n !== 14) for (const [role, spot] of n > 14 ? [['baza', 'base_in'], ['piwnica', 'base_two'], ['pietro', n > 17 ? { x: 33.4, z: 2.4 } : n > 15 ? { x: 20.3, z: 31.4 } : { x: 12.8, z: 32.7, f: 0 }]] : n > 4 ? [['baza', 'base_in'], ['piwnica', 'kitchen'], ['pietro', n > 5 ? 'upstairs' : { x: 3.3, z: 33.4, f: 2 }]] : [['baza', 'gallery'], ['piwnica', 'k2_place'], ['pietro', 'k3']]) crew.walk(role, spot, spot);
  if (n > 14) crew.follow('pietro');
  if (n > 16 && !after('leave')) { if (n > 17) crew.walk('piwnica', { x: 29.6, z: 2.4 }, { x: 29.6, z: 2.4 }); crew.follow('piwnica'); }
  if (n > 19) dolls.freeBalloon(true);
  if (id === 'leave') ballroom.act('leave');
  autosave();
  showHint();
}
// Saves only during a night (playing or paused), never in the menu or on the end screen.
// Never breaks the game: without storage the save stays in memory (save.js), any other error is only logged.
let sinceSave = 0;
function autosave() {
  if (game.state !== 'play' && game.state !== 'paused') return false;
  sinceSave = 0;
  try {
    const d = snapshot(), clock = office.on ? office.clock : street?.on ? street.clock : d.clock % 86400;
    if (game.slot !== TEST) setPlaying(game.slot); // the last saved cassette is the one "▶ KONTYNUUJ" brings back
    writeSlot(game.slot, d, { clock: `${two(clock / 3600)}:${two((clock / 60) % 60)}` });
    log('save', `kaseta ${game.slot}`);
    return true;
  } catch (e) { logError('save', e); return false; }
}
// Leaving the page (app switch, call, lock screen, home swipe): save and pause; the phone may throw the tab away
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) return;
  log('hide', `strona ukryta (${game.state}) · najdłuższa klatka ${Math.round(perf.longest)} ms`);
  autosave();
  pauseGame();
});
addEventListener('pagehide', () => autosave());

let debug = null;
const showDebug = () => {
  if (!hotel) return; // nothing to jump to yet
  debug ??= createDebug(game);
  debug.setVisible(true);
};
const actions = {
  radio: () => inHotel() && !bunker.holding && radio.reach(), hint: () => !office.on && objectives.hint(), pause: () => pauseGame(),
  hand: () => scenes.useHand(), choose0: () => choose(0), choose1: () => choose(1), choose2: () => choose(2),
};
game.actions = actions;
// the choice buttons (and keys 1–3) belong to the radio when it shows "Posłuchaj / Odpowiedz", otherwise to the scene
function choose(i) { hud.picked(i); return radio.owns ? radio.choose(i) : scenes.choose(i); }
const input = createInput(renderer.domElement, () => (debug ? debug.toggle() : showDebug()), (a) => (game.state === 'play' ? actions[a]?.() : false), settings,
  (code, down, repeat) => game.state === 'play' && !(scenes.choice && /^Digit[123]$/.test(code)) && !(radio.owns && /^Digit[123]$/.test(code)) && (repeat ? monitor?.sitting && code.startsWith('Arrow') : computer.key(code, down) || monitor?.key(code, down)), () => office.on);
for (const [id, k] of [['btn-radio', 'radio'], ['btn-hint', 'hint'], ['btn-pause', 'pause']]) document.getElementById(id).setAttribute('aria-label', PL.labels[k]);
// desktop: losing the mouse (Esc) pauses the game
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && game.state === 'play' && input.hadLock && !monitor?.sitting && !computer.on) pauseGame(); });

// "Back" (iPhone: swipe from the left edge, Android: from either edge or the back button) must not leave
// the game: one extra history entry, added in the tap that starts the game. "Back" from it pauses the game and
// steps forward onto it again (no new entry: Chrome would skip one added without a tap, and a second "back" would leave).
const trapBack = () => { try { if (!history.state?.noc) history.pushState({ noc: 1 }, ''); } catch {} };
addEventListener('popstate', () => {
  if (history.state?.noc) return; // our own step forward
  if (game.state === 'loading') { try { history.forward(); } catch {} return; } // the cassette is winding: nothing to pause yet
  if (game.state !== 'play' && game.state !== 'paused') return; // in the menu "back" works as usual
  log('back', 'gest wstecz: pauza zamiast wyjścia');
  pauseGame();
  try { history.forward(); } catch {}
});
// Android: the first "back" in fullscreen only leaves fullscreen; pause there too
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) pauseGame(); });

const hint = document.getElementById('hint');
function begin() {
  if (game.slot !== TEST) setPlaying(game.slot);
  audio.musicBox(false);
  audio.startAmbience();
  game.state = 'play';
  document.getElementById('top').hidden = false;
}
function showHint() { // how to move here, for a few seconds or until the first touch
  const touch = matchMedia('(pointer: coarse)').matches;
  hint.textContent = office.on ? (touch ? PL.hintOffice : PL.hintOfficeDesktop) : touch ? PL.hintTouch : PL.hintDesktop;
  hint.classList.remove('hide');
  input.forget();
  later(8, () => hint.classList.add('hide'));
}
const placesOf = (d) => (!d || d.office ? ['office'] : d.street ? ['hotel', 'street'] : ['hotel']); // what has to be there for this cassette
function loadSlot(slot) {
  game.slot = slot; tester.forget();
  trapBack(); // runs inside the tap that starts the game (Chrome wants a tap for history entries)
  const d = readSlot(slot);
  when(placesOf(d), () => {
    clearClock(); // nothing planned before loading may still happen
    begin();
    if (!(d && safeRestore(d))) { if (d) keepDamaged(slot); safeRestore(fresh()); if (!d) autosave(); } // empty cassette: start fresh; of a damaged one a copy stays
    showHint();
  });
}
// what the menu may ask for (main.js)
export const menu = {
  applySettings,
  firstTap() { audio.unlock(); audio.musicBox(true); },
  onNew(slot, skip) { game.slot = slot; tester.forget(); trapBack(); when(skip ? ['hotel'] : ['office'], () => { begin(); safeRestore(skip ? skipped() : fresh()); showHint(); autosave(); }); }, // skip = without the prologue: the crew is then Ewa, Magda, Tomek (PL.crew)
  onLoad: loadSlot,
};

// Lost WebGL context (iPhone, after a long time in the background): save and show a black screen.
// When the browser gives the context back, three.js rebuilds its GPU data itself and the game continues
// in the pause menu. A tap before that reloads the page (last resort: the menu offers "▶ KONTYNUUJ").
const lost = document.getElementById('lost');
lost.textContent = PL.lost;
let beforeLost = 'menu';
renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault(); // tells the browser we want the context back
  log('webgl', `utrata kontekstu (${game.state})`);
  autosave();
  if (game.state !== 'lost') beforeLost = game.state;
  game.state = 'lost';
  lostWait = performance.now() + 3000;
  audio.pause(true);
  try { document.exitPointerLock?.(); } catch {}
  lost.hidden = false;
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  log('webgl', 'kontekst odzyskany');
  if (game.state !== 'lost') return;
  lost.hidden = true;
  office.relight();
  if (beforeLost === 'menu' || beforeLost === 'ended' || beforeLost === 'loading') { game.state = beforeLost; if (beforeLost !== 'ended') audio.pause(false); return; }
  game.state = 'play';
  pauseGame(); // the player picks the game back up with "Wznów"
});
// the picture usually comes back within a second or two of returning to the tab: taps before that wait for it
let lostWait = 0;
document.addEventListener('visibilitychange', () => { if (!document.hidden) lostWait = performance.now() + 3000; });
lost.addEventListener('click', () => {
  if (performance.now() < lostWait) return;
  log('reload', 'utrata obrazu: stuknięcie przed jego powrotem');
  location.reload();
});
audio.ctx.addEventListener('statechange', () => { if (audio.ctx.state === 'interrupted') pauseGame(); }); // iPhone: a call, an alarm, Siri. Otherwise the game would go on without its sound
function pauseGame() {
  if (game.state !== 'play') return;
  game.state = 'paused';
  input.reset();
  monitor?.letGo();
  audio.pause(true);
  try { document.exitPointerLock?.(); } catch {}
  hud.showPause();
}
function resume() { // runs inside the tap on "Wznów": a phone that left fullscreen (Android "back") goes back into it
  game.state = 'play';
  audio.pause(false);
  if (touchScreen && !document.fullscreenElement) goFullscreen();
}
// a deliberate exit: no "Kontynuuj" (state 'menu' first: the reload's own hide/pagehide must not save and bring it back)
function quit() { autosave(); game.state = 'menu'; if (game.slot !== TEST) setPlaying(null); log('reload', 'menu główne'); location.reload(); }
// The end of the last part that is ready (PART in content/scenes.js): the cassette loads as finished. Then the menu, or on through the hotel
function ending() {
  autosave();
  if (game.slot !== TEST) setPlaying(null);
  input.reset();
  audio.pause(true);
  hud.subtitle('');
  game.state = 'ended';
  try { document.exitPointerLock?.(); } catch {}
  hud.showEnding();
}

// iOS: block pinch-zoom and page bounce outside the debug panel and the menu slider
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (!e.target.closest?.('#debug, #menu input, #menu .credits, #pause, #tester')) e.preventDefault(); }, { passive: false });

// One game step: everything that moves. Also used by tests (window.__game.tick).
let stepCount = 0;
const STILL = { moveX: 0, moveY: 0, run: false, lookX: 0, lookY: 0 }; // in front of the monitor or the computer
function update(dt, inp) {
  if (game.state !== 'play') return; // menu, pause or end screen: nothing moves, the game clock stands
  clockTick(dt);
  if ((sinceSave += dt) >= T.autosaveEvery) autosave();
  if (office.on) { // the prologue: of the hotel nothing moves
    radio.update(dt);
    scenes.update(dt);
    computer.update(dt);
    office.update(dt, computer.on ? STILL : inp); computer.glue();
    vhs.disturbance.value = Math.max(0, vhs.disturbance.value - dt * 1.2);
    audio.update(dt);
    if (!scenes.busy) when(['hotel', 'street'], () => { game.state = 'play'; toStreet(); }); // no scene comes any more
    return;
  }
  curtain.step(dt);
  if (street.on) { // …and its second half: only the street, the crew and the player
    player.update(dt, street.holding ? { ...inp, moveX: 0, moveY: 0 } : inp);
    radio.update(dt);
    scenes.update(dt);
    street.update(dt);
    objectives.update(dt);
    vhs.disturbance.value = Math.max(0, vhs.disturbance.value - dt * 1.2);
    audio.update(dt);
    const steps = Math.floor(player.state.bob / Math.PI);
    if (steps !== stepCount) { stepCount = steps; audio.street.step(null, inp.run); }
    if (street.finished) toHotel();
    return;
  }
  if (monitor.sitting) inp = STILL;
  else if (hall.holding) inp = { ...inp, moveX: 0, moveY: 0 };
  else if (cellar.holding) inp = cellar.limit(inp);
  else if (fear.holding) inp = fear.limit(inp);
  else if (fall.holding) inp = { ...inp, moveX: 0, moveY: 0 };
  if (bunker.holding) inp = bunker.down ? STILL : { ...inp, moveX: 0, moveY: 0 };
  if (!monitor.sitting && (ballroom.slow || ballroom.holding)) inp = ballroom.limit(inp);
  hall.update(dt);
  k3.update(dt);
  cellar.update(dt);
  fear.update(dt);
  ballroom.update(dt);
  kids.update(dt);
  player.update(dt, inp);
  cellar.place();
  fall.update(dt); // after the player: what may not be seen has to go before this picture is drawn
  bunker.update(dt);
  omens.update(dt);
  vhs.disturbance.value = Math.max(0, vhs.disturbance.value - dt * 1.2);
  level.update(dt, scenes.flags, (door) => (door.id !== 'front' || door.open) && !(['wardrobe', 'room101'].includes(door.id) && door.want !== true) && door.id !== 'boiler' /* its light and its sound go out together (fear.js) */ && audio.doorCreak(door), haunt.gatesWatched);
  const ajar = level.doors.room101, at = player.state;
  if (ajar?.open && ajar.want !== true && scenes.flags.calm /* the scene on K3 is over */ && at.f === ajar.f && Math.hypot(at.x - ajar.x, at.z - ajar.z) < T.doors.push) scenes.flags.room101 = true; // left ajar: you push it open
  dolls.update();
  dolls.sway(dt);
  haunt.update(dt);
  events.update(dt);
  if (scenes.flags.title && !scenes.busy) { scenes.flags.title_shown = scenes.flags.title; delete scenes.flags.title; return ending(); }
  radio.update(dt);
  scenes.update(dt);
  sights.update(dt);
  objectives.update(dt);
  crew.update(dt);
  hall.place();
  faces.update(dt, radio.current?.voice === 'walkie' ? radio.current : null, crew.scare, ROLES.filter((r) => scenes.flags['gone_' + r]).length, radio.held && !!scenes.flags.alone);
  monitor.update(dt);
  audio.update(dt);

  const p = player.state;
  // footsteps on the floor you stand on
  const steps = Math.floor(p.bob / Math.PI);
  if (steps !== stepCount) {
    stepCount = steps;
    audio.step(SURFACE[level.styleAt(p.f, Math.floor(p.x), Math.floor(p.z))], inp.run, null, ballroom.slow ? T.ballroom.soft : 1);
  }
  ambient.intensity = fx.bright ? 3 : T.ambient.intensity * (1 + T.cellar.eyes * Math.min(1, Math.max(0, -player.state.y / 3.5))) * (1 + T.ballroom.eyes * ballroom.eyesOpen) * (1 - T.cellar.dark * player.lowered); // the flashlight hangs down: your eyes have nothing left (cellar.js)
}

// Rewind = load the last save of this cassette
function rewind() {
  const d = readSlot(game.slot); // without storage save.js keeps the last save in memory
  clearClock();
  game.state = 'play';
  if (!(d && safeRestore(d))) safeRestore(fresh()); // nothing usable to rewind to: the start of the cassette
}
// A cassette from an older version or a damaged one must not break the game halfway through
function safeRestore(d) {
  try { restore(d); return true; } catch (e) { log('error', `wczytanie kasety: ${e?.message || e}`); console.warn('Save could not be loaded', e); return false; }
}

const touchScreen = matchMedia('(pointer: coarse)').matches;
const rotateQuery = matchMedia('(orientation: portrait) and (pointer: coarse)'); // same as #rotate in index.html
const onRotate = (e) => e.matches && pauseGame(); // turned upright: pause (sound too), not just a frozen picture
try { rotateQuery.addEventListener('change', onRotate); } catch { rotateQuery.addListener?.(onRotate); } // iOS < 14: addListener only
// Frame limit (T.fpsCap): a 120 Hz iPhone would otherwise draw 120 frames a second for nothing
game.fpsCap = touchScreen ? T.fpsCap.touch : T.fpsCap.desktop;
game.rendered = 0;
const limiter = createLimiter(T.maxFrameTime);
// The work behind the scenes: in the menu a good part of every frame, in the game only what a frame has to spare, with the cassette on the screen nearly all of it
const debugged = new URLSearchParams(location.search).has('debug');
const tester = game.tester = createTester(game, { settings, debugged });
const resumed = playingSlot() && readSlot(playingSlot());
loader.want(...(debugged ? ['hotel'] : resumed ? placesOf(resumed) : ['office', 'hotel']));
let broken = false;
function build() {
  if (game.state === 'lost' || broken) return;
  const S = T.start;
  if (office.on && hotel && loader.idle && !loader.ready('street')) loader.want('street'); // only now: in the menu it would only take memory
  if (loader.idle && (game.state === 'menu' || office.on) && !debugged && !loader.ready('hotel')) loader.want('hotel');
  try { loader.work(bar ? S.bar : game.state === 'menu' ? (debugged ? S.bar : S.menu) : game.state === 'play' ? S.play : S.menu); } catch (e) { // without the hotel there is no game: say so, a tap loads the page again
    broken = true; logError('build', e); game.state = 'lost'; beforeLost = 'menu'; tape.hide(); lost.textContent = PL.noGame; lost.hidden = false; return;
  }
  if (debugged && hotel && !debug) showDebug();
  if (!bar) return;
  tape.set(loader.progress(bar.names));
  if (!bar.names.every(loader.ready)) return;
  const { then } = bar;
  bar = null; tape.hide();
  log('build', `gotowe po ${(performance.now() / 1000).toFixed(1)} s · najdłuższy kawałek ${Math.round(loader.slowest.ms)} ms (${loader.slowest.name})`);
  then();
}
renderer.setAnimationLoop((t) => {
  const dt = limiter(t, game.fpsCap);
  if (dt === null) return; // too early: skip this screen refresh
  frame(t, dt);
  build(); // after the picture
});
function frame(t, dt) {
  const inp = input.read();
  const playing = game.state === 'play' && !rotateQuery.matches;
  noteFrame(playing ? t : 0); // longest frame for the log
  if (!playing && !(game.state === 'paused' && redraw)) return; // menus / rotate screen: game paused; a new picture only when the brightness changes
  redraw = false;
  if (input.used) hint.classList.add('hide');
  // tests pause the loop and step the game themselves; an error in one frame is logged and the game goes on
  if (playing && !game.paused) try { update(dt, inp); } catch (e) { logError('update', e); }
  const place = office.on ? office : street?.on ? street : null; // the prologue is drawn instead of the hotel
  if (!place) try { monitor.draw(t); } catch (e) { logError('monitor', e); }
  if (place) render(place.scene, t);
  else if (monitor.sitting) render(monitor.room, t, monitor.view);
  else { level.show(player.state); render(scene, t); }
  game.rendered++;
  debug?.frame(dt);
}
