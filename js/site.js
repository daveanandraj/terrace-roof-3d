'use strict';
/* Site: the building, parapets, house walls, ground, trees and a scale figure. Finishes change per interior. */
const wallM = mat('#f1ede5', { roughness: .92 }), facM = mat('#ece7de', { roughness: .95 });
const capM = mat('#ffffff', { map: tx('granite'), roughness: .3, envMapIntensity: .9 });
const skirtM = mat('#55595c', { roughness: .5 });
const woodM = mat('#7a4526', { roughness: .55 });
const glassM = mat('#26333b', { roughness: .04, metalness: .1, envMapIntensity: 1.4, emissive: '#ffb766', emissiveIntensity: 0 });
GLOWS.push([glassM, 0, .22]);

const siteG = new THREE.Group(); scene.add(siteG);
box(-0.2, W + 7, -0.2, D + 0.2, -3.3, -0.15, facM, siteG);
box(-0.6, W + 7, -0.6, D + 0.6, -0.95, -0.85, facM, siteG);
box(-0.2, W, -0.2, D + 0.2, -0.15, 0, mat('#8c9093'), siteG);
// parapets (0.92 m) with granite coping
box(-0.2, 0, -0.2, D + 0.2, 0, .92, wallM, siteG); box(-0.24, .04, -0.24, D + 0.24, .92, .96, capM, siteG);
box(0, W, D, D + 0.2, 0, .92, wallM, siteG); box(-0.24, W, D - .04, D + 0.24, .92, .96, capM, siteG);
box(0, BX, -0.2, 0, 0, .92, wallM, siteG); box(-0.24, BX, -0.24, .04, .92, .96, capM, siteG);
// room block and the rest of the house
box(BX, W + 7, -0.2, BY, 0, 3.25, wallM, siteG); box(W, W + 7, BY, D + 0.2, 0, 3.25, wallM, siteG);
box(BX - .12, W + 7.1, -0.32, BY + .12, 3.25, 3.4, facM, siteG); box(W - .12, W + 7.1, BY, D + .32, 3.25, 3.4, facM, siteG);
function win(ax, a0, a1, face, z0, z1, out, g = siteG) {
  const o = out > 0, f = (t) => o ? [face, face + t] : [face - t, face];
  const [f0, f1] = f(.06), [g0, g1] = f(.075), [s0, s1] = f(.1);
  if (ax === 'x') { box(f0, f1, a0, a1, z0, z1, woodM, g); box(g0, g1, a0 + .06, a1 - .06, z0 + .06, z1 - .06, glassM, g); if (z0 > 0) box(s0, s1, a0 - .05, a1 + .05, z0 - .04, z0, capM, g);
    box(g0, g1, (a0 + a1) / 2 - .025, (a0 + a1) / 2 + .025, z0 + .06, z1 - .06, woodM, g); }
  else { box(a0, a1, f0, f1, z0, z1, woodM, g); box(a0 + .06, a1 - .06, g0, g1, z0 + .06, z1 - .06, glassM, g); if (z0 > 0) box(a0 - .05, a1 + .05, s0, s1, z0 - .04, z0, capM, g);
    box((a0 + a1) / 2 - .025, (a0 + a1) / 2 + .025, g0, g1, z0 + .06, z1 - .06, woodM, g); }
}
win('x', 5.0, 5.95, W, 0, 2.1, -1);
win('x', 6.5, 7.75, W, .85, 2.1, -1);
win('y', 6.0, 7.4, BY, .85, 2.1, 1);
win('x', 1.5, 2.8, BX, .85, 2.1, -1);
// door handle + a wall light beside the door
box(W - .1, W - .06, 5.82, 5.86, .95, 1.1, mat('#c9a14e', { metalness: .8, roughness: .3 }), siteG);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat('#ffffff', { map: tx('grass') }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -3.3; ground.receiveShadow = true; scene.add(ground);

/* floor + finishes, rebuilt for each interior */
const FLOORS = {
  tiles: () => texMat('tiles', [W / 4.8, D / 4.8], { roughness: .38, envMapIntensity: .5 }),
  deck: () => texMat('deck', [W / 1.12, D / 1.12], { roughness: .7 }),
  terrazzo: () => texMat('terrazzo', [W / 1.6, D / 1.6], { roughness: .3, envMapIntensity: .6 }),
  concrete: () => texMat('concrete', [W / 1.2, D / 1.2], { roughness: .45, envMapIntensity: .6 }),
  athangudi: () => texMat('athangudi', [W / 1.2, D / 1.2], { roughness: .25, envMapIntensity: .7 }),
  redoxide: () => texMat('redoxide', [W / .9, D / .9], { roughness: .18, envMapIntensity: .9 })
};
const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), FLOORS.tiles());
floor.rotation.x = -Math.PI / 2; floor.position.copy(P(W / 2, D / 2, .001)); floor.receiveShadow = true; scene.add(floor);
// the floor is an L: hide the part under the room block with the block itself (it sits on top)

