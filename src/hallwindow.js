import * as THREE from 'three';
import { T } from './tuning.js';
import { FLOORS } from './legend.js';
import { box, ring, skin, merge } from './props.js';

// The window of the hall beside the front door (docs/AKT-1.md ch. 2 and 8). An ordinary window: whole, with snow, the fence and the pale cold
// light of the night behind the glass. Two heavy curtains that can be drawn (flag curtains: 'shut'; anything else = open). The night outside is not a picture on the wall: the glass shows what lies at its own distance, so it moves as you
// walk past, as behind a real window. One draw call. Flag window_boarded (fear.js): scorched boards across it.
const GLASS = { x: [11 / 64, 53 / 64], y: [1, 2.7] }; // where the pane is on a wall tile (windowShape in textures.js), metres
export function hallWindow(map, F, material, bake, group) {
  const tiles = map.find('O').filter((t) => map.styleAt(t.f, t.x, t.z - 1) === 'hall'), panes = [];
  if (!tiles.length) return { update() {}, drapes() {}, pull() {}, edges: [0, 0] };
  const Y = FLOORS[tiles[0].f].y, z = tiles[0].z - 0.012, HOLE = tiles[0].x + 9; // the hole in the fence is where one can see it through the gaps between the boards, towards the front door
  for (const t of tiles) { const w = GLASS.x[1] - GLASS.x[0], h = GLASS.y[1] - GLASS.y[0]; panes.push(new THREE.PlaneGeometry(w, h).rotateY(Math.PI).translate(t.x + 0.5, Y + GLASS.y[0] + h / 2, z)); }
  const glass = new THREE.Mesh(merge(panes), new THREE.ShaderMaterial({
    uniforms: { time: { value: 0 }, wired: { value: 0 } },
    vertexShader: 'varying vec3 vP; varying vec2 vU; void main() { vP = position; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float time, wired; varying vec3 vP; varying vec2 vU;
float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
void main() {
  vec3 d = normalize(vP - cameraPosition); d.z = max(d.z, 0.02);
  const vec3 sign = vec3(0.5, 0.64, 0.92) * ${T.hall.window.night.toFixed(3)}; // the light of the night: the snow throws it back
  float up = d.y / d.z;
  vec3 c = mix(vec3(0.02, 0.025, 0.042), vec3(0.006, 0.009, 0.02), smoothstep(0.0, 0.7, up)); // the clouds over the town, the dark above them
  c += sign * 0.05 * exp(-max(up, 0.0) * 3.0);
  // the blocks of flats beyond the fence: a black edge, two windows still lit
  vec3 far = vP + d * (60.0 / d.z); float roof = 7.0 + 5.0 * step(0.5, fract(far.x * 0.018 + 0.2)) + 3.0 * step(0.6, fract(far.x * 0.043));
  if (far.y < roof) { c = vec3(0.012, 0.014, 0.022) + sign * 0.006; vec2 w = floor(far.xy * vec2(0.4, 0.36)); if (hash(w) > 0.965 && fract(far.x * 0.4) < 0.55 && fract(far.y * 0.36) < 0.5) c = vec3(0.4, 0.25, 0.1); }
  // the snow on the ground, paler in the open before the front door (to the left of here as seen from inside)
  float t = d.y < -0.001 ? (vP.y - ${(Y + 0.25).toFixed(2)}) / -d.y : 1e4; vec3 g = vP + d * t;
  if (g.z < ${(tiles[0].z + 60).toFixed(1)}) {
    float bump = sin(g.x * 1.3 + g.z * 0.7) * 0.5 + sin(g.z * 1.9 - g.x * 0.6) * 0.3 + sin(g.x * 4.1 + g.z * 3.3) * 0.2, glow = exp(-length(g.xz - vec2(31.5, 46.0)) * 0.11);
    c = vec3(0.042, 0.054, 0.085) * (0.85 + 0.22 * bump) + sign * glow * (0.62 + 0.2 * bump);
    c *= mix(1.0, 0.45, smoothstep(6.0, 40.0, g.z - 38.0));
  }
  // the fence: posts, a rail, the mesh as a grey veil
  float fz = 56.0 - vP.z; vec3 f = vP + d * (fz / d.z); float h = f.y - ${Y.toFixed(1)};
  if (h > 0.2 && h < 2.6) { float post = step(abs(fract(f.x / 2.5) - 0.5), 0.05), rail = step(abs(h - 2.42), 0.09) + step(abs(h - 1.3), 0.06), net = step(0.72, max(abs(sin((f.x + h) * 7.0)), abs(sin((f.x - h) * 7.0)))) * 0.3; vec3 steel = vec3(0.05, 0.056, 0.07) + sign * 0.07;
    vec2 q = (f.xy - vec2(${HOLE.toFixed(1)}, ${(Y + 1.35).toFixed(2)})) / vec2(2.2, 1.2); float r = length(q) + 0.07 * sin(atan(q.y, q.x) * 7.0); // the hole you came in by (entry B), closed with wire, round and round, criss-cross
    if (wired > 0.5 && r < 1.0) { float w = 0.0; for (int i = 0; i < 6; i++) { float a = float(i) * 1.13 + 0.4; w = max(w, smoothstep(0.075, 0.03, abs(dot(q, vec2(cos(a), sin(a))) - 0.34 * sin(float(i) * 2.7)))); } steel = steel * 2.4 + sign * 0.2; net = max(w, smoothstep(0.84, 0.95, r)); rail = post = 0.0; }
    c = mix(c, steel, clamp(max(post, rail) + net, 0.0, 1.0)); }
  // falling snow, four sheets of it one behind the other
  for (int i = 0; i < 4; i++) {
    float z = 0.7 + float(i * i) * 1.1, s = 3.2 - float(i) * 0.45; vec2 q = (vP + d * (z / d.z)).xy; q.y += time * (0.55 + 0.1 * float(i)); q.x += time * 0.16 + sin(time * 0.6 + q.y) * 0.08 + float(i) * 3.7;
    vec2 cell = floor(q * s); float n = hash(cell + float(i) * 19.0); vec2 e = fract(q * s) - 0.5 - (vec2(n, fract(n * 47.0)) - 0.5) * 0.7;
    if (n < ${(0.55 * T.hall.window.snow).toFixed(3)}) c += (vec3(0.2, 0.23, 0.3) + sign * 0.22) * smoothstep(0.012 * s + 0.055, 0.01, length(e)) * (1.0 - 0.16 * float(i));
  }
  // the pane: frost in its corners, the bars, a cold edge
  vec2 b = min(vU, 1.0 - vU); float frost = smoothstep(0.2, 0.0, min(b.x, b.y * 1.6)) * (0.35 + 0.65 * hash(floor(vU * vec2(42.0, 82.0))));
  c = mix(c, vec3(0.13, 0.16, 0.22) + sign * 0.03, frost * 0.55);
  float bar = step(abs(vU.x - 0.5), 0.03) + step(abs(vU.y - 0.6), 0.016) + step(b.x, 0.022) + step(b.y, 0.012);
  c = mix(c, vec3(0.018, 0.012, 0.009), clamp(bar, 0.0, 1.0));
  gl_FragColor = vec4(c * exp(-pow(length(vP - cameraPosition) * 0.05, 2.0)), 1.0);
}` }));
  // scorched boards, nailed on from the inside
  const x0 = tiles[0].x, w = tiles.length, wood = [[1.12, 0.05], [1.45, -0.04], [1.8, 0.07], [2.12, -0.02], [2.46, 0.05]].map(([y, a], i) => box(w - 0.06 - (i % 2) * 0.14, 0.27, 0.035, F.darkWood, { x: x0 + w / 2 + (i % 2 ? 0.05 : -0.04), y: Y + y, z: z - 0.05 - (i % 2) * 0.02, rz: a }, ['#a08a72', '#76675a', '#8f7d6a', '#6a5d52', '#97836e'][i]));
  wood.push(box(0.42, 1.82, 0.03, F.darkWood, { x: x0 + w / 2, y: Y + 1.83, z: z - 0.025 }, '#5c5148')); // upright, over the strip of wall between the two panes: they are nailed to it, too
  for (const [i, [y, a]] of [[1.12, 0.05], [1.45, -0.04], [1.8, 0.07], [2.12, -0.02], [2.46, 0.05]].entries()) for (const s of [-1, 1]) for (const d of [-0.06, 0.05]) { const x = s * (w / 2 - 0.12); wood.push(box(0.03, 0.03, 0.02, F.metal, { x: x0 + w / 2 + x, y: Y + y + d + x * a, z: z - 0.075 - (i % 2) * 0.02 }, 1.6)); } // the heads of the nails
  const boards = new THREE.Mesh(bake.geometry(merge(wood)), material); boards.visible = false;
  // two curtains on rings, drawn together in the middle or gathered at the sides: one cloth, squeezed along the rod; the folds stay as deep
  const CLOTH = { shut: w / 2 + 0.51, open: 0.7 }, ends = [x0 - 0.45, x0 + w + 0.45], n = 60, zc = tiles[0].z - 0.165;
  const curtains = [1, -1].map((side, i) => {
    const g = new THREE.PlaneGeometry(CLOTH.shut, 2.95, n, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / CLOTH.shut; p.setZ(k, 0.045 * Math.sin(u * 44) * (0.75 + 0.25 * Math.cos(u * (13 + i * 5)))); } g.computeVertexNormals();
    const parts = [g, g.clone().rotateY(Math.PI)].map((q) => skin(q, F.curtain)); for (let k = 0; k < 8; k++) parts.push(ring(0.05, 0.009, F.gold, { x: ((k + 0.5) / 8 - 0.5) * CLOTH.shut, y: 1.5, ry: Math.PI / 2 }));
    const at = [ends[i], Y + 1.625, zc], m = new THREE.Mesh(bake.geometry(merge(parts).translate(at[0] + (side * CLOTH.shut) / 2, at[1], at[2])).translate(...at.map((v) => -v)), material); m.position.set(...at); return m;
  }), drawn = [1, 1];
  const width = (k) => CLOTH.shut + (CLOTH.open - CLOTH.shut) * k;
  group.add(glass, boards, ...curtains);
  let t = 0;
  return {
    get boarded() { return boards.visible; }, get drawn() { return [...drawn]; },
    drapes(i, k, sway = 0) { drawn[i] = k; curtains[i].scale.x = width(k) / CLOTH.shut; curtains[i].rotation.z = sway; }, // k: 0 shut … 1 open
    get edges() { return ends.map((x, i) => x + [1, -1][i] * width(drawn[i])); }, // where the hand takes hold of them
    pull(z) { boards.position.z = -z; }, // somebody hangs on them
    update(dt, boarded, wired) {
      boards.visible = !!boarded; glass.material.uniforms.wired.value = boarded && wired ? 1 : 0; t += dt;
      glass.material.uniforms.time.value = t;
    },
  };
}
