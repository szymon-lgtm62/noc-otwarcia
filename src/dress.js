import { T } from './tuning.js';
import * as THREE from 'three';
import { box, cyl, ball, ring, plane, place, skin, merge } from './props.js';
import { FLOORS, GROUND, WALL_H } from './legend.js';

// What belongs to the building itself and is not a letter on the maps: the portal of the ballroom gates, stair posts, curtains,
// the stage, the lift, pipes, rafters. Sizes come from the design (docs/hotel-projekt-C/model-3d/scene.js).
// put(kind, f, x, z, geometry): kind = props | gold | far (no fog) | farGold (gilded, no fog, shines a little by itself).

// Heavy velvet, w × h metres, wavy, seen from both sides; hangs from y = 0 down, along x
function drape(w, h, cell, tint) {
  const n = Math.max(1, Math.round(w / 1.2)), parts = [];
  for (let i = 0; i < n; i++) {
    const g = new THREE.PlaneGeometry(w / n, h, 10, 1), p = g.attributes.position, x0 = -w / 2 + (i + 0.5) * (w / n);
    for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin((p.getX(k) + x0) * 15.7) * 0.07);
    g.computeVertexNormals();
    for (const side of [g, g.clone().rotateY(Math.PI)]) parts.push(skin(side, cell, tint).translate(x0, -h / 2, 0));
  }
  return merge(parts);
}

