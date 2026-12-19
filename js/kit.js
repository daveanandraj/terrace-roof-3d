'use strict';
/* Furniture, plants, lights and architectural pieces. Each builder works in local metres
   (x right, y up, z towards the sitter's front) and returns a group; place() puts it on the plan. */
const lb = (p, w, hh, d, x, y, z, m, cast = true) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m); me.position.set(x, y, z); me.castShadow = cast; me.receiveShadow = true; p.add(me); return me; };
const rb = (p, w, hh, d, x, y, z, m, r = .04) => { const rr = Math.max(.002, Math.min(r, w / 2 - .002, hh / 2 - .002, d / 2 - .002)); const me = new THREE.Mesh(new THREE.RoundedBoxGeometry(w, hh, d, MOBILE ? 2 : 3, rr), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
const lc = (p, r0, r1, hh, x, y, z, m, seg = Q.seg, open = false) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, hh, seg, 1, open), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
const ls = (p, r, x, y, z, m, sx = 1, sy = 1, sz = 1) => { const me = new THREE.Mesh(new THREE.SphereGeometry(r, r < .05 ? 7 : r < .16 ? Math.min(Q.seg, 11) : Q.seg, r < .05 ? 5 : r < .16 ? 7 : Math.max(6, Q.seg * .6 | 0)), m); me.position.set(x, y, z); me.scale.set(sx, sy, sz); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
const lr = (p, a, b, r, m, seg = 6) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), len = A.distanceTo(B), me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), m);
  me.position.copy(A).add(B).multiplyScalar(.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); me.castShadow = true; p.add(me); return me; };
const lathe = (p, pts, x, y, z, m, seg = Q.seg + 6) => { const me = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, yy]) => new THREE.Vector2(r, yy)), seg), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
function grp(lights) { const g = new THREE.Group(); g.userData.lights = lights || []; return g; }
function place(parent, obj, px, py, rot = 0, z = 0) {
  obj.position.copy(P(px, py, z)); obj.rotation.y = rot; parent.add(obj);
  (obj.userData.lights || []).forEach(([x, y, zz, c, i, d, pri]) => { const v = new THREE.Vector3(x, y, zz).applyEuler(obj.rotation).add(obj.position); LIGHTS.push({ p: v, c, i, d, pri }); });
  return obj;
}
const metalM = c => mat(c, { metalness: .65, roughness: .38, envMapIntensity: .8 });

