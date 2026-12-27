// Everything that can be bought in the village: what it looks like, what it costs, and how an elf wears it.
// What somebody is wearing fits in one small number, so that it can be sent to everyone else.
'use strict';
const STALLS = { hats: 'Hats and capes', treats: 'Treats and toys', pets: 'Little friends' };
// slot: where it goes. The place in its slot's list is what is sent, so add new things at the end of a slot.
const GOODS = [
  { id: 'tophat', slot: 'hat', stall: 'hats', name: 'Gold top hat', cost: 40 },
  { id: 'party', slot: 'hat', stall: 'hats', name: 'Party hat', cost: 10 },
  { id: 'crown', slot: 'hat', stall: 'hats', name: 'Crown', cost: 60 },
  { id: 'antlers', slot: 'hat', stall: 'hats', name: 'Antlers', cost: 15 },
  { id: 'muffs', slot: 'hat', stall: 'hats', name: 'Earmuffs', cost: 12 },
  { id: 'halo', slot: 'hat', stall: 'hats', name: 'Halo', cost: 30 },
  { id: 'beanie', slot: 'hat', stall: 'hats', name: 'Bobble hat', cost: 8 },
  { id: 'shades', slot: 'hat', stall: 'hats', name: 'Star glasses', cost: 20 },
  { id: 'scarf', slot: 'back', stall: 'hats', name: 'Warm scarf', cost: 10 },
  { id: 'wings', slot: 'back', stall: 'hats', name: 'Snow wings', cost: 50 },
  { id: 'cape', slot: 'back', stall: 'hats', name: 'Royal cape', cost: 35 },
  { id: 'cocoa', slot: 'hand', stall: 'treats', name: 'Hot cocoa', cost: 5 },
  { id: 'cane', slot: 'hand', stall: 'treats', name: 'Candy cane', cost: 5 },
  { id: 'lantern', slot: 'hand', stall: 'treats', name: 'Lantern', cost: 15 },
  { id: 'balloon', slot: 'hand', stall: 'treats', name: 'Balloon', cost: 12 },
  { id: 'sparkler', slot: 'hand', stall: 'treats', name: 'Sparkler', cost: 20 },
  { id: 'ginger', slot: 'hand', stall: 'treats', name: 'Gingerbread', cost: 6 },
  { id: 'wand', slot: 'hand', stall: 'treats', name: 'Star wand', cost: 25 },
  { id: 'penguin', slot: 'pet', stall: 'pets', name: 'Penguin', cost: 45 },
  { id: 'bunny', slot: 'pet', stall: 'pets', name: 'Snow bunny', cost: 35 },
  { id: 'fox', slot: 'pet', stall: 'pets', name: 'Fox', cost: 50 },
  { id: 'snowkid', slot: 'pet', stall: 'pets', name: 'Tiny snowman', cost: 30 },
  { id: 'fawn', slot: 'pet', stall: 'pets', name: 'Baby reindeer', cost: 70 },
];
const SLOTS = { hat: 4, hand: 3, pet: 3, back: 2 }; // how many bits each slot takes
const packWear = wear => Object.entries(SLOTS).reduce((n, [slot, bits]) => n * 2 ** bits + 1 + GOODS.filter(g => g.slot === slot).findIndex(g => g.id === wear[slot]), 0);
function readWear(n) {
  const wear = {};
  for (const [slot, bits] of Object.entries(SLOTS).reverse()) { wear[slot] = GOODS.filter(g => g.slot === slot)[n % 2 ** bits - 1]?.id; n = Math.floor(n / 2 ** bits); }
  return wear;
}

function makeThings(world) {
const { T, sc, glints: sp, merge, P, box3, cyl, lo, glow, skin3: { matte, shiny, ball3, cone, tor, mesh, KNIT, CANDY, SNOW } } = world;
const TAU = Math.PI * 2, V = (x, y, z) => new T.Vector3(x, y, z), GOLD = '#ffc23d', shiny2 = new T.MeshStandardMaterial({ vertexColors: true, roughness: .3 }), flat = c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.5), toneMapped: false });
const group = (...parts) => { const g = new T.Group(); g.add(...parts); return g; };
const tube = (pts, r, seg = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), seg, r, 7);
const star = (big, small, deep) => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, k = i % 2 ? small : big; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); } s.closePath(); return new T.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelSize: deep * .4, bevelThickness: deep * .4, bevelSegments: 2 }).translate(0, 0, -deep / 2); };
const eyes = (x, y, z, r = .026) => [-1, 1].flatMap(s => [P(lo, '#141018', [s * x, y, z], [0, 0, 0], [r, r * 1.15, r * .7]), P(lo, '#ffffff', [s * x + r * .3, y + r * .4, z + r * .55], [0, 0, 0], [r * .32, r * .32, r * .32])]);
const rabbitEar = s => P(ball3, '#f4f6ff', [s * .06, .5, .1], [-.18, 0, -s * .16], [.036, .15, .022], SNOW);

