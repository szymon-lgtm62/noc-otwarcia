// Scenes as data (full format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.<key>.
// Demo on the current ground floor (A2): one choice while walking, one ✋ scene at the reception desk.
//
// CHEAT SHEET (one step = one line in "steps", done in order):
//   { say: 'pietro', line: 'q' }            a line: who speaks (names in PL.names: ty, boss, baza, pietro, piwnica)
//                                           and the text key in pl.js; add radio: true for 📻 (over the radio)
//   { wait: 2 }                             a pause in seconds
//   { sound: 'knock', at: 'G' }             a sound (music, scratch, bell, knock) from a spot below, or at: 'player'
//   { look: 'bell', seconds: 1.2 }          the view turns to a spot for a moment (max 1.5 s)
//   { hand: 'bell', label: 'key' }          waits for the player to tap ✋ next to the spot
//   { choose: [ { text: 'key', set: { flag: value }, next: 'scene id' }, … ] }   2–3 answers;
//                                           instead of next: then: [steps] = a short reply, then the scene goes on
//   { set: { flag: value } }                set a flag
//   if: { flag: value }                     added to any step: do it only when the flag has this value
// Triggers (all given parts must be true): enter: 'room', near: 'spot' + distance (m), flag: { … }, after: 'scene id',
// hand: 'spot' + label (the scene starts from ✋). sets: { … } = flags set when the scene ends. place = a label only.
// Check after editing: npm run check (says which text, name, spot or scene is missing).

// Spots (update them if the map changes): named points on the map (metres, like the debug map: x = column, z = row, +0.5 = middle of the tile).
// Scenes use them for sounds (at), "look at" (look), ✋ (hand) and "near" triggers. y = height (optional).
export const SPOTS = {
  G: { x: 21.5, z: 15.5, y: 1.6 },   // ballroom doors (G on the map)
  bell: { x: 27.5, z: 20.5, y: 1.0 }, // reception desk: the bell and the guestbook
};

export const SCENES = [
  {
    id: 'hear', place: 'Hol', trigger: { flag: { entrance: true }, near: 'G', distance: 6 },
    steps: [
      { sound: 'music', at: 'G' },
      { wait: 2 },
      { say: 'pietro', line: 'q', radio: true },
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
];