/* ---------- seating ---------- */
function sofa(len, dep, o) {
  const g = grp(), sh = o.seatH || .42, fab = o.fab, fr = o.frame || fab;
  if (o.legs === 'plinth') rb(g, len, .14, dep, 0, .07, 0, fr, .02);
  else { rb(g, len, .1, dep, 0, .2, 0, fr, .02); const lm = o.legs === 'metal' ? metalM('#1c1c1c') : fr;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lc(g, .025, .02, .15, a * (len / 2 - .07), .075, b * (dep / 2 - .07), lm, 8)); }
  const base = o.legs === 'plinth' ? .14 : .25, n = Math.max(1, Math.round((len - .3) / .7)), cw = (len - (o.arms === 'none' ? 0 : .3)) / n;
  for (let i = 0; i < n; i++) { const x = -len / 2 + (o.arms === 'none' ? 0 : .15) + cw * (i + .5);
    rb(g, cw - .02, sh - base, dep - .22, x, base + (sh - base) / 2, .08, fab, .05);
    const bk = rb(g, cw - .03, .45, .18, x, sh + .2, -dep / 2 + .14, fab, .07); bk.rotation.x = -.14; }
  if (o.arms !== 'none') [-1, 1].forEach(s => rb(g, .15, sh + .2 - base, dep, s * (len / 2 - .075), base + (sh + .2 - base) / 2, 0, o.armMat || fab, .05));
  rb(g, len, .18, .14, 0, base + .09, -dep / 2 + .07, fr, .02);
  (o.pillows || []).forEach((pm, i) => { const pp = rb(g, .42, .42, .13, (i % 2 ? 1 : -1) * (len / 2 - .45 - (i >> 1) * .38), sh + .2, -dep / 2 + .3, pm, .06); pp.rotation.set(-.25, (i % 2 ? -1 : 1) * .2, (i % 2 ? -1 : 1) * .12); });
  if (o.throw) { const t = rb(g, .5, .03, dep - .2, len / 2 - .5, sh + .015, .05, o.throw, .01); t.rotation.z = .05; }
  return g;
}
function chesterfield(len, leather) {
  const g = grp(), d = .9;
  rb(g, len, .3, d, 0, .27, 0, leather, .04);
  rb(g, len - .3, .14, d - .25, 0, .48, .1, leather, .06);
  const back = rb(g, len, .42, .2, 0, .62, -d / 2 + .1, leather, .06);
  [-1, 1].forEach(s => { rb(g, .2, .34, d, s * (len / 2 - .1), .52, 0, leather, .05); lc(g, .13, .13, d, s * (len / 2 - .1), .72, 0, leather).rotation.x = Math.PI / 2; });
  const btn = mat('#2a160c', { roughness: .4 });
  for (let i = 0; i < Math.floor(len / .18); i++) for (let j = 0; j < 2; j++) ls(g, .012, -len / 2 + .2 + i * .18 + (j % 2) * .09, .55 + j * .13, -d / 2 + .21, btn);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lc(g, .03, .02, .12, a * (len / 2 - .08), .06, b * (d / 2 - .08), mat('#2a160c'), 8));
  return g;
}
function armRattan(cushion, legs = '#3a2a1a') {
  const g = grp(), cm = mat('#ffffff', { map: tx('cane'), side: THREE.DoubleSide, roughness: .8 });
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([.12 + Math.sin(t * Math.PI * .62) * .33, t * .42]); }
  const shell = lathe(g, pts, 0, .3, 0, cm); shell.rotation.y = Math.PI; shell.geometry = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), Q.seg + 6, -Math.PI * .1, Math.PI * 1.2);
  shell.rotation.y = Math.PI * .5 + Math.PI * .1;
  rb(g, .58, .12, .58, 0, .38, .03, cushion, .06);
  const tm = metalM(legs); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * .18, .32, b * .18], [a * .26, 0, b * .26], .013, tm));
  return g;
}
function easyChair(wood, cloth) { // Kerala "chaaru kasera"
  const g = grp();
  [-1, 1].forEach(s => { const rail = lb(g, .045, .045, 1.3, s * .3, .55, 0, wood); rail.rotation.x = -.42;
    const arm = lb(g, .07, .03, 1.15, s * .34, .58, .25, wood); arm.rotation.x = .05;
    lb(g, .045, .58, .045, s * .3, .29, .45, wood); lb(g, .045, .3, .045, s * .3, .15, -.35, wood); });
  lb(g, .64, .04, .04, 0, .22, .45, wood); lb(g, .64, .04, .04, 0, .12, -.35, wood); lb(g, .64, .04, .04, 0, 1.0, -.54, wood);
  const sl = new THREE.PlaneGeometry(.56, 1.15, 1, 10), p = sl.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = p.getY(i) / 1.15 + .5; p.setZ(i, -Math.sin(v * Math.PI) * .12); }
  sl.computeVertexNormals(); const m = new THREE.Mesh(sl, cloth); m.position.set(0, .62, -.06); m.rotation.x = -1.1 - .1; m.castShadow = true; g.add(m);
  return g;
}
function chairCross(wood, seat) {
  const g = grp(); rb(g, .46, .05, .46, 0, .46, 0, seat || wood, .01);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lb(g, .04, .46, .04, a * .2, .23, b * .2, wood));
  [-1, 1].forEach(s => lb(g, .04, .45, .04, s * .2, .7, -.2, wood)); lb(g, .44, .06, .03, 0, .9, -.2, wood);
  [-1, 1].forEach(s => { const c = lb(g, .03, .5, .02, 0, .7, -.21, wood); c.rotation.z = s * .78; });
  lb(g, .4, .03, .03, 0, .14, .2, wood); lb(g, .4, .03, .03, 0, .14, -.2, wood);
  return g;
}
function chairBistro(metal, seat) {
  const g = grp(), mm = metalM(metal);
  lc(g, .2, .2, .03, 0, .46, 0, seat); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * .13, .45, b * .13], [a * .18, 0, b * .18], .011, mm));
  const back = new THREE.Mesh(new THREE.TorusGeometry(.2, .011, 6, 16, Math.PI), mm); back.position.set(0, .66, -.13); back.rotation.x = -.2; back.castShadow = true; g.add(back);
  [-.12, 0, .12].forEach(x => lr(g, [x, .47, -.17], [x * .9, .8, -.2], .007, mm));
  return g;
}
function chairTolix(color) {
  const g = grp(), m = metalM(color);
  lb(g, .42, .03, .42, 0, .46, 0, m); lb(g, .4, .28, .02, 0, .65, -.2, m).rotation.x = -.12;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * .19, .45, b * .19], [a * .24, 0, b * .24], .012, m));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.22, .006, 4, 4), m); ring.rotation.set(Math.PI / 2, 0, Math.PI / 4); ring.position.y = .14; g.add(ring);
  return g;
}
function chairTulip(white, cushion) {
  const g = grp();
  lathe(g, [[.0, 0], [.24, 0], [.24, .012], [.05, .04], [.035, .2], [.03, .4], [.0, .41]], 0, 0, 0, white);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(.3, Q.seg + 4, 12, Math.PI * .1, Math.PI * 1.8 - .2, Math.PI * .45, Math.PI * .35), white);
  shell.material = white.clone(); shell.material.side = THREE.DoubleSide; shell.position.set(0, .72, 0); shell.rotation.y = Math.PI / 2; shell.castShadow = true; g.add(shell);
  lc(g, .23, .23, .06, 0, .45, .02, cushion);
  return g;
}
function stoolBar(kind, m1, m2, hh = .75) {
  const g = grp();
  if (kind === 'industrial') { lc(g, .18, .18, .04, 0, hh, 0, m1); const mm = metalM('#1d1d1d');
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * .1, hh, b * .1], [a * .19, 0, b * .19], .012, mm));
    const r = new THREE.Mesh(new THREE.TorusGeometry(.17, .008, 5, 18), mm); r.rotation.x = Math.PI / 2; r.position.y = .28; g.add(r); }
  else if (kind === 'white') { rb(g, .38, .05, .34, 0, hh, 0, m1, .02); const mm = metalM('#e8e6e1');
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * .15, hh, b * .13], [a * .18, 0, b * .16], .012, mm)); lb(g, .32, .015, .015, 0, .3, .16, mm); }
  else { lathe(g, [[0, 0], [.2, 0], [.22, .15], [.2, .42], [0, .44]], 0, 0, 0, m1); }
  return g;
}
function pouf(m, r = .26, hh = .38) { const g = grp(); lathe(g, [[0, 0], [r * .9, 0], [r, hh * .3], [r, hh * .7], [r * .9, hh], [0, hh]], 0, 0, 0, m); return g; }
function beanbag(m) { const g = grp(); ls(g, .45, 0, .26, 0, m, 1, .6, 1); ls(g, .32, 0, .42, -.22, m, 1, .9, .6); return g; }
function floorCushion(m, s = .6) { const g = grp(); rb(g, s, .12, s, 0, .06, 0, m, .05); return g; }

