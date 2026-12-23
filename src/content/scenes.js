import { FLOORS, GROUND } from '../legend.js';

// Scenes as data (full format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.<key>.
// Demo in Hotel X (v0.8): one choice while walking, one ✋ scene at the reception desk, Tomek on the stairs and in the bar.
//
// CHEAT SHEET (one step = one line in "steps", done in order):
//   { say: 'pietro', line: 'q' }            a line: who speaks: a role (baza, pietro, piwnica = whoever has it tonight), a person (tomek = only he
//                                           would say it: when he is not there the line is left out), ty; in the office: nowak, boss, wife, radio, ewa…
//                                           and the text key in pl.js; add radio: true for 📻 (over the radio:
//                                           the walkie-talkie signals, the player picks it up and listens);
//                                           important: true = the radio speaks by itself, no picking up
//   { wait: 2 }                             a pause in seconds
//   { sound: 'knock', at: 'G' }             a sound (music, scratch, bell, knock) from a spot below, or at: 'player'
//   { look: 'bell', seconds: 1.2 }          the view turns to a spot for a moment (max 1.5 s)
//   { hand: 'bell', label: 'key' }          waits for the player to tap ✋ next to the spot
//   { choose: [ { text: 'key', set: { flag: value }, next: 'scene id' }, … ] }   2–3 answers;
//                                           instead of next: then: [steps] = a short reply, then the scene goes on
//   { task: 'id', at: 'spot', sound: 'knock' }   a task at the top of the screen with the arrow to a spot (text in
//                                           PL.tasks.id); sound = optional guiding sound from the spot every 20 s
//   { done: 'id' }                          the task is done (usually the first step of the scene at the target)
//   { walk: 'pietro', to: 'bar' }           someone from the crew walks to a spot (from: 'spot' = appears there first);
//                                           wait: true = the scene goes on when they arrive
//   { follow: 'pietro' } / { stay: 'pietro' }   walks after the player (2–3 m behind) / stays where they are
//   { wave: 'pietro', at: 'k3_cam', seconds: 12 }   turns to a spot and waves
//   { clip: 'kids_door' }                   puts a recording on the tape of the monitor, from this moment (CLIPS in cameras.js)
//   { until: { flag: value } }              waits until the flags are so, e.g. { until: { sitting: true } } (give a task first!)
//   { set: { flag: value } }                set a flag
// Only in the office of the prologue (office.js); there "look" and ✋ know these spots: door, boss, radio, phone, monitor, window, note
//   { stage: { boss: true, note: 'down' } } how things have to be from here on (black, boss, note: 'up' | 'down' | 'gone', cig: true | false, page,
//                                           radio: 'off' | 'music' | 'low' | 'news'). First step of every office scene: a loaded cassette starts there
//   { act: 'ring' }                         something happens (ACTS in office.js: lighter, exhale, approach, cough, enter, turn_up, leave, note_falls…)
//   { hand: 'phone', label: 'key', within: 30, late: 'scene id' }   …and when nobody takes it in 30 s, another scene comes
//   { say: 'wife', line: 'q', voice: 'phone' }   where it is heard from: 'set' (the radio on the desk), 'phone', 'wall' (left out: in the room)
//   { computer: true }                    the list of the staff on the computer (computer.js); see office_list
// The office ends (and the street begins) when no scene comes after the last one.
// Only on the street of the prologue (street.js); how to change its dialogues: docs/STATUS.md
//   trigger: { road: 9, until: 60 }         starts at a place on the road, metres from the start (the corner is at 60, the gate at 120); until (may be left
//                                           out): whoever runs past this metre before it has begun does not hear it any more. One after another, in this order
//   { say: ['magda', 'tomek'], line: 'q' }  the first of these people who is here and is not the one who spoke before (each may have their own words in pl.js);
//                                           say: 'same' = the one who spoke before goes on; nowak = you
//   { first: { hurt: ['magda', 'ewa'] } }   sets a flag to the first of these people who is here
//   { stage: { gather, torches, light, where: 'road' | 'side' | 'grounds', entry } }, { act: 'climb' }   ACTS in street.js
//   if: { flag: value }                     added to any step: do it only when the flag has this value
// Doors follow flags of the same name: { set: { gates: true } } opens the ballroom gates (also: balcony, wardrobe, front, room101);
// a number = slowly, by itself: gates: 1 wide open, room101: 0.35 ajar.
// The monitor follows flags too: computer, monitor_on: true; k1 … k4: 'live', 'snow', 'dead'; k2_attic: true. It sets: sitting,
// sees_k1 … sees_k4 (the player sees this camera now), seen_<clip> (watched to the end). saw_<id> = a sight of Act I was seen.
// Triggers (all given parts must be true): enter: 'room' (name under the map), near: 'spot' + distance (m, same floor), flag: { … }, after: 'scene id',
// hand: 'spot' + label (the scene starts from ✋), delay: seconds after the flags are set, unseen: 'spot' (only while the
// player cannot see that spot: use it when someone appears there with walk … from). sets: { … } = flags set when the scene ends. place = a label only.
// Check after editing: npm run check (says which text, name, spot or scene is missing).

