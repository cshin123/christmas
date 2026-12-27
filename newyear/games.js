// Things to do in the village: coins and lost presents to find, shops, snowballs, a race and falling stars.
// Everybody's page works these out for itself. Only small pieces of news are sent: one number, 0 to 65535,
// carried by a wave. The top 4 bits say what kind of news it is and the rest is its value. A plain wave sends 0.
'use strict';
const NEWS = { throw: 1, wear: 2, race: 3, time: 4, stars: 5, caught: 6 };

// me and people: who is here. tell(n): sends news to everyone. busy(): whether the midnight show is on, so games wait.
function makeGames({ world, things, me, people, tell, toast, tone, hiss, act, busy, inside, turn, $, store }) {
const { T, sc, glints: sp, solid, ground, merge, P, box3, cyl, lo, glow, skin3: { matte, ball3, mesh, tor, polar, WOOD = 6 } } = world;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), news = (kind, v = 0) => tell(NEWS[kind] * 4096 + v);
const seeded = n => () => (n = n * 16807 % 2147483647) / 2147483647, el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const clear = (x, z, gap) => solid.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + gap), secs = v => v.toFixed(1) + ' s';
let now = 0;

/* ---------- what you have: kept on this phone ---------- */
const today = () => new Date().toLocaleDateString('en-CA');
const bag = { coins: 10, own: [], wear: {}, best: 0, day: '', found: [] };
try { const old = JSON.parse(store(localStorage, 'ny-bag')); if (old && typeof old === 'object') { bag.coins = clamp(Math.floor(+old.coins) || 0, 0, 99999); bag.own = GOODS.map(g => g.id).filter(id => old.own?.includes(id)); for (const g of GOODS) if (bag.own.includes(g.id) && old.wear?.[g.slot] === g.id) bag.wear[g.slot] = g.id; bag.best = +old.best || 0; bag.day = String(old.day || ''); bag.found = Array.isArray(old.found) ? old.found.filter(Number.isInteger) : []; } } catch { /* start with an empty bag */ }
const keep = () => store(localStorage, 'ny-bag', JSON.stringify(bag));
const purse = () => { $('coins').textContent = bag.coins; };
function earn(n) { bag.coins += n; keep(); purse(); const b = $('purse'); b.classList.remove('up'); void b.offsetWidth; b.classList.add('up'); }

/* ---------- coins, for you alone, so nobody can take them first ---------- */
const NC = 28, coinG = merge([P(cyl, '#ffb62e', [0, 0, 0], [Math.PI / 2, 0, 0], [.2, .05, .2]), P(tor(.19, .026), '#ffd768'), ...[-1, 1].map(s => P(things.star(.12, .055, .014), '#fff0b4', [0, 0, s * .028]))]);
const coinM = new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .5, emissive: '#b86a00', emissiveIntensity: .75 }), coins = new T.InstancedMesh(coinG, coinM, NC); coins.castShadow = true; coins.frustumCulled = false; sc.add(coins);
const coinAt = [...Array(NC)].map(() => ({})), mat = new T.Matrix4(), quat = new T.Quaternion(), at3 = new T.Vector3(), one = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
function scatter(c, wait = 0) {
  for (let i = 0; i < 60; i++) { const [x, z] = polar(Math.random() * TAU, 5.4 + Math.sqrt(Math.random()) * 14.4); if (!clear(x, z, .7) || Math.hypot(x - me.x, z - me.z) < 3 || coinAt.some(o => o !== c && Math.hypot(o.x - x, o.z - z) < 1.6)) continue; Object.assign(c, { x, z, y: ground(x, z) + .5, back: now + wait, size: 0 }); return; }
  c.back = now + 5;
}
coinAt.forEach(c => scatter(c));
let first = !store(localStorage, 'ny-bag'), near0 = false;
function coinStep(dt, show) {
  coins.visible = show; if (!show) return;
  coinAt.forEach((c, i) => {
    const on = now >= c.back; c.size += ((on ? 1 : 0) - c.size) * Math.min(1, dt * 7);
    if (on && c.size > .5 && inside() && Math.hypot(c.x - me.x, c.z - me.z) < .72) {
      sp.emit(c.x, c.y, c.z, 9, ['#ffb62e', '#d98a1c'], 1.7, .5, 2.5); tone(83, 0, .12, .1, 'triangle'); tone(88, .07, .4, .1, 'triangle'); c.size = 0; scatter(c, 18 + Math.random() * 22); earn(1);
      if (first) { first = false; toast('A gold coin! Spend them at the three market stalls.', 5000); }
    }
    quat.setFromAxisAngle(UP, now * 2.4 + i); coins.setMatrixAt(i, mat.compose(at3.set(c.x, c.y + Math.sin(now * 2.4 + i) * .07, c.z), quat, one.setScalar(Math.max(.001, c.size * 1.15))));
  });
  coins.instanceMatrix.needsUpdate = true;
}