/* ---------- tables ---------- */
function tableRect(w, d, hh, top, legM, style = 'four') {
  const g = grp(); rb(g, w, .04, d, 0, hh - .02, 0, top, .008);
  if (style === 'four') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lb(g, .06, hh - .04, .06, a * (w / 2 - .08), (hh - .04) / 2, b * (d / 2 - .08), legM));
  if (style === 'trestle') [-1, 1].forEach(s => { lb(g, .05, hh - .04, d - .2, s * (w / 2 - .2), (hh - .04) / 2, 0, legM); lb(g, .08, .04, d - .1, s * (w / 2 - .2), .02, 0, legM); });
  if (style === 'hairpin') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { lr(g, [a * (w / 2 - .08), hh - .04, b * (d / 2 - .08)], [a * (w / 2 - .1), 0, b * (d / 2 - .06)], .008, legM); lr(g, [a * (w / 2 - .08), hh - .04, b * (d / 2 - .14)], [a * (w / 2 - .1), 0, b * (d / 2 - .06)], .008, legM); });
  return g;
}
function tableRound(r, hh, top, base, kind = 'pedestal') {
  const g = grp(); lc(g, r, r, .035, 0, hh - .018, 0, top, Q.seg + 10);
  if (kind === 'pedestal') { lc(g, .035, .035, hh - .04, 0, (hh - .04) / 2, 0, base, 10); lc(g, .22, .24, .03, 0, .015, 0, base, Q.seg); }
  if (kind === 'tripod') [0, 1, 2].forEach(i => { const a = i * Math.PI * 2 / 3; lr(g, [0, hh - .05, 0], [Math.cos(a) * r * .8, 0, Math.sin(a) * r * .8], .015, base); });
  if (kind === 'drum') lathe(g, [[0, 0], [r * .7, 0], [r * .55, hh * .5], [r * .7, hh - .03], [0, hh - .03]], 0, 0, 0, base);
  return g;
}
function barrel(wood, hoop) {
  const g = grp(), pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([.26 + Math.sin(t * Math.PI) * .06, t * .9]); }
  lathe(g, pts, 0, 0, 0, wood); [.1, .32, .58, .8].forEach(y => lc(g, .275 + Math.sin(y / .9 * Math.PI) * .06, .275 + Math.sin(y / .9 * Math.PI) * .06, .035, 0, y, 0, hoop, Q.seg + 6, true));
  lc(g, .27, .27, .01, 0, .9, 0, wood); return g;
}
function coffeeDrum(m) { const g = grp(); lc(g, .28, .28, .42, 0, .21, 0, m, Q.seg + 4); [.08, .2, .34].forEach(y => lc(g, .285, .285, .015, 0, y, 0, m, Q.seg + 4, true)); lc(g, .3, .3, .03, 0, .43, 0, mat('#6b4428', { roughness: .5 })); return g; }

