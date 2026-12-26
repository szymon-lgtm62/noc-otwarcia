import { box, cyl, merge } from './props.js';

// A walkie-talkie from the nineties, made to be used for years: a heavy dark body with rubbed edges, slots of the loudspeaker, two knobs, a thick rubber antenna, a strip of tape with somebody's writing.
// In metres, standing on its bottom at 0, its front to +z. C = { plastic, rubber, metal, tape }: cells of the atlas it is painted with. On the screen: faces.js; in the lift: kidsmaker.js
export const RADIO = { w: 0.062, h: 0.142, d: 0.036, led: [0.0235, 0.1335] };
export function radioParts(C) {
  const { w, h, d } = RADIO, f = d / 2, D = '#3b3d3c', slot = '#0b0c0c', worn = '#6d6e68', edge = (x) => box(0.0022, h - 0.012, 0.0022, C.metal, { x: x * (w / 2 - 0.0012), y: h / 2, z: f - 0.0012, ry: Math.PI / 4 }, worn);
  return merge([
    box(w, h - 0.05, d, C.plastic, { y: (h - 0.05) / 2 }, '#2c2e2d'), box(w, 0.0495, d, C.plastic, { y: h - 0.02475 }, D), // the battery below, the radio above it: a gap between them
    box(w + 0.0006, 0.0016, d + 0.0006, C.rubber, { y: h - 0.0505 }, slot),
    box(w - 0.012, 0.062, 0.003, C.plastic, { y: h - 0.052, z: f + 0.001 }, '#323433'), // the front plate
    ...Array.from({ length: 8 }, (_, i) => box(0.036, 0.0022, 0.0018, C.rubber, { x: -0.003, y: h - 0.031 - i * 0.0056, z: f + 0.0022 }, slot)),
    box(0.03, 0.007, 0.001, C.metal, { x: -0.006, y: h - 0.0145, z: f + 0.002 }, '#8b8d86'), box(0.022, 0.0014, 0.0012, C.rubber, { x: -0.007, y: h - 0.0145, z: f + 0.0022 }, '#26282a'), // the plate with the maker's name, nobody can read it any more
    box(0.044, 0.0125, 0.0012, C.tape, { x: -0.002, y: 0.05, z: f + 0.0004, rz: 0.05 }, '#b9b08e'), // tape
    edge(-1), edge(1), box(w - 0.004, 0.002, 0.002, C.metal, { y: h - 0.0006, z: f - 0.0006, rx: Math.PI / 4 }, worn),
    box(0.006, 0.034, 0.018, C.rubber, { x: -w / 2 - 0.0022, y: h - 0.052 }, '#1c1d1d'), box(0.006, 0.011, 0.012, C.rubber, { x: -w / 2 - 0.0016, y: h - 0.082 }, '#5a1c14'), // the key you hold to speak, and a red one
    cyl(0.0088, 0.0094, 0.0125, 12, C.rubber, { x: 0.004, y: h + 0.006 }, '#202221'), box(0.0016, 0.004, 0.0014, C.metal, { x: 0.004, y: h + 0.0105, z: 0.0088 }, '#d8d4c4'), // volume
    cyl(0.0072, 0.0076, 0.0105, 12, C.rubber, { x: 0.0215, y: h + 0.005 }, '#262827'), // channel
    cyl(0.0092, 0.01, 0.011, 12, C.metal, { x: -0.0195, y: h + 0.0055 }, '#4a4c4a'), cyl(0.0056, 0.0078, 0.05, 10, C.rubber, { x: -0.0195, y: h + 0.034 }, '#232524'), cyl(0.006, 0.006, 0.006, 10, C.rubber, { x: -0.0195, y: h + 0.061 }, '#1a1b1b'), // a short antenna
    ...Array.from({ length: 5 }, (_, i) => cyl(0.0082 - i * 0.0003, 0.0084 - i * 0.0003, 0.0018, 10, C.rubber, { x: -0.0195, y: h + 0.016 + i * 0.0048 }, '#151616')),
  ]);
}