/* ---------- eight lost presents, hidden somewhere new each day ---------- */
const NP = 8, hidden = [];
function hide() {
  hidden.splice(0).forEach(h => sc.remove(h.o)); if (bag.day !== today()) { bag.day = today(); bag.found = []; keep(); }
  const rnd = seeded([...bag.day].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483646, 7) + 1), spots = [];
  // behind the houses first, then the far edges
  for (const [x, z, q] of solid) if (q === 2.7) { const d = Math.hypot(x, z), k = (d + 3.5) / d; if (d < 18.4 && clear(x * k, z * k, .45)) spots.push([x * k, z * k]); }
  spots.sort(() => rnd() - .5); spots.length = Math.min(5, spots.length);
  for (let i = 0; i < 300 && spots.length < NP; i++) { const [x, z] = polar(rnd() * TAU, 15 + rnd() * 6.6); if (clear(x, z, .5) && !clear(x, z, 2.2) && spots.every(s => Math.hypot(s[0] - x, s[1] - z) > 5)) spots.push([x, z]); }
  spots.forEach(([x, z], i) => { if (bag.found.includes(i)) return; const [b, l] = world.gifts[i % 6], o = new T.Group(), e = glow('#ffcf6a', 1.7, .35); b.geometry.computeBoundingBox(); const h = b.geometry.boundingBox.max.y; o.add(new T.Mesh(b.geometry, b.material), new T.Mesh(l.geometry, l.material), e); o.children[1].position.y = l.position.y; e.position.y = h * .7; o.children.forEach(q => { q.castShadow = q.isMesh; }); o.scale.setScalar(.46); o.position.set(x, ground(x, z) - .02, z); o.rotation.y = i; sc.add(o); hidden.push({ o, x, z, i }); });
}
let wrapped = false, jingle = 0;
function presentStep(dt, show) {
  if (!wrapped) { if (!world.gifts.every(([b]) => b.visible)) return; wrapped = true; hide(); }
  let close = 99;
  for (const h of hidden) { h.o.visible = show; const d = Math.hypot(h.x - me.x, h.z - me.z); close = Math.min(close, d); h.o.rotation.z = d < 8 ? Math.sin(now * 16) * .06 * Math.max(0, Math.sin(now * 2.2)) : 0; }
  if (!show || !inside()) return;
  if (close < 8 && (jingle -= dt) < 0) { jingle = 1.4 + close * .22; [96, 100, 103].forEach((m, i) => tone(m, i * .07, .22, .035 * (1.25 - close / 8), 'triangle')); }
  const k = hidden.findIndex(h => Math.hypot(h.x - me.x, h.z - me.z) < 1.05); if (k < 0) return;
  const [h] = hidden.splice(k, 1); sc.remove(h.o); sp.emit(h.x, ground(h.x, h.z) + .5, h.z, 60, ['#ffd257', '#ff5f7e', '#5fd0ff', '#ffffff'], 3.2, 1.2, 3); bag.found.push(h.i); [72, 76, 79, 84].forEach((m, i) => tone(m, i * .08, .5, .1, 'triangle'));
  const left = hidden.length; earn(left ? 10 : 60); toast(left ? `You found a lost present! 10 coins. ${NP - left} of ${NP} found.` : 'You found all 8 lost presents! 60 coins. New ones are hidden tomorrow.', 4500); act('cheer');
}

