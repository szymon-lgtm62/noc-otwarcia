import * as THREE from 'three';
import { T } from './tuning.js';
import { run } from './loader.js';
import { FLOORS, WINDOWS } from './legend.js';

// Light that never moves (moon, exit sign, computer), worked out once at the start and kept in the corners of the
// geometry (attribute "baked"): real lights would cost the phone on every pixel. Walls, floors and closed doors stop it.
// at = [x, y, z] in the world, r = how far it reaches (m), c = colour, k = its strength in T.baked, i = its own strength,
// box = [x0, z0, x1, z1] it stays inside, to = [x, y, z] + cos: a beam towards that point.
const MOON = '#7d9cd8', DUST = '#b8a8a4', GREEN = '#38d878'; // DUST: moonlight that has been round the room, no longer blue (red things stay red in it)
const LIGHTS = [
  { at: [31.5, 6.4, 30], r: 13, c: MOON, k: 'moon', i: 0.5 },           // hall: from the high windows over the front door onto the gates and the stairs
  { at: [31.5, 9.4, 34], r: 17, c: MOON, k: 'moon', i: 0.28 },          // …and the galleries
  { at: [31.5, 3, 25.5], r: 9, c: DUST, k: 'moon', i: 0.5 },            // …thrown back by the carpet: the leaves of the gates, the wallpaper beside them
  { at: [31.5, 5, 32], r: 14, c: DUST, k: 'moon', i: 0.3 },
  { at: [31.5, 3.2, 1.5], r: 4.5, c: GREEN, k: 'exit', i: 1, box: [25, 0, 38, 3.1] }, // behind the curtain
  { at: [31.5, 2.6, 1.4], r: 15, c: GREEN, k: 'exit', i: 0.55, to: [31.5, 0.4, 9], cos: 0.97, box: [25, 3, 38, 19] }, // through the gap, along the axis
  { at: [31.5, 5.6, 10], r: 13, c: DUST, k: 'ballroom', i: 0.5 },       // ballroom: just enough to tell the curtain and the dolls from the dark
  { at: [31.5, 3.8, 15], r: 8, c: DUST, k: 'ballroom', i: 0.8 },         // …the middle of the floor: the nearest dancers stand out, the walls do not
  { at: [31.5, 6.7, 8], r: 20, c: DUST, k: 'boy', i: 11, to: [31.5, 1.7, 5.3], cos: 0.95, box: [25, 3, 38, 19] }, // moon through a hole burnt in the roof: the boy with the balloon
  { at: [36.5, 6.7, 14.5], r: 14, c: DUST, k: 'boy', i: 14, to: [36.5, 0.7, 13], cos: 0.955, box: [25, 3, 38, 19] }, // …and through a smaller one: the ring of dancers, seen from the gates
  { at: [46.6, 1.3, 39.6], r: 5, c: GREEN, k: 'screen', i: 0.5 },       // the computer in the base
  ...[[4, 28.2], [11, 28.2], [4, 39.2]].map(([x, z]) => ({ at: [x, 6.2, z], r: 7, c: DUST, k: 'rooms', i: 0.5 })), // the children's rooms: beds and backpacks beside the beam
  { at: [7.5, -0.6, 30.5], r: 12, c: DUST, k: 'cellar', i: 0.6 },       // cellar: where the walls end and the ways out are
  { at: [17.5, -0.6, 33.8], r: 7, c: DUST, k: 'cellar', i: 0.5 },
  { at: [7.5, -0.6, 38.5], r: 8, c: DUST, k: 'cellar', i: 0.6 },
  ...[[8.5, 19], [9, 10.5], [18, 10.5], [31.5, 11.5]].map(([x, z]) => ({ at: [x, x > 25 ? -0.6 : -1.5, z], r: x > 25 ? 11 : 8, c: DUST, k: 'cellar', i: x > 25 ? 0.28 : 0.4 })), // tunnel, bunker
  { at: [7, 10, 33], r: 13, c: MOON, k: 'attic', i: 1.3 },              // attic: cracks in the roof
  { at: [9.5, 10.2, 33.5], r: 20, c: MOON, k: 'attic', i: 3, to: [9.5, 7, 33.5], cos: 0.9 }, // …a patch of moon on the boards ahead of the door
  { at: [18, 9.8, 30], r: 7, c: MOON, k: 'moon', i: 0.14 },             // top of the service stairs
];
// The moonlit strip on the floor along the axis of the hall (from the high windows): brighter towards the gates, soft at the sides
const strip = (x, y, z) => (y > 0.2 || y < -0.1 || z < 19.5 || z > 41 ? 0 : Math.max(0, 1 - Math.abs(x - 31.5) / 2.6) * (z > 37 ? 0 : 0.55 + 0.45 * Math.min(1, (37 - z) / 13)));

