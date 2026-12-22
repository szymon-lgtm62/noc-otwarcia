// The four cameras of the monitor in the base, and what they have "recorded" (docs/ETAP-MONITOR.md).
//
// Where a camera stands: at = [x, height, z] in the world, to = the point it looks at, fov = angle of view (degrees),
// f = floor it stands on, sees = floors it can see (0 cellar, 1 ground, 2 floor 1, 3 floor 2, 4 attic),
// color: true = colour, otherwise green night vision; lamp = its own infrared light, dark = how much brighter it sees
// the dark, gain = brightness of the picture. Places from docs/HOTEL.md ch. 3.
export const CAMS = {
  k1: { at: [37.8, 5.6, 33.1], to: [27.6, 0.9, 32.6], fov: 80, f: 2, sees: [1, 2, 3], color: true, lamp: 0, dark: 2.2, gain: 1.5 },
  k2: { at: [34.3, 1.9, 29.3], to: [31.2, 1.75, 20], fov: 60, f: 1, sees: [1, 2, 3], lamp: 16, dark: 4, gain: 1 },
  k3: { at: [1.35, 5.75, 33], to: [17, 4.7, 33], fov: 58, f: 2, sees: [2], lamp: 16, dark: 4, gain: 1.2 },
  k4: { at: [1.35, -1, 34.55], to: [9.4, -2.6, 28.4], fov: 72, f: 0, sees: [0], lamp: 34, dark: 1.6, gain: 1.35 },
  k2_attic: { at: [2, 8.9, 36], to: [18, 7.6, 32], fov: 60, f: 4, sees: [4], lamp: 26, dark: 2.5, gain: 1.35 }, // K2 from scene 23 (flag k2_attic)
};