/* ---------- snowballs ---------- */
const balls = [], ballG = new T.SphereGeometry(.115, 12, 9), ballM = new T.MeshStandardMaterial({ color: '#f2f6ff', emissive: '#6f86c8', emissiveIntensity: .35, roughness: .9 }), FLY = .8, REACH = d => 1.5 + d * .85, SNOW = ['#ffffff', '#dbe7ff', '#b9cdf8'], snowman = [6.3, .9];
let lastThrow = -9, snowmanHits = 0, wobble = 0;
const place = p => p === me ? [me.x, me.z, me.r] : [p.sx, p.sz, p.sr];
// who: the thrower. v: the way it goes, in 256 steps round, and how far, in 16 steps.
function fly(who, v) {
  const [x, z] = place(who), a = (v >> 4) / 256 * TAU, d = REACH(v & 15), o = new T.Mesh(ballG, ballM); o.castShadow = true; o.visible = false; sc.add(o); who.act = ['throw', now];
  balls.push({ o, who, wait: .16, x: x + Math.sin(a) * .3, z: z + Math.cos(a) * .3, y: ground(x, z) + 1.35, vx: Math.sin(a) * d / FLY, vz: Math.cos(a) * d / FLY, vy: 2.9 });
}
function throwBall() {
  if (now - lastThrow < .55 || busy() || shop.open || race?.wait) return; lastThrow = now;
  let best = null, score = 1.1; // aims itself at whoever you are nearly facing
  for (const [x, z] of [...[...people.values()].map(p => [p.sx, p.sz]), snowman]) { const d = Math.hypot(x - me.x, z - me.z), off = Math.abs(turnTo(me.r, Math.atan2(x - me.x, z - me.z))), s = off + d * .03; if (d > 1 && d < 14 && off < .75 && s < score) { score = s; best = [x, z, d]; } }
  const a = best ? Math.atan2(best[0] - me.x, best[1] - me.z) : me.r, v = (Math.round(a / TAU * 256) & 255) * 16 + (best ? clamp(Math.round((best[2] - 1.5) / .85), 0, 15) : 8);
  if (best) me.r = a; fly(me, v); news('throw', v); hiss(.12, .22, .16, 'bandpass', 500, 1900);
}
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function splat(b, far) { sp.emit(b.x, b.y, b.z, 26, SNOW, 2.1, .55, 6); if (far < 16) { const v = 1 - far / 16; hiss(0, .16, .7 * v, 'bandpass', 1300, 420); hiss(0, .1, .5 * v, 'lowpass', 300, 90); } }
function ballStep(dt) {
  for (let i = balls.length; i--;) {
    const b = balls[i]; if ((b.wait -= dt) > 0) continue;
    b.vy -= 9.4 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.o.visible = true; b.o.position.set(b.x, b.y, b.z);
    const hit = [me, ...people.values()].find(p => { if (p === b.who) return false; const [x, z] = place(p), y = b.y - ground(x, z); return y > 0 && y < 1.75 && Math.hypot(x - b.x, z - b.z) < .55; });
    const cold = Math.hypot(snowman[0] - b.x, snowman[1] - b.z) < 1 && b.y < 2.6, wall = !cold && b.y < 2.3 && solid.some(([x, z, q]) => Math.hypot(x - b.x, z - b.z) < (q === 2.7 ? 2.2 : q * .8));
    if (!hit && !cold && !wall && b.y > ground(b.x, b.z) + .05) continue;
    sc.remove(b.o); balls.splice(i, 1); splat(b, Math.hypot(b.x - me.x, b.z - me.z));
    if (hit) { hit.act = ['oof', now]; if (hit === me) { me.vx += b.vx * .22; me.vz += b.vz * .22; tone(58, 0, .22, .14, 'triangle', 46); toast(b.who.name + ' got you with a snowball!', 2200); } else if (b.who === me) { tone(79, 0, .1, .1, 'triangle'); tone(86, .08, .3, .1, 'triangle'); toast('You got ' + hit.name + '!', 2000); } }
    if (cold) { wobble = 1; if (b.who === me && snowmanHits++ < 10) { earn(1); if (snowmanHits === 1) toast('Got the snowman! 1 coin.', 2200); } }
  }
  wobble = Math.max(0, wobble - dt * 1.3); world.man.rotation.z = Math.sin(now * 19) * .09 * wobble;
}

