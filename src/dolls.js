import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seatYaw } from './props.js';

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

export function createDolls({ level }) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const list = [
    ...['m', 'Y'].flatMap((c) => level.find(c).map((t) => ({ ...t, yaw: seatYaw(level, t.f, t.x, t.z), seated: true }))),
    ...level.find('C').map((t) => ({ ...t, yaw: Math.PI, seated: false })),
    ...level.find('M').map((t) => ({ ...t, yaw: 0, seated: false })),
  ].map((t) => ({ ...t, x: t.x + 0.5, y: level.levelAt(t.f, t.x, t.z), z: t.z + 0.5 }));
  for (const seated of [true, false]) {
    const mine = list.filter((d) => d.seated === seated);
    if (!mine.length) continue;
    const im = new THREE.InstancedMesh(model(seated), mat, mine.length);
    mine.forEach((d, i) => im.setMatrixAt(i, new THREE.Matrix4().makeRotationY(d.yaw).setPosition(d.x, d.y, d.z)));
    im.computeBoundingSphere();
    level.groups.ballroom.add(im); // drawn (or not) together with the ballroom
  }
  return { list };
}
