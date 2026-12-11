// Scenes as data (format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.
// Demo on the current ground floor (A2): one choice while walking, one ✋ scene at the reception desk.

// Spots: named points on the map (metres, like the debug map: x = column, z = row, +0.5 = middle of the tile).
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