/* ---------- bars, kitchens, storage ---------- */
function barCounter(len, front, top) {
  const g = grp(), steel = metalM('#1b1c1d');
  lb(g, len, 1.0, .55, 0, .5, 0, front);
  for (let x = -len / 2 + .1; x < len / 2; x += .14) lb(g, .02, .96, .01, x, .5, .28, mat('#2a1a10'), false);
  rb(g, len + .1, .05, .7, 0, 1.05, .05, top, .01);
  lr(g, [-len / 2, .2, .42], [len / 2, .2, .42], .022, metalM('#b08d57'), 10);
  [-len / 2 + .2, len / 2 - .2].forEach(x => lr(g, [x, .2, .42], [x, .2, .3], .015, metalM('#b08d57')));
  // tap tower
  const ch = metalM('#cfd2d4'); lc(g, .03, .03, .35, -.3, 1.25, -.05, ch, 10); lb(g, .4, .06, .06, -.3, 1.42, -.05, ch);
  [-.45, -.3, -.15].forEach((x, i) => { lc(g, .012, .012, .12, x, 1.33, -.0, ch, 6); lc(g, .016, .02, .14, x, 1.52, -.05, mat(['#1d1d1d', '#7a2f1f', '#c9a14e'][i])); });
  const glassM2 = new THREE.MeshStandardMaterial({ color: '#d9ecf0', transparent: true, opacity: .35, roughness: .05, depthWrite: false });
  [.2, .35, .5, .9].forEach(x => lc(g, .035, .03, .14, x, 1.15, .1, glassM2, 10));
  return g;
}
function backBar(len, wood) {
  const g = grp(), steel = metalM('#1b1c1d'), bm = mat('#ffffff', { map: tx('bottles'), roughness: .3, transparent: true, alphaTest: .1 });
  [-1, 1].forEach(s => lb(g, .04, 2.0, .3, s * len / 2, 1.0, 0, steel));
  [.95, 1.35, 1.75].forEach(y => { lb(g, len, .04, .3, 0, y, 0, wood); const b = new THREE.Mesh(new THREE.PlaneGeometry(len - .1, .3), bm); b.position.set(0, y + .17, 0); g.add(b); });
  lb(g, len, .9, .5, 0, .45, .1, wood); rb(g, len + .04, .04, .54, 0, .92, .1, mat('#2b2b2b', { roughness: .3 }), .01);
  const glowM = glow('#ffcf8a', .2, 2); lb(g, len - .1, .015, .02, 0, 1.92, .12, glowM, false);
  g.userData.lights.push([0, 1.5, .3, '#ffb866', .9, 4, 2]);
  return g;
}
function kitchen(len, body, top) {
  const g = grp(); lb(g, len, .86, .6, 0, .43, 0, body);
  for (let x = -len / 2 + .3; x < len / 2; x += .6) { lb(g, .005, .7, .005, x + .3, .45, .301, mat('#9a968e'), false); lb(g, .2, .015, .02, x, .78, .31, metalM('#bdbab3'), false); }
  rb(g, len + .04, .04, .64, 0, .88, 0, top, .008);
  lb(g, .5, .02, .38, -len / 4, .905, 0, mat('#2b2e30', { metalness: .6, roughness: .3 }));
  lr(g, [-len / 4, .9, -.24], [-len / 4, 1.2, -.24], .012, metalM('#c9ccce')); lr(g, [-len / 4, 1.2, -.24], [-len / 4, 1.2, -.08], .012, metalM('#c9ccce'));
  lb(g, .6, .01, .45, len / 4, .905, 0, mat('#111', { roughness: .15, metalness: .3 }));
  [[-.12, -.1], [.12, -.1], [-.12, .1], [.12, .1]].forEach(([a, b]) => lc(g, .07, .07, .004, len / 4 + a, .912, b, mat('#333'), 16));
  [.1, .25, .4].forEach((x, i) => { lc(g, .06, .05, .12, x - len / 2 + .2, .96, -.15, mat('#e9e5dc')); ls(g, .08, x - len / 2 + .2, 1.08, -.15, greens[i]); });
  return g;
}
function bookcase(w, hh, wood) {
  const g = grp(); [-1, 1].forEach(s => lb(g, .03, hh, .32, s * w / 2, hh / 2, 0, wood)); lb(g, w, hh, .01, 0, hh / 2, -.16, wood);
  const bm = mat('#ffffff', { map: tx('books') });
  for (let y = .02; y < hh; y += .38) { lb(g, w, .025, .32, 0, y, 0, wood); if (y < hh - .3) { const b = new THREE.Mesh(new THREE.BoxGeometry(w - .08, .26, .22), bm); b.position.set(0, y + .14, 0); b.castShadow = true; g.add(b); } }
  return g;
}
function tv(w) { const g = grp(); lb(g, w, w * .5625, .04, 0, 0, 0, mat('#0b0c0d', { roughness: .15, metalness: .3 })); lb(g, w - .03, w * .5625 - .03, .005, 0, 0, .022, glow('#1e2a36', .05, .6), false); return g; }
function speaker(m) { const g = grp(); rb(g, .22, .38, .22, 0, .19, 0, m, .02); lc(g, .06, .06, .01, 0, .25, .111, mat('#222'), 16).rotation.x = Math.PI / 2; lc(g, .03, .03, .01, 0, .1, .111, mat('#222'), 12).rotation.x = Math.PI / 2; return g; }
function dartboard() { const g = grp(); const t = canvasTex(256, 256, (c, w) => { const cs = ['#161616', '#efe3c4']; for (let i = 0; i < 20; i++) { c.fillStyle = cs[i % 2]; c.beginPath(); c.moveTo(128, 128); c.arc(128, 128, 120, i / 20 * 6.283, (i + 1) / 20 * 6.283); c.fill(); }
  [[100, '#2e6b3a'], [92, null], [62, '#b0322a'], [56, null], [12, '#2e6b3a'], [6, '#b0322a']].forEach(([r, col], i) => { if (col) { c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.arc(128, 128, r, 0, 7); c.stroke(); } }); });
  lc(g, .23, .23, .04, 0, 0, 0, mat('#ffffff', { map: t }), 32).rotation.x = Math.PI / 2; lc(g, .3, .3, .03, 0, 0, -.03, mat('#2a1a10'), 32).rotation.x = Math.PI / 2; return g; }