/* ---------- signs over the places where something happens ---------- */
const sign = (text, w = 2.5) => { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.font = '800 54px Nunito,system-ui,sans-serif'; const m = Math.min(490, x.measureText(text).width + 70); x.fillStyle = '#0a1640e8'; x.strokeStyle = '#ffc94d'; x.lineWidth = 6; x.beginPath(); x.roundRect(256 - m / 2, 18, m, 92, 46); x.fill(); x.stroke(); x.fillStyle = '#fff6f1'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 67, 420); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, fog: false })); s.scale.set(w, w / 4, 1); return s; };
const places = [], props = new T.Group(); sc.add(props);
function spotAt(x, z, y, title, reach, ask, go) { const s = sign(title); s.position.set(x, ground(x, z) + y, z); props.add(s); places.push({ x, z, reach, ask, go, s, y: s.position.y }); }
document.fonts?.load?.('800 54px Nunito').catch(() => {}).then(() => {
  ['hats', 'pets', 'treats'].forEach((id, i) => { const [x, z] = polar([-2.05, -2.6, 1.55][i], 9.5); spotAt(x, z, 3.55, { hats: 'Hats', pets: 'Pets', treats: 'Treats' }[id], 3, STALLS[id], () => shop.show(id)); });
  spotAt(...FLAG, 2.75, 'Race', 2, 'Start a race', () => callRace()); spotAt(...BELL, 2.75, 'Star bell', 2, 'Ring the star bell', () => { if (!stars) { const n = 1 + (Math.random() * 4000 | 0); news('stars', n); shower(n, null); } });
});
const FLAG = [2.3, 10.5], BELL = [-3.2, 10.3]; let bell;
{ const wood = '#6b4326', [fx, fz] = FLAG, [bx, bz] = BELL;
  const flag = mesh(merge([P(cyl, wood, [0, 1, 0], [0, 0, 0], [.055, 2.1, .055], WOOD), P(lo, '#ffc23d', [0, 2.1, 0], [0, 0, 0], [.09, .09, .09]), ...[...Array(24)].map((_, i) => P(box3, (i % 6 + (i / 6 | 0)) % 2 ? '#ffffff' : '#1a1c2c', [.13 + i % 6 * .13, 1.9 - (i / 6 | 0) * .13, Math.sin(i % 6 * 1.1) * .035], [0, 0, 0], [.131, .131, .022]))])); flag.position.set(fx, ground(fx, fz), fz); flag.rotation.y = .1;
  const frame = mesh(merge([...[-1, 1].map(s => P(cyl, wood, [s * .55, .95, 0], [0, 0, 0], [.06, 1.95, .06], WOOD)), P(cyl, wood, [0, 1.92, 0], [0, 0, Math.PI / 2], [.06, 1.4, .06], WOOD), P(box3, '#f4f8ff', [0, 1.99, 0], [0, 0, 0], [1.36, .06, .15], 8)])); frame.position.set(bx, ground(bx, bz), bz); frame.rotation.y = -.3;
  bell = new T.Group(); bell.add(mesh(merge([P(world.bellL, '#ffb52b', [0, -.45, 0], [0, 0, 0], [1.35, 1.35, 1.35]), P(lo, '#a9680f', [0, -.76, 0], [0, 0, 0], [.09, .09, .09])]), world.shiny)); bell.position.y = 1.9; frame.add(bell); bell.ring = 0; props.add(flag, frame); solid.push([fx, fz, .15], [bx, bz, .45]); }

