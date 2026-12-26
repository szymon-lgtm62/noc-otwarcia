import * as THREE from 'three';
import { T } from './tuning.js';
import { later } from './clock.js';
import { makeOffice, paintScreen, AT, BOSS, ELBOW, DESK, DOOR, LAMPS, ROOM, SCREEN, SMOKE, WINDOW } from './officemaker.js';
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

// Where the hand with the cigarette can be: the wrist, the way the fingers point, the back of the hand
const pose = (at, dir, back) => ({ at: V(...at), q: basis(V(...dir), V(...back)) });
const POSES = { rest: pose([0.415, 0.868, -0.6], [-0.68, 0.17, -0.7], [0.12, 0.98, 0.1]), tray: pose([0.42, 0.885, -0.68], [-0.8, -0.02, -0.4], [0.12, 0.55, -0.85]), mouth: pose([0.13, 1.0, -0.19], [-0.5, 0.8, -0.1], [0.1, 0.35, -0.95]) };
const NOTE = { up: { at: V(0.166, DESK + 0.32, SCREEN.z + 0.0145), r: [-0.02, 0, -0.08] }, down: { at: V(0.05, DESK + 0.043, -0.6), r: [-1.42, 0.09, 0.35] } }; // on the monitor, on the keyboard
const WALK = [V(-1.22, 0, -3.5), V(-1.22, 0, -2.5), V(-0.78, 0, -1.44)]; // the boss: the corridor, the doorway, by the desk
const EYE = V(0, T.office.eye, 0.05);