function sign(text, color) { const g = grp(); const t = canvasTex(512, 128, (c, w, hh) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, hh); c.font = '700 72px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.shadowColor = color; c.shadowBlur = 18; c.fillText(text, w / 2, hh / 2); }, null);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: S.dusk ? 1.6 : .5, map: t, roughness: .5 }); GLOWS.push([m, .5, 1.6]);
  lb(g, 1.3, .34, .03, 0, 0, 0, mat('#111')); const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .3), m); pl.position.z = .017; g.add(pl);
  g.userData.lights.push([0, 0, .4, color, .7, 3, 1]); return g; }

/* ---------- beds and swings ---------- */
function daybed(w, d, base, mattress, cushions) {
  const g = grp(); lb(g, w, .3, d, 0, .15, 0, base); rb(g, w - .06, .14, d - .06, 0, .37, 0, mattress, .05);
  [-1, 1].forEach(s => { const b = lc(g, .1, .1, d - .2, s * (w / 2 - .14), .54, 0, cushions[0]); b.rotation.x = Math.PI / 2; });
  const bb = lc(g, .1, .1, w - .3, 0, .54, -d / 2 + .14, cushions[1] || cushions[0]); bb.rotation.z = Math.PI / 2;
  cushions.forEach((c, i) => { const p = rb(g, .45, .45, .14, -w / 2 + .5 + i * .5, .66, -d / 2 + .3, c, .07); p.rotation.x = -.3; });
  return g;
}
function swingCot(w, d, wood, mattress, topY) { // Kerala aattukattil
  const g = grp(), y0 = .45; lb(g, w, .08, d, 0, y0, 0, wood); rb(g, w - .1, .1, d - .1, 0, y0 + .09, 0, mattress, .04);
  [-1, 1].forEach(s => { lb(g, w, .06, .05, 0, y0 + .3, s * (d / 2 - .02), wood); for (let x = -w / 2 + .1; x < w / 2; x += .14) lc(g, .015, .015, .26, x, y0 + .17, s * (d / 2 - .02), wood, 6); });
  [-1, 1].forEach(a => { lb(g, .06, .5, d, a * (w / 2 - .03), y0 + .25, 0, wood); });
  const ch = metalM('#8c7a4a'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * (w / 2 - .05), y0 + .5, b * (d / 2 - .05)], [a * (w / 2 - .3), topY, b * .05], .008, ch, 4));
  return g;
}
function jhula(w, wood, topY, cushion) {
  const g = grp(); lb(g, w, .06, .5, 0, .45, 0, wood); lb(g, w, .3, .04, 0, .65, -.23, wood); if (cushion) rb(g, w - .1, .08, .44, 0, .52, .02, cushion, .03);
  const rope = mat('#b59b6b'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lr(g, [a * (w / 2 - .05), .48, b * .2], [a * (w / 2 - .05), topY, 0], .01, rope, 5)); return g;
}
function eggChair(topY, shellM, cushion) {
  const g = grp(); const sh = new THREE.Mesh(new THREE.SphereGeometry(.5, Q.seg + 6, 14, Math.PI * .25, Math.PI * 1.5, Math.PI * .15, Math.PI * .65), shellM); sh.scale.set(1, 1.3, 1); sh.position.y = .95; sh.rotation.y = Math.PI; sh.castShadow = true; g.add(sh);
  lc(g, .34, .34, .1, 0, .58, .02, cushion); rb(g, .4, .35, .12, 0, .85, -.25, cushion, .06).rotation.x = -.2;
  lr(g, [0, 1.6, 0], [0, topY, 0], .008, metalM('#222'), 5); return g;
}

/* ---------- plants and pots ---------- */
const potMats = { terracotta: () => mat('#a8603e', { roughness: .85 }), white: () => mat('#efede8', { roughness: .5 }), black: () => mat('#232425', { roughness: .45, metalness: .2 }),
  concrete: () => texMat('concrete', [1, 1], { roughness: .9 }), brass: () => metalM('#b08d57') };
function pot(g, r, hh, style) { const m = potMats[style](); if (style === 'white' || style === 'black') lc(g, r, r * .92, hh, 0, hh / 2, 0, m, Q.seg + 4);
  else lathe(g, [[0, 0], [r * .75, 0], [r, hh * .85], [r * 1.08, hh * .88], [r * 1.08, hh], [r * .95, hh], [0, hh * .9]], 0, 0, 0, m); lc(g, r * .93, r * .93, .01, 0, hh * .92, 0, mat('#3b2a1e')); }