/* ---------- the race: once round the village, through every ring of light ---------- */
const GATES = [[0, 10.2], [7.7, 7.5], [13.6, 3.6], [11.1, -2.2], [7.55, -7.45], [-.5, -8.9], [-6.3, -6.1], [-9, -.6], [-6.9, 5.6], [0, 10.2]], hoopG = new T.TorusGeometry(1.25, .075, 10, 44), beamG = new T.CylinderGeometry(.9, .9, 9, 24, 1, true).translate(0, 4.5, 0);
const hoops = GATES.slice(0, -1).map(([x, z], i) => { const g = new T.Group(), n = GATES[i + 1], o = GATES[(i + GATES.length - 2) % (GATES.length - 1)], ring = new T.Mesh(hoopG, new T.MeshBasicMaterial({ toneMapped: false })); ring.position.y = 1.15; ring.rotation.y = Math.atan2(n[0] - o[0], n[1] - o[1]); g.add(ring, new T.Mesh(beamG, new T.MeshBasicMaterial({ color: '#ffc85a', transparent: true, opacity: .17, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false }))); g.position.set(x, ground(x, z), z); g.visible = false; sc.add(g); return g; });
const arrow = new T.Mesh((() => { const s = new T.Shape(); [[0, .42], [.3, 0], [.12, 0], [.12, -.36], [-.12, -.36], [-.12, 0], [-.3, 0]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); return new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }).rotateX(Math.PI / 2); })(), new T.MeshBasicMaterial({ color: new T.Color('#ffc23d').multiplyScalar(1.4), toneMapped: false })); arrow.visible = false; arrow.scale.setScalar(1.5); sc.add(arrow);
let race = null, invite = null, results = [];
function callRace() { const others = people.size > 0; if (race || stars) return; if (others) news('race'); line(others ? 8 : 3.6, me.name); }
function line(wait, by) { invite = null; results = []; race = { t: -wait, gate: 1, wait: true, by, beep: 9 }; const free = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => [[0, -.9, .9, -1.8, 1.8][i % 5], 10.2 + (i / 5 | 0) * .9]).find(([x, z]) => [...people.values()].every(p => Math.hypot(p.sx - x, p.sz - z) > .6)) || [0, 10.2]; [me.x, me.z] = free; me.vx = me.vz = 0; me.act = null; me.r = Math.atan2(GATES[1][0] - me.x, GATES[1][1] - me.z); turn(me.r + Math.PI); }
function raceStep(dt) {
  hoops.forEach((g, i) => { g.visible = !!race; if (!race) return; const next = i === race.gate % (GATES.length - 1), done = i < race.gate && i > 0; g.children[1].visible = next; g.children[0].material.color.set(next ? '#ffc23d' : done ? '#2f8f5f' : '#5b7fd0').multiplyScalar(next ? 1.7 + Math.sin(now * 8) * .35 : .8); });
  arrow.visible = !!race && !race.wait; if (!race) return;
  race.t += dt;
  if (race.wait) { const left = Math.ceil(-race.t); if (left <= 3 && left > 0 && left < race.beep) { race.beep = left; tone(72, 0, .2, .16, 'triangle'); } if (race.t < 0) return; race.wait = false; race.t = 0; [79, 84].forEach(m => tone(m, 0, .55, .14, 'triangle')); }
  const [x, z] = GATES[race.gate]; const a = Math.atan2(x - me.x, z - me.z), ax = me.x + Math.sin(a) * 1.35, az = me.z + Math.cos(a) * 1.35; arrow.position.set(ax, Math.max(me.y, ground(ax, az)) + .16 + Math.sin(now * 6) * .04, az); arrow.rotation.y = a;
  if (race.t > 120) { race = null; return toast('The race is over. Try again any time!'); }
  if (Math.hypot(x - me.x, z - me.z) > 1.55) return;
  sp.emit(x, me.y + 1, z, 16, ['#ffb62e', '#d98a1c', '#4aa8e8'], 3, .6, 1.5); tone(74 + race.gate * 1.5, 0, .3, .12, 'triangle');
  if (++race.gate < GATES.length) return;
  const t = Math.round(race.t * 10) / 10, best = !bag.best || t < bag.best, prize = 10 + (best ? 5 : 0); if (best) bag.best = t; race = null; news('time', Math.min(4095, Math.round(t * 10))); results.push([me.name, t]); if (people.size) showResults(); earn(prize); act('cheer');
  [72, 76, 79, 84, 88].forEach((m, i) => tone(m, i * .09, .6, .11, 'triangle')); toast(`${secs(t)}${best ? ', your best yet!' : `. Your best is ${secs(bag.best)}.`} ${prize} coins.`, 5000);
}
let boardT = 0;
function showResults() { results.sort((a, b) => a[1] - b[1]); board('Race times', results.map(([n, t]) => [n, secs(t)])); }
function board(title, rows, ms = 9) { $('board').replaceChildren(el('b', '', title), ...rows.slice(0, 6).flatMap(([a, b]) => [el('span', '', a), el('i', '', b)])); $('board').hidden = false; boardT = now + ms; }

