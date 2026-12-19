'use strict';
/* Five interiors. Each sets its own floor, walls and parapet, then places furniture on the plan.
   Rule used throughout: standing things go near the ridge, sitting things along the 2.2 m edges,
   and the path from the house door (x 8.4 to 9.7, y 4.9 to 6.2) stays clear. */
const furnG = new THREE.Group(); scene.add(furnG);
const cz = y => h(y) - SZ[ROOFS[S.roof].size].pd - .03;                                   // underside of the ceiling
const ridgeZ = () => h(RG) - SZ[ROOFS[S.roof].size].pd - SZ[ROOFS[S.roof].size].rd * 1.15;   // underside of the ridge beam
const postsList = () => S.shape === 'gable' ? [[.1, .1], [.1, RG], [BX - .05, RG], [.1, D - .1], [2.25, D - .1], [BX - .05, D - .1], [7.05, D - .1]] : [[.1, .1], [.1, 2.7], [.1, 5.4], [.1, D - .1], [2.25, D - .1], [BX - .05, D - .1], [7.05, D - .1]];
const UP = 0, DOWN = Math.PI, RIGHT = Math.PI / 2, LEFT = -Math.PI / 2;  // which way a piece faces on the plan

const INTERIORS = {
  pub: { name: 'Industrial pub', line: 'Bar under the ridge, brick, leather and barrels.', swatch: ['#1b1c1d', '#8a5536', '#a2482a', '#8d8e8c'],
    finishes: { floor: 'concrete', clad: 'brick', parapet: 'steel', skirt: '#1c1c1c' },
    note: 'A home pub. The bar sits under the ridge, where you stand, with a lit back bar behind it. A leather Chesterfield faces a TV on the brick wall, barrel tables sit by a steel-and-glass screen, and a darts corner fills the back.',
    spec: ['Floor: polished concrete or grey matt vitrified tile, 600 × 1200', 'Walls: brick-slip cladding on the room block', 'Railing: black MS flat-bar on the parapet, 1.1 m total height', 'Partition: steel-framed glass screen, 1.6 × 2.0 m'],
    build(g) {
      const wood = mat('#5a3b25', { roughness: .55 }), top = mat('#3b2416', { roughness: .3, envMapIntensity: .8 }), leather = mat('#8a5536', { roughness: .45, envMapIntensity: .6 });
      place(g, barCounter(2.6, wood, top), 2.2, RG + .3, UP);
      place(g, backBar(2.4, mat('#3b2a1e', { roughness: .6 })), 2.2, RG - 1.05, UP);
      [1.2, 1.85, 2.5, 3.15].forEach(x => place(g, stoolBar('industrial', leather), x, RG + .95));
      place(g, chesterfield(2.2, leather), 5.2, D - .58, DOWN);
      place(g, rug(2.6, 1.9, 'dhurrie'), 5.2, 6.55);
      place(g, coffeeDrum(metalM('#2c3a33')), 5.2, 6.55);
      place(g, tv(1.3), 5.15, BY + .05, UP, 1.45);
      place(g, speaker(mat('#1d1d1d')), 4.65, BY + .2); place(g, speaker(mat('#1d1d1d')), 5.75, BY + .2);
      place(g, crittall(1.6, 2.0), 6.75, 6.45, RIGHT);
      const hoop = metalM('#2a2a2a');
      [[7.5, 6.6], [8.1, 7.45]].forEach(([x, y]) => { place(g, barrel(mat('#7a4a28', { roughness: .6 }), hoop), x, y); [[-.5, 0], [.5, 0], [0, .5]].forEach(([a, b]) => place(g, stoolBar('industrial', leather, null, .65), x + a, y + b)); });
      place(g, sign('THE TERRACE', '#ff7a3d'), 8.4, BY + .04, UP, 2.0);
      place(g, dartboard(), BX - .03, 3.4, LEFT, 1.73);
      place(g, sofa(1.8, .8, { fab: leather, frame: wood, legs: 'metal', arms: 'slim' }), 1.6, .55, UP);
      place(g, tableRound(.32, .45, top, metalM('#1d1d1d'), 'tripod'), 1.6, 1.4);
      place(g, chairTolix('#7a2f1f'), 3.0, 1.2, LEFT + .3);
      [[.45, .45], [.45, D - .45], [9.3, D - .45]].forEach(([x, y]) => place(g, plant('snake', 'black', 1.1), x, y));
      place(g, plant('monstera', 'concrete', 1.2), 4.0, .5);
      if (S.roof !== 'pub') stringLights(g, [[4.8, 5.1], [9.4, 5.1]], .2);
    } },
  minimal: { name: 'Clean white café', line: 'Outdoor kitchen, bar ledge, terrazzo and glass.', swatch: ['#efede8', '#c7ae88', '#e9e5de', '#7d8a64'],
    finishes: { floor: 'terrazzo', clad: null, parapet: 'glass', skirt: '#d9d6cf' },
    note: 'Light, calm and practical. An outdoor kitchen runs along the room block under its window, a bar ledge on the parapet faces the view, and marble bistro tables fill the wing. Frameless glass on the parapet keeps the view open.',
    spec: ['Floor: terrazzo-look tile, 800 × 800', 'Kitchen: 3.2 m SS carcass, quartz top, sink and 2-burner hob', 'Parapet: 12 mm toughened glass on an aluminium shoe, 450 mm above the coping', 'Bar ledge: 300 mm teak top on the parapet'],
    build(g) {
      const white = mat('#f3f1ec', { roughness: .45 }), ash = mat('#c7ae88', { roughness: .5 }), marble = mat('#f2f0ec', { roughness: .15, envMapIntensity: .9 }), linen = mat('#e6e1d6', { roughness: 1 });
      place(g, kitchen(3.2, white, mat('#ddd8cf', { roughness: .25 })), 6.3, BY + .32, UP);
      box(3.5, 8.3, D - .28, D + .02, 1.02, 1.07, ash, g);
      [3.9, 4.8, 5.7, 6.6, 7.5].forEach(x => place(g, stoolBar('white', ash), x, D - .6));
      [[1.25, 1.45], [3.15, 1.6], [3.2, 3.5]].forEach(([x, y]) => { place(g, tableRound(.36, .74, marble, metalM('#e8e6e1')), x, y); place(g, chairTulip(white, linen), x - .55, y, RIGHT); place(g, chairTulip(white, linen), x + .55, y, LEFT); });
      box(.05, .55, 2.6, 4.4, 0, .42, white, g); place(g, sofa(1.8, .5, { fab: linen, frame: white, legs: 'plinth', arms: 'none', seatH: .5 }), .3, 3.5, RIGHT, -.05);
      box(BX - .25, BX, 3.2, 4.5, 1.45, 1.48, ash, g); [3.4, 3.8, 4.2].forEach((y, i) => place(g, plant(i === 1 ? 'fern' : 'bush', 'white', .5), BX - .13, y, 0, 1.48));
      [[.45, .45], [4.0, .45], [.5, 4.55], [9.25, D - .55], [2.6, D - .45]].forEach(([x, y]) => place(g, plant('olive', 'white', 1.0), x, y));
      place(g, floorLamp('arc'), 4.05, 4.3, DOWN + .6);
      place(g, rug(2.4, 1.6, 'dhurrie'), 2.2, 2.4);
    } },
  tropical: { name: 'Tropical lounge', line: 'Teak deck, rattan, a slatted screen and big plants.', swatch: ['#8e5d34', '#e6ddcb', '#3c6422', '#b8623a'],
    finishes: { floor: 'deck', clad: 'wood', parapet: 'planters', skirt: '#3a2618' },
    note: 'A resort-style lounge. An L-shaped teak sofa wraps the back corner around a jute rug, a slatted teak screen separates it from a six-seat dining table, and a hanging egg chair and built-in planters bring the garden up to the roof.',
    spec: ['Floor: WPC deck boards 140 mm, teak colour', 'Walls: vertical WPC battens 50 mm at 90 mm on the room block', 'Planters: built-in 400 mm deep planter boxes on the back and left parapets', 'Screen: teak slats 40 × 60 mm at 100 mm, 1.9 × 2.0 m'],
    build(g) {
      const teak = mat('#8e5d34', { roughness: .55 }), cream = mat('#e6ddcb', { roughness: 1 }), olive = mat('#55653a', { roughness: 1 }), terra = mat('#b8623a', { roughness: 1 });
      place(g, sofa(2.6, .9, { fab: cream, frame: teak, legs: 'wood', pillows: [terra, olive, olive] }), 2.75, .95, UP);
      place(g, sofa(1.8, .9, { fab: cream, frame: teak, legs: 'wood', pillows: [terra] }), .95, 2.4, RIGHT);
      place(g, plant('areca', 'terracotta', 1.1), .8, .8);
      place(g, rug(3.0, 2.4, 'jute'), 2.6, 2.4);
      place(g, tableRound(.5, .38, teak, teak, 'drum'), 2.6, 2.3);
      place(g, armRattan(cream), 2.0, 3.45, DOWN + .2); place(g, armRattan(cream), 3.3, 3.45, DOWN - .2);
      if (!['boxes', 'clouds', 'sails'].includes(S.roof)) place(g, fan(cz(2.4), mat('#2b2b2b', { metalness: .4 }), teak), 2.6, 2.4);
      place(g, slatScreen(1.9, 2.0, teak), 1.25, 4.78, UP);
      place(g, tableRect(2.0, .95, .75, teak, teak, 'trestle'), 6.3, 6.35);
      [[5.7, 5.65, UP], [6.3, 5.65, UP], [6.9, 5.65, UP], [5.7, 7.05, DOWN], [6.3, 7.05, DOWN], [6.9, 7.05, DOWN]].forEach(([x, y, r]) => place(g, chairCross(teak, cream), x, y, r));
      place(g, lantern(metalM('#1d1d1d')), 6.0, 6.35, 0, .75); place(g, lantern(metalM('#1d1d1d')), 6.6, 6.35, 0, .75);
      place(g, eggChair(cz(7.5), mat('#ffffff', { map: tx('cane'), side: THREE.DoubleSide, roughness: .8 }), cream), 8.1, 7.5, LEFT - .4);
      place(g, sofa(3.0, .6, { fab: cream, frame: teak, legs: 'plinth', arms: 'none', seatH: .45, pillows: [olive, terra] }), 2.4, D - .4, DOWN);
      [[4.1, 4.35], [9.3, D - .45], [4.45, D - .45]].forEach(([x, y], i) => place(g, plant(i === 1 ? 'monstera' : 'areca', 'terracotta', 1.1), x, y));
      place(g, floorLamp('rattan'), 4.05, .8); place(g, floorLamp('rattan'), .6, 4.45);
    } },
  boho: { name: 'Boho garden', line: 'Athangudi tiles, jaali, a swing, daybed and floor seating.', swatch: ['#b4502f', '#e8d6b0', '#2f5d57', '#c9962e'],
    finishes: { floor: 'athangudi', clad: 'lime', parapet: 'jaali', skirt: '#7a3a22' },
    note: 'Colourful and relaxed. Patterned Athangudi tiles, white jaali screens on the parapet, a daybed piled with cushions, a wooden swing hung from the ridge beam, poufs, floor cushions, lanterns and hanging plants.',
    spec: ['Floor: Athangudi handmade tiles, 200 × 200', 'Parapet: white CNC-cut jaali panels, 500 mm above the coping', 'Swing: teak plank, 1.3 m, on manila rope from the ridge beam', 'Walls: warm lime wash'],
    build(g) {
      const teak = mat('#a87b4f', { roughness: .6 }), cream = mat('#ecdfc6', { roughness: 1 }), terra = mat('#c0673e', { roughness: 1 }), mustard = mat('#c9962e', { roughness: 1 }), teal = mat('#2f5d57', { roughness: 1 }), rose = mat('#b85c6a', { roughness: 1 });
      place(g, daybed(2.4, 1.9, teak, cream, [terra, mustard, teal, rose]), 1.5, 1.25, UP);
      if (S.shape === 'gable') place(g, jhula(1.3, teak, ridgeZ(), mustard), 2.6, RG + .05, UP);
      place(g, rug(2.4, 1.9, 'kilim', [1.5, 1.5]), 2.7, 2.9);
      place(g, tableRound(.42, .35, teak, teak, 'drum'), 3.3, 2.3);
      [[2.6, 2.2, terra], [3.9, 2.0, teal], [3.4, 3.0, mustard]].forEach(([x, y, m]) => place(g, pouf(m), x, y));
      [[.8, 3.7], [4.0, 1.0], [4.0, 3.2], [6.0, 5.2], [8.0, 5.2]].forEach(([x, y]) => place(g, hangingBasket(cz(y) - .5 - (cz(y) - 2.6) * .3), x, y, 0, .5 + (cz(y) - 2.6) * .3 - .1));
      place(g, rug(2.6, 2.0, 'kilim', [2, 2]), 6.1, 6.6);
      place(g, tableRound(.4, .32, teak, teak, 'drum'), 6.1, 6.6);
      [[5.3, 6.1, terra], [6.9, 6.1, teal], [5.3, 7.1, mustard], [6.9, 7.1, rose]].forEach(([x, y, m]) => place(g, floorCushion(m), x, y));
      place(g, beanbag(mustard), 4.8, 7.4, DOWN); place(g, beanbag(terra), 7.4, 7.5, DOWN);
      place(g, eggChair(cz(7.55), mat('#ffffff', { map: tx('cane'), side: THREE.DoubleSide, roughness: .8 }), cream), 8.3, 7.55, LEFT - .4);
      place(g, macrame(.7), 5.2, BY + .03, UP, 2.25);
      [[4.4, 7.7], [5.6, 7.8], [7.0, 7.8], [3.0, 5.0]].forEach(([x, y]) => place(g, lantern(metalM('#a5803e')), x, y));
      [[.5, 4.55, 'areca'], [9.3, D - .45, 'monstera'], [.45, D - .45, 'fern'], [4.05, .45, 'areca']].forEach(([x, y, k]) => place(g, plant(k, 'terracotta', 1.1), x, y));
      for (let x = 1.0; x < 3.8; x += .55) place(g, plant('flowers', 'terracotta', .7), x, D - .28);
      stringLights(g, [[4.8, 5.0], [9.4, 5.7], [4.8, 6.4], [9.4, 7.2]], .2);
    } },
  kerala: { name: 'Kerala heritage', line: 'Red oxide floor, charupadi seats, swing cot and brass.', swatch: ['#7d2418', '#5a3620', '#c19a4b', '#efe1c6'],
    finishes: { floor: 'redoxide', clad: 'lime', parapet: 'laterite', skirt: '#2a1a12' },
    note: 'A traditional Kerala verandah, on the roof. A red oxide floor, laterite-clad parapets with built-in charupadi benches, teak-turned columns over the steel posts, a swing cot (aattukattil) from the ridge, easy chairs, a brass urli and a nilavilakku lamp.',
    spec: ['Floor: red oxide in-situ finish, or red oxide-look tile', 'Parapet: 30 mm laterite cladding with built-in teak charupadi seats', 'Columns: turned teak or WPC sleeves over the steel posts', 'Swing cot: teak, 1.9 × 1.0 m, on brass chains from the ridge beam'],
    build(g) {
      const teak = mat('#5a3620', { roughness: .5, envMapIntensity: .4 }), cloth = mat('#e9dfc8', { roughness: 1 }), mattress = mat('#f0e8d8', { roughness: 1 }), stripe = mat('#7d2418', { roughness: 1 });
      place(g, charupadi(3.6, teak), 2.25, D - .32, DOWN);
      place(g, charupadi(2.4, teak), .32, 6.2, RIGHT);
      if (S.shape === 'gable') place(g, swingCot(1.9, 1.0, teak, mattress, ridgeZ()), 2.3, RG - .1, UP);
      place(g, easyChair(teak, cloth), 1.1, 1.6, UP + .25); place(g, easyChair(teak, stripe), 2.7, 1.4, UP - .2);
      place(g, tableRect(.6, .45, .42, teak, teak, 'four'), 1.9, 2.15);
      place(g, nilavilakku(1.1), 3.95, 3.3);
      place(g, urli(.42), 6.3, 6.5);
      place(g, tulsiThara(), 8.1, 7.4);
      place(g, bookcase(1.1, 1.8, teak), BX - .17, 3.9, LEFT);
      [[5.4, 5.6], [7.3, 5.6]].forEach(([x, y]) => { const z0 = cz(y) - .7; rod(P(x, y, cz(y)), P(x, y, z0 + .38), .006, metalM('#b08d57'), g, 4); place(g, lantern(metalM('#b08d57')), x, y, 0, z0); });
      [[.45, .45, 'areca'], [4.05, .45, 'areca'], [9.3, D - .45, 'areca'], [4.4, D - .4, 'flowers']].forEach(([x, y, k]) => place(g, plant(k, k === 'flowers' ? 'terracotta' : 'brass', 1.1), x, y));
      // turned teak sleeves on every steel post
      postsList().forEach(([x, y]) => { const t = h(y) - SZ[ROOFS[S.roof].size].pd - SZ[ROOFS[S.roof].size].rd;
        const col = grp(); lathe(col, [[0, 0], [.11, 0], [.11, .12], [.08, .16], [.075, .3], [.07, t - .3], [.08, t - .2], [.1, t - .12], [.1, t], [0, t]], 0, 0, 0, teak); place(g, col, x, y); });
    } }
};

function rebuildInterior() {
  disposeGroup(furnG); seed = 31;
  const I = INTERIORS[S.interior];
  setFinishes(I.finishes);
  const g = new THREE.Group(); I.build(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow !== false; o.receiveShadow = true; } });
  furnG.add(mergeGroup(g));
  person.position.copy(P(8.85, 5.5, 0));
}