export function* buildDress(map, F, put) {
  const kids = kidsDoor(map), screens = {}; // the two screens in the base, switched on by monitor.js: { x, y, z, w, h } (middle, size), facing north
  const Y = (f) => FLOORS[f].y, half = Math.PI / 2;
  // a map without the letters a decoration needs loses that decoration, not the game
  const dress = (fn) => { try { fn(); } catch (e) { console.error(`Dressing skipped: ${e.message}`); } };
  const clockFace = { u0: F.clock.u0 + (F.clock.u1 - F.clock.u0) * 0.1, u1: F.clock.u1 - (F.clock.u1 - F.clock.u0) * 0.1, v0: F.clock.v0 + (F.clock.v1 - F.clock.v0) * 0.1, v1: F.clock.v1 - (F.clock.v1 - F.clock.v0) * 0.1 };

  // ---------- the portal of the gates: pilasters, lintel, crest with a clock stopped at 23:58 ----------
  yield;
  dress(() => {
    const G = map.find('G'), f = G[0].f, x = (G[0].x + G[G.length - 1].x + 1) / 2, z = G[0].z + 1, w = G.length / 2;
    const curve = new THREE.Shape().moveTo(-w, 0).quadraticCurveTo(-w * 0.88, 1, -w * 0.36, 1.05).quadraticCurveTo(0, 1.9, w * 0.36, 1.05).quadraticCurveTo(w * 0.88, 1, w, 0);
    const crest = new THREE.ExtrudeGeometry(curve, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }), uv = crest.attributes.uv, p = crest.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + w) / (2 * w), Math.min(1, p.getY(i) / 1.9));
    const line = new THREE.CatmullRomCurve3(curve.getPoints(10).filter((q, i, all) => !i || q.distanceTo(all[i - 1]) > 0.01).map((q) => new THREE.Vector3(q.x, q.y, 0.14)));
    put('farGold', f, G[2].x, z, scorch(merge([
      ...[-1, 1].flatMap((s) => [
        box(0.28, 3.75, 0.44, F.gold, { x: x + s * (w + 0.13), y: 1.875, z: z + 0.1 }),
        box(0.44, 0.4, 0.52, F.gold, { x: x + s * (w + 0.13), y: 0.2, z: z + 0.12 }, 0.7),
        box(0.42, 0.22, 0.52, F.gold, { x: x + s * (w + 0.13), y: 3.5, z: z + 0.12 }, 0.8),
        ball(0.17, F.gold, { x: x + s * (w + 0.15), y: 4.15, z: z + 0.14 }),
        ring(0.2, 0.05, F.gold, { x: x + s * w * 0.62, y: 4.35, z: z + 0.13 }, 0.9),
      ]),
      box(2 * w + 0.8, 0.25, 0.5, F.gold, { x, y: 3.725, z: z + 0.1 }),
      box(2 * w + 0.2, 0.15, 0.42, F.gold, { x, y: 3.925, z: z + 0.07 }, 0.75),
      place(skin(new THREE.TubeGeometry(line, 40, 0.055, 5), F.gold), { x, y: 4, z }),
      ring(0.44, 0.07, F.gold, { x, y: 4.62, z: z + 0.16 }),
      ball(0.13, F.gold, { x, y: 5.55, z: z + 0.1 }),
    ]), (px, y) => (y < 3.6 ? 0.95 - 0.7 * clamp01((1.3 - y) / 1.3) : 0.3 + 0.65 * clamp01((y - 3.6) / 1.3 + (Math.abs(px - x) / w) ** 2 * 0.5))));
    put('farGold', f, G[2].x, z, scorch(place(skin(crest, F.gold, 0.45), { x, y: 4, z: z + 0.01 }), (px, y) => 0.25 + 0.75 * clamp01((y - 4) / 1.1)));
    put('far', f, G[2].x, z, place(skin(new THREE.CircleGeometry(0.42, 20), clockFace), { x, y: 4.62, z: z + 0.17 }));
  });

  // ---------- main stairs: dark posts with golden balls at the foot of every flight ----------
  yield;
  for (const { f, x, z } of map.find('A')) {
    if (map.at(f, x - 1, z) === 'A' || map.at(f, x, z + 1) === 'A') continue; // its south-west tile
    let x1 = x;
    while (map.at(f, x1, z) === 'A') x1++;
    for (const px of [x + 0.05, x1 - 0.05]) {
      put('props', f, x, z, box(0.22, 1.28, 0.22, F.darkWood, { x: px, y: Y(f) + 0.64, z: z + 1.06 }));
      put('gold', f, x, z, merge([ball(0.17, F.gold, { x: px, y: Y(f) + 1.43, z: z + 1.06 }), box(0.27, 0.05, 0.27, F.gold, { x: px, y: Y(f) + 1.28, z: z + 1.06 })]));
    }
  }

  // ---------- windows: bordeaux curtains with a gilded rod (dining room; those of the hall can be drawn: hallwindow.js) ----------
  yield;
  for (const { f, x, z } of [...map.find('O'), ...map.find('K')]) {
    const open = [[0, -1], [1, 0], [0, 1], [-1, 0]].find(([a, b]) => !map.hides(f, x + a, z + b));
    if (!open) continue;
    const [dx, dz] = open, ry = Math.atan2(dx, dz);
    const more = (s) => 'OK'.includes(map.at(f, x + dz * s, z - dx * s)); // a row of windows: curtains only at its ends
    const set = (kind, g) => put(kind, f, x + dx, z + dz, g.rotateY(ry).translate(x + 0.5 + dx * 0.62, Y(f), z + 0.5 + dz * 0.62));
    if (map.at(f, x, z) !== 'O' || map.styleAt(f, x + dx, z + dz) !== 'hall') for (const s of [-1, 1]) if (!more(s)) set('props', drape(0.7, 2.95, F.curtain).translate(s * 0.6, 3.1, 0));
    set('gold', cyl(0.03, 0.03, more(1) || more(-1) ? 1.5 : 2, 6, F.gold, { y: 3.12, rz: half, x: more(1) ? -0.25 : more(-1) ? 0.25 : 0 }));
  }

  // ---------- the stage: panelled front, half-drawn curtain with a gap, valance; behind it the emergency exit ----------
  yield;
  dress(() => {
    const S = map.find('^').concat(map.find('C').filter((t) => map.base(t.f, t.x, t.z) === '^')), f = S[0].f, xs = S.map((t) => t.x), x0 = Math.min(...xs), x1 = Math.max(...xs) + 1, z1 = Math.max(...S.map((t) => t.z)) + 1;
    const mid = (x0 + x1) / 2, w = x1 - x0, gap = 0.6, SOOT = '#8c7070';
    for (const [a, b] of [[x0, mid - gap], [mid + gap, x1]]) put('far', f, S[0].x, 3, drape(b - a, 4.3, F.curtain, SOOT).translate((a + b) / 2, 5.3, z1 - 3));
    put('far', f, S[0].x, 3, drape(w, 1.25, F.curtain, SOOT).translate(mid, 5.9, z1 - 0.25));
    put('gold', f, S[0].x, 3, merge([
      box(w, 0.09, 0.07, F.gold, { x: mid, y: 4.66, z: z1 - 0.2 }, 0.4), box(w + 0.1, 0.1, 0.12, F.gold, { x: mid, y: 0.98, z: z1 + 0.01 }, 0.36),
      ...Array.from({ length: Math.round(w) + 1 }, (_, i) => box(0.05, 0.76, 0.05, F.gold, { x: x0 + 0.03 + i * ((w - 0.06) / Math.round(w)), y: 0.5, z: z1 + 0.02 }, 0.3)),
    ]));
    const E = map.find('E')[0], ex = E.x + 0.5, ez = E.z + 1;
    const bead = (x, y, n, w) => Array.from({ length: n }, (_, i) => box(w + 0.008 * Math.sin(i * 2.7), 0.042, 0.03, F.metal, { x: x + 0.006 * Math.sin(i * 1.3) + 0.004 * Math.sin(i * 4.1), y: y + (i - (n - 1) / 2) * 0.034, z: ez + 0.112, rz: 0.2 * Math.sin(i * 1.9) }, i % 4 ? 0.62 : 0.4));
    put('far', f, E.x, ez, merge([
      box(1.75, 2.35, 0.05, F.iron, { x: ex, y: 2.17, z: ez + 0.02 }), box(1.55, 2.2, 0.06, F.metal, { x: ex, y: 2.1, z: ez + 0.05 }, '#7a8a80'), box(0.02, 2.2, 0.07, F.iron, { x: ex, y: 2.1, z: ez + 0.05 }, 0.4),
      box(1.3, 0.08, 0.1, F.metal, { x: ex, y: 2, z: ez + 0.12 }),
      ...[-0.6, 0.6].map((dx) => box(0.09, 0.2, 0.13, F.iron, { x: ex + dx, y: 2, z: ez + 0.1 }, 0.8)), // what the bar hangs on
      // welded shut: two steel flats across both leaves and the frame, a thin bead down the middle, everything burnt black around it
      ...[1.5, 2.72].flatMap((y, i) => [box(1.86, 0.2, 0.01, F.iron, { x: ex, y, z: ez + 0.084, rz: i ? 0.035 : -0.05 }, 0.25), box(1.78, 0.11, 0.035, F.iron, { x: ex, y, z: ez + 0.1, rz: i ? 0.035 : -0.05 }, 1.5), ...[-0.86, -0.4, 0.4, 0.86].flatMap((dx) => bead(ex + dx, y + dx * (i ? 0.035 : -0.05), 5, 0.034))]),
      box(0.1, 2.16, 0.012, F.iron, { x: ex, y: 2.1, z: ez + 0.083 }, 0.3), ...bead(ex, 2.1, 62, 0.026),
    ]));
    put('far', f, E.x, ez, merge([box(1.06, 0.36, 0.06, F.iron, { x: ex, y: 3.55, z: ez + 0.03 }), plane(1, 0.3, F.exit, { x: ex, y: 3.55, z: ez + 0.07 })]));
  });

  // ---------- the lift: a gilded doorway on every floor it stops at ----------
  yield;
  for (const { f, x, z } of map.find('L')) {
    const y = Y(f), cz = z + 0.5, X = x;
    put('gold', f, x - 1, z, merge([...[-1, 1].map((s) => box(0.12, 2.5, 0.2, F.gold, { x: X - 0.05, y: y + 1.25, z: cz + s * 1.05 })), box(0.14, 0.24, 2.4, F.gold, { x: X - 0.05, y: y + 2.55, z: cz }), place(skin(new THREE.CircleGeometry(0.42, 14, 0, Math.PI), F.gold, 0.8), { x: X - 0.13, y: y + 2.66, z: cz, ry: -half })]));
    put('props', f, x - 1, z, merge([...(liftStops(map).some((t) => t.f === f) ? [] : [box(0.05, 2.44, 2, F.metal, { x: X - 0.03, y: y + 1.22, z: cz }, '#b89a5a'), box(0.02, 2.44, 0.03, F.iron, { x: X - 0.06, y: y + 1.22, z: cz }, 0.4)]), box(0.03, 0.03, 0.3, F.iron, { x: X - 0.15, y: y + 2.78, z: cz - 0.1, rx: 0.7 })]));
  }

  // ---------- doors standing open in the rooms upstairs: the leaf lies against the side of the doorway, its round knob shows ----------
  yield;
  for (const { f, x, z } of map.find('D')) {
    if (!roomDoor(map, f, x, z) || (kids && kids.f === f && kids.x === x && kids.z === z)) continue; // the one that moves has its knob in the picture
    const across = map.hides(f, x - 1, z), hall = across && (map.hides(f, x, z + 3) || map.at(f, x, z + 3) === 'D') ? 0.88 : 0.12; // the corridor side (two tiles wide), away from the hinges
    const [kx, kz] = across ? [x + 0.86, z + hall] : [x + hall, z + 0.86];
    put('gold', f, x, z, ball(0.05, F.gold, { x: kx, y: Y(f) + 1.05, z: kz }));
  }

  // ---------- service stairs: boards over the shaft on floor 1 ----------
  yield;
  dress(() => {
    const q = map.find('q'), f = q[0].f, x0 = Math.min(...q.map((t) => t.x)), z0 = Math.min(...q.map((t) => t.z)), z1 = Math.max(...q.map((t) => t.z)) + 1, n = 7, d = (z1 - z0) / n;
    put('props', f, x0, z0, merge(Array.from({ length: n }, (_, i) => box(1.98, 0.07, d - 0.09, F.planks, { x: x0 + 1, y: Y(f) - 0.03 + (i % 3) * 0.012, z: z0 + (i + 0.5) * d, ry: ((i * 7) % 5 - 2) * 0.012 }, 0.8 + ((i * 3) % 4) * 0.08))));
  });

  // ---------- cellar: the wardrobe around its doors, pipes under the ceiling ----------
  yield;
  dress(() => {
    const N = map.find('N'), f = N[0].f, y = Y(f), x0 = N[0].x, x1 = N[N.length - 1].x + 1, z = N[0].z + 1;
    put('props', f, x0, z, merge([...[x0 - 0.05, x1 + 0.05].map((x) => box(0.12, 2.35, 0.3, F.wood, { x, y: y + 1.17, z: z + 0.02 }, 0.6)), box(x1 - x0 + 0.34, 0.14, 0.36, F.wood, { x: (x0 + x1) / 2, y: y + 2.33, z: z + 0.03 }, 0.7), box(x1 - x0 + 0.2, 0.1, 0.3, F.darkWood, { x: (x0 + x1) / 2, y: y + 0.05, z: z + 0.02 })]));
    put('props', f, 5, 30, merge([[30.6, 3.05, 0.1], [31.1, 3, 0.07], [38.4, 3.05, 0.1]].map(([pz, py, rad]) => cyl(rad, rad, 13, 8, F.metal, { x: 7.5, y: y + py, z: pz, rz: half }, '#9a7a64'))));
  });

  // ---------- attic: posts and rafters ----------
  yield;
  dress(() => {
    const f = FLOORS.length - 1, y = Y(f), parts = [];
    for (let z = 25.5; z < 42; z += 4) {
      parts.push(box(13, 0.2, 0.16, F.wood, { x: 7.5, y: y + 2.75, z }, 0.8));
      for (const s of [-1, 1]) parts.push(box(0.16, 2.75, 0.16, F.wood, { x: 7.5 + s * 3.4, y: y + 1.37, z }, 0.7), box(0.12, 1.3, 0.12, F.wood, { x: 7.5 + s * 2.95, y: y + 2.35, z, rz: -s * 0.8 }, 0.7));
    }
    parts.push(box(0.2, 0.2, 17.6, F.wood, { x: 7.5, y: y + 3.1, z: 33 }, 0.7));
    put('props', f, 7, 33, merge(parts));
  });

  // ---------- the base: what the crew brought from work, on the desk ----------
  yield;
  dress(() => {
    const X = map.find('x').filter((t) => t.f === GROUND && map.styleAt(t.f, t.x, t.z) === 'carpet'), f = GROUND, z = X[0].z, cx = (X[0].x + X[X.length - 1].x + 1) / 2, CREAM = '#c8bfa4';
    const crt = (id, x, s) => { screens[id] = { f, x, y: 0.78 + s * 0.54, z: z + 0.285 - s * 0.175, w: s, h: s * 0.76 }; return merge([box(s * 1.24, s, s * 0.35, F.metal, { x, y: 0.78 + s / 2, z: z + 0.3 }, CREAM), box(s * 0.9, s * 0.8, s * 0.45, F.metal, { x, y: 0.78 + s * 0.46, z: z + 0.3 + s * 0.38 }, CREAM), plane(s, s * 0.76, F.glass, { x, y: 0.78 + s * 0.54, z: z + 0.29 - s * 0.175, ry: Math.PI })]); };
    put('props', f, X[0].x, z, merge([crt('monitor', cx - 0.3, 0.9), crt('terminal', cx + 1.35, 0.6), box(0.5, 0.04, 0.2, F.sheet, { x: cx + 1.3, y: 0.8, z: z + 0.03 }, CREAM), box(0.5, 0.14, 0.42, F.iron, { x: cx - 1.6, y: 0.85, z: z + 0.45 }, 1.8), box(0.06, 0.9, 0.06, F.iron, { x: cx - 2.35, y: 0.45, z: z + 0.2 }),
      // this was the security room of the hotel: somebody's mug, a board for the keys (all the hooks are empty), the plate beside the door
      cyl(0.042, 0.038, 0.1, 9, F.metal, { x: cx + 0.62, y: 0.83, z: z + 0.16 }, '#a8432e'), cyl(0.034, 0.034, 0.004, 9, F.iron, { x: cx + 0.62, y: 0.881, z: z + 0.16 }, 0.3), box(0.014, 0.05, 0.035, F.metal, { x: cx + 0.67, y: 0.83, z: z + 0.16 }, '#a8432e'),
      box(1.1, 0.62, 0.03, F.wood, { x: cx - 1.75, y: 1.75, z: z + 0.98 }, 0.75), box(1.16, 0.05, 0.05, F.wood, { x: cx - 1.75, y: 2.07, z: z + 0.97 }, 0.5),
      ...Array.from({ length: 10 }, (_, i) => [cx - 2.17 + (i % 5) * 0.21, 1.93 - (i > 4) * 0.28]).flatMap(([x, y]) => [box(0.09, 0.055, 0.008, F.sheet, { x, y, z: z + 0.962 }), box(0.02, 0.02, 0.06, F.metal, { x, y: y - 0.075, z: z + 0.94 }, '#e8c860'), box(0.02, 0.055, 0.02, F.metal, { x, y: y - 0.055, z: z + 0.915 }, '#e8c860')]),
    ]));
    const D = map.find('D').find((t) => t.f === f && t.x < X[0].x && t.x > X[0].x - 4 && t.z > 33);
    put('props', f, D.x - 1, D.z + 1, merge([box(0.02, 0.24, 0.62, F.iron, { x: D.x - 0.012, y: 1.72, z: D.z + 1.45 }, 0.5), plane(0.58, 0.2, F.guard, { x: D.x - 0.026, y: 1.72, z: D.z + 1.45, ry: -Math.PI / 2 })]));
  });
  return screens;
}

