// The stage that rises out of the snow for the last minute of the year, with Santa, Mrs. Claus and the host on it.
'use strict';
function makeStage(world, show) {
const { T, sc, cam, glow, merge, P, box3, cyl, mood, solid, ground } = world, TAU = Math.PI * 2, V = (x, y, z) => new T.Vector3(x, y, z), C = c => new T.Color(c);
const RISE = -73, ENTER = -37.2, OFF = 76, Z = 6.6, FLOOR = .95, GOLD = '#ffc94d', BLACK = '#17121f';
const clamp = x => Math.min(1, Math.max(0, x)), ease = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, spring = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(2, -9 * x) * Math.cos(x * 10);

/* ---------- the stage: black steps edged in gold, with a half sunburst behind ---------- */
const stage = new T.Group(); stage.position.set(0, -3.5, Z); stage.visible = false; sc.add(stage);
{ const parts = [], lit = []; // lit parts glow by themselves
  for (const [r, y, h] of [[2.75, .16, .32], [2.5, .48, .32], [2.25, .8, .3]]) { parts.push(P(cyl, BLACK, [0, y, 0], [0, 0, 0], [r, h, r * .72])); lit.push(P(cyl, '#ffb23e', [0, y + h / 2 - .02, 0], [0, 0, 0], [r + .02, .035, r * .72 + .02])); }
  parts.push(P(cyl, '#241b30', [0, FLOOR - .01, 0], [0, 0, 0], [2.2, .03, 2.2 * .72]));
  for (let i = 0; i < 21; i++) { const a = (i / 20 - .5) * 2.75, x = Math.sin(a), z = Math.cos(a) * .72; lit.push(P(box3, '#ffb23e', [x * 2.77, .16, z * 2.77], [0, a, 0], [.035, .2, .03]), P(world.lo, '#fff0c8', [x * 2.62, .37, z * 2.62], [0, 0, 0], [.055, .055, .055])); }
  for (let i = 0; i < 17; i++) { const a = (i / 16 - .5) * Math.PI, long = i % 2 ? 1.75 : 2.35, mid = long / 2 + .35; parts.push(P(box3, i % 2 ? '#8a5a12' : GOLD, [Math.sin(a) * mid, FLOOR + Math.cos(a) * mid, -1.32], [0, 0, -a], [i % 2 ? .1 : .16, long, .06])); lit.push(P(world.lo, '#fff0c8', [Math.sin(a) * (long + .42), FLOOR + Math.cos(a) * (long + .42), -1.3], [0, 0, 0], [.07, .07, .07])); if (i % 2 === 0) lit.push(P(box3, '#ff9c22', [Math.sin(a) * mid, FLOOR + Math.cos(a) * mid, -1.28], [0, 0, -a], [.035, long * .92, .03])); }
  for (const [r, w] of [[.62, .1], [1.3, .05]]) for (let i = 0; i < 24; i++) { const a = ((i + .5) / 24 - .5) * Math.PI; parts.push(P(box3, GOLD, [Math.sin(a) * r, FLOOR + Math.cos(a) * r, -1.27], [0, 0, -a], [r * .135, w, .08])); }
  stage.add(new T.Mesh(merge(parts), new T.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .38 }))); stage.lit = new T.Mesh(merge(lit), new T.MeshBasicMaterial({ vertexColors: true })); stage.add(stage.lit); }
const lift = new T.Group(); lift.add(new T.Mesh(merge([P(cyl, GOLD, [0, -.05, 0], [0, 0, 0], [.62, .1, .62]), P(cyl, BLACK, [0, -.6, 0], [0, 0, 0], [.56, 1, .56])]), new T.MeshStandardMaterial({ vertexColors: true, metalness: .4, roughness: .35 }))); lift.visible = false; stage.add(lift);