/* ---------- the star shower: everyone sees the same stars, and each star goes to whoever gets there first ---------- */
const NS = 38, FALL = 2.7, LIE = 3.4, starG = things.star(.3, .135, .09), starM = [new T.MeshBasicMaterial({ color: new T.Color('#ffc23d').multiplyScalar(1.5), toneMapped: false }), new T.MeshBasicMaterial({ color: new T.Color('#8fd8ff').multiplyScalar(1.6), toneMapped: false })];
let stars = null;
function shower(n, who) {
  if (stars || race || busy()) return; invite = null; bell.ring = 1; [67, 74, 79].forEach((m, i) => { tone(m, i * .02, 2.6, .12); tone(m + 12.03, i * .02, 1.6, .05); });
  const rnd = seeded(n * 7919 + 11), list = []; for (let i = 0; i < NS; i++) { let x = 0, z = 9.8; for (let k = 0; k < 20; k++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 6.2; x = -1.2 + Math.sin(a) * d; z = 10.2 + Math.cos(a) * d; if (clear(x, z, .6)) break; } const big = i % 9 === 8, g = new T.Group(), ring = new T.Mesh(new T.RingGeometry(.34, .44, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: big ? '#8fd8ff' : '#ffd257', transparent: true, depthWrite: false, toneMapped: false })), e = glow(big ? '#8fd8ff' : '#ffb63d', big ? 2.2 : 1.4, .5); g.add(new T.Mesh(starG, starM[+big]), e); if (big) g.children[0].scale.setScalar(1.45); g.visible = ring.visible = false; ring.position.set(x, ground(x, z) + .06, z); sc.add(g, ring); list.push({ x, z, y: ground(x, z), at: 2.2 + i * 1.05, big, g, ring }); }
  stars = { t: 0, list, score: new Map() }; toast(who ? who.name + ' rang the star bell! Catch the falling stars by the square.' : 'Catch the falling stars! The blue ones count for 3.', 4200);
}
function take(i, p) { const s = stars?.list[i]; if (!s || s.gone) return; s.gone = true; sc.remove(s.g, s.ring); stars.score.set(p, (stars.score.get(p) || 0) + (s.big ? 3 : 1)); sp.emit(s.x, s.g.position.y, s.z, s.big ? 20 : 11, s.big ? ['#5fb8ff', '#2f7fd8'] : ['#ffb62e', '#d98a1c'], 2.8, .6, 2); return s; }
function endStars() { if (!stars) return; stars.list.forEach(s => sc.remove(s.g, s.ring)); stars = null; }
function starStep(dt) {
  bell.ring = Math.max(0, bell.ring - dt * .3); bell.rotation.x = Math.sin(now * 9) * .6 * bell.ring; if (!stars) return; stars.t += dt;
  stars.list.forEach((s, i) => { if (s.gone) return; const u = stars.t - s.at; if (u < 0) return; if (u > FALL + LIE) { s.gone = true; sc.remove(s.g, s.ring); return; }
    const k = Math.min(1, u / FALL), h = (1 - k) * 12, end = clamp((FALL + LIE - u) * 1.6, 0, 1); s.g.visible = s.ring.visible = true; s.g.position.set(s.x + h * .28, s.y + .55 + h + (k === 1 ? Math.sin(now * 4 + i) * .07 : 0), s.z - h * .1); s.g.rotation.y = now * 3 + i; s.g.scale.setScalar(end); s.ring.scale.setScalar(.5 + k * .9 + (k === 1 ? Math.sin(now * 6) * .08 : 0)); s.ring.material.opacity = (.25 + k * .5) * end;
    if (h > .2 && Math.random() < dt * 26) sp.emit(s.g.position.x, s.g.position.y, s.g.position.z, 1, [s.big ? '#8fd8ff' : '#ffd257'], .3, .7, .4);
    if (h < 1.5 && Math.hypot(s.x - me.x, s.z - me.z) < 1) { take(i, me); news('caught', i); tone(s.big ? 91 : 84 + stars.score.get(me) % 5, 0, .35, .12, 'triangle'); if (s.big) tone(96, .08, .5, .1, 'triangle'); } });
  if (stars.t < NS * 1.05 + 2.2 + FALL + LIE && stars.list.some(s => !s.gone)) return;
  const mine = stars.score.get(me) || 0, rows = [...stars.score].sort((a, b) => b[1] - a[1]), top = rows[0]?.[0] === me && rows.length > 1; endStars(); if (rows.length > 1) board('Stars caught', rows.map(([p, n]) => [p.name, n]));
  if (mine) { const prize = mine + (top ? 10 : 0); earn(prize); act('cheer'); toast(`${mine} ${mine === 1 ? 'star' : 'stars'}! ${prize} ${prize === 1 ? 'coin' : 'coins'}${top ? ', with 10 for coming first' : ''}.`, 4500); }
}

