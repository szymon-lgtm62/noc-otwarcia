// Save "cassettes" (3 slots) and player settings, in localStorage. Everything works without it
// (private mode, blocked storage): the game then keeps the last save in memory only.
// When the shape of a save changes: bump VERSION and add a step to migrate(), so older cassettes still load.
// Anything unreadable (broken JSON, a newer version) shows as an empty cassette instead of breaking the game.
import { PART } from './content/scenes.js';

const SLOT = (n) => `noc-otwarcia.tape.${n}`, SETTINGS = 'noc-otwarcia.settings', VERSION = 9;
const memory = {};
const copy = (v) => (v == null ? null : JSON.parse(JSON.stringify(v)));
// what this session wrote comes first: storage that is full keeps an older copy
const read = (k) => { if (k in memory) return copy(memory[k]); try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const write = (k, v) => { memory[k] = JSON.parse(JSON.stringify(v)); try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }; // false: only as long as the page is open

export const forget = () => { for (const k in memory) delete memory[k]; }; // tests: read the cassettes from the storage again

export const SLOTS = [1, 2, 3];

// a cassette whose pieces have the wrong shape counts as empty: it must not stop the game (the menu reads all three at the start)
function migrate(s) { try { return upgrade(s); } catch { return null; } }
function upgrade(s) {
  if (!s?.data || typeof s.data !== 'object') return null;
  if (s.version === 1) { // v0.4 → A1: batteries and clowns are gone, everything else stays
    const { pickups, clowns, ...data } = s.data;
    const { battery, spares, dead, ...cam } = data.cam || {};
    const { bombelAwake, counted, hallTurned, ...flags } = data.flags || {};
    flags.leftBallroom = !!bombelAwake; // the radio line that replaced Bombel waking up
    const radio = (data.radio || []).map((b) => (b === 'bombelAwake' ? 'footsteps' : b));
    s = { ...s, version: 2, data: { ...data, cam, flags, radio } };
  }
  if (s.version === 2) { // A2: every module saves its own part; scenes are new
    const { flags = {}, scares = [], ballroomOpen, ...data } = s.data;
    s = { ...s, version: 3, data: { ...data, events: { flags, scares }, level: { ballroomOpen: !!ballroomOpen }, scenes: { flags: { entrance: flags.entrance === 'done' }, done: [], current: null } } };
  }
  if (s.version === 3) { // v0.7: the radio also keeps the messages still waiting on the belt
    const radio = s.data.radio;
    s = { ...s, version: 4, data: { ...s.data, radio: { played: Array.isArray(radio) ? radio : [], waiting: [] } } };
  }
  if (s.version === 4) { // v0.8: another building. The old places mean nothing here: the player starts in the hall (player.load),
    // the crew is wherever its scenes put it, the task and the scene in progress are dropped and the demo with Tomek starts again.
    // What was seen, heard, filmed and answered stays.
    const { player, crew, tasks, level, ...data } = s.data, sc = data.scenes || {};
    s = { ...s, version: 5, data: { ...data, scenes: { flags: sc.flags || {}, done: (sc.done || []).filter((id) => !id.startsWith('demo_')), current: null } } };
  }
  if (s.version === 5) { // v0.9: no camera in the player's hand. The time of the night was kept in it; what was filmed counts as seen
    const { cam, shots, radio, ...data } = s.data, { shots: count, ...info } = s.info || {};
    // The gates used to open when you entered the base; now the scenes of the monitor open them. Not in the ballroom yet: they are
    // shut again and the scenes come. Been there: everything about the monitor counts as done
    const sc = data.scenes, been = data.events?.flags?.ballroomVisited || sc?.flags?.balcony || (data.player?.f === 1 && data.player.z < 20); // z < 20: inside the ballroom right now
    if (sc?.flags?.gates) {
      const { gates, ...flags } = sc.flags;
      data.scenes = been ? { ...sc, flags: { ...sc.flags, setup: true, computer: true, monitor_on: true, k1: 'live', k2: 'live', k3: 'live', k4: 'live', room101: 0.35 },
        done: [...sc.done, 'setup', 'computer_on', 'program_on', 'cams_online', 'first_unease', 'meet_pietro', 'ballroom_open', 'gates_seen'] } : { ...sc, flags };
    }
    const beats = (list) => (list || []).map((b) => (b === 'firstShot' ? 'firstLook' : b));
    s = { ...s, version: 6, info: s.info && { ...info, sights: count }, data: { ...data, clock: cam?.clock, sights: shots || {}, radio: { played: beats(radio?.played), waiting: beats(radio?.waiting), open: beats(radio?.open) } } };
  }
  if (s.version === 6) { // v0.13.1: Act I begins with the door that slams, the bag and the cameras (AKT-1.md). Whoever has been let into the hotel already
    // (the first scares are over) has all that behind them: the door is shut, everybody is at work. Before that, or in the prologue: nothing changes
    const { data } = s, sc = data.scenes || {}, E = data.events?.flags || {}, inside = E.entrance === 'done' || sc.flags?.entrance === true, gone = (id) => /^(hear|demo_)/.test(id || '');
    const { entrance, pietro_down, tomek_back, heard, ...flags } = sc.flags || {}, { entrance: e, played, ...own } = E, task = data.tasks?.task;
    s = { ...s, version: 7, data: { ...data, events: { ...data.events, flags: own }, tasks: { task: task && !gone(task.id) ? task : null }, scenes: {
      flags: inside ? { ...flags, entrance: true, front: false, packed: true } : flags,
      done: [...(sc.done || []).filter((id) => !gone(id)), ...(inside ? ['arrive', 'enter_hall', 'window_plan', 'hall_talk', 'tape', 'split'] : [])],
      current: gone(sc.current) ? null : sc.current ?? null } } };
  }
  if (s.version === 7) { // v0.13.2: between the doors on K3 and the gates that open there is now the cellar (AKT-1.md ch. 5–7) instead of a meeting at the
    // reception. The gates are open (or about to be): all that is behind them. Before that it all comes; nobody has to meet anybody any more
    const { data } = s, sc = data.scenes || {}, f = sc.flags || {}, had = sc.done || [], task = data.tasks?.task, past = !!f.gates || had.includes('ballroom_open') || sc.current === 'ballroom_open';
    const old = (id) => id === 'meet' || id === 'meet_pietro', calm = had.includes('first_unease');
    s = { ...s, version: 8, data: { ...data, tasks: { task: old(task?.id) || (calm && !past && task?.id === 'back_base') ? { id: 'watch', at: 'monitor' } : task || null }, scenes: {
      flags: { ...f, ...(calm && { calm: true }), ...(f.packed && { tape_out: true }) }, current: old(sc.current) ? null : sc.current ?? null,
      done: [...had.filter((id) => !old(id)), ...(past ? ['k4_snow', 'cable', 'wet_prints', 'wardrobe_open', 'wardrobe_ask', 'smoke', 'hall_song'] : [])] } } };
  }
  if (s.version === 8) { // v0.13.3: between the tune in the hall and the open gates there is now the newspaper, the window and the cold furnace (AKT-1.md ch. 8–9).
    // The gates are open: all of that is over. Otherwise it all comes, also when they were just about to open
    const { data } = s, sc = data.scenes || {}, f = { ...(sc.flags?.entrance && { fake_signs: false }), ...sc.flags }, had = sc.done || [], past = !!f.gates, now = sc.current === 'ballroom_open' ? null : sc.current ?? null;
    s = { ...s, version: 9, data: { ...data, ...(had.includes('hall_song') && !past && { tasks: { task: { id: 'back_base', at: 'base' } } }), ...(past && data.tasks?.task?.id === 'monitor' && { tasks: { task: { id: 'ballroom', at: 'G' } } }), scenes: {
      flags: past ? { ...f, window_boarded: true, out: 'none', paper: 'nobody', embers: true, fire_out: true, boiler: true, prints: false } : f, current: now,
      done: past ? [...new Set([...had, 'paper_seen', 'newspaper', 'paper_call', 'whose_joke', 'window_out', 'boarded_window', 'embers', 'child_hands', 'boiler_open', 'cold_furnace', 'ballroom_open'])] : had.filter((id) => id !== 'ballroom_open') } } };
  }
  const f = s.data?.scenes?.flags; // v0.17.0: cassettes older than the cellar never had its wardrobe opened
  if (f && f.wardrobe === undefined && s.data.scenes.done?.includes('wardrobe_open')) Object.assign(f, { wardrobe: 0.6, smoked: true });
  if (f?.room101 === 0.35) { if (s.data.scenes.done?.includes('first_unease')) f.room101 = 0.12; else delete f.room101; } // v0.20.10: the door opens the other way, and it slams first
  if (f && !f.smoked && !f.window_boarded) { delete f.boiler; delete f.boiler_due; } // …the boiler room stands open the first time you are down there
  if (s.data?.tasks?.task?.id === 'rewind') s.data.tasks.task = { id: 'ballroom', at: 'G' }; // v0.20.14.1: the gates stand open, nobody has to rewind first
  return s.version === VERSION ? s : null;
}
export const slotInfo = (n) => { const s = migrate(read(SLOT(n))); return s?.info ? { ...s.info, ended: s.data?.scenes?.flags?.title_shown === PART } : null; }; // a night that was over in an older version goes on: there is more of it now
export const keepDamaged = (n) => { try { localStorage.setItem(`${SLOT(n)}.damaged`, JSON.stringify(read(SLOT(n)))); } catch {} }; // the first autosave writes over a cassette that would not load
export const readSlot = (n) => migrate(read(SLOT(n)))?.data || null;
export const writeSlot = (n, data, info) => write(SLOT(n), { version: VERSION, savedAt: Date.now(), info, data });
// The tester's own places and notes (tester.js): lists beside the cassettes; pack / unpack = one state of the night as a cassette keeps it, so that old ones still load
export const TEST = 'test'; // the cassette the game runs on after a jump: those of the player stay as they are
export const readList = (name) => { const l = read('noc-otwarcia.' + name); return Array.isArray(l) ? l : []; };
export const writeList = (name, list) => write('noc-otwarcia.' + name, list);
export const dropTest = () => { try { localStorage.removeItem(SLOT(TEST)); } catch {} }; // …it makes room for them
export const pack = (data) => copy({ version: VERSION, data });
export const unpack = (tape) => migrate(copy(tape))?.data || null;
// The cassette in the player right now: after the phone reloads the page (or a crash) the menu offers
// "▶ KONTYNUUJ" with it. Cleared on a deliberate exit (main menu, ending).
const PLAYING = 'noc-otwarcia.playing';
export const setPlaying = (n) => write(PLAYING, n);
export const playingSlot = () => { const n = read(PLAYING); return SLOTS.includes(n) && slotInfo(n) ? n : null; };

// Whoever has been through the prologue once may skip it on the next cassettes
const PROLOGUE = 'noc-otwarcia.prologue';
export const prologueSeen = () => read(PROLOGUE) === true;
export const setPrologueSeen = () => write(PROLOGUE, true);

const DEFAULTS = { sensitivity: 1, brightness: 1, volume: 1, subs: 1, faces: 1, tester: 0 };
export function loadSettings() {
  const old = read('noc-otwarcia.brightness'); // v0.2 kept only brightness
  const s = { ...DEFAULTS, ...(old ? { brightness: old } : {}), ...(read(SETTINGS) || {}) };
  const clamp = (k, a, b) => { s[k] = Number.isFinite(+s[k]) ? Math.min(b, Math.max(a, +s[k])) : DEFAULTS[k]; };
  clamp('sensitivity', 0.4, 2.2); clamp('brightness', 0.6, 1.8); clamp('volume', 0, 1); clamp('subs', 0, 2); clamp('faces', 0, 1); clamp('tester', 0, 1);
  for (const k of ['subs', 'faces', 'tester']) s[k] = Math.round(s[k]);
  return s;
}
export const saveSettings = (s) => write(SETTINGS, s);