/* ---------- spotlights and the light thrown off the sequins ---------- */
const coneG = new T.CylinderGeometry(.12, 1, 1, 32, 1, true).translate(0, -.5, 0), coneM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { on: { value: 0 } }, vertexShader: 'varying float h;varying vec3 n,v;void main(){h=uv.y;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*vec3(position.x,0.,position.z));v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform float on;varying float h;varying vec3 n,v;void main(){gl_FragColor=vec4(vec3(1.,.86,.6)*pow(abs(dot(normalize(n),v)),2.)*(.12+h*.5)*on,1.);}' });
const spots = [-1, 1].map(s => { const c = new T.Mesh(coneG, coneM); c.position.set(s * 6.5, 11, Z + 5); c.visible = false; c.at = V(s * 1.1, 1, Z); sc.add(c); return c; }), DOWN = V(0, -1, 0), way = V();
const pool = glow('#ffd58a', 1, .5); pool.visible = false; sc.add(pool);
const NG = 70, dotE = document.createElement('canvas'); dotE.width = dotE.height = 32; { const x = dotE.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.6, '#ffe0a0'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
const dots = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(dotE), color: C('#ffd27a').multiplyScalar(1.6), transparent: true, blending: T.AdditiveBlending, depthWrite: false }), NG), dm = new T.Matrix4(), dq = new T.Quaternion(), dv = V(), ds = V(); dots.frustumCulled = false; dots.visible = false; dots.renderOrder = 6; sc.add(dots);
const glints = [...Array(16)].map((_, i) => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'); x.globalCompositeOperation = 'lighter'; for (const [w, h] of [[32, 3], [3, 32]]) { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#ffe6b0'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.beginPath(); x.ellipse(32, 32, w, h, 0, 0, 7); x.fill(); } const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(e), transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.seed = i * 1.7; s.visible = false; lift.add(s); return s; });

/* ---------- the people on it ---------- */
const who = {}; let asked = false;
function load() {
  if (asked) return; asked = true;
  const fail = () => setTimeout(() => { asked = false; }, 5000);
  if (!who.host) world.figure('host', 'art/').then(f => { who.host = f; f.position.set(0, 0, 0); f.scale.setScalar(1.35); lift.add(f); }, fail);
  if (!who.mrs) world.figure('mrs', 'art/').then(f => { who.mrs = f; f.position.set(1.32, FLOOR, .1); f.rotation.y = -.18; f.scale.setScalar(1.28); f.legs.forEach(l => l.visible = false); stage.add(f); }, fail);
  if (!who.santa) world.santa('art/').then(f => { who.santa = f; f.position.set(-1.32, FLOOR, .1); f.rotation.y = .18; stage.add(f); }, fail);
}

