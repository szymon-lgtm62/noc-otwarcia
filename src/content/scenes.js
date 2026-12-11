// Scenes as data (format: docs/ETAP-SCENY.md). Texts live in pl.js under PL.scenes.<scene id>.
// Demo on the current ground floor (A2): one choice while walking, the answer decides the next scene.
export const SCENES = [
  {
    id: 'hear', place: 'Hol', trigger: { enter: 'Hol', flag: { entrance: true } },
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
];
