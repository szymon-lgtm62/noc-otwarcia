import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { makeOffice, makeArm, paintScreen, grip, fingertip, layCord, AT, BOSS, DIAL, ELBOW, DESK, DOOR, LIGHTER, OUT, lampAt, ROOM, SCREEN, SMOKE, WINDOW } from './officemaker.js';
import { bend } from './dollmaker.js';
import { run } from './loader.js';

// The prologue: the office of TV.pl (docs/PROLOG-BIURO.md, docs/ETAP-BIURO.md). A small place of its own: its own scene, lights and pictures, built by
// enter() and thrown away by leave(); the hotel is not drawn meanwhile. The player sits: looks around within limits, no walking, no flashlight.
// Scenes (content/scenes.js) drive it with two kinds of steps:
//   stage({ … }) how things have to be when a scene begins (at once if they are not so already): a loaded cassette starts the scene again from here
//   act('name')  something happens: ACTS below
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = (k) => k * k * (3 - 2 * k);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const add = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false };
// a turn that puts y along `dir` and z (the back of a hand) as near to `back` as it can
const basis = (dir, back) => { const y = dir.clone().normalize(), z = back.clone().addScaledVector(y, -back.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); };

// ---------- the two hands of the player ----------
// A turn that takes the direction a to A exactly and b as near to B as it can
const frame = (a, b) => { const x = a.clone().normalize(), y = b.clone().addScaledVector(x, -b.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); };
export const turn = (a, b, A, B) => new THREE.Quaternion().setFromRotationMatrix(frame(A, B).multiply(frame(a, b).transpose()));
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const G = { // how the fingers hold: [three joints of every finger], spread, the thumb, its joints
  smoke: grip([[0.32, 0.42, 0.22], [0.42, 0.5, 0.3], [0.95, 1.0, 0.55], [1.05, 1.05, 0.6]], [0.13, -0.02, -0.03, -0.08], [0.42, 0.8, -0.5], [0.2, 0.45]),
  open: grip([[0.1, 0.2, 0.12], [0.2, 0.28, 0.16], [0.42, 0.5, 0.3], [0.5, 0.55, 0.32]], [0.2, 0.02, -0.07, -0.16], [0.62, 0.72, -0.4], [0.1, 0.25]),
  reach: grip([[0.3, 0.45, 0.25], [0.32, 0.5, 0.28], [0.38, 0.55, 0.3], [0.45, 0.55, 0.32]], [0.1, 0.01, -0.05, -0.12], [0.6, 0.6, -0.62], [0.15, 0.3]),
  hold: grip([[0.78, 1.12, 0.62], [0.82, 1.15, 0.62], [0.86, 1.15, 0.62], [0.95, 1.15, 0.62]], [0.05, 0, -0.03, -0.06], [0.42, 0.62, -0.78], [0.35, 0.45]),
  point: grip([[0.34, 0.34, 0.2], [1.0, 1.25, 0.7], [1.15, 1.3, 0.75], [1.2, 1.3, 0.75]], [0.02, -0.01, -0.02, -0.04], [0.2, 0.8, -0.6], [0.45, 0.65]),
  fist: grip([[0.95, 1.3, 0.75], [1.05, 1.35, 0.8], [1.12, 1.35, 0.8], [1.2, 1.35, 0.8]], [0.03, 0, -0.02, -0.04], [0.52, 0.72, -0.62], [0.1, 0.62]),
  pinch: grip([[0.62, 0.62, 0.3], [0.72, 0.68, 0.35], [0.95, 0.85, 0.5], [1.05, 0.9, 0.5]], [0.04, 0, -0.03, -0.06], [0.22, 0.75, -0.72], [0.25, 0.3]),
};
// Things held: where they are inside the hand
const PINCH = { at: V(-0.017, 0.127, -0.066), dir: V(0.05, 0.8, -0.6).normalize() }; // the same cigarette between the thumb and two fingertips, to put it out
export const HELD = { cig: { p: SMOKE.at, q: new THREE.Quaternion().setFromUnitVectors(Y, SMOKE.dir) }, pinched: { p: PINCH.at, q: new THREE.Quaternion().setFromUnitVectors(Y, PINCH.dir) }, receiver: { p: V(0, 0.101, -0.037), q: turn(X, Y, X, Z) }, lighter: { p: V(-0.006, 0.074, -0.031), q: turn(Y, Z, V(1, 0.12, 0), V(0, 0.2, -1)) } };
// A pose of a hand: { at, q, g: grip, head: 1 = measured from the eyes, moves with them }. carry(): the pose in which a thing in the hand is at p with the turn q
const pose = (g, at, dir, back, head) => ({ g, at: V(...at), q: turn(Y, Z, V(...dir), V(...back)), head });
export const carry = (thing, p, q, g, head) => { const h = q.clone().multiply(HELD[thing].q.clone().invert()); return { g, head, at: p.clone().sub(HELD[thing].p.clone().applyQuaternion(h)), q: h }; };
const smoking = (p, c, fingers, head, g = G.smoke, how = SMOKE) => { const h = turn(how.dir, Y, V(...c), V(...fingers)); return { g, head, at: V(...p).sub(how.at.clone().applyQuaternion(h)), q: h }; }; // the cigarette starts at p, points along c
const RIM = { p: AT.tray.clone().add(V(0.01, 0.0385, 0.063)), c: [0.06, -0.18, -0.98], y: [-0.62, -0.33, -0.71] }; export const LIPS = { p: V(0.018, -0.053, -0.1), c: V(-0.17, 0.32, -0.93).normalize() }; // lying on the edge of the ashtray; in his mouth (from the eyes)
const PHONE = new THREE.Matrix4().compose(AT.phone, new THREE.Quaternion().setFromAxisAngle(Y, -0.42), V(1, 1, 1)), CRADLE = { p: V(0, 0.127, -0.045).applyMatrix4(PHONE), q: new THREE.Quaternion().setFromAxisAngle(Y, -0.42) };
export const POSES = {
  rest: pose(G.smoke, [0.415, 0.868, -0.6], [-0.68, 0.17, -0.7], [0.12, 0.98, 0.1]), tray: pose(G.smoke, [0.42, 0.885, -0.68], [-0.8, -0.02, -0.4], [0.12, 0.55, -0.85]),
  aside: pose(G.smoke, [0.47, 0.862, -0.43], [-0.62, 0.12, -0.78], [0.12, 0.98, 0.1]),
  mouth: smoking(LIPS.p.toArray(), LIPS.c.toArray(), [-1, -0.35, 0], 1),
  rim: smoking(RIM.p.toArray(), RIM.c, RIM.y), gone: pose(G.open, [0.36, 0.5, 0.05], [-0.3, 0.3, -0.9], [0.1, 0.9, 0.3]),
  flame: carry('lighter', V(-0.036, -0.112, -0.176), turn(Y, X, V(0.52, 0.85, 0.02), V(0.8, -0.5, -0.3)), G.fist, 1), away: pose(G.reach, [-0.3, 0.5, 0.0], [0.3, 0.4, -0.86], [0, 0.86, 0.4]), pocket: pose(G.fist, [-0.2, 0.6, -0.05], [0.5, 0.5, -0.7], [-0.4, 0.8, 0.3]),
  cradle: carry('receiver', CRADLE.p, CRADLE.q, G.hold), ear: carry('receiver', V(-0.21, -0.02, -0.25), turn(X, Y, V(-0.1, 0.62, 0.78), V(-1, 0.1, 0)), G.hold, 1), seen: carry('receiver', V(-0.075, -0.115, -0.36), turn(X, Y, V(0.86, 0.3, 0.3), V(-0.2, 0.75, 0.55)), G.hold, 1),
};
const TIP = fingertip(1, G.point), SHOULDER = { 1: V(0.52, 0.86, 0.2), '-1': V(-0.44, 0.86, 0.22) };
const POINTING = turn(Y, Z, V(-0.45, -0.36, -0.82), V(0.1, 0.9, -0.42));
const hole = (n, turned) => { const a = DIAL.hole(n) - turned; return V(Math.cos(a) * DIAL.r, Math.sin(a) * DIAL.r, 0.0035).applyAxisAngle(X, DIAL.tilt).add(DIAL.at).applyMatrix4(PHONE); };
const LYING = [[V(0.016, 0.034, 0.018), [-0.72, -0.2, -0.66], 0.9], [V(-0.012, 0.037, 0.026), [-0.1, -0.16, -0.98], -0.8]].map(([p, c, bent]) => ({ p: AT.tray.clone().add(p), q: new THREE.Quaternion().setFromUnitVectors(Y, V(...c).normalize()), bent })); // the two put out cigarettes
const STUB = { c: [-0.25, -0.93, -0.25], y: [-0.74, -0.62, -0.24] }, HOVER = pose(G.open, [0.41, 0.93, -0.55], [-0.72, -0.1, -0.68], [0.05, 0.95, -0.2]), TO_PHONE = [V(0.27, 1.15, -0.33), AT.phone.clone().add(V(-0.06, 0.09, 0)), 40]; // over the ashtray; the head by the telephone
const GLASS = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([x, y]) => V((x * SCREEN.w) / 2, DESK + SCREEN.y + (y * SCREEN.h) / 2, SCREEN.z + 0.0055));
const NOTE = { up: { at: V(0.166, DESK + 0.32, SCREEN.z + 0.0145), r: [-0.02, 0, -0.08] }, down: { at: V(0.05, DESK + 0.043, -0.6), r: [-1.42, 0.09, 0.35] } }; // on the monitor, on the keyboard
const WALK = [V(-1.22, 0, -3.5), V(-1.22, 0, -2.5), V(-0.78, 0, -1.44)]; // the boss: the corridor, the doorway, by the desk
const EYE = V(0, T.office.eye, 0.05);