let line = null, entered = false, hits = [], done = false;
const speaking = s => SPEECH.find(l => -l.at <= s && s < -l.at + l.len) || null;
// mouth: whether the person speaking has their mouth open, when there is a recording to follow
function step(t, dt, s, mouth) {
  const on = s !== null && s > RISE - 1 && s < OFF; stage.visible = on; if (s !== null && s > -200) load();
  if (!on) { if (!done) { done = true; world.strings[5].visible = true; for (const o of [pool, dots, lift, ...spots]) o.visible = false; if (solid.stage) solid.stage[2] = 0; entered = false; hits = []; } return { line: null }; }
  done = false; world.strings[5].visible = false; // this string of lights would hang in front of their faces
  const gain = 1 / Math.max(.15, mood.dim), up = ease(RISE, RISE + 3.2, s) * (1 - ease(OFF - 4, OFF, s)); stage.position.y = -3.6 * (1 - up);
  // nobody gets stuck: people are eased out of the way as it comes up
  if (!solid.stage) solid.push(solid.stage = [0, Z, 0]); solid.stage[2] = 2.5 * up;
  stage.lit.material.color.setScalar((.8 + .35 * Math.sin(t * 9) * (s > ENTER && s < -28 ? 1 : .2)) * Math.min(3.2, gain));
  line = speaking(s);
  for (const k of ['santa', 'mrs']) if (who[k]) { const talk = line?.who === k, look = line ? (line.who === 'host' ? 1 : talk ? 0 : .8) : 0; who[k].act(t, dt, { talk, open: talk ? mouth : undefined, look: (k === 'santa' ? 1 : -1) * look * .5, up: s > -29 && s < 40, cheer: s > 0 && s < 30, clap: s > ENTER && s < ENTER + 3, point: k === 'santa' && s > ENTER - 2.2 && s < ENTER + .8 }); who[k].tint(Math.min(3, gain) * (s < 0 ? .95 : .85)); }
  // the host shoots up out of the floor with a spin
  const h = who.host, e = s - ENTER; lift.visible = e > 0 && !!h; if (e > 0 && !entered) { entered = true; if (e < 1) entrance(); }
  while (hits.length && s >= hits[0][0]) hits.shift()[1]();
  if (h) { const k = spring(clamp(e / 2.2)); lift.position.set(0, FLOOR - 3.4 + k * 3.85 * up, .35); h.act(t, dt, { talk: line?.who === 'host', open: line?.who === 'host' ? mouth : undefined, spin: (1 - ease(0, 1.5, e)) * TAU * 2, toast: s > -32.5 && s < -26 || s > 0 && s < 12, up: s > -28.5 && s < 40, cheer: s > 0, bow: ease(1.5, 1.8, e) * (1 - ease(2, 2.4, e)) }); h.tint(Math.min(3, gain) * .86);
    glints.forEach(g => { const c = Math.floor(t * 1.9 + g.seed), u = (t * 1.9 + g.seed) % 1, q = n => { const x = Math.sin(c * 12.9 + g.seed * 78.2 + n * 37.7) * 43758.5; return x - Math.floor(x); }; g.visible = !calm; const hat = q(3) < .45; g.position.set((q(0) - .5) * (hat ? .5 : .55), hat ? 1.72 + q(1) * .42 : .45 + q(1) * .55, .32); g.scale.setScalar(Math.sin(u * Math.PI) ** 3 * (.14 + q(2) * .3)); g.material.color.setScalar(Math.min(3, gain) * 1.3); }); }
  // spots sweep about, then snap to whoever has the floor
  const hush = s < 0 ? ease(RISE + 1, RISE + 3, s) * (1 - ease(-27, -22, s)) : 0; coneM.uniforms.on.value = hush * gain * .2; pool.visible = hush > .01; pool.material.opacity = hush * .22; pool.material.color.set('#ffcf80').multiplyScalar(gain * .7);
  const x = s > ENTER - 3 && s < ENTER ? Math.sin(t * 5) * 3 : s >= ENTER || !line ? 0 : line.who === 'santa' ? -1.32 : 1.32;
  spots.forEach((c, i) => { c.visible = hush > .01; c.at.x += ((s > ENTER - 3 && s < ENTER ? Math.sin(t * 5 + i * 2.4) * 3.5 : x) - c.at.x) * Math.min(1, dt * (s > ENTER ? 14 : 4)); way.copy(c.at).sub(c.position); const l = way.length(); c.quaternion.setFromUnitVectors(DOWN, way.divideScalar(l)); c.scale.set(1.15, l, 1.15); }); pool.position.set((spots[0].at.x + spots[1].at.x) / 2, FLOOR + 1, Z - .4); pool.scale.set(4.6, 4.6, 1);
  // little squares of gold light turning slowly over the snow, thrown by the sequins
  const throwing = e > .6 && h ? clamp(e - .6) * (s < 0 ? 1 : .6) * (1 - ease(OFF - 8, OFF - 4, s)) : 0; dots.visible = throwing > .01; if (dots.visible) { dots.material.color.set('#ffd27a').multiplyScalar(throwing * Math.min(4, gain) * .9); for (let i = 0; i < NG; i++) { const a = i * 2.39996 + t * (calm ? .03 : .22), d = 2.9 + (i * 37 % NG) / NG * 11, X = Math.sin(a) * d, W = Z + Math.cos(a) * d; const w = .16 + (i * 13 % 7) * .03; dv.set(X, ground(X, W) + .1, W); if (Math.hypot(X, W) < 3.8) dv.y = -5; dm.compose(dv, dq.setFromAxisAngle(ds.set(0, 1, 0), a), ds.set(w, 1, w * (1 + d * .09))); dots.setMatrixAt(i, dm); } dots.instanceMatrix.needsUpdate = true; }
  return { line };
}
function entrance() {
  mood.flash = calm ? .2 : 1; mood.colour.set('#ffcf80'); const s0 = ENTER, jet = () => { for (const x of [-3.2, -2.4, 2.4, 3.2]) show.comet(x, Z - .6, x * .5, 13, -.5, '#ffb52b', 1.4); };
  jet(); [[0, 'fan', 0, 13, -3, 1.35], [.25, 'fan', -6, 11, -2, .95], [.25, 'fan', 6, 11, -2, .95], [.8, 'willow', 0, 17, -5, 1.1], [1.3, 'crackle', -4, 14, -4, .8], [1.3, 'crackle', 4, 14, -4, .8]].forEach(([d, k, x, y, z, q], i) => hits.push([s0 + .12 + d, () => show.burst(k, x, y, z, i * 991, q)])); hits.push([s0 + .7, jet], [s0 + 1.5, jet]); hits.sort((a, b) => a[0] - b[0]);
}
return { step, load, reset() { entered = false; hits = []; } };
}
