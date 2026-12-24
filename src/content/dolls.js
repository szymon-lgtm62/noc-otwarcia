// The 20 dolls: who stands where, how, and with what face (docs/ETAP-LALKI.md; what they wear: COSTUMES in dollmaker.js).
//
// tile: 'x,z' of its letter on the ground floor map (m = a seated one, C / M = a standing one). A letter somewhere else gets the
//   next doll that is left over, standing in the middle of its tile.
// at: [x, z, yaw] where exactly it stands and which way it turns (0 = north, the stage; Math.PI = south, the gates); seated ones: the chair decides.
// size: 1 = 1.22 m tall.
// Pose, in metres, seen from inside the doll: x + = its right, y = up from the floor, z - = in front of it.
//   hip [x, y, z] · lean [x, z] = how far the neck is off the hips · turn = shoulders against the hips (radians)
//   feet [right, left], hands [right, left]: where the ankles and wrists are; knees and elbows find their own place
//   toes [right, left]: how far the feet turn in (+) or out (-) · elbows [right, left]: which way they point
//   look [turn (+ = to its left), nod (+ = up), tilt (+ = to its left shoulder)] of the head
// face: gap = eyes from the middle, y = their height on the head (chin 0, crown 0.32), eyes [right, left] = 'black', 'big', 'pale', 'hang' (on a thread), 'none' (only the thread is left)
//   mouth [half its width, slant, height], soot = how dirty
const PI = Math.PI;

// "Kółko": six places in a ring, the one towards the gates is empty (k = 0…4 clockwise from it, seen from above)
const ring = (k) => { const a = PI / 2 + ((k + 1) * PI) / 3; return [36.5 + 1.15 * Math.cos(a), 13 + 1.15 * Math.sin(a), Math.atan2(Math.cos(a), Math.sin(a))]; };
const HELD = [[0.41, 0.5, -0.21], [-0.41, 0.5, -0.21]]; // towards the hands of the neighbours: they do not quite meet

// Scene 19, room 102 (floor 1): who, x, z, yaw. First the one that cries in the corner, her face to the wall; then those who stand behind you when the light
// comes back, in the aisle between the beds. Nobody stands in front of the door (11, 31)
export const UPSTAIRS = [['angel', 13.42, 30.3, -PI / 2 - 0.35], ['witch', 11.75, 28.35, -2.55], ['cowboy', 10.45, 28.0, -2.2], ['fairy', 11.2, 26.7, -2.75], ['gnome', 10.35, 25.6, -2.6], ['ladybird', 11.8, 24.9, -2.95]];

