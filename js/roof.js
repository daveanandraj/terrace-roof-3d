'use strict';
/* Roof: steel frame, sheets, and ten ceiling designs. Every ceiling follows the slope or hangs
   only where there is height to spare, so nothing comes lower than about 2.1 m. */
const frameG = new THREE.Group(), skinG = new THREE.Group(); scene.add(frameG, skinG);
const LIGHTS = [];   // candidate evening lights: {p:Vector3, c, i, d, pri}
function lamp(x, y, z, c = '#ffc477', i = 1.2, d = 6, pri = 1) { LIGHTS.push({ p: P(x, y, z), c, i, d, pri }); }

const PROF = [[0, 0], [.11, 0], [.13, .028], [.17, .028], [.19, 0]];  // trapezoidal sheet, 200 mm pitch
function sheetGeo(x0, x1, y0, y1) {
  const xs = [], pos = [], uv = [];
  for (let b = Math.floor(x0 / .2) * .2; b < x1 + .2; b += .2) for (const [px, pz] of PROF) { const x = b + px; if (x >= x0 && x <= x1) xs.push([x, pz]); }
  xs.unshift([x0, 0]); xs.push([x1, 0]);
  const v = (x, y, dz) => { const p = P(x, y, h(y) + .012 + dz); return [p.x, p.y, p.z]; };
  for (let i = 0; i < xs.length - 1; i++) { const [a, za] = xs[i], [b, zb] = xs[i + 1]; if (b - a < 1e-4) continue;
    pos.push(...v(a, y0, za), ...v(b, y1, zb), ...v(b, y0, zb), ...v(a, y0, za), ...v(a, y1, za), ...v(b, y1, zb)); uv.push(a, y0, b, y1, b, y0, a, y0, a, y1, b, y1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
function flatPiece(x0, x1, y0, y1, off, m, g, s = 1) {
  const v = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => P(x, y, h(y) - off));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(p => [p.x, p.y, p.z]), 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([x0 * s, y0 * s, x1 * s, y0 * s, x1 * s, y1 * s, x0 * s, y1 * s], 2));
  geo.setIndex([0, 2, 1, 0, 3, 2]); geo.computeVertexNormals();
  return addTo(g, new THREE.Mesh(geo, m), false);
}
const SHEETS = {
  metal: ['#8f989d', '#a4abaf', .55, .42], white: ['#7f8b92', '#f4f2ed', .15, .6], dark: ['#6f777c', '#2b2e30', .5, .5]
};
const polyM = new THREE.MeshStandardMaterial({ color: '#f5f8f6', emissive: '#fffaf0', emissiveIntensity: .3, transparent: true, opacity: .6, roughness: .3, side: THREE.DoubleSide, depthWrite: false });
function sheetPiece(x0, x1, y0, y1, kind, g) {
  const geo = sheetGeo(x0, x1, y0, y1);
  if (kind === 'poly') { const m = new THREE.Mesh(geo, polyM); g.add(m); return; }
  const s = SHEETS[kind];
  addTo(g, new THREE.Mesh(geo, mat(s[0], { metalness: s[2], roughness: s[3], side: THREE.FrontSide })));
  addTo(g, new THREE.Mesh(geo, mat(s[1], { metalness: s[2] * .6, roughness: s[3] + .1, side: THREE.BackSide })), false);
}
const segs = (y0, y1) => S.shape === 'gable' && y0 < RG && y1 > RG ? [[y0, RG], [RG, y1]] : [[y0, y1]];
const AREAS = () => [[-OH, BX, 0, D + OH], [BX, W, BY, D + OH]];
function eachArea(f) { AREAS().forEach(([x0, x1, y0, y1]) => segs(y0, y1).forEach(([a, b]) => f(x0, x1, a, b))); }
const xMax = y => y < BY ? BX : W;

/* ---------- the ten designs ---------- */
const ROOFS = {
  pub: { name: 'Pub truss', line: 'Exposed black trusses, knee braces and caged Edison bulbs.', frame: '#141516', size: 'heavy', sheet: 'dark',
    note: 'The industrial pub classic. Black king-post trusses sit high, near the ridge, so they add drama without stealing headroom. Caged Edison bulbs hang off the ties, and knee braces stiffen the front posts.',
    spec: ['Trusses: 75 × 40 mm box-section collar ties, king posts and struts, welded to the rafters', 'Underside: charcoal-coated sheet (RAL 7016)', 'Lights: 6 caged Edison pendants, 2200 K, on 300 mm drops'],
    build: pubTruss },
  baffles: { name: 'Floating fins', line: 'Wood fins that drop deep in the middle and fade out at the edges.', frame: '#2b2d2f', size: 'slim', sheet: 'white',
    note: 'Vertical WPC fins hang parallel to the ridge. Their depth follows the roof: up to 300 mm under the ridge, almost nothing at the 2.2 m edges. You get a sculpted wave overhead, and you never lose height where it matters.',
    spec: ['Fins: WPC 40 mm thick, 60 to 300 mm deep, at 300 mm centres', 'Fixing: GI hangers from the purlins', 'Finish: teak or walnut WPC, matt'],
    build: baffles },
  boxes: { name: 'Suspended boxes', line: 'A grid of open steel boxes, some lined in wood, under the ridge.', frame: '#1a1b1c', size: 'slim', sheet: 'metal',
    note: 'Open box frames hang in a grid where the roof is tallest. Some are lined with wood and hold a pendant, and some stay as bare steel outlines. It reads like a designed ceiling, without closing the roof in.',
    spec: ['Boxes: 1000 × 1000 × 350 mm, 25 mm square tube, powder-coated black', 'Lining: 12 mm teak ply on alternate boxes', 'Lights: a warm pendant in each lined box'],
    build: boxGrid },
  clouds: { name: 'Floating clouds', line: 'White rafts at stepped heights, glowing at the edges.', frame: '#e9e7e1', size: 'slim', sheet: 'white',
    note: 'Three white rafts float under the roof at different levels, each with a hidden LED strip on top that washes the sheet above at night. The roof seems to lift off.',
    spec: ['Rafts: 18 mm WPC board on a light steel frame, 80 mm deep edge', 'Lights: 3000 K LED strip on top of each raft, aimed up', 'Frame: white, so the steel disappears'],
    build: clouds },
  slats: { name: 'Teak slats', line: 'Slatted wood ceiling that follows the slope, with LED lines.', frame: '#151617', size: 'slim', sheet: 'metal',
    note: 'The most-pinned terrace ceiling. Teak-look WPC slats run along the slope and finish against black steel, with four linear LEDs between them. It costs only about 25 mm of height.',
    spec: ['Slats: WPC 70 × 25 mm at 100 mm centres on GI battens', 'Backing: black felt or painted sheet behind the gaps', 'Lights: 4 linear LED profiles, 3000 K'],
    build: slats },
  louvres: { name: 'Louvred light', line: 'Translucent roof with angled wood-look louvres casting stripes.', frame: '#d6d4cf', size: 'slim', sheet: 'poly',
    note: 'The sheet becomes opal polycarbonate and angled aluminium louvres sit under it. In the day, sun falls through in stripes; at night the louvres hide the steel. This is the brightest option.',
    spec: ['Roof: 6 mm opal multiwall polycarbonate, UV-coated', 'Louvres: 150 mm aluminium blades at 45°, wood-grain powder coat, 220 mm centres', 'Frame: warm grey'],
    build: louvres },
  origami: { name: 'Folded origami', line: 'A faceted white ceiling of shallow folds.', frame: '#ecebe6', size: 'slim', sheet: 'white',
    note: 'Triangular panels fold into shallow pyramids that catch light differently through the day. The folds are deepest in the middle and flatten at the edges, so headroom stays where it is.',
    spec: ['Panels: 6 mm white ACP folded on a light GI grid, 800 mm modules', 'Depth: up to 140 mm', 'Lights: hidden uplights at the ridge'],
    build: origami },
  sails: { name: 'Fabric sails', line: 'Twisted off-white sails stretched under the roof.', frame: '#3a3d40', size: 'slim', sheet: 'metal',
    note: 'Tensioned fabric sails twist between the rafters and soften the whole space. They also cut glare and rain noise. Uplights behind them make them glow at night.',
    spec: ['Fabric: 320 g/m² HDPE shade cloth or PVC-coated polyester, off-white', 'Fixings: stainless eye plates and turnbuckles on the rafters', 'Lights: 4 uplights aimed at the sails'],
    build: sails },
  kerala: { name: 'Kerala tile ceiling', line: 'Terracotta ceiling tiles on teak battens, wood-brown steel.', frame: '#4a2f1d', size: 'slim', sheet: 'metal',
    note: 'The traditional Kerala look on a steel roof: Mangalore-style terracotta ceiling tiles laid on teak battens, with the steel painted wood-brown. Clay also takes the edge off the heat.',
    spec: ['Ceiling tiles: 12 mm terracotta, 400 × 250 mm', 'Battens (reepers): teak or WPC 50 × 25 mm at 400 mm', 'Steel: painted walnut brown, matt'],
    build: keralaTile },
  cane: { name: 'Cane and rattan', line: 'Woven cane panels between the rafters, rattan domes.', frame: '#33383c', size: 'slim', sheet: 'white',
    note: 'Woven cane panels sit between the rafters with thin teak edges, and rattan dome pendants hang under the ridge. Warm, textured and calm, and it filters the light at night.',
    spec: ['Panels: treated cane webbing on 12 mm ply frames, or PVC cane print for monsoon areas', 'Edging: 40 mm teak strips', 'Lights: 4 rattan dome pendants, 450 mm'],
    build: caneRoof }
};

function rebuildRoof() {
  LIGHTS.length = 0; disposeGroup(frameG); disposeGroup(skinG);
  const R = ROOFS[S.roof], z = SZ[R.size], yEnd = D + OH, fg = new THREE.Group(), sg = new THREE.Group();
  const fm = mat(R.frame, { roughness: R.frame === '#e9e7e1' || R.frame === '#ecebe6' ? .5 : .38, metalness: .5, envMapIntensity: 1 });
  const zr = y => h(y) - z.pd - z.rd / 2, top = y => h(y) - z.pd - z.rd;
  const RX = [0.1, 1.5, 2.95, BX - 0.05, 7.05, W - 0.05];
  RX.forEach(x => { const y0 = x > BX ? BY + .02 : .02; segs(y0, yEnd).forEach(([a, b]) => beam(P(x, a, zr(a)), P(x, b, zr(b)), z.rw, z.rd, fm, fg)); });
  if (S.shape === 'gable') beam(P(-OH, RG, zr(RG)), P(BX, RG, zr(RG)), z.rw * 1.2, z.rd * 1.15, fm, fg);
  beam(P(.06, D - .1, zr(D - .1)), P(W - .02, D - .1, zr(D - .1)), z.rw, z.rd, fm, fg);
  beam(P(.06, .06, zr(.06)), P(BX, .06, zr(.06)), z.rw, z.rd, fm, fg);
  beam(P(BX, BY + .05, zr(BY + .05)), P(W - .02, BY + .05, zr(BY + .05)), z.rw, z.rd, fm, fg);
  const n = Math.ceil(yEnd / .9);
  for (let i = 0; i <= n; i++) { const y = Math.min(.05 + i * (yEnd - .1) / n, yEnd - .05); beam(P(-OH, y, h(y) - z.pd / 2), P(xMax(y), y, h(y) - z.pd / 2), z.pw, z.pd, fm, fg); }
  const plate = mat('#3a3d40', { metalness: .5, roughness: .5 });
  const posts = S.shape === 'gable' ? [[.1, .1], [.1, RG], [BX - .05, RG], [.1, D - .1], [2.25, D - .1], [BX - .05, D - .1], [7.05, D - .1]] : [[.1, .1], [.1, 2.7], [.1, 5.4], [.1, D - .1], [2.25, D - .1], [BX - .05, D - .1], [7.05, D - .1]];
  posts.forEach(([x, y]) => { box(x - z.post / 2, x + z.post / 2, y - z.post / 2, y + z.post / 2, 0, top(y), fm, fg);
    box(x - .11, x + .11, y - .11, y + .11, 0, .012, plate, fg); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(x + a * .08 - .01, x + a * .08 + .01, y + b * .08 - .01, y + b * .08 + .01, .012, .03, plate, fg, false)); });
  // sheets
  for (let x = -OH, i = 0; x < W - .001; x += 1.0, i++) { const x1 = Math.min(x + 1, W);
    const parts = x1 <= BX ? [[x, x1, 0, yEnd]] : x >= BX ? [[x, x1, BY, yEnd]] : [[x, BX, 0, yEnd], [BX, x1, BY, yEnd]];
    parts.forEach(([a, b, c, d]) => segs(c, d).forEach(([p, q]) => sheetPiece(a, b, p, q, R.sheet, sg))); }
  // flashing, ridge cap and gutters
  const gm = mat(R.frame, { metalness: .4, roughness: .4 });
  segs(0, yEnd).forEach(([a, b]) => beam(P(-OH, a, h(a) - .02), P(-OH, b, h(b) - .02), .025, .12, fm, fg));
  if (S.shape === 'gable') { beam(P(-OH - .02, RG, h(RG) + .06), P(BX, RG, h(RG) + .06), .32, .02, gm, sg); beam(P(-OH - .05, -.06, h(0) - .06), P(BX, -.06, h(0) - .06), .14, .11, gm, fg); }
  beam(P(-OH - .05, yEnd + .06, h(yEnd) - .06), P(W, yEnd + .06, h(yEnd) - .06), .14, .11, gm, fg);
  [[-OH, yEnd + .06], [W - .3, yEnd + .06]].forEach(([x, y]) => rod(P(x, y, h(yEnd) - .1), P(x, y, -0.9), .04, gm, fg, 10)); // downpipes
  // the design's own elements
  const ctx = { z, fm, fg, sg, yEnd, off: z.pd + .012, top };
  R.build(ctx);
  frameG.add(mergeGroup(fg)); skinG.add(mergeGroup(sg));
  skinG.visible = !S.peek;
}

