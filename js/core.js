'use strict';
/* Core: dimensions, state, renderer and shared helpers. Plan coordinates are metres:
   x runs left parapet (0) to house wall (9.7), y runs back parapet (0) to front parapet (8.02), z is height. */
const W = 9.7, D = 8.02, BX = 4.4, BY = 4.72, OH = 0.35, RG = D / 2;
const MOBILE = matchMedia('(max-width: 760px)').matches || matchMedia('(pointer: coarse)').matches;
const Q = { pr: Math.min(devicePixelRatio, MOBILE ? 1.5 : 2), shadow: MOBILE ? 1024 : 2048, trees: MOBILE ? 14 : 38, seg: MOBILE ? 10 : 18, lights: MOBILE ? 4 : 10 };
const SZ = { heavy: { rd: .15, rw: .075, pd: .075, pw: .045, post: .1 }, slim: { rd: .1, rw: .05, pd: .05, pw: .04, post: .075 } };
const S = { shape: 'gable', lo: 2.2, hi: 2.8, roof: 'pub', interior: 'pub', dusk: false, view: 'over', peek: false };

const h = y => S.shape === 'gable' ? S.hi - (S.hi - S.lo) * Math.abs(y - RG) / RG : S.hi - (S.hi - S.lo) * (y / D);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const P = (x, y, z) => new THREE.Vector3(x - W / 2, z, y - D / 2);
const rad = d => d * Math.PI / 180;

/* ---------- renderer ---------- */
const host = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Q.pr);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .72;
renderer.physicallyCorrectLights = false;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const HZ = '#dfe9ea';
scene.fog = new THREE.Fog(HZ, 70, 190);
const pmrem = new THREE.PMREMGenerator(renderer);
const ENV = THREE.RoomEnvironment ? pmrem.fromScene(new THREE.RoomEnvironment(), .04).texture : null;
scene.environment = ENV;
const cam = new THREE.PerspectiveCamera(42, 1, .05, 400);
const ctl = new THREE.OrbitControls(cam, renderer.domElement);
ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.minDistance = .3; ctl.maxDistance = 70; ctl.screenSpacePanning = true;
let dirty = true; const invalidate = () => { dirty = true; };
ctl.addEventListener('change', invalidate);

const skyGeo = new THREE.SphereGeometry(200, 32, 16);
function paintSky(topC, horC) {
  const c = [], top = new THREE.Color(topC), hor = new THREE.Color(horC), pos = skyGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const t = Math.max(0, pos.getY(i) / 200); const col = hor.clone().lerp(top, Math.pow(t, .6)); c.push(col.r, col.g, col.b); }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
}
paintSky('#7fb2d6', HZ);
scene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false })));
const hemi = new THREE.HemisphereLight('#eaf3ff', '#6f7a5e', .3); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 1.9);
sun.position.set(-10, 17, 9); sun.castShadow = true; sun.shadow.mapSize.set(Q.shadow, Q.shadow);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 60 });
sun.shadow.bias = -.0002; sun.shadow.normalBias = .02; sun.shadow.radius = 3;
scene.add(sun);

