// A small .glb made here, only for tests (it is never put on the site): a figure of boxes with bones hips, Head and RightHand and the clips Walking, Idle and Talking,
// the way Meshy and Tripo export them. faces = more triangles, to see the warning; broken = a file that is no model
// clips = which of them; away = the walk also carries the body forwards, as some generators do
export function testModel({ faces = 0, clips = ['Armature|Walking', 'Idle', 'Talking'], away = false } = {}) {
  const pos = [], nor = [], uv = [], joint = [], weight = [], index = [];
  const box = (x0, x1, y0, y1, z0, z1, j) => {
    for (const [n, c] of [[[1, 0, 0], [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]]], [[-1, 0, 0], [[x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [x0, y0, z0]]], [[0, 1, 0], [[x0, y1, z0], [x0, y1, z1], [x1, y1, z1], [x1, y1, z0]]], [[0, -1, 0], [[x0, y0, z1], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]]], [[0, 0, 1], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]], [[0, 0, -1], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]]]) {
      const i = pos.length / 3; c.forEach((p, k) => { pos.push(...p); nor.push(...n); uv.push(k % 3 ? 1 : 0, k > 1 ? 1 : 0); joint.push(j, 0, 0, 0); weight.push(1, 0, 0, 0); }); index.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
  };
  box(-0.2, 0.2, 0, 1.5, -0.12, 0.12, 0); box(-0.1, 0.1, 1.5, 1.8, -0.1, 0.12, 1); box(-0.34, -0.22, 0.8, 1.4, -0.06, 0.06, 2); // a .glb looks at +z: its right hand is at -x
  for (let i = 0; i < faces / 12; i++) box(-0.01, 0.01, 0.5, 0.52, 0.12, 0.13, 0);
  const JOINTS = [['Hips', 0, 0.9, 0], ['Head', 0, 0.62, 0], ['RightHand', -0.28, -0.05, 0]], inv = [[0, -0.9, 0], [0, -1.52, 0], [0.28, -0.85, 0]].flatMap(([x, y, z]) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const chunks = [], views = [], accessors = []; let size = 0;
  const put = (A, list, type, extra = {}) => { const b = Buffer.from(new A(list).buffer), n = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[type]; views.push({ buffer: 0, byteOffset: size, byteLength: b.length }); accessors.push({ bufferView: views.length - 1, componentType: { Float32Array: 5126, Uint16Array: 5123, Uint32Array: 5125 }[A.name], count: list.length / n, type, ...extra }); const pad = Buffer.alloc((4 - (b.length % 4)) % 4); chunks.push(b, pad); size += b.length + pad.length; return accessors.length - 1; };
  const at = { POSITION: put(Float32Array, pos, 'VEC3', { min: [-0.34, 0, -0.12], max: [0.2, 1.8, 0.13] }), NORMAL: put(Float32Array, nor, 'VEC3'), TEXCOORD_0: put(Float32Array, uv, 'VEC2'), JOINTS_0: put(Uint16Array, joint, 'VEC4'), WEIGHTS_0: put(Float32Array, weight, 'VEC4') }, ind = put(Uint32Array, index, 'SCALAR'), ibm = put(Float32Array, inv, 'MAT4');
  const swing = (name, a, length) => { const time = put(Float32Array, [0, length / 2, length], 'SCALAR', { min: [0], max: [length] }), q = (r) => [Math.sin(r / 2), 0, 0, Math.cos(r / 2)], out = put(Float32Array, [...q(-a), ...q(a), ...q(-a)], 'VEC4'); return { name, samplers: [{ input: time, output: out }], channels: [{ sampler: 0, target: { node: 3, path: 'rotation' } }] }; };
  const animations = [swing('Armature|Walking', 0.7, 1), swing('Idle', 0.05, 3), swing('Talking', 0.3, 1.5)].filter((a) => clips.includes(a.name));
  if (away) for (const a of animations) { a.samplers.push({ input: a.samplers[0].input, output: put(Float32Array, [0, 0.9, 0, 0, 0.9, 0.7, 0, 0.9, 1.4], 'VEC3') }); a.channels.push({ sampler: 1, target: { node: 1, path: 'translation' } }); a.name = 'clip0'; }
  const json = Buffer.from(JSON.stringify({ asset: { version: '2.0' }, scene: 0, scenes: [{ nodes: [0, 4] }], nodes: [{ name: 'Armature', children: [1] }, ...JOINTS.map(([name, x, y, z], i) => ({ name, translation: [x, y, z], ...(i ? {} : { children: [2, 3] }) })), { name: 'Body', mesh: 0, skin: 0 }], skins: [{ joints: [1, 2, 3], inverseBindMatrices: ibm }], materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.6, 0.3, 0.3, 1] } }], meshes: [{ primitives: [{ attributes: at, indices: ind, material: 0 }] }], ...(animations.length && { animations }), buffers: [{ byteLength: size }], bufferViews: views, accessors }));
  const head = Buffer.alloc(12), part = (b, type, fill) => { const n = Math.ceil(b.length / 4) * 4, h = Buffer.alloc(8), p = Buffer.alloc(n, fill); b.copy(p); h.writeUInt32LE(n, 0); h.writeUInt32LE(type, 4); return Buffer.concat([h, p]); }, body = Buffer.concat([part(json, 0x4e4f534a, 0x20), part(Buffer.concat(chunks), 0x004e4942, 0)]);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(12 + body.length, 8);
  return Buffer.concat([head, body]);
}