// Radio messages (walkie-talkie, GDD 6.3): id → who speaks (a role: baza, piwnica, pietro; or a person, for something of their own), in order.
// Texts in pl.js under PL.radio.<id>.<key>. The game plays one with radio.say('<id>') (events.js) once.
//   important: true            the radio speaks by itself (no signal, no picking up)
//   replies: [ … ]             2–3 answers under "🎙 Odpowiedz": text = key in PL.radio.<id>, set = flags (same flags
//                              as scenes), then = what the other side says back, like lines
export const RADIO = {
  afterEntrance: {
    lines: [['baza', 'inside'], ['piwnica', 'cables'], ['pietro', 'hello']],
    important: true, // right after the first scares in the doorway
    replies: [
      { text: 'come_down', set: { pietro_down: true }, then: [['pietro', 'later']] },
      { text: 'stay', set: { pietro_down: false }, then: [['pietro', 'ok']] },
    ],
  },
  firstLook: { lines: [['baza', 'first']] },
  ballroomEnter: { lines: [['pietro', 'clapping']] },
  bell: {
    lines: [['piwnica', 'bell']],
    replies: [
      { text: 'me', set: { bell_lie: true }, then: [['piwnica', 'calm']] },
      { text: 'not_me', set: { bell_lie: false }, then: [['piwnica', 'rat']] },
    ],
  },
  footsteps: { lines: [['pietro', 'steps']] },
  cut2339: { lines: [['pietro', 'room214']], important: true }, // cut off by 23:40 mid-word
  after2340: { lines: [['baza', 'how']] },
  midnight: { lines: [['baza', 'ten'], ['piwnica', 'midnight']], important: true }, // together with wrapUp: both speak by themselves, in this order
  wrapUp: { lines: [['baza', 'wrap']], important: true }, // the end of Act I waits for it
  // their own lives: only that person says it, whatever their role (cast.js)
  idle1: { lines: [['magda', 'sober']] },
  idle2: { lines: [['ewa', 'daylight']] },
  idle3: { lines: [['tomek', 'mum']] },
  idle4: { lines: [['zbyszek', 'retire']] },
};

// Spots (update them if the map changes): named points on the maps (metres, like the debug map: x = column, z = row, +0.5 = middle of the tile).
// Scenes use them for sounds (at), "look at" (look), ✋ (hand) and "near" triggers.
// f = floor: 0 cellar, 1 ground (when left out), 2 floor 1, 3 floor 2, 4 attic; y = height above that floor (1.2 when left out).
export const SPOTS = {
  G: { x: 31.5, z: 20.5, y: 1.6 },       // the ballroom gates, seen from the hall
  bell: { x: 38.5, z: 35.5, y: 1.0 },    // reception desk: the bell and the guestbook
  bar: { x: 53.5, z: 26.5, y: 1.1 },     // in front of the bar counter in the dining room
  base: { x: 45, z: 40.2, y: 1.1 },      // the desk with the monitor in the room behind the reception
  monitor: { x: 45.2, z: 40.1, y: 1.2 }, // the big screen on that desk…
  computer: { x: 46.85, z: 40.1, y: 1.1 }, // …and the small one, the computer
  k3: { x: 7.5, z: 33.5, f: 2 },         // floor 1, the corridor in front of camera 3…
  k3_cam: { x: 1.35, z: 33, f: 2 },      // …and the camera itself
  upstairs: { x: 23.5, z: 29.5, f: 2 },  // floor 1, the gallery over the hall: Tomek with his microphones
};
for (const s of Object.values(SPOTS)) { s.f ??= GROUND; s.y = FLOORS[s.f].y + (s.y ?? 1.2); } // from here on: height in the world