const leafM = { a: mat('#3f6b2a', { side: THREE.DoubleSide, roughness: .8 }), b: mat('#2f5b25', { side: THREE.DoubleSide, roughness: .8 }), olive: mat('#7d8a64', { roughness: .9 }), snake: mat('#33552a', { side: THREE.DoubleSide, roughness: .6 }) };
function plant(kind, style = 'terracotta', s = 1) {
  const g = grp(); const pr = .2 * s, ph = .38 * s; pot(g, pr, ph, style);
  if (kind === 'areca') { for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd(), t = .1 + rnd() * .25, hh = (1.1 + rnd() * .6) * s;
      lr(g, [0, ph, 0], [Math.cos(a) * t, ph + hh, Math.sin(a) * t], .01, mat('#6b7a3a'), 4);
      for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.9 * s, .16 * s), leafM[k % 2 ? 'a' : 'b']); f.position.set(Math.cos(a) * (t + .2), ph + hh - k * .12, Math.sin(a) * (t + .2)); f.rotation.set(-.6 - rnd() * .4, -a, 0); f.castShadow = true; g.add(f); } } }
  if (kind === 'snake') for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .05 + rnd() * .09, hh = (.5 + rnd() * .35) * s;
      const l = new THREE.Mesh(new THREE.PlaneGeometry(.06, hh), leafM.snake); l.position.set(Math.cos(a) * r, ph + hh / 2, Math.sin(a) * r); l.rotation.set((rnd() - .5) * .2, a, (rnd() - .5) * .2); l.castShadow = true; g.add(l); }
  if (kind === 'fern') for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, f = new THREE.Mesh(new THREE.PlaneGeometry(.12, .55 * s, 1, 4), leafM[i % 2 ? 'a' : 'b']); const p = f.geometry.attributes.position;
      for (let k = 0; k < p.count; k++) { const yv = p.getY(k) / (.55 * s) + .5; p.setZ(k, yv * yv * .25 * s); } f.geometry.computeVertexNormals();
      f.position.set(Math.cos(a) * .12, ph + .22 * s, Math.sin(a) * .12); f.rotation.set(-.9, -a + Math.PI / 2, 0); f.castShadow = true; g.add(f); }
  if (kind === 'monstera') for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28 + rnd() * .4, hh = (.45 + rnd() * .5) * s, d = .18 + rnd() * .14;
      lr(g, [0, ph, 0], [Math.cos(a) * d, ph + hh, Math.sin(a) * d], .008, mat('#4e6b2e'), 4);
      const l = new THREE.Mesh(new THREE.CircleGeometry(.2 * s, 10), leafM.b); l.position.set(Math.cos(a) * (d + .08), ph + hh, Math.sin(a) * (d + .08)); l.rotation.set(-1.0 - rnd() * .4, -a + Math.PI / 2, 0); l.scale.y = 1.2; l.castShadow = true; g.add(l); }
  if (kind === 'olive') { lr(g, [0, ph, 0], [.03, ph + 1.0 * s, 0], .03, mat('#6d5a45'), 6); lr(g, [.03, ph + .8 * s, 0], [.2, ph + 1.2 * s, .1], .018, mat('#6d5a45'), 5);
      for (let i = 0; i < 16; i++) ls(g, .12 * s, (rnd() - .5) * .5 * s, ph + (1.05 + rnd() * .5) * s, (rnd() - .5) * .5 * s, leafM.olive, 1, .8, 1); }
  if (kind === 'bush') for (let i = 0; i < 6; i++) ls(g, (.14 + rnd() * .08) * s, (rnd() - .5) * .2 * s, ph + (.1 + rnd() * .2) * s, (rnd() - .5) * .2 * s, greens[i % 5], 1, .85, 1);
  if (kind === 'flowers') { for (let i = 0; i < 6; i++) ls(g, .1 * s, (rnd() - .5) * .22, ph + .1, (rnd() - .5) * .22, greens[i % 5]); const fc = [mat('#d9483b'), mat('#f2c14e'), mat('#f6f1e6')];
      for (let i = 0; i < 14; i++) ls(g, .025, (rnd() - .5) * .3, ph + .16 + rnd() * .1, (rnd() - .5) * .3, fc[i % 3]); }
  return g;
}
function hangingBasket(topY, style = 'cane') {
  const g = grp(); const bm = style === 'cane' ? mat('#ffffff', { map: tx('cane'), roughness: .8 }) : mat('#efede8');
  lathe(g, [[0, 0], [.12, .01], [.16, .12], [.17, .16], [0, .15]], 0, 0, 0, bm); const rope = mat('#b59b6b');
  [0, 1, 2].forEach(i => { const a = i * 2.09; lr(g, [Math.cos(a) * .16, .16, Math.sin(a) * .16], [0, topY, 0], .004, rope, 3); });
  for (let i = 0; i < 10; i++) { const a = i * .63, l = .3 + rnd() * .5; const v = new THREE.Mesh(new THREE.BoxGeometry(.03, l, .005), leafM[i % 2 ? 'a' : 'b']); v.position.set(Math.cos(a) * .15, .15 - l / 2, Math.sin(a) * .15); g.add(v);
    for (let k = 0; k < 4; k++) ls(g, .035, Math.cos(a) * .16, .12 - k * l / 4, Math.sin(a) * .16, greens[k % 5], 1, .5, 1); }
  ls(g, .14, 0, .18, 0, greens[1], 1, .5, 1); return g;
}
function planterBox(len, dep, hh, m, kind = 'bush') {
  const g = grp(); lb(g, len, hh, dep, 0, hh / 2, 0, m); lb(g, len - .04, .02, dep - .04, 0, hh - .02, 0, mat('#3b2a1e'));
  const n = Math.max(2, Math.round(len / .35));
  for (let i = 0; i < n; i++) { const x = -len / 2 + (i + .5) * len / n;
    if (kind === 'grass') for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(.02, .45 + rnd() * .3), leafM.snake); b.position.set(x + (rnd() - .5) * .2, hh + .25, (rnd() - .5) * dep * .6); b.rotation.set((rnd() - .5) * .5, rnd() * 3, (rnd() - .5) * .5); g.add(b); }
    else for (let k = 0; k < 3; k++) ls(g, .13 + rnd() * .07, x + (rnd() - .5) * .15, hh + .08 + rnd() * .1, (rnd() - .5) * dep * .4, greens[(i + k) % 5], 1, .85, 1); }
  return g;
}