const finishG = new THREE.Group(); scene.add(finishG);
function setFinishes(f) {
  disposeGroup(finishG);
  if (floor.material.map) floor.material.map.dispose(); floor.material.dispose(); floor.material = FLOORS[f.floor]();
  const g = new THREE.Group();
  // skirting
  const sk = f.skirt ? mat(f.skirt, { roughness: .5 }) : skirtM;
  box(0, .012, 0, D, 0, .1, sk, g); box(0, W, D - .012, D, 0, .1, sk, g); box(0, BX, 0, .012, 0, .1, sk, g);
  box(BX - .012, BX, 0, BY, 0, .1, sk, g); box(BX, W, BY, BY + .012, 0, .1, sk, g); box(W - .012, W, BY, D, 0, .1, sk, g);
  // block wall cladding (left face x=BX and front face y=BY), leaving the windows clear
  const clad = f.clad;
  if (clad) {
    const parts = [['x', 0, 1.42], ['x', 2.88, BY], ['y', BX, 5.92], ['y', 7.48, W]];
    const cm = clad === 'brick' ? texMat('brick', [1, 1], { roughness: .9 }) : clad === 'laterite' ? texMat('laterite', [1, 1], { roughness: .95 }) : clad === 'lime' ? mat('#efe1c6', { roughness: .97 }) : null;
    parts.forEach(([ax, a0, a1]) => {
      if (clad === 'wood' || clad === 'fins') { // vertical teak battens
        const wm = mat(clad === 'wood' ? '#8a5a33' : '#2a2b2c', { roughness: .6 });
        for (let a = a0 + .04; a < a1 - .02; a += .09) ax === 'x' ? box(BX - .05, BX, a, a + .05, 0, 3.2, wm, g) : box(a, a + .05, BY, BY + .05, 0, 3.2, wm, g);
        ax === 'x' ? box(BX - .012, BX, a0, a1, 0, 3.2, mat('#1b1b1b'), g) : box(a0, a1, BY, BY + .012, 0, 3.2, mat('#1b1b1b'), g);
      } else {
        const t = cm.map; if (t) t.repeat.set((a1 - a0) / 1.6, 3.2 / 1.6);
        const m2 = cm.clone(); if (t) { m2.map = t.clone(); m2.map.needsUpdate = true; m2.map.repeat.set((a1 - a0) / 1.6, 2); }
        ax === 'x' ? box(BX - .025, BX, a0, a1, 0, 3.2, m2, g) : box(a0, a1, BY, BY + .025, 0, 3.2, m2, g);
      }
    });
  }
  // parapet top treatments
  const pt = f.parapet;
  const runs = [[[0, -0.1], [0, D + .1]], [[0, D + .1], [W, D + .1]], [[-0.1, -0.1], [BX, -0.1]]]; // left, front, back (centre line of parapet)
  if (pt === 'glass') {
    const gm = new THREE.MeshPhysicalMaterial ? new THREE.MeshStandardMaterial({ color: '#cfe6e8', transparent: true, opacity: .22, roughness: .05, metalness: .1, envMapIntensity: 1.2, depthWrite: false }) : null;
    const shoe = mat('#d9d9d6', { metalness: .7, roughness: .3 });
    box(-0.14, -0.06, -0.2, D + 0.2, .96, 1.0, shoe, g); box(-0.12, -0.08, -0.2, D + 0.2, 1.0, 1.42, gm, g, false);
    box(0, W, D + .06, D + .14, .96, 1.0, shoe, g); box(0, W, D + .08, D + .12, 1.0, 1.42, gm, g, false);
    box(0, BX, -0.14, -0.06, .96, 1.0, shoe, g); box(0, BX, -0.12, -0.08, 1.0, 1.42, gm, g, false);
  }
  if (pt === 'steel') {
    const sm = mat('#1c1d1e', { metalness: .6, roughness: .45 });
    runs.forEach(([a, b]) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.round(len / .12);
      beam(P(a[0], a[1], 1.32), P(b[0], b[1], 1.32), .05, .03, sm, g); beam(P(a[0], a[1], 1.0), P(b[0], b[1], 1.0), .04, .03, sm, g);
      for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; box(x - .007, x + .007, y - .007, y + .007, .96, 1.32, sm, g, false); } });
  }
  if (pt === 'jaali') {
    const jm = mat('#f2ece0', { alphaMap: tx('jaali'), alphaTest: .5, side: THREE.DoubleSide, roughness: .8 });
    const jf = mat('#e6dccb', { roughness: .8 });
    [[0, D + .1, W, D + .1], [0, -0.1, 0, D + .1], [0, -0.1, BX, -0.1]].forEach(([x0, y0, x1, y1]) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 1.2));
      for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, ax = x0 + (x1 - x0) * t0, ay = y0 + (y1 - y0) * t0, bx = x0 + (x1 - x0) * t1, by = y0 + (y1 - y0) * t1;
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(len / n - .08, .5), jm); const mid = P((ax + bx) / 2, (ay + by) / 2, 1.23);
        pl.position.copy(mid); pl.rotation.y = Math.atan2(-(by - ay), bx - ax); pl.material.map = null; addTo(g, pl);
        const tx2 = jm.alphaMap; tx2.repeat.set(Math.max(1, (len / n) / .5), 1);
        box(Math.min(ax, bx) - .03, Math.min(ax, bx) + .03, Math.min(ay, by) - .03, Math.min(ay, by) + .03, .96, 1.5, jf, g); }
      box(x1 - .03, x1 + .03, y1 - .03, y1 + .03, .96, 1.5, jf, g);
      beam(P(x0, y0, 1.5), P(x1, y1, 1.5), .07, .04, jf, g);
    });
  }
  if (pt === 'laterite') {
    const lm = texMat('laterite', [1, 1], { roughness: .95 });
    const lm2 = lm.clone(); lm2.map = lm.map.clone(); lm2.map.needsUpdate = true; lm2.map.repeat.set(D / 1.6, .6);
    const lm3 = lm.clone(); lm3.map = lm.map.clone(); lm3.map.needsUpdate = true; lm3.map.repeat.set(W / 1.6, .6);
    box(-0.23, -0.2, -0.2, D + .2, 0, .92, lm2, g); box(0, W, D + .2, D + .23, 0, .92, lm3, g);
  }
  if (pt === 'planters') {
    const pm = mat('#2d2f30', { roughness: .6 });
    box(.02, .42, .4, D - .5, 0, .55, pm, g); box(.5, BX - .3, .02, .42, 0, .55, pm, g);
    for (let y = .6; y < D - .6; y += .32) plantClump(g, .22, y, .58, .2);
    for (let x = .7; x < BX - .4; x += .32) plantClump(g, x, .22, .58, .2);
  }
  finishG.add(mergeGroup(g));
}
const greens = ['#24481c', '#2e5622', '#386026', '#1f4019', '#44692a'].map(c => mat(c, { roughness: .95 }));
function plantClump(g, x, y, z, r, n = 4) {
  for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * (.5 + rnd() * .5), 1), greens[rnd() * 5 | 0]);
    m.position.copy(P(x + (rnd() - .5) * r, y + (rnd() - .5) * r, z + rnd() * r * .7)); m.scale.y = .8; addTo(g, m); }
}

