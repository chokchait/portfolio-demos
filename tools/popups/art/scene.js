// 3D art for the pop-up games. Runs in a browser page opened by render.mjs.
// Every sprite uses one camera angle and one light, so parts drawn at different times still fit together.
import * as THREE from 'three';

const C = { cream: '#fff8e4', yellow: '#ffcf26', leaf: '#27a562', deep: '#0f6b3d', mint: '#b4ecc5', lime: '#a5d65a', coral: '#ff5e4b', white: '#fffdf6', brown: '#8b5a35', ink: '#0b2818' };
const PITCH = 14 * Math.PI / 180;
const vinyl = (color, more) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.26, ...more });

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true;
renderer.localClippingEnabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.14;

function room() {
  const scene = new THREE.Scene();
  const geometry = new THREE.SphereGeometry(20, 32, 20), at = geometry.attributes.position, colors = [];
  const low = new THREE.Color('#cfe8c0'), side = new THREE.Color('#f4fbe6'), high = new THREE.Color('#ffffff');
  for (let i = 0; i < at.count; i++) { const y = at.getY(i) / 20; const c = side.clone().lerp(y < 0 ? low : high, Math.abs(y)); colors.push(c.r, c.g, c.b); }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  [[-9, 9, 9, 7, 7, 8], [11, 3, 7, 2, 9, 4]].forEach(([x, y, z, w, h, power]) => {
    const lamp = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    lamp.position.set(x, y, z); lamp.lookAt(0, 0, 0); scene.add(lamp);
  });
  return scene;
}
const environment = new THREE.PMREMGenerator(renderer).fromScene(room(), 0.04).texture;

function stage(wide) {
  const scene = new THREE.Scene();
  scene.environment = environment; scene.environmentIntensity = 0.62;
  const sun = new THREE.DirectionalLight('#fff6df', 2.1);
  sun.position.set(-6, 12, 11); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -6, near: 1, far: 34 });
  sun.shadow.radius = 5; if (wide) sun.position.set(-1.6, 16, 7); if (wide) Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#f6fff2', '#9cc79a', 0.7));
  return scene;
}

function add(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh); return mesh;
}
const turned = (points, smooth = true) => {
  // A lathe shows its outside only when the outline runs upwards.
  const upwards = points[0][1] <= points[points.length - 1][1] ? points : [...points].reverse();
  const list = upwards.map(([x, y]) => new THREE.Vector2(x, y));
  const line = smooth ? new THREE.SplineCurve(list).getPoints(90) : list;
  return new THREE.LatheGeometry(line.map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 96);
};
const ball = (r, w = 48, h = 32) => new THREE.SphereGeometry(r, w, h);
const tube = (points, r, seg = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), seg, r, 14);

/** A thick leaf that starts at the origin and grows along +y, curling towards +z by `curl`. */
function leafGeometry(length, width, curl, thick = 0.09, cup = 0.22) {
  const U = 28, V = 14, at = [], index = [];
  const point = (u, v, side) => {
    const w = width * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.93 + 0.07)), 0.75) * (1 - 0.15 * u);
    const a = curl * u, r = Math.abs(curl) < 1e-3 ? null : length / curl;
    const y = r ? r * Math.sin(a) : length * u, z = r ? r * (1 - Math.cos(a)) : 0;
    const x = v * w, lift = cup * w * v * v + side * thick * Math.sqrt(Math.max(0, 1 - v * v)) * Math.sin(Math.PI * Math.min(1, u + 0.04));
    return [x, y + lift * Math.sin(a), z - lift * Math.cos(a) * -1];
  };
  for (const side of [1, -1]) for (let i = 0; i <= U; i++) for (let j = 0; j <= V; j++) at.push(...point(i / U, j / V * 2 - 1, side));
  const n = (U + 1) * (V + 1);
  for (let s = 0; s < 2; s++) for (let i = 0; i < U; i++) for (let j = 0; j < V; j++) {
    const a = s * n + i * (V + 1) + j, b = a + 1, c = a + V + 1, d = c + 1;
    s ? index.push(a, c, b, b, c, d) : index.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(index); g.computeVertexNormals();
  return g;
}
const leafMat = color => vinyl(color, { side: THREE.DoubleSide });

// ---------- sweets ----------
function strawberry() {
  const g = new THREE.Group();
  const profile = [[0, -1.0], [0.22, -0.96], [0.52, -0.66], [0.82, -0.18], [0.95, 0.28], [0.82, 0.66], [0.46, 0.84], [0, 0.82]];
  const line = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  add(g, turned(profile), vinyl(C.coral));
  const seed = ball(0.052, 14, 10), seeds = vinyl(C.yellow);
  [[0.2, 5], [0.33, 8], [0.46, 10], [0.59, 11], [0.71, 10]].forEach(([t, count], row) => {
    const p = line.getPoint(t);
    for (let i = 0; i < count; i++) {
      const a = (i + (row % 2) / 2) / count * Math.PI * 2;
      const m = add(g, seed, seeds, Math.sin(a) * p.x * 0.995, p.y, Math.cos(a) * p.x * 0.995);
      m.scale.set(0.8, 1.35, 0.8); m.castShadow = false;
    }
  });
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group(); holder.position.y = 0.8; holder.rotation.y = i / 6 * Math.PI * 2;
    const l = add(holder, leafGeometry(0.72, 0.23, 0.9, 0.06), leafMat(C.leaf)); l.rotation.x = 1.25; g.add(holder);
  }
  add(g, tube([[0, 0.8, 0], [0.02, 1.0, 0], [0.12, 1.16, 0]], 0.07), vinyl(C.leaf));
  g.rotation.set(0.28, 0, -0.2); g.position.y = -0.04;
  return g;
}
function mango() {
  const g = new THREE.Group();
  const geometry = ball(0.98, 72, 48), at = geometry.attributes.position, colors = [];
  const yellow = new THREE.Color('#ffc21c'), blush = new THREE.Color('#ff7a33');
  for (let i = 0; i < at.count; i++) {
    let x = at.getX(i), y = at.getY(i), z = at.getZ(i);
    x += 0.16 * y * y * Math.sign(1) - 0.08; x *= 1 - 0.13 * y; z *= 0.9 - 0.08 * y;
    at.setXYZ(i, x, y * 1.0, z);
    const t = THREE.MathUtils.smoothstep(x * 0.7 + y * 0.6, 0.2, 1.15);
    const c = yellow.clone().lerp(blush, t * 0.8); colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); geometry.computeVertexNormals();
  add(g, geometry, vinyl('#ffffff', { vertexColors: true }));
  add(g, tube([[0.06, 0.94, 0], [0.09, 1.08, 0.02], [0.05, 1.2, 0.03]], 0.06), vinyl(C.brown));
  const l = add(g, leafGeometry(0.85, 0.24, 0.8, 0.06), leafMat(C.leaf), 0.07, 1.06, 0.03); l.rotation.set(0.3, 0.2, -1.25);
  g.rotation.z = -0.22; g.position.y = -0.06;
  return g;
}
function pistachio() {
  const g = new THREE.Group();
  const shell = vinyl('#f3dca6', { side: THREE.DoubleSide });
  const kernel = add(g, ball(0.8), vinyl('#7cc043'), 0, 0.06, 0.02); kernel.scale.set(0.8, 1.06, 0.8);
  [-1, 1].forEach(s => {
    const hinge = new THREE.Group(); hinge.position.y = -0.98; hinge.rotation.z = -s * 0.2;
    const profile = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI; profile.push([Math.sin(a) * 0.86, 0.98 - Math.cos(a) * 1.0]); }
    for (let i = 40; i >= 0; i--) { const a = i / 40 * Math.PI; profile.push([Math.sin(a) * 0.78, 0.98 - Math.cos(a) * 0.92]); }
    const half = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 48, s > 0 ? 0 : Math.PI, Math.PI);
    add(hinge, half, shell); g.add(hinge);
  });
  g.rotation.set(0.12, 0.0, 0.32); g.scale.setScalar(0.97);
  return g;
}
function coconut() {
  const g = new THREE.Group();
  const outer = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI / 2; outer.push([Math.sin(a), -Math.cos(a)]); }
  add(g, turned([...outer, [1.0, 0.04], [0.97, 0.08], [0.9, 0.08]], false), vinyl(C.brown, { roughness: 0.55, clearcoat: 0.25, side: THREE.DoubleSide }));
  add(g, turned([[0.93, 0.05], [0.91, 0.1], [0.83, 0.12], [0.75, 0.08], [0.68, -0.08], [0.5, -0.32], [0.26, -0.45], [0, -0.49]]), vinyl(C.white, { side: THREE.DoubleSide }));
  g.rotation.set(0.82, 0, -0.2); g.position.set(0, 0.12, 0); g.scale.setScalar(1.02);
  return g;
}

