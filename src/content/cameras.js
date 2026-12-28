// The four cameras of the monitor in the base, and what they have "recorded" (docs/ETAP-MONITOR.md).
//
// how far the wardrobe stands open on K4 for a moment (1 = wide open), only on the tape
export const AJAR = 0.24;
// Where a camera stands: at = [x, height, z] in the world, to = the point it looks at, fov = angle of view (degrees),
// f = floor it stands on (on = the floor it looks down at, when that is another one: people and dolls of a clip stand there), sees = floors it can see (0 cellar, 1 ground, 2 floor 1, 3 floor 2, 4 attic),
// color: true = colour, otherwise green night vision; lamp = its own infrared light, dark = how much brighter it sees
// the dark, gain = brightness of the picture. Places from docs/HOTEL.md ch. 3.
// k1 has two things in its picture that must stay there: the sign on the west wall (upper left; T.hall.sign) and the middle of the hall.
export const CAMS = {
  k1: { at: [37.8, 3.95, 32.4], to: [26, 0.95, 33.6], fov: 40, f: 2, on: 1, sees: [1, 2, 3], color: true, lamp: 0, dark: 2.6, gain: 1.9 },
  k2: { at: [34.3, 1.9, 29.3], to: [31.2, 1.75, 20], fov: 60, f: 1, sees: [1, 2, 3], lamp: 16, dark: 4, gain: 1 },
  k3: { at: [1.35, 5.75, 33], to: [17, 4.7, 33], fov: 58, f: 2, sees: [2], lamp: 16, dark: 4, gain: 1.2 },
  k4: { at: [1.35, -0.4, 34.55], to: [8.45, -2.62, 25.2], fov: 29, f: 0, sees: [0], lamp: 46, dark: 1.6, gain: 1.5 },
  k2_attic: { at: [2, 8.9, 35], to: [18, 7.6, 32], fov: 60, f: 4, sees: [4], lamp: 26, dark: 2.5, gain: 1.35 }, // K2 from scene 23 (flag k2_attic)
};

// Somebody of the crew right in front of the lens while they put the camera up (scene step { lens: 'k1' }). Everybody has their own way; on K3 all the same; grip = both hands on the camera until that second.
//   keys: [second, metres from the lens, to the right in the picture, the eyes above (+) or below the lens, turned away (radians), bent forward]
//   wipe: [from, to, seconds of one stroke] the sleeve goes over the glass; hold = here they wait until you have looked (tapped the picture)
export const LENS = {
  ewa: { keys: [[0, 0.62, -0.75, 0.02, 0.5, 0], [0.7, 0.5, 0, 0, 0, 0.05], [3, 0.5, 0, 0, 0, 0.05], [3.5, 0.6, 0.05, -0.05, 0, 0], [4.3, 0.7, 1, -0.05, -1.4, 0]], wipe: [0.9, 2.6, 0.42], hold: 3 },          // twice across, neatly, and off to the next thing
  magda: { keys: [[0, 0.4, 0.05, -0.75, 0, 0], [0.45, 0.3, 0.03, 0.02, 0, 0.1], [1.7, 0.24, -0.03, 0, 0.12, 0.1], [2.4, 0.42, 0, -0.04, -0.1, 0], [3.6, 0.42, 0, -0.04, 0.1, 0], [4.2, 0.45, 0.02, -0.95, 0, 0]], wipe: [2.5, 3.2, 0.3], hold: 2.6 }, // pops up from below, one eye in the lens, and drops out again
  tomek: { keys: [[0, 0.62, 0.06, -0.02, 3.14, 0], [1.1, 0.6, 0.04, -0.02, 3.14, 0], [1.6, 0.52, 0, 0, 0.1, 0], [1.9, 0.8, 0, -0.03, 0, -0.1], [2.6, 0.55, 0, 0, 0, 0], [3.4, 0.55, 0, 0, 0.4, 0], [4.2, 0.8, -1.05, -0.05, 1.7, 0]], wipe: [2.5, 3.3, 0.22], hold: 3 },  // his back, listening to the dark; turns and is startled by the lens
  zbyszek: { keys: [[0, 1.2, 0.25, -0.15, -0.3, 0], [1.1, 0.42, 0, 0, 0, 0.12], [2, 0.3, 0, 0.02, 0, 0.16], [2.5, 0.48, 0, 0, 0, 0.05], [4.4, 0.48, 0, 0, 0, 0.05], [5.4, 0.9, 0.95, -0.1, -1.3, 0]], wipe: [2.5, 4.3, 0.75], breathe: [1.3, 2.2], hold: 3.4 }, // leans in, breathes on the glass, polishes it like his own glasses
  // K3, whoever it is: they have just fastened it. Both hands on the camera, the face close to the glass, a last look, and off (the crooked, shaking picture: monitor.js)
  k3: { keys: [[0, 0.44, 0.1, -0.1, 0.4, 0.14], [0.8, 0.4, -0.05, -0.03, -0.12, 0.14], [1.7, 0.43, 0.03, 0, 0.08, 0.08], [2.4, 0.55, 0, -0.03, 0, 0], [3, 1.05, 0.1, -0.12, 0.1, 0]], grip: 2.3, hold: 3 },
};

