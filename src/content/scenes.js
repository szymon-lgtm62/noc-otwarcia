import { FLOORS, GROUND } from '../legend.js';

// Scenes as data (full format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.<key>.
// Demo in Hotel X (v0.8): one choice while walking, one ✋ scene at the reception desk, Tomek on the stairs and in the bar.
//
// CHEAT SHEET (one step = one line in "steps", done in order):
//   { say: 'pietro', line: 'q' }            a line: who speaks (names in PL.names: ty, boss, baza, pietro, piwnica)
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
//   { set: { flag: value } }                set a flag
//   if: { flag: value }                     added to any step: do it only when the flag has this value
// Doors follow flags of the same name: { set: { gates: true } } opens the ballroom gates (also: balcony, wardrobe, front).
// Triggers (all given parts must be true): enter: 'room' (name under the map), near: 'spot' + distance (m, same floor), flag: { … }, after: 'scene id',
// hand: 'spot' + label (the scene starts from ✋), delay: seconds after the flags are set, unseen: 'spot' (only while the
// player cannot see that spot: use it when someone appears there with walk … from). sets: { … } = flags set when the scene ends. place = a label only.
// Check after editing: npm run check (says which text, name, spot or scene is missing).

// Radio messages (walkie-talkie, GDD 6.3): id → who speaks (role: baza, piwnica, pietro), in order.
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
  firstShot: { lines: [['baza', 'first']] },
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
  idle1: { lines: [['piwnica', 'sober']] },
  idle2: { lines: [['baza', 'daylight']] },
  idle3: { lines: [['pietro', 'mum']] },
};

// Spots (update them if the map changes): named points on the maps (metres, like the debug map: x = column, z = row, +0.5 = middle of the tile).
// Scenes use them for sounds (at), "look at" (look), ✋ (hand) and "near" triggers.
// f = floor: 0 cellar, 1 ground (when left out), 2 floor 1, 3 floor 2, 4 attic; y = height above that floor (1.2 when left out).
export const SPOTS = {
  G: { x: 31.5, z: 20.5, y: 1.6 },       // the ballroom gates, seen from the hall
  bell: { x: 38.5, z: 35.5, y: 1.0 },    // reception desk: the bell and the guestbook
  bar: { x: 53.5, z: 26.5, y: 1.1 },     // in front of the bar counter in the dining room
  base: { x: 46.5, z: 36.5, y: 0.8 },    // the table for the monitor in the room behind the reception
  upstairs: { x: 23.5, z: 29.5, f: 2 },  // floor 1, the gallery over the hall: Tomek with his microphones
};
for (const s of Object.values(SPOTS)) { s.f ??= GROUND; s.y = FLOORS[s.f].y + (s.y ?? 1.2); } // from here on: height in the world

export const SCENES = [
  {
    id: 'hear', place: 'Hol', trigger: { flag: { entrance: true }, near: 'G', distance: 6 },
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
  // ---------- the ballroom, until its own scenes (v0.12): the same rule as scene 13, the gates open while you are in the base ----------
  { id: 'gates_open', place: 'Baza', trigger: { enter: 'Baza' }, steps: [{ wait: 1.5 }, { set: { gates: true } }] },
  { id: 'gates_open_later', place: 'Hol', trigger: { flag: { shot_base: true } }, steps: [{ set: { gates: true } }] }, // the one above never got its turn (another scene or a talk went on all the time)
  { id: 'balcony_open', place: 'Sala balowa', trigger: { enter: 'Sala balowa' }, steps: [{ set: { balcony: true } }] },
  // ---------- demo: Tomek works on the gallery of floor 1 and comes down the main stairs (only if told to over the radio: pietro_down) ----------
  { id: 'demo_upstairs', place: 'Galeria', trigger: { flag: { entrance: true }, unseen: 'upstairs' }, steps: [{ walk: 'pietro', from: 'upstairs', to: 'upstairs' }] }, // never pops up in view
  {
    id: 'demo_meet', place: 'Hol', trigger: { after: 'demo_upstairs', flag: { pietro_down: true }, enter: 'Hol', delay: 8 }, // he needs a moment
    steps: [
      { walk: 'pietro', to: 'bell' },
      { say: 'pietro', line: 'down', radio: true },
      { task: 'demo_reception', at: 'bell' },
    ],
  },
  {
    id: 'demo_bar', place: 'Hol', trigger: { after: 'demo_meet', near: 'bell', distance: 3.5 },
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
    id: 'demo_follow', place: 'Jadalnia z barem', trigger: { after: 'demo_bar', flag: { tomek_back: false }, near: 'bar', distance: 3 },
    steps: [
      { done: 'demo_bar' },
      { say: 'pietro', line: 'see' },
      { follow: 'pietro' },
      { task: 'demo_back', at: 'bell' },
    ],
  },
  {
    id: 'demo_end', place: 'Hol', trigger: { after: 'demo_follow', near: 'bell', distance: 3.5 },
    steps: [
      { done: 'demo_back' },
      { say: 'pietro', line: 'stay' },
      { walk: 'pietro', to: 'bell' }, // stops following, goes to the desk
    ],
  },
];