/* ---------- the shops, and the bag with what you own ---------- */
// the nearest way to a from which nothing stands between you and the camera
const view = a => { for (const k of [0, .3, -.3, .6, -.6, .95, -.95, 1.4, -1.4, 2, -2, 2.6, -2.6, 3.14]) if ([1.6, 2.6, 3.6, 4.6, 5.4].every(d => clear(me.x + Math.sin(a + k) * d, me.z + Math.cos(a + k) * d, d > 2 ? .85 : .5))) return a + k; return a; };
const shop = { open: false, id: '', pick: null,
  show(id) { if (race || busy()) return; this.open = me.show = true; this.id = id; this.pick = null; $('shop').hidden = false; document.body.classList.add('shopping'); this.draw(); $('leave').focus({ preventScroll: true }); me.vx = me.vz = 0; me.act = null; turn(view(id === 'bag' ? me.r : Math.atan2(-me.x, -me.z))); tone(76, 0, .15, .07, 'triangle'); tone(81, .06, .25, .07, 'triangle'); },
  close() { if (!this.open) return; this.open = me.show = false; $('shop').hidden = true; document.body.classList.remove('shopping'); wearNow(bag.wear); $('view').focus({ preventScroll: true }); },
  list() { return GOODS.filter(g => this.id === 'bag' ? bag.own.includes(g.id) : g.stall === this.id); },
  draw() {
    const list = this.list(); $('shopname').textContent = this.id === 'bag' ? 'Your bag' : STALLS[this.id]; $('shopcoins').textContent = bag.coins;
    $('goods').replaceChildren(...list.map(g => { const b = el('button'), own = bag.own.includes(g.id), on = bag.wear[g.slot] === g.id, im = el('img'); im.src = things.picture(g.id); im.alt = ''; b.append(im, el('b', '', g.name), el('i', own ? 'own' : 'cost', on ? (g.slot === 'pet' ? 'With you' : g.slot === 'hand' ? 'Holding' : 'Wearing') : own ? 'Yours' : g.cost)); b.setAttribute('aria-pressed', this.pick === g); b.onclick = () => { this.pick = g; this.draw(); }; return b; }));
    if (!list.length) $('goods').append(el('p', '', 'Nothing in here yet. Pick up coins and visit a market stall.'));
    const g = this.pick, own = g && bag.own.includes(g.id), on = g && bag.wear[g.slot] === g.id, short = g && !own && g.cost - bag.coins;
    $('buy').hidden = !g; if (g) { $('buy').disabled = short > 0; $('buy').textContent = on ? (g.slot === 'pet' ? 'Send it home' : g.slot === 'hand' ? 'Put it away' : 'Take it off') : own ? (g.slot === 'pet' ? 'Bring it along' : g.slot === 'hand' ? 'Hold it' : 'Wear it') : short > 0 ? `${short} more ${short === 1 ? 'coin' : 'coins'} needed` : `Buy for ${g.cost} coins`; }
    wearNow(g ? { ...bag.wear, [g.slot]: g.id } : bag.wear);
    $('goods').querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
  },
  buy() {
    const g = this.pick; if (!g) return; const own = bag.own.includes(g.id);
    if (!own) { if (bag.coins < g.cost) return; bag.coins -= g.cost; bag.own.push(g.id); bag.wear[g.slot] = g.id; purse(); sp.emit(me.x, me.y + 1.2, me.z, 50, ['#ffd257', '#fff3c4', '#ff8fb0'], 2.6, 1, 2); [79, 83, 86, 91].forEach((m, i) => tone(m, i * .07, .4, .1, 'triangle')); me.act = ['cheer', now]; }
    else { bag.wear[g.slot] = bag.wear[g.slot] === g.id ? undefined : g.id; tone(76, 0, .15, .08, 'triangle'); if (!bag.wear[g.slot]) this.pick = null; }
    keep(); this.draw(); share();
  },
};
function wearNow(wear) { me.wear = { ...wear }; if (me.elf) things.dress(me); }
let toldAt = 0; const share = () => { toldAt = performance.now(); news('wear', packWear(bag.wear)); };
// someone new does not know what we are wearing yet; not everybody answers in the same moment
let shareT = 0; const reshare = () => { clearTimeout(shareT); shareT = setTimeout(share, 150 + Math.random() * 900); };
$('leave').onclick = () => shop.close(); $('buy').onclick = () => shop.buy(); $('bag').onclick = () => shop.open ? shop.close() : shop.show('bag'); $('snowball').onclick = () => { throwBall(); $('view').focus({ preventScroll: true }); };
$('near').onclick = () => { doNear(); $('view').focus({ preventScroll: true }); }; $('quit').onclick = () => { race = null; if (stars) stars.out = true; };