export function createOffice({ camera, renderer, audio, prepare }) {
  let made = null, o = null, look = null, lean = null, tweens = [], yaw = 0, pitch = 0, time = 0;
  const spots = { door: V(-1.22, 1.45, -2.7), boss: V(-0.78, 1.2, -1.44), radio: AT.knob, phone: AT.phone.clone().setY(DESK + 0.09), monitor: V(0, DESK + SCREEN.y, SCREEN.z), window: V(ROOM.r, 1.6, -1.5), chart: AT.chart.clone(), ash: AT.tray.clone().setY(DESK + 0.03), note: NOTE.up.at.clone(), lamp: V(0.1, ROOM.h - 0.1, -1.7) };
  const tween = (seconds, fn, done) => { tweens.push({ t: 0, seconds, fn, done }); };

  function* build() {
    const k = yield* makeOffice(), G = k.geometry, M = k.mats, scene = new THREE.Scene(), mesh = (g, m, at) => { const x = new THREE.Mesh(g, m); if (at) x.position.copy(at); return x; };
    const extra = []; // geometries and materials made here, thrown away together with the rest
    const own = (x) => (extra.push(x), x), basic = (p) => own(new THREE.MeshBasicMaterial(p)), quad = (w, h) => own(new THREE.PlaneGeometry(w, h));
    scene.background = new THREE.Color(0x0a0c12);
    scene.fog = new THREE.FogExp2(0x2c2a22, T.office.haze);
    // ---------- light ----------
    const L = { sky: new THREE.HemisphereLight(0xa8adb0, 0x4a3a22, 1), tube: new THREE.PointLight(0xe2ecd0, 1, 0, 1.6), day: new THREE.DirectionalLight(0x9db4d8, 1), lamp: new THREE.SpotLight(0xffb869, 1, 4, 1.12, 0.75, 1.6), hall: new THREE.PointLight(0xe8dca0, 0, 6, 1.4), crt: new THREE.PointLight(0x7f9cff, 1, 1.4, 1.6) };
    L.tube.position.set(0.1, ROOM.h - 0.22, -1.7); L.day.position.set(4, 2.6, -2.6); L.day.target.position.set(0, 0.9, -0.9); L.hall.position.set(-1.2, 1.9, -3.2); L.crt.position.set(0, DESK + 0.16, SCREEN.z + 0.1);
    L.lamp.position.copy(AT.head).add(V(-0.012, -0.012, 0.004)); L.lamp.target.position.set(0.1, DESK, -0.68);
    L.lamp.castShadow = true; L.lamp.shadow.mapSize.set(1024, 1024); L.lamp.shadow.autoUpdate = false; L.lamp.shadow.needsUpdate = true; L.lamp.shadow.camera.near = 0.02; L.lamp.shadow.bias = -0.0008; L.lamp.shadow.normalBias = 0.004; L.lamp.shadow.radius = 2.5; // counted once, and again only when the hand or the note has moved
    scene.add(...Object.values(L), L.day.target, L.lamp.target);
    // ---------- things that stand still ----------
    const room = mesh(G.room, M.room), desk = mesh(G.desk, M.desk);
    desk.castShadow = desk.receiveShadow = true; room.receiveShadow = true;
    const tubeLight = mesh(own(new THREE.CylinderGeometry(0.014, 0.014, 1.16, 8).rotateX(Math.PI / 2)), basic({ color: 0xf4ffe6, fog: false }), V(0.1, ROOM.h - 0.09, -1.7));
    const bulb = mesh(own(new THREE.SphereGeometry(0.03, 10, 8)), basic({ color: 0xffe0a8, fog: false }), AT.head.clone().add(V(-0.004, 0.012, 0)));
    const glass = own(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h, 10, 8)); for (let i = 0, p = glass.attributes.position; i < p.count; i++) { const x = p.getX(i) / SCREEN.w, y = p.getY(i) / SCREEN.h; p.setZ(i, 0.012 * (1 - (x * x + y * y) * 2)); } glass.computeVertexNormals();
    const crt = mesh(glass, own(new THREE.MeshPhongMaterial({ color: 0x0a0c10, emissive: 0xffffff, emissiveMap: k.tex.screenMap, specular: 0x000000 })), V(0, DESK + SCREEN.y, SCREEN.z + 0.0055));
    const contact = mesh(G.contact, basic({ color: 0x000000, alphaMap: k.tex.glow, transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }));
    const beam = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: k.tex.glow, color: 0x7a4c20, ...add }))); beam.position.copy(AT.head).add(V(-0.01, -0.03, 0.02)); beam.scale.set(0.34, 0.2, 1); // the glow under the shade
    scene.add(room, desk, contact, tubeLight, bulb, beam, crt);
    // ---------- the door, the corridor behind it, the man behind the glass ----------
    const leaf = new THREE.Group(), gl = DOOR.glass;
    leaf.position.set(DOOR.x0, 0, ROOM.back + 0.01);
    const cellQuad = (w, h, c) => { const g = quad(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) ? c.u1 : c.u0, uv.getY(i) ? c.v1 : c.v0); return g; };
    const pane = mesh(cellQuad(gl.w, gl.h, k.R.glass), basic({ map: k.tex.roomMap }), V(gl.x, gl.y, 0.0215));
    k.tex.shadow.wrapS = k.tex.shadow.wrapT = THREE.ClampToEdgeWrapping;
    const ghost = mesh(quad(gl.w, gl.h), basic({ color: 0x14110a, alphaMap: k.tex.shadow, transparent: true, opacity: 0, depthWrite: false }), V(gl.x, gl.y, 0.0225));
    leaf.add(mesh(G.leaf, M.room), pane, ghost);
    const hall = mesh(cellQuad(3.4, 2.75, k.R.hall), basic({ map: k.tex.roomMap }), V(-1.3, 1.375, -4.3)), hallFloor = mesh(cellQuad(3.4, 1.7, k.R.floor), basic({ map: k.tex.roomMap, color: 0x8f8a6c }), V(-1.3, 0, -3.5)); hallFloor.rotation.x = -Math.PI / 2;
    const corridor = new THREE.Group(); corridor.add(hall, hallFloor); corridor.visible = false;
    scene.add(leaf, corridor);
    // ---------- the boss ----------
    const suit = own(new THREE.MeshLambertMaterial({ map: k.tex.roomMap, vertexColors: true })), black = basic({ color: 0x080706, fog: false }), boss = new THREE.Group(), flesh = own(M.flesh.clone());
    const arm = { upper: mesh(G.boss_upper, suit), fore: mesh(G.boss_fore, suit), palm: mesh(G.boss_palm, flesh) };
    boss.add(mesh(G.boss_body, suit), mesh(G.boss_head, black), ...Object.values(arm)); boss.visible = false;
    scene.add(boss);
    // ---------- outside ----------
    const W = 7.4, H = W * 160 / 256, view = V(5.5, 2.1, -4.9), side = (m) => { m.rotation.y = -Math.PI / 2; return m; };
    const day = side(mesh(quad(W, H), basic({ map: k.tex.day, fog: false }), view)), flats = side(mesh(quad(W, H), basic({ map: k.tex.flats, ...add }), view.clone().add(V(-0.02, 0, 0))));
    const lamps = LAMPS.map(([x, y]) => { const m = side(mesh(quad(1.5, 1.5), basic({ map: k.tex.glow, color: 0xffa64a, ...add }), V(view.x - 0.04, view.y + H / 2 - (y / 160) * H, view.z - W / 2 + (x / 256) * W))); m.userData.on = 0; return m; });
    const N = 130, flakes = own(new THREE.BufferGeometry()), fp = new Float32Array(N * 3); for (let i = 0; i < N; i++) fp.set([2 + Math.random() * 3, Math.random() * 4.5, -7.5 + Math.random() * 6.5], i * 3); flakes.setAttribute('position', new THREE.BufferAttribute(fp, 3));
    const snow = new THREE.Points(flakes, own(new THREE.PointsMaterial({ color: 0xffffff, size: 0.045, fog: false, transparent: true, opacity: 0.75 }))); snow.frustumCulled = false;
    const wz = (WINDOW.z0 + WINDOW.z1) / 2, wy = (WINDOW.y0 + WINDOW.y1) / 2;
    const mirror = side(mesh(quad(0.5, 0.2), basic({ map: k.tex.glow, color: 0xcfd8b8, ...add }), V(ROOM.r - 0.004, 1.98, wz + 0.1))), mirror2 = side(mesh(quad(0.34, 0.34), basic({ map: k.tex.glow, color: 0xff9a4a, ...add }), V(ROOM.r - 0.004, 1.2, wz + 0.32))); // at night the panes show the lamps of the room
    const slush = mesh(own(new THREE.SphereGeometry(1, 14, 6)), own(new THREE.MeshLambertMaterial({ color: 0xaab2bd })), V(ROOM.r + 0.09, WINDOW.y0 + 0.02, wz)); slush.scale.set(0.05, 0.05, (WINDOW.z1 - WINDOW.z0) / 1.9);
    scene.add(day, flats, ...lamps, snow, mirror, mirror2, slush);
    // ---------- the hand, the cigarette, its smoke ----------
    const arm0 = new THREE.Group(), palm = mesh(G.hand, M.flesh), cig = new THREE.Group(), cylinder = (r0, r1, h) => own(new THREE.CylinderGeometry(r0, r1, h, 8).translate(0, h / 2, 0));
    palm.castShadow = true; palm.receiveShadow = true;
    cig.position.copy(SMOKE.at); cig.quaternion.setFromUnitVectors(V(0, 1, 0), SMOKE.dir);
    const paper = mesh(cylinder(0.0041, 0.0041, 1), own(new THREE.MeshLambertMaterial({ color: 0xded8c8 }))), filter = mesh(cylinder(0.0042, 0.0042, 0.026), own(new THREE.MeshLambertMaterial({ color: 0xa9682f })), V(0, -0.03, 0)), ash = mesh(cylinder(0.0032, 0.0041, 1), own(new THREE.MeshLambertMaterial({ color: 0x8d8a84 }))), ember = mesh(cylinder(0.0043, 0.0042, 0.0035), basic({ color: 0xff5a1e, fog: false })), halo = new THREE.Sprite(own(new THREE.SpriteMaterial({ map: k.tex.glow, color: 0xff4a12, ...add }))); halo.scale.setScalar(0.05);
    cig.add(paper, filter, ash, ember, halo); arm0.add(palm, cig);
    const sleeve = mesh(G.sleeve, M.flesh); sleeve.castShadow = true;
    const SEG = 26, ribbons = [0, 1].map(() => { const g = own(new THREE.BufferGeometry()), idx = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SEG * 9), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SEG * 9), 3)); for (let i = 0; i < SEG - 1; i++) for (const s of [0, 1]) { const a = i * 3 + s; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } g.setIndex(idx); const m = mesh(g, basic({ vertexColors: true, side: THREE.DoubleSide, ...add })); m.frustumCulled = false; return m; });
    const crumb = mesh(own(new THREE.SphereGeometry(0.0045, 5, 4)), ash.material); crumb.visible = false;
    scene.add(arm0, sleeve, ...ribbons, crumb);
    const PUFFS = 14, pg = own(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3)); pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(PUFFS * 3), 3));
    const puffs = new THREE.Points(pg, own(new THREE.PointsMaterial({ map: k.tex.glow, size: 0.42, vertexColors: true, ...add }))); puffs.frustumCulled = false; puffs.visible = false;
    scene.add(puffs);
    // ---------- the note, the receiver ----------
    const note = mesh(G.note, own(new THREE.MeshLambertMaterial({ map: k.tex.deskMap, vertexColors: true, side: THREE.DoubleSide }))); note.castShadow = note.receiveShadow = true;
    const tape = mesh(quad(0.034, 0.013), basic({ color: 0xcfc59a, transparent: true, opacity: 0.55 }), V(0, 0.055, 0.0012)); note.add(tape);
    const phone = new THREE.Group(), handset = mesh(G.handset, M.desk), cord = mesh(G.cord, M.desk); phone.position.copy(AT.phone); phone.rotation.y = -0.42; handset.position.set(0, 0.127, -0.045); phone.add(handset); handset.castShadow = true;
    scene.add(note, phone, cord);
    // ---------- in front of the eyes: the dark, the flame of the lighter ----------
    const dark = mesh(quad(2, 1), basic({ color: 0x000000, transparent: true, opacity: 1, depthTest: false, depthWrite: false, fog: false }), V(0, 0, -0.12)), flame = new THREE.Group(); dark.renderOrder = 20;
    for (const [w, h, c, y] of [[0.17, 0.2, 0x4a1c06, 0.012], [0.03, 0.074, 0xff8a26, 0.012], [0.014, 0.042, 0xffe9b0, 0.004], [0.013, 0.014, 0x3a62ff, -0.017]]) { const m = mesh(quad(w, h), basic({ map: k.tex.glow, color: c, depthTest: false, ...add }), V(0, y, 0)); m.renderOrder = 21; flame.add(m); }
    flame.position.set(0.012, -0.052, -0.2); flame.visible = false;
    const face = new THREE.Group(); face.add(dark, flame);
    return { k, scene, L, tubeLight, bulb, beam, crt, leaf, pane, ghost, corridor, hall, hallFloor, boss, suit, flesh, arm, day, flats, lamps, snow, mirror, mirror2, slush, arm0, sleeve, cig, paper, ash, ember, halo, ribbons, crumb, puffs, note, handset, phone, dark: dark, flame, face, extra,
      // how things are now
      s: { dark: 0.1, black: false, boss: false, note: 'up', cig: 1, radio: 'off', page: 0, off: false, ring: false, near: 0, reach: 0, tubeLevel: 1, blink: 6, ashLen: 0.004, mouth: 0, pose: 'rest', puff: [], burn: 1 } };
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
  const page = (n) => { const { c, g } = o.k.screen; o.s.page = n; paintScreen(g, c.width, c.height, n); o.k.tex.screenMap.needsUpdate = true; };
  function setDoor(a) { o.leaf.rotation.y = -a; o.corridor.visible = a > 0.01; o.L.hall.intensity = T.office.hall * clamp(a, 0, 1); }
  function setGhost(k) { // the man behind the glass: far away a pale blur, close to it dark and sharp
    o.ghost.material.opacity = k * 0.86; const z = mix(1.55, 0.92, k), t = o.k.tex.shadow; // a repeat over 1 makes him smaller
    t.repeat.set(z, z); t.offset.set((1 - z) / 2 + (1 - k) * 0.12, (1 - z) / 2 + 0.05);
  }
  const step = (at) => audio.step('tile', false, at);

  // ---------- what can happen ----------
  const ACTS = {
    lighter() { const f = o.flame; audio.office.lighter(); later(0.4, () => { if (!o) return; f.visible = true; tween(1.35, (k) => { const w = Math.min(1, k * 9) * (k > 0.9 ? (1 - k) * 10 : 1); f.scale.set(w * (0.85 + Math.random() * 0.3), w * (0.8 + Math.random() * 0.4), 1); }, () => { f.visible = false; }); }); later(1.1, () => audio.office.inhale()); },
    exhale() { audio.office.exhale(); breathe(); },
    drag() { o.s.pose = 'mouth'; later(0.6, () => { if (o) audio.office.inhale(); }); later(1.5, () => { if (!o) return; o.s.pose = 'rest'; audio.office.exhale(); breathe(); }); }, // the third answer: say nothing, smoke
    // ash into the ashtray
    flick() { o.s.pose = 'tray'; later(0.55, () => { if (!o) return; audio.office.tap(); const c = o.crumb, from = o.ash.getWorldPosition(V()); o.s.ashLen = 0.003; tween(0.3, (k) => { c.visible = k < 1; c.position.set(mix(from.x, AT.tray.x, k), mix(from.y, DESK + 0.025, k * k), mix(from.z, AT.tray.z, k)); }); }); later(1.15, () => { if (o) o.s.pose = 'rest'; }); },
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
    pick_up() { o.s.ring = false; o.s.shiver = 0; audio.office.receiver(spots.phone); const h = o.handset, from = h.position.clone(); tween(0.55, (k) => { h.position.set(from.x + ease(k) * 0.12, from.y + ease(k) * 0.34, from.z + ease(k) * 0.62); h.rotation.set(0, ease(k) * 0.9, ease(k) * 0.8); if (k === 1) h.visible = false; }); },
    dial(again) { ACTS.pick_up(); later(0.7, () => o && audio.office.dial(spots.phone, again)); },
    dial_again() { ACTS.dial(true); },
    put_down() { audio.office.receiver(spots.phone); putBack(); },
    hang_up() { audio.office.busy(); later(2.6, () => { if (!o) return; audio.office.receiver(spots.phone); putBack(); }); },
    list() { audio.beep(1, 900); tween(1, (k) => { o.s.crt = k < 1 && Math.sin(k * 31) < 0 ? 0.15 : 1; if (k > 0.5 && !o.s.page) page(1); }); }, // the monitor blinks and shows the staff
    night() { const from = o.s.dark; tween(4, (k) => { o.s.dark = Math.max(o.s.dark, mix(from, 1, k)); }); },
    // the end of a cigarette into the ashtray
    stub() {
      o.s.pose = 'tray'; later(0.5, () => { if (!o) return; audio.office.tap(); audio.office.paper(); const y = POSES.tray.at.y; tween(0.7, (k) => { o.arm0.position.y = y - 0.012 * Math.abs(Math.sin(k * 9)); }); });
      later(1.25, () => { if (o) smokes(false); }); later(1.6, () => { if (o) o.s.pose = 'rest'; });
    },
    another() { // …and a new one, that lasts through the telephone calls
      ACTS.stub(); later(1.65, () => { if (!o) return; o.s.pose = 'mouth'; smokes(true); ACTS.lighter(); }); later(3.7, () => { if (!o) return; o.s.pose = 'rest'; ACTS.exhale(); });
    },
    take_note() { audio.office.paper(); const n = o.note, from = n.position.clone(), to = V(0.06, 0.93, -0.1), a = n.rotation.x; tween(1.5, (k) => { n.position.lerpVectors(from, to, ease(k)); n.position.y += Math.sin(k * Math.PI) * 0.12; n.rotation.x = mix(a, -0.5, ease(k)); o.L.lamp.shadow.needsUpdate = true; if (k === 1) { n.visible = false; o.s.note = 'gone'; } }); },
    lights_out() { audio.office.click(spots.door); o.s.off = true; later(0.9, () => o && tween(0.8, (k) => { o.s.fade = k; })); for (let i = 0; i < 5; i++) later(1.2 + i * 0.5, () => o && step({ x: -1, y: 0, z: -1.5 - i * 0.6 })); later(3.3, () => o && audio.office.slam(spots.door));
      for (let i = 0; i < 11; i++) later(4.3 + i * 0.34 + (i > 5 ? 0.4 : 0), () => o && audio.office.stair()); // two flights
      for (const at of [9.2, 9.9, 10.3]) later(at, () => o && audio.office.carDoor());
      later(11, () => o && audio.office.engine(4.8));
    },
  };
  function scrap(p) { for (const l of Object.values(p.L)) l.dispose?.(); p.extra.forEach((x) => x.dispose()); p.k.dispose(); renderer.renderLists.dispose(); }
  const smokes = (on) => { const s = o.s; s.cig = on ? 1 : 0; s.ashLen = 0.004; s.burn = T.office.burnSlow; o.cig.visible = on; };
  function putBack() { const h = o.handset; h.visible = true; h.position.set(0, 0.127, -0.045); h.rotation.set(0, 0, 0); }
  function slammed() { setGhost(0); audio.office.slam(spots.door); o.s.shake = 0.5; o.s.blink = 0; }
  function breathe() { const c = V(0, 0, -1).applyQuaternion(camera.quaternion); o.s.puff = Array.from({ length: 14 }, (_, i) => ({ t: -i * 0.07, p: camera.position.clone().addScaledVector(c, 0.16).add(V(0.01, -0.07, 0)), v: c.clone().multiplyScalar(0.42 + Math.random() * 0.2).add(V((Math.random() - 0.5) * 0.16, 0.02 + Math.random() * 0.12, 0)) })); }
  // The head goes closer to something for a while; looking around ends it
  function leanTo(eye, at, fov, seconds) { lean = { eye, fov, t: seconds, k: 0, moved: 0, yaw: Math.atan2(eye.x - at.x, eye.z - at.z), pitch: Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z)) }; }

  const ahead = (at) => { const c = V(0, 0, -1).applyQuaternion(camera.quaternion), d = at.clone().sub(camera.position).normalize(); return Math.acos(clamp(c.dot(d), -1, 1)); }; // radians off the middle of the view
  // what can be touched whenever nothing more important goes on
  const THINGS = [['ash', 'ash', 'flick', 0.2], ['chart', 'papers', 'papers', 0.24], ['note', 'note', 'read', 0.17]];

  const api = {
    spots,
    get on() { return !!o; },
    get scene() { return o?.scene; },
    get state() { return o && { ...o.s, puff: undefined, yaw, pitch, lean: !!lean, ghost: o.ghost.material.opacity, shadow: !!o.L.lamp.shadow.map, handset: o.handset.position.y, door: -o.leaf.rotation.y, lamps: o.lamps.map((l) => l.userData.on) }; }, // tests
    onTouch: null, // tests and the log: which thing was touched
    enter(d = {}) {
      if (!o) { if (!made) run(api.prepare()); o = made; made = null; o.home = camera.parent; o.scene.add(camera); camera.add(o.face); }
      tweens = []; look = lean = null; yaw = 0; pitch = T.office.pitch;
      Object.assign(o.s, { black: false, fade: 0, dark: clamp(+d.dark || T.office.dusk, 0, 1), off: false, ring: false, shake: 0, pose: 'rest', puff: [], reach: 0, turn: 0, burn: 1, cig: 1, ashLen: 0.004, shiver: 0, blinks: 0 });
      o.puffs.visible = o.flame.visible = false; o.cig.visible = o.note.visible = true; o.s.crt = 1; putBack(); setDoor(0); setGhost(0); setBoss(0); setNote(0); o.s.note = 'up'; o.s.boss = false; if (o.s.page) page(0);
      o.arm0.position.copy(POSES.rest.at); o.arm0.quaternion.copy(POSES.rest.q);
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
      if ('black' in want && want.black !== s.black) { s.black = want.black; if (want.black) s.fade = 1; else tween(T.office.wake, (k) => { s.fade = 1 - ease(k); }); }
      if ('boss' in want && (want.boss !== s.boss || (want.boss && s.near < 1))) { s.boss = want.boss; setBoss(want.boss ? 1 : 0); setDoor(want.boss ? 1.72 : 0); setGhost(0); }
      if ('note' in want && want.note !== s.note) { s.note = want.note; o.note.visible = want.note !== 'gone'; setNote(want.note === 'up' ? 0 : 1); }
      if ('cig' in want && (want.cig !== o.cig.visible || s.burn !== T.office.burnSlow)) smokes(want.cig);
      if ('radio' in want && want.radio !== s.radio) { s.radio = want.radio; audio.office.radio(want.radio); if (want.radio === 'music') audio.office.loud(0.5); }
      if ('page' in want && want.page !== s.page) page(want.page);
    },
    act(name) { if (!ACTS[name]) throw new Error('office: no act ' + name); if (o) ACTS[name](); },
    acts: ACTS,
    lookAt(at, seconds) { if (lean) lean.out = true; const d = at.clone().sub(EYE); look = { t: seconds, yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) - 0.06 }; },
    toScreen(on) { if (on) leanTo(V(0, DESK + SCREEN.y, SCREEN.z + 0.36), spots.monitor, 30, Infinity); else if (lean) lean.out = true; }, // the head close to the computer (computer.js), and back
    facing: (name) => !lean && ahead(spots[name]) < 0.3,
    offer() { // the ✋ button: the thing in the middle of the view
      if (!o || o.s.boss || o.s.black || o.s.off || o.s.fade > 0.3 || lean || o.s.pose !== 'rest') return null;
      const t = THINGS.filter(([, spot]) => (spot !== 'ash' || o.s.cig > 0.02) && (spot !== 'note' || o.s.note !== 'gone')).map((x) => [x, ahead(spots[x[1] === 'papers' ? 'chart' : x[0]])]).filter(([x, a]) => a < x[3]).sort((a, b) => a[1] - b[1])[0]?.[0];
      return t ? { label: api.labels[t[1]], go: () => { api.onTouch?.(t[1]); ACTS[t[2]](); } } : null;
    },
    labels: {},
    get clock() { const [a, b] = T.office.clock; return (a + (b - a) * (o?.s.dark || 0)) * 3600; }, // for the label of the cassette
    relight() { if (o) o.L.lamp.shadow.needsUpdate = true; }, // the picture card has forgotten everything: count the shadow of the lamp again
    save: () => (o ? { dark: +o.s.dark.toFixed(3) } : null),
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
    if (lean) { lean.moved += Math.abs(lx) + Math.abs(ly); if ((lean.t -= dt) <= 0 || lean.moved > 0.12) lean.out = true; lean.k = clamp(lean.k + (lean.out ? -dt : dt) / 0.75, 0, 1); if (lean.out && lean.k === 0) lean = null; }
    yaw = clamp(yaw, L.right, L.left);
    const top = mix(L.up, T.office.bossPitch, ease(clamp((s.near - 0.3) / 0.35, 0, 1)));
    pitch = clamp(pitch, L.down, top);
    const k = lean ? ease(lean.k) : 0, breath = Math.sin(time * 1.5) * 0.0022;
    camera.position.copy(EYE); if (lean) camera.position.lerp(lean.eye, k); camera.position.y += breath;
    const fov = lean ? mix(T.office.fov, lean.fov, k) : T.office.fov;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const shake = (s.shake = Math.max(0, (s.shake || 0) - dt * 1.6)) ** 2 * 0.02;
    camera.rotation.set((lean ? mix(pitch, lean.pitch, k) : pitch) + Math.sin(time * 70) * shake, lean ? yaw + wrap(lean.yaw - yaw) * k : yaw, Math.sin(time * 0.7) * 0.002, 'YXZ');
    camera.updateMatrixWorld();

    // ---------- light: the dusk goes over into night by itself, the lamps of the street come on one by one ----------
    s.dark = Math.min(1, s.dark + dt / T.office.nightfall);
    const d = ease(s.dark), I = T.office.light;
    if ((s.blink -= dt) <= 0) { s.blink = mix(...T.office.blinkEvery, Math.random()); s.blinks = 2 + Math.floor(Math.random() * 3); s.nextBlink = 0; } // the fluorescent lamp stutters
    if (s.blinks > 0 && (s.nextBlink -= dt) <= 0) { s.low = !s.low; s.nextBlink = s.low ? 0.05 + Math.random() * 0.06 : 0.08 + Math.random() * 0.22; if (!s.low) { s.blinks--; audio.office.tink(spots.lamp); } }
    const tube = s.off ? 0 : s.low && s.blinks > 0 ? 0.5 : 1 - 0.03 * Math.random();
    if (!(s.blinks > 0)) s.low = false;
    if (Math.abs(tube - s.tubeLevel) > 0.2 || dt === 0) audio.office.hum(tube * (1 - (s.fade || 0) * 0.5)); s.tubeLevel = tube;
    const on = s.off ? 0 : 1;
    o.L.sky.intensity = (I.sky * mix(1, 0.45, d)) * mix(0.25, 1, tube); o.L.tube.intensity = I.tube * mix(1, 0.7, d) * tube; o.L.day.intensity = I.day * (1 - d) ** 1.3 + 0.05; o.L.lamp.intensity = I.lamp * on; o.L.crt.intensity = I.crt * (0.96 + Math.random() * 0.04) * mix(1, 1.7, d);
    o.tubeLight.material.color.setRGB(0.96, 1, 0.9).multiplyScalar(0.12 + 0.88 * tube); o.bulb.material.color.setRGB(1, 0.86, 0.6).multiplyScalar(on ? 1 : 0.1); o.beam.visible = !!on; o.crt.material.emissiveIntensity = (0.9 + Math.random() * 0.03) * s.crt;
    o.day.material.color.setRGB(mix(1, 0.1, d), mix(1, 0.12, d), mix(1, 0.22, d)); o.scene.background.setRGB(mix(0.18, 0.004, d), mix(0.22, 0.005, d), mix(0.3, 0.012, d)); o.slush.material.color.setRGB(mix(0.6, 0.12, d), mix(0.66, 0.12, d), mix(0.75, 0.16, d));
    o.flats.material.color.setScalar(clamp((s.dark + 0.05) / 0.7, 0, 1) * 0.95);
    o.lamps.forEach((l, i) => { const want = s.dark > T.office.streetLamps[i] ? 1 : 0, u = l.userData; if (want && !u.on) { u.on = 0.01; } if (u.on && u.on < 1) u.on = Math.min(1, u.on + dt / 2.2); const f = u.on < 1 && u.on > 0 ? (Math.random() < 0.45 ? 0.25 : 1) * u.on : u.on; l.material.color.setRGB(1, 0.6, 0.25).multiplyScalar(f * 0.95); if (!want) u.on = 0; });
    o.mirror.material.color.setRGB(0.8, 0.85, 0.72).multiplyScalar(d * 0.34 * tube); o.mirror2.material.color.setRGB(1, 0.6, 0.28).multiplyScalar(d * 0.4 * on);
    const lit = mix(0.8, 0.42, d); o.snow.material.color.setRGB(lit, lit * mix(1.02, 0.88, d), lit * mix(1.08, 0.75, d));
    const glow = s.tubeLevel * 0.2 + 0.8; o.pane.material.color.setRGB(0.66 * glow, 0.62 * glow, 0.46 * glow);
    { const p = o.snow.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (1.1 + (i % 7) * 0.13); if (y < 0) y += 4.5; p.setY(i, y); let z = p.getZ(i) + dt * (0.25 + (i % 5) * 0.05); if (z > -1) z -= 6.5; p.setZ(i, z); } p.needsUpdate = true; }

    // ---------- the hand, the cigarette ----------
    const P = POSES[s.pose], h = o.arm0, near = 1 - Math.exp(-dt / 0.13), moved = h.position.distanceTo(P.at) > 0.004;
    h.position.lerp(P.at, near); h.quaternion.slerp(P.q, near);
    if (moved) o.L.lamp.shadow.needsUpdate = true;
    h.updateMatrixWorld(); { const a = o.sleeve.position.copy(ELBOW).applyMatrix4(h.matrixWorld), to = V(0.52, 0.86, 0.2).sub(a); o.sleeve.scale.y = to.length(); o.sleeve.quaternion.setFromUnitVectors(down, to.normalize()); }
    if (s.cig > 0) s.cig = Math.max(0, s.cig - (dt / T.office.smoke) * s.burn * (s.pose === 'mouth' ? 6 : 1));
    s.ashLen = Math.min(0.02, s.ashLen + (dt / T.office.smoke) * 0.052 * s.burn);
    const len = 0.012 + 0.046 * s.cig, live = s.cig > 0, ashL = Math.min(s.ashLen, 0.02);
    o.paper.position.y = -0.005; o.paper.scale.y = len; o.ember.position.y = len - 0.006; o.ember.visible = o.halo.visible = live; o.ash.position.y = len - 0.004; o.ash.scale.y = Math.max(0.003, ashL);
    const pulse = (s.pose === 'mouth' ? 1.7 : 0.8) + Math.sin(time * 2.3) * 0.14 + Math.random() * 0.1; o.ember.material.color.setRGB(1, 0.27 * pulse, 0.06); o.halo.position.y = len; o.halo.material.color.setRGB(0.55 * pulse, 0.17 * pulse, 0.04);
    o.scene.updateMatrixWorld();
    const tip = V(0, len + ashL, 0).applyMatrix4(o.cig.matrixWorld), across = V(1, 0, 0).applyQuaternion(camera.quaternion);
    const thin = clamp((tip.distanceTo(camera.position) - 0.35) / 0.35, 0.2, 1); // close to the eyes it would look like a hose
    o.ribbons.forEach((m, r) => { // two threads of smoke: straight at first, then they curl and fade
      m.visible = live; if (!live) return;
      const p = m.geometry.attributes.position, c = m.geometry.attributes.color, n = p.count / 3;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), y = u * 0.4, a = time * 1.5 - y * 24 + r * 2.3, w = 0.0016 + u * (0.009 + r * 0.006), amp = Math.max(0, u - 0.12) ** 1.2 * 0.042, x = Math.sin(a) * amp + Math.sin(a * 0.43 + r) * amp * 1.5 + Math.sin(a * 1.9 + r * 4) * amp * 0.5 - u * 0.03, z = Math.cos(a * 0.7 + r) * amp * 0.6;
        const f = Math.min(1, u * 9) * (1 - u) ** 1.2 * T.office.smokeLook * thin * (0.65 + 0.35 * Math.sin(a * 1.3 + r * 3));
        for (let j = 0; j < 3; j++) { const e = j - 1; p.setXYZ(i * 3 + j, tip.x + x + across.x * e * w, tip.y + y, tip.z + z + across.z * e * w); const v = e ? 0 : f; c.setXYZ(i * 3 + j, v, v * 0.97, v * 0.9); }
      }
      p.needsUpdate = c.needsUpdate = true;
    });
    if (s.puff.length) { // the breath
      const p = o.puffs.geometry.attributes.position, c = o.puffs.geometry.attributes.color; o.puffs.visible = true;
      s.puff.forEach((q, i) => { q.t += dt; if (q.t > 0) { q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(Math.exp(-dt * 1.3)); } const v = q.t < 0 ? 0 : Math.max(0, Math.min(1, q.t * 5) * (1 - q.t / 2.6)) * 0.1; p.setXYZ(i, q.p.x, q.p.y, q.p.z); c.setXYZ(i, v, v, v * 0.95); });
      p.needsUpdate = c.needsUpdate = true;
      if (s.puff.every((q) => q.t > 2.6)) { s.puff = []; o.puffs.visible = false; }
    }

    // ---------- the telephone ----------
    if (s.ring && (s.nextRing -= dt) <= 0) { s.nextRing = T.office.ringEvery; s.rings = (s.rings || 0) + 1; s.shiver = 1.15; audio.office.ring(spots.phone); }
    if (s.shiver > 0) { s.shiver -= dt; const q = s.shiver > 0 ? 1 : 0; o.handset.rotation.z = Math.sin(time * 90) * 0.014 * q; o.handset.position.y = 0.127 + Math.abs(Math.sin(time * 75)) * 0.0016 * q; }
    o.dark.material.opacity = s.fade || 0; o.dark.visible = (s.fade || 0) > 0.002;
  }
}