// ---------- glass ----------
const GLASS_V = 'varying vec3 n; varying vec3 v; void main() { n = normalMatrix * normal; v = vec3(0.,0.,1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const GLASS_F = `varying vec3 n; varying vec3 v; uniform float body; uniform float edge; uniform vec3 tint;
void main() { vec3 N = normalize(n), V = normalize(v); if (!gl_FrontFacing) N = -N;
  float e = pow(1. - abs(dot(N, V)), 2.4);
  float w = smoothstep(.93, .975, dot(reflect(-V, N), normalize(vec3(-.74, .34, .58))));
  float w2 = smoothstep(.965, .985, dot(reflect(-V, N), normalize(vec3(.86, .2, .46))));
  float a = clamp(body + e * edge + w * .72 + w2 * .4, 0., .96);
  gl_FragColor = vec4(mix(tint, vec3(1.), clamp(w + w2 + e * .75, 0., 1.)) * a, a); }`;
const glass = (body, edge, side = THREE.FrontSide) => new THREE.ShaderMaterial({
  vertexShader: GLASS_V, fragmentShader: GLASS_F, transparent: true, depthWrite: false, side,
  uniforms: { body: { value: body }, edge: { value: edge }, tint: { value: new THREE.Color('#e8fff2') } },
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
});
const JAR = [[0, -2.7], [1.7, -2.7], [2.2, -2.62], [2.42, -2.36], [2.45, -1.9], [2.45, 1.3], [2.38, 1.75], [2.12, 2.08], [1.93, 2.24], [1.9, 2.4], [1.9, 2.62]];
const jarShape = () => { const path = new THREE.CurvePath(); return turned(JAR); };
function jarBack() {
  const g = new THREE.Group();
  add(g, jarShape(), glass(0.2, 0.35, THREE.BackSide)).castShadow = false;
  add(g, new THREE.TorusGeometry(1.94, 0.09, 16, 96).rotateX(Math.PI / 2), glass(0.3, 0.6), 0, 2.62, 0).castShadow = false;
  return g;
}
function jarFront() {
  const g = new THREE.Group();
  const body = add(g, jarShape(), glass(0.03, 0.62)); body.castShadow = false;
  const ring = add(g, new THREE.TorusGeometry(1.94, 0.1, 16, 96, Math.PI).rotateX(Math.PI / 2), glass(0.35, 0.6), 0, 2.62, 0); ring.castShadow = false;
  return g;
}
function lid() {
  const g = new THREE.Group();
  add(g, turned([[0, 0.5], [1.7, 0.5], [2.0, 0.44], [2.14, 0.28], [2.16, 0.02], [2.12, -0.24], [2.02, -0.3], [1.9, -0.3]]), vinyl(C.leaf, { side: THREE.DoubleSide }));
  add(g, turned([[0, 1.28], [0.36, 1.22], [0.56, 0.98], [0.46, 0.74], [0.34, 0.62], [0.36, 0.48]]), vinyl(C.coral));
  return g;
}

// ---------- bulb friend ----------
function bulb(mood) {
  const g = new THREE.Group();
  add(g, turned([[0, -0.86], [0.5, -0.82], [0.98, -0.5], [1.2, 0.0], [1.08, 0.5], [0.72, 0.84], [0.42, 1.04], [0.3, 1.22], [0, 1.24]]), vinyl(C.yellow));
  const dark = vinyl(C.ink, { roughness: 0.18, clearcoat: 1 }), blush = vinyl('#ff9a5c', { roughness: 0.6, clearcoat: 0.1 });
  const on = (x, y) => Math.sqrt(Math.max(0, 1.2 * 1.2 - x * x)) * (1 - 0.18 * y * y);
  const arc = (x, y, r, up, thick = 0.052) => {
    const pts = []; for (let i = 0; i <= 12; i++) { const a = (i / 12 - 0.5) * 2.3; const px = x + Math.sin(a) * r, py = y + (up ? 1 : -1) * (Math.cos(a) * r - r * 0.6); pts.push([px, py, on(px, py) + 0.01]); }
    add(g, tube(pts, thick, 30), dark).castShadow = false;
    [pts[0], pts[12]].forEach(p => { add(g, ball(thick, 12, 10), dark, ...p).castShadow = false; });
  };
  const eye = (x, s = 1) => {
    const m = add(g, ball(0.15), dark, x, 0.08, on(x, 0.08) - 0.05); m.scale.set(0.85 * s, 1.12 * s, 0.6); m.castShadow = false;
    const shine = add(g, ball(0.045, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), x - 0.045, 0.16, on(x, 0.08) + 0.05); shine.castShadow = false;
  };
  if (mood === 'sleepy') { arc(-0.42, 0.02, 0.17, false); arc(0.42, 0.02, 0.17, false); const m = add(g, ball(0.075), dark, 0, -0.24, on(0, -0.24) - 0.03); m.castShadow = false; }
  if (mood === 'awake') { eye(-0.42); eye(0.42); arc(0, -0.18, 0.12, false); }
  if (mood === 'happy') { arc(-0.44, 0.06, 0.18, true, 0.06); arc(0.44, 0.06, 0.18, true, 0.06);
    const m = add(g, ball(0.2, 32, 20), dark, 0, -0.2, on(0, -0.2) - 0.1); m.scale.set(1.05, 0.85, 0.7); m.castShadow = false;
    const t = add(g, ball(0.12, 24, 16), vinyl(C.coral), 0, -0.29, on(0, -0.2) + 0.0); t.scale.set(1, 0.55, 0.5); t.castShadow = false; }
  if (mood === 'full') { eye(-0.42, 1.18); eye(0.42, 1.18); const m = add(g, new THREE.TorusGeometry(0.085, 0.04, 14, 30), dark, 0, -0.22, on(0, -0.22) + 0.0); m.castShadow = false; }
  [-1, 1].forEach(s => { const puff = mood === 'full' ? 1.7 : 1; const m = add(g, ball(0.17), blush, s * 0.73, -0.17, on(0.73, -0.17) - 0.09); m.scale.set(1 * puff, 0.72 * puff, 0.42 * puff); m.castShadow = false; });
  return g;
}
/** Leaves and one flower. grow: 0 limp, 1 upright. bloom: 0 closed bud, 1 open flower. Origin is the top of the bulb. */
function sprout(grow, bloom) {
  const g = new THREE.Group();
  const e = grow * grow * (3 - 2 * grow);
  const bend = (1 - e) * 2.45, len = 1.25 + e * 1.15, pts = [];
  let x = 0, y = 0; const steps = 26;
  for (let i = 0; i <= steps; i++) { pts.push([x, y, 0]); const a = bend * Math.pow(i / steps, 0.85) + 0.05; x += Math.sin(a) * len / steps; y += Math.cos(a) * len / steps; }
  add(g, tube(pts, 0.1 + 0.03 * e), vinyl(new THREE.Color('#b7bf57').lerp(new THREE.Color('#35ad5f'), e)));
  const tip = pts[steps], lean = bend + 0.05;
  const tone = k => new THREE.Color('#b9b64f').lerp(new THREE.Color(k), e);
  [[-1, 1.95, 0.5, '#27a562'], [1, 1.7, 0.46, '#4cbf6c'], [-0.35, 1.0, 0.36, '#6fcf7c']].forEach(([s, l, w, color], i) => {
    const holder = new THREE.Group(); holder.rotation.y = i === 2 ? 0.35 : s * (1.25 - 0.45 * e); holder.position.y = 0.02;
    const leaf = add(holder, leafGeometry(l * (0.72 + 0.28 * e), w * (0.72 + 0.28 * e), 2.5 - 1.35 * e, 0.08), leafMat(tone(color)));
    leaf.rotation.x = 0.35 + (1 - e) * 0.55 - (i === 2 ? 0.1 : 0); g.add(holder);
  });
  const head = new THREE.Group(); head.position.set(...tip); head.rotation.z = -lean; g.add(head);
  const petal = vinyl(new THREE.Color('#e9c0a0').lerp(new THREE.Color(C.coral), e), { side: THREE.DoubleSide });
  const open = bloom, size = 0.5 + 0.12 * e + 0.42 * open;
  const face = new THREE.Group(); face.rotation.x = 1.12 * open; face.position.y = 0.05; head.add(face);
  for (let i = 0; i < 6; i++) {
    const h = new THREE.Group(); h.rotation.y = i / 6 * Math.PI * 2 + 0.26;
    const p = add(h, leafGeometry(size, 0.2 + 0.15 * open, -0.95 + 1.2 * open, 0.075, 0.12), petal); p.rotation.x = 0.36 + 1.05 * open; h.children[0].position.z = 0.04; face.add(h);
  }
  if (open > 0.15) { const m = add(face, ball(0.27 * Math.min(1, open + 0.2)), vinyl(C.yellow), 0, 0.1, 0); m.scale.y = 0.6; }
  return g;
}
const VASE_OUT = [[0, -3.4], [1.1, -3.4], [1.42, -3.32], [1.55, -3.1], [1.56, -2.8], [1.56, -0.9], [1.5, -0.6], [1.18, -0.34], [1.02, -0.14], [1.08, 0.04], [1.24, 0.22], [1.32, 0.34]];
function vase(back) {
  const g = new THREE.Group();
  add(g, turned(VASE_OUT), back ? glass(0.24, 0.35, THREE.BackSide) : glass(0.03, 0.66)).castShadow = false;
  add(g, new THREE.TorusGeometry(1.33, 0.07, 14, 90, back ? Math.PI * 2 : Math.PI).rotateX(Math.PI / 2), glass(0.35, 0.6), 0, 0.34, 0).castShadow = false;
  return g;
}
/** A full tank. The game shows as much of it as the water level needs. */
function water() {
  const g = new THREE.Group();
  add(g, turned([[0, -3.28], [1.05, -3.28], [1.34, -3.2], [1.45, -3.02], [1.46, -2.8], [1.46, -0.92], [1.46, -0.6]]), new THREE.MeshBasicMaterial({ color: '#58cfc0', transparent: true, opacity: 0.78, toneMapped: false })).castShadow = false;
  return g;
}
function waterTop() {
  const g = new THREE.Group();
  add(g, new THREE.CircleGeometry(1.46, 80).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#a4eadb', transparent: true, opacity: 0.92, toneMapped: false })).castShadow = false;
  return g;
}
function roots() {
  const g = new THREE.Group(), m = vinyl(C.cream, { roughness: 0.6 });
  [[-0.5, 0.2, 1.5], [-0.2, 0.3, 2.0], [0.15, 0.25, 1.75], [0.45, 0.1, 1.35], [0.02, -0.1, 1.2]].forEach(([x, z, l], i) => {
    const s = i % 2 ? 1 : -1;
    add(g, tube([[x * 0.6, 0, z], [x * 0.9 + 0.08 * s, -l * 0.35, z], [x * 1.3 - 0.1 * s, -l * 0.7, z], [x * 1.45 + 0.06 * s, -l, z]], 0.05), m);
  });
  return g;
}
function can() {
  const g = new THREE.Group(), body = vinyl(C.leaf, { side: THREE.DoubleSide });
  add(g, turned([[0, -0.95], [0.9, -0.95], [1.06, -0.86], [1.08, -0.6], [0.98, 0.5], [0.92, 0.72], [0.8, 0.76], [0, 0.7]]), body);
  add(g, tube([[-0.8, -0.5, 0], [-1.45, -0.3, 0], [-1.95, 0.35, 0], [-2.3, 0.85, 0]], 0.17), body);
  const rose = add(g, turned([[0, 0.24], [0.42, 0.22], [0.46, 0.12], [0.2, -0.24], [0, -0.26]]), vinyl(C.yellow), -2.38, 0.98, 0); rose.rotation.z = 0.72;
  add(g, tube([[0.6, 0.72, 0], [0.75, 1.35, 0], [1.5, 1.25, 0], [1.75, 0.3, 0], [1.0, -0.35, 0]], 0.13), vinyl(C.yellow));
  const band = add(g, new THREE.TorusGeometry(1.0, 0.07, 14, 80).rotateX(Math.PI / 2), vinyl(C.cream), 0, 0.42, 0); band.castShadow = false;
  return g;
}

// ---------- cake ----------
function cakeLayer(radius, sponge, icing, pearls, seedOffset) {
  const g = new THREE.Group(), h = 0.92, bevel = 0.14;
  add(g, turned([[0, 0], [radius - 0.1, 0], [radius - 0.02, 0.03], [radius, 0.12], [radius, h - 0.2], [radius - 0.05, h - 0.06], [0, h - 0.05]], false), vinyl(sponge, { roughness: 0.6, clearcoat: 0.2 }));
  const T = 240, S = 40, at = [], index = [], drips = Math.round(radius * 8.4);
  for (let t = 0; t <= T; t++) {
    const a = t / T * Math.PI * 2, wave = Math.pow(0.5 + 0.5 * Math.cos(a * drips), 1.6);
    const k = Math.round(a * drips / (Math.PI * 2)) % drips;
    const long = 0.16 + wave * (0.12 + 0.24 * Math.abs(Math.sin(k * 2.3 + seedOffset)));
    const R = radius + 0.075, path = [];
    path.push([0, h + 0.05], [R - bevel, h + 0.05]);
    for (let i = 1; i <= 8; i++) { const b = i / 8 * Math.PI / 2; path.push([R - bevel + Math.sin(b) * bevel, h + 0.05 - bevel + Math.cos(b) * bevel]); }
    path.push([R, h - 0.09 - long * 0.5]);
    for (let i = 0; i <= 8; i++) { const b = i / 8 * Math.PI / 2; path.push([R - 0.1 + Math.cos(b) * 0.1, h - 0.09 - long - Math.sin(b) * 0.07]); }
    while (path.length < S) path.push(path[path.length - 1]);
    path.forEach(([r, y]) => at.push(Math.sin(a) * r, y, Math.cos(a) * r));
  }
  for (let t = 0; t < T; t++) for (let s = 0; s < S - 1; s++) { const a = t * S + s, b = a + S; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); geometry.setIndex(index); geometry.computeVertexNormals();
  add(g, geometry, vinyl(icing, { side: THREE.DoubleSide }));
  if (pearls) { const n = Math.round(radius * 15), dot = ball(0.13, 20, 14), m = vinyl(pearls); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; add(g, dot, m, Math.sin(a) * (radius + 0.06), 0.11, Math.cos(a) * (radius + 0.06)); } }
  return g;
}
function stand() {
  const g = new THREE.Group();
  add(g, turned([[0, 0], [2.0, 0], [2.18, -0.05], [2.22, -0.14], [2.14, -0.24], [1.6, -0.3], [0.5, -0.36], [0.32, -0.6], [0.3, -0.9], [0.5, -1.12], [1.05, -1.24], [1.12, -1.34], [1.0, -1.4], [0, -1.4]]), vinyl(C.cream));
  return g;
}
function holder() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.09, 0.09, 6, 24), vinyl(C.cream), 0, 3.5, 0);
  add(g, turned([[0, 0.92], [0.24, 0.9], [0.36, 0.74], [0.34, 0.5], [0.42, 0.34], [0.72, 0.14], [0.86, 0.0], [0.8, -0.03], [0, 0.0]]), vinyl(C.yellow));
  return g;
}
function topper() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.07, 0.07, 1.0, 20), vinyl(C.cream), 0, 0.3, 0);
  const plate = add(g, turned([[0, 0.12], [0.66, 0.12], [0.76, 0.06], [0.78, 0], [0.76, -0.06], [0.66, -0.12], [0, -0.12]]), vinyl(C.yellow, { emissive: C.yellow, emissiveIntensity: 0.32 }), 0, 1.35, 0); plate.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(g, ball(0.2, 24, 16), vinyl(C.coral), Math.sin(a) * 0.76, 1.35 + Math.cos(a) * 0.76, -0.08); }
  return g;
}
function candle() {
  const g = new THREE.Group();
  add(g, new THREE.CylinderGeometry(0.1, 0.1, 0.85, 24), vinyl(C.mint), 0, 0.42, 0);
  add(g, turned([[0, 0.95], [0.13, 1.05], [0.15, 1.18], [0.08, 1.36], [0, 1.5]]), new THREE.MeshBasicMaterial({ color: '#ffc93a', toneMapped: false }));
  add(g, turned([[0, 0.98], [0.07, 1.05], [0.07, 1.14], [0, 1.26]]), new THREE.MeshBasicMaterial({ color: '#fff6cf', toneMapped: false }), 0, 0, 0.12);
  return g;
}

// ---------- fishing ----------
function face(g, at, size, dark) { const m = add(g, ball(size), dark, ...at); m.scale.z = 0.6; m.castShadow = false; }
/** Side view, looking right. bend swings the tail for the swimming frames. */
function fish(color, belly, fin, bend) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const shape = ball(1, 64, 40), at = shape.attributes.position, colors = [], top = new THREE.Color(color), low = new THREE.Color(belly);
  for (let i = 0; i < at.count; i++) {
    let x = at.getX(i), y = at.getY(i), z = at.getZ(i);
    const thin = x < 0 ? 1 + x * 0.42 : 1 - x * 0.08; y *= 0.8 * thin; z *= 0.58 * thin;
    z += x < 0 ? bend * x * x * 0.5 : 0; at.setXYZ(i, x * 1.12, y, z);
    const c = top.clone().lerp(low, THREE.MathUtils.smoothstep(-y, 0.12, 0.34)); colors.push(c.r, c.g, c.b);
  }
  shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); shape.computeVertexNormals();
  add(body, shape, vinyl('#ffffff', { vertexColors: true }));
  const finMat = leafMat(fin), tail = new THREE.Group(); tail.position.set(-1.0, 0, bend * 0.5); tail.rotation.y = -bend * 1.0; body.add(tail);
  [[1, 0.95], [-1, 0.95]].forEach(([s, l]) => { const f = add(tail, leafGeometry(l, 0.3, 0.2, 0.09), finMat); f.rotation.z = Math.PI / 2 - s * 0.62; });
  const back = add(body, leafGeometry(0.75, 0.3, 0.3, 0.09), finMat, 0.12, 0.62, 0); back.rotation.z = 0.95;
  const side = add(body, leafGeometry(0.55, 0.22, 0.4, 0.08), finMat, 0.12, -0.12, 0.55); side.rotation.set(0.35, 0, 2.0 + bend * 0.5);
  const white = add(body, ball(0.27), vinyl('#ffffff'), 0.62, 0.17, 0.4); white.scale.z = 0.5; white.castShadow = false;
  face(body, [0.69, 0.18, 0.52], 0.155, vinyl(C.ink, { roughness: 0.18, clearcoat: 1 }));
  add(body, ball(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff' }), 0.65, 0.25, 0.62).castShadow = false;
  add(body, tube([[0.92, -0.16, 0.36], [0.84, -0.23, 0.42], [0.73, -0.22, 0.47]], 0.035, 16), vinyl(C.ink)).castShadow = false;
  g.rotation.y = -0.16;
  return g;
}
function boot() {
  const g = new THREE.Group(), m = vinyl('#b5713c'), sole = vinyl(C.cream);
  add(g, turned([[0, -0.6], [0.5, -0.6], [0.5, 0.1], [0.53, 0.95], [0.44, 0.95], [0.4, 0.3], [0, 0.2]]), m, -0.36, 0.1, 0);
  const heel = add(g, ball(0.55), m, -0.34, -0.42, 0); heel.scale.y = 0.8;
  const toe = add(g, ball(0.55), m, 0.32, -0.46, 0); toe.scale.set(1.35, 0.78, 1);
  const s = add(g, new THREE.CapsuleGeometry(0.2, 1.25, 10, 30).rotateZ(Math.PI / 2), sole, 0.16, -0.86, 0); s.scale.z = 2.5;
  add(g, new THREE.TorusGeometry(0.52, 0.12, 14, 60).rotateX(Math.PI / 2), sole, -0.36, 1.05, 0);
  return g;
}
function boat() {
  const g = new THREE.Group(), shape = ball(1, 72, 40), at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) { let x = at.getX(i), y = at.getY(i), z = at.getZ(i); y = y > 0 ? y * 0.05 : y; at.setXYZ(i, x * 1.9, y * 0.85 + Math.pow(Math.abs(x), 3) * 0.24, z * 0.95); }
  shape.computeVertexNormals(); add(g, shape, vinyl(C.coral));
  const rim = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, x = Math.cos(a); rim.push([x * 1.9, 0.04 + Math.pow(Math.abs(x), 3) * 0.24, Math.sin(a) * 0.95]); }
  add(g, tube(rim, 0.11, 160), vinyl(C.cream));
  add(g, tube([[0.5, 0.0, 0.3], [1.1, 0.9, 0.3], [1.9, 1.65, 0.3], [2.55, 1.85, 0.3]], 0.06), vinyl(C.leaf));
  return g;
}
function hook() {
  const g = new THREE.Group(), m = vinyl(C.yellow, { roughness: 0.25 });
  add(g, tube([[0, 1, 0], [0, 0.1, 0], [-0.08, -0.45, 0], [-0.42, -0.62, 0], [-0.72, -0.4, 0], [-0.74, 0.02, 0]], 0.12), m);
  add(g, ball(0.12), m, -0.74, 0.02, 0); add(g, ball(0.2), vinyl(C.coral), 0, 1.02, 0);
  return g;
}
function weed(color) {
  const g = new THREE.Group();
  [[-0.35, 2.0, 0.24, 0.25], [0.05, 2.7, 0.28, -0.05], [0.42, 1.6, 0.22, -0.3]].forEach(([x, l, w, lean]) => { const f = add(g, leafGeometry(l, w, 0.5, 0.08), leafMat(color), x, 0, 0); f.rotation.z = lean; });
  return g;
}

// ---------- shopping basket ----------
/** The front half is a second picture, so a sweet can fall in between. */
function basket(front) {
  const g = new THREE.Group(), clip = front ? [new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.02)] : [];
  const m = c => vinyl(c, { side: THREE.DoubleSide, clippingPlanes: clip });
  add(g, turned([[0, -1.3], [1.25, -1.3], [1.42, -1.2], [1.86, 0.32], [1.76, 0.32], [1.34, -1.1], [0, -1.16]], false), m(C.leaf));
  [-0.28, -0.72].forEach(y => { const radius = 1.86 - (0.32 - y) * 0.29; add(g, new THREE.TorusGeometry(radius, 0.07, 12, 90).rotateX(Math.PI / 2), m('#5cd08c'), 0, y, 0).castShadow = false; });
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; add(g, tube([[Math.sin(a) * 1.45, -1.15, Math.cos(a) * 1.45], [Math.sin(a) * 1.86, 0.28, Math.cos(a) * 1.86]], 0.06, 6), m('#5cd08c')).castShadow = false; }
  add(g, new THREE.TorusGeometry(1.83, 0.14, 16, 100).rotateX(Math.PI / 2), m(C.cream), 0, 0.34, 0);
  if (!front) { const arc = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; arc.push([Math.cos(a) * 1.78, 0.36 + Math.sin(a) * 1.55, -0.25]); } add(g, tube(arc, 0.12, 90), vinyl(C.yellow)); }
  return g;
}

// ---------- claw machine ----------
function toy(kind, wing = 0) {
  const g = new THREE.Group();
  const main = { cat: C.yellow, bear: '#c98a55', frog: '#7ccb4a', bunny: C.white, chick: C.coral }[kind], m = vinyl(main), pale = vinyl(C.cream), dark = vinyl(C.ink, { roughness: 0.18, clearcoat: 1 });
  const head = add(g, ball(0.92, 64, 44), m, 0, 0.62, 0); head.scale.set(1.1, 0.92, 0.94);
  const body = add(g, ball(0.6), m, 0, -0.5, 0); body.scale.set(1, 1.05, 0.86);
  const tum = add(g, ball(0.42), pale, 0, -0.5, 0.25); tum.scale.set(0.95, 1, 0.74);
  [-1, 1].forEach(s => {
    const arm = add(g, ball(0.2), m, s * 0.62, -0.34, 0.14); arm.scale.set(0.85, 1.5, 0.85); arm.rotation.z = s * 0.55;
    if (wing) { arm.scale.set(1.0, 2.5, 0.6); arm.position.set(s * 0.82, wing > 0 ? 0.02 : -0.5, 0); arm.rotation.z = s * (wing > 0 ? 2.2 : 0.75); }
    const foot = add(g, ball(0.26), m, s * 0.33, -1.03, 0.2); foot.scale.set(1, 0.72, 1.25);
    const big = kind === 'frog', ex = big ? 0.5 : 0.38, ey = big ? 1.42 : 0.62, ez = big ? 0.34 : 0.8;
    if (big) { add(g, ball(0.34), m, s * 0.5, 1.36, 0.08); add(g, ball(0.25), vinyl('#ffffff'), s * 0.5, 1.4, 0.2).castShadow = false; }
    const eye = add(g, ball(0.13), dark, s * ex, ey, ez); eye.scale.set(0.88, 1.15, 0.6); eye.castShadow = false;
    add(g, ball(0.042, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), s * ex - 0.04, ey + 0.07, ez + 0.08).castShadow = false;
    const cheek = add(g, ball(0.15), vinyl('#ff8f73', { roughness: 0.6, clearcoat: 0.1 }), s * 0.66, 0.38, 0.62); cheek.scale.set(1, 0.68, 0.4); cheek.rotation.y = s * 0.7; cheek.castShadow = false;
    if (kind === 'cat') { const e = add(g, new THREE.ConeGeometry(0.34, 0.62, 40), m, s * 0.62, 1.42, 0); e.rotation.z = -s * 0.36; const i = add(g, new THREE.ConeGeometry(0.19, 0.4, 32), vinyl(C.coral), s * 0.61, 1.38, 0.17); i.rotation.z = -s * 0.36; }
    if (kind === 'bear') { add(g, ball(0.34), m, s * 0.74, 1.28, 0); const i = add(g, ball(0.2), pale, s * 0.75, 1.29, 0.2); i.scale.z = 0.6; }
    if (kind === 'bunny') { const e = add(g, ball(0.26), m, s * 0.36, 1.85, 0); e.scale.set(0.9, 2.5, 0.7); e.rotation.z = -s * 0.16; const i = add(g, ball(0.15), vinyl('#ffab98'), s * 0.36, 1.85, 0.13); i.scale.set(0.9, 2.6, 0.6); i.rotation.z = -s * 0.16; }
  });
  if (kind === 'chick') { const b = add(g, ball(0.27), vinyl(C.yellow), 0, 0.4, 0.86); b.scale.set(1.25, 0.5, 0.85); [-0.14, 0.02, 0.18].forEach((x, i) => { const f = add(g, ball(0.13), m, x, 1.5 + (i === 1 ? 0.1 : 0), 0); f.scale.y = 1.7; f.rotation.z = -x * 2; }); }
  else {
    if (kind === 'bear') { const z = add(g, ball(0.3), pale, 0, 0.36, 0.74); z.scale.set(1.15, 0.85, 0.6); }
    if (kind !== 'frog') { const n = add(g, ball(0.075), kind === 'bunny' ? vinyl(C.coral) : dark, 0, 0.46, kind === 'bear' ? 0.94 : 0.87); n.scale.set(1.3, 0.85, 0.7); n.castShadow = false; }
    const wide = kind === 'frog' ? 0.32 : 0.12, y0 = kind === 'frog' ? 0.52 : 0.34, z0 = kind === 'bear' ? 0.93 : 0.86;
    add(g, tube([[-wide, y0, z0 - wide * 0.25], [-wide * 0.5, y0 - 0.08, z0], [0, y0 - (kind === 'frog' ? 0.1 : 0.03), z0 + 0.01], [wide * 0.5, y0 - 0.08, z0], [wide, y0, z0 - wide * 0.25]], 0.032, 30), dark).castShadow = false;
  }
  return g;
}
function claw(open) {
  const g = new THREE.Group(), metal = vinyl(C.cream, { roughness: 0.25 });
  add(g, turned([[0, 0.62], [0.26, 0.6], [0.34, 0.42], [0.62, 0.22], [0.72, 0], [0.66, -0.14], [0, -0.16]]), vinyl(C.yellow));
  [[-1, 0], [1, 0], [0, 1]].forEach(([sx, sz]) => {
    const w = 0.55 + open * 0.55, tip = 0.12 + open * 0.75, pts = [[0.42, -0.08], [w + 0.12, -0.5], [w + 0.08, -1.0], [tip, -1.45]];
    add(g, tube(pts.map(([d, y]) => [sx * d, y, sz * d]), 0.1), metal); add(g, ball(0.13), vinyl(C.coral), sx * tip, -1.45, sz * tip);
  });
  return g;
}
const rounded = (shape, x, y, w, h, r) => { shape.moveTo(x + r, y); shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r); shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h); shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r); shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y); return shape; };
function booth() {
  const g = new THREE.Group();
  const outer = rounded(new THREE.Shape(), -4, -4, 8, 8.1, 0.9); outer.holes.push(rounded(new THREE.Path(), -3.35, -3.2, 6.7, 6.5, 0.6));
  add(g, new THREE.ExtrudeGeometry(outer, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.12, bevelSegments: 8, curveSegments: 24 }), vinyl(C.leaf));
  [-3, -2, -1, 0, 1, 2, 3].forEach((x, i) => add(g, ball(0.17), vinyl(i % 2 ? C.cream : C.yellow), x, 3.72, 0.68));
  return g;
}
function balls() {
  const g = new THREE.Group(), colors = [C.leaf, C.yellow, C.cream, C.mint, C.lime], b = ball(0.36, 32, 22), mats = colors.map(c => vinyl(c));
  for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) add(g, b, mats[(i * 3 + row * 2 + (i % 4)) % 5], -3.4 + i * 0.62 + (row % 2) * 0.3, -0.42 * row + 0.08 * Math.sin(i * 2.7 + row), row * 0.4);
  return g;
}

// ---------- small parts for the 2D scenes ----------
function mole(gold) {
  const g = new THREE.Group(), m = vinyl('#9a6a4c'), pale = vinyl('#f3d3b4'), dark = vinyl(C.ink, { roughness: 0.18, clearcoat: 1 });
  const body = add(g, new THREE.CapsuleGeometry(0.86, 0.9, 24, 60), m, 0, 0, 0); body.scale.z = 0.88;
  const snout = add(g, ball(0.44), pale, 0, 0.36, 0.66); snout.scale.set(1.15, 0.8, 0.7);
  const nose = add(g, ball(0.2), vinyl(C.coral), 0, 0.56, 1.0); nose.scale.set(1.25, 0.85, 0.7);
  add(g, new THREE.CapsuleGeometry(0.1, 0.1, 8, 20), vinyl('#ffffff'), 0, 0.12, 0.95).castShadow = false;
  [-1, 1].forEach(s => {
    const eye = add(g, ball(0.12), dark, s * 0.38, 0.84, 0.66); eye.scale.set(0.9, 1.2, 0.6); add(g, ball(0.04, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), s * 0.38 - 0.03, 0.91, 0.75);
    const paw = add(g, ball(0.27), pale, s * 0.66, -0.3, 0.72); paw.scale.set(1, 0.72, 0.8);
  });
  if (gold) { add(g, turned([[0, 0.72], [0.5, 0.62], [0.84, 0.2], [0.9, -0.08], [0, -0.08]]), vinyl(C.yellow), 0, 1.2, 0); add(g, new THREE.TorusGeometry(0.86, 0.1, 14, 70).rotateX(Math.PI / 2), vinyl(C.yellow), 0, 1.16, 0); add(g, ball(0.19), vinyl('#ffffff'), 0, 1.5, 0.74); }
  return g;
}
function mallet() {
  const g = new THREE.Group();
  add(g, new THREE.CapsuleGeometry(0.13, 2.2, 10, 24), vinyl(C.cream), 0, -1.0, 0);
  add(g, new THREE.CapsuleGeometry(0.5, 0.7, 20, 40).rotateZ(Math.PI / 2), vinyl(C.coral), 0, 0.4, 0);
  [-0.42, 0.42].forEach(x => add(g, new THREE.TorusGeometry(0.5, 0.07, 12, 50).rotateY(Math.PI / 2), vinyl(C.yellow), x, 0.4, 0));
  return g;
}
function bush(berries) {
  const g = new THREE.Group();
  [[0, 0.1, 0, 0.95], [-0.85, -0.18, 0.1, 0.68], [0.85, -0.18, 0.1, 0.68], [-0.45, 0.2, 0.3, 0.62], [0.48, 0.16, 0.34, 0.62], [0, -0.28, 0.62, 0.66], [-1.25, -0.42, 0, 0.42], [1.25, -0.42, 0, 0.42]].forEach(([x, y, z, r], i) => add(g, ball(r), vinyl(i % 3 === 1 ? '#3dbb6d' : i % 3 ? '#23a05a' : '#2dae63'), x, y, z));
  berries.forEach(([x, y, z]) => add(g, ball(0.13), vinyl(C.coral), x, y, z));
  return g;
}
const eggRadius = y => 0.98 * Math.sqrt(Math.max(0, 1 - (y / 1.28) ** 2)) * (1 - y * 0.13);
function eggShell(from, to, jag) {
  const pts = []; for (let i = 0; i <= 60; i++) { const y = from + (to - from) * i / 60; pts.push(new THREE.Vector2(eggRadius(y), y)); }
  const shape = new THREE.LatheGeometry(pts, 96), at = shape.attributes.position;
  if (jag) for (let i = 0; i < at.count; i++) { const y = at.getY(i), k = Math.max(0, 1 - Math.abs(y) / 0.3), a = Math.atan2(at.getX(i), at.getZ(i)) / (Math.PI * 2) * 11; at.setY(i, y + (Math.abs((a % 1 + 1) % 1 - 0.5) * 4 - 1) * 0.13 * k); }
  shape.computeVertexNormals(); return shape;
}
function egg(cracks) {
  const g = new THREE.Group(); add(g, eggShell(-1.28, 1.28), vinyl('#fff3dc'));
  const line = vinyl('#7a4a24', { clearcoat: 0 });
  for (let k = 0; k < cracks; k++) { const pts = []; for (let i = 0; i <= 13; i++) { const a = -0.95 + (k ? 0.2 : 0) + i / 13 * 1.75, y = (k ? -0.3 : 0.12) + (i % 2 ? 0.14 : -0.1); pts.push([Math.sin(a) * (eggRadius(y) + 0.005), y, Math.cos(a) * (eggRadius(y) + 0.005)]); }
    for (let i = 0; i < pts.length - 1; i++) add(g, tube([pts[i], pts[i].map((v, j) => (v + pts[i + 1][j]) / 2 * 1.004), pts[i + 1]], 0.03, 6), line).castShadow = false; }
  return g;
}
function shell(top) { const g = new THREE.Group(); add(g, eggShell(top ? 0 : -1.28, top ? 1.28 : 0, true), vinyl('#fff3dc', { side: THREE.DoubleSide })); g.rotation.x = top ? -0.35 : 0.35; return g; }
function yolk() { const g = new THREE.Group(), w = add(g, ball(1), vinyl('#fffdf3'), 0, 0, 0); w.scale.set(1.15, 0.36, 0.95); const y = add(g, ball(0.55), vinyl('#ffb91f', { roughness: 0.2 }), 0, 0.26, 0.1); y.scale.y = 0.8; return g; }
function bowl(front) {
  const g = new THREE.Group(), clip = front ? [new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.02)] : [], m = c => vinyl(c, { side: THREE.DoubleSide, clippingPlanes: clip });
  add(g, turned([[0, -1.2], [0.8, -1.2], [0.86, -1.0], [1.7, -0.55], [2.1, 0.2], [2.0, 0.2], [1.6, -0.45], [0, -0.95]], false), m(C.leaf)); add(g, new THREE.TorusGeometry(2.05, 0.11, 16, 110).rotateX(Math.PI / 2), m(C.cream), 0, 0.22, 0); return g;
}

// ---------- sheet ----------
// name: [build, width, height, centre y, pixels per unit]. World units, so the games can place parts exactly.
const LAYERS = [[1.78, '#8ccf62', C.cream, C.yellow], [1.6, C.yellow, C.coral, null], [1.42, '#fff3d2', '#62c98a', C.coral], [1.24, C.coral, C.cream, null], [1.06, '#8ccf62', C.yellow, C.cream]];
const sheet = {
  'sweet-strawberry': [strawberry, 2.5, 2.6, 0.02, 84], 'sweet-mango': [mango, 2.5, 2.6, 0.08, 84],
  'sweet-pistachio': [pistachio, 2.5, 2.5, 0, 84], 'sweet-coconut': [coconut, 2.4, 2.4, 0, 84],
  'jar-back': [jarBack, 5.3, 6.4, 0, 84], 'jar-front': [jarFront, 5.3, 6.4, 0, 92], 'jar-lid': [lid, 4.7, 2.6, 0.3, 96],
  'bulb-sleepy': [() => bulb('sleepy'), 2.7, 2.7, 0.16, 110], 'bulb-awake': [() => bulb('awake'), 2.7, 2.7, 0.16, 110],
  'bulb-happy': [() => bulb('happy'), 2.7, 2.7, 0.16, 110], 'bulb-full': [() => bulb('full'), 2.9, 2.7, 0.16, 110],
  'vase-back': [() => vase(true), 3.5, 4.9, -1.4, 110], 'vase-front': [() => vase(false), 3.5, 4.9, -1.4, 110],
  water: [water, 3.1, 3.6, -1.95, 60], 'water-top': [waterTop, 3.1, 0.9, 0, 80], roots: [roots, 2.2, 2.4, -1, 100],
  can: [can, 4.9, 3.6, 0.2, 80],
  'cake-stand': [stand, 4.6, 2.6, -0.6, 100], 'cake-holder': [holder, 1.9, 2.4, 0.95, 100], 'cake-topper': [topper, 2.1, 2.7, 1.1, 100], 'cake-candle': [candle, 0.5, 1.7, 0.72, 100],
};
[['small', '#b9e34e', '#fbffe0', C.leaf], ['mid', C.coral, '#ffe3cf', '#ff9b5a'], ['gold', '#ffc51c', '#fff6c8', '#ff8a2b']].forEach(([name, ...c]) => [-1, 0, 1].forEach(b => { sheet[`fish-${name}-${b + 1}`] = [() => fish(...c, b * 0.55), 3.9, 2.6, 0.1, 58]; }));
['cat', 'bear', 'frog', 'bunny', 'chick'].forEach(k => { sheet['toy-' + k] = [() => toy(k), 2.7, k === 'bunny' ? 4.2 : 3.5, k === 'bunny' ? 0.62 : 0.3, 92]; });
Object.assign(sheet, {
  'sea-boot': [boot, 2.4, 2.4, 0, 50], 'sea-boat': [boat, 5.2, 3.2, 0.55, 80], 'sea-hook': [hook, 2.0, 2.2, 0.2, 60], 'sea-weed': [() => weed('#1f9a63'), 2.4, 3.2, 1.3, 64],
  'basket-back': [() => basket(false), 4.4, 4.2, 0.35, 92], 'basket-front': [() => basket(true), 4.4, 3.0, -0.5, 92],
  'claw-open': [() => claw(1), 3.2, 2.8, -0.45, 72], 'claw-half': [() => claw(0.45), 3.2, 2.8, -0.45, 72], 'claw-shut': [() => claw(0.05), 3.2, 2.8, -0.45, 72],
  'claw-booth': [booth, 8.7, 8.9, 0.05, 84], 'claw-balls': [balls, 8.0, 2.4, -0.3, 80],
});
Object.assign(sheet, {
  'bird-0': [() => { const g = toy('chick', 1); g.rotation.y = 0.75; return g; }, 3.6, 3.7, 0.3, 60], 'bird-1': [() => { const g = toy('chick', -1); g.rotation.y = 0.75; return g; }, 3.6, 3.7, 0.3, 60],
  'mole-plain': [() => mole(false), 2.5, 3.2, 0.1, 84], 'mole-gold': [() => mole(true), 2.7, 3.9, 0.45, 84], 'mole-mallet': [mallet, 2.4, 3.8, -0.6, 60],
  'bush-a': [() => bush([[-0.7, 0.3, 0.72], [0.3, 0.12, 1.05], [0.95, 0.05, 0.66]]), 3.8, 2.6, 0, 80], 'bush-b': [() => bush([]), 3.8, 2.6, 0, 80],
  'egg-0': [() => egg(0), 2.4, 3.0, 0, 90], 'egg-1': [() => egg(1), 2.4, 3.0, 0, 90], 'egg-2': [() => egg(2), 2.4, 3.0, 0, 90], 'egg-top': [() => shell(true), 2.4, 2.4, 0.6, 80], 'egg-low': [() => shell(false), 2.4, 2.4, -0.6, 80],
  'egg-yolk': [yolk, 2.6, 1.6, 0.1, 70], 'egg-bowl-back': [() => bowl(false), 4.7, 3.0, -0.4, 84], 'egg-bowl-front': [() => bowl(true), 4.7, 2.4, -0.7, 84],
});
LAYERS.forEach(([r, a, b, c], i) => { sheet[`cake-${i + 1}`] = [() => cakeLayer(r, a, b, c, i * 1.7), r * 2 + 0.6, 2.1, 0.5, 100]; });
const GROW = 22, BLOOM = 8;
for (let i = 0; i < GROW + BLOOM; i++) sheet[`sprout-${String(i).padStart(2, '0')}`] = [() => sprout(Math.min(1, i / (GROW - 1)), Math.max(0, (i - GROW + 1) / BLOOM)), 4.4, 4.6, 1.35, 72];

/** Adds the cover pictures from covers.js and tells render.mjs that everything is ready. */
export function open(more) {
  Object.assign(sheet, more);
  window.names = Object.keys(sheet);
  window.sheetSize = Object.fromEntries(Object.entries(sheet).map(([k, [, w, h, y, s]]) => [k, { w, h, y, s }]));
  window.ready = true;
}
window.draw = (name, quality = 0.88) => {
  const [build, w, h, cy, scale] = sheet[name];
  const scene = stage(name.startsWith('cover-')); scene.add(build());
  const camera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 60);
  const look = new THREE.Vector3(0, cy / Math.cos(PITCH), 0);
  camera.position.set(0, Math.sin(PITCH) * 20, Math.cos(PITCH) * 20).add(look); camera.lookAt(look);
  renderer.setPixelRatio(1); renderer.setSize(Math.round(w * scale), Math.round(h * scale));
  renderer.setClearColor(0, 0); renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/webp', quality);
};
export { THREE, C, vinyl, add, ball, tube, turned, leafGeometry, leafMat, strawberry, mango, pistachio, coconut, jarBack, jarFront, lid, bulb, sprout, vase, water, waterTop, roots, can, cakeLayer, stand, topper, candle, LAYERS, fish, boat, hook, basket, toy, claw, mole, mallet, bush, egg, shell, yolk, bowl };
