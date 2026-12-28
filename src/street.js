import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { box } from './props.js';
import { makeStreet, at, along, walkable, ROAD, FENCE, DOORS, LAMPS, LIT, WATCHER } from './streetmaker.js';
import { makeFigure, figureMap, beamGeometry, beamMaterial } from './figure.js';
import { cast } from './cast.js';
import { GROUND } from './legend.js';
import { createFire } from './lighter.js';
import { createArms } from './arms.js';
import { createFence, LANDED } from './fence.js';
import { run } from './loader.js';
import { createBag, bagShape, bagOwner, till } from './bag.js';
import { cells } from './figuremaker.js';

// The prologue: the street and the fence (docs/ulica/ULICA-I-PLOT.md, docs/ETAP-ULICA.md). A small place of its own like the office: its own scene, built by
// enter() and thrown away by leave(); the hotel inside is not drawn meanwhile. The player walks (player.travel), the three of the crew walk along.
// Scenes (content/scenes.js) start at places on the road ({ trigger: { road: metres } }) and drive the rest with stage({ … }) and act('name'), like the office.
//   where: 'road' → 'side' (outside the fence, on the east: B and C) → 'grounds' (inside, up to the front door)
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), step = ([a, b], v) => ease(clamp((v - a) / (b - a), 0, 1)), rnd = (a, b) => a + Math.random() * (b - a);
const REST = -0.36, CORNER = { x: 60.4, z: 47 }, PUFFS = 28, HALL = [69, 80], BURNT = { x: 21, y: 8, z: 10 };