/* ---------- lights and objects ---------- */
function fan(topY, body, blade) {
  const g = grp(); lr(g, [0, topY, 0], [0, topY - .3, 0], .012, body, 8);
  lc(g, .1, .12, .1, 0, topY - .35, 0, body); lc(g, .05, .03, .05, 0, topY - .42, 0, body);
  for (let i = 0; i < 3; i++) { const a = i * 2.094, b = new THREE.Mesh(new THREE.BoxGeometry(.55, .008, .12), blade); b.position.set(Math.cos(a) * .38, topY - .36, Math.sin(a) * .38); b.rotation.y = -a; b.rotation.x = .08; b.castShadow = true; g.add(b); }
  return g;
}
function floorLamp(kind) {
  const g = grp();
  if (kind === 'rattan') { const w = mat('#3a2a1a'); [0, 1, 2].forEach(i => { const a = i * 2.09; lr(g, [0, 1.2, 0], [Math.cos(a) * .25, 0, Math.sin(a) * .25], .012, w); });
    lathe(g, [[.12, 0], [.24, -.32], [.25, -.34]], 0, 1.48, 0, mat('#ffffff', { map: tx('cane'), side: THREE.DoubleSide })); ls(g, .05, 0, 1.3, 0, glow('#ffd9a0', .2, 3)); g.userData.lights.push([0, 1.25, 0, '#ffc477', 1, 5, 2]); }
  if (kind === 'arc') { const m = metalM('#1d1d1d'); lc(g, .18, .2, .04, 0, .02, 0, mat('#ffffff', { map: tx('granite') })); const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(Math.sin(t * 1.6) * 1.0, .04 + Math.sin(t * 2.2) * 1.4 + t * .4, 0)); }
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .012, 6), m); tube.castShadow = true; g.add(tube);
    const e = pts[pts.length - 1]; lathe(g, [[.02, 0], [.16, -.18], [.17, -.19]], e.x, e.y, 0, mat('#1d1d1d', { side: THREE.DoubleSide, metalness: .6 })); ls(g, .05, e.x, e.y - .1, 0, glow('#ffd9a0', .2, 3)); g.userData.lights.push([e.x, e.y - .2, 0, '#ffc98a', 1, 5, 2]); }
  return g;
}
function lantern(m) { const g = grp(); lb(g, .2, .02, .2, 0, .01, 0, m); lb(g, .2, .02, .2, 0, .36, 0, m); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => lb(g, .015, .34, .015, a * .09, .18, b * .09, m));
  lathe(g, [[0, 0], [.13, 0], [0, .12]], 0, .37, 0, m); ls(g, .04, 0, .14, 0, glow('#ffb259', .3, 3)); g.userData.lights.push([0, .2, 0, '#ffa648', .6, 3, 1]); return g; }
function nilavilakku(s = 1) { const g = grp(), br = metalM('#c19a4b');
  lathe(g, [[0, 0], [.16, 0], [.16, .02], [.06, .06], [.03, .12], [.025, .7], [.04, .72], [.03, .76], [.12, .82], [.13, .86], [.03, .86], [.02, .95], [.0, 1.02]].map(([r, y]) => [r * s, y * s]), 0, 0, 0, br);
  for (let i = 0; i < 5; i++) { const a = i * 1.256; const f = new THREE.Mesh(new THREE.ConeGeometry(.012 * s, .05 * s, 6), glow('#ffb347', 1.2, 4)); f.position.set(Math.cos(a) * .1 * s, .9 * s, Math.sin(a) * .1 * s); g.add(f); }
  g.userData.lights.push([0, .95 * s, 0, '#ff9e3d', .8, 4, 2]); return g; }
