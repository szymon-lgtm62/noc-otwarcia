// node scripts/route.js (part of npm run check, takes seconds, no browser): a simulated player walks scenes 1–29 of
// docs/SCENY.md in order, with the real movement code (src/player.js) on the real maps, doors opening when the story opens them.
// Prints the time of every leg at a walk and at a run; fails when a place cannot be reached. Legs over 80 s: docs/STATUS.md.
// Only walking counts: no reading, no choices, no looking around.
import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { createMap } from '../src/map.js';
import { createPlayer } from '../src/player.js';
import { FLOORS } from '../src/legend.js';

const map = createMap(FLOORS.map((f) => readFileSync(new URL(`../src/levels/${f.id}.txt`, import.meta.url), 'utf8')));
const CELLAR = 0, GROUND = 1, F1 = 2, F2 = 3, ATTIC = 4, LONG = 80;
const base = [45.5, 38.6, GROUND];
// [scene, where, [x, z, floor], doors opened on arrival]; a scene in the place of the one before it is not listed
const STOPS = [
  ['1', 'wejście → hol', [31.5, 36.5, GROUND]],
  ['2', 'recepcja', [36.5, 35.5, GROUND]],
  ['3–5', 'baza', base],
  ['6', 'piwnica, kamera K4', [2, 33.5, CELLAR]],
  ['7–9', 'hol przed wrotami', [31.5, 21.5, GROUND]],
  ['10', 'drzwi główne', [31.5, 40.5, GROUND]],
  ['11', 'okno w holu', [24.5, 36.2, GROUND]],
  ['12a', 'jadalnia, okna z kratami', [57, 28, GROUND]],
  ['12b', 'kuchnia, drzwi dostaw', [57.3, 37.5, GROUND]],
  ['13', 'baza przez kuchnię', base, 'G'],
  ['14', 'sala balowa, środek', [31.5, 12.5, GROUND], 'B'],
  ['15', 'wyjście ewakuacyjne za kurtyną', [31.5, 1.6, GROUND]],
  ['16', 'chłopiec na scenie', [32.6, 4.5, GROUND]],
  ['17', 'baza', base],
  ['18a', 'pokój 101', [4.5, 30.5, F1]],
  ['18b', 'pokój 103', [4.5, 36.5, F1]],
  ['18c', 'okno z drabiną', [1.6, 33, F1]],
  ['19', 'pokój 102, róg', [11.5, 25.5, F1]],
  ['20', 'baza', base],
  ['21', 'apartament 203, sypialnia', [53.5, 37.5, F2]],
  ['22', 'winda na piętrze 2', [40.4, 21.5, F2]],
  ['23', 'strych', [7.5, 34, ATTIC]],
  ['24', 'barierka na szczycie klatki', [17.5, 32.6, ATTIC]],
  ['25', 'podest klatki, piętro 1', [17.5, 33, F1]],
  ['26', 'piwnica, szafa', [8, 24.7, CELLAR]],
  ['27', 'baza', base],
  ['28', 'piwnica, kamera K4', [2, 33.5, CELLAR], 'N'],
  ['29', 'szafa → tunel → bunkier', [31.5, 11.5, CELLAR]],
];

function walk(run) {
  const p = createPlayer(new THREE.PerspectiveCamera(), map, new THREE.Scene()), s = p.state, dt = 1 / 30, legs = [];
  for (const c of 'GBN') map.setOpen(map.find(c), false);
  for (const [scene, name, [x, z, f], opens] of STOPS) {
    const path = map.route(s, { x, z, f });
    let t = 0, metres = 0;
    if (!path) return { legs, lost: `${scene} ${name}: no way there` };
    path.push({ x, z, f }); // the last tile centre, then the place itself
    for (const [i, to] of path.entries()) {
      const end = i === path.length - 1 && !map.isSolid(f, Math.floor(x), Math.floor(z)), near = end ? 0.2 : 0.45, limit = t + 15;
      for (; Math.hypot(to.x - s.x, to.z - s.z) > near; t += dt) {
        if (t > limit) return { legs, lost: `${scene} ${name}: stuck at ${s.x.toFixed(1)}, ${s.z.toFixed(1)}, floor ${s.f}` };
        // turns like a thumb on the screen: at most 2.5 rad/s, slower forward while turning; nobody runs the last step
        const d = Math.atan2(-(to.x - s.x), -(to.z - s.z)) - s.yaw, turn = Math.atan2(Math.sin(d), Math.cos(d)), was = [s.x, s.z];
        p.update(dt, { moveX: 0, moveY: Math.max(0, Math.cos(turn)), run: run && !(end && Math.hypot(x - s.x, z - s.z) < 1.5), lookX: -Math.max(-2.5 * dt, Math.min(2.5 * dt, turn)), lookY: 0 });
        metres += Math.hypot(s.x - was[0], s.z - was[1]);
      }
      if (end && s.f !== f) return { legs, lost: `${scene} ${name}: on floor ${s.f}, not ${f}` };
    }
    if (opens) map.setOpen(map.find(opens), true);
    legs.push({ scene, name, t, metres });
  }
  return { legs };
}

const slow = walk(false), fast = walk(true), sum = (l) => l.reduce((a, o) => a + o.t, 0), min = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
slow.legs.forEach((l, i) => console.log(`${l.t > LONG ? '!' : ' '} ${l.scene.padEnd(5)}${l.name.padEnd(34)}${l.metres.toFixed(0).padStart(4)} m ${l.t.toFixed(0).padStart(4)} s   run ${fast.legs[i]?.t.toFixed(0).padStart(3)} s`));
const lost = slow.lost || fast.lost, long = slow.legs.filter((l) => l.t > LONG);
console.log(`${lost ? 'FAIL' : 'ok  '} a player walks scenes 1–29 in order: ${min(sum(slow.legs))} at a walk, ${min(sum(fast.legs))} at a run; over ${LONG} s: ${long.map((l) => `${l.scene} (${l.t.toFixed(0)} s)`).join(', ') || 'none'}${lost ? ' — ' + lost : ''}\n`);
process.exitCode = lost ? 1 : 0;