export function createStreet({ camera, renderer, audio, player, prepare, flags, talk, busy, scene, dark, checkpoint = () => {} }) {
  const S = T.street;
  let made = null, o = null, time = 0, jobs = 0; // jobs: a number for each visit, so that nothing planned during one happens in the next
  const plan = (seconds, fn) => { const j = jobs; later(seconds, () => { if (o && j === jobs) fn(); }); };
  const crewIds = () => { const c = cast(flags()); return ['ewa', 'magda', 'tomek', 'zbyszek'].filter((id) => Object.values(c).includes(id)); };
  const opener = () => ['magda', 'tomek'].find((id) => crewIds().includes(id)), cutter = () => ['zbyszek', 'tomek'].find((id) => crewIds().includes(id));

  // ---------- where one can walk: the map the player's own rules ask (player.js) ----------
  const open = (x, z, w = o?.s.where) => (w === 'side' ? x >= 68 && x < 71 && z >= 20 && z < 45 : walkable(x, z, w === 'grounds'));
  const floor = () => (o?.s.where === 'road' ? 0 : 0.2);
  const map = {
    heightAt: (f, tx, tz) => (open(tx, tz) ? floor() : null),
    reach: (from, tx, tz) => (open(tx, tz) ? { f: GROUND, y: floor() } : null),
    near({ x, z }) { let best = null, d0 = Infinity; for (let tz = -1; tz < 67; tz++) for (let tx = -36; tx < 72; tx++) if (open(tx, tz)) { const d = Math.hypot(tx + 0.5 - x, tz + 0.5 - z); if (d < d0) { d0 = d; best = { x: tx + 0.5, y: floor(), z: tz + 0.5, f: GROUND }; } } return best; },
    get hall() { return map.near(at(0.5)); },
    get pace() { return o?.s.where === 'grounds' ? S.fence.pace : 1; }, // where one must not be, one walks faster
  };

  function* build() {
    const k = yield* makeStreet(), scene = new THREE.Scene(), { own, mat, geo, C } = k;
    scene.background = new THREE.Color(S.fog.from[0]); scene.fog = new THREE.FogExp2(S.fog.from[0], S.fog.from[1]);
    const sky = new THREE.HemisphereLight(0x8f9fbd, 0x5a5f6c, S.light.sky), moon = new THREE.DirectionalLight(0x9db2de, S.light.moon); moon.position.set(-0.5, 1, 0.75);
    scene.add(sky, moon, k.group, k.hotel.group);
    const add = (m, still = true) => { m.matrixAutoUpdate = !still; m.updateMatrix(); scene.add(m); return m; }, basic = (p) => mat(new THREE.MeshBasicMaterial(p));

    yield;
    // ---------- falling snow: one cloud of points that goes along with you ----------
    const N = S.snow.flakes, seeds = new Float32Array(N * 3).map(() => Math.random()), sg = geo(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.BufferAttribute(seeds, 3));
    const snow = new THREE.Points(sg, mat(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...k.uniforms, time: { value: 0 }, eye: { value: V(0, 0, 0) }, size: { value: 1 } },
      vertexShader: `uniform float time, size; uniform vec3 eye; varying vec4 vC; ${LIT}
void main() { vec3 room = vec3(${S.snow.box.toFixed(1)}, 9.0, ${S.snow.box.toFixed(1)}), p = position * room; float own = fract(position.x * 37.0);
p.y -= time * ${S.snow.fall.toFixed(2)} * (0.7 + 0.6 * own); p.x += time * ${S.snow.wind.toFixed(2)} + sin(time * 0.9 + position.z * 60.0) * 0.18; p.z += sin(time * 0.7 + position.y * 50.0) * 0.15;
vec3 mid = vec3(eye.x, 4.2, eye.z); p = mod(p - mid + room * 0.5, room) - room * 0.5 + mid;
vec4 v = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = clamp(size * (0.6 + 0.8 * own) / -v.z, 1.0, 3.0);
vec3 c = vec3(0.62, 0.7, 0.85) * ${S.snow.dark.toFixed(2)} + lampLight(p, vec3(0.0, 1.0, 0.0), 1.0) * 0.9; float far = 1.0 - smoothstep(0.32, 0.5, length((p - eye).xz) / room.x);
vC = vec4(c, far * clamp(0.35 + dot(c, vec3(0.5)), 0.0, 1.0) * smoothstep(0.35, 0.9, -v.z)); }`,
      fragmentShader: `varying vec4 vC; void main() { if (vC.a < 0.02) discard; gl_FragColor = vC; }` })));
    snow.frustumCulled = false; add(snow);

    // ---------- everything that glows or steams: lamps, candles, torches, breath. One cloud of soft round points ----------
    const M = 90, gg = geo(new THREE.BufferGeometry()); for (const [n, c] of [['position', 3], ['color', 3], ['wide', 1]]) gg.setAttribute(n, new THREE.BufferAttribute(new Float32Array(M * c), c).setUsage(THREE.DynamicDrawUsage));
    const glows = new THREE.Points(gg, mat(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: k.S.halo }, size: { value: 1 } },
      vertexShader: `attribute vec3 color; attribute float wide; uniform float size; varying vec3 vC; void main() { vec4 v = viewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_PointSize = min(500.0, wide * size / -v.z); vec2 e = abs(gl_Position.xy / gl_Position.w); vC = color * (1.0 - smoothstep(0.86, 1.0, max(e.x, e.y))); }`, // a point goes out at once when its middle leaves the picture: fade before that
      fragmentShader: `uniform sampler2D map; varying vec3 vC; void main() { gl_FragColor = vec4(vC * texture2D(map, gl_PointCoord).a, 1.0); }` })));
    glows.frustumCulled = false; glows.renderOrder = 3; add(glows);
    // the pale light of the night on the clouds, always behind the hotel as you see it: the hotel stands black against it. And the light round the letter
    const wide = [S.sign.color, S.sky.color].map((color) => { const m = new THREE.Sprite(mat(new THREE.SpriteMaterial({ map: k.S.halo, color, transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }))); m.visible = false; return add(m, false); });
    wide[0].position.set(30.3, 20.3, 41.6); wide[0].scale.setScalar(9); wide[1].scale.set(...S.sky.size, 1);

    yield;
    // ---------- the window: the only light in the block ahead. Somebody stands in it, turned towards the hotel ----------
    const w = WATCHER, f = w.z, WW = 2.3, WH = 1.75, y0 = w.y - 0.05, wall = (W, H, x, y) => box(W, H, 0.16, C.panel, { x: w.x + x, y, z: f + 0.08 }, 0.95), rail = (W, H, x, y) => box(W, H, 0.1, C.white, { x: w.x + x, y, z: f }, '#b9b4a8');
    const frame = k.mesh([wall(3, 2.7 / 2 - WH / 2 + 0.05, 0, y0 + WH / 2 + 0.235), wall(3, 2.7 / 2 - WH / 2 + 0.05, 0, y0 - WH / 2 - 0.235), wall(0.36, 2.7, -1.33, w.y - 0.05), wall(0.36, 2.7, 1.33, w.y - 0.05), rail(WW + 0.1, 0.08, 0, y0 + WH / 2), rail(WW + 0.1, 0.08, 0, y0 - WH / 2), rail(0.07, WH, -WW / 2, y0), rail(0.07, WH, WW / 2, y0), rail(0.05, WH, 0.42, y0), box(WW + 0.3, 0.07, 0.3, C.snow, { x: w.x, y: y0 - WH / 2 - 0.07, z: f - 0.08 })]);
    const back = new THREE.Mesh(geo(new THREE.PlaneGeometry(3, 2.6)), basic({ color: 0xd89a4c })); back.position.set(w.x, w.y, f + 1.4); back.rotation.y = Math.PI;
    const who = new THREE.Shape(); // head and shoulders from the side, the nose to the east (from the street: to the left)
    [[-0.17, -0.9], [-0.2, -0.3], [-0.19, 0.12], [-0.13, 0.24], [-0.075, 0.3], [-0.085, 0.36], [-0.12, 0.45], [-0.11, 0.56], [-0.05, 0.63], [0.03, 0.64], [0.085, 0.59], [0.1, 0.52], [0.098, 0.485], [0.128, 0.445], [0.1, 0.43], [0.106, 0.4], [0.098, 0.385], [0.1, 0.35], [0.05, 0.33], [0.055, 0.26], [0.13, 0.17], [0.17, 0], [0.17, -0.4], [0.16, -0.9]].forEach(([x, y], i) => who[i ? 'lineTo' : 'moveTo'](x, y));
    const person = new THREE.Mesh(geo(new THREE.ShapeGeometry(who)), basic({ color: 0x120b08, side: THREE.DoubleSide })); person.position.set(w.x + 0.12, w.y + 0.06, f + 0.5); person.scale.set(1.08, 1.08, 1);
    const cg = geo(new THREE.PlaneGeometry(1, WH + 0.1, 12, 1)), cc = new Float32Array(cg.attributes.position.count * 3); for (let i = 0; i < cc.length / 3; i++) { const v = 0.62 + 0.38 * Math.sin(cg.attributes.position.getX(i) * 40); cc.set([v, v * 0.86, v * 0.7], i * 3); } cg.setAttribute('color', new THREE.BufferAttribute(cc, 3));
    const curtain = new THREE.Mesh(cg, basic({ color: 0x8a5a34, vertexColors: true, side: THREE.DoubleSide })); curtain.position.set(w.x, y0, f + 0.22);
    add(frame); add(back); add(person); add(curtain, false);

    yield;
    // ---------- on the wind: the torn tapes of the police ----------
    const SEG = 14, TAPES = [[[29.9, 1.75, 56.16], [33.1, 1.55, 56.16], 0.34], [[33.25, 1.9, 56.15], null, 2.6], [[23.2, 1.5, 56.12], [29.7, 1.2, 56.12], 0.5], [[20.1, 1.3, 56.12], null, 1.7]];
    const tg = geo(new THREE.BufferGeometry()), tn = TAPES.length * SEG * 6; for (const [n, c] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['baked', 3]]) tg.setAttribute(n, new THREE.BufferAttribute(new Float32Array(tn * c).fill(n === 'color' ? 1 : n === 'baked' ? 0.12 : 0), c));
    for (let i = 0; i < tn; i++) { const q = i % 6, u = q === 1 || q === 2 || q === 4 ? 1 : 0, v = q === 0 || q === 1 || q === 3 ? 1 : 0; tg.attributes.uv.setXY(i, mix(C.tape.u0, C.tape.u1, u), mix(C.tape.v0, C.tape.v1, v)); tg.attributes.normal.setXYZ(i, 0, 0.3, 0.95); }
    const cloth = k.solid.clone(); cloth.side = THREE.DoubleSide; cloth.onBeforeCompile = k.solid.onBeforeCompile; cloth.customProgramCacheKey = k.solid.customProgramCacheKey; mat(cloth);
    const tapes = new THREE.Mesh(tg, cloth); tapes.frustumCulled = false; add(tapes);

    yield;
    // ---------- the crew ----------
    const people = mat(new THREE.MeshLambertMaterial({ map: yield* figureMap(), vertexColors: true }));
    people.onBeforeCompile = (s) => { Object.assign(s.uniforms, k.uniforms); s.vertexShader = s.vertexShader.replace('void main() {', `varying vec3 vLit; ${LIT}\nvoid main() {`).replace('#include <project_vertex>', '#include <project_vertex>\n\tvLit = lampLight((modelMatrix * vec4(transformed, 1.0)).xyz, normalize(mat3(modelMatrix) * objectNormal), 0.12);'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vLit;\nvoid main() {').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance += diffuseColor.rgb * vLit;'); };
    people.customProgramCacheKey = () => 'street people';
    const beams = new THREE.InstancedMesh(geo(beamGeometry(T.crew.beam)), mat(beamMaterial()), 3), shade = new THREE.InstancedMesh(geo(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2)), basic({ color: 0x020306, map: k.S.halo, transparent: true, opacity: 1, depthWrite: false }), 3);
    const cloth2 = mat(people.clone()); cloth2.onBeforeCompile = people.onBeforeCompile; cloth2.customProgramCacheKey = people.customProgramCacheKey; // the same for things without bones
    const [mine, mine2] = [people, cloth2].map((m) => { const x = mat(m.clone()); x.onBeforeCompile = people.onBeforeCompile; x.customProgramCacheKey = people.customProgramCacheKey; return x; }); // your own arms: so close to your own torch that they would be white
    const arms = yield* createArms({ scene, material: mine, cloth: mine2, own });
    const fire = yield* createFire({ scene, cloth: cloth2, uniforms: k.uniforms, own, player, audio, allowed, puff, arms }); yield;
    const bagMesh = new THREE.Mesh(bagShape(cells().canvas, cells().white), cloth2); bagMesh.frustumCulled = false; bagMesh.visible = false; own.push(bagMesh.geometry); scene.add(bagMesh);
    const bag = createBag(bagMesh, { sound: (what, p) => audio.street.bag(p) });
    const fence = yield* createFence({ scene, k, cloth: cloth2, own, arms, player, audio, puff, bag }); fence.marks(null);
    own.push(beams, shade); beams.frustumCulled = shade.frustumCulled = false; beams.visible = false; shade.renderOrder = 1; scene.add(beams, shade);
    return { k, scene, sky, moon, snow, glows, wide, back, person, curtain, tapes, TAPES, SEG, people, beams, shade, fire, fence, arms, bag, giving: false, dim: [mine, mine2], crew: [], own, WW,
      s: { where: 'road', window: 0, quiet: 0, torches: false, gather: false, entry: null, gone: false, way: 0, best: 0, sign: 0, corner: false, puff: [], slow: 1 } };
  }

  function scrap(p) { p.crew.forEach((c) => c.fig.dispose()); new Set(p.own).forEach((x) => x.dispose()); p.sky.dispose(); p.moon.dispose(); renderer.renderLists.dispose(); }

  // ---------- the three who come along ----------
  function hire() {
    for (const c of o.crew) c.fig.dispose();
    o.crew = crewIds().map((id, i) => { const fig = makeFigure(id, o.people); o.scene.add(fig.mesh); return { id, i, fig, x: 0, z: 0, yaw: 0, v: 0, gait: 0, walked: Math.random() * 2, stepAt: 0, hy: 0, hp: 0, glance: rnd(1, 5), look: null, talk: 0, breath: rnd(0, 3), y: 0, up: 0, busy: null, goal: null, hands: null, feet: null, fist: false, low: 0, bow: 0, push: 0, nod: 0, torch: true, zone: null, free: false, going: false, run: false, vx: 0, vz: 0, ay: 0, ap: REST, aim: null, limp: 0, torn: false }; });
  }
  const LETTER = V(30.3, 20.3, 41), GATHER = [{ x: 30.4, z: 59.8, face: { x: 31.5, z: 52 } }, { x: 23.9, z: 57.9, face: { x: 27, z: 56.6 } }, { x: 28.9, z: 62.2, face: { x: 30, z: 54 } }]; // at the gate: a loose group round you, nobody before the gate or the candles
  const slots = () => { // where each of them wants to be: around you on the road, by the gate, on the way to the front door
    const p = player.state, s = o.s, A = S.crew;
    if (s.where === 'side') { const W = o.fence.places(s.entry), first = byId(s.worker) || o.crew[0], list = [first, ...o.crew.filter((c) => c !== first)]; return o.crew.map((c) => W[list.indexOf(c)]); }
    if (s.where === 'grounds') return o.crew.map((c, i) => { if (c.x > 58.5 && c.z < 46.35 && p.x < 60.5) return CORNER; /* you are round the corner of the hotel: they go round it too, not along its wall */ const n = i - 1, ahead = [2.4, 3.4, 1.6][i], to = heading(), far = DOORS.x !== to.x, dx = to.x - p.x, dz = (far ? to.z : 45) - p.z, d = Math.hypot(dx, dz) || 1, k = far ? ahead : Math.min(ahead, Math.max(0, d - 2)); let t = { x: p.x + (dx / d) * k + (dz / d) * (n || 0.9) * -1.5, z: p.z + (dz / d) * k + (dx / d) * (n || 0.9) * 1.5 }; if (p.x < 57) t.z = Math.max(46.7, t.z); if (!allowed(t.x, t.z)) t = map.near(t); const e = [{ x: 28.9, z: 47.1 }, { x: 34.3, z: 47 }, { x: 35.6, z: 48.3 }][i], m = far ? 0 : step([-9, -5], -d); return m ? { x: mix(t.x, e.x, m), z: mix(t.z, e.z, m), face: m === 1 ? { x: DOORS.x, z: 43 } : null } : t; });
    // gone back a little: they stand and wait; further: they come after you. From the hundredth metre each moves over, at their own time, from the place beside you to a place at the gate
    const q = along(p.x, p.z), way = Math.max(q.s, Math.min(s.best, q.s + A.wait)), first = goer(), left = o.crew.filter((c) => c !== first).pop(); // whoever walks on your left stays on your left: nobody crosses in front of you
    return o.crew.map((c, i) => { let l = q.l + A.side[i]; if (Math.abs(l) > 4.3) l = q.l - A.side[i] * 0.95; const w = at(Math.min(ROAD.gate - 2.6, way + A.ahead[i]), clamp(l, -4.3, 4.3)), g = c === first ? 0 : c === left ? 1 : 2, k = s.gather ? 1 : step(A.gate[g], way), to = GATHER[g]; return k ? { x: mix(w.x, to.x, k), z: mix(w.z, to.z, k), face: k === 1 ? to.face : null } : w; });
  };
  // on the grounds: along the side of the hotel, round its corner, then to the door (from the gate straight to the door)
  const limps = (c) => c.torn || (flags().entry === 'A' && flags().hurt === c.id && o.s.where === 'grounds'); // the ankle torn open on the wire
  const heading = () => { const p = player.state; return p.x > 58.5 && p.z < 46.35 ? CORNER : p.x > 36 && p.z < 52 ? { x: 33, z: 46.5 } : { x: DOORS.x, z: DOORS.z }; };
  const goer = () => ['magda', 'ewa', 'tomek'].map(byId).find(Boolean) || o.crew[0]; // whoever would go over the gate first (flag hurt) stands closest to it
  const allowed = (x, z, zone) => open(Math.floor(x), Math.floor(z), zone || o.s.where);

  function walk(dt) {
    const p = player.state, s = o.s, A = S.crew, want = slots(), said = talk(), own = s.leaving ? 0 : Math.hypot(p.vx, p.vz), gate = s.where === 'road' && s.way > Math.min(...A.gate.map((g) => g[0]));
    const speaker = said && o.crew.find((c) => c.id === said.who);
    o.crew.forEach((c, i) => {
      const w = c.goal || (s.where === 'grounds' && c.zone && c.zone !== 'grounds' ? { x: c.x, z: c.z, face: c.face || p } : want[i]), ox = c.x, oz = c.z; let dx = w.x - c.x, dz = w.z - c.z, d = Math.hypot(dx, dz);
      // each starts and stops at their own moment, gathers speed and slows down softly. A run only when you run or somebody is really far behind, never at the gate
      if (d < 0.14) c.going = false; else if (d > (c.goal ? 0.14 : A.start[i])) c.going = true;
      c.run = !gate && !c.free && (own > A.pace || (s.where === 'road' && d > (c.run ? 2 : A.behind)));
      const top = (limps(c) ? 0.85 : 1) * (c.run ? Math.max(Math.min(A.run * (d > A.behind ? 1.3 : 1), own * 1.25), A.jog) : (gate ? own > A.pace : d > 1.5) ? A.brisk : A.walk), aim = c.busy || !c.going ? 0 : Math.min(top, Math.sqrt(2 * A.brake * Math.max(0, d - 0.08)) + 0.06) * (1 - 0.45 * o.fence.ducks(c));
      const tx = d > 0.01 ? (dx / d) * aim - c.vx : -c.vx, tz = d > 0.01 ? (dz / d) * aim - c.vz : -c.vz, need = Math.hypot(tx, tz), give = Math.min(1, ((aim < c.v ? A.brake * 1.6 : A.gain) * dt) / (need || 1)); // also a turn takes its time
      c.vx += tx * give; c.vz += tz * give; c.v = Math.hypot(c.vx, c.vz);
      if (!c.busy) { c.x += c.vx * dt; c.z += c.vz * dt; }
      // nobody walks into anybody
      const push = (x, z, room, k) => { let ax = c.x - x, az = c.z - z, a = Math.hypot(ax, az); if (a >= room) return; if (a < 0.01) { ax = 0.01; az = i - 1 || 0.5; a = Math.hypot(ax, az); } const m = (room - a) * k; c.x += (ax / a) * m; c.z += (az / a) * m; };
      if (!c.busy) { if (!c.free) for (const b of o.crew) if (b !== c) push(b.x, b.z, A.apart, Math.min(1, dt * 6)); if (!c.goal) push(p.x, p.z, A.room, Math.min(1, dt * 7)); const gx = c.x - ox, gz = c.z - oz, most = Math.max(c.v, A.walk) * dt, k = Math.min(1, most / (Math.hypot(gx, gz) || 1)); c.x = ox + gx * k; c.z = oz + gz * k; /* making room is no faster than a walk */ push(p.x, p.z, 0.62, 1); }
      if (!c.busy && !c.free && !allowed(c.x, c.z, c.zone) && allowed(ox, oz, c.zone)) { if (allowed(ox, c.z, c.zone)) c.x = ox; else if (allowed(c.x, oz, c.zone)) c.z = oz; else { c.x = ox; c.z = oz; } }
      const mx = c.x - ox, mz = c.z - oz, moved = Math.hypot(mx, mz), speed = dt ? moved / dt : 0;
      const own1 = c.busy === 'own'; // over the fence: fence.js moves and turns them
      if (!own1) { c.gait += (clamp(speed / 1.25, 0, 1.55) - c.gait) * Math.min(1, dt * 9); c.walked += moved; } else if (c.act !== 'mesh' && c.act !== 'gate') c.gait *= 1 - Math.min(1, dt * 9);
      if (own1) ;
      else if (speed > 0.35) c.yaw += wrap(Math.atan2(-mx, -mz) - c.yaw) * Math.min(1, dt * A.turn);
      else { const f = c.face || w.face || (speaker && speaker !== c && c.i !== 1 ? speaker : null), a = f ? Math.atan2(c.x - f.x, c.z - f.z) : c.yaw; c.yaw += clamp(wrap(a - c.yaw), -1, 1) * Math.min(1, dt * 2.2); }
      if (!own1) { const y = (c.zone || s.where) !== 'road' ? 0.2 : Math.abs(along(c.x, c.z).l) > 3.3 ? 0.05 : 0, duck = c.free ? o.fence.ducks(c) : 0; c.y += (y - c.y) * (dt ? Math.min(1, dt * 10) : 1); if (duck || c.ducked) { c.low = 0.3 * duck; c.bow = 0.8 * duck; c.ducked = duck > 0; } }
      if ((c.stepAt += moved) > c.fig.stride) { c.stepAt = 0; if (dt) audio.street.step({ x: c.x, y: c.y, z: c.z }, speed > 1.9); }
      // the head: to whoever speaks; the one who speaks to you or to the others; otherwise now and then around, to the candles, to the hotel
      let look = c.look;
      if (c.busy === 'own') ; // busy with the fence: the eyes stay on the hands
      else if (said) look = c === speaker ? (said.to ?? 'you') : speaker || (said.who === 'nowak' ? 'you' : null);
      else if ((c.glance -= dt) <= 0) { c.glance = rnd(...A.glance); c.around = c.around || s.quiet > 0 ? null : Math.random() < 0.45 ? 'you' : o.crew[(i + 1) % o.crew.length]; }
      if (!said && !look && c.busy !== 'own') look = s.where === 'road' && s.way > HALL[0] && s.way < HALL[1] ? BURNT : c.around; // the burnt hall comes out of the fog: all of them look that way
      if (s.aim && c.busy !== 'own' && (said || c.aim)) look = s.aim; // eyes go where the light goes
      const to = look === 'you' ? { x: p.x, y: p.y + T.eyeHeight, z: p.z } : look?.fig ? { x: look.x, y: look.y + look.fig.height * 0.9, z: look.z } : look, hx = to ? to.x - c.x : 0, hz = to ? to.z - c.z : 0;
      let hy = to ? wrap(Math.atan2(-hx, -hz) - c.yaw) : 0, hp = to ? Math.atan2(to.y - c.y - c.fig.height * 0.9, Math.hypot(hx, hz)) : -0.06; if (Math.abs(hy) > 2) { hy = Math.sign(hy) * 0.9; hp = 0; }
      const e = Math.min(1, dt * 4.5); c.hy += (hy - c.hy) * e; c.hp += (hp - c.nod - c.hp) * e;
      { const q = Math.min(1, dt * 7), A1 = c.aim, h = A1 && Math.hypot(A1.x - c.x, A1.z - c.z); c.ay += ((A1 ? clamp(wrap(Math.atan2(c.x - A1.x, c.z - A1.z) - c.yaw), -0.8, 0.8) + Math.sin(time * 1.7) * 0.02 : 0) - c.ay) * q; c.ap += ((A1 ? Math.atan2(A1.y - c.y - 1.05, h) : REST) - c.ap) * q; } // the torch
      const loud = c === speaker ? Math.max(0, Math.sin(time * 13 + i) * 0.55 + Math.sin(time * 7.3) * 0.45 + 0.15) * (Math.sin(time * 2.1 + i) > -0.75 ? 1 : 0) : 0; c.talk += (loud - c.talk) * Math.min(1, dt * 22);
      // breath in the frost: more of it from the one who speaks
      if ((c.breath -= dt * (c === speaker ? 3.4 : 1)) <= 0) { c.breath = rnd(2.6, 3.8); puff(c.fig.mouthAt(tmp), Math.sin(c.yaw + c.hy), Math.cos(c.yaw + c.hy), c === speaker ? 0.75 : 1); }
      put(c);
    });
    o.shade.instanceMatrix.needsUpdate = true;
  }
  const tmp = V(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), one = V(1, 1, 1), NONE = V(1, 1, 1).setScalar(0.001);
  function put(c) {
    c.fig.mesh.position.set(c.x, c.y + (c.up || 0), c.z); c.fig.mesh.rotation.y = c.yaw;
    c.fig.pose({ walked: c.walked, gait: c.gait, yaw: c.hy, pitch: c.hp, talk: c.talk, torch: o.s.torches && c.torch, aim: c.ap, limp: c.limp || (limps(c) ? 1 : 0), torn: limps(c), hands: c.hands, feet: c.feet, low: c.low, bow: c.bow, push: c.push, fist: c.fist, load: c.load, t: time + c.i * 2 });
    o.shade.setMatrixAt(c.i, m4.makeTranslation(c.x, c.y + 0.05, c.z));
    if (o.s.torches) { c.fig.mesh.updateMatrixWorld(); c.fig.handAt(tmp); o.beams.setMatrixAt(c.i, m4.compose(tmp, q4.setFromEuler(eul.set(c.ap - REST, c.yaw + c.ay, 0)), c.torch ? one : NONE)); o.beams.instanceMatrix.needsUpdate = true; }
  }
  function puff(p, sx, cz, k = 1, life = 1.7, fall) { // fall = snow or dust that comes down (m/s), not breath
    const P = o.s.puff; if (P.length >= PUFFS) P.shift(); P.push({ x: p.x - sx * 0.08, y: p.y, z: p.z - cz * 0.08, vx: -sx * 0.32, vz: -cz * 0.32, t: 0, k, life, fall }); }
  const settle = () => { o.s.aim = null; slots().forEach((w, i) => { const c = o.crew[i]; if (o.s.where !== 'side' && !allowed(w.x, w.z)) Object.assign(w, map.near(w)); c.y = o.s.where === 'road' ? 0 : 0.2; c.x = w.x; c.z = w.z; const f = w.face || (o.s.where === 'road' ? at(along(w.x, w.z).s + 3, along(w.x, w.z).l) : DOORS); c.yaw = Math.atan2(c.x - f.x, c.z - f.z); Object.assign(c, { v: 0, vx: 0, vz: 0, gait: 0, busy: null, up: 0, look: null, face: null, goal: null, hands: null, feet: null, fist: false, low: 0, bow: 0, push: 0, nod: 0, going: false, run: false, zone: null, free: false, torch: true, load: null, aim: null, limp: 0, torn: false }); }); bagHome(); };
  // The bag: its owner carries it; the cigarette is in the left hand, so on the road it is the right one, later the torch is there. At the gate it stands in the snow
  const owner = () => byId(bagOwner(crewIds())), beside = (c) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); return { x: c.x + k * 0.34 - s * 0.2, y: c.y, z: c.z - s * 0.34 - k * 0.2, yaw: c.yaw + 0.25 }; };
  function bagHome() { const s = o.s, c = owner(); o.giving = false; o.bag.set(s.where === 'side' && (s.entry === 'B' || s.worker === c.id) ? { ...o.fence.spot(s.entry), y: 0.2 } : { c, side: s.where !== 'road' || s.torches ? 'L' : 'R' }); }
  function* fetch(c, side) { // back to where they have put it
    const b = o.bag.at; if (!b || b.c) return; const d = Math.hypot(c.x - b.x, c.z - b.z) || 1; if (d > 0.75) { c.goal = { x: b.x + ((c.x - b.x) / d) * 0.42, z: b.z + ((c.z - b.z) / d) * 0.42, face: b };
    yield* till(() => Math.hypot(c.x - c.goal.x, c.z - c.goal.z) < 0.2 && c.v < 0.2, 6); } yield* till(() => Math.abs(wrap(Math.atan2(c.x - b.x, c.z - b.z) - c.yaw)) < 0.4, 1); c.goal = null; yield* o.bag.take(c, side, Math.hypot(c.x - player.state.x, c.z - player.state.z) > 3.5 ? 0.6 : 1); // you are off already: quicker
  }

  function torches(on, sound = false) { const s = o.s; s.torches = on; o.beams.visible = on; player.light.intensity = on ? T.flashlight.intensity : 0; for (const m of o.dim) m.color.setScalar(on ? S.fence.dim : 1); if (sound) audio.street.click(null); }

  // ---------- what can happen ----------
  const asks = () => byId('zbyszek') || byId('magda'); // whoever has no fire of their own
  const byId = (id) => o.crew.find((c) => c.id === id);
  const ACTS = {
    // the lighter goes from hand to hand
    give() { const c = asks(); if (!c) return; o.giving = true; o.bag.go((function* () { c.face = player.state; if (o.bag.holder === c) yield* o.bag.put(c, beside(c)); o.giving = false; o.fire.give(c); })()); /* both hands free: the bag into the snow first */ o.crew.forEach((q) => { if (q !== c) q.face = c; }); }, // lighter.js
    letter() { const s = o.s; if (s.sign) return; s.sign = 1; s.signT = s.seen = 0; audio.street.buzz(true); const c = goer(); plan(1.1, () => { if (s.sign > 0) c.look = LETTER; }); }, // sign(); one of them looks up, without a word
    // the three ideas at the gate: whoever has it shines a torch at the place, and it stays there until you have chosen
    aim_top() { aim(['ewa', 'tomek'], V(31.5, 2.5, 56)); }, aim_mesh() { aim(['zbyszek', 'tomek'], V(24.2, 1.3, 56)); }, aim_rear() { aim(['magda', 'tomek'], V(43, 1.4, 56)); },
    torches() { if (o.s.torches) return; o.crew.forEach((q, i) => { q.look = null; plan(i * 0.45, () => audio.street.click(q)); }); plan(0.5, () => torches(true)); plan(1.5, () => audio.street.click(null)); },
    // the three ways in: fence.js
    caught() { const K = o.fence.KNEE; o.s.aim = K; for (const c of o.crew) if (c.id !== flags().hurt) c.aim = K; o.fence.acts.caught(); }, // every torch on the ankle
    over() { o.fence.shown(); unaim(); o.fence.acts.over(); },
    climb() { unaim(); const p = player.state; if (Math.hypot(p.x - 30.75, p.z - 59.1) > 15) { dark(1); plan(4, () => dark(0)); } /* chosen from far down the road: you are brought there (fence.js) in the dark */ o.fence.acts.climb(byId(flags().hurt) || o.crew[0]); },
    round() { unaim(); dark(1); for (let i = 0; i < 5; i++) { plan(S.fade * 0.5 + i * 0.36, () => audio.street.step(null)); for (const c of o.crew) plan(S.fade * 0.5 + i * 0.36 + 0.1 + c.i * 0.09, () => audio.street.step({ x: player.state.x + 1.5 - c.i, y: 0.2, z: player.state.z + 1.5 })); } }, // round the corner of the fence, in the dark
    ...Object.fromEntries(['land', 'cut', 'through', 'pick', 'unlock', 'go', 'push'].map((n) => [n, () => o.fence.acts[n]()])),
    laugh() { audio.street.laugh(o.crew.find((c) => c.id === ['magda', 'ewa', 'tomek'].find((id) => byId(id)))); },
  };
  const unaim = () => { o.s.aim = null; for (const c of o.crew) c.aim = null; };
  function aim(who, at) { const c = who.map(byId).find(Boolean); c.aim = c.face = at; o.s.aim = at; }
  function aimed(dt) { // …and its light there: the first lamp of the road is far behind and out of sight, so its place is free (streetmaker.js: LIT)
    if (o.fence.snag && o.s.gather && !o.s.aim) { o.s.aim = o.fence.snag; for (const c of o.crew) if (c.id !== flags().hurt) c.aim = o.s.aim; } // the leg on the wire
    const s = o.s, L = o.k.uniforms.lampAt.value[0], H = o.k.uniforms.lampHow.value[0]; if (!s.aim && !s.lampK) return; s.lamp0 ??= [L.clone(), H.clone()];
    s.lampK = clamp((s.lampK || 0) + (s.aim ? dt * 3 : -dt * 4), 0, 1); if (s.aim) (s.lampP ??= s.aim.clone()).lerp(s.aim, Math.min(1, dt * 6));
    if (s.lampK) { L.set(s.lampP.x, s.lampP.y, s.lampP.z + 0.9, S.aim * s.lampK * (s.lampP.y > 1 ? 1 : 0.35)); H.set(1, 0.86, 0.62, 0); } else { L.copy(s.lamp0[0]); H.copy(s.lamp0[1]); }
  }
  function where(w, entry = o.s.entry) { // to another part of the place; the player and the crew stand where it begins
    const s = o.s, F = o.fence; F.stop(); s.where = w; s.entry = entry;
    if (w === 'side') { s.worker = entry === 'B' ? cutter() : opener(); const c = F.WATCH[entry] || F.WATCH.B; player.teleport(c.x, c.z, c.yaw, c.pitch, GROUND); F.marks(null); }
    if (w === 'grounds') { const c = LANDED[entry] || LANDED.A; F.marks(entry); player.teleport(c.x, c.z, c.yaw, 0.06, GROUND); } // only when a cassette or a test jumps there: otherwise you have come in on your own feet
    settle();
  }

  const api = {
    get on() { return !!o; }, get scene() { return o?.scene; }, acts: ACTS, map,
    spots: { gate: V(31.8, 2.2, 56), door: V(DOORS.x, 1.5, DOORS.z) },
    get way() { return o ? o.s.way : 0; },
    get strayed() { return !!o && o.s.where === 'road' && o.s.way < S.stray; }, // gone back from the gate
    get task() { return o.s.where === 'road' && scene() === 'fence_gate' ? 'way_in' : 'street'; },
    get holding() { return !!o && (o.fire.holding || o.giving || o.fence.on); }, // you stand and may only look round
    get still() { return !o || (o.fence.acting ? o.fence.still : o.fire.still && !o.giving && o.s.sign <= 0 && (!o.s.gather || !o.bag.busy) && (!o.s.gather || o.crew.every((c) => c.busy || c.gait < 0.1))); }, // { gathered } in a scene waits for this: nobody walks (also when you stand on their place and they cannot get there)
    get finished() { return !!o?.s.gone; },
    // what the arrow points at (objectives.js): the corner, along the road, the gate, the front door
    get goal() { if (!o) return null; const s = o.s, h = heading(), [x, z] = s.where === 'grounds' ? [h.x, h.z] : s.where === 'side' ? [FENCE.x1, s.entry === 'C' ? 38 : 26.75] : s.way < ROAD.turn - 4 ? [ROAD.x, ROAD.z + 1] : s.way < ROAD.gate - 16 ? [player.state.x + 12, ROAD.z] : [FENCE.gate[0] + 1.7, FENCE.z1]; return { x, y: 1.4, z, f: GROUND }; },
    get left() { const p = player.state; return o.s.where === 'road' ? ROAD.gate + 20 - o.s.way : p.x > 58.5 && p.z < 46.35 ? 47 - p.z + 30 : Math.hypot(DOORS.x - p.x, DOORS.z - p.z); }, // metres to the front door, so that every step along the road counts as progress
    // may a talk that waits for this place on the road begin now?
    ready: (road, until = Infinity) => !!o && o.s.where === 'road' && o.s.best >= road && o.s.best < until && o.s.quiet <= 0 && !(o.s.window === 0 && o.s.best >= S.window.hold && o.s.best < ROAD.turn + 2), // close to the window everybody waits with the next talk until its light has gone out
    get state() { return o && { ...o.s, puff: undefined, fire: o.fire.state, sign: o.s.sign, light: player.light.intensity, crew: o.crew.map((c) => ({ id: c.id, x: c.x, y: c.y + (c.up || 0), z: c.z, yaw: c.yaw, gait: c.gait, talk: c.talk, act: c.act, zone: c.zone, torch: c.torch, head: c.hy })), fence: o.fence.state, bag: o.bag.state, veil: Object.fromEntries(Object.entries(o.k.hotel.veil).map(([k, v]) => [k, v.value])), curtain: o.curtain.scale.x, lit: o.back.material.color.r, person: o.person.visible, blood: o.fence.blood.visible, lock: o.fence.lock.position.y }; }, // tests
    crewOf: () => o?.crew,
    enter(d = {}) {
      api.leave(); jobs++; // always from the beginning: nothing stays from the last time
      if (!made) run(api.prepare()); o = made; made = null; o.home = camera.parent; o.scene.add(camera); player.travel(map, o.scene); camera.near = 0.08; camera.far = S.far; camera.updateProjectionMatrix(); audio.outside(true);
      const s = o.s, w = ['road', 'side', 'grounds'].includes(d.where) ? d.where : 'road';
      Object.assign(s, { where: w === 'side' ? 'road' : w, entry: 'ABC'.includes(d.entry || '-') ? d.entry : null, window: d.window ? 3 : 0, quiet: 0, gather: false, gone: false, leaving: false, aim: null, best: 0, corner: !!d.corner, sign: d.sign ? -1 : 0, puff: [] });
      if (w === 'side') Object.assign(d, at(ROAD.gate - 3), { yaw: 0, pitch: 0 }); // saved in the middle of a cut: from the gate again
      hire(); o.fence.enter(o); torches(w === 'grounds'); o.fence.marks(w === 'grounds' ? s.entry : null); setWindow();
      const p = [d.x, d.z, d.yaw, d.pitch].every(Number.isFinite) ? d : { ...at(0.6), yaw: Math.PI, pitch: 0.02 };
      player.teleport(p.x, p.z, p.yaw, p.pitch, GROUND); s.way = s.best = w === 'road' ? along(player.state.x, player.state.z).s : ROAD.gate;
      settle(); o.fire.load(d.cig, asks()); s.litAt = d.cig === 'hand' ? 0 : null; document.body.classList.add('street');
      update(0);
    },
    // built beforehand, while the player sits in the office (loader.js); somebody stands there meanwhile, for the shader of the people
    // the shaders are made for as many lights as there will be: the player brings a torch
    *prepare() { const place = yield* build(), fig = makeFigure('ewa', place.people); const torch = new THREE.SpotLight(); place.scene.add(fig.mesh, torch); [...place.fire.meshes, ...place.arms.meshes, ...place.fence.meshes, place.bag.mesh].forEach((m) => { m.visible = true; }); yield* prepare(place.scene); place.fire.reset(); place.fence.stop(); place.fence.marks(null); place.bag.set(null); place.scene.remove(fig.mesh, torch); fig.dispose(); made = place; },
    forget() { if (made) scrap(made); made = null; },
    leave() {
      if (!o) return;
      jobs++;
      o.fence.leave(); o.home.add(camera); player.travel(null, null); camera.near = 0.05; camera.far = 40; camera.updateProjectionMatrix(); player.light.intensity = T.flashlight.intensity;
      scrap(o);
      o = null; audio.outside(false); document.body.classList.remove('street');
    },
    // How things have to be when a scene begins (at once if they are not so already): a loaded cassette starts the scene again from here
    stage(want) {
      if (!o) return; const s = o.s;
      if ('gather' in want) { s.gather = want.gather; if (!want.gather) { s.aim = null; o.crew.forEach((c) => { c.look = c.face = c.aim = null; }); } }
      if ('torches' in want && want.torches !== s.torches) torches(want.torches);
      if ('light' in want) dark(want.light ? 0 : 1);
      if (want.where && (want.where !== s.where || (want.entry && want.entry !== s.entry))) where(want.where, want.entry || flags().entry);
    },
    act(name) { if (!ACTS[name]) throw new Error('street: no act ' + name); if (o) ACTS[name](); },
    get clock() { return mix(...S.clock, clamp((o?.s.best || 0) / ROAD.gate, 0, 1) * 0.8 + (o?.s.where === 'grounds' ? 0.2 : 0)) * 3600; }, // for the label of the cassette
    save: () => { if (!o) return null; const s = o.s, over = !s.leaving && (o.fence.on || s.where === 'side' || /^fence_[abc]$/.test(scene())), p = s.leaving ? { ...player.state, z: DOORS.z + 1.2 } /* already on the threshold: once more through the door */ : over ? { /* until the scene is over it would begin again from here */ ...at(ROAD.gate - 3), yaw: 0, pitch: 0 } : player.state, where = over ? 'road' : s.where; return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: +p.yaw.toFixed(3), pitch: +p.pitch.toFixed(3), where, entry: where === 'grounds' ? s.entry : null, window: s.window > 0, corner: s.corner, cig: o.fire.save(), sign: s.sign > 1 || s.sign < 0 ? 1 : undefined }; },
    load(d) { d ? api.enter({ ...d }) : api.leave(); },
    update,
  };
  return api;

  function setWindow() { const s = o.s, k = s.drawn ?? 0; // k: how far the curtain is drawn
    const done = s.window === 3, c = done ? 1 : s.window ? ease(clamp(k, 0, 1)) : 0, lit = done ? 0 : s.lit ?? 1;
    o.curtain.scale.x = mix(0.34, o.WW + 0.1, c); o.curtain.position.x = WATCHER.x + o.WW / 2 - o.curtain.scale.x / 2 + 0.03; // from the west edge over to the other side
    o.back.material.color.setHex(0xd89a4c).multiplyScalar(mix(0.03, 1, lit)); o.curtain.material.color.setHex(c > 0.02 ? 0x9a6232 : 0x7a4c2a).multiplyScalar(mix(0.09, 1, lit)); o.person.visible = !done && lit > 0.05 && c < 0.98;
  }

  // ---------- every step of the game ----------
  function update(dt) {
    if (!o) return;
    const s = o.s, p = player.state; time += dt;
    if (s.where === 'road') { s.way = along(p.x, p.z).s; s.best = Math.max(s.best, s.way); }
    s.quiet = Math.max(0, s.quiet - dt);
    o.bag.update(dt); if (s.gather && s.where === 'road' && !o.bag.busy && !o.fence.on) { const c = o.bag.holder; if (c && !c.busy && !c.going && c.v < 0.05) o.bag.go(o.bag.put(c, beside(c))); }
    if (dt && s.where === 'grounds' && o.fence.allIn && o.bag.holder !== owner() && (s.bagless = (s.bagless || 0) + dt) > T.bag.late) { s.bagless = 0; for (const c of o.crew) c.hands = null; bagHome(); } // never left behind, whatever has happened
    const held = o.fire.holding; o.fire.update(dt); if (held && !o.fire.holding) { o.bag.go(fetch(asks(), 'R')); s.litAt = s.best; o.crew.forEach((c) => { c.face = null; }); }
    else if (scene() !== 'street_lighter') o.fire.sure(); // the scene is over (the next one may have begun at once)
    if (s.litAt != null && (s.gather || s.where !== 'road' || s.best >= (S.lighter.out.find((m) => m > s.litAt + 5) ?? Infinity)) && o.fire.out()) s.litAt = null; // smoked: into the snow before the corner (or before the gate, for somebody who ran)
    aimed(dt); o.fence.update(dt); if (!o) return; if (dt) walk(dt); else o.crew.forEach(put);
    o.fire.place(dt); o.bag.place(); o.fence.hands(dt);
    if (!s.corner && s.best > ROAD.turn + 3) { s.corner = true; checkpoint(); }

    // ---------- the window: he draws the curtain, then the light goes out. No sound, no word, nobody turns your head ----------
    const W = S.window;
    s.hush = busy() ? 0 : (s.hush || 0) + dt; // the last subtitle has gone
    if (!s.window && s.where === 'road' && s.best >= W.at && s.best < ROAD.turn + 2 && s.hush > 0.7) { s.window = 1; s.drawn = 0; s.lit = 1; s.wait = 0; s.quiet = W.quiet; }
    if (s.window === 1) { s.wait += dt; s.drawn = clamp((s.wait - W.curtain) / W.draw, 0, 1); s.lit = s.wait > W.curtain + W.draw + W.out ? 0 : 1; if (!s.lit) s.window = 2; setWindow(); }
    if (s.window === 2 && s.quiet <= 0) s.window = 3;
    s.slow += ((s.quiet > 0 ? T.audio.street.half : 1) - s.slow) * Math.min(1, dt * 1.6);

    // ---------- the hotel comes out of the fog ----------
    const way = s.where === 'road' ? s.way : 200, R = S.reveal, v = o.k.hotel.veil, near = step(S.fog.between, way);
    for (const n of ['hall', 'shape']) v[n].value = 1 - step(R[n], way);
    o.k.hotel.night.value = mix(...S.night, step(R.front, way));
    o.k.hotel.group.visible = way > R.hall[0];
    o.k.hotel.parts.front.visible = o.k.hotel.parts.sign.visible = v.shape.value < 0.995; o.k.hotel.doors.forEach((d) => { d.visible = v.shape.value < 0.9; });
    o.scene.fog.color.setHex(S.fog.from[0]).lerp(cTo.setHex(S.fog.to[0]), near); o.scene.background.copy(o.scene.fog.color); o.scene.fog.density = mix(S.fog.from[1], S.fog.to[1], near);
    if (!s.leaving) { o.k.hotel.doors[0].rotation.y = 0.16; o.k.hotel.doors[1].rotation.y = -0.05; } // just ajar; you push it open yourself (fence.js)

    sign(dt); glow(step(R.sky, way), dt); tape();
    const px = T.renderHeight / (2 * Math.tan((camera.fov * Math.PI) / 360));
    o.snow.material.uniforms.time.value = time % 3000; o.snow.material.uniforms.eye.value.copy(camera.position); o.snow.material.uniforms.size.value = S.snow.size * px; o.glows.material.uniforms.size.value = px;
    if (dt && (s.own = (s.own ?? 1.5) - dt) <= 0) { s.own = rnd(3, 4.2); puff(tmp.set(p.x - Math.sin(p.yaw) * 0.35, p.y + 1.42, p.z - Math.cos(p.yaw) * 0.35), Math.sin(p.yaw), Math.cos(p.yaw), 0.6); } // your own breath
    audio.street.update(dt, { way, quiet: s.slow, gate: s.where !== 'road' || s.gather, mouth: o.crew.find((c) => c.id === talk()?.who)?.fig.mouthAt(tmp) });
    if (dt && s.where === 'grounds' && Math.hypot(p.x - DOORS.x, p.z - DOORS.z) < S.door.near && !s.leaving && !o.fence.on) { s.leaving = true; o.fence.acts.door((in_) => { if (in_) s.gone = true; else dark(1); }); } // at once: the others come in after you (hall.js)
  }
  // ---------- the T on the dead sign: once in the whole game, in the first silence at the gate. A buzz from above; it waits a few seconds for your eyes, then lights up weakly and goes out with a crack ----------
  function sign(dt) {
    const s = o.s, L = o.k.hotel.letter; if (s.sign > 0) {
      const G = S.sign; s.signT += dt;
      if (s.sign === 1) { tmp.copy(LETTER).project(camera); s.seen = tmp.z < 1 && Math.abs(tmp.x) < 0.9 && Math.abs(tmp.y) < 0.9 ? s.seen + dt : 0; if (s.signT > G.buzz && s.seen > 0.3) { s.sign = 2; s.signT = 0; checkpoint(); } else if (s.signT > G.wait) signOut(false); }
      else if (s.signT > G.lit) signOut(true);
    }
    const on = s.sign === 2 ? (s.signT < 0.12 ? 0.5 * (Math.sin(s.signT * 90) > 0) : 0.75 + 0.25 * Math.sin(s.signT * 71) * Math.sin(s.signT * 23)) : 0;
    L.mesh.visible = on > 0; L.mesh.material.color.set(S.sign.color).multiplyScalar(on * 0.9); L.at.w = S.sign.light * on; o.wide[0].material.opacity = S.sign.haze * on;
  }
  function signOut(crack) { o.s.sign = -1; audio.street.buzz(false, crack); for (const c of o.crew) if (c.look === LETTER) c.look = null; if (!crack) checkpoint(); } // the cassette remembers it: never again

  // ---------- the glows ----------
  function glow(haze, dt) {
    const g = o.glows.geometry.attributes, s = o.s, H = o.k.hotel, c = S.light.color; let n = 0;
    const put = (x, y, z, size, r, gr, b, k) => { g.position.setXYZ(n, x, y, z); g.color.setXYZ(n, r * k, gr * k, b * k); g.wide.setX(n++, size); };
    const cam = camera.position, thin = (x, z) => Math.exp(-Math.hypot(x - cam.x, z - cam.z) * 0.016);
    for (const l of LAMPS) if (l.on) { const k = thin(l.hx, l.hz); put(l.hx, l.y - 0.12, l.hz, 3.4, 1, 0.5, 0.16, 0.5 * k); put(l.hx, l.y - 0.1, l.hz, 0.9, 1, 0.78, 0.5, 0.95 * k); }
    const sky = o.wide[1], C0 = S.sky.of; sky.material.opacity = S.sky.light * haze; sky.position.set(C0[0] - cam.x, C0[1] - cam.y, C0[2] - cam.z).setLength(S.sky.far).add(cam); for (const m of o.wide) m.visible = m.material.opacity > 0.004;
    if (H.group.visible) H.flames.forEach(([x, y, z], i) => { const f = (0.78 + 0.22 * Math.sin(time * 9 + i * 2.7) * Math.sin(time * 5.3 + i)) * (1 - H.veil.shape.value * 0.6); put(x, y + 0.02, z, 0.34, 1, 0.42, 0.1, 0.55 * f); put(x, y + 0.03, z, 0.09, 1, 0.8, 0.4, f); });
    o.fire.glow(put);
    if (s.lampK) put(s.lampP.x, s.lampP.y, s.lampP.z + 0.1, s.lampP.y > 1 ? 3 : 1.6, 1, 0.86, 0.6, (s.lampP.y > 1 ? 0.45 : 0.22) * s.lampK); // where they shine together
    if (s.torches) for (const q of o.crew) if (q.torch) { q.fig.handAt(tmp); put(tmp.x - Math.sin(q.yaw) * 0.16, tmp.y, tmp.z - Math.cos(q.yaw) * 0.16, 0.42, 1, 0.86, 0.6, 0.4); }
    for (const q of s.puff) { q.t += dt; q.x += q.vx * dt; q.z += q.vz * dt; q.y -= dt * (q.fall ?? -0.07); if (q.fall > 0.1) q.fall += dt * 2.5; q.vx *= 1 - dt * 1.2; q.vz *= 1 - dt * 1.2; const k = q.t / q.life; if (k < 1 && n < g.wide.count) put(q.x, q.y, q.z, q.fall ? 0.07 : 0.16 + 0.5 * k, 0.5, 0.56, 0.66, (q.fall ? 0.7 : 0.3) * q.k * Math.min(1, k * 8) * (1 - k) ** 1.6); }
    s.puff = s.puff.filter((q) => q.t < q.life);
    o.glows.geometry.setDrawRange(0, n); for (const a of [g.position, g.color, g.wide]) a.needsUpdate = true;
  }
  function tape() {
    if (!o.k.hotel.group.visible) { o.tapes.visible = false; return; }
    o.tapes.visible = true; const P = o.tapes.geometry.attributes.position, a = [0, 0, 0], b = [0, 0, 0], N = o.SEG, gust = 0.55 + 0.45 * Math.sin(time * 0.6) * Math.sin(time * 0.37 + 1); let i = 0;
    const at = ([from, to, len], u, q, out) => { if (to) { const sag = Math.sin(u * Math.PI); out[0] = mix(from[0], to[0], u); out[1] = mix(from[1], to[1], u) - sag * len + Math.sin(time * 3.1 + u * 9 + q) * 0.05 * sag * gust; out[2] = mix(from[2], to[2], u) + sag * (0.12 + 0.16 * gust * Math.sin(time * 2.3 + u * 6 + q)); } else { const L = len * u; out[0] = from[0] + L * (0.55 + 0.4 * gust); out[1] = from[1] - L * (0.75 - 0.6 * gust) + Math.sin(time * 5 - u * 7) * 0.13 * u; out[2] = from[2] + 0.05 + Math.sin(time * 4.1 - u * 8 + q) * 0.22 * u; out[1] = Math.max(0.2, out[1]); } };
    o.TAPES.forEach((t, q) => { for (let k = 0; k < N; k++) { at(t, k / N, q, a); at(t, (k + 1) / N, q, b); const h = 0.075; for (const [w, y] of [[a, h], [b, h], [b, 0], [a, h], [b, 0], [a, 0]]) P.setXYZ(i++, w[0], w[1] + y, w[2]); } });
    P.needsUpdate = true;
  }
}
const cTo = new THREE.Color();