/* ---------- the button for whatever is next to you, and the score ---------- */
let offer = null;
function doNear() { if (offer && !shop.open) offer.go(); }
function hud(show) {
  if (invite && (invite.left < .6 || race)) invite = null;
  offer = !show || shop.open || race ? null : invite ? { ask: `Join ${invite.name}'s race`, go: () => line(invite.left, invite.name) } : places.find(p => Math.hypot(p.x - me.x, p.z - me.z) < p.reach && !stars) || null;
  const text = offer ? offer.ask : ''; if ($('near').textContent !== text) $('near').textContent = text; $('near').hidden = !text;
  let g = ''; if (show && race) g = race.wait ? (Math.ceil(-race.t) > 3 ? `Race in ${Math.ceil(-race.t)}. Waiting for others` : `${Math.max(1, Math.ceil(-race.t))}`) : `${race.t.toFixed(1)} s   Ring ${race.gate} of ${GATES.length - 1}`;
  else if (show && stars && !stars.out) g = `Stars ${stars.score.get(me) || 0}` + [...stars.score].filter(([p]) => p !== me).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([p, n]) => `   ${p.name} ${n}`).join('');
  if ($('score').textContent !== g) $('score').textContent = g; $('game').hidden = !g; $('game').className = race?.wait && race.t > -3 ? 'big' : ''; $('quit').hidden = !race; if (!show || now > boardT) $('board').hidden = true;
}

/* ---------- news from the others ---------- */
function hear(p, n) {
  const kind = n >> 12, v = n & 4095;
  if (kind === NEWS.throw) { if (!busy()) fly(p, v); }
  else if (kind === NEWS.wear) { p.wear = readWear(v); things.dress(p); }
  else if (kind === NEWS.race) { if (!race && !busy()) { results = []; invite = { name: p.name, left: 8 }; toast(p.name + ' is starting a race!', 3000); tone(76, 0, .2, .1, 'triangle'); tone(83, .1, .3, .1, 'triangle'); } }
  else if (kind === NEWS.time) { if (busy()) return; if (!race && now > boardT + 60) results = []; results.push([p.name, v / 10]); showResults(); }
  else if (kind === NEWS.stars) shower(v, p);
  else if (kind === NEWS.caught) take(v, p);
}
// film: the midnight show has the screen. Everything here steps aside for it.
function step(t, dt, film) {
  now = t; if (invite) invite.left -= dt; const show = inside() && !film;
  if (busy()) { shop.close(); race = null; invite = null; endStars(); }
  coinStep(dt, !film); presentStep(dt, show); ballStep(dt); raceStep(dt); starStep(dt); hud(show && !busy()); props.visible = !film;
  for (const p of places) { p.s.position.y = p.y + Math.sin(t * 1.8 + p.x) * .05; const d = Math.hypot(p.x - me.x, p.z - me.z); p.s.material.opacity = clamp((d - 1.2) / 1.5, .25, 1) * clamp((p.s.position.distanceTo(world.cam.position) - 3) / 3, 0, 1); }
}
wearNow(bag.wear); purse();
return { step, hear, reshare, share, throwBall, doNear, shop, bag, earn, frozen: () => shop.open || !!race?.wait, shopping: () => shop.open, state: () => ({ race, stars, hidden, coinAt, balls, invite, places, GATES }) };
}
