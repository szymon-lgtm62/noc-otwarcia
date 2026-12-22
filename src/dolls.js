import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seatYaw } from './props.js';
import { withBaked } from './light.js';
import { FLOORS } from './legend.js';

// Rag dolls in burnt carnival costumes (SWIAT.md): for now stand-ins that never move (A1).
// One simple child-sized model, standing or seated, all in two InstancedMeshes. Front of a model = local -z.
// Real models and the 20 costumes come in the dolls stage.

export function part(geo, color, [ax, ay, az], [bx, by, bz] = [ax, ay, az]) { // shape centred between a and b, tinted
  if (by !== ay || bz !== az || bx !== ax) {
    const dir = new THREE.Vector3(bx - ax, by - ay, bz - az);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()));
  }
  geo.translate((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  const c = new THREE.Color(color), n = geo.attributes.position.count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).map((_, i) => c.toArray()[i % 3]), 3));
  return geo.toNonIndexed();
}
const limb = (len) => new THREE.CylinderGeometry(0.045, 0.05, len, 6);

function model(seated) {
  const hip = seated ? 0.48 : 0.42, cloth = 0x5e4436, rag = 0x8c7a62, soot = 0x1c1511; // faded costume, grubby linen, soot
  const legs = [-0.07, 0.07].flatMap((x) => (seated
    ? [part(limb(0.36), rag, [x, hip, 0], [x, hip, -0.34]), part(limb(0.42), rag, [x, hip, -0.34], [x, 0.04, -0.38])]
    : [part(limb(0.42), rag, [x, 0, 0], [x, hip, 0])]));
  const arms = [-1, 1].map((s) => part(limb(0.34), rag, [s * 0.15, hip + 0.36, 0], [s * 0.21, hip + 0.06, seated ? -0.08 : 0]));
  return mergeGeometries([
    ...legs, ...arms,
    part(new THREE.CylinderGeometry(0.1, 0.2, 0.4, 8), cloth, [0, hip + 0.2, 0]),       // costume
    part(new THREE.CylinderGeometry(0.2, 0.205, 0.07, 8), soot, [0, hip + 0.02, 0]),    // burnt hem
    part(new THREE.SphereGeometry(0.13, 8, 6).scale(1, 1.05, 0.9), rag, [0, hip + 0.53, 0]),
    ...[-0.045, 0.045].map((x) => part(new THREE.SphereGeometry(0.022, 5, 4), soot, [x, hip + 0.55, -0.11])), // button eyes
  ]);
}

// Where exactly the standing ones are and which way they turn: "x,z" of the tile → [x, z, yaw] (the ring of dancers of the design).
// A tile without an entry stands in its middle: C faces down the map, M up.
const POSES = {
  '29,15': [29.4, 15.6, 3.74], '28,12': [28.6, 12.6, 4.34], '29,9': [29.3, 9.4, 3.44], '33,16': [33.8, 16.2, 2.64], '35,14': [35.2, 14.2, 1.74],
  '33,12': [33.6, 12.2, 2.84], '36,11': [36.6, 11.4, 5.54], '34,9': [34.4, 9.3, 2.34], '37,16': [37.2, 16.2, 0.94], '31,5': [31.5, 5.3, Math.PI],
};
const TINTS = ['#ffffff', '#d8b0a8', '#a8b8d8', '#d8cc9a', '#b0d0b0', '#c8a8d0'];
const HALL = { x: 29.5, z: 24.5, yaw: Math.PI }; // where one of them stands after scene 20 (gates_look: doll)