/* trees and coconut palms around the house */
const treesG = new THREE.Group();
{
  const g = new THREE.Group(); seed = 99;
  const trunkM = mat('#7b6a55', { roughness: 1 });
  const frondGeo = (() => { const fg = new THREE.PlaneGeometry(3.2, .7, 12, 1); fg.translate(1.6, 0, 0); const p = fg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), t = x / 3.2; p.setY(i, p.getY(i) * (1 - t * .85)); p.setZ(i, -x * x * .16); } fg.rotateX(-Math.PI / 2); fg.computeVertexNormals(); return fg; })();
  const frondM = mat('#3c6422', { side: THREE.DoubleSide, roughness: .9 });
  const palm = (x, y, hgt, lean) => { const pg = new THREE.Group();
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.11, .18, hgt, 8), trunkM); t.position.y = hgt / 2; pg.add(t);
    for (let k = 0; k < 11; k++) { const f = new THREE.Mesh(frondGeo, frondM); f.position.y = hgt; f.rotation.y = k / 11 * Math.PI * 2 + rnd() * .3; f.rotation.z = .25 - rnd() * .5; pg.add(f); }
    pg.rotation.z = lean; pg.position.copy(P(x, y, -3.3)); g.add(pg); };
  const canopy = (x, y, r, hgt) => { const cg = new THREE.Group(), n = 4 + (rnd() * 3 | 0);
    const t = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, hgt, 7), trunkM); t.position.y = hgt / 2; cg.add(t);
    for (let k = 0; k < n; k++) { const s = r * (.5 + rnd() * .5), m = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 1), greens[rnd() * 5 | 0]);
      m.position.set((rnd() - .5) * r * 1.4, hgt + (rnd() - .2) * r * .8, (rnd() - .5) * r * 1.4); m.scale.y = .8; cg.add(m); }
    cg.position.copy(P(x, y, -3.3)); g.add(cg); };
  [[-6, -4, 11, .06], [-3, -7, 12.5, -.05], [4, -6.5, 10, .08], [14.5, -4, 12, -.07], [18, 9, 11, .05], [12, 14, 11.5, .04], [-9, 17, 10, -.04]].forEach(a => palm(...a));
  for (let k = 0; k < Q.trees; k++) { const a = k / Q.trees * Math.PI * 2 + rnd() * .1, d = 30 + rnd() * 22; canopy(W / 2 + Math.cos(a) * d, D / 2 + Math.sin(a) * d, 3 + rnd() * 2.5, 3 + rnd() * 3); }
  [[-9, -1, 3.2, 3], [19, 2, 3.6, 3.5], [8, -12, 3.4, 4], [-11, 7, 2.8, 2.5]].forEach(a => canopy(...a));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  treesG.add(mergeGroup(g)); scene.add(treesG);
}

/* 1.75 m scale figure */
const person = new THREE.Group();
{
  const fm = mat('#e9e6df', { roughness: .7 });
  const limb = (r, l, x, y, z, rz = 0) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .85, l, 12), fm); m.position.set(x, y, z); m.rotation.z = rz; person.add(m); };
  limb(.065, .86, -.09, .43, 0); limb(.065, .86, .09, .43, 0);
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(.17, .14, .6, 14), fm); torso.position.y = 1.16; torso.scale.z = .62; person.add(torso);
  limb(.045, .62, -.215, 1.12, 0, .06); limb(.045, .62, .215, 1.12, 0, -.06);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.105, 18, 14), fm); head.position.y = 1.64; head.scale.y = 1.12; person.add(head);
  person.traverse(o => { o.castShadow = true; }); person.position.copy(P(8.85, 5.5, 0)); person.rotation.y = -2.2; scene.add(person);
}