// What the monitor shows when the tape is rewound. A clip = a short list of changes in time, drawn anew in front of one camera;
// nothing is filmed and nothing really moves. A scene puts it on the tape with { clip: 'name' } (the moment it happens).
//   cam: which camera; seconds: how long it lasts
//   gates / room101 (any door): [second, how far open: 0 shut … 1 wide open], in between it moves evenly
//   baza / piwnica / pietro (the crew), doll: [second, x, z] places on the map, in between they walk; [second] alone = not there
//   three more numbers after the place of somebody of the crew: the way they face (radians), how far they lean forward, 1 = lying
//   zoom: { to, fov }: the picture is drawn closer up while this clip is on: far away things must be told apart on a phone
//   leaf, arm: things of fall.js
//   snow: [[from, to], …] seconds when there is only noise in the picture (nobody sees how a doll got there)
// Before the first line everything looks as in the first line; after the clip as it really is.
// Of the crew, someone who stands still now stands there on the tape too, unless a clip says otherwise; someone who walks is not on it.
export const CLIPS = {
  // corridor_doll: { cam: 'k3', seconds: 12, doll: [[0], [6, 5.5, 33]] },  // an example: an empty corridor, after 6 s a doll stands there
  kids_door: { cam: 'k3', seconds: 9, room101: [[0, 0.6], [3, 0.6], [3.12, 0]], pietro: [[0, 4.2, 33.4], [3, 7.2, 33.4], [3.3, 7.2, 33.4, 1.06], [9, 7.2, 33.4, 1.06]], snow: [[3, 3.4]] }, // scene 4: the door slams behind whoever has just passed it (3 s: the blow)
  hall_doll: { cam: 'k1', seconds: 8, snow: [[-1, 1.5]], doll: [[0], [0.1, 31.4, 32.5]] },                    // before scene 20 (haunt.js): the hall is empty, then it is not
  // scene 4: the wardrobe, shut whenever you look at it live. In the last second before the camera died it is ajar. Nobody says so
  wardrobe_ajar: { cam: 'k4', seconds: 5, wardrobe: [[0, 0], [1.9, 0], [1.91, AJAR]], snow: [[3, Infinity]] }, // snow without an end: until the camera works again
  gates_open: { cam: 'k2', seconds: 12, gates: [[0, 0], [3, 0], [9, 1]] },                                 // scene 13
  // scene 27, what the four cameras saw of the fall. When: fall.js
  fall_k2: { cam: 'k2_attic', seconds: 12.5, zoom: { to: [17.5, 7.9, 31.7], fov: 12 }, snow: [[6.6, 7.6], [8.8, 10]], // alone at the railing; a push by nobody; a torn picture; somebody small in a costume; nobody
    pietro: [[0, 17.5, 31.5, 0, 0, 0], [5, 17.5, 31.5, 0, 0, 0], [5.5, 17.5, 31.4, 0, 0.22, 0], [6.3, 17.5, 31.3, 0, 0.5, 0], [6.6, 17.5, 31.2, 0, 0.75, 0], [6.7]], doll: [[0], [7.2, 17.4, 31.7], [9.2, 17.4, 31.7], [9.3]] },
  fall_k3: { cam: 'k3', seconds: 13, zoom: { to: [18.2, 3.75, 32.4], fov: 11 },                                 // on the landing; a small hand from the stairs
    pietro: [[0, 17.9, 32.8, 0, 0, 1], [5.4, 17.9, 32.8, 0, 0, 1], [6.2, 18.15, 32.5, -0.3, 0, 1], [7.2, 18.15, 32.5, -0.3, 0, 1], [8, 18.6, 32, -0.6, 0, 1], [9, 18.6, 32, -0.6, 0, 1], [9.8, 19.3, 31.2, -0.6, 0, 1], [10.6, 19.7, 29.8, -0.4, 0, 1], [10.7]],
    arm: [[0], [4, 18, 32.6], [5.4, 18, 32.6], [6.2, 18.25, 32.3], [7.2, 18.25, 32.3], [8, 18.7, 31.8], [9, 18.7, 31.8], [9.8, 19.4, 31], [10.6, 19.8, 29.6], [10.7]] },
  fall_k1: { cam: 'k1', seconds: 7, zoom: { to: [21, 1.2, 33], fov: 15 }, leaf: [[0, 0], [1.5, 0], [5.5, 1]] }, // nobody; only the door of the service stairs
  fall_k4: { cam: 'k4', seconds: 60, zoom: { to: [9.4, -2, 28.4], fov: 72 } },                                                                            // nothing. Then her face (fall.js)
};
