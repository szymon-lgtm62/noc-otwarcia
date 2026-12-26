import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { T } from './tuning.js';
import { log } from './log.js';

// A real model (.glb) in place of the body built in code: the same pose() as in figure.js, but the movement comes from the clips in the file.
// Loaded only when PEOPLE[id].model names a file (content/people.js); how to make one: docs/MODELE.md.
const files = {}, CLIPS = { walk: /walk|ch[oó]d|run/i, talk: /talk|speak|m[oó]wi/i, stand: /idle|stand|stoi|breath/i };
const load = (url) => (files[url] ??= new GLTFLoader().loadAsync(url).catch((e) => { delete files[url]; throw e; })); // no internet for a moment: tried again the next time
const UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion(), p = new THREE.Quaternion(), turn = new THREE.Quaternion(), v = new THREE.Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// urls: the model, then more files of the same body with one movement each (the way Meshy gives them; then the name of the file says which one it is);
// base: the material of the crew (its light); torch = a mesh to hold
export async function modelFigure(id, urls, base, { height, stride, torch }) {
  const [file, ...more] = await Promise.all(urls.map(load)), body = clone(file.scene), mats = new Set(); let faces = 0, largest = 0;
  body.traverse((o) => {
    if (!o.isMesh) return;
    const from = [o.material].flat()[0], map = from.map; faces += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; largest = Math.max(largest, map?.image?.width || 0, map?.image?.height || 0);
    if (map) { map.magFilter = map.minFilter = THREE.NearestFilter; map.generateMipmaps = false; }
    o.material = Object.assign(new THREE.MeshLambertMaterial({ map, color: from.color, vertexColors: !!o.geometry.attributes.color }), { onBeforeCompile: base.onBeforeCompile, customProgramCacheKey: base.customProgramCacheKey, emissive: base.emissive }); mats.add(o.material);
    o.frustumCulled = false; // its box does not follow the bones
  });
  if (faces > T.model.triangles) log('model', `${id}: ${Math.round(faces)} trójkątów, a na telefonie dobrze jest do ${T.model.triangles} (docs/MODELE.md)`);
  if (largest > T.model.texture) log('model', `${id}: tekstura ${largest} px, a wystarczy ${T.model.texture} (docs/MODELE.md)`);
  // as tall as they are, feet on the floor, facing forwards (-z; a .glb faces +z)
  body.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(body, true), size = box.getSize(new THREE.Vector3()), k = height / (size.y || 1), root = new THREE.Group();
  body.scale.multiplyScalar(k); body.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  const holder = new THREE.Group().add(body).rotateY(Math.PI); root.add(holder, torch);
  const bone = (re) => { let b = null; body.traverse((o) => { if (!b && re.test(o.name)) b = o; }); return b; };
  const head = bone(/^(?!.*(end|top)).*head/i), raw = head?.quaternion.clone(), hand = bone(/(right|r)[_. -]?hand$|hand[_. -]?(r|right)$/i) || bone(/right.*hand/i);
  const mixer = new THREE.AnimationMixer(body), clip = {}, all = [...file.animations.map((c) => [c.name, c]), ...more.flatMap((f, i) => f.animations.map((c) => [urls[i + 1].split('/').pop(), c]))];
  let hips = null; body.traverse((o) => { if (!hips && o.isBone) hips = o; });
  for (const [name, re] of Object.entries(CLIPS)) { const c = all.find(([n]) => re.test(n))?.[1]; if (c) { clip[name] = mixer.clipAction(c); clip[name].play(); } }
  if (!clip.stand && !clip.walk && all.length) clip.stand = mixer.clipAction(all[0][1]).play();
  if (!clip.walk || !clip.stand) log('model', `${id}: w pliku ${!clip.walk ? 'nie ma chodu (walk)' : ''} ${!clip.stand ? 'nie ma stania (idle)' : ''}. Są: ${all.map(([n]) => n).join(', ') || 'żadne'}`);
  const local = (o, out) => root.worldToLocal(o.getWorldPosition(out)), home = new THREE.Vector3(); root.updateMatrixWorld(true); if (hips) local(hips, home);
  return {
    mesh: root, clips: Object.keys(clip).filter((n) => clip[n]), faces, bones: { ...(head && { head }), ...(hand && { hand }) },
    pose({ walked = 0, gait = 0, yaw = 0, pitch = 0, talk = 0, torch: lit = false, aim = -0.5, t = 0 } = {}) {
      const go = clip.walk ? Math.min(1, gait) : 0, says = clip.talk ? Math.min(1, talk * 3) : 0, set = (a, w, time) => { if (!a) return; a.setEffectiveWeight(w); a.time = time % a.getClip().duration; };
      set(clip.walk, clip.stand ? go : 1, ((walked / (stride * 2)) % 1) * (clip.walk?.getClip().duration || 1)); set(clip.stand, (1 - go) * (1 - says), t); set(clip.talk, (1 - go) * says, t);
      if (head) head.quaternion.copy(raw); // the mixer writes only what has changed: last time's turn would stay and add up
      mixer.update(0); if (head) raw.copy(head.quaternion); holder.position.set(0, 0, 0); root.updateMatrixWorld(true);
      if (hips) { local(hips, v); holder.position.set(home.x - v.x, 0, home.z - v.z); root.updateMatrixWorld(true); } // a clip that walks away on its own is held in place: the game does the walking
      if (head) { head.parent.getWorldQuaternion(p).premultiply(root.getWorldQuaternion(q).invert()); turn.setFromAxisAngle(UP, clamp(yaw, -1.1, 1.1)).multiply(q.setFromAxisAngle(RIGHT, clamp(pitch, -0.6, 0.6))).multiply(p); head.quaternion.premultiply(p.invert().multiply(turn)); }
      hand ? local(hand, torch.position) : torch.position.set(0.24, height * 0.46, -0.12);
      torch.rotation.x = Math.PI / 2 + aim; torch.scale.setScalar(lit ? 1 : 0.0001);
    },
    mouthAt(out = v) { return head ? head.getWorldPosition(out).add({ x: 0, y: 0.06, z: 0 }) : root.localToWorld(out.set(0, height * 0.9, -0.1)); },
    handAt(out = v) { return torch.getWorldPosition(out); },
    dispose() { root.removeFromParent(); mixer.stopAllAction(); mats.forEach((m) => m.dispose()); torch.geometry.dispose(); body.traverse((o) => o.skeleton?.dispose()); }, // the file itself is kept
  };
}