export function createOffice({ camera, renderer, audio, prepare }) {
  let made = null, o = null, look = null, lean = null, tweens = [], yaw = 0, pitch = 0, time = 0;
  const spots = { door: V(-1.22, 1.45, -2.7), boss: V(-0.78, 1.2, -1.44), radio: AT.knob, phone: AT.phone.clone().setY(DESK + 0.09), monitor: V(0, DESK + SCREEN.y, SCREEN.z), window: V(ROOM.r, 1.6, -1.5), chart: AT.chart.clone(), ash: AT.tray.clone().setY(DESK + 0.03), note: NOTE.up.at.clone(), lamp: V(0.1, ROOM.h - 0.1, -1.7) };
  const tween = (seconds, fn, done) => { tweens.push({ t: 0, seconds, fn, done }); };

  function* build() {
    const k = yield* makeOffice(), S = k.geometry, M = k.mats, scene = new THREE.Scene(), mesh = (g, m, at) => { const x = new THREE.Mesh(g, m); if (at) x.position.copy(at); return x; };
    const extra = []; // geometries and materials made here, thrown away together with the rest
    const own = (x) => (extra.push(x), x), basic = (p) => own(new THREE.MeshBasicMaterial(p)), quad = (w, h) => own(new THREE.PlaneGeometry(w, h));
    scene.background = new THREE.Color(0x060508);
    scene.fog = new THREE.FogExp2(0x1c1a15, T.office.haze);
    // ---------- light ----------
    const L = { sky: new THREE.HemisphereLight(0xa8adb0, 0x7d5c36, 1), tube: new THREE.PointLight(0xe2ecd0, 1, 0, 1.6), lamp: new THREE.SpotLight(0xffb869, 1, 4, 1.12, 0.75, 1.6), hall: new THREE.PointLight(0xe8dca0, 0, 6, 1.4), crt: new THREE.PointLight(0x7f9cff, 1, 1.4, 1.6) };
    L.tube.position.set(0.1, ROOM.h - 0.22, -1.7); L.hall.position.set(-1.2, 1.9, -3.2); L.crt.position.set(0, DESK + 0.16, SCREEN.z + 0.1);
    L.lamp.position.copy(AT.head).add(V(-0.012, -0.012, 0.004)); L.lamp.target.position.set(0.1, DESK, -0.68);
    L.lamp.castShadow = true; L.lamp.shadow.mapSize.set(1024, 1024); L.lamp.shadow.autoUpdate = false; L.lamp.shadow.needsUpdate = true; L.lamp.shadow.camera.near = 0.02; L.lamp.shadow.bias = -0.0008; L.lamp.shadow.normalBias = 0.004; L.lamp.shadow.radius = 2.5; // counted once, and again only when the hand or the note has moved
    scene.add(...Object.values(L), L.lamp.target);
    // ---------- things that stand still ----------
    const room = mesh(S.room, M.room), desk = mesh(S.desk, M.desk);
    desk.castShadow = desk.receiveShadow = true; room.receiveShadow = true;
    const tubeLight = mesh(own(new THREE.CylinderGeometry(0.014, 0.014, 1.16, 8).rotateX(Math.PI / 2)), basic({ color: 0xf4ffe6, fog: false }), V(0.1, ROOM.h - 0.09, -1.7));
    const bulb = mesh(own(new THREE.SphereGeometry(0.03, 10, 8)), basic({ color: 0xffe0a8, fog: false }), AT.head.clone().add(V(-0.004, 0.012, 0)));
    const glass = own(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 10, 8)); for (let i = 0, p = glass.attributes.position; i < p.count; i++) { const x = p.getX(i) / SCREEN.w, y = p.getY(i) / SCREEN.h; p.setZ(i, 0.012 * (1 - (x * x + y * y) * 2)); } glass.computeVertexNormals();
    const crt = mesh(glass, own(new THREE.MeshPhongMaterial({ color: 0x0a0c10, emissive: 0xffffff, emissiveMap: k.tex.screenMap, specular: 0x000000 })), V(0, DESK + SCREEN.y, SCREEN.z + 0.0055));
    const contact = mesh(S.contact, basic({ color: 0x000000, alphaMap: k.tex.glow, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    const beam = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: k.tex.glow, color: 0x7a4c20, ...add }))); beam.position.copy(AT.head).add(V(-0.01, -0.03, 0.02)); beam.scale.set(0.34, 0.2, 1); // the glow under the shade
    scene.add(room, desk, contact, tubeLight, bulb, beam, crt);
    // ---------- the door, the corridor behind it, the man behind the glass ----------
    const leaf = new THREE.Group(), gl = DOOR.glass;
    leaf.position.set(DOOR.x0, 0, ROOM.back + 0.01);
    const cellQuad = (w, h, c) => { const g = quad(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? c.u1 : c.u0, uv.getY(i) ? c.v1 : c.v0); return g; };
    const pane = mesh(cellQuad(gl.w, gl.h, k.R.glass), basic({ map: k.tex.roomMap }), V(gl.x, gl.y, 0.0215));
    k.tex.shadow.wrapS = k.tex.shadow.wrapT = THREE.ClampToEdgeWrapping;
    const ghost = mesh(quad(gl.w, gl.h), basic({ color: 0x14110a, alphaMap: k.tex.shadow, transparent: true, opacity: 0, depthWrite: false }), V(gl.x, gl.y, 0.0225));
    leaf.add(mesh(S.leaf, M.room), pane, ghost);
    const hall = mesh(cellQuad(3.4, 2.75, k.R.hall), basic({ map: k.tex.roomMap }), V(-1.3, 1.375, -4.3)), hallFloor = mesh(cellQuad(3.4, 1.7, k.R.floor), basic({ map: k.tex.roomMap, color: 0x8f8a6c }), V(-1.3, 0, -3.5)); hallFloor.rotation.x = -Math.PI / 2;
    const corridor = new THREE.Group(); corridor.add(hall, hallFloor); corridor.visible = false;
    scene.add(leaf, corridor);
    // ---------- the boss ----------
    const suit = own(new THREE.MeshLambertMaterial({ map: k.tex.roomMap, vertexColors: true })), black = basic({ color: 0x080706, fog: false }), boss = new THREE.Group(), flesh = own(M.flesh.clone());
    const arm = { upper: mesh(S.boss_upper, suit), fore: mesh(S.boss_fore, suit), palm: mesh(S.boss_palm, flesh) };
    boss.add(mesh(S.boss_body, suit), mesh(S.boss_head, black), ...Object.values(arm)); boss.visible = false;
    scene.add(boss);
    // ---------- outside ----------
    const W = 7.4, H = (W * OUT.h) / OUT.w, view = V(5.5, 2.75, -4.9), side = (m) => { m.rotation.y = -Math.PI / 2; return m; };
    const street = side(mesh(quad(W, H), basic({ map: k.tex.view, fog: false }), view)), lamps = OUT.lamps.map((l) => { const [x, y, m] = lampAt(l); return [view.y + H / 2 - (y / OUT.h) * H, view.z - W / 2 + (x / OUT.w) * W, (m * W) / OUT.w]; }); // each: height, z, how big a metre is there
    const N = 130, flakes = own(new THREE.BufferGeometry()), fp = new Float32Array(N * 3); for (let i = 0; i < N; i++) fp.set([2 + Math.random() * 3, Math.random() * 4.5, -7.5 + Math.random() * 6.5], i * 3); flakes.setAttribute('position', new THREE.BufferAttribute(fp, 3)); flakes.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    const snow = new THREE.Points(flakes, own(new THREE.PointsMaterial({ vertexColors: true, size: 0.045, fog: false, ...{ ...add, fog: false } }))); snow.frustumCulled = false;
    const wz = (WINDOW.z0 + WINDOW.z1) / 2, wy = (WINDOW.y0 + WINDOW.y1) / 2;
    const mirror = side(mesh(quad(0.5, 0.2), basic({ map: k.tex.glow, color: 0xcfd8b8, ...add }), V(ROOM.r - 0.004, 1.98, wz + 0.1))), mirror2 = side(mesh(quad(0.34, 0.34), basic({ map: k.tex.glow, color: 0xff9a4a, ...add }), V(ROOM.r - 0.004, 1.2, wz + 0.32))); // at night the panes show the lamps of the room
    const slush = mesh(own(new THREE.SphereGeometry(1, 14, 6)), own(new THREE.MeshLambertMaterial({ color: 0x1f1e27, emissive: 0x1c0e05 })), V(ROOM.r + 0.09, WINDOW.y0 + 0.02, wz)); slush.scale.set(0.05, 0.05, (WINDOW.z1 - WINDOW.z0) / 1.9);
    scene.add(street, snow, mirror, mirror2, slush);
    // ---------- the hand, the cigarette, its smoke ----------
    const cylinder = (r0, r1, h) => own(new THREE.CylinderGeometry(r0, r1, h, 8).translate(0, h / 2, 0)), white = own(new THREE.MeshLambertMaterial({ color: 0xded8c8 })), cork = own(new THREE.MeshLambertMaterial({ color: 0xa9682f })), grey = own(new THREE.MeshLambertMaterial({ color: 0x8d8a84 }));
    const shapes = [cylinder(0.0041, 0.0041, 1), cylinder(0.0042, 0.0042, 0.026), cylinder(0.0032, 0.0041, 1), cylinder(0.0043, 0.0042, 0.0035)];
    const cigs = [0, 1].map(() => { // the one that burns from the beginning and the one after it; `stick` = the part that is crushed when it is put out
      const g = new THREE.Group(), stick = new THREE.Group(), paper = mesh(shapes[0], white), filter = mesh(shapes[1], cork, V(0, -0.03, 0)), ash = mesh(shapes[2], grey), ember = mesh(shapes[3], basic({ color: 0xff5a1e, fog: false })), halo = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: k.tex.glow, color: 0xff4a12, ...add }))); halo.scale.setScalar(0.05); halo.renderOrder = 21;
      stick.position.y = -0.005; stick.add(paper, ash, ember, halo); g.add(stick, filter); paper.castShadow = true; scene.add(g);
      return { g, stick, paper, ash, ember, halo };
    });
    const cloth = own(M.flesh.clone()), hands = [1, -1].map((side) => { const arm = makeArm(side > 0 ? S.right : S.left, M.flesh, side), sleeve = mesh(S.sleeve, cloth); sleeve.castShadow = sleeve.receiveShadow = true; extra.push(arm.mesh.skeleton); scene.add(arm.mesh, sleeve); return { side, arm, sleeve, now: { at: V(), q: new THREE.Quaternion(), g: [] } }; });
    const lighter = mesh(S.lighter, M.desk), spark = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: k.tex.glow, color: 0xffb060, depthTest: false, ...add }))); lighter.castShadow = true; lighter.visible = spark.visible = false; spark.renderOrder = 22; scene.add(lighter, spark);
    const SEG = 26, ribbons = [0, 1].map(() => { const g = own(new THREE.BufferGeometry()), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEG * 9), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SEG * 9), 3)); for (let i = 0; i < SEG - 1; i++) for (const s of [0, 1]) { const a = i * 3 + s; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } g.setIndex(idx); const m = mesh(g, basic({ vertexColors: true, side: THREE.DoubleSide, ...add })); m.frustumCulled = false; return m; });
    const crumb = mesh(own(new THREE.SphereGeometry(0.0045, 5, 4)), grey); crumb.visible = false;
    scene.add(...ribbons, crumb);
    const PUFFS = 14, pg = own(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3));
    const puffs = new THREE.Points(pg, own(new THREE.PointsMaterial({ map: k.tex.glow, size: 0.42, vertexColors: true, ...add }))); puffs.frustumCulled = false; puffs.visible = false;
    scene.add(puffs);
    // ---------- the note, the receiver ----------
    const note = mesh(S.note, own(new THREE.MeshLambertMaterial({ map: k.tex.deskMap, vertexColors: true, side: THREE.DoubleSide }))); note.castShadow = note.receiveShadow = true;
    const tape = mesh(quad(0.034, 0.013), basic({ color: 0xcfc59a, transparent: true, opacity: 0.55 }), V(0, 0.055, 0.0012)); note.add(tape);
    const handset = mesh(S.handset, M.desk), cord = mesh(S.cord, M.desk), disc = mesh(S.disc, M.desk, DIAL.at.clone().applyMatrix4(PHONE)); handset.castShadow = true; cord.frustumCulled = false; cord.onBeforeRender = () => { if (o?.s.cord > 0) { o.s.cord--; layLine(); } }; snow.onBeforeRender = () => o && falls(); ribbons.forEach((m, r) => { m.onBeforeRender = () => o && m.userData.from && curl(m, r); });
    scene.add(note, handset, cord, disc);
    // ---------- in front of the eyes: the dark, the flame of the lighter ----------
    const dark = mesh(quad(9, 5), basic({ color: 0x000000, transparent: true, opacity: 1, depthWrite: false, fog: false }), V(0, 0, -0.62)), flame = new THREE.Group(); dark.renderOrder = 20;
    for (const [w, h, c, y] of [[0.16, 0.17, 0x3a1505, 0.012], [0.02, 0.05, 0xff8a26, 0.013], [0.0095, 0.03, 0xffe9b0, 0.008], [0.01, 0.011, 0x3a62ff, -0.004]]) { const m = mesh(quad(w, h), basic({ map: k.tex.glow, color: c, depthTest: false, ...add }), V(0, y, 0)); m.renderOrder = 21; flame.add(m); }
    flame.visible = false; // it stands on the lighter (update)
    const face = new THREE.Group(); face.add(dark, flame);
    return { k, scene, L, tubeLight, bulb, beam, crt, leaf, pane, ghost, corridor, hall, hallFloor, boss, suit, flesh, arm, lamps, snow, mirror, mirror2, cigs, hands, R: hands[0], H: hands[1], lighter, spark, ribbons, crumb, puffs, note, handset, cord, disc, dark, flame, face, extra,
      // how things are now
      s: { butts: 0, quiet: 0, flame: 0, dial: 0, receiver: 'down', cord: 2, past: 0, black: false, boss: false, note: 'up', radio: 'off', page: 0, off: false, ring: false, near: 0, reach: 0, tubeLevel: 1, blink: 6, puff: [], burn: 1 } };
  }

  // ---------- the pose of everything that moves ----------
  const pathAt = (k) => (k < 0.45 ? WALK[0].clone().lerp(WALK[1], k / 0.45) : WALK[1].clone().lerp(WALK[2], (k - 0.45) / 0.55));
  function setBoss(k, turned = 0) { // k: 0 in the corridor, 1 by the desk
    const b = o.boss, s = o.s; s.near = k;
    b.visible = k > 0;
    b.position.copy(pathAt(k)); b.position.y = Math.abs(Math.sin(k * 11)) * 0.018 * (k < 1 ? 1 : 0);
    b.rotation.y = mix(0.12, 0.5, ease(clamp((k - 0.4) / 0.6, 0, 1))) + turned * Math.PI;
    const lit = ease(clamp((k - 0.42) / 0.5, 0, 1)); // against the bright corridor he is only a dark shape
    o.suit.color.setScalar(mix(0.05, 1, lit)); o.flesh.color.setScalar(mix(0.05, 1, lit));
    b.rotation.order = 'YXZ'; b.rotation.z = 0.035;
    setArm();
  }
  const HANG = [V(0.246, 0.87, 0.09), V(0.1, -1, 0.12), V(0.9, 0.05, 0.4)], q0 = new THREE.Quaternion(), down = V(0, -1, 0);
  function setArm() { // two bones from the shoulder to where the wrist has to be: hanging (reach 0) or on the wheel of the radio (1)
    const b = o.boss, k = ease(o.s.reach); b.rotation.x = k * 0.17; b.rotation.z = 0.03; b.updateMatrixWorld(); // he leans over the desk
    const inv = q0.copy(b.quaternion).invert(), local = (p) => p.clone().sub(b.position).applyQuaternion(inv);
    const turn = o.s.turn || 0, wrist = AT.knob.clone().add(V(-0.004, 0.108, -0.092)), dir = V(0.18, -0.62, 0.78), back = V(-0.25 + turn * 0.5, 0.75, 0.55);
    const to = HANG[0].clone().lerp(local(wrist), k); to.y += Math.sin(k * Math.PI) * 0.09; to.z += Math.sin(k * Math.PI) * 0.05;
    const [, elbow, end] = bend(BOSS.shoulder, to, BOSS.upper, BOSS.fore, V(0.75, -0.6, -0.5)), A = o.arm;
    const aim = (m, from, till) => { m.position.copy(from); m.quaternion.setFromUnitVectors(down, till.clone().sub(from).normalize()); };
    aim(A.upper, BOSS.shoulder, elbow); aim(A.fore, elbow, end);
    A.palm.position.copy(end);
    const d = HANG[1].clone().lerp(dir.applyQuaternion(inv), k), z = HANG[2].clone().lerp(back.applyQuaternion(inv), k);
    A.palm.quaternion.copy(basis(d, z));
  }
  function setNote(k) { // 0 on the monitor, 1 on the keyboard; it peels off, sways and lands
    const { up, down } = NOTE, n = o.note, a = clamp(k / 0.3, 0, 1), f = clamp((k - 0.3) / 0.7, 0, 1), fall = f * f * 0.55 + f * 0.45, sway = Math.sin(f * 9) * (1 - f);
    n.position.lerpVectors(up.at, down.at, fall); n.position.z += Math.sin(f * Math.PI) * 0.1 + a * (1 - f) * 0.012; n.position.x += sway * 0.05;
    n.rotation.set(mix(up.r[0] - ease(a) * 0.5, down.r[0], ease(f)) + sway * 0.5, sway * 0.35, mix(up.r[2] - ease(a) * 0.35, down.r[2], f) + sway * 0.4);
    n.children[0].visible = k === 0;
    spots.note.copy(n.position); o.L.lamp.shadow.needsUpdate = true;
  }
  const page = (n) => { const { c, g } = o.k.screen; o.s.page = n; o.s.minute = Math.floor(api.clock / 60); paintScreen(g, c.width, c.height, n ? api.staff() : null, api.clock); o.k.tex.screenMap.needsUpdate = true; };
  function setDoor(a) { o.leaf.rotation.y = -a; o.corridor.visible = a > 0.01; o.L.hall.intensity = T.office.hall * clamp(a, 0, 1); }
  function setGhost(k) { // the man behind the glass: far away a pale blur, close to it dark and sharp
    o.ghost.material.opacity = k * 0.86; const z = mix(1.55, 0.92, k), t = o.k.tex.shadow; // a repeat over 1 makes him smaller
    t.repeat.set(z, z); t.offset.set((1 - z) / 2 + (1 - k) * 0.12, (1 - z) / 2 + 0.05);
  }
  // ---------- hands: go() sends one to a pose, place() is where it is now ----------
  function go(h, to, seconds, arc = 0) { const { at, q, g } = h.now; h.from = { at: at.clone(), q: q.clone(), g: [...g] }; h.to = to; h.t = 0; h.seconds = seconds; h.arc = arc; if (!seconds) place(h, 0); }
  const place = (h, dt) => {
    h.t += dt; const { to, now, from } = h, u = h.seconds ? Math.min(1, h.t / h.seconds) : 1, k = ease(u), at = to.at.clone(); let q = to.q.clone(); h.busy = u < 1;
    if (to.head) { at.applyQuaternion(camera.quaternion).add(camera.position); q.premultiply(camera.quaternion); }
    if (u < 1) { at.lerpVectors(from.at, at, k); at.y += Math.sin(k * Math.PI) * h.arc; q = from.q.clone().slerp(q, k); }
    const f = to.late ? ease(clamp((u - 0.55) / 0.45, 0, 1)) : k, moved = now.at.distanceTo(at) > 0.0015; now.at.copy(at); now.q.copy(q); for (let i = 0; i < 21; i++) now.g[i] = u < 1 ? mix(from.g[i], to.g[i], f) : to.g[i]; // late: the fingers close at the end
    const m = h.arm.mesh; m.position.copy(at); m.quaternion.copy(q); h.arm.set(now.g); m.visible = h.sleeve.visible = to !== POSES.away && to !== POSES.gone && to !== POSES.pocket || u < 1;
    if (moved && !(to.head && u === 1)) o.L.lamp.shadow.needsUpdate = true;
    const a = h.sleeve.position.copy(ELBOW).applyQuaternion(q).add(at), end = SHOULDER[h.side].clone().add(camera.position).sub(EYE).sub(a); h.sleeve.scale.y = Math.max(0.05, end.length()); h.sleeve.quaternion.setFromUnitVectors(down, end.normalize());
  };
  const inHand = (h, thing, m, w = HELD[thing]) => { m.position.copy(w.p).applyQuaternion(h.now.q).add(h.now.at); m.quaternion.copy(h.now.q).multiply(w.q); };
  const late = (p) => ({ ...p, late: true }), grasp = (p, g) => ({ ...p, g }); // the same place, other fingers
  // a new cigarette, or one that is already burning
  function fresh(c, lit = true) { o.s.pinch = 0; Object.assign(c, { left: 1, ashLen: 0.004, crush: 0, heat: lit ? 1 : 0, smoke: lit ? 1 : 0, where: 'hand', bent: 0 }); c.g.visible = true; }
  const dead = (c, i) => { Object.assign(c, { left: Math.min(c.left ?? 0.4, 0.4), ashLen: 0.004, crush: 1, heat: 0, smoke: 0, where: 'tray', bent: LYING[i].bent }); c.g.visible = true; c.g.position.copy(LYING[i].p); c.g.quaternion.copy(LYING[i].q); };
  const lit = () => (o.s.butts < 2 && o.cigs[o.s.butts].g.visible ? o.cigs[o.s.butts] : null); // the one that is smoked now
  function lay(c, p, q, seconds) { const P = c.g.position.clone(), Q = c.g.quaternion.clone(); c.where = 'tray'; tween(seconds, (k) => { c.g.position.lerpVectors(P, p, k * k); c.g.quaternion.slerpQuaternions(Q, q, k); }); } // out of the fingers
  const quiet = (seconds) => { o.s.quiet = Math.max(o.s.quiet, seconds + T.office.quiet); }; // no ✋ till then
  const step = (at) => audio.step('tile', false, at);

  // ---------- what can happen ----------
  const ACTS = {
    // fire: the cigarette goes between the lips, the left hand comes with the lighter, the wheel twice, the flame at the end of the cigarette, one long breath in
    lighter() {
      const c = lit(), dark = o.s.black, come = dark ? 0 : 1.15; if (!c) return; quiet(come + 2.9); fresh(c, false);
      const alone = () => { if (o) c.where = 'lips'; };
      if (dark) { alone(); go(o.R, POSES.gone, 0); go(o.H, POSES.flame, 0); } else { go(o.R, POSES.mouth, 0.65); later(0.66, alone); later(0.7, () => o && go(o.R, { ...POSES.gone, g: G.reach }, 0.5)); go(o.H, POSES.pocket, 0); later(0.4, () => o && go(o.H, POSES.flame, 0.7)); }
      o.lighter.visible = true;
      later(come, () => { if (!o) return; audio.office.lighter(); });
      for (const at of [0, 0.34]) later(come + at, () => o && tween(0.09, (k) => { o.spark.visible = k < 1; o.spark.scale.setScalar(0.02 + k * 0.02); }));
      later(come + 0.4, () => o && tween(1.35, (k) => { o.s.flame = Math.min(1, k * 9) * (k > 0.94 ? (1 - k) * 16 : 1); }, () => { o.s.flame = 0; }));
      later(come + 0.95, () => { if (!o) return; audio.office.inhale(); tween(0.7, (k) => { c.heat = ease(k) * 1.6; c.smoke = k; }, () => { c.heat = 1; }); });
      later(come + 1.85, () => o && go(o.H, POSES.pocket, 0.6)); later(come + 2.5, () => { if (o) { o.lighter.visible = false; go(o.H, POSES.away, 0); } });
      later(come + 1.65, () => o && go(o.R, late(POSES.mouth), 0.5)); later(come + 2.17, () => { if (!o) return; c.where = 'hand'; go(o.R, POSES.rest, 0.85, 0.02); });
    },
    exhale() { audio.office.exhale(); breathe(); },
    drag() { const c = lit(); if (!c) return; quiet(2.2); go(o.R, POSES.mouth, 0.6, 0.02); later(0.6, () => { if (!o) return; audio.office.inhale(); tween(0.8, (k) => { c.heat = 1 + Math.sin(k * Math.PI) * 0.8; }); }); later(1.5, () => { if (!o) return; go(o.R, POSES.rest, 0.75, 0.02); audio.office.exhale(); breathe(); }); }, // the third answer: say nothing, smoke
    // ash into the ashtray
    flick() { const c = lit(); if (!c) return; quiet(0); go(o.R, POSES.tray, 0.5, 0.015); later(0.55, () => { if (!o) return; audio.office.tap(); const m = o.crumb, from = c.ash.getWorldPosition(V()); c.ashLen = 0.003; tween(0.3, (k) => { m.visible = k < 1; m.position.set(mix(from.x, AT.tray.x, k), mix(from.y, DESK + 0.025, k * k), mix(from.z, AT.tray.z, k)); }); }); later(1.15, () => o && o.R.to === POSES.tray && go(o.R, POSES.rest, 0.55, 0.01)); }, // unless the hand is already doing something else
    papers() { audio.office.paper(); leanTo(V(-0.24, 1.06, -0.36), AT.chart.clone().add(V(0, 0, 0.012)), 34, 7); },
    read() { const n = spots.note; leanTo(o.s.note === 'up' ? n.clone().add(V(-0.05, 0.03, 0.34)) : n.clone().add(V(-0.02, 0.3, 0.17)), n, 33, 6); },
    burn() { o.s.burn = T.office.burnFast; }, // nobody smokes it any more: it burns down by itself
    // steps in the corridor, then somebody behind the glass
    approach() { for (let i = 0; i < 6; i++) later(i * 0.52, () => o && step({ x: -3.6 + i * 0.44, y: 0, z: -3.6 })); later(1.7, () => o && tween(1.5, (k) => setGhost(ease(k)))); },
    ill() { audio.office.cough(null); }, // in the receiver
    cough() { audio.office.cough(o.s.near ? spots.boss : spots.door); },
    enter() { // without knocking
      audio.office.doorOpens(spots.door); later(0.12, () => o && tween(0.55, (k) => { setDoor(ease(k) * 1.72); if (k > 0.25) setGhost(0); }));
      later(0.3, () => { if (!o) return; o.s.boss = true; tween(2.3, (k) => setBoss(0.12 + 0.88 * k)); for (let i = 0; i < 5; i++) later(i * 0.47, () => o && step({ x: -1.1, y: 0, z: -2.9 + i * 0.3 })); });
    },
    turn_up() { // the hand with the ring: the eyes go to it
      tween(0.95, (k) => { o.s.reach = k; setArm(); }); leanTo(V(-0.3, 1.13, -0.47), AT.knob.clone().add(V(-0.01, 0.045, -0.02)), 31, 3.2);
      later(1.05, () => { if (!o) return; audio.office.loud(1); tween(0.9, (k) => { o.s.turn = Math.sin(k * Math.PI) * 0.6 + k * 0.4; setArm(); }); });
      later(3.4, () => o && tween(0.8, (k) => { o.s.reach = 1 - k; o.s.turn = 0; setArm(); }));
    },
    leave() { // out, and the door
      if (o.s.reach) { const r = o.s.reach; tween(0.5, (k) => { o.s.reach = r * (1 - k); setArm(); }); }
      tween(0.55, (k) => setBoss(1, ease(k)), () => tween(1.7, (k) => setBoss(1 - 0.9 * k, 1), () => { setBoss(0); o.s.boss = false; tween(0.17, (k) => setDoor(1.72 * (1 - k)), slammed); }));
      for (let i = 0; i < 5; i++) later(0.35 + i * 0.42, () => o && step({ x: -1, y: 0, z: -1.7 - i * 0.35 }));
    },
    note_falls() { audio.office.noteFalls(spots.note); tween(2, (k) => setNote(k), () => { o.s.note = 'down'; }); },
    ring() { o.s.ring = true; o.s.nextRing = 0; },
    stop_ring() { o.s.ring = false; },
    // ---------- the telephone: the left hand has the receiver, the right one the dial and the cigarette ----------
    pick_up() { o.s.ring = false; quiet(1.4); leanTo(...TO_PHONE, 1.3); go(o.R, POSES.aside, 0.45); lift(0.1); later(1.3, () => o && !o.R.dialling && go(o.R, POSES.rest, 0.7)); },
    dial(again) {
      const c = lit(), digits = again ? [2] : [3, 1, 4], D = T.office.dial, start = 1.75; let at = 0;
      const plan = digits.map((n) => { const x = { n, at, back: (n + 1) * D.tick + 0.05 }; at += D.wind + x.back + D.gap; return x; }), end = start + at;
      quiet(end + 1.6); o.R.dialling = true; leanTo(...TO_PHONE, end + 0.3);
      // the cigarette on the edge of the ashtray, the hand out of the way, then the forefinger to the first hole
      if (c) { go(o.R, POSES.rim, 0.45, 0.025); later(0.47, () => { if (!o) return; c.where = 'rim'; c.g.position.copy(RIM.p); c.g.quaternion.setFromUnitVectors(Y, V(...RIM.c).normalize()); go(o.R, grasp(POSES.rim, G.open), 0.12); }); }
      later(0.9, () => o && go(o.R, finger(digits[0], 0, 0.075, 0.09), 0.55, 0.02)); lift(0.25);
      later(start, () => o && audio.office.dial(spots.phone, plan, again));
      plan.forEach(({ n, at, back }, i) => {
        later(start + at - 0.2, () => o && go(o.R, finger(n, 0), 0.2)); // into the hole
        later(start + at, () => { if (!o) return; o.R.to = finger(n, 0); tween(D.wind, (k) => { o.s.dial = ease(k) * DIAL.turn(n); go(o.R, finger(n, o.s.dial), 0); }, () => { // round to the stop; out; the disc ticks its way back
          const next = plan[i + 1]; if (next) go(o.R, finger(next.n, 0, 0.022), back + D.gap - 0.22); tween(back, (k) => { o.s.dial = (1 - k) * DIAL.turn(n); });
          if (!next) { go(o.R, finger(n, o.s.dial, 0.05, 0.03), 0.3); later(0.3, () => o && go(o.R, late(grasp(POSES.rim, G.smoke)), 0.6, 0.02)); later(0.95, () => { if (!o) return; o.R.dialling = false; if (c) c.where = 'hand'; go(o.R, POSES.rest, 0.7, 0.03); }); }
        }); });
      });
    },
    dial_again() { ACTS.dial(true); },
    put_down() { hangUp(0); },
    // she has hung up: he listens, takes it from his ear, looks at it, and only then puts it down
    hang_up() { audio.office.busy(); later(1, () => o && go(o.H, POSES.seen, 0.8)); hangUp(3); },
    list() { audio.beep(1, 900); tween(1, (k) => { o.s.crt = k < 1 && Math.sin(k * 31) < 0 ? 0.15 : 1; if (k > 0.5 && !o.s.page) page(1); }); }, // the monitor blinks and shows the staff
    // the end of a cigarette: down into the ashtray, pressed three times, a spark, and it stays there, bent; the fingers let go of it and open
    stub() {
      const s = o.s, i = s.butts, c = lit(); if (!c) return; quiet(2.2); s.butts = i + 1; leanTo(V(0.12, 1.1, -0.3), AT.tray.clone().setY(DESK + 0.05), 36, 1.75);
      const spot = AT.tray.clone().add(V(0.004, 0.02, 0.004)), press = (deep, x) => smoking(spot.clone().addScaledVector(V(...STUB.c).normalize(), -mix(0.012 + 0.046 * c.left, 0.017, x) - 0.002).add(V(0, 0.004 - deep, 0)).toArray(), STUB.c, STUB.y, 0, G.pinch, PINCH);
      go(o.R, press(-0.012, 0), 0.5, 0.03); tween(0.45, (k) => { s.pinch = ease(k); });
      [0.3, 0.7, 1].forEach((x, n) => { const at = 0.52 + n * 0.24, was = [0, 0.3, 0.7][n]; later(at, () => { if (!o) return; n || audio.office.tap(); audio.office.paper(); go(o.R, press(0.002, x), 0.12); tween(0.12, (k) => { c.crush = mix(was, x, k); c.heat = 1 - c.crush; }); if (n < 2 && c.left > 0) { const at = c.ember.getWorldPosition(V()); tween(0.22, (k) => { o.spark.visible = k < 1; o.spark.position.copy(at).add(V(0.03 * k * (n ? -1 : 1), 0.035 * k - 0.05 * k * k, 0.02 * k)); o.spark.scale.setScalar(0.016 * (1 - k) + 0.004); }); } }); later(at + 0.13, () => o && n < 2 && go(o.R, press(-0.004, x), 0.1)); });
      later(1.28, () => { if (!o) return; c.bent = LYING[i].bent; c.crush = 1; c.heat = 0; go(o.R, grasp(press(-0.002, 1), G.open), 0.22); lay(c, LYING[i].p, LYING[i].q, 0.2); tween(T.office.smoulder, (k) => { c.smoke = c.left > 0 ? 0.6 * (1 - k) : 0; }); });
      later(1.55, () => o && go(o.R, HOVER, 0.45)); later(2.05, () => o && go(o.R, POSES.gone, 0.7));
    },
    another() { // …and a new one, that lasts through the telephone calls
      quiet(6.9); ACTS.stub(); later(2.8, () => { if (!o || o.s.butts > 1) return; fresh(o.cigs[1], false); o.s.burn = T.office.burnSlow; ACTS.lighter(); }); later(6.3, () => o && ACTS.exhale());
    },
    take_note() { // two fingers under its corner, up to the eyes, into the pocket
      const n = o.note, at = n.position.clone().add(V(0.05, 0.012, 0.03)), take = pose(G.pinch, [0, 0, 0], [-0.36, -0.3, -0.88], [-0.12, 0.92, -0.36]); o.s.taking = true; take.at.copy(at).sub(V(0.024, 0.142, -0.06).applyQuaternion(take.q)); quiet(3);
      go(o.R, late(take), 0.6, 0.03); later(0.62, () => { if (!o) return; audio.office.paper(); const inv = o.R.now.q.clone().invert(), p = n.position.clone().sub(o.R.now.at).applyQuaternion(inv), q = inv.clone().multiply(n.quaternion); o.s.noteHeld = { p, q }; const h = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25, -0.12, 0.05)).multiply(q.clone().invert()); go(o.R, { g: G.pinch, head: 1, q: h, at: V(0.05, -0.06, -0.33).sub(p.clone().applyQuaternion(h)) }, 0.7, 0.04); }); // its written side to the eyes
      later(2, () => o && go(o.R, { ...POSES.gone, g: G.pinch }, 0.6)); later(2.65, () => { if (!o) return; n.visible = false; o.s.noteHeld = null; o.s.taking = false; o.s.note = 'gone'; });
    },
    lights_out() { audio.office.click(spots.door); o.s.off = true; later(0.9, () => o && tween(0.8, (k) => { o.s.fade = k; })); for (let i = 0; i < 5; i++) later(1.2 + i * 0.5, () => o && step({ x: -1, y: 0, z: -1.5 - i * 0.6 })); later(3.3, () => o && audio.office.slam(spots.door));
      for (let i = 0; i < 11; i++) later(4.3 + i * 0.34 + (i > 5 ? 0.4 : 0), () => o && audio.office.stair()); // two flights
      for (const at of [9.2, 9.9, 10.3]) later(at, () => o && audio.office.carDoor());
      later(11, () => o && audio.office.engine(4.8));
    },
  };
  function scrap(p) { for (const l of Object.values(p.L)) l.dispose?.(); p.extra.forEach((x) => x.dispose()); p.k.dispose(); renderer.renderLists.dispose(); }
  // the left hand to the receiver, up with it and to the ear
  function lift(at) { later(at, () => { if (!o) return; go(o.H, grasp(POSES.away, G.reach), 0); go(o.H, late(POSES.cradle), 0.62, 0.1); }); later(at + 0.64, () => { if (!o) return; o.s.ring = false; o.s.shiver = 0; o.s.receiver = 'hand'; audio.office.receiver(spots.phone); go(o.H, POSES.ear, 0.85, 0.05); }); }
  // …and back where it belongs, however long it takes until then
  function hangUp(at) { quiet(at + 1.4); if (lit()?.where === 'hand') { later(at, () => o && go(o.R, POSES.aside, 0.45)); later(at + 1.2, () => o && lit()?.where === 'hand' && go(o.R, POSES.rest, 0.6)); } // out of the way of the other arm
    later(at, () => o && go(o.H, POSES.cradle, 0.75, 0.06)); later(at + 0.77, () => { if (!o) return; audio.office.receiver(spots.phone); putBack(); go(o.H, grasp(POSES.cradle, G.reach), 0.18); }); later(at + 0.96, () => o && go(o.H, POSES.away, 0.6, 0.05)); }
  function putBack() { o.s.receiver = 'down'; o.handset.position.copy(CRADLE.p); o.handset.quaternion.copy(CRADLE.q); o.s.cord = 2; }
  const finger = (n, turned, up = 0, aside = 0) => { const h = POINTING.clone(); return { g: G.point, q: h, at: hole(n, turned).add(V(aside, up, aside * 0.6)).sub(TIP.clone().applyQuaternion(h)) }; };
  function slammed() { setGhost(0); audio.office.slam(spots.door); o.s.shake = 0.5; o.s.blink = 0; }
  function breathe() { const c = V(0, 0, -1).applyQuaternion(camera.quaternion); o.s.puff = Array.from({ length: 14 }, (_, i) => ({ t: -i * 0.07, p: camera.position.clone().addScaledVector(c, 0.16).add(V(0.01, -0.07, 0)), v: c.clone().multiplyScalar(0.42 + Math.random() * 0.2).add(V((Math.random() - 0.5) * 0.16, 0.02 + Math.random() * 0.12, 0)) })); }
  // The head goes closer to something for a while; looking around ends it
  function leanTo(eye, at, fov, seconds, still = false) { lean = { from: lean && { p: camera.position.clone(), yaw: camera.rotation.y, pitch: camera.rotation.x, fov: camera.fov }, still, eye, fov, t: seconds, k: 0, moved: 0, yaw: Math.atan2(eye.x - at.x, eye.z - at.z), pitch: Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z)) }; }

  const ahead = (at) => { const c = V(0, 0, -1).applyQuaternion(camera.quaternion), d = at.clone().sub(camera.position).normalize(); return Math.acos(clamp(c.dot(d), -1, 1)); }; // radians off the middle of the view
  // what can be touched whenever nothing more important goes on
  const THINGS = [['ash', 'ash', 'flick', 0.2], ['chart', 'papers', 'papers', 0.24], ['note', 'note', 'read', 0.17]];

  const api = {
    spots,
    get on() { return !!o; },
    get scene() { return o?.scene; },
    get state() { return o && { ...o.s, puff: undefined, noteHeld: undefined, hands: o.hands.map((h) => [h.arm.mesh.visible, ...h.now.at.toArray()]), cigs: o.cigs.map((c) => ({ shown: c.g.visible, where: c.where, crush: c.crush, heat: c.heat, smoke: c.smoke, at: c.g.position.toArray() })), lighter: o.lighter.visible, cig: o.s.butts < 2 ? o.cigs[o.s.butts].left : 0, yaw, pitch, lean: !!lean, ghost: o.ghost.material.opacity, shadow: !!o.L.lamp.shadow.map, handset: o.handset.position.y - DESK, phoneAt: o.handset.position.toArray(), door: -o.leaf.rotation.y }; }, // tests
    onTouch: null, // tests and the log: which thing was touched
    enter(d = {}) {
      if (!o) { if (!made) run(api.prepare()); o = made; made = null; o.home = camera.parent; o.scene.add(camera); camera.add(o.face); }
      tweens = []; look = lean = null; yaw = 0; pitch = T.office.pitch;
      Object.assign(o.s, { black: false, fade: 0, past: clamp(+(d.past ?? d.dark) || 0, 0, 1), off: false, ring: false, shake: 0, puff: [], reach: 0, turn: 0, burn: 1, shiver: 0, blinks: 0, butts: 0, quiet: 0, flame: 0, dial: 0, noteHeld: null, taking: false });
      o.puffs.visible = o.lighter.visible = o.spark.visible = o.crumb.visible = false; o.note.visible = true; fresh(o.cigs[0]); o.cigs[1].g.visible = false; o.R.dialling = false; o.s.crt = 1; putBack(); setDoor(0); setGhost(0); setBoss(0); setNote(0); o.s.note = 'up'; o.s.boss = false; if (o.s.page) page(0);
      go(o.R, POSES.rest, 0); go(o.H, POSES.away, 0);
      camera.fov = T.office.fov; camera.updateProjectionMatrix();
      audio.indoors(true); audio.office.start(spots.lamp, AT.radio); audio.office.radio('off'); audio.office.loud(0.5); o.s.radio = 'off';
      document.body.classList.add('office');
      update(0, {});
    },
    // built beforehand, behind the menu (loader.js); forget: nobody is going there
    *prepare() { const place = yield* build(); yield* prepare(place.scene, [place.face]); made = place; },
    forget() { if (made) scrap(made); made = null; },
    get face() { return o?.face; },
    leave() {
      if (!o) return;
      camera.remove(o.face); o.home.add(camera); camera.fov = T.fov; camera.updateProjectionMatrix();
      scrap(o);
      o = null; tweens = [];
      audio.indoors(false);
      document.body.classList.remove('office');
    },
    // Things that are not as the scene needs them jump into place
    stage(want) {
      const s = o?.s; if (!s) return;
      if ('black' in want && want.black !== s.black) { s.black = want.black; if (want.black) { s.fade = 1; fresh(o.cigs[0], false); } else tween(T.office.wake, (k) => { s.fade = 1 - ease(k); }); }
      if ('boss' in want && (want.boss !== s.boss || (want.boss && s.near < 1))) { s.boss = want.boss; setBoss(want.boss ? 1 : 0); setDoor(want.boss ? 1.72 : 0); setGhost(0); }
      if ('note' in want && want.note !== s.note) { s.note = want.note; o.note.visible = want.note !== 'gone'; setNote(want.note === 'up' ? 0 : 1); }
      if ('butts' in want && want.butts !== s.butts) { s.butts = want.butts; o.cigs.forEach((c, i) => { if (i < s.butts) dead(c, i); else c.g.visible = false; }); s.burn = T.office.burnSlow; const c = o.cigs[s.butts]; if (c) fresh(c); go(o.R, c ? POSES.rest : POSES.gone, 0); } // how many have been put out; the next one is in the hand
      if ('radio' in want && want.radio !== s.radio) { s.radio = want.radio; audio.office.radio(want.radio); if (want.radio === 'music') audio.office.loud(0.5); }
      if ('page' in want && want.page !== s.page) page(want.page);
    },
    act(name) { if (!ACTS[name]) throw new Error('office: no act ' + name); if (o) ACTS[name](); },
    acts: ACTS,
    lookAt(at, seconds) { if (lean) lean.out = true; const d = at.clone().sub(EYE); look = { t: seconds, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) - 0.06 }; },
    // The head close to the computer (computer.js), so close that the glass fills this box of the window (pixels: x, y = its middle, h); null = back. at once: the phone was turned
    toScreen(box, atOnce) {
      if (!box) { if (lean) lean.out = true; return; }
      const fov = 30, metre = box.h / SCREEN.h, eye = V((innerWidth / 2 - box.x) / metre, DESK + SCREEN.y + (box.y - innerHeight / 2) / metre, SCREEN.z + 0.0055 + innerHeight / 2 / metre / Math.tan((fov / 2 / 180) * Math.PI));
      leanTo(eye, eye.clone().add(V(0, 0, -1)), fov, Infinity, true); if (atOnce) { lean.k = 1; lean.from = null; }
    },
    // where the corners of the glass are in the window now, and how close the head is (0–1)
    glass: () => GLASS.map((c) => { const p = c.clone().project(camera); return [((p.x + 1) / 2) * innerWidth, ((1 - p.y) / 2) * innerHeight]; }),
    get close() { return lean?.still ? ease(lean.k) : 0; },
    staff: () => null, // the rows of the list (computer.js knows who is going)
    repaint() { if (o?.s.page) page(1); },
    facing: (name) => !lean && ahead(spots[name]) < 0.3,
    offer() { // the ✋ button: the thing in the middle of the view
      if (!o || o.s.boss || o.s.black || o.s.off || o.s.fade > 0.3 || lean || o.s.quiet > 0 || o.hands.some((h) => h.busy)) return null;
      const t = THINGS.filter(([, spot]) => (spot !== 'ash' || lit()?.left > 0.02) && (spot !== 'note' || o.s.note !== 'gone')).map((x) => [x, ahead(spots[x[1] === 'papers' ? 'chart' : x[0]])]).filter(([x, a]) => a < x[3]).sort((a, b) => a[1] - b[1])[0]?.[0];
      return t ? { label: api.labels[t[1]], go: () => { api.onTouch?.(t[1]); ACTS[t[2]](); } } : null;
    },
    labels: {},
    get clock() { const [a, b] = T.office.clock; return (a + (b - a) * (o?.s.past || 0)) * 3600; }, // for the label of the cassette
    relight() { if (o) o.L.lamp.shadow.needsUpdate = true; }, // the picture card has forgotten everything: count the shadow of the lamp again
    save: () => (o ? { past: +o.s.past.toFixed(3) } : null),
    load(d) { d ? api.enter(d) : api.leave(); },
    update,
    // points of the head of the boss (tests: it must never be in the picture by the desk)
    headPoints() { const g = o.k.geometry.boss_head.attributes.position, out = []; o.boss.updateMatrixWorld(); for (let i = 0; i < g.count; i += 3) { const p = V().fromBufferAttribute(g, i); if (p.y > BOSS.neck + 0.05) out.push(p.applyMatrix4(o.boss.matrixWorld)); } return out; },
  };
  return api;

  // ---------- every step of the game ----------
  function update(dt, inp) {
    if (!o) return;
    const s = o.s; time += dt;
    for (const t of [...tweens]) { t.t += dt; const k = Math.min(1, t.t / t.seconds); t.fn(k); if (k === 1) { tweens = tweens.filter((x) => x !== t); t.done?.(); if (!o) return; } }
    // looking around: limits of a man in a chair; with the boss by the desk the picture ends at his collar
    const lx = inp.lookX || 0, ly = inp.lookY || 0, L = T.office.limits;
    if (look) { const k = 1 - Math.exp(-dt / T.office.lookTurn); yaw += wrap(look.yaw - yaw) * k; pitch += (look.pitch - pitch) * k; if ((look.t -= dt) <= 0) look = null; } else if (!lean) { yaw -= lx; pitch -= ly; }
    if (lean?.out && lean.from) Object.assign(lean, { eye: camera.position.clone(), yaw: camera.rotation.y, pitch: camera.rotation.x, fov: camera.fov, from: null, k: 1 }); // turned back half-way: from there
    if (lean) { lean.moved += Math.abs(lx) + Math.abs(ly); if ((lean.t -= dt) <= 0 || lean.moved > 0.12) lean.out = true; lean.k = clamp(lean.k + (lean.out ? -dt : dt) / T.office.lean, 0, 1); if (lean.k === 1) lean.from = null; if (lean.out && lean.k === 0) lean = null; }
    yaw = clamp(yaw, L.right, L.left);
    const top = mix(L.up, T.office.bossPitch, ease(clamp((s.near - 0.3) / 0.35, 0, 1)));
    pitch = clamp(pitch, L.down, top);
    const k = lean ? ease(lean.k) : 0, calm = lean?.still ? 1 - k : 1, breath = Math.sin(time * 1.5) * 0.0022 * calm, f0 = lean?.from, yaw0 = f0 ? f0.yaw : yaw, pitch0 = f0 ? f0.pitch : pitch, fov0 = f0 ? f0.fov : T.office.fov;
    camera.position.copy(f0 ? f0.p : EYE); if (lean) camera.position.lerp(lean.eye, k); camera.position.y += breath;
    const fov = lean ? mix(fov0, lean.fov, k) : T.office.fov;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const shake = (s.shake = Math.max(0, (s.shake || 0) - dt * 1.6)) ** 2 * 0.02;
    camera.rotation.set((lean ? mix(pitch0, lean.pitch, k) : pitch) + Math.sin(time * 70) * shake, lean ? yaw0 + wrap(lean.yaw - yaw0) * k : yaw, Math.sin(time * 0.7) * 0.002 * calm, 'YXZ');
    camera.updateMatrixWorld();

    // ---------- light: a desk lamp, a screen, a tired fluorescent lamp; outside it is night ----------
    s.past = Math.min(1, s.past + dt / T.office.lasts); if (Math.floor(api.clock / 60) !== s.minute) page(s.page || 0); // the clock on the screen
    const I = T.office.light;
    if ((s.blink -= dt) <= 0) { s.blink = mix(...T.office.blinkEvery, Math.random()); s.blinks = 2 + Math.floor(Math.random() * 3); s.nextBlink = 0; } // the fluorescent lamp stutters
    if (s.blinks > 0 && (s.nextBlink -= dt) <= 0) { s.low = !s.low; s.nextBlink = s.low ? 0.05 + Math.random() * 0.06 : 0.08 + Math.random() * 0.22; if (!s.low) { s.blinks--; audio.office.tink(spots.lamp); } }
    const tube = s.off ? 0 : s.low && s.blinks > 0 ? 0.5 : 1 - 0.03 * Math.random();
    if (!(s.blinks > 0)) s.low = false;
    if (Math.abs(tube - s.tubeLevel) > 0.2 || dt === 0) audio.office.hum(tube * (1 - (s.fade || 0) * 0.5)); s.tubeLevel = tube;
    const on = s.off ? 0 : 1;
    const seen = 1 - (s.fade || 0); // in the dark not even the hands are lit
    o.L.sky.intensity = I.sky * mix(0.4, 1, tube) * seen; o.L.tube.intensity = I.tube * tube * seen; o.L.lamp.intensity = I.lamp * on * seen; o.L.crt.intensity = I.crt * (0.96 + Math.random() * 0.04) * seen;
    o.tubeLight.material.color.setRGB(0.96, 1, 0.9).multiplyScalar(0.12 + 0.88 * tube); o.bulb.material.color.setRGB(1, 0.86, 0.6).multiplyScalar(on ? 1 : 0.1); o.beam.visible = !!on; o.crt.material.emissiveIntensity = (0.9 + Math.random() * 0.03) * s.crt;
    o.mirror.material.color.setRGB(0.8, 0.85, 0.72).multiplyScalar(0.3 * tube); o.mirror2.material.color.setRGB(1, 0.6, 0.28).multiplyScalar(0.36 * on);
    const glow = s.tubeLevel * 0.2 + 0.8; o.pane.material.color.setRGB(0.66 * glow, 0.62 * glow, 0.46 * glow);
    s.fell = (s.fell || 0) + dt; // the snow: falls()

    // ---------- the hands and what they hold ----------
    s.quiet = Math.max(0, s.quiet - dt);
    o.hands.forEach((h) => place(h, dt));
    if (o.lighter.visible) { inHand(o.H, 'lighter', o.lighter); o.lighter.updateMatrixWorld(); if (!(s.flame > 0) && o.spark.visible && lit()?.heat === 0) o.spark.position.copy(LIGHTER).applyMatrix4(o.lighter.matrixWorld); }
    { // the flame stands on the lighter and lights the fingers; during a call the lit desk throws a little light on the hand by the ear. ponytail: both borrow the lamp of the corridor, dark as long as the door is closed: one light less in every shader
      const f = o.flame, on = s.flame > 0, H = o.L.hall, borrow = (p, color, much) => { H.position.copy(p); H.color.setHex(color); H.intensity = much; o.borrowed = true; }; f.visible = on;
      if (on) { const p = LIGHTER.clone().add(V(0, 0.004, 0)).applyMatrix4(o.lighter.matrixWorld), w = s.flame; f.scale.set(w * (0.88 + Math.random() * 0.24), w * (0.85 + Math.random() * 0.3), 1); f.position.copy(camera.worldToLocal(p.clone())); p.y += 0.02; p.addScaledVector(V(0, 0.2, 1).applyQuaternion(camera.quaternion), 0.07); borrow(p, 0xff9a45, I.flame * w * (0.85 + Math.random() * 0.3)); }
      else if (s.receiver === 'hand') borrow(o.H.now.at.clone().add(V(0.2, 0.02, 0.1).applyQuaternion(camera.quaternion)), 0xffb27a, I.bounce);
      else if (s.taking && !s.off) borrow(o.R.now.at.clone().add(V(0.02, 0.16, 0.14)), 0xffb27a, I.bounce);
      else if (o.borrowed) { o.borrowed = false; H.position.set(-1.2, 1.9, -3.2); H.color.setHex(0xe8dca0); setDoor(-o.leaf.rotation.y); }
    }
    if (s.noteHeld) { o.note.position.copy(s.noteHeld.p).applyQuaternion(o.R.now.q).add(o.R.now.at); o.note.quaternion.copy(o.R.now.q).multiply(s.noteHeld.q); }
    if (s.receiver === 'hand') { inHand(o.H, 'receiver', o.handset); s.cord = 2; }
    o.disc.quaternion.setFromAxisAngle(Y, -0.42).multiply(q0.setFromAxisAngle(X, DIAL.tilt)).multiply(q0.setFromAxisAngle(Z, -s.dial));
    o.cigs.forEach((c, i) => {
      if (!c.g.visible) return;
      if (c.where === 'hand') inHand(o.R, 'cig', c.g, s.pinch && { p: HELD.cig.p.clone().lerp(PINCH.at, s.pinch), q: HELD.cig.q.clone().slerp(HELD.pinched.q, s.pinch) } || undefined);
      if (c.where === 'lips') { c.g.position.copy(LIPS.p).applyQuaternion(camera.quaternion).add(camera.position); c.g.quaternion.setFromUnitVectors(Y, LIPS.c).premultiply(camera.quaternion); }
      const live = c.heat > 0 && c.left > 0; if (live && i === s.butts) { c.left = Math.max(0, c.left - (dt / T.office.smoke) * s.burn); c.ashLen = Math.min(0.02, c.ashLen + (dt / T.office.smoke) * 0.052 * s.burn); if (!c.left) c.smoke = 0; }
      const len = mix(0.012 + 0.046 * c.left, 0.016, c.crush), ashL = mix(c.ashLen, 0.004, c.crush); c.len = len + ashL;
      c.stick.rotation.set(c.bent * c.crush, 0, c.crush * 0.35); c.paper.scale.set(1 + c.crush * 0.22, len, 1 - c.crush * 0.2); c.ash.position.y = len + 0.001; c.ash.scale.set(1 + c.crush * 0.3, Math.max(0.003, ashL), 1); c.ember.position.y = len - 0.001; c.ember.visible = c.halo.visible = live;
      const pulse = c.heat * (0.8 + Math.sin(time * 2.3) * 0.14 + Math.random() * 0.1); c.ember.material.color.setRGB(Math.min(1, 0.25 + c.heat), 0.27 * pulse, 0.06 * c.heat); c.halo.position.y = len + 0.005; c.halo.material.color.setRGB(0.55 * pulse, 0.17 * pulse, 0.04 * pulse);
    });
    o.scene.updateMatrixWorld();
    const burning = lit(), butt = o.cigs[s.butts - 1];
    o.ribbons.forEach((m, r) => { // two threads of smoke (curl()); one of them stays with the butt for a while
      const from = m.userData.from = r && butt?.smoke > 0 ? butt : burning; m.userData.thick = from ? from.smoke * (from === butt ? 1.2 : 1) : 0; m.visible = m.userData.thick > 0.01;
    });
    if (s.puff.length) { // the breath
      const p = o.puffs.geometry.attributes.position, c = o.puffs.geometry.attributes.color; o.puffs.visible = true;
      s.puff.forEach((q, i) => { q.t += dt; if (q.t > 0) { q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(Math.exp(-dt * 1.3)); } const v = q.t < 0 ? 0 : Math.max(0, Math.min(1, q.t * 5) * (1 - q.t / 2.6)) * 0.1; p.setXYZ(i, q.p.x, q.p.y, q.p.z); c.setXYZ(i, v, v, v * 0.95); });
      p.needsUpdate = c.needsUpdate = true;
      if (s.puff.every((q) => q.t > 2.6)) { s.puff = []; o.puffs.visible = false; }
    }

    // ---------- the telephone ----------
    if (s.ring && (s.nextRing -= dt) <= 0) { s.nextRing = T.office.ringEvery; s.rings = (s.rings || 0) + 1; s.shiver = 1.15; audio.office.ring(spots.phone); }
    if (s.shiver > 0) { s.shiver -= dt; const q = s.shiver > 0 ? 1 : 0; o.handset.quaternion.copy(CRADLE.q).multiply(q0.setFromAxisAngle(Z, Math.sin(time * 90) * 0.02 * q)); o.handset.position.y = CRADLE.p.y + Math.abs(Math.sin(time * 75)) * 0.0024 * q; }
    o.dark.material.opacity = s.fade || 0; o.dark.visible = (s.fade || 0) > 0.002;
  }
  // What only the eye needs is worked out once a picture (onBeforeRender), not at every step of the game: the snow, the smoke, the cord
  function falls() { // grey in the dark, orange where a lamp shines behind it
    const p = o.snow.geometry.attributes.position, c = o.snow.geometry.attributes.color, far = 5.5, e = camera.position, dt = Math.min(0.1, o.s.fell || 0); o.s.fell = 0;
    for (let i = 0; i < p.count; i++) {
      let y = p.getY(i) - dt * (1.1 + (i % 7) * 0.13), z = p.getZ(i) + dt * (0.25 + (i % 5) * 0.05); if (y < 0) y += 4.5; if (z > -1) z -= 6.5; p.setY(i, y); p.setZ(i, z);
      const k = (far - e.x) / (p.getX(i) - e.x), py = e.y + (y - e.y) * k, pz = e.z + (z - e.z) * k; let l = 0; for (const [ly, lz, m] of o.lamps) l += 1 / (1 + ((pz - lz) ** 2 + (py - ly + m) ** 2) / (3.2 * m) ** 2) ** 2;
      l = Math.min(1, l); c.setXYZ(i, 0.13 + 0.87 * l, 0.135 + 0.5 * l, 0.16 + 0.16 * l);
    }
    p.needsUpdate = c.needsUpdate = true;
  }
  function curl(m, r) { // straight at first, then it curls and fades
    const { from, thick } = m.userData, tip = V(0, from.len, 0).applyMatrix4(from.stick.matrixWorld), across = V(1, 0, 0).applyQuaternion(camera.quaternion), thin = thick * clamp((tip.distanceTo(camera.position) - 0.35) / 0.35, 0.2, 1); // close to the eyes it would look like a hose
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color, n = p.count / 3;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), y = u * 0.4, a = time * 1.5 - y * 24 + r * 2.3, w = 0.0016 + u * (0.009 + r * 0.006), amp = Math.max(0, u - 0.12) ** 1.2 * 0.042, x = Math.sin(a) * amp + Math.sin(a * 0.43 + r) * amp * 1.5 + Math.sin(a * 1.9 + r * 4) * amp * 0.5 - u * 0.03, z = Math.cos(a * 0.7 + r) * amp * 0.6;
      const f = Math.min(1, u * 9) * (1 - u) ** 1.2 * T.office.smokeLook * thin * (0.65 + 0.35 * Math.sin(a * 1.3 + r * 3));
      for (let j = 0; j < 3; j++) { const e = j - 1; p.setXYZ(i * 3 + j, tip.x + x + across.x * e * w, tip.y + y, tip.z + z + across.z * e * w); const v = e ? 0 : f; c.setXYZ(i * 3 + j, v, v * 0.97, v * 0.9); }
    }
    p.needsUpdate = c.needsUpdate = true;
  }
  // The cord: from the telephone to the lower end of the receiver; on the desk while it is down, hanging and swaying while it is held
  function layLine() {
    const end = V(-0.09, -0.024, 0).applyQuaternion(o.handset.quaternion).add(o.handset.position), from = V(-0.095, 0.03, 0.02).applyMatrix4(PHONE), far = end.distanceTo(from), k = ease(clamp((far - 0.12) / 0.35, 0, 1));
    const rest = [V(0.545, 0.769, -0.75), V(0.52, 0.769, -0.83), V(0.575, 0.785, -0.9)];
    layCord(o.cord.geometry, [from, ...rest.map((p, i) => { const u = (i + 1) / 4, q = from.clone().lerp(end, u); q.y -= Math.sin(u * Math.PI) * (0.34 - 0.1 * Math.min(1, far)); q.z += Math.sin(u * Math.PI) * 0.07 + Math.sin(time * 1.7 + u * 2) * 0.008; q.x += Math.sin(time * 1.25 + u * 3) * 0.01; q.y = Math.max(DESK + 0.009, q.y); return p.clone().lerp(q, k); }), end]);
  }
}