export function createDolls({ level }) {
  const mat = withBaked(new THREE.MeshLambertMaterial({ vertexColors: true })), color = new THREE.Color();
  const list = [
    ...['m', 'Y'].flatMap((c) => level.find(c).map((t) => ({ ...t, yaw: seatYaw(level, t.f, t.x, t.z), seated: true }))),
    ...['C', 'M'].flatMap((c) => level.find(c).map((t) => ({ ...t, yaw: c === 'C' ? Math.PI : 0, seated: false }))),
  ].map((t) => { const [x, z, yaw] = POSES[`${t.x},${t.z}`] || [t.x + 0.5, t.z + 0.5, t.yaw]; return { ...t, x, y: level.levelAt(t.f, t.x, t.z), z, yaw, tile: { f: t.f, x: t.x, z: t.z } }; });
  const at = (d) => new THREE.Matrix4().makeRotationY(d.yaw).setPosition(d.x, d.y, d.z);
  const add = (dolls, geo, group) => {
    const im = new THREE.InstancedMesh(level.bake.instances(geo, dolls.map(at)), mat, dolls.length);
    dolls.forEach((d, i) => { im.setMatrixAt(i, at(d)); im.setColorAt(i, color.set(TINTS[(i * 5 + (d.seated ? 2 : 0)) % TINTS.length])); });
    im.computeBoundingSphere();
    group.add(im);
    return im;
  };
  const boy = list.find((d) => d.tile.x === 31 && d.tile.z === 5);
  const byKind = [true, false].map((seated) => list.filter((d) => d.seated === seated && d !== boy));
  const [, standing] = byKind.map((dolls, i) => dolls.length && add(dolls, model(!i), level.groups.ballroom)); // drawn (or not) together with the ballroom

  // the boy on the stage holds a red balloon; no fog on them: they are the first thing to be seen from the gates, 14 m away
  const red = boy && mergeGeometries([
    part(new THREE.SphereGeometry(0.24, 12, 9).scale(1, 1.2, 1), 0xb01414, [0.12, 2, -0.05]), part(new THREE.ConeGeometry(0.04, 0.05, 6), 0xb01414, [0.12, 1.7, -0.05]),
    part(new THREE.CylinderGeometry(0.004, 0.004, 1.18, 3), 0x6a645a, [0.21, 0.5, 0], [0.12, 1.68, -0.05]),
  ]).applyMatrix4(at(boy));
  if (boy) level.groups.ballroom.add(new THREE.Mesh(mergeGeometries([level.bake.geometry(red, [0.9, 0.9, 0.9]), level.bake.geometry(model(false).applyMatrix4(at(boy)))]), withBaked(new THREE.MeshLambertMaterial({ vertexColors: true, fog: false }))));

  // one of the dancers leaves the ballroom for the hall
  const gone = list.find((d) => d.tile.x === 29 && d.tile.z === 15), i = byKind[1].indexOf(gone), home = { ...gone };
  if (!gone) { level.bake.done(); return { list, update() {}, pose() {}, drawn: () => [], spots: () => [] }; } // moved on the map: nobody leaves
  const hall = add([{ ...gone, ...HALL, y: FLOORS[gone.f].y }], model(false), level.groups[gone.f]), place = { f: gone.f, x: Math.floor(HALL.x), z: Math.floor(HALL.z) };
  hall.visible = false;
  hall.frustumCulled = false; // a recording may put it elsewhere
  level.bake.done();
  return {
    list,
    // for a moment, on a recording of the monitor: a doll at { x, y, z, yaw }, null = none; without an argument as it really is
    pose(d) { level.groups[d?.f ?? gone.f].add(hall); hall.visible = d === undefined ? level.gatesLook === 'doll' : !!d; hall.setMatrixAt(0, at(d || { ...HALL, y: FLOORS[gone.f].y })); hall.instanceMatrix.needsUpdate = true; },
    drawn: () => [hall.visible, ...hall.instanceMatrix.array], // tests
    drawnInside: () => { const m = new THREE.Matrix4(); return byKind[1].filter((_, k) => { standing.getMatrixAt(k, m); return m.elements[0] || m.elements[2]; }).length; }, // tests
    // where it is and where it will be: neither may be in view when the look of the gates changes to or from "doll"
    spots: (...looks) => (looks.includes('doll') ? [home, { ...HALL, y: FLOORS[gone.f].y }].map((d) => ({ x: d.x, y: d.y + 0.7, z: d.z })) : []),
    update() {
      const out = level.gatesLook === 'doll';
      if (out === hall.visible) return;
      hall.visible = out;
      standing.setMatrixAt(i, out ? new THREE.Matrix4().makeScale(0, 0, 0) : at(home));
      standing.instanceMatrix.needsUpdate = true;
      Object.assign(gone, out ? { ...HALL, y: FLOORS[gone.f].y } : { x: home.x, y: home.y, z: home.z, yaw: home.yaw });
      level.setOpen([gone.tile], out);
      level.setOpen([place], !out);
    },
  };
}
