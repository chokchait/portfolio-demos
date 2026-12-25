// One 3D picture for the cover of each pop-up game, made from the models in scene.js.
import { THREE, C, vinyl, add, ball, tube, turned, leafGeometry, leafMat, strawberry, mango, pistachio, coconut, jarBack, jarFront, lid, bulb, sprout, vase, water, waterTop, roots, can, cakeLayer, stand, topper, candle, LAYERS, fish, boat, basket, toy, claw, mole, mallet, bush, egg, shell, yolk, bowl, open } from './scene.js';

const group = () => new THREE.Group();
/** Places a model. s = size, ry and rz = turn. */
function put(parent, model, [x, y, z = 0], s = 1, ry = 0, rz = 0) {
  const holder = group(); holder.add(model); holder.position.set(x, y, z); holder.scale.setScalar(s); holder.rotation.set(0, ry, rz); parent.add(holder); return holder;
}
/** Only shows the shadows that fall on it. */
function floor(parent, y, strength = 0.2) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#04281a', opacity: strength }));
  m.position.y = y; m.receiveShadow = true; parent.add(m);
}
const rod = (parent, from, to, r, color) => add(parent, tube([from, from.map((v, i) => (v + to[i]) / 2), to], r, 20), vinyl(color));

function fishing() {
  const g = group();
  put(g, toy('cat', 1), [-1.35, 0.35, -0.2], 1.42, 0.22);
  put(g, boat(), [-0.75, -1.75, 0], 1.68);
  put(g, fish('#ffc51c', '#fff6c8', '#ff8a2b', 0.35), [3.25, -0.62, 0.7], 1.5, 0, 1.25);
  rod(g, [3.5, 1.38, 0.5], [3.6, 0.98, 0.8], 0.035, C.white);
  put(g, fish('#b9e34e', '#fbffe0', C.leaf, -0.4), [-3.6, -2.55, 1.8], 0.72, 0, 0.62);
  return g;
}
function clawMachine() {
  const g = group();
  put(g, toy('cat', 1), [0, 0.75, 0], 1.3);
  put(g, claw(1), [0, 3.35, -0.1], 1.36, Math.PI);
  add(g, new THREE.CylinderGeometry(0.12, 0.12, 5, 24), vinyl(C.cream), 0, 6.5, -0.1);
  put(g, toy('bear', 1), [-3.05, -2.15, 0], 1.12, 0.32, 0.05); put(g, toy('chick', 1), [3.1, -2.15, 0], 1.12, -0.32, -0.05);
  put(g, toy('frog', 1), [-1.12, -2.4, 1.1], 1.08, 0.12); put(g, toy('bunny', 1), [1.18, -2.4, 1.1], 1.08, -0.12);
  floor(g, -3.75);
  return g;
}
function hole(s) {
  const g = group();
  const mound = add(g, turned([[0, 0.1], [0.98, 0.12], [1.12, 0.3], [1.34, 0.3], [1.7, 0], [2.05, -0.34], [2.15, -0.5], [0, -0.5]]), vinyl('#a56c48', { roughness: 0.7, clearcoat: 0.15 })); mound.scale.z = 0.8;
  [[-1.75, 0.8], [1.6, 0.95], [-1.2, 1.35], [1.05, 1.42]].forEach(([x, z], i) => [-0.5, 0, 0.5].forEach(lean => { const l = add(g, leafGeometry(0.62 + (i % 2) * 0.16, 0.13, 0.4, 0.05), leafMat(i % 2 ? '#23a05a' : '#3dbb6d'), x, -0.5, z); l.rotation.z = lean; }));
  g.scale.setScalar(s); return g;
}
function moles() {
  const g = group();
  put(g, mole(true), [0, 0.35, 0], 1.72); put(g, hole(1.62), [0, -1.75, 0]);
  put(g, mole(false), [-3.05, -1.75, 1.6], 0.95, 0.3); put(g, hole(0.86), [-3.05, -2.7, 1.6]);
  put(g, mole(false), [3.05, -1.95, 1.6], 0.95, -0.3); put(g, hole(0.86), [3.05, -2.7, 1.6]);
  put(g, mallet(), [3.0, 2.95, 0.6], 1.3, 0.1, -0.62);
  floor(g, -3.1);
  return g;
}
function eggs() {
  const g = group();
  put(g, bowl(false), [0, -1.75, 0], 1.36);
  [[-1.25, -1.5, 0.1], [1.2, -1.5, 0], [0, -1.5, 0.75], [0.05, -1.42, -0.7]].forEach(([x, y, z], i) => put(g, yolk(), [x, y, z], 0.92, i));
  put(g, yolk(), [0.05, 1.0, 0.4], 0.92);
  put(g, shell(false), [-1.75, 2.35, 0.2], 1.42, 0.3, -0.95); put(g, shell(true), [1.8, 2.45, 0.2], 1.42, -0.3, -0.72);
  put(g, egg(0), [-3.55, -2.35, 1.2], 0.86, 0, 0.12); put(g, egg(2), [3.55, -2.35, 1.2], 0.86, 0, -0.14);
  floor(g, -3.42);
  return g;
}
function pole(h) {
  const g = group();
  for (let i = 0; i < 7; i++) add(g, new THREE.CylinderGeometry(0.78, 0.78, 1, 60), vinyl(i % 2 ? C.white : C.yellow), 0, h - 0.95 - i, 0);
  add(g, turned([[0, 0.02], [0.92, 0.02], [1.06, -0.06], [1.1, -0.2], [1.1, -0.52], [1.02, -0.64], [0.78, -0.66]]), vinyl(C.yellow), 0, h, 0);
  return g;
}
function cloud() { const g = group(), m = vinyl('#ffffff', { roughness: 0.7, clearcoat: 0.1 }); [[0, 0, 0.62], [-0.72, -0.16, 0.46], [0.72, -0.14, 0.5], [0.3, 0.26, 0.46], [1.2, -0.28, 0.3], [-1.16, -0.3, 0.28]].forEach(([x, y, r]) => add(g, ball(r), m, x, y, 0)); return g; }
function flying() {
  const g = group();
  put(g, pole(-0.55), [-3.2, 0, -0.6], 1.0); put(g, pole(-1.75), [3.15, 0, -0.4], 1.0);
  put(g, toy('chick', 1), [0.15, 0.55, 1], 1.95, 0.6, -0.12);
  put(g, cloud(), [3.0, 2.1, -1.5], 1.0); put(g, cloud(), [-3.0, 1.9, -1.5], 0.72); put(g, cloud(), [0.2, -2.9, 0.2], 1.15);
  return g;
}
function hiding() {
  const g = group();
  put(g, toy('bunny', 1), [-1.45, 0.45, -0.9], 1.35, 0.15, 0.08); put(g, toy('cat', 1), [1.5, 0.3, -0.9], 1.35, -0.15, -0.08);
  put(g, bush([[-0.7, 0.3, 0.72], [0.3, 0.12, 1.05], [0.95, 0.05, 0.66]]), [0, -1.7, 0.5], 1.85);
  put(g, toy('chick'), [-3.45, -1.05, 0.2], 0.95, 0.3); put(g, toy('frog'), [3.45, -1.25, 0.2], 0.95, -0.3);
  put(g, bush([[0.4, 0.2, 0.9]]), [-3.2, -2.55, 1.6], 0.98); put(g, bush([[-0.6, 0.2, 0.75]]), [3.2, -2.55, 1.6], 0.98);
  floor(g, -3.2);
  return g;
}
function shopping() {
  const g = group();
  put(g, basket(false), [0, -1.65, 0], 1.6);
  [[strawberry, -1.35, -0.95, 0.5], [mango, 0.05, -0.75, 0.9], [pistachio, 1.4, -0.95, 0.4], [pistachio, -0.55, -0.6, -0.8], [strawberry, 0.85, -0.55, -0.7]].forEach(([make, x, y, z]) => put(g, make(), [x, y, z], 0.95));
  put(g, strawberry(), [-3.1, 1.15, 1], 1.0, 0, 0.5); put(g, mango(), [0.1, 3.05, 0.6], 1.12, 0, 0.25); put(g, pistachio(), [3.15, 1.35, 1], 1.0, 0, -0.5);
  floor(g, -3.75);
  return g;
}
function parcel() {
  const g = group(), box = new THREE.Shape(); box.moveTo(-0.9, -0.7); box.lineTo(0.9, -0.7); box.lineTo(0.9, 0.7); box.lineTo(-0.9, 0.7); box.closePath();
  add(g, new THREE.ExtrudeGeometry(box, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 8 }).translate(0, 0, -0.65), vinyl(C.yellow));
  add(g, new THREE.BoxGeometry(0.36, 1.68, 1.58), vinyl(C.coral)); add(g, new THREE.BoxGeometry(2.08, 0.32, 1.56), vinyl(C.coral));
  [-1, 1].forEach(s => { const loop = add(g, new THREE.TorusGeometry(0.3, 0.11, 14, 40), vinyl(C.coral), s * 0.34, 1.08, 0); loop.scale.y = 0.75; loop.rotation.z = s * 0.5; }); add(g, ball(0.17), vinyl(C.coral), 0, 0.94, 0);
  return g;
}
function delivery() {
  const g = group();
  put(g, toy('frog', 1), [-1.9, -1.32, 1.4], 1.42, 0.22); put(g, parcel(), [-1.9, 1.75, 1.3], 1.06, 0.3, 0.06);
  put(g, toy('bear', 1), [2.35, -1.75, -2.6], 1.1, -0.3);
  const pin = group(); add(pin, ball(0.62), vinyl(C.coral), 0, 0.5, 0); add(pin, new THREE.ConeGeometry(0.53, 0.95, 40).rotateX(Math.PI), vinyl(C.coral), 0, -0.3, 0); add(pin, ball(0.27), vinyl(C.white), 0, 0.52, 0.48);
  put(g, pin, [2.35, 1.35, -2.6], 0.95);
  floor(g, -3.2);
  return g;
}
function fullJar() {
  const g = group(), inside = group(), make = [strawberry, mango, pistachio, coconut];
  [[-1.4, -1.75, 0], [0, -1.8, 0.5], [1.4, -1.75, 0], [-0.75, -0.55, 0.3], [0.8, -0.5, 0.3], [-1.45, 0.45, 0], [0.05, 0.65, 0.4], [1.45, 0.55, 0]].forEach(([x, y, z], i) => put(inside, make[(i * 3 + 1) % 4](), [x, y, z], 0.78, 0, i));
  const jar = group(); jar.add(jarBack(), inside, jarFront()); put(g, jar, [0, -0.55, 0], 1.08);
  put(g, lid(), [0.55, 3.25, 0], 1.02, 0, -0.22);
  put(g, strawberry(), [-3.35, -2.35, 1.4], 1.02, 0, 0.1); put(g, mango(), [3.35, -2.35, 1.4], 1.02, 0, -0.1);
  put(g, coconut(), [-2.6, 1.9, 0.4], 0.78, 0, 0.4);
  floor(g, -3.5);
  return g;
}
function flower() {
  const g = group(), pot = group();
  const w = water(); const top = waterTop(); top.position.y = -0.62;
  pot.add(vase(true), w, top, roots(), vase(false)); pot.children[3].position.y = -0.2;
  put(pot, bulb('happy'), [0, 1.0, 0.1], 1.08); put(pot, sprout(1, 1), [0, 2.05, 0], 1.02);
  put(g, pot, [-1.0, -0.95, 0], 0.95);
  put(g, can(), [3.0, 2.15, 0.6], 0.98, 0, 0.42);
  [[0.42, 1.45], [0.36, 0.8], [0.46, 0.15]].forEach(([x, y], i) => { const d = add(g, turned([[0, -0.26], [0.18, -0.16], [0.2, 0], [0.09, 0.2], [0, 0.34]]), vinyl('#4fcbb9', { roughness: 0.15 }), x, y, 0.9); d.scale.setScalar(1 - i * 0.12); });
  floor(g, -4.18);
  return g;
}
function party() {
  const g = group(), cake = group(); cake.add(stand());
  LAYERS.forEach(([r, a, b, c], i) => put(cake, cakeLayer(r, a, b, c, i * 1.7), [0, i * 0.893, 0]));
  put(cake, topper(), [0, 4.5, 0], 0.95); [-0.62, 0.62].forEach(x => put(cake, candle(), [x, 4.42, 0.15], 0.9));
  put(g, cake, [0, -2.35, 0], 0.98);
  put(g, toy('bear', 1), [-3.05, -2.25, 0.9], 1.2, 0.35, 0.06); put(g, toy('bunny', 1), [3.05, -2.25, 0.9], 1.2, -0.35, -0.06);
  floor(g, -3.74);
  return g;
}
// name: [build, width, height, centre y, pixels per unit]
open({
  'cover-fish': [fishing, 9.6, 7.4, -0.3, 84], 'cover-claw': [clawMachine, 9.4, 9.4, 0.6, 80], 'cover-mole': [moles, 9.6, 8.6, 0.6, 80],
  'cover-egg': [eggs, 9.6, 8.4, 0.3, 80], 'cover-bird': [flying, 9.4, 8.0, -0.1, 82], 'cover-bush': [hiding, 9.8, 8.0, 0.2, 80],
  'cover-toss': [shopping, 9.0, 8.8, 0.2, 82], 'cover-trail': [delivery, 7.8, 8.2, -0.35, 92], 'cover-jar': [fullJar, 9.2, 8.8, 0.3, 82],
  'cover-plant': [flower, 9.4, 9.2, 0.2, 80], 'cover-cake': [party, 9.4, 9.6, 0.5, 80],
});
