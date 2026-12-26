import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seatAt } from './props.js';
import { withBaked, lamps, DOOR_LAMP } from './light.js';
import { mulberry32 } from './textures.js';
import { buildDollSkins } from './dollskins.js';
import { make, lookOf } from './dollmaker.js';
import { DOLLS, UPSTAIRS } from './content/dolls.js';
import { FLOORS } from './legend.js';
import { T } from './tuning.js';

// The 20 rag dolls in burnt carnival costumes (docs/ETAP-LALKI.md). They never move while anybody looks.
// All of them are one mesh with a "skeleton": two bones for each doll, the body and the head, so that any doll can be put
// elsewhere and any head turned, still in one draw call. On their own: the boy (no fog on him), his balloon, the soot
// under their feet, and the one that stands in the hall after scene 20.

// who leaves the ballroom (gates_look: doll), and where it stands then: in the middle of the carpet, turned to camera K1 and to whoever comes out of the base
const HALL = { x: 31.4, z: 32.5, yaw: -1.7 }, LEAVES = 'fireman';

// Cloth is dull, buttons and foil shine; what shines is seen through the fog, before the doll itself. Close to the
// flashlight the cloth gets no brighter than a cloth would: a white blot has no face. A button far away would be less
// than a pixel, so it grows with the distance: two dull points in the dark, and nothing else yet.
function dollMaterial(maps, opts) {
  const { far, glint, soften, ...D } = { ...T.dolls, far: Math.max(T.dolls.far, 0.1), glint: Math.max(T.dolls.glint, 0.01) }, m = withBaked(new THREE.MeshPhongMaterial({ map: maps[0], specularMap: maps[1], specular: new THREE.Color(D.shineColor).multiplyScalar(D.shine), shininess: D.gloss, vertexColors: true, side: THREE.DoubleSide, ...opts })), baked = m.onBeforeCompile;
  m.onBeforeCompile = (s) => {
    baked(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 grow;')
      .replace('#include <skinning_vertex>', `transformed += grow * clamp(length(cameraPosition - (skinMatrix * vec4(position, 1.0)).xyz) / ${far.toFixed(1)} - 1.0, 0.0, ${D.farMost.toFixed(1)});\n#include <skinning_vertex>`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n\treflectedLight.directDiffuse /= 1.0 + ${soften.toFixed(2)} * max(reflectedLight.directDiffuse.r, reflectedLight.directDiffuse.g);\n\treflectedLight.directSpecular *= clamp(length(vViewPosition) / ${far.toFixed(1)}, 0.2, 5.0);\n\treflectedLight.directSpecular /= 1.0 + reflectedLight.directSpecular.r / ${glint.toFixed(2)};`)
      .replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\n\tgl_FragColor.rgb += reflectedLight.directSpecular * fogFactor;\n#endif');
  };
  return m;
}

// Soot on the floor where a doll stands: dark in the middle, gone at the edge (alpha is blended in linear light: 0.7 looks like a half). Under the one in the hall it is wider
function sootMark(seed, size = 1, black = 1) {
  const r = mulberry32(seed), n = 20, pos = [0, 0, 0], col = [0, 0, 0, black], index = [];
  for (const [i, [rad, a]] of [[0.14, 0.99], [0.26, 0.9], [0.4, 0.5], [0.62, 0]].entries()) for (let k = 0; k < n; k++) {
    const g = (k / n) * Math.PI * 2, d = rad * size * (0.85 + r() * 0.3), at = 1 + i * n + k, next = 1 + i * n + ((k + 1) % n);
    pos.push(Math.cos(g) * d, 0, Math.sin(g) * d); col.push(0, 0, 0, a * black);
    if (!i) index.push(0, next, at); else index.push(at - n, next - n, at, at, next - n, next);
  }
  return new THREE.BufferGeometry().setIndex(index).setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('color', new THREE.Float32BufferAttribute(col, 4)).translate(0, 0.022, 0);
}

export function* createDolls({ level }) {
  const skins = yield* buildDollSkins(), cloth = dollMaterial(skins.maps), clear = dollMaterial(skins.maps, { fog: false });
  const sootMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const at = (d) => new THREE.Matrix4().makeRotationY(d.yaw).setPosition(d.x, d.y, d.z);

  // ---------- who stands where: every letter on the map gets its doll, or one that is left over ----------
  const left = new Set(DOLLS), tiles = [...'mYCM'].flatMap((c) => level.find(c).map((t) => ({ ...t, c, seated: 'mY'.includes(c) })));
  const take = (t, fits) => { const d = t.doll || [...left].find(fits); if (d) { left.delete(d); t.doll = d; } };
  for (const t of tiles) take(t, (d) => d.tile === `${t.x},${t.z}` && !d.at === t.seated);
  for (const t of tiles) take(t, (d) => !d.at === t.seated);
  const list = tiles.map(({ doll: d = DOLLS[0], ...t }) => {
    const [x, z, yaw] = t.seated ? seatAt(level, t.f, t.x, t.z) : d.tile === `${t.x},${t.z}` ? d.at : [t.x + 0.5, t.z + 0.5, t.c === 'C' ? Math.PI : 0];
    return { id: d.id, f: t.f, x, y: level.levelAt(t.f, t.x, t.z), z, yaw, seated: t.seated, look: [...d.look], tile: { f: t.f, x: t.x, z: t.z } };
  });
  const data = (d) => DOLLS.find((o) => o.id === d.id);

  // ---------- several dolls as one mesh; bones: body, head, body, head… ----------
  function* rig(dolls, mat, group, pale = 1) {
    const bones = [], geos = [], joints = [];
    for (const d of dolls) {
      const { body, head, neck } = make(data(d), skins.cells), b = new THREE.Bone(), h = new THREE.Bone();
      b.position.set(d.x, d.y, d.z); b.rotation.y = d.yaw;
      h.position.copy(neck); h.quaternion.copy(lookOf(d));
      b.add(h);
      for (const g of [body, head]) { joints.push([bones.length + (g === head), g.attributes.position.count]); geos.push(g.applyMatrix4(at(d))); }
      bones.push(b, h);
      yield;
    }
    const whole = mergeGeometries(geos); yield;
    const g = yield* level.bake.steps(whole), n = g.attributes.position.count, index = new Uint16Array(n * 4), weight = new Float32Array(n * 4);
    let i = 0;
    for (const [bone, count] of joints) for (let k = 0; k < count; k++, i++) { index[i * 4] = bone; weight[i * 4] = 1; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4)).setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    const S = g.attributes.sewn, P = g.attributes.position, sum = {}, grow = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) if (S.getX(v)) { const c = (sum[S.getX(v)] ??= [0, 0, 0, 0]); c[0] += P.getX(v); c[1] += P.getY(v); c[2] += P.getZ(v); c[3]++; }
    for (let v = 0; v < n; v++) { const c = sum[S.getX(v)]; if (c) grow.set([P.getX(v) - c[0] / c[3], P.getY(v) - c[1] / c[3], P.getZ(v) - c[2] / c[3]], v * 3); }
    g.deleteAttribute('sewn').setAttribute('grow', new THREE.BufferAttribute(grow, 3));
    for (let c = g.attributes.color.array, v = 0; v < c.length; v++) c[v] *= pale;
    g.computeBoundingSphere();
    const mesh = new THREE.SkinnedMesh(g, mat);
    mesh.boundingSphere = g.boundingSphere.clone(); // where they stand at the start
    for (const b of bones) { b.updateMatrix(); b.matrixAutoUpdate = false; if (!b.parent) mesh.add(b); }
    mesh.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones));
    group.add(mesh);
    return { mesh, put: (i, d, size = 1) => { const b = bones[i * 2]; b.scale.setScalar(d ? size : 0); if (d) { b.position.set(d.x, d.y, d.z); b.rotation.y = d.yaw; } b.updateMatrix(); b.matrixWorldNeedsUpdate = true; }, turn: (i, d) => { const h = bones[i * 2 + 1]; h.quaternion.copy(lookOf(d)); h.updateMatrix(); h.matrixWorldNeedsUpdate = true; }, bones };
  }
  const boy = list.find((d) => d.id === 'knight' && !d.seated), others = list.filter((d) => d !== boy), ball = level.groups.ballroom; // drawn (or not) together with the ballroom
  const crowd = others.length ? yield* rig(others, cloth, ball) : null, hero = boy && (yield* rig([boy], clear, ball));
  if (list.length) ball.add(new THREE.Mesh(mergeGeometries(list.map((d, i) => sootMark(i + 5).applyMatrix4(at(d)))), sootMat)); // stays when a doll has gone

  // the balloon: a thing of its own. The only one in the room that has not burnt: a little smoke has settled on it, no more.
  // In his hand; or let go (haunt.js): it hangs over his head and its thread sways
  let balloon = null, held = null, loose = null, time = 0, kept = null;
  const UP = [0.12, 1.86, -0.05], FREE = [0.03, 2.85, 0.03], KNOT = 0.32; // the middle of the balloon, seen from inside the boy; the knot this far below
  if (boy) {
    const top = new THREE.Vector3(...UP), hand = make(data(boy), skins.cells).hands[0], paint = (g, c) => { const { position: p, normal: N } = g.attributes, k = new THREE.Color(c).toArray(); g.deleteAttribute('uv'); return g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from({ length: p.count * 3 }, (_, i) => { const v = (i / 3) | 0; return k[i % 3] * (0.78 + 0.16 * Math.sin(p.getX(v) * 23 + p.getY(v) * 9) * Math.sin(p.getZ(v) * 19 + 1) - 0.3 * Math.abs(N.getY(v)) ** 3); }), 3)); };
    const skin = new THREE.LatheGeometry([[0.001, -0.33], [0.035, -0.325], [0.012, -0.295], [0.05, -0.265], [0.14, -0.17], [0.205, -0.06], [0.232, 0.05], [0.215, 0.15], [0.15, 0.24], [0.07, 0.28], [0.001, 0.29]].map(([x, y]) => new THREE.Vector2(x, y)), 14).translate(...top.toArray());
    const thread = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([hand.clone().add(new THREE.Vector3(0, -0.16, -0.05)), hand.clone().add(new THREE.Vector3(0, -0.03, -0.045)), hand.clone().add(new THREE.Vector3(0.01, 0.12, -0.03)), new THREE.Vector3(0.155, 1.25, -0.08), new THREE.Vector3(0.12, 1.54, -0.05)]), 14, 0.0045, 3);
    const mat = withBaked(new THREE.MeshPhongMaterial({ vertexColors: true, fog: false, specular: 0x2a2420, shininess: 18 })), back = at(boy).setPosition(new THREE.Vector3(...UP).applyMatrix4(at(boy))).invert();
    const part = (g, colour, glow) => new THREE.Mesh(level.bake.geometry(paint(g, colour).applyMatrix4(at(boy)), glow).applyMatrix4(back), mat); // lit where it hangs, turned around the middle of the balloon
    const hanging = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.012, -0.2, 0.01], [-0.012, -0.42, 0], [0.02, -0.62, -0.015], [-0.01, -0.8, 0.01]].map((p) => new THREE.Vector3(...p))), 14, 0.0045, 3).translate(UP[0], UP[1] - KNOT, UP[2]);
    balloon = part(skin, 0xb01414, Array(3).fill(T.dolls.balloonGlow)); held = part(thread, 0x5a5244); loose = part(hanging, 0x5a5244);
    loose.geometry.translate(0, KNOT, 0); loose.position.y = -KNOT; // it sways around the knot
    balloon.rotation.y = boy.yaw; balloon.position.set(...UP).applyMatrix4(at(boy));
    balloon.add(held, loose); loose.visible = false;
    ball.add(balloon);
  }

  // ---------- one of them leaves the ballroom for the hall ----------
  const gone = others.find((d) => d.id === LEAVES), i = others.indexOf(gone), home = { ...gone };
  let out = null;
  // ---------- scene 19: the girl in the corner of room 102, and those who stand behind you afterwards (kids.js). While they are there, their places in the ballroom are empty ----------
  const up = UPSTAIRS.map(([id, x, z, yaw]) => ({ id, x, y: FLOORS[2].y, z, yaw, look: [...data({ id }).look] })), girl = yield* rig(up.slice(0, 1), cloth, level.groups[2]), ring = yield* rig(up.slice(1), cloth, level.groups[2]);
  girl.mesh.visible = ring.mesh.visible = false;
  function upstairs(who, on, looks) { // who = 'girl' or 'ring'; looks = one [turn, nod, tilt] for each
    const r = who === 'girl' ? girl : ring, list2 = who === 'girl' ? up.slice(0, 1) : up.slice(1);
    looks?.forEach((look, k) => { list2[k].look = look; r.turn(k, list2[k]); });
    if (r.mesh.visible === on) return;
    r.mesh.visible = on;
    for (const u of list2) { const k = others.findIndex((d) => d.id === u.id); if (k >= 0) crowd.put(k, on ? null : others[k]); }
  }
  const lamp = level.find('*').find((t) => t.f === 1 && t.z < 20), core = {
    list, balloon, boy, up, upstairs, get above() { return { girl: girl.mesh.visible, ring: ring.mesh.visible }; },
    // turn the head of a doll: look = [turn, nod, tilt] as in content/dolls.js
    turnHead(id, look) {
      const d = list.find((o) => o.id === id);
      d.look = [...look];
      if (d === boy) hero.turn(0, d); else crowd.turn(others.indexOf(d), d);
      if (d === gone) out.turn(0, d);
    },
    chandelier: lamp ? { x: lamp.x + 0.5, y: FLOORS[1].y + 4, z: lamp.z + 0.5 } : null, // where its crystals are heard from
    // where the balloon is and where it will be
    balloonAt: boy ? [UP, FREE].map((p) => { const v = new THREE.Vector3(...p).applyMatrix4(at(boy)); return { x: v.x, y: v.y, z: v.z }; }) : [],
    get balloonFree() { return !!loose?.visible; },
    freeBalloon(on) { if (!balloon) return; loose.visible = on; held.visible = !on; balloon.position.set(...(on ? FREE : UP)).applyMatrix4(at(boy)); },
    sway(dt) { if (loose?.visible) { time += dt; loose.rotation.set(T.dolls.sway * Math.sin(time * 1.3), 0, T.dolls.sway * Math.sin(time * 0.9 + 1)); } }, // so little that you have to look twice
  };
  if (!gone) { level.bake.done(); return Object.assign(core, { update() {}, pose() {}, drawn: () => [], drawnInside: () => others.length, spots: () => [] }); } // taken off the map: nobody leaves
  const there = { ...gone, ...HALL, y: FLOORS[gone.f].y };
  out = yield* rig([there], cloth, level.groups[gone.f], T.dolls.pale);
  const hall = out.mesh, place = { f: gone.f, x: Math.floor(HALL.x), z: Math.floor(HALL.z) };
  out.bones[0].add(new THREE.Mesh(sootMark(3, ...T.dolls.hallSoot), sootMat));
  hall.visible = false;
  hall.frustumCulled = false; // a recording may put it elsewhere
  level.bake.done();
  let else_ = null;
  const api = Object.assign(core, {
    // for a moment, on a recording of the monitor: a doll at { x, y, z, yaw }, null = none; without an argument as it really is
    // d.look = how she holds her head, d.size = how big she is
    pose(d) {
      if (d === undefined && else_) d = { size: 1, ...else_ };
      level.groups[d?.f ?? gone.f].add(hall); hall.visible = d === undefined ? level.gatesLook === 'doll' : !!d;
      out.put(0, d || there, d?.size ?? (d && d.x !== HALL.x ? T.dolls.onTape : 1)); // the clip of the hall runs into the real doll: the same size
      out.turn(0, d?.look ? d : gone);
    },
    // the same doll really stands somewhere else (fall.js): d = { f, x, y, z, yaw, look } or null = nowhere
    stand(d) { if (d === else_) return; const t = (q, on) => q && level.setOpen([{ f: q.f, x: Math.floor(q.x), z: Math.floor(q.z) }], !on); t(else_, false); else_ = d; t(d, true); api.pose(); crowd.put(i, d || level.gatesLook === 'doll' ? null : home); },
    // cam = which camera takes its picture just now, undefined = none. Returns how much of its light is left. On camera 1: she stands at the far end of the hall and is a few pixels high, so for the camera she is bigger and the moon lies on her (T.dolls.onK1)
    film(cam) {
      const on = cam === 'k1' && hall.visible && !else_;
      const [size, power, dx, y, dz, dim] = T.dolls.onK1, at = lamps.lampAt.value[DOOR_LAMP], p = lamps.lampPower.value, tint = lamps.lampTint.value;
      if (on) { kept = [at.clone(), p[DOOR_LAMP], tint.clone()]; at.set(there.x + dx, y, there.z + dz); p[DOOR_LAMP] = power; tint.set(0.8, 0.9, 1); out.put(0, there, size); return dim; }
      else if (kept) { at.copy(kept[0]); p[DOOR_LAMP] = kept[1]; tint.copy(kept[2]); kept = null; out.put(0, there); }
    },
    drawn: () => [hall.visible, ...out.bones[0].matrix.elements], // tests
    drawnInside: () => others.filter((_, k) => crowd.bones[k * 2].scale.x > 0).length, // tests
    // where it is and where it will be: neither may be in view when the look of the gates changes to or from "doll"
    spots: (...looks) => (looks.includes('doll') ? [home, there].map((d) => ({ x: d.x, y: d.y, z: d.z, f: gone.f, yaw: d.yaw })) : []),
    update() {
      const now = level.gatesLook === 'doll';
      if (else_ || now === hall.visible) return;
      hall.visible = now;
      crowd.put(i, now ? null : home);
      const { x, y, z, yaw } = now ? there : home;
      Object.assign(gone, { x, y, z, yaw });
      level.setOpen([gone.tile], now);
      level.setOpen([place], !now);
    },
  });
  return api;
}