/* ---------- builders ---------- */
const ceilZ = (y, off) => h(y) - off;
function pendant(g, x, y, zTop, drop, kind, lit = true) {
  const cord = mat('#111111');
  const zb = zTop - drop;
  rod(P(x, y, zTop), P(x, y, zb + .05), .004, cord, g, 4);
  if (kind === 'edison') {
    const cage = mat('#1a1a1a', { metalness: .7, roughness: .4 });
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .06, 10), mat('#3a2a1a', { metalness: .6 })); sock.position.copy(P(x, y, zb + .03)); addTo(g, sock);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), glow('#ffcf8a', .25, 3)); b.scale.y = 1.4; b.position.copy(P(x, y, zb - .06)); g.add(b);
    for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2; rod(P(x + Math.cos(t) * .07, y + Math.sin(t) * .07, zb), P(x + Math.cos(t) * .07, y + Math.sin(t) * .07, zb - .16), .003, cage, g, 3); }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.07, .004, 4, 18), cage); ring.rotation.x = Math.PI / 2; ring.position.copy(P(x, y, zb - .08)); addTo(g, ring, false);
    if (lit) lamp(x, y, zb - .1, '#ffbf6e', .9, 5, 2);
  }
  if (kind === 'rattan') {
    const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(Math.sin(t * Math.PI / 2) * .23 + .01, -t * .2)); }
    const sh = new THREE.Mesh(new THREE.LatheGeometry(pts, 20), mat('#ffffff', { map: tx('cane'), side: THREE.DoubleSide, roughness: .8 })); sh.position.copy(P(x, y, zb)); addTo(g, sh);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 12, 8), glow('#ffd9a0', .2, 2.5)); b.position.copy(P(x, y, zb - .1)); g.add(b);
    if (lit) lamp(x, y, zb - .25, '#ffc477', 1.0, 6, 2);
  }
  if (kind === 'box') {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .12, .14, 16, 1, true), mat('#1a1a1a', { side: THREE.DoubleSide, metalness: .6, roughness: .4 })); b.position.copy(P(x, y, zb - .07)); addTo(g, b);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(.04, 10, 8), glow('#ffd9a0', .2, 2.8)); bl.position.copy(P(x, y, zb - .12)); g.add(bl);
    if (lit) lamp(x, y, zb - .2, '#ffc98a', .8, 5, 1);
  }
}
function pubTruss({ z, fm, fg, sg, off }) {
  const zt = 2.5, dy = RG * (S.hi - zt) / Math.max(S.hi - S.lo, .01);   // collar tie level where the roof is 2.5 m
  if (S.shape !== 'gable' || dy <= .3) return;
  const y0 = RG - dy, y1 = RG + dy, zc = zt - z.pd - z.rd - .02;
  [0.1, 1.5, 2.95, BX - .05].forEach(x => {
    beam(P(x, y0, zc), P(x, y1, zc), .05, .08, fm, fg);                       // collar tie
    beam(P(x, RG, zc), P(x, RG, h(RG) - z.pd - z.rd * 1.15), .05, .06, fm, fg); // king post
    const ym = (y0 + RG) / 2, ym2 = (RG + y1) / 2;
    beam(P(x, RG, zc + .04), P(x, ym, (h(ym) - z.pd - z.rd)), .04, .05, fm, fg);
    beam(P(x, RG, zc + .04), P(x, ym2, (h(ym2) - z.pd - z.rd)), .04, .05, fm, fg);
    [y0 + .5, RG - .45, RG + .45, y1 - .5].forEach((y, i) => { if (x > .5 && x < 3) pendant(fg, x, y, zc - .04, .32 + (i % 2) * .12, 'edison', i % 2 === 0); });
  });
  // knee braces on the front posts
  [[2.25, D - .1], [BX - .05, D - .1], [7.05, D - .1]].forEach(([x, y]) => { const zt2 = h(y) - z.pd - z.rd;
    beam(P(x - .45, y, zt2 - .02), P(x, y, zt2 - .45), .05, .05, fm, fg); beam(P(x + .45, y, zt2 - .02), P(x, y, zt2 - .45), .05, .05, fm, fg); });
  // Edison festoon along the front strip
  for (let x = 5.2; x < 9.4; x += .7) pendant(fg, x, 5.2, h(5.2) - z.pd - z.rd, .35, 'edison', x < 5.5 || (x > 7.2 && x < 7.6));
}
function baffles({ z, sg, off }) {
  const wm = [mat('#8a5a33', { roughness: .6 }), mat('#7a4d2b', { roughness: .6 })];
  for (let y = .25, i = 0; y < D + OH - .1; y += .3, i++) {
    const ceiling = h(y) - off, depth = Math.max(.04, Math.min(.3, ceiling - 2.12));
    const x1 = xMax(y);
    beam(P(-OH + .05, y, ceiling - depth / 2), P(x1 - .05, y, ceiling - depth / 2), .04, depth, wm[i % 2], sg);
  }
  [1.2, 2.9, 5.1, 6.6].forEach(y => lamp(y < BY ? 2.2 : 6.5, y, h(y) - off - .4, '#ffcf8a', .8, 6, 1));
  lamp(2.2, RG, h(RG) - .5, '#ffcf8a', 1, 6, 2);
}
function boxGrid({ z, fg, sg, off }) {
  const steel = mat('#1a1b1c', { metalness: .6, roughness: .4 }), teak = mat('#8a5a33', { roughness: .6, side: THREE.DoubleSide });
  const cells = [];
  for (let x = .45; x < BX - .4; x += 1.15) for (const y of [RG - 1.2, RG - .05]) cells.push([x, y]);
  for (let x = 4.9; x < 9.2; x += 1.15) cells.push([x, 5.0]);
  cells.forEach(([x, y], i) => {
    const s = 1.0, hh = .35, ztop = Math.min(h(y), h(y + s)) - off - .04, zb = ztop - hh;
    if (zb < 2.12) return;
    const c = [[x, y], [x + s, y], [x + s, y + s], [x, y + s]];
    for (let k = 0; k < 4; k++) { const [a, b] = [c[k], c[(k + 1) % 4]];
      beam(P(a[0], a[1], ztop), P(b[0], b[1], ztop), .025, .025, steel, sg); beam(P(a[0], a[1], zb), P(b[0], b[1], zb), .025, .025, steel, sg);
      box(a[0] - .0125, a[0] + .0125, a[1] - .0125, a[1] + .0125, zb, ztop, steel, sg); }
    rod(P(x + s / 2, y + s / 2, ztop), P(x + s / 2, y + s / 2, h(y + s / 2) - off), .006, steel, sg, 4);
    if (i % 2 === 0) { box(x + .02, x + s - .02, y + .01, y + .025, zb + .02, ztop - .02, teak, sg); box(x + .02, x + s - .02, y + s - .025, y + s - .01, zb + .02, ztop - .02, teak, sg);
      box(x + .01, x + .025, y + .02, y + s - .02, zb + .02, ztop - .02, teak, sg); box(x + s - .025, x + s - .01, y + .02, y + s - .02, zb + .02, ztop - .02, teak, sg);
      box(x + .02, x + s - .02, y + .02, y + s - .02, ztop - .02, ztop - .005, teak, sg);
      pendant(fg, x + s / 2, y + s / 2, ztop - .02, .22, 'box', i % 4 === 0); }
  });
}
function clouds({ sg, fg, off }) {
  const wm = mat('#f6f5f2', { roughness: .7 }), led = glow('#ffe6bf', 0, 2.4);
  const rafts = [[.6, 3.8, RG - 1.0, RG + .55, 0], [1.0, 3.4, RG - 2.3, RG - 1.25, .1], [5.0, 8.6, 5.0, 5.9, .05]];
  rafts.forEach(([x0, x1, y0, y1, step]) => {
    const ztop = Math.min(h(y0), h(y1)) - off - .12 - step, zb = ztop - .08;
    if (zb < 2.15) return;
    const r = new THREE.Mesh(new THREE.RoundedBoxGeometry(x1 - x0, .08, y1 - y0, 3, .03), wm); r.position.copy(P((x0 + x1) / 2, (y0 + y1) / 2, zb + .04)); addTo(sg, r);
    box(x0 + .1, x1 - .1, y0 + .1, y1 - .1, ztop, ztop + .015, led, sg, false);
    [[x0 + .2, y0 + .2], [x1 - .2, y0 + .2], [x0 + .2, y1 - .2], [x1 - .2, y1 - .2]].forEach(([x, y]) => rod(P(x, y, ztop), P(x, y, h(y) - off), .005, mat('#999'), sg, 4));
    lamp((x0 + x1) / 2, (y0 + y1) / 2, ztop + .1, '#ffe0b0', 1.3, 6, 2);
  });
  const back = mat('#f2f1ee', { roughness: .6, side: THREE.DoubleSide }); eachArea((x0, x1, a, b) => flatPiece(x0, x1, a, b, off, back, sg));
}
function slats({ sg, off }) {
  const back = mat('#1b1b1b', { roughness: .9, side: THREE.DoubleSide }); eachArea((x0, x1, a, b) => flatPiece(x0, x1, a, b, off, back, sg));
  const woods = ['#8e5d34', '#9a6a3e', '#845530'].map(c => mat(c, { roughness: .6 }));
  for (let y = .05, i = 0; y < D + OH; y += .1, i++) beam(P(-OH, y, h(y) - off - .014), P(xMax(y), y, h(y) - off - .014), .07, .026, woods[i % 3], sg);
  const led = glow('#fff1d2', .5, 2.5);
  [1.2, 2.7, 5.3, 6.8].forEach(y => { beam(P(.2, y, h(y) - off - .03), P(xMax(y) - .2, y, h(y) - off - .03), .03, .012, led, sg); lamp(xMax(y) / 2, y, h(y) - off - .2, '#ffd9a0', 1, 5.5, 1); });
}
function louvres({ sg, fg, off }) {
  const lm = mat('#9a6a3e', { roughness: .55, metalness: .2 });
  for (let y = .15; y < D + OH - .05; y += .22) { const z = h(y) - off - .08, x1 = xMax(y);
    const b = new THREE.Mesh(new THREE.BoxGeometry(x1 + OH - .1, .15, .012), lm); b.position.copy(P((x1 - OH) / 2, y, z)); b.rotation.x = rad(45); addTo(sg, b); }
  [[2.2, RG], [6.5, 5.6]].forEach(([x, y]) => lamp(x, y, h(y) - .4, '#ffd9a0', 1.1, 6, 1));
}
function origami({ sg, off }) {
  const wm = mat('#f3f2ee', { roughness: .65, side: THREE.DoubleSide, flatShading: true });
  const pos = [];
  const cell = .8;
  AREAS().forEach(([x0, x1, y0, y1]) => {
    for (let x = x0; x < x1 - .01; x += cell) for (let y = y0; y < y1 - .01; y += cell) {
      const xa = x, xb = Math.min(x + cell, x1), ya = y, yb = Math.min(y + cell, y1);
      if (S.shape === 'gable' && ya < RG && yb > RG) continue;
      const cx = (xa + xb) / 2, cy = (ya + yb) / 2, base = h(cy) - off, dz = Math.max(.02, Math.min(.14, base - 2.12)) * (((Math.round(x / cell) + Math.round(y / cell)) % 2) ? 1 : .45);
      const v = (x, y, d) => { const p = P(x, y, h(y) - off - d); return [p.x, p.y, p.z]; };
      const C = v(cx, cy, dz), c = [v(xa, ya, 0), v(xb, ya, 0), v(xb, yb, 0), v(xa, yb, 0)];
      for (let k = 0; k < 4; k++) pos.push(...c[k], ...C, ...c[(k + 1) % 4]);
    }
  });
  if (S.shape === 'gable') { // a strip along the ridge
    const v = (x, y) => { const p = P(x, y, h(y) - off); return [p.x, p.y, p.z]; };
    for (let x = -OH; x < BX; x += cell) { const xb = Math.min(x + cell, BX); const ya = Math.floor(RG / cell) * cell, yb = ya + cell;
      pos.push(...v(x, ya), ...v(xb, RG), ...v(xb, ya), ...v(x, ya), ...v(x, RG), ...v(xb, RG), ...v(x, RG), ...v(xb, yb), ...v(xb, RG), ...v(x, RG), ...v(x, yb), ...v(xb, yb)); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
  addTo(sg, new THREE.Mesh(geo, wm), false);
  [[1.2, RG], [3.2, RG], [6.5, 5.3]].forEach(([x, y]) => lamp(x, y, h(y) - .45, '#ffe2b8', 1, 6, 1));
}
function sails({ sg, fg, off }) {
  const fab = mat('#f1ece2', { roughness: .95, side: THREE.DoubleSide });
  const cable = mat('#888888', { metalness: .8, roughness: .3 });
  const sail = (corners) => { // corners: 4 [x,y,z]; bilinear patch with a little sag
    const g = new THREE.PlaneGeometry(1, 1, 12, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5;
      const lerp = (a, b, t) => a.map((q, k) => q + (b[k] - q) * t), A = lerp(corners[0], corners[1], u), B = lerp(corners[3], corners[2], u), Q2 = lerp(A, B, v);
      const sag = Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * .06, w = P(Q2[0], Q2[1], Q2[2] - sag); p.setXYZ(i, w.x, w.y, w.z); }
    g.computeVertexNormals(); addTo(sg, new THREE.Mesh(g, fab), true);
    corners.forEach(c => { rod(P(c[0], c[1], c[2]), P(c[0], c[1], h(c[1]) - off), .004, cable, sg, 3); });
  };
  const cz = y => h(y) - off - .06;
  sail([[.3, RG - 1.9, cz(RG - 1.9)], [2.3, RG - 2.2, cz(RG - 2.2) - .05], [2.1, RG - .2, cz(RG - .2) - .25], [.4, RG + .1, cz(RG + .1)]]);
  sail([[2.1, RG - 1.7, cz(RG - 1.7) - .02], [4.2, RG - 1.6, cz(RG - 1.6)], [4.1, RG + .4, cz(RG + .4) - .02], [2.3, RG + .7, cz(RG + .7) - .28]]);
  sail([[.4, RG + .5, cz(RG + .5) - .2], [2.8, RG + .9, cz(RG + .9)], [2.6, D - .4, cz(D - .4) - .02], [.3, D - .5, cz(D - .5) + .0]]);
  sail([[4.8, 4.95, cz(4.95) - .02], [7.2, 4.9, cz(4.9) - .25], [7.4, 7.6, cz(7.6) - .02], [4.9, 7.5, cz(7.5) - .02]]);
  sail([[7.3, 4.95, cz(4.95) - .02], [9.5, 4.95, cz(4.95)], [9.5, 7.6, cz(7.6) - .02], [7.5, 7.4, cz(7.4) - .22]]);
  [[1.2, RG - 1], [3.2, RG], [1.4, 6.0], [6.1, 6.2], [8.4, 6.2]].forEach(([x, y]) => lamp(x, y, 1.0, '#ffe0b0', .9, 4, 1));
}
function keralaTile({ sg, off }) {
  const tm = texMat('rooftile', [1, 1], { roughness: .9, side: THREE.DoubleSide }); tm.map.repeat.set(1.25, 1.25);
  eachArea((x0, x1, a, b) => flatPiece(x0, x1, a, b, off, tm, sg, 1));
  const teak = mat('#5a3620', { roughness: .6 });
  for (let y = .2; y < D + OH; y += .4) beam(P(-OH, y, h(y) - off - .015), P(xMax(y), y, h(y) - off - .015), .05, .028, teak, sg);
  [[1.2, RG], [3.2, RG], [6.2, 5.2]].forEach(([x, y]) => lamp(x, y, h(y) - .6, '#ffb259', 1, 6, 1));
}
function caneRoof({ z, sg, fg, off }) {
  const cm = mat('#ffffff', { map: tx('cane'), roughness: .85, side: THREE.DoubleSide }); cm.map.repeat.set(4, 4);
  eachArea((x0, x1, a, b) => flatPiece(x0, x1, a, b, off, cm, sg, 1));
  const teak = mat('#6b4428', { roughness: .6 });
  for (let y = .45; y < D + OH; y += .9) beam(P(-OH, y, h(y) - off - .012), P(xMax(y), y, h(y) - off - .012), .04, .02, teak, sg);
  if (S.shape === 'gable') [.9, 2.2, 3.5].forEach(x => pendant(fg, x, RG, h(RG) - z.pd - z.rd * 1.15, .4, 'rattan', true));
  pendant(fg, 6.4, 5.6, h(5.6) - off, .3, 'rattan', true);
}