export const DOLLS = [
  // the boy with the balloon: the player walks right past him
  { id: 'knight', tile: '31,5', at: [31.5, 5.3, PI], size: 1.02, hip: [0.035, 0.49, 0], lean: [-0.03, -0.015], turn: 0.12,
    feet: [[0.08, 0.05, 0.02], [-0.1, 0.05, -0.1]], toes: [0.1, 0.45], hands: [[0.12, 0.76, -0.27], [-0.17, 0.35, 0.01]], elbows: [[0.5, -1, 0.3], [-0.6, 0, 1]],
    look: [0.1, 0.02, -0.3], face: { gap: 0.05, y: 0.178, eyes: ['black', 'hang'], mouth: [0.034, 0.12, 0.082], soot: 0.7 } },
  // the one nearest to the doors that would not open
  { id: 'fireman', tile: '29,15', at: [29.4, 15.6, PI + 0.22], size: 1, hip: [0, 0.47, 0], lean: [0.02, -0.09], turn: 0.25,
    feet: [[0.07, 0.05, 0.05], [-0.07, 0.05, -0.05]], toes: [0.25, 0.2], hands: [[0.12, 0.84, -0.46], [-0.18, 0.36, 0.02]], elbows: [[0.7, -1, 0], [-0.4, 0, 1]],
    look: [0.16, 0.26, 0.24], face: { gap: 0.052, y: 0.172, eyes: ['black', 'black'], mouth: [0.026, -0.08, 0.078], soot: 1 } },
  // the ring
  { id: 'witch', tile: '35,13', at: ring(0), size: 1.05, hip: [0, 0.49, 0.03], lean: [0.05, 0.05], turn: -0.1, feet: [[0.1, 0.05, -0.05], [-0.06, 0.05, 0.08]], toes: [0.3, 0.1], hands: HELD,
    look: [-1.05, 0.1, 0.2], face: { gap: 0.046, y: 0.18, eyes: ['black', 'pale'], mouth: [0.04, -0.1, 0.075], soot: 0.5 } },
  { id: 'cowboy', tile: '35,12', at: ring(1), size: 0.98, hip: [0.02, 0.44, 0.09], lean: [-0.02, 0.07], turn: 0.05, feet: [[0.09, 0.05, -0.08], [-0.09, 0.05, -0.12]], toes: [-0.2, 0.1], hands: HELD,
    look: [0.35, 0.14, 0.24], face: { gap: 0.05, y: 0.17, eyes: ['black', 'pale'], mouth: [0.03, 0.1, 0.08], soot: 0.6 } },
  { id: 'ladybird', tile: '36,11', at: ring(2), size: 0.94, hip: [-0.03, 0.47, 0], lean: [0.04, -0.04], turn: 0, feet: [[0.05, 0.05, 0.04], [-0.05, 0.05, -0.05]], toes: [0.55, 0.45], hands: HELD,
    look: [0.1, -0.22, -0.3], face: { gap: 0.045, y: 0.176, eyes: ['black', 'black'], mouth: [0.022, 0, 0.085], soot: 0.4 } },
  { id: 'gnome', tile: '37,12', at: ring(3), size: 0.95, hip: [0.03, 0.46, 0.02], lean: [-0.02, -0.07], turn: 0, feet: [[0.09, 0.05, 0.05], [-0.07, 0.05, -0.02]], toes: [0.1, 0.35], hands: HELD,
    look: [-0.2, -0.16, 0.28], face: { gap: 0.052, y: 0.18, eyes: ['pale', 'black'], mouth: [0.03, -0.12, 0.09], soot: 0.6 } },
  { id: 'fairy', tile: '37,13', at: ring(4), size: 1.06, hip: [0, 0.5, 0], lean: [-0.05, -0.02], turn: 0.1, feet: [[0.05, 0.05, 0.12], [-0.08, 0.05, -0.08]], toes: [0.2, 0.3], hands: [[0.41, 0.5, -0.21], [-0.32, 0.6, -0.24]],
    look: [0.25, -0.05, -0.26], face: { gap: 0.047, y: 0.182, eyes: ['black', 'big'], mouth: [0.028, 0.08, 0.08], soot: 0.5 } },
  // reaches for the balloon
  { id: 'astronaut', tile: '30,6', at: [30.25, 6.55, -0.62], size: 1, hip: [0, 0.51, 0], lean: [-0.02, -0.03], turn: 0.3, feet: [[0.08, 0.08, 0], [-0.07, 0.05, 0.06]], toes: [0, 0.2], hands: [[0.13, 1.2, -0.2], [-0.12, 1.14, -0.24]], elbows: [[1, 0, -0.4], [-1, 0, -0.4]],
    look: [-0.1, 0.55, -0.18], face: { gap: 0.05, y: 0.176, eyes: ['black', 'black'], mouth: [0.02, 0.05, 0.08], soot: 0.4 } },
  // hide-and-seek: one counts with the face to the wall…
  { id: 'angel', tile: '40,9', at: [40.62, 9.5, -PI / 2], size: 1.02, hip: [0, 0.49, 0.06], lean: [0, -0.1], turn: 0, feet: [[0.05, 0.05, 0.08], [-0.05, 0.05, 0.06]], toes: [0.4, 0.4], hands: [[0.075, 1.0, -0.23], [-0.075, 0.99, -0.23]], elbows: [[1, -0.2, -0.5], [-1, -0.2, -0.5]],
    look: [0, -0.3, 0.1], face: { gap: 0.048, y: 0.178, eyes: ['black', 'black'], mouth: [0.03, 0, 0.08], soot: 0.4 } },
  // …and one has hidden behind the end of the table
  { id: 'cat', tile: '25,8', at: [25.75, 8.62, 0.25], size: 0.96, hip: [0, 0.13, 0.1], lean: [0.02, -0.1], turn: 0, feet: [[0.07, 0.05, -0.2], [-0.07, 0.05, -0.17]], toes: [0.2, 0.3], hands: [[0.21, 0.05, -0.08], [-0.03, 0.27, -0.27]], elbows: [[1, 0.1, 0.4], [-1, 0.1, -0.2]],
    look: [-0.35, 0.18, -0.3], face: { gap: 0.05, y: 0.178, eyes: ['big', 'black'], mouth: [0.022, 0.06, 0.09], soot: 0.7 } },
  // was dancing: one hand is still held out to nobody
  { id: 'princess', tile: '28,11', at: [28.6, 11.5, -2.2], size: 1.04, hip: [0.03, 0.5, 0], lean: [-0.05, 0.03], turn: -0.15, feet: [[0.08, 0.05, 0.1], [-0.05, 0.05, -0.08]], toes: [0.1, 0.1], hands: [[0.27, 0.72, -0.34], [-0.19, 0.38, 0.03]], elbows: [[0.6, -1, 0.3], [-0.4, 0, 1]],
    look: [0.5, 0.04, 0.28], face: { gap: 0.049, y: 0.176, eyes: ['black', 'black'], mouth: [0.024, -0.06, 0.08], soot: 0.6 } },
  // the long table. West side (they face the hall):
  { id: 'nurse', tile: '24,9', size: 1, lean: [0, -0.05], hands: [[0.04, 0.6, -0.17], [-0.05, 0.61, -0.18]], look: [0.12, -0.42, 0.18], face: { gap: 0.05, y: 0.18, eyes: ['big', 'black'], mouth: [0.03, 0.06, 0.082], soot: 0.5 } },
  { id: 'pirate', tile: '24,11', size: 1, lean: [0.03, -0.2], hands: [[-0.08, 0.83, -0.42], [0.1, 0.83, -0.33]], elbows: [[1, 0, 0], [-1, 0, 0]], look: [0.7, -0.3, 0.95], face: { gap: 0.05, y: 0.176, eyes: ['black', 'none'], mouth: [0.032, 0, 0.08], soot: 0.7 } },
  { id: 'bee', tile: '24,12', size: 0.96, lean: [0, -0.06], hands: [[0.2, 0.83, -0.4], [-0.18, 0.83, -0.41]], elbows: [[1, -0.3, 0.3], [-1, -0.3, 0.3]], look: [0.05, 0.02, -0.2], face: { gap: 0.046, y: 0.178, eyes: ['black', 'black'], mouth: [0.024, 0.04, 0.086], soot: 0.5 } },
  { id: 'devil', tile: '24,14', size: 1, lean: [0.05, 0.05], hands: [[0.2, 0.83, -0.4], [-0.22, 0.4, 0.03]], look: [0.3, 0.75, -0.2], face: { gap: 0.05, y: 0.18, eyes: ['black', 'black'], mouth: [0.034, 0.05, 0.078], soot: 0.8 } },
  { id: 'cook', tile: '24,16', size: 1.04, lean: [-0.03, -0.17], turn: 0.2, hands: [[0.2, 0.83, -0.4], [-0.25, 0.42, -0.02]], look: [0.5, 0.02, 0.2], face: { gap: 0.052, y: 0.172, eyes: ['black', 'big'], mouth: [0.028, -0.08, 0.08], soot: 0.5 } },
  // East side (their backs to the hall):
  { id: 'doctor', tile: '27,9', size: 1.05, lean: [-0.13, -0.05], turn: 0.4, hands: [[0.17, 0.83, -0.38], [-0.24, 0.45, -0.02]], look: [0.75, 0.05, -0.12], face: { gap: 0.05, y: 0.172, eyes: ['black', 'black'], mouth: [0.03, 0.1, 0.08], soot: 0.4 } },
  { id: 'rider', tile: '27,11', size: 1.02, lean: [-0.06, 0], turn: 0.5, hands: [[0.12, 0.83, -0.36], [-0.3, 0.8, -0.2]], look: [0.85, -0.08, -0.15], face: { gap: 0.05, y: 0.178, eyes: ['black', 'black'], mouth: [0.036, -0.06, 0.076], soot: 0.5 } },
  { id: 'sweep', tile: '27,14', size: 1, lean: [-0.03, -0.03], hands: [[0.2, 0.83, -0.38], [-0.17, 0.83, -0.41]], elbows: [[1, -0.2, 0.3], [-1, -0.3, 0.3]], look: [-0.25, 0.24, -0.26], face: { gap: 0.05, y: 0.176, eyes: ['pale', 'black'], mouth: [0.026, 0.05, 0.08], soot: 1 } },
  { id: 'policeman', tile: '27,16', size: 1.03, lean: [-0.05, 0.02], turn: 0.95, hands: [[0.07, 0.56, -0.24], [-0.22, 0.44, 0.03]], look: [1.95, 0.12, -0.2], face: { gap: 0.049, y: 0.172, eyes: ['black', 'black'], mouth: [0.034, 0.03, 0.078], soot: 0.6 } },
];