// The desk while the crew is being put together, and what every call begins and ends with
const DESK = { boss: false, note: 'down', radio: 'low', page: 1, cig: true };
const CALL = { stage: DESK, look: 'phone', seconds: 1.5, act: 'dial', wait: 5.6 }, BYE = { act: 'put_down', wait: 0.9 };

export const SCENES = [
  // ---------- the prologue: the office of TV.pl (PROLOG-BIURO.md, ETAP-BIURO.md) ----------
  {
    id: 'office_fire', place: 'Biuro', next: 'office_calm',
    steps: [
      { stage: { black: true, boss: false, note: 'up', radio: 'off' }, wait: 1.4 },
      { act: 'lighter', wait: 2.7 },
      { act: 'exhale', wait: 0.8 },
      { stage: { black: false, radio: 'music' }, wait: 4 },
    ],
  },
  { id: 'office_calm', place: 'Biuro', next: 'office_boss', steps: [{ stage: { boss: false, note: 'up', radio: 'music' }, wait: 24 }] }, // an ordinary Friday: ash, papers, the note
  {
    id: 'office_boss', place: 'Biuro', next: 'office_bomb',
    steps: [
      { stage: { boss: false, note: 'up', radio: 'music' } },
      { act: 'approach', wait: 1.9 },
      { look: 'door', seconds: 1.5, wait: 1.5 },
      { act: 'cough', wait: 1.1 },
      { act: 'enter', wait: 2.7 }, // without knocking
      { say: 'boss', line: 'bars' },
      { say: 'boss', line: 'bomb' },
      { choose: [
        { text: 'loyal', set: { boss: 'loyal' } },
        { text: 'cold', set: { boss: 'cold' } },
        { text: 'silent', set: { boss: 'silent' }, then: [{ act: 'drag', wait: 2.6 }] },
      ] },
      { say: 'nowak', line: 'tonight' },
      { say: 'boss', line: 'small' },
    ],
  },
  {
    id: 'office_bomb', place: 'Biuro', next: 'office_slam',
    steps: [
      { stage: { boss: true, note: 'up', radio: 'low' } },
      { act: 'burn', wait: 3.4 }, // nobody says anything: the lamp, the radio, the cigarette burning down by itself
      { stage: { radio: 'news' } },
      { say: 'radio', line: 'news1', voice: 'set' },
      { act: 'turn_up' },
      { say: 'radio', line: 'news2', voice: 'set' },
      { say: 'radio', line: 'news3', voice: 'set' },
      { stage: { radio: 'low' } },
      { say: 'boss', line: 'crew' },
      { say: 'boss', line: 'plan' },
      { say: 'boss', line: 'ghosts' }, // the job itself: they are to fake a haunting (AKT-1.md ch. 0)
      { choose: [
        { text: 'children', set: { asked_children: true }, then: [{ say: 'boss', line: 'because' }] },
        { text: 'when', set: { asked_children: false } }, // he is already leaving: the answer comes through the wall
      ] },
    ],
  },
  {
    id: 'office_slam', place: 'Biuro', next: 'office_phone',
    steps: [
      { stage: { boss: true, note: 'up', radio: 'low' } },
      { act: 'leave', wait: 3.1 },
      { say: 'boss', line: 'today', voice: 'wall' },
      { act: 'note_falls', look: 'note', seconds: 1.5, wait: 4 },
    ],
  },
  {
    id: 'office_phone', place: 'Biuro', next: 'office_crew',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low' }, wait: 2 },
      { act: 'ring', wait: 0.7 },
      { look: 'phone', seconds: 1.5 },
      { hand: 'phone', label: 'hand', within: 31, late: 'office_silence' }, // eight rings
      { act: 'pick_up', set: { wife_call: 'answered' }, wait: 1.2 },
      { say: 'wife', line: 'coat', voice: 'phone' },
      { say: 'nowak', line: 'stay' },
      { act: 'hang_up' },
      { say: 'wife', line: 'hangs', voice: 'wall' }, // only a subtitle: she says nothing
      { wait: 2 },
    ],
  },
  { id: 'office_silence', place: 'Biuro', next: 'office_crew', steps: [{ stage: { boss: false, note: 'down', radio: 'low' }, act: 'stop_ring', set: { wife_call: 'ignored' }, wait: 4.5 }] },
  // P3 „Zbieraj ekipę”. The computer (step { computer: true }) starts office_call_<person> and comes back after it, until three are going.
  // sets: with_<person> = going, no_<person> = not going (the word for it: PL.office.files). Everybody else keeps saying yes: three can always be found
  {
    id: 'office_crew', place: 'Biuro', next: 'office_list',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low' }, act: 'night', wait: 0.6 },
      { act: 'another', wait: 4.6 },
      { act: 'list', look: 'monitor', seconds: 1.5, wait: 1.6 },
      { hand: 'monitor', label: 'screen' },
    ],
  },
  { id: 'office_list', place: 'Biuro', next: 'office_note', steps: [{ stage: DESK, wait: 0.3 }, { computer: true }] },
  {
    id: 'office_call_ewa', place: 'Biuro', next: 'office_list', sets: { with_ewa: true },
    steps: [
      CALL,
      { say: 'ewa', line: 'today', voice: 'phone' },
      { choose: [
        { text: 'bring', set: { ewa_child: 'your_idea' }, then: [{ say: 'ewa', line: 'fine', voice: 'phone' }] },
        { text: 'find', set: { ewa_child: 'her_idea' }, then: [{ say: 'ewa', line: 'nobody', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_magda', place: 'Biuro', next: 'office_list', sets: { with_magda: true },
    steps: [
      CALL,
      { say: 'magda', line: 'plans', voice: 'phone' },
      { choose: [
        { text: 'manage', set: { trust_magda: 'doubt' }, then: [{ say: 'magda', line: 'about_me', voice: 'phone' }] },
        { text: 'need', set: { trust_magda: 'trust' }, then: [{ wait: 2.4 }, { say: 'magda', line: 'long_ago', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_tomek', place: 'Biuro', next: 'office_list',
    steps: [
      { ...CALL, set: { with_tomek: false, no_tomek: false } }, // loaded in the middle of this call: he has not answered yet
      { wait: 3.5 },
      { say: 'tomek', line: 'refuse', voice: 'phone' },
      { choose: [
        { text: 'may', set: { tomek: 'let_go' }, then: [{ say: 'tomek', line: 'thanks', voice: 'phone' }, { set: { no_tomek: true } }] },
        { text: 'jobs', set: { tomek: 'forced' }, then: [{ wait: 1.6 }, { say: 'tomek', line: 'coming', voice: 'phone' }, { set: { with_tomek: true } }] },
      ] },
      BYE,
    ],
  },
  {
    id: 'office_call_zbyszek', place: 'Biuro', next: 'office_list', sets: { with_zbyszek: true },
    steps: [
      CALL,
      { say: 'zbyszek', line: 'opening', voice: 'phone' },
      { wait: 2.2 },
      { choose: [
        { text: 'how', set: { asked_zbyszek: true }, then: [{ say: 'zbyszek', line: 'gold', voice: 'phone' }] },
        { text: 'sober', set: { asked_zbyszek: false }, then: [{ say: 'zbyszek', line: 'friday', voice: 'phone' }] },
      ] },
      BYE,
    ],
  },
  { id: 'office_call_pawel', place: 'Biuro', next: 'office_list', sets: { no_pawel: true }, steps: [CALL, { act: 'ill', wait: 1.2 }, { say: 'pawel', line: 'fever', voice: 'phone' }, BYE] },
  {
    id: 'office_note', place: 'Biuro', next: 'office_end',
    steps: [
      { stage: DESK, wait: 0.8 },
      { act: 'stub', wait: 2.2 },
      { look: 'ash', seconds: 1.5, wait: 1.3 }, // the note is then left of the answers
      { choose: [
        { text: 'take', set: { note: 'taken' }, then: [{ act: 'take_note', wait: 2.2 }] },
        { text: 'leave', set: { note: 'left' }, then: [{ wait: 0.6 }] },
      ] },
    ],
  },
  {
    id: 'office_end', place: 'Biuro',
    steps: [
      { stage: { boss: false, note: 'down', radio: 'low', page: 1, cig: false } },
      { if: { note: 'taken' }, stage: { note: 'gone' } },
      { act: 'lights_out', wait: 15.8 }, // the dark: stairs, the doors of the car, the engine
    ],
  },
  // ---------- the prologue: the street and the fence (docs/ulica/ULICA-I-PLOT.md). The numbers = where on the road ----------
  { id: 'street_snow', place: 'Ulica', trigger: { road: 0 }, steps: [{ wait: 3 }, { say: ['magda', 'zbyszek', 'tomek'], line: 'q' }, { say: ['tomek', 'ewa', 'zbyszek'], line: 'a' }] },
  {
    id: 'street_lighter', place: 'Ulica', trigger: { road: 9 }, // the first lamp
    steps: [
      { say: ['zbyszek', 'magda'], line: 'q' },
      { choose: [
        { text: 'give', set: { lighter: 'shared' }, then: [{ act: 'give', wait: 1.6 }, { say: 'same', line: 'thanks' }] },
        { text: 'quit', set: { lighter: 'lied' }, then: [{ say: 'same', line: 'smell' }] },
      ] },
    ],
  },
  { id: 'street_boss', place: 'Ulica', trigger: { road: 22, until: 56 }, steps: [{ say: ['tomek', 'ewa'], line: 'q' }, { say: ['magda', 'zbyszek'], line: 'a' }] }, // the second lamp
  { id: 'street_self', place: 'Ulica', trigger: { road: 34 }, steps: [{ say: ['ewa', 'tomek', 'magda'], line: 'q' }, { if: { tomek: 'forced' }, say: 'same', line: 'forced' }] }, // the third lamp: one of them says something of their own
  // …here somebody stands in a window (T.street.window): nobody says a word
  { id: 'street_corner', place: 'Ulica', trigger: { road: 59, until: 100 }, steps: [{ wait: 1.6 }, { say: ['magda', 'tomek', 'ewa'], line: 'q' }, { say: ['zbyszek', 'tomek'], line: 'a' }] },
  { id: 'street_hotel', place: 'Ulica', trigger: { road: 85 }, steps: [{ wait: 2.2 }, { say: 'nowak', line: 'here' }, { wait: 0.6 }, { say: ['tomek', 'zbyszek', 'magda'], line: 'sure' }] },
  {
    id: 'street_back', place: 'Ulica', trigger: { road: 93 },
    steps: [
      { say: ['magda', 'ewa', 'tomek'], line: 'q' },
      { choose: [
        { text: 'fired', set: { turn_back: 'honest' }, then: [{ say: 'same', line: 'fired_a' }] },
        { text: 'hour', set: { turn_back: 'promise' }, then: [{ say: 'same', line: 'hour_a' }] },
        { text: 'home', set: { turn_back: 'human' }, then: [{ act: 'laugh', wait: 0.8 }, { say: 'same', line: 'home_a' }] },
      ] },
    ],
  },
  {
    id: 'fence_gate', place: 'Brama', trigger: { road: 114 },
    steps: [
      { stage: { gather: true, torches: false }, wait: 2.6 }, // for the first time only the wind
      { act: 'candles', wait: 5 },
      { act: 'torches', wait: 2.4 },
      { act: 'ways', wait: 1.4 },
      { choose: [{ text: 'over', set: { entry: 'A' }, next: 'fence_a' }, { text: 'cut', set: { entry: 'B' }, next: 'fence_b' }, { text: 'back', set: { entry: 'C' }, next: 'fence_c' }] },
    ],
  },
  {
    id: 'fence_a', place: 'Brama', next: 'fence_in',
    steps: [
      { stage: { gather: true, torches: true } },
      { first: { hurt: ['magda', 'ewa', 'tomek'] } }, // never Zbyszek
      { act: 'climb', wait: 0.9 }, { look: 'gate', seconds: 1, wait: 2 },
      { act: 'cut_hand', wait: 0.5 },
      { say: ['magda', 'ewa', 'tomek'], line: 'cut' },
      { say: 'zbyszek', line: 'lift' },
      { act: 'over', wait: 2.6 },
    ],
  },
  {
    id: 'fence_b', place: 'Siatka', next: 'fence_in',
    steps: [
      { stage: { torches: true } },
      { act: 'dark', wait: 1.6 }, // round the corner of the fence, in the dark
      { stage: { where: 'side', entry: 'B', light: true }, wait: 1.3 },
      { act: 'cut', wait: 6 },
      { act: 'dark', wait: 1.8 },
    ],
  },
  {
    id: 'fence_c', place: 'Brama dostaw', next: 'fence_in',
    steps: [
      { stage: { torches: true } },
      { act: 'dark', wait: 1.6 },
      { stage: { where: 'side', entry: 'C', light: true }, wait: 1.3 },
      { act: 'pick', wait: 1.2 },
      { say: 'magda', line: 'ask' },
      { act: 'unlock', wait: 1.4 },
      { say: ['ewa', 'zbyszek', 'tomek'], line: 'locked' },
      { wait: 0.8 },
      { act: 'dark', wait: 1.8 },
    ],
  },
  { id: 'fence_in', place: 'Teren', steps: [{ stage: { where: 'grounds', torches: true, light: true } }] }, // from here on you walk to the front door yourself
  // ---------- the hotel ----------
  {
    id: 'hear', place: 'Hol', trigger: { flag: { entrance: true, gates: undefined, k2: undefined }, near: 'G', distance: 12 }, // (k2: Ewa still plans to put a camera there) from behind the shut gates: heard on the way to the clock, never once they have opened
    steps: [
      { sound: 'music', at: 'G' },
      { wait: 2 },
      { say: 'pietro', line: 'q', radio: true, important: true }, // the music plays right now: no time to pick up
      { choose: [
        { text: 'yes', set: { heard: true }, next: 'hear_yes' },
        { text: 'no', set: { heard: false }, next: 'hear_no' },
      ], radio: true },
    ],
  },
  {
    id: 'hear_yes', place: 'Hol',
    steps: [
      { say: 'baza', line: 'record', radio: true },
      { sound: 'knock', at: 'G' },
    ],
  },
  {
    id: 'hear_no', place: 'Hol',
    steps: [
      { say: 'pietro', line: 'still', radio: true },
      { wait: 1.5 },
      { sound: 'scratch', at: 'player' },
    ],
  },
  {
    id: 'guestbook', place: 'Hol', trigger: { hand: 'bell', label: 'hand' },
    steps: [
      { look: 'bell', seconds: 1.2 },
      { say: 'ty', line: 'last' },
      { wait: 1 },
      { say: 'ty', line: 'below' },
      { if: { heard: false }, say: 'pietro', line: 'again', radio: true },
    ],
    sets: { read_book: true },
  },
  // ---------- the base: the monitor of the four cameras (SCENY.md 3, 4, 5; a test of 13). Who puts up which camera: v0.12 ----------
  // The way: look at the room → ✋ computer → ✋ program → sit down → the cameras come on → the door on K3 → meet Tomek at the
  // reception → back in the base the gates open → rewind K2 → the ballroom.
  { id: 'setup', place: 'Baza', trigger: { flag: { saw_base: true, setup: undefined } }, steps: [{ task: 'computer', at: 'computer' }], sets: { setup: true } }, // setup: from now on the demo with Tomek does not begin and take the task away
  {
    id: 'computer_on', place: 'Baza', trigger: { hand: 'computer', label: 'hand', flag: { entrance: true } }, // also before the task: whoever is curious
    steps: [
      { set: { setup: true, computer: true } }, // setup: also here, for whoever came before the task
      { task: 'program', at: 'computer' },
      { walk: 'pietro', to: 'k3' },
      { wait: 2 },
    ],
  },
  { id: 'program_on', place: 'Baza', trigger: { after: 'computer_on', hand: 'computer', label: 'hand' }, steps: [{ set: { monitor_on: true } }, { task: 'monitor', at: 'monitor' }] },
  {
    id: 'cams_online', place: 'Baza', trigger: { after: 'program_on', flag: { sitting: true } },
    steps: [
      { task: 'monitor', at: 'monitor' }, // again after loading a cassette
      { until: { sitting: true } },
      { done: 'monitor' },
      { task: 'watch', at: 'monitor' },
      { wait: 2 },
      { say: 'baza', line: 'k1', radio: true, important: true },
      { set: { k1: 'live' } },
      { wait: 2.5 },
      { say: 'piwnica', line: 'k2', radio: true, important: true },
      { set: { k2: 'live' } },
      { wait: 2.5 },
      { say: 'piwnica', line: 'k4', radio: true, important: true },
      { set: { k4: 'live' } },
      { walk: 'pietro', to: 'k3', wait: true },
      { wait: 1.5 },
      { say: 'pietro', line: 'k3', radio: true, important: true },
      { wave: 'pietro', at: 'k3_cam', seconds: 14 },
      { set: { k3: 'live' } },
      { say: 'pietro', line: 'visible', radio: true, important: true },
      { choose: [
        { text: 'see', then: [{ say: 'pietro', line: 'good', radio: true, important: true }] },
        { text: 'wave', then: [{ wave: 'pietro', at: 'k3_cam', seconds: 12 }, { say: 'pietro', line: 'waving', radio: true, important: true }] },
      ], radio: true },
      { say: 'baza', line: 'watch', radio: true, important: true },
    ],
    sets: { cams_done: true },
  },
  {
    id: 'first_unease', place: 'Baza', trigger: { after: 'cams_online', flag: { cams_done: true, sees_k3: true }, delay: 12 },
    steps: [
      { task: 'watch', at: 'monitor' },
      { until: { sees_k3: true } },
      { if: { room101: undefined }, clip: 'kids_door' }, // not again after loading a cassette: the tape would lie
      { wait: 1 },
      { sound: 'creak', at: 'player' }, // from the radio, not from the monitor
      { set: { room101: 0.35 } },       // it stays like this for the rest of the night
      { wait: 7 },
      { done: 'watch' },
      { say: 'pietro', line: 'saw', radio: true, important: true },
      { say: 'baza', line: 'draught', radio: true, important: true },
      { choose: [
        { text: 'back', then: [{ say: 'pietro', line: 'coming', radio: true, important: true }] },
        { text: 'stay', set: { pushed_pietro: true }, then: [{ say: 'pietro', line: 'staying', radio: true, important: true }, { wait: 5 }, { say: 'pietro', line: 'enough', radio: true, important: true }] },
        { text: 'nothing', set: { lied: true }, then: [{ say: 'pietro', line: 'ajar', radio: true, important: true }] },
      ], radio: true },
      { walk: 'pietro', to: 'bell' },
      { task: 'meet', at: 'bell' },
    ],
  },
  {
    id: 'meet_pietro', place: 'Hol', trigger: { after: 'first_unease', near: 'bell', distance: 3.5 },
    steps: [
      { walk: 'pietro', to: 'bell', wait: true },
      { done: 'meet' },
      { say: 'pietro', line: 'locked' },
      { if: { pushed_pietro: true }, say: 'pietro', line: 'pushed' },
      { say: 'pietro', line: 'mics' },
      { walk: 'pietro', to: 'upstairs' },
      { task: 'back_base', at: 'base' },
    ],
  },
  {
    id: 'ballroom_open', place: 'Baza', trigger: { after: 'meet_pietro', enter: 'Baza' }, // only now, so nobody sees them open before the monitor shows it
    steps: [
      { task: 'monitor', at: 'monitor' },
      { if: { gates: undefined }, clip: 'gates_open' },
      { wait: 3 },
      { set: { gates: 1 } },
      { wait: 7 },
      { say: 'pietro', line: 'open', radio: true, important: true },
      { say: 'baza', line: 'rewind', radio: true, important: true },
      { task: 'rewind', at: 'monitor' },
    ],
  },
  {
    id: 'gates_seen', place: 'Baza', trigger: { after: 'ballroom_open', flag: { seen_gates_open: true } },
    steps: [
      { done: 'rewind' },
      { say: 'ty', line: 'nobody' },
      { say: 'baza', line: 'hinges', radio: true, important: true },
    ],
  },
  { id: 'gates_skipped', place: 'Sala balowa', trigger: { after: 'ballroom_open', enter: 'Sala balowa', flag: { seen_gates_open: undefined } }, steps: [{ done: 'rewind' }] }, // went in without rewinding
  // ---------- the ballroom, until its own scenes (v0.14) ----------
  { id: 'balcony_open', place: 'Sala balowa', trigger: { enter: 'Sala balowa' }, steps: [{ set: { balcony: true } }] },
  // ---------- demo: Tomek works on the gallery of floor 1 and comes down the main stairs (only if told to over the radio: pietro_down; until the computer is on: setup) ----------
  { id: 'demo_upstairs', place: 'Galeria', trigger: { flag: { entrance: true, setup: undefined }, unseen: 'upstairs' }, steps: [{ walk: 'pietro', from: 'upstairs', to: 'upstairs' }] }, // never pops up in view
  {
    id: 'demo_meet', place: 'Hol', trigger: { after: 'demo_upstairs', flag: { pietro_down: true, setup: undefined }, enter: 'Hol', delay: 8 }, // he needs a moment
    steps: [
      { walk: 'pietro', to: 'bell' },
      { say: 'pietro', line: 'down', radio: true },
      { task: 'demo_reception', at: 'bell' },
    ],
  },
  {
    id: 'demo_bar', place: 'Hol', trigger: { after: 'demo_meet', flag: { setup: undefined }, near: 'bell', distance: 3.5 },
    steps: [
      { done: 'demo_reception' },
      { say: 'pietro', line: 'power' },
      { walk: 'pietro', to: 'bar', wait: true }, // his steps and his light go away into the dining room
      { wait: 3 },
      { say: 'pietro', line: 'glasses', radio: true },
      { choose: [
        { text: 'back', set: { tomek_back: true }, then: [ // he comes back by himself
          { say: 'pietro', line: 'coming', radio: true },
          { task: 'demo_wait', at: 'bell' },
          { walk: 'pietro', to: 'bell', wait: true },
          { done: 'demo_wait' },
          { say: 'pietro', line: 'here' },
        ] },
        { text: 'wait', set: { tomek_back: false }, then: [ // the player goes to him, the knocking leads the way
          { say: 'pietro', line: 'knocking', radio: true },
          { task: 'demo_bar', at: 'bar', sound: 'knock' },
        ] },
      ], radio: true },
    ],
  },
  {
    id: 'demo_follow', place: 'Jadalnia z barem', trigger: { after: 'demo_bar', flag: { tomek_back: false, setup: undefined }, near: 'bar', distance: 3 },
    steps: [
      { done: 'demo_bar' },
      { say: 'pietro', line: 'see' },
      { follow: 'pietro' },
      { task: 'demo_back', at: 'bell' },
    ],
  },
  {
    id: 'demo_end', place: 'Hol', trigger: { after: 'demo_follow', flag: { setup: undefined }, near: 'bell', distance: 3.5 },
    steps: [
      { done: 'demo_back' },
      { say: 'pietro', line: 'stay' },
      { walk: 'pietro', to: 'bell' }, // stops following, goes to the desk
    ],
  },
];