// Hats are built around the top of an elf's head. "bare" ones take the place of the elf's own pointed hat.
const build = {
  tophat: () => mesh(merge([P(cyl, '#e9a92c', [0, .39, -.01], [0, 0, 0], [.36, .026, .35]), P(new T.CylinderGeometry(.255, .215, .4, 32), '#ffc545', [0, .59, -.01]), P(new T.CylinderGeometry(.226, .222, .085, 32), '#a3152c', [0, .45, -.01]), P(star(.075, .034, .02), '#fff2c0', [0, .45, .225])]), shiny),
  party: () => mesh(merge([P(new T.ConeGeometry(.2, .52, 28), '#e8336a', [0, .63, -.01], [0, 0, 0], [1, 1, 1], 3), P(tor(.2, .028), GOLD, [0, .385, -.01], [Math.PI / 2, 0, 0]), ...[...Array(9)].map((_, i) => P(lo, ['#ffd257', '#5fd0ff', '#fff'][i % 3], [Math.sin(i * 2.4) * .045, .9 + Math.cos(i * 1.7) * .03, Math.cos(i * 2.4) * .045 - .01], [0, 0, 0], [.036, .036, .036]))])),
  crown: () => mesh(merge([P(new T.CylinderGeometry(.262, .236, .13, 40, 1, true), '#ffc02e', [0, .455, -.01]), P(tor(.24, .026), '#ffd76a', [0, .395, -.01], [Math.PI / 2, 0, 0]), P(ball3, '#a01836', [0, .46, -.01], [0, 0, 0], [.225, .16, .215]), ...[...Array(8)].flatMap((_, i) => { const a = i / 8 * TAU, x = Math.sin(a), z = Math.cos(a); return [P(new T.ConeGeometry(.062, .19, 4), '#ffc02e', [x * .262, .585, z * .262 - .01], [0, a, 0], [1, 1, .4]), P(lo, '#fff3cf', [x * .268, .69, z * .268 - .01], [0, 0, 0], [.03, .03, .03]), P(lo, i % 2 ? '#2f9dff' : '#ff2f55', [x * .254, .455, z * .254 - .01], [0, 0, 0], [.028, .034, .028])]; })]), shiny),
  antlers: () => mesh(merge([-1, 1].flatMap(s => [P(tube([[s * .16, .4, .03], [s * .24, .56, .02], [s * .36, .68, 0], [s * .38, .86, .03]], .024), '#8a5a33'), P(tube([[s * .27, .59, .01], [s * .27, .7, .08], [s * .24, .78, .1]], .018, 12), '#8a5a33'), P(tube([[s * .355, .675, 0], [s * .46, .73, .02], [s * .5, .82, .04]], .017, 12), '#8a5a33'), P(ball3, '#ffc23d', [s * .19, .4, .17], [0, 0, 0], [.034, .034, .034]), P(ball3, '#e01e38', [s * .13, .385, .22], [0, 0, 0], [.04, .04, .03])]))),
  muffs: () => mesh(merge([P(tor(.315, .018, Math.PI), '#ffffff', [0, .17, 0], [0, 0, 0], [1, 1.12, 1]), ...[-1, 1].flatMap(s => [P(ball3, '#ff6fa3', [s * .325, .15, .02], [0, 0, 0], [.066, .115, .115], KNIT), P(ball3, '#ffd3e2', [s * .355, .15, .02], [0, 0, 0], [.052, .08, .08], SNOW)])])),
  halo: () => { const h = new T.Mesh(tor(.23, .026), flat('#e8a820')); h.rotation.x = Math.PI / 2 - .12; h.position.set(0, 1.0, -.03); const g = group(h); const e = glow('#ffc85a', 1.1, .5); e.position.y = 1; g.add(e); g.tick = t => { h.position.y = e.position.y = 1 + Math.sin(t * 2.2) * .025; }; return g; },
  beanie: () => mesh(merge([P(ball3, '#1f8fe0', [0, .37, -.01], [0, 0, 0], [.275, .3, .27], KNIT), P(new T.TorusGeometry(.245, .058, 12, 36), '#f4f7ff', [0, .36, -.01], [Math.PI / 2, 0, 0], [1.06, 1.04, 1.1], KNIT), P(tor(.262, .018), '#ffffff', [0, .5, -.01], [Math.PI / 2, 0, 0], [.95, .95, 1]), P(ball3, '#ffffff', [0, .71, -.01], [0, 0, 0], [.095, .09, .095], SNOW)])),
  shades: () => group(...[-1, 1].map(s => { const f = new T.Shape(), hole = new T.Path(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, k = i % 2 ? .078 : .135, q = i % 2 ? .055 : .096; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); hole[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } f.closePath(); hole.closePath(); f.holes.push(hole); const g = mesh(merge([P(new T.ExtrudeGeometry(f, { depth: .022, bevelEnabled: true, bevelSize: .007, bevelThickness: .007, bevelSegments: 1 }), GOLD, [s * .118, .17, .262], [0, s * .12, 0]), P(box3, GOLD, [s * .272, .18, .14], [0, s * .16, 0], [.014, .02, .27]), ...(s > 0 ? [P(box3, GOLD, [0, .175, .275], [0, 0, 0], [.07, .018, .018])] : [])]), shiny); return g; })),
  scarf: () => mesh(merge([P(new T.TorusGeometry(.19, .062, 12, 32), '#d3203a', [0, .81, .015], [Math.PI / 2, 0, 0], [1.05, 1.02, 1.05], KNIT), P(box3, '#d3203a', [.1, .62, .235], [-.12, 0, .1], [.115, .36, .045], KNIT), P(box3, '#fff4e2', [.112, .5, .252], [-.12, 0, .1], [.12, .05, .05], KNIT), P(box3, '#fff4e2', [.108, .57, .247], [-.12, 0, .1], [.12, .03, .05], KNIT), P(ball3, '#d3203a', [.09, .785, .225], [0, 0, 0], [.075, .065, .05], KNIT)])),
  wings: () => { const s = new T.Shape(); s.moveTo(0, -.05); s.bezierCurveTo(.1, .28, .36, .5, .62, .46); s.bezierCurveTo(.6, .36, .56, .3, .5, .24); s.bezierCurveTo(.52, .18, .48, .1, .4, .06); s.bezierCurveTo(.41, 0, .36, -.08, .28, -.1); s.bezierCurveTo(.2, -.22, .06, -.2, 0, -.05); const g = new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelSize: .02, bevelThickness: .015, bevelSegments: 2, curveSegments: 10 }), m = new T.MeshStandardMaterial({ color: '#f2f7ff', emissive: '#7fb4ff', emissiveIntensity: .28, roughness: .35, side: T.DoubleSide }); const [a, b] = [1, -1].map(k => { const w = mesh(g, m); w.scale.x = k; w.position.set(k * .05, .66, -.24); return w; }), o = group(a, b); o.tick = t => { const f = -.42 + Math.sin(t * 3.2) * .16; a.rotation.y = -f; b.rotation.y = f; a.rotation.z = Math.sin(t * 3.2) * .05; b.rotation.z = -a.rotation.z; }; return o; },
  cape: () => { const g = new T.CylinderGeometry(.2, .42, .66, 28, 8, true, Math.PI * .56, Math.PI * .88), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = (.33 - p.getY(i)) / .66, w = 1 + Math.sin(a * 11) * .05 * k; p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); } g.computeVertexNormals(); const cloth = mesh(g, new T.MeshStandardMaterial({ color: '#b01230', roughness: .62, side: T.DoubleSide })); cloth.position.set(0, .5, 0); const rim = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * (.56 + .88 * i / 22), w = 1 + Math.sin(a * 11) * .05; rim.push(P(ball3, '#fbfaff', [Math.sin(a) * .42 * w, .18, Math.cos(a) * .42 * w], [0, 0, 0], [.052, .055, .052], SNOW)); } return group(cloth, mesh(merge([...rim, P(new T.TorusGeometry(.19, .055, 10, 28), '#fbfaff', [0, .815, 0], [Math.PI / 2, 0, 0], [1.06, 1.02, 1], SNOW), P(star(.055, .025, .018), GOLD, [0, .8, .245])]))); },
  cocoa: () => { const e = [...Array(3)].map((_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: glow('#fff', 1).material.map, color: '#dfe6ff', transparent: true, depthWrite: false })); s.t = i / 3; return s; }), g = group(mesh(merge([P(new T.CylinderGeometry(.088, .076, .16, 24), '#d3203a', [0, .05, 0]), P(tor(.05, .014), '#d3203a', [.1, .05, 0]), P(new T.CylinderGeometry(.08, .08, .01, 20), '#5a2c16', [0, .128, 0]), P(tor(.085, .009), '#ffffff', [0, .13, 0], [Math.PI / 2, 0, 0]), ...[[.03, .02], [-.032, .012], [0, -.036]].map(([x, z], i) => P(new T.CylinderGeometry(.022, .022, .03, 10), '#fffaf2', [x, .142, z], [i, 0, i * .7])), P(star(.035, .016, .008), '#fff4d8', [0, .05, .082])])), ...e); g.tick = (t, dt) => e.forEach(s => { s.t = (s.t + dt * .5) % 1; s.position.set(Math.sin(t * 2 + s.t * 5) * .02, .17 + s.t * .26, 0); s.scale.setScalar(.08 + s.t * .16); s.material.opacity = (1 - s.t) * .5; }); return g; },
  cane: () => { const c = new T.CatmullRomCurve3([[0, -.18, 0], [0, .1, 0], [0, .28, 0], [.03, .38, 0], [.1, .42, 0], [.17, .37, 0], [.18, .28, 0]].map(p => V(...p))), n = 15; return mesh(merge([...Array(n)].map((_, k) => P(new T.TubeGeometry(new T.CatmullRomCurve3([0, .5, 1].map(u => c.getPointAt((k + u) / n))), 4, .036, 10), k % 2 ? '#ffffff' : '#e01e38')).concat([P(lo, '#e01e38', [0, -.18, 0], [0, 0, 0], [.036, .036, .036]), P(lo, '#e01e38', [.18, .28, 0], [0, 0, 0], [.036, .036, .036])])), shiny2); },
  lantern: () => { const f = glow('#ffab3d', .95, .85), g = group(mesh(merge([P(cyl, '#c98a1e', [0, -.23, 0], [0, 0, 0], [.095, .02, .095]), P(new T.ConeGeometry(.115, .09, 6), '#c98a1e', [0, .045, 0]), P(tor(.04, .009), '#c98a1e', [0, .115, 0]), ...[0, 1, 2, 3, 4, 5].map(i => P(cyl, '#c98a1e', [Math.sin(i / 6 * TAU) * .082, -.11, Math.cos(i / 6 * TAU) * .082], [0, 0, 0], [.008, .22, .008]))]), shiny), new T.Mesh(new T.SphereGeometry(.055, 12, 10), flat('#ffd27a')), f); g.children[1].position.y = -.13; g.children[1].scale.y = 1.4; f.position.y = -.12; g.tick = t => { g.rotation.z = Math.sin(t * 2) * .1; f.material.opacity = .75 + Math.sin(t * 11) * .08; }; return g; },
  balloon: () => { const b = mesh(merge([P(ball3, '#ff3d5e', [0, 1.02, 0], [0, 0, 0], [.21, .25, .21]), P(cone, '#ff3d5e', [0, .765, 0], [0, 0, 0], [.03, .035, .03])]), new T.MeshStandardMaterial({ vertexColors: true, roughness: .18, metalness: .05, emissive: '#5a0614', emissiveIntensity: .5 })), s = new T.Mesh(tube([[0, 0, 0], [.02, .3, 0], [-.01, .55, 0], [0, .76, 0]], .005, 12), new T.MeshBasicMaterial({ color: '#e9ecff' })), g = group(b, s); g.tick = t => { g.rotation.z = Math.sin(t * 1.4) * .1; g.rotation.x = Math.cos(t * 1.1) * .07; }; return g; },
  sparkler: () => { const e = glow('#ffb54a', .42, .7), g = group(mesh(merge([P(cyl, '#9aa2b8', [0, .14, 0], [0, 0, 0], [.009, .44, .009])]), shiny), e), at = V(); e.position.y = .37; let wait = 0; g.tick = (t, dt, still) => { e.scale.setScalar(.55 + Math.random() * .45); if (still || (wait -= dt) > 0) return; wait = .045; e.getWorldPosition(at); sp.emit(at.x, at.y, at.z, 3, ['#fff3c4', '#ffc23d', '#ffffff'], 1.5, .45, 3.4); }; return g; },
  ginger: () => mesh(merge([P(ball3, '#b5652a', [0, .2, 0], [0, 0, 0], [.095, .095, .036]), P(ball3, '#b5652a', [0, .06, 0], [0, 0, 0], [.085, .115, .036]), ...[-1, 1].flatMap(s => [P(ball3, '#b5652a', [s * .09, .09, 0], [0, 0, -s * .5], [.075, .038, .032]), P(ball3, '#b5652a', [s * .048, -.065, 0], [0, 0, s * .25], [.042, .085, .034]), P(lo, '#fff', [s * .034, .222, .033], [0, 0, 0], [.013, .013, .009]), P(tor(.026, .005), '#fff', [s * .13, .098, .012], [0, 1.2, 0]), P(tor(.032, .005), '#fff', [s * .056, -.11, .006], [Math.PI / 2, 0, 0])]), P(tor(.04, .007, Math.PI), '#fff', [0, .19, .034], [0, 0, Math.PI]), P(lo, '#e01e38', [0, .1, .037], [0, 0, 0], [.014, .014, .01]), P(lo, '#2fd670', [0, .045, .037], [0, 0, 0], [.014, .014, .01])])),
  wand: () => { const e = glow('#ffd76a', .7, .6), g = group(mesh(merge([P(cyl, '#fff4e2', [0, .1, 0], [0, 0, 0], [.013, .38, .013], CANDY), P(star(.13, .058, .035), '#ffcf4a', [0, .37, 0])]), shiny), e), at = V(); e.position.y = .37; let wait = 0; g.tick = (t, dt, still) => { e.material.opacity = .5 + Math.sin(t * 4) * .2; if (still || (wait -= dt) > 0) return; wait = .22; e.getWorldPosition(at); sp.emit(at.x, at.y, at.z, 1, ['#ffe9a0', '#a8d8ff'], .3, 1.1, .7); }; return g; },
  penguin: () => mesh(merge([P(ball3, '#232a44', [0, .25, 0], [0, 0, 0], [.16, .22, .145]), P(ball3, '#ffffff', [0, .23, .035], [0, 0, 0], [.125, .18, .125]), P(ball3, '#232a44', [0, .46, .01], [0, 0, 0], [.125, .12, .12]), P(ball3, '#ffffff', [0, .445, .045], [0, 0, 0], [.095, .085, .092]), P(cone, '#ff9d2e', [0, .44, .15], [Math.PI / 2, 0, 0], [.03, .07, .024]), ...eyes(.045, .475, .125, .02), ...[-1, 1].flatMap(s => [P(ball3, '#232a44', [s * .16, .27, 0], [0, 0, s * .35], [.03, .13, .06]), P(ball3, '#ff9d2e', [s * .07, .025, .05], [0, 0, 0], [.055, .022, .08])]), P(tor(.1, .028), '#e01e38', [0, .375, .015], [Math.PI / 2, 0, 0], [1.05, 1, 1], KNIT)])),
  bunny: () => mesh(merge([P(ball3, '#f4f6ff', [0, .17, -.03], [0, 0, 0], [.13, .15, .17], SNOW), P(ball3, '#f4f6ff', [0, .34, .1], [0, 0, 0], [.11, .105, .105], SNOW), rabbitEar(-1), rabbitEar(1), ...[-1, 1].flatMap(s => [P(ball3, '#ffb3c8', [s * .063, .5, .118], [-.18, 0, -s * .16], [.02, .11, .012]), P(ball3, '#f4f6ff', [s * .075, .04, .09], [0, 0, 0], [.04, .035, .07], SNOW), P(ball3, '#f4f6ff', [s * .1, .07, -.08], [0, 0, 0], [.055, .06, .09], SNOW)]), P(ball3, '#ffffff', [0, .17, -.21], [0, 0, 0], [.055, .055, .055], SNOW), ...eyes(.055, .36, .19, .021), P(lo, '#ff7f9f', [0, .325, .206], [0, 0, 0], [.017, .012, .01])])),
  fox: () => mesh(merge([P(ball3, '#e8712a', [0, .2, -.04], [0, 0, 0], [.105, .105, .19]), P(ball3, '#fff6ee', [0, .175, .07], [0, 0, 0], [.075, .085, .09]), P(ball3, '#e8712a', [0, .335, .14], [0, 0, 0], [.115, .1, .105]), P(cone, '#fff6ee', [0, .305, .25], [Math.PI / 2, 0, 0], [.055, .12, .05]), P(lo, '#1b1418', [0, .312, .312], [0, 0, 0], [.018, .016, .014]), ...eyes(.05, .355, .222, .02), ...[-1, 1].flatMap(s => [P(cone, '#e8712a', [s * .07, .455, .12], [0, 0, -s * .18], [.042, .11, .026]), P(cone, '#3a2018', [s * .07, .463, .131], [0, 0, -s * .18], [.024, .075, .018]), P(cyl, '#3a2018', [s * .055, .06, .08], [0, 0, 0], [.024, .13, .024]), P(cyl, '#3a2018', [s * .06, .06, -.13], [0, 0, 0], [.026, .13, .026])]), P(ball3, '#e8712a', [0, .28, -.28], [.75, 0, 0], [.065, .075, .15]), P(ball3, '#fff6ee', [0, .37, -.375], [.75, 0, 0], [.045, .05, .07])])),
  snowkid: () => mesh(merge([P(ball3, '#f4f8ff', [0, .14, 0], [0, 0, 0], [.165, .15, .165], SNOW), P(ball3, '#f4f8ff', [0, .36, 0], [0, 0, 0], [.12, .115, .12], SNOW), P(cone, '#ff8a2b', [0, .36, .16], [Math.PI / 2, 0, 0], [.022, .11, .022]), ...eyes(.045, .395, .105, .017), ...[[-.04, .318], [-.015, .308], [.015, .308], [.04, .318]].map(([x, y]) => P(lo, '#1b1b28', [x, y, .112], [0, 0, 0], [.009, .009, .008])), P(tor(.1, .028), '#2fae5c', [0, .262, 0], [Math.PI / 2, 0, 0], [1.1, 1.1, 1], KNIT), P(cyl, '#23202e', [0, .465, 0], [0, 0, 0], [.12, .014, .12]), P(cyl, '#23202e', [0, .52, 0], [0, 0, 0], [.08, .11, .08]), P(cyl, '#e01e38', [0, .485, 0], [0, 0, 0], [.083, .026, .083]), ...[-1, 1].map(s => P(cyl, '#6b4326', [s * .2, .23, 0], [0, 0, -s * 1.05], [.01, .17, .01]))])),
  fawn: () => mesh(merge([P(ball3, '#a5673a', [0, .3, -.04], [0, 0, 0], [.11, .115, .185]), P(ball3, '#f1d9bd', [0, .26, -.02], [0, 0, 0], [.085, .09, .16]), P(cyl, '#a5673a', [0, .41, .1], [.45, 0, 0], [.05, .16, .05]), P(ball3, '#a5673a', [0, .52, .15], [0, 0, 0], [.1, .095, .11]), P(ball3, '#f1d9bd', [0, .49, .235], [0, 0, 0], [.056, .048, .06]), P(lo, '#ff2438', [0, .508, .296], [0, 0, 0], [.027, .027, .024]), ...eyes(.062, .55, .222, .02), ...[-1, 1].flatMap(s => [P(ball3, '#a5673a', [s * .125, .57, .11], [0, 0, s * 1.1], [.028, .065, .018]), P(tube([[s * .04, .6, .12], [s * .06, .68, .1], [s * .1, .74, .1]], .011, 8), '#e3c49a'), P(cyl, '#8a532d', [s * .06, .13, .08], [0, 0, 0], [.026, .28, .026]), P(cyl, '#8a532d', [s * .06, .13, -.15], [0, 0, 0], [.026, .28, .026]), P(lo, '#fff3e2', [s * .085, .37, -.06], [0, 0, 0], [.018, .015, .022]), P(lo, '#fff3e2', [s * .092, .33, -.13], [0, 0, 0], [.015, .015, .02])]), P(ball3, '#fff6ee', [0, .36, -.225], [-.5, 0, 0], [.035, .055, .03])])),
};
const BARE = ['tophat', 'party', 'crown', 'beanie'];

