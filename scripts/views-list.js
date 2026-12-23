import { DOLLS } from '../src/content/dolls.js';

// The places the pictures in docs/hotel-projekt-C/widoki/ were taken from (camera, target, field of view: model-3d/page.html).
// stand = where the player is put meanwhile ([x, z], floor f), so that the game draws what can be seen from there.
export const VIEWS = [
  { name: '00-start', from: [31.5, 1.6, 39.5], to: [31.5, 1.6, 20], fov: 62, stand: [31.5, 39.5], f: 1 },
  { name: '01-hall', design: '01-hol-wrota-zamkniete', from: [31.5, 1.65, 36.6], to: [31.5, 2.5, 20], fov: 70, stand: [31.5, 36.5], f: 1 },
  { name: '02-gallery', design: '02-hol-z-galerii', from: [31.5, 7.6, 36.4], to: [31.5, 1.6, 22], fov: 72, stand: [31.5, 36.4], f: 2 },
  { name: '03-gates-open', design: '03-wrota-otwarte', from: [31.5, 1.65, 26.5], to: [31.5, 1.75, 10], fov: 60, stand: [31.5, 26.5], f: 1, open: true },
  { name: '04-ballroom', design: '04-sala-z-progu', from: [31.5, 1.65, 18.6], to: [31.4, 1.5, 6], fov: 74, stand: [31.5, 18.6], f: 1, open: true },
  { name: '05-stage', design: '05-sala-zza-chlopca', from: [31.85, 2.72, 3.15], to: [31.35, 1.75, 14], fov: 72, stand: [31.85, 3.15], f: 1, open: true },
  { name: '08-corridor', design: '08-pietro-1-korytarz', from: [1.35, 5.75, 33], to: [17, 4.7, 33], fov: 58, stand: [1.4, 33], f: 2 },
  { name: '09-shaft', design: '09-klatka-z-gory', from: [18, 8.8, 31.05], to: [18, -1.5, 27.6], fov: 84, stand: [18, 31.5], f: 4 },
  { name: '10-cellar', design: '10-piwnica-kamera-k4', from: [1.35, -1.0, 34.55], to: [9.4, -2.6, 28.4], fov: 72, stand: [1.5, 34.4], f: 0, nv: true },
  // no picture in the design: just to look at
  { name: '20-reception', from: [31, 1.65, 31], to: [40, 1.2, 35], fov: 70, stand: [31, 31], f: 1 },
  { name: '21-cloakroom', from: [20.5, 1.65, 21.5], to: [15.5, 1.2, 21], fov: 75, stand: [20.5, 21.5], f: 1 },
  { name: '22-dining', from: [43, 1.65, 30.5], to: [54, 1.2, 26], fov: 72, stand: [43, 30.5], f: 1 },
  { name: '23-kitchen', from: [55.5, 1.65, 34.6], to: [53, 0.8, 40], fov: 78, stand: [55.5, 34.6], f: 1 },
  { name: '24-base', from: [43, 1.65, 35], to: [45.6, 0.9, 40.5], fov: 72, stand: [43, 35], f: 1 },
  { name: '25-room101', from: [4.5, 5.15, 30.5], to: [3.5, 4.3, 24], fov: 78, stand: [4.5, 30.5], f: 2 },
  { name: '26-room104', from: [11.5, 5.15, 35.5], to: [10.5, 4.2, 41], fov: 78, stand: [11.5, 35.5], f: 2 },
  { name: '27-gallery2', from: [39.5, 8.65, 36], to: [38.8, 8, 22], fov: 72, stand: [39.5, 36], f: 3 },
  { name: '28-suite203', from: [48.5, 8.65, 34.5], to: [43, 7.8, 39], fov: 78, stand: [48.5, 34.5], f: 3 },
  { name: '29-boiler', from: [7.5, -1.85, 36.5], to: [7, -2.8, 41], fov: 80, stand: [7.5, 36.5], f: 0 },
  { name: '30-attic', from: [12.5, 8.65, 33.5], to: [3, 7.9, 28], fov: 75, stand: [12.5, 33.5], f: 4 },
  { name: '31-tunnel', from: [8, -1.85, 11], to: [25, -2.2, 11], fov: 70, stand: [8, 11], f: 0 },
  { name: '32-bunker', from: [26, -1.85, 13], to: [36, -2.6, 8], fov: 75, stand: [26, 13], f: 0 },
  { name: '33-balcony', from: [23.5, 5.15, 17.5], to: [31, 1.5, 6], fov: 75, stand: [23.5, 17.5], f: 2, open: true },
  { name: '34-torn', from: [31.5, 1.65, 26], to: [31.5, 1.75, 19], fov: 62, stand: [31.5, 26], f: 1, look: 'torn' },
  { name: '35-paper', from: [31.5, 1.65, 23.6], to: [31.8, 0.5, 19.5], fov: 62, stand: [31.5, 23.6], f: 1, look: 'paper' },
  { name: '36-doll', from: [31.5, 1.65, 31], to: [31.2, 1.4, 19], fov: 62, stand: [31.5, 31], f: 1, look: 'doll', open: true },
  { name: '37-lift', from: [37.5, 1.65, 22.5], to: [41, 1.5, 21.3], fov: 70, stand: [37.5, 22.5], f: 1 },
  // brightness (v0.8 part 4): what a player sees standing there, straight ahead, with the game's own field of view
  { name: '40-threshold', from: [31.5, 1.6, 19.4], to: [31.5, 1.6, 5], fov: 62, stand: [31.5, 19.4], f: 1, open: true },
  { name: '41-ballroom-middle', from: [31.5, 1.6, 12.5], to: [31.5, 1.7, 5], fov: 62, stand: [31.5, 12.5], f: 1, open: true },
  { name: '42-ballroom-side', from: [27.5, 1.6, 17.5], to: [36, 1.5, 9], fov: 62, stand: [27.5, 17.5], f: 1, open: true },
  { name: '43-room102', from: [11.5, 5.1, 30.5], to: [10.5, 4.3, 24], fov: 62, stand: [11.5, 30.5], f: 2 },
  { name: '44-room103', from: [4.5, 5.1, 35.6], to: [3.5, 4.3, 42], fov: 62, stand: [4.5, 35.6], f: 2 },
  { name: '45-cellar-landing', from: [19.5, -1.9, 34], to: [12, -2.1, 33.5], fov: 62, stand: [19.5, 34], f: 0 },
  { name: '46-cellar-store', from: [12.8, -1.9, 33.5], to: [3, -2.1, 28], fov: 62, stand: [12.8, 33.5], f: 0 },
  { name: '47-boiler-door', from: [7.5, -1.9, 32], to: [7.5, -2, 40], fov: 62, stand: [7.5, 32], f: 0 },
  { name: '48-attic-landing', from: [19.5, 8.6, 34], to: [10, 8.4, 34], fov: 62, stand: [19.5, 34], f: 4 },
  { name: '49-attic-back', from: [4, 8.6, 40], to: [9, 8.4, 28], fov: 62, stand: [4, 40], f: 4 },
  // the four cameras of the monitor (v0.9, HOTEL.md ch. 3): K1 in colour, the others in night vision; K2 stands in the attic from scene 23
  { name: '50-k1', from: [37.8, 4.4, 32.5], to: [27.2, 1.25, 33.5], fov: 47, stand: [37.8, 33.5], f: 2 },
  { name: '51-k2', from: [34.3, 1.9, 29.3], to: [31.2, 1.75, 20], fov: 60, stand: [33.5, 29.5], f: 1, nv: true },
  { name: '52-k3', from: [1.35, 5.75, 33], to: [17, 4.7, 33], fov: 58, stand: [1.5, 33], f: 2, nv: true },
  { name: '53-k4', from: [1.35, -1.0, 34.55], to: [9.4, -2.6, 28.4], fov: 72, stand: [1.5, 34.4], f: 0, nv: true },
  { name: '54-k2-attic', from: [2, 8.9, 36], to: [18, 7.6, 32], fov: 60, stand: [2.5, 36], f: 4, nv: true },
];