function urli(r = .4) { const g = grp(); lathe(g, [[0, 0], [r * .4, 0], [r * .8, r * .2], [r, r * .4], [r * 1.02, r * .44], [r * .9, r * .42], [0, r * .3]], 0, 0, 0, metalM('#a5803e'));
  lc(g, r * .92, r * .92, .005, 0, r * .36, 0, mat('#3d6f78', { roughness: .05, metalness: .2, envMapIntensity: 1.2 }), 28);
  const pm = [mat('#e8452c'), mat('#f2b134'), mat('#f6f1e6'), mat('#d63a6e')]; for (let i = 0; i < 22; i++) { const a = rnd() * 6.28, d = rnd() * r * .8; ls(g, .03, Math.cos(a) * d, r * .37, Math.sin(a) * d, pm[i % 4], 1, .35, 1); }
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + .3; lc(g, .015, .015, .002, Math.cos(a) * r * .5, r * .37, Math.sin(a) * r * .5, glow('#ffd28a', .4, 3), 10); } return g; }
function tulsiThara() { const g = grp(), m = mat('#efe6d3', { roughness: .9 }), t = mat('#a8603e'); lb(g, .7, .2, .7, 0, .1, 0, m); lb(g, .55, .5, .55, 0, .45, 0, m); lb(g, .62, .06, .62, 0, .73, 0, t); lb(g, .45, .12, .45, 0, .82, 0, t);
  for (let i = 0; i < 8; i++) ls(g, .08, (rnd() - .5) * .2, .95 + rnd() * .25, (rnd() - .5) * .2, greens[i % 5]); return g; }
function rug(w, d, name, rep = [1, 1]) { const g = grp(); const m = texMat(name, rep, { roughness: 1 }); const r = lb(g, w, .012, d, 0, .006, 0, m, false); return g; }
function macrame(w = .6) { const g = grp(), c = mat('#efe3c8', { roughness: 1 }); lc(g, .015, .015, w + .1, 0, 0, 0, mat('#6b4428'), 8).rotation.z = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const x = -w / 2 + i * w / 11, l = .5 + Math.sin(i / 11 * Math.PI) * .35; lb(g, .008, l, .008, x, -l / 2, 0, c, false); }
  for (let k = 0; k < 4; k++) for (let i = 0; i < 6 - k; i++) ls(g, .02, -w / 2 + (i + k / 2 + .5) * w / 6, -.12 - k * .1, 0, c); return g; }

/* ---------- architectural pieces ---------- */
function slatScreen(len, hh, wood, gap = .1) { const g = grp(); lb(g, len, .05, .08, 0, hh, 0, wood); lb(g, len, .05, .08, 0, .025, 0, wood);
  for (let x = -len / 2 + .03; x < len / 2; x += gap) lb(g, .04, hh - .05, .06, x, hh / 2, 0, wood); return g; }
function crittall(len, hh) { const g = grp(), st = metalM('#141516'), gl = new THREE.MeshStandardMaterial({ color: '#cfe0e3', transparent: true, opacity: .18, roughness: .05, depthWrite: false });
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(len, hh), gl); gp.position.y = hh / 2; g.add(gp);
  for (let x = -len / 2; x <= len / 2 + .01; x += len / Math.round(len / .5)) lb(g, .03, hh, .04, x, hh / 2, 0, st);
  for (let y = 0; y <= hh + .01; y += hh / 4) lb(g, len, .03, .04, 0, y, 0, st); return g; }
function bambooScreen(len, hh) { const g = grp(), bm = [mat('#c9b27a'), mat('#b79c5f'), mat('#d8c48e')];
  for (let x = -len / 2; x < len / 2; x += .045) lc(g, .02, .02, hh - rnd() * .05, x, hh / 2, 0, bm[(rnd() * 3) | 0], 6);
  [.3, hh - .3].forEach(y => lb(g, len, .03, .06, 0, y, 0, mat('#6b4428'))); return g; }
function charupadi(len, wood) { const g = grp(); lb(g, len, .06, .45, 0, .45, .05, wood); lb(g, len, .06, .1, 0, .9, -.18, wood);
  for (let x = -len / 2 + .1; x < len / 2; x += .6) { lb(g, .08, .45, .08, x, .22, .2, wood); const bp = lb(g, .06, .5, .06, x, .72, -.14, wood); bp.rotation.x = -.25; }
  for (let x = -len / 2 + .05; x < len / 2; x += .12) { const s = lb(g, .03, .42, .02, x, .72, -.15, wood); s.rotation.x = -.25; } return g; }
function stringLights(parent, path, sag = .25, every = 2) {
  const wire = new THREE.LineBasicMaterial({ color: '#222' }), bulb = glow('#ffd690', .6, 3.5);
  for (let i = 0; i < path.length - 1; i++) { const [a, b] = [path[i], path[i + 1]], pts = [], n = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .3));
    for (let k = 0; k <= n; k++) { const t = k / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, zc = (a[2] ?? h(a[1]) - .18) * (1 - t) + (b[2] ?? h(b[1]) - .18) * t - Math.sin(Math.PI * t) * sag;
      pts.push(P(x, y, zc)); if (k % every === 1) { const s = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), bulb); s.position.copy(P(x, y, zc - .05)); parent.add(s); } }
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wire));
    const m = pts[pts.length >> 1]; LIGHTS.push({ p: m.clone().setY(m.y - .1), c: '#ffc477', i: 1, d: 6, pri: 1 }); }
}