// Each pet and accessory is built once and then shared, except for the ones that move.
const made = {};
const make = id => { const o = (made[id] ??= build[id]()); return o.isMesh ? new T.Mesh(o.geometry, o.material) : build[id](); };
function shadow(o) { o.traverse(q => { if (q.isMesh) q.castShadow = q.receiveShadow = true; }); return o; }

// The elf's own hat without its point, so that a real hat fits on top.
const cut = new Map();
function bare(g) {
  if (cut.has(g)) return cut.get(g);
  const p = g.attributes.position, old = g.index.array, keep = [];
  for (let i = 0; i < old.length; i += 3) { const y = [0, 1, 2].map(k => p.getY(old[i + k])); if (Math.min(...y) < .405) keep.push(old[i], old[i + 1], old[i + 2]); }
  const n = new T.BufferGeometry(); for (const k of ['position', 'uv']) n.setAttribute(k, g.attributes[k]); n.setIndex(keep);
  cut.set(g, n); return n;
}

// p: somebody in the village. Puts everything in p.wear on their elf.
function dress(p) {
  const e = p.elf, { hat, hand, back, pet } = p.wear || {}; undress(p); const on = p.on = { ticks: [] };
  const put = (to, id) => { const o = shadow(make(id)); to.add(o); if (o.tick) on.ticks.push(o); return o; };
  const heads = e.parts.faces; heads.forEach(f => { f.full ??= f.geometry; f.geometry = BARE.includes(hat) ? bare(f.full) : f.full; });
  if (hat) on.hat = put(e.parts.head, hat);
  if (back) on.back = put(e, back);
  if (hand) { on.hand = new T.Group(); on.hand.position.set(.055, -.47, .05); e.parts.arms[1].add(on.hand); put(on.hand, hand); }
  e.holding = !!hand;
  if (pet) { on.pet = put(sc, pet); on.pet.rotation.order = 'YXZ'; on.at = null; }
}
function undress(p) {
  if (!p.on) return; for (const o of [p.on.hat, p.on.back, p.on.hand, p.on.pet]) o?.removeFromParent(); p.on = null;
}
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), up = new T.Quaternion();
// x, z, r: where p is and which way they face. busy: nobody needs to see sparks from this one.
function step(p, x, z, r, t, dt, busy) {
  const on = p.on; if (!on) return;
  if (on.hand) on.hand.quaternion.copy(up.copy(p.elf.parts.arms[1].quaternion).invert());
  for (const o of on.ticks) o.tick(t, dt, busy);
  const q = on.pet; if (!q) return;
  const f = p.show ? .25 : -.75, s = p.show ? .85 : .62, wx = x + Math.sin(r) * f - Math.cos(r) * s, wz = z + Math.cos(r) * f + Math.sin(r) * s; // beside you in a shop, else just behind
  if (!on.at || Math.hypot(wx - on.at.x, wz - on.at.z) > 7) on.at = { x: wx, z: wz, r, go: 0 };
  const a = on.at, dx = wx - a.x, dz = wz - a.z, d = Math.hypot(dx, dz), v = Math.max(0, d - .12) * 4.2;
  if (d > .001) { a.x += dx / d * Math.min(d, v * dt); a.z += dz / d * Math.min(d, v * dt); }
  a.go += (Math.min(1, v / 2.2) - a.go) * Math.min(1, dt * 8); a.r += turnTo(a.r, a.go > .25 ? Math.atan2(dx, dz) : r) * Math.min(1, dt * 7); a.t = (a.t ?? Math.random() * 9) + dt * (3 + a.go * 9);
  const hop = Math.abs(Math.sin(a.t)) * .16 * a.go; q.position.set(a.x, world.ground(a.x, a.z) + hop, a.z); q.rotation.set(Math.cos(a.t) * .14 * a.go, a.r, Math.sin(t * 2.1) * .03); q.visible = p.elf.visible; q.scale.set(1.15, 1.15 + Math.sin(t * 3) * .02 * (1 - a.go), 1.15);
}

// Little pictures of everything for the shops, drawn once with the village's own light.
const pictures = {};
const picture = id => pictures[id] ??= world.snap(shadow(make(id)));

return { dress, undress, step, picture, star, tube, flat, group };
}