function sphere(p) { // the same as computeBoundingSphere: the middle of the box, the farthest point
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let far = 0;
  for (let i = 0; i < p.length; i++) { const v = p[i], a = i % 3; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
  const [x, y, z] = lo.map((v, a) => (v + hi[a]) / 2);
  for (let i = 0; i < p.length; i += 3) far = Math.max(far, (p[i] - x) ** 2 + (p[i + 1] - y) ** 2 + (p[i + 2] - z) ** 2);
  return new THREE.Sphere(new THREE.Vector3(x, y, z), Math.sqrt(far));
}

export function createBaker(map) {
  const lights = LIGHTS.map((l) => ({ ...l, seen: new Map() }));
  // every window lets a little moon in
  for (const c of WINDOWS) for (const t of map.find(c)) {
    const [dx, dz] = [[0, -1], [1, 0], [0, 1], [-1, 0]].find(([a, b]) => !map.hides(t.f, t.x + a, t.z + b)) || [0, 0];
    lights.push({ at: [t.x + 0.5 + dx * 0.8, FLOORS[t.f].y + 1.8, t.z + 0.5 + dz * 0.8], r: 5, c: MOON, k: 'moon', i: c === 'K' ? 0.3 : 0.6, seen: new Map() });
  }
  for (const l of lights) {
    l.rgb = new THREE.Color(l.c).multiplyScalar(l.i * T.baked[l.k]).toArray();
    l.max = Math.max(...l.rgb);
    if (l.to) { const d = l.to.map((v, i) => v - l.at[i]), n = Math.hypot(...d); l.dir = d.map((v) => v / n); }
  }
  // the lights that can reach a square of 4 m: the baking is the biggest part of the start of the game
  const cells = new Map(), CELL = 4, off = (v, a) => Math.max(a - v, 0, v - a - CELL);
  const lightsNear = (x, z) => {
    const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL), key = cx * 1000 + cz; let list = cells.get(key);
    if (!list) cells.set(key, (list = lights.filter((l) => Math.hypot(off(l.at[0], cx * CELL), off(l.at[2], cz * CELL)) <= l.r)));
    return list;
  };
  const moon = new THREE.Color(MOON).multiplyScalar(T.baked.strip).toArray();
  const a = { x: 0, y: 0, z: 0 }, b = { x: 0, y: 0, z: 0 };
  // light at a point with a normal → out[o…o+2]
  function at(x, y, z, nx, ny, nz, out, o) {
    for (const l of lightsNear(x, z)) {
      const dx = l.at[0] - x, dy = l.at[1] - y, dz = l.at[2] - z, d = Math.hypot(dx, dy, dz) || 1e-3;
      if (d > l.r) continue;
      if (l.box && (x < l.box[0] || z < l.box[1] || x > l.box[2] || z > l.box[3])) continue;
      const facing = nx || ny || nz ? (nx * dx + ny * dy + nz * dz) / d * 0.8 + 0.2 : 0.6; // soft: a little even from the side
      if (facing <= 0) continue;
      let k = facing * (1 - d / l.r) ** 2;
      if (l.dir) { const c = -(dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d; if (c < l.cos) continue; k *= (c - l.cos) / (1 - l.cos); }
      if (k * l.max < 0.004) continue; // too weak to see: spare the start of the game the look through the walls
      a.x = x + nx * 0.2; a.y = y + ny * 0.2; a.z = z + nz * 0.2;
      const key = (Math.round(a.x * 5) * 512 + Math.round(a.z * 5)) * 512 + Math.round((a.y + 4) * 5); // neighbours share their corners
      let s = l.seen.get(key);
      if (s === undefined) { b.x = l.at[0]; b.y = l.at[1]; b.z = l.at[2]; l.seen.set(key, (s = map.lineOfSight(a, b))); }
      if (s) for (let i = 0; i < 3; i++) out[o + i] += l.rgb[i] * k;
    }
    const m = ny > 0.5 ? strip(x, y, z) : 0;
    if (m) for (let i = 0; i < 3; i++) out[o + i] += moon[i] * m;
  }
  function* steps(g, glow) {
    const p = g.attributes.position, n = g.attributes.normal, out = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      if (i % 256 === 255) yield;
      at(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), out, i * 3);
      if (glow) for (let k = 0; k < 3; k++) out[i * 3 + k] += glow[k];
    }
    g.setAttribute('baked', new THREE.BufferAttribute(out, 3));
    if (!p.isInterleavedBufferAttribute) g.boundingSphere = sphere(p.array); // three.js would do it point by point at the first picture: a second and a half
    return g;
  }
  return {
    done() { for (const l of lights) l.seen.clear(); }, // everything is lit: forget who sees what
    // glow = [r, g, b] added everywhere (gilded edges that show from afar)
    geometry: (g, glow) => run(steps(g, glow)), steps,
    // one value for a whole instance, taken 0.8 m above its origin
    instances(g, matrices) {
      const out = new Float32Array(matrices.length * 3);
      matrices.forEach((m, i) => at(m.elements[12], m.elements[13] + 0.8, m.elements[14], 0, 0, 0, out, i * 3));
      g.setAttribute('baked', new THREE.InstancedBufferAttribute(out, 3));
      return g;
    },
  };
}