// Where the doors of the lift really move (scene 22: down from floor 2); on floor 1 they never open
export const LIFT_H = 2.44, liftStops = (map) => map.find('L').filter((t) => t.f === GROUND || t.f === 3);

// Is this doorway a hotel room (a single door on floors 1 and 2)?
export function roomDoor(map, f, x, z) {
  return FLOORS[f].y >= WALL_H && map.at(f, x, z) === 'D' && map.styleAt(f, x, z) === 'corridor' && ![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => map.at(f, x + a, z + b) === 'D');
}

// The door of the first children's room (101): the only one of these that moves (scene 5)
export const kidsDoor = (map) => map.find('D').find((t) => roomDoor(map, t.f, t.x, t.z));

// The gold on one leaf of the gates, in the space of the leaf (hinge at x = 0, the leaf goes to dir × 2.5): panels, discs, round knobs
export function gateTrim(F, dir, len) {
  const at = (x, y, z) => ({ x: dir * x, y, z }), parts = [];
  for (const s of [-1, 1]) {
    const z = s * 0.045;
    for (const [y0, y1] of [[0.25, 1.05], [1.45, 3.25]]) {
      parts.push(...[y0, y1].map((y) => box(len - 0.55, 0.05, 0.025, F.gold, at(len / 2, y, z))), ...[0.28, len - 0.28].map((x) => box(0.05, y1 - y0 + 0.05, 0.025, F.gold, at(x, (y0 + y1) / 2, z))));
      parts.push(cyl(0.28, 0.28, 0.02, 20, F.gold, { ...at(len / 2, (y0 + y1) / 2, z), rx: Math.PI / 2 }, 0.65));
    }
    parts.push(cyl(0.13, 0.15, 0.03, 14, F.gold, { ...at(len - 0.14, 1.25, z), rx: Math.PI / 2 }, 0.7));
    if (s < 0 || dir > 0) parts.push(gateKnob(F, s).translate(dir * (len - 0.14), 1.25, 0)); // the hall side of the right leaf: its own mesh, it turns
  }
  if (T.gates.fire) for (const s of [-1, 1]) for (const [y, n] of [[3.25, 5], [1.45, 7], [1.05, 7]]) for (let i = 0; i < n; i++) { // the gilding ran down and froze
    const q = Math.abs(Math.sin(i * 12.9 + y * 7 + s + dir * 3) * 43758.5) % 1, l = 0.05 + 0.19 * q * q, x = 0.34 + (len - 0.68) * ((i + 0.15 + 0.7 * ((q * 7.3) % 1)) / n);
    parts.push(cyl(0.011, 0.004 + 0.007 * q, l, 5, F.gold, at(x, y - l / 2, s * 0.05), 0.6));
  }
  return scorch(merge(parts), (x, y) => 0.9 - 0.62 * clamp01((1.9 - y) / 1.9) - 0.25 * clamp01((Math.abs(x) - len + 0.5) * 2));
}
// gold that has been in a fire: brown, then black. keep(x, y) = how much of it still shines (0–1)
function scorch(g, keep) {
  if (!T.gates.fire) return g;
  const p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], spot = 0.68 + 0.32 * Math.sin(x * 9.1 + y * 6.3) * Math.sin(y * 13.7 + z * 5), k = 1 - T.gates.fire * (1 - Math.max(0.12, keep(x, y) * spot)); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * (0.8 + 0.2 * k), c.getZ(i) * k * (0.55 + 0.45 * k)); }
  return g;
}
const clamp01 = (v) => Math.min(1, Math.max(0, v));
export const gateKnob = (F, s) => merge([ball(0.1, F.gold, { z: s * 0.15 }), cyl(0.035, 0.035, 0.12, 6, F.gold, { z: s * 0.08, rx: Math.PI / 2 }), box(0.15, 0.022, 0.03, F.iron, { z: s * 0.242 })]);