// Every doll from 2 m in the flashlight, from the side its face is turned to: 60-<id>; what a player sees of them: 80 …
const SEATS = { m: ([x, z]) => (x < 26 ? [x + 0.7, z + 0.5, -Math.PI / 2] : [x + 0.3, z + 0.5, Math.PI / 2]) };
const ASIDE = { angel: [39.2, 8.2], pirate: [25.9, 10.0], cat: [25.3, 6.9], devil: [26.2, 13.6], astronaut: [30.75, 5.0, 2.55] }; // the face cannot be seen from in front
export const DOLL_VIEWS = DOLLS.map((d) => {
  const [x, z, yaw] = d.at || SEATS.m(d.tile.split(',').map(Number)), a = yaw + d.look[0] * 0.7, floor = d.id === 'knight' ? 1 : 0, [cx, cz, cy = floor + 1.45] = ASIDE[d.id] || [x - Math.sin(a) * 1.9, z - Math.cos(a) * 1.9];
  return { name: '60-' + d.id, from: [cx, cy, cz], to: [x, floor + (d.at ? 0.72 : 0.85), z], fov: 46, stand: [31.5, 15], f: 1, open: true };
});
VIEWS.push(...DOLL_VIEWS,
  { name: '80-threshold', from: [31.5, 1.6, 19.4], to: [31.5, 1.6, 5], fov: 62, stand: [31.5, 19.4], f: 1, open: true },
  { name: '81-inside', from: [31.5, 1.6, 16.8], to: [35.4, 1.1, 11], fov: 62, stand: [31.5, 16.8], f: 1, open: true },
  { name: '82-table', from: [29.6, 1.6, 13.4], to: [24.5, 0.9, 12], fov: 62, stand: [29.6, 13.4], f: 1, open: true },
  { name: '83-behind-boy', from: [31.95, 2.6, 3.6], to: [31.3, 1.7, 14], fov: 62, stand: [31.95, 3.6], f: 1, open: true },
  { name: '84-boy-close', from: [32.3, 2.6, 6.3], to: [31.5, 1.95, 5.3], fov: 62, stand: [33, 5], f: 1, open: true },
  { name: '85-hall-10m', from: [31.5, 1.6, 22.5], to: [31.5, 1, 32.5], fov: 62, stand: [40.6, 33.6], f: 1, look: 'doll', open: true },
  { name: '86-hall-3m', from: [34.2, 1.6, 33], to: [31.4, 0.85, 32.5], fov: 62, stand: [37, 36.5], f: 1, look: 'doll', open: true },
  { name: '87-gap', from: [36.5, 1.6, 15.9], to: [36.5, 0.8, 13], fov: 62, stand: [36.5, 15.9], f: 1, open: true },
  { name: '88-from-stage', from: [36, 2.6, 4.6], to: [30, 0.6, 11], fov: 62, stand: [36, 4.6], f: 1, open: true },
  { name: '90-k1', tape: [0, 31.4, 32.5], stand: [45.3, 38.4], f: 1 },
  { name: '91-k2-night', tape: [1, 31.5, 24.5], stand: [45.3, 38.4], f: 1 },
  { name: '92-k3-night', tape: [2, 7.5, 33], stand: [45.3, 38.4], f: 1 },
  { name: '93-k4-night', tape: [3, 5.5, 31.5], stand: [45.3, 38.4], f: 1 },
  { name: '94-night', from: [29.6, 1.6, 13.4], to: [27.2, 0.9, 11.2], fov: 62, stand: [29.6, 13.4], f: 1, open: true, nv: true },
  { name: '95-balloon-free', from: [32.3, 2.6, 3.7], to: [31.4, 2.6, 6.5], fov: 62, stand: [31.5, 3.2], f: 1, open: true, free: true },
  { name: '96-balloon-front', from: [32.2, 1.6, 9.6], to: [31.5, 2.4, 5.3], fov: 62, stand: [31.5, 3.2], f: 1, open: true, free: true },
  { name: '89-princess', from: [31, 1.6, 12.8], to: [28.6, 0.9, 11.5], fov: 62, stand: [31, 12.8], f: 1, open: true },
);