// Lights that move, but cheaper than real ones: the torches of the three (crew.js) and one more: the night coming in through the open front door
// (hall.js; it goes out when the door slams), later the bulb over the cellar stairs and the flame of the lighter (cellar.js). No shadows; the back of a wall stays dark. at, to (a direction), power: one for each, 0 = off
export const LAMPS = 4, DOOR_LAMP = 3;
const vec = () => Array.from({ length: LAMPS }, () => new THREE.Vector3());
export const lamps = { lampAt: { value: vec() }, lampTo: { value: vec() }, lampPower: { value: Array(LAMPS).fill(0) }, lampTint: { value: new THREE.Vector3(0.36, 0.5, 0.8) } }; // lampTint: the colour of the last one
const LAMP = `
uniform vec3 lampAt[${LAMPS}], lampTo[${LAMPS}];
uniform float lampPower[${LAMPS}];
uniform vec3 lampTint;
varying vec3 vBaked, vWorld, vFacing;
vec3 lampLight() {
  vec3 sum = vec3(0.0), n = normalize(vFacing);
  for (int i = 0; i < ${LAMPS}; i++) {
    if (lampPower[i] <= 0.0) continue;
    vec3 d = lampAt[i] - vWorld; float far = max(length(d), 0.6); d /= far;
    float cone = i == ${DOOR_LAMP} ? 0.55 : smoothstep(${Math.cos(T.crew.torch.angle).toFixed(4)}, ${Math.cos(T.crew.torch.angle * 0.45).toFixed(4)}, dot(-d, lampTo[i]));
    if (i != ${DOOR_LAMP}) cone += ${T.crew.torch.spill.toFixed(3)} / (1.0 + far); // …and what the walls throw back: whoever stands near it can be seen
    sum += (i == ${DOOR_LAMP} ? lampTint : vec3(1.0, 0.8, 0.52)) * lampPower[i] * cone * max(dot(n, d) * 0.85 + 0.15, 0.0) * pow(far, -1.4);
  }
  return sum;
}`;

// Teach a Lambert or Phong material to add the baked light and the lamps (× its own colour)
export function withBaked(mat) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, lamps);
    s.vertexShader = s.vertexShader.replace('void main() {', 'attribute vec3 baked;\nvarying vec3 vBaked, vWorld, vFacing;\nvoid main() {\n\tvBaked = baked;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n\tmat4 toWorld = modelMatrix;\n#ifdef USE_INSTANCING\n\ttoWorld = modelMatrix * instanceMatrix;\n#endif\n\tvWorld = (toWorld * vec4(transformed, 1.0)).xyz; vFacing = mat3(toWorld) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('void main() {', LAMP + '\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * (vBaked + lampLight());');
  };
  return mat;
}