/* ---------- material + geometry helpers ---------- */
function mat(c, o = {}) { return new THREE.MeshStandardMaterial({ color: c, roughness: .85, metalness: 0, envMapIntensity: .25, ...o }); }
const GLOWS = [];   // emissive materials that brighten in the evening: [material, dayIntensity, duskIntensity]
function glow(c, day = .15, dusk = 2.2, o = {}) { const m = mat('#ffffff', { color: c, emissive: c, emissiveIntensity: S.dusk ? dusk : day, roughness: .4, ...o }); GLOWS.push([m, day, dusk]); return m; }
function addTo(g, me, cast = true) { me.castShadow = cast; me.receiveShadow = true; g.add(me); return me; }
function box(x0, x1, y0, y1, z0, z1, m, g = scene, cast = true) {
  const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), m);
  me.position.copy(P((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); return addTo(g, me, cast);
}
function beam(a, b, w, d, m, g) {
  const len = a.distanceTo(b), me = new THREE.Mesh(new THREE.BoxGeometry(w, d, len), m);
  me.position.copy(a).add(b).multiplyScalar(.5); me.lookAt(b); return addTo(g, me);
}
function rod(a, b, r, m, g, seg = 6) { // cylinder between two points
  const len = a.distanceTo(b), me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m);
  me.position.copy(a).add(b).multiplyScalar(.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); return addTo(g, me);
}
function canvasTex(w, hh, draw, rep, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = hh; draw(c.getContext('2d'), w, hh);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = MOBILE ? 4 : 8; if (rep) t.repeat.set(...rep); return t;
}
/* merge every mesh of a group into one mesh per material: far fewer draw calls, much faster on phones */
function mergeGroup(g) {
  if (!THREE.BufferGeometryUtils) return g;
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert(), buckets = new Map();
  g.traverse(o => {
    if (!o.isMesh || o.userData.keep) return;
    let geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const key = o.material.uuid + (o.castShadow ? 's' : 'n');
    if (!buckets.has(key)) buckets.set(key, { m: o.material, cast: o.castShadow, geos: [] });
    buckets.get(key).geos.push(geo);
  });
  const lights = []; g.traverse(o => { if (o.isLight || o.isLine || (o.isMesh && o.userData.keep)) lights.push(o); });
  const out = new THREE.Group(); out.position.copy(g.position); out.quaternion.copy(g.quaternion);
  for (const { m, cast, geos } of buckets.values()) {
    const merged = THREE.BufferGeometryUtils.mergeBufferGeometries(geos, false);
    geos.forEach(x => x.dispose());
    if (merged) { const me = new THREE.Mesh(merged, m); me.castShadow = cast; me.receiveShadow = true; out.add(me); }
  }
  lights.forEach(o => { o.updateMatrixWorld(true); const wp = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); o.parent.remove(o); wp.decompose(o.position, o.quaternion, o.scale); out.add(o); });
  g.traverse(o => { if (o.geometry && !lights.includes(o)) o.geometry.dispose(); });
  return out;
}
function disposeGroup(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.clear(); }

/* ---------- procedural textures (memoised) ---------- */
const TXM = {};
function tx(name) {
  if (TXM[name]) return TXM[name];
  const s = MOBILE ? 256 : 512; seed = name.length * 97 + 13;
  const T = {
    tiles: () => canvasTex(s * 2, s * 2, (g, w) => { const q = w / 8; g.fillStyle = '#5f6365'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const l = 118 + rnd() * 14 | 0; g.fillStyle = `rgb(${l},${l + 3},${l + 5})`; g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4);
        for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(255,255,255,${rnd() * .06})`; g.fillRect(i * q + rnd() * q, j * q + rnd() * q, 6 + rnd() * 24, 2 + rnd() * 5); } } }),
    granite: () => canvasTex(256, 256, (g, w, hh) => { g.fillStyle = '#232526'; g.fillRect(0, 0, w, hh); for (let k = 0; k < 2600; k++) { const l = 40 + rnd() * 90 | 0; g.fillStyle = `rgba(${l},${l},${l + 4},.8)`; g.fillRect(rnd() * w, rnd() * hh, 1 + rnd() * 2, 1 + rnd() * 2); } }),
    grass: () => canvasTex(256, 256, (g, w, hh) => { g.fillStyle = '#6d8b4a'; g.fillRect(0, 0, w, hh); for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(${40 + rnd() * 60 | 0},${90 + rnd() * 60 | 0},${30 + rnd() * 30 | 0},.35)`; g.fillRect(rnd() * w, rnd() * hh, 1, 3); } }, [60, 60]),
    deck: () => canvasTex(s, s, (g, w) => { const n = 8, q = w / n; for (let i = 0; i < n; i++) { const l = rnd(); g.fillStyle = `rgb(${120 + l * 30 | 0},${78 + l * 18 | 0},${48 + l * 12 | 0})`; g.fillRect(0, i * q, w, q);
        for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(60,35,20,${rnd() * .18})`; g.fillRect(rnd() * w, i * q + rnd() * q, 30 + rnd() * 120, 1); }
        g.fillStyle = '#3a2618'; g.fillRect(0, i * q, w, 3); g.fillRect((i % 2) * w / 2 + w / 4, i * q, 3, q); } }),
    terrazzo: () => canvasTex(s, s, (g, w) => { g.fillStyle = '#e9e5de'; g.fillRect(0, 0, w, w); const cs = ['#b9b2a6', '#8f8a82', '#d6cfc3', '#a39a8c', '#c8bfb0'];
      for (let k = 0; k < 900; k++) { g.fillStyle = cs[k % 5]; g.beginPath(); const x = rnd() * w, y = rnd() * w, r = 1 + rnd() * 4; g.moveTo(x, y); for (let a = 0; a < 5; a++) g.lineTo(x + Math.cos(a * 1.3) * r * (1 + rnd()), y + Math.sin(a * 1.3) * r * (1 + rnd())); g.fill(); } }),
    concrete: () => canvasTex(s, s, (g, w) => { g.fillStyle = '#8d8e8c'; g.fillRect(0, 0, w, w); for (let k = 0; k < 260; k++) { const l = 120 + rnd() * 40 | 0; g.fillStyle = `rgba(${l},${l},${l - 2},.08)`; g.beginPath(); g.arc(rnd() * w, rnd() * w, 10 + rnd() * 60, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w); }),
    athangudi: () => canvasTex(s, s, (g, w) => { const q = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * q, y = j * q;
        g.fillStyle = '#b4502f'; g.fillRect(x, y, q, q); g.fillStyle = '#e8d6b0'; g.beginPath(); g.arc(x + q / 2, y + q / 2, q * .34, 0, 7); g.fill();
        g.fillStyle = '#2f5d57'; g.beginPath(); g.moveTo(x + q / 2, y + q * .22); g.lineTo(x + q * .78, y + q / 2); g.lineTo(x + q / 2, y + q * .78); g.lineTo(x + q * .22, y + q / 2); g.fill();
        g.fillStyle = '#e1a93b'; g.beginPath(); g.arc(x + q / 2, y + q / 2, q * .09, 0, 7); g.fill();
        g.fillStyle = '#e8d6b0'; [[0, 0], [q, 0], [0, q], [q, q]].forEach(([a, b]) => { g.beginPath(); g.arc(x + a, y + b, q * .16, 0, 7); g.fill(); });
        g.strokeStyle = 'rgba(40,20,10,.5)'; g.lineWidth = 2; g.strokeRect(x, y, q, q); } }),
    redoxide: () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#7d2418'; g.fillRect(0, 0, w, w); for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${150 + rnd() * 40 | 0},40,30,.06)`; g.beginPath(); g.arc(rnd() * w, rnd() * w, 8 + rnd() * 40, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(30,8,5,.5)'; g.lineWidth = 2; g.strokeRect(0, 0, w, w); }),
    brick: () => canvasTex(s, s, (g, w) => { g.fillStyle = '#b9b1a6'; g.fillRect(0, 0, w, w); const bh = w / 16, bw = w / 5.3;
      for (let r = 0; r < 16; r++) for (let c = -1; c < 7; c++) { const l = rnd(); g.fillStyle = `rgb(${140 + l * 40 | 0},${62 + l * 22 | 0},${44 + l * 14 | 0})`; g.fillRect(c * bw + (r % 2 ? bw / 2 : 0) + 2, r * bh + 2, bw - 4, bh - 4); } }),
    laterite: () => canvasTex(s, s, (g, w) => { g.fillStyle = '#5b3a22'; g.fillRect(0, 0, w, w); const bh = w / 4, bw = w / 2;
      for (let r = 0; r < 4; r++) for (let c = -1; c < 3; c++) { const x = c * bw + (r % 2 ? bw / 2 : 0) + 3, y = r * bh + 3; g.fillStyle = `rgb(${165 + rnd() * 25 | 0},${88 + rnd() * 20 | 0},${52 + rnd() * 12 | 0})`; g.fillRect(x, y, bw - 6, bh - 6);
        for (let k = 0; k < 60; k++) { g.fillStyle = `rgba(70,35,15,${.2 + rnd() * .4})`; g.beginPath(); g.arc(x + rnd() * (bw - 6), y + rnd() * (bh - 6), 1 + rnd() * 3, 0, 7); g.fill(); } } }),
    cane: () => canvasTex(128, 128, (g, w, hh) => { g.fillStyle = '#b98c55'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#8a6136'; g.lineWidth = 3;
      for (let i = -w; i < w * 2; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + hh, hh); g.stroke(); g.beginPath(); g.moveTo(i, hh); g.lineTo(i + hh, 0); g.stroke(); }
      g.strokeStyle = '#d9b47e'; g.lineWidth = 2; for (let i = 0; i < w; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, hh); g.stroke(); } }),
    rooftile: () => canvasTex(256, 256, (g, w) => { const q = w / 4; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const l = rnd(); g.fillStyle = `rgb(${172 + l * 26 | 0},${84 + l * 18 | 0},${52 + l * 10 | 0})`; g.fillRect(i * q + 2, j * q + 2, q - 4, q - 4); g.fillStyle = 'rgba(255,220,180,.12)'; g.fillRect(i * q + 6, j * q + 6, q - 12, 6); } }),
    jute: () => canvasTex(128, 128, (g, w) => { g.fillStyle = '#b39d74'; g.fillRect(0, 0, w, w); for (let i = 0; i < w; i += 4) { g.fillStyle = i % 8 ? 'rgba(90,70,40,.25)' : 'rgba(230,210,170,.25)'; g.fillRect(i, 0, 2, w); g.fillRect(0, i, w, 2); } }, [6, 6]),
    kilim: () => canvasTex(256, 256, (g, w) => { const cs = ['#a8402c', '#e6c27a', '#2e4e5a', '#efe3cc', '#7a2f3a']; for (let i = 0; i < 16; i++) { g.fillStyle = cs[i % 5]; g.fillRect(0, i * 16, w, 16); }
      for (let i = 0; i < 8; i++) { g.fillStyle = cs[(i + 2) % 5]; for (let j = 0; j < 8; j++) { g.beginPath(); const x = j * 32 + 16, y = i * 32 + 16; g.moveTo(x, y - 10); g.lineTo(x + 10, y); g.lineTo(x, y + 10); g.lineTo(x - 10, y); g.fill(); } } }),
    dhurrie: () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#e9e2d4'; g.fillRect(0, 0, w, w); g.fillStyle = '#2d2d2b'; for (let i = 0; i < w; i += 32) g.fillRect(0, i, w, 4); g.fillStyle = '#9aa39a'; for (let i = 16; i < w; i += 64) g.fillRect(0, i, w, 2); }),
    jaali: () => canvasTex(256, 256, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#000'; const q = w / 4;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * q + q / 2, y = j * q + q / 2; for (let a = 0; a < 4; a++) { g.beginPath(); g.ellipse(x + Math.cos(a * Math.PI / 2) * q * .2, y + Math.sin(a * Math.PI / 2) * q * .2, q * .17, q * .08, a * Math.PI / 2, 0, 7); g.fill(); } g.beginPath(); g.arc(x, y, q * .07, 0, 7); g.fill(); } }, null, false),
    mesh: () => canvasTex(128, 128, (g, w) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, w); g.fillStyle = '#000'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); const x = i * 16 + (j % 2) * 8, y = j * 16; g.moveTo(x, y + 3); g.lineTo(x + 6, y + 8); g.lineTo(x, y + 13); g.lineTo(x - 6, y + 8); g.fill(); } }, null, false),
    books: () => canvasTex(256, 64, (g, w, hh) => { let x = 0; const cs = ['#7a2f3a', '#2e4e5a', '#c9962e', '#3d5a3a', '#e9e2d4', '#5a3b25', '#1f2122']; while (x < w) { const bw = 6 + rnd() * 10; g.fillStyle = cs[rnd() * 7 | 0]; g.fillRect(x, hh * (.1 + rnd() * .2), bw - 1, hh); x += bw; } }),
    bottles: () => canvasTex(256, 64, (g, w, hh) => { let x = 2; const cs = ['#3d6b3a', '#7a4a1e', '#c9a14e', '#2a3c4f', '#d9d4c7', '#5a1f24']; while (x < w) { const bw = 10 + rnd() * 6, c = cs[rnd() * 6 | 0]; g.fillStyle = c; g.fillRect(x, hh * .35, bw - 3, hh * .65); g.fillRect(x + bw / 2 - 3, hh * .05 + rnd() * 6, 3, hh * .35); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + 2, hh * .45, 2, hh * .4); x += bw; } }),
  };
  return (TXM[name] = T[name]());
}
function texMat(name, rep, o = {}) { const t = tx(name).clone(); t.needsUpdate = true; t.repeat.set(rep[0], rep[1]); return mat('#ffffff', { map: t, ...o }); }
