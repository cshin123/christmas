// The big things in the sky: layered fireworks, the crystal ball and its tower, searchlights, the shockwave and confetti.
// The look is 1920s art deco: gold, champagne and black, with a little emerald and ruby.
// Fireworks are worked out on the graphics chip from where and when each spark began, so thousands cost the phone almost nothing.
'use strict';
function makeSpectacle(world) {
const { T, sc, cam, small, glow, merge, P, box3, cyl, mood } = world, TAU = Math.PI * 2, C = c => new T.Color(c), V = (x, y, z) => new T.Vector3(x, y, z);
const quietEyes = calm, dice = n => () => (n = (n * 16807 + 11) % 2147483647) / 2147483647;
let time = 0;

/* ---------- sparks ---------- */
const N = small ? 40000 : 60000, geo = new T.BufferGeometry(), arr = {}, SIZES = { position: 3, vel: 3, c1: 3, c2: 3, dat: 4, ext: 3 };
for (const k in SIZES) { arr[k] = new Float32Array(N * SIZES[k]); geo.setAttribute(k, new T.BufferAttribute(arr[k], SIZES[k]).setUsage(T.DynamicDrawUsage)); }
arr.dat.fill(-99); geo.attributes.dat.onUpload(() => { lo = N; hi = 0; }); // only the new sparks are sent to the graphics chip
const sparkM = new T.ShaderMaterial({
  transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { now: { value: 0 }, px: { value: 500 }, gain: { value: 1 } },
  vertexShader: `attribute vec3 vel,c1,c2,ext;attribute vec4 dat;uniform float now,px,gain;varying vec3 col;
  void main(){float t=now-dat.x,q=t-ext.x,life=dat.y,u=t/life;gl_Position=vec4(0.,0.,-9.,1.);gl_PointSize=0.;col=vec3(0.);
   if(q>0.&&u<1.&&u>=0.){float k=dat.z,e=(1.-exp(-k*q))/k;vec3 p=position+vel*e;p.y-=dat.w*(q-e)/k;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;
    float tail=1.-ext.x/max(ext.y,.001)*.93,f=pow(1.-u,1.25)*tail,h=fract(sin(dot(position.xz+vel.xy,vec2(12.9,78.2))+ext.x*9.)*43758.5);
    float tw=ext.z>1.5?step(.45,fract(h*7.+now*(9.+h*8.)))*smoothstep(.12,.4,u)*2.2+smoothstep(.3,.0,u)*.45:1.;
    col=mix(c1,c2,smoothstep(.18,.6,u))*(f*1.25+.05*tail)*tw*gain*(1.+2.5*exp(-t*8.));gl_PointSize=clamp(px*(ext.z>1.5?.34:.40)*(.4+.6*tail)*(.55+.45*f)/-m.z,1.6,64.);}}`,
  fragmentShader: 'varying vec3 col;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,d);gl_FragColor=vec4(col*a*a,1.);}',
});
const cloud = new T.Points(geo, sparkM); cloud.frustumCulled = false; cloud.renderOrder = 8; sc.add(cloud);
let head = 0, lo = N, hi = 0, latest = 0;
function spark(x, y, z, vx, vy, vz, a, b, life, drag, grav, lag, span, kind, wait = 0) {
  const i = head; head = (head + 1) % N; lo = Math.min(lo, i); hi = Math.max(hi, i + 1);
  arr.position.set([x, y, z], i * 3); arr.vel.set([vx, vy, vz], i * 3); arr.c1.set([a.r, a.g, a.b], i * 3); arr.c2.set([b.r, b.g, b.b], i * 3);
  arr.dat.set([time + wait, life, drag, grav], i * 4); arr.ext.set([lag, span, kind], i * 3); latest = Math.max(latest, time + wait + life);
}
// one star with a tail of `tail` sparks behind it
function star(x, y, z, vx, vy, vz, a, b, life, drag, grav, tail, span, kind, wait) { for (let j = 0; j < tail; j++) spark(x, y, z, vx, vy, vz, a, b, life, drag, grav, tail > 1 ? j / (tail - 1) * span : 0, span, kind, wait); }

const HUES = ['#ffa51f', '#ff1238', '#ffd890', '#00d890', '#ff9a1a', '#ff2a50', '#ffc050', '#10c8a0'], bright = (c, k = 3) => C(c).multiplyScalar(k), GOLD = bright('#ffb347', 2.6), WHITE = bright('#fff3da', 2.6);
const lean = quietEyes ? .45 : small ? .75 : 1;
const shells = {
  peony(x, y, z, d, s, w) { const a = bright(HUES[d() * 8 | 0], 1.9), b = bright(HUES[d() * 8 | 0], 1.5), n = 92 * lean | 0; ball(n, d, (X, Y, Z) => star(x, y, z, X * 11 * s, Y * 11 * s, Z * 11 * s, a, b, 2 + d() * .4, 1.7, 2.5, 9, .26, 1, w)); ball(n * .4 | 0, d, (X, Y, Z) => star(x, y, z, X * 5 * s, Y * 5 * s, Z * 5 * s, GOLD, a, 1.5, 1.8, 2.4, 4, .2, 1, w)); },
  willow(x, y, z, d, s, w) { const n = 74 * lean | 0; ball(n, d, (X, Y, Z) => star(x, y, z, X * 9.5 * s, Y * 8 * s + 1.6, Z * 9.5 * s, GOLD, bright('#ff7a1c', 1.5), 3.7 + d() * .5, 1.25, 3.1, 19, .8, 1, w)); },
  crackle(x, y, z, d, s, w) { const n = 260 * lean | 0; ball(n, d, (X, Y, Z) => { const q = 12 * s * (.35 + d() * .65); spark(x, y, z, X * q, Y * q, Z * q, GOLD, WHITE, 2 + d() * .8, 2.3, 1.7, 0, 1, 2, w); }); },
  ring(x, y, z, d, s, w) { const a = bright(HUES[d() * 6 | 0], 2), n = 60 * lean | 0, m = new T.Euler(d() * 1.2 - .6, d() * TAU, d() * 1.2 - .6), v = V(); for (let i = 0; i < n; i++) { const k = i / n * TAU; v.set(Math.cos(k) * 12 * s, 0, Math.sin(k) * 12 * s).applyEuler(m); star(x, y, z, v.x, v.y, v.z, a, a, 2, 1.8, 2, 7, .22, 1, w); } ball(34 * lean | 0, d, (X, Y, Z) => star(x, y, z, X * 5.5 * s, Y * 5.5 * s, Z * 5.5 * s, GOLD, GOLD, 1.6, 1.8, 2.2, 4, .2, 1, w)); },
  palm(x, y, z, d, s, w) { const a = bright(HUES[1 + (d() * 4 | 0)], 2.6), n = 15; for (let i = 0; i < n; i++) { const k = i / n * TAU + d() * .2, up = .25 + d() * .75; for (let q = 0; q < 3; q++) star(x, y, z, Math.cos(k) * 9 * s + d() * .5, up * 9 * s, Math.sin(k) * 9 * s + d() * .5, GOLD, a, 2.7, 1.35, 3.6, 15, .6, 1, w); } },
  // a deco sunburst: straight rays in a half circle, turned to face whoever is watching
  fan(x, y, z, d, s, w) { const yaw = Math.atan2(cam.position.x - x, cam.position.z - z), cx = Math.cos(yaw), sx = -Math.sin(yaw), n = 25; for (let i = 0; i < n; i++) { const k = i / (n - 1) * Math.PI, long = i % 2 ? 8.5 : 13, c = i % 2 ? WHITE : GOLD, X = Math.cos(k) * long * s, Y = Math.sin(k) * long * s; star(x, y, z, X * cx, Y, X * sx, c, GOLD, 2.3, 1.7, .35, 18, .7, 1, w); if (i % 2 === 0) spark(x, y, z, X * cx * 1.06, Y * 1.06, X * sx * 1.06, bright('#fff', 4), GOLD, 2.6, 1.7, .35, 0, 1, 2, w); } },
  heart(x, y, z, d, s, w) { const a = bright('#ff1440', 2.2), n = 84 * lean | 0, yaw = Math.atan2(cam.position.x - x, cam.position.z - z), cx = Math.cos(yaw), sx = -Math.sin(yaw); for (let i = 0; i < n; i++) { const k = i / n * TAU, X = 16 * Math.sin(k) ** 3 / 16, Y = (13 * Math.cos(k) - 5 * Math.cos(2 * k) - 2 * Math.cos(3 * k) - Math.cos(4 * k)) / 16, q = 10.5 * s; star(x, y, z, X * q * cx, Y * q + 1, X * q * sx, a, bright('#ff4d78', 1.6), 2.2, 1.7, 1.2, 6, .22, 1, w); } },
};
function ball(n, d, f) { for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.39996 + d() * .3, k = .92 + d() * .12; f(Math.cos(a) * q * k, y * k, Math.sin(a) * q * k); } }

/* ---------- launching ---------- */
const due = []; let onBang = () => {};
function burst(kind, x, y, z, n, size = 1) { shells[kind](x, y, z, dice(n + 3), size, 0); mood.flash = Math.max(mood.flash, quietEyes ? .15 : .55 * size); mood.colour.set(kind === 'willow' || kind === 'crackle' ? '#ffc56b' : HUES[(n >>> 3) % 8]); onBang(x, z, size); }
// a rocket that climbs for `rise` seconds and then opens
function launch(kind, x, z, tx, ty, tz, n, size = 1, rise = .95) {
  const k = .9, e = (1 - Math.exp(-k * rise)) / k, y0 = 1.2; for (let q = 0; q < 3; q++) star(x, y0, z, (tx - x) / e, (ty - y0) / e, (tz - z) / e, GOLD, bright('#ff7a1c', 1.2), rise * 1.02, k, 0, 16, .3, 1, q * .006);
  due.push([time + rise, () => burst(kind, tx, ty, tz, n, size)]);
}
function comet(x, z, vx, vy, vz, c, life = 1.7) { star(x, .8, z, vx, vy, vz, bright(c, 3), GOLD, life, .55, 7, 18, .42, 1); star(x, .8, z, vx, vy, vz, WHITE, bright(c), life, .55, 7, 8, .1, 1); }
// the one people set off themselves: it flies off the way the elf is facing, so it opens in view
function firework(x, z, r, n) { const d = dice(n + 1); d(); const kinds = ['peony', 'willow', 'ring', 'palm', 'fan', 'heart', 'crackle']; launch(kinds[d() * 7 | 0], x, z, x + Math.sin(r) * 9 + (d() - .5) * 6, 11 + d() * 3.5, z + Math.cos(r) * 9 + (d() - .5) * 6, n, .62 + d() * .2); }

/* ---------- the ball: a crystal globe of 1,280 lit facets ---------- */
const TOP = 21, REST = 11.2, SIZE = 1.75;
const ballG = new T.IcosahedronGeometry(1, 7).toNonIndexed(), nTri = ballG.attributes.position.count / 3, mid = new Float32Array(nTri * 9), bar = new Float32Array(nTri * 9);
for (let i = 0; i < nTri; i++) { const p = ballG.attributes.position.array, m = [0, 1, 2].map(a => (p[i * 9 + a] + p[i * 9 + 3 + a] + p[i * 9 + 6 + a]) / 3); for (let q = 0; q < 3; q++) { mid.set(m, i * 9 + q * 3); bar[i * 9 + q * 4] = 1; } }
ballG.setAttribute('mid', new T.BufferAttribute(mid, 3)); ballG.setAttribute('bar', new T.BufferAttribute(bar, 3));
const ballM = new T.ShaderMaterial({
  uniforms: { now: { value: 0 }, mode: { value: 0 }, beat: { value: 0 }, gain: { value: 1 } },
  vertexShader: 'attribute vec3 mid,bar;varying vec3 m,b,n,v;void main(){m=normalize(mid);b=bar;n=normalize(mat3(modelMatrix)*mid);vec4 w=modelMatrix*vec4(position,1.);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}',
  // mode 0: resting shimmer, 1: dropping, 2: midnight gold
  fragmentShader: `uniform float now,mode,beat,gain;varying vec3 m,b,n,v;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
  void main(){float r=h(floor(m*60.)),f=max(dot(n,v),0.),a=atan(m.z,m.x),lat=asin(clamp(m.y,-1.,1.));
   vec3 ice=mix(vec3(.5,.2,.035),vec3(1.35,.95,.5),.5+.5*sin(a*8.)*sin(lat*10.-now*1.6));
   float ray=step(.5,fract(a*12./6.2832+.5*step(0.,sin(lat*8.-now*3.)))),band=smoothstep(.55,.95,sin(lat*7.+now*4.));vec3 drop=mix(vec3(.20,.065,.008),vec3(1.05,.52,.11),ray);drop=mix(drop,vec3(1.25,1.02,.66),band*.8);
   float burst=.5+.5*sin(lat*22.-now*11.);vec3 gold=mix(vec3(.7,.24,.03),vec3(1.35,.92,.4),burst);
   vec3 c=mode<1.?mix(ice*.6,drop,mode):mix(drop,gold,mode-1.);
   float tw=pow(.5+.5*sin(now*(3.+r*7.)+r*40.),12.);c*=.45+.6*r;c+=vec3(2.,1.8,1.5)*tw*(.7+mode*.35);c*=1.+beat*1.5;
   float e=min(b.x,min(b.y,b.z)),w=fwidth(e);c*=mix(.12,1.,smoothstep(.02,.02+w*1.6+.03,e));
   vec3 q=reflect(-v,n);float gl=pow(max(dot(q,normalize(vec3(.4,.8,.45))),0.),26.)+pow(max(dot(q,normalize(vec3(-.7,.3,.5))),0.),40.);c+=vec3(2.2,2.,1.7)*gl*1.6;c+=vec3(1.2,.7,.25)*pow(1.-f,3.)*1.3;
   gl_FragColor=vec4(c*gain,1.);}`,
});
const orb = new T.Mesh(ballG, ballM); orb.scale.setScalar(SIZE); sc.add(orb);
const aura = glow('#ffc870', 9, .5), flare = glow('#ffffff', 5, 0); sc.add(aura, flare);
// the tower, with a strip of light down each side that fills as the ball comes down
const tower = new T.Group(); { const parts = []; const H0 = 8.8, H1 = 24;
  for (const [x, z] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) parts.push(P(box3, '#e0a840', [x, (H0 + H1) / 2, z], [0, 0, 0], [.055, H1 - H0, .055]));
  for (let y = H0; y < H1; y += .8) { parts.push(P(box3, '#a87828', [0, y, .2], [0, 0, .98], [.6, .035, .035]), P(box3, '#a87828', [0, y, -.2], [0, 0, -.98], [.6, .035, .035]), P(box3, '#a87828', [.2, y, 0], [.98, 0, 0], [.035, .035, .6]), P(box3, '#a87828', [-.2, y, 0], [-.98, 0, 0], [.035, .035, .6])); }
  parts.push(P(cyl, '#dbe6ff', [0, H1 + 1, 0], [0, 0, 0], [.03, 2, .03]), P(cyl, '#ffc94d', [0, H1, 0], [0, 0, 0], [.42, .12, .42]), P(cyl, '#ffc94d', [0, REST - SIZE - .02, 0], [0, 0, 0], [.75, .14, .75]));
  // the stepped crown that catches the ball, and a sunburst spire on top
  for (let i = 0; i < 3; i++) parts.push(P(cyl, i % 2 ? '#1a1420' : '#ffc94d', [0, REST - SIZE - .16 - i * .16, 0], [0, 0, 0], [1.05 - i * .24, .15, 1.05 - i * .24]), P(cyl, i % 2 ? '#1a1420' : '#ffc94d', [0, H1 + .12 + i * .12, 0], [0, 0, 0], [.36 - i * .08, .12, .36 - i * .08]));
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.7, l = i % 2 ? .8 : 1.25; for (const f of [0, 1]) parts.push(P(box3, '#ffc94d', f ? [0, H1 + .5 + Math.cos(a) * l / 2, Math.sin(a) * l / 2] : [Math.sin(a) * l / 2, H1 + .5 + Math.cos(a) * l / 2, 0], f ? [a, 0, 0] : [0, 0, -a], [.05, l, .05])); }
  tower.add(new T.Mesh(merge(parts), new T.MeshLambertMaterial({ vertexColors: true })));
}
const stripM = new T.ShaderMaterial({ uniforms: { y: { value: TOP }, now: { value: 0 }, gain: { value: 1 }, on: { value: .25 } }, vertexShader: 'varying float h;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);h=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform float y,now,gain,on;varying float h;void main(){float a=step(y,h);vec3 c=mix(vec3(.12,.07,.03),mix(vec3(1.8,1.5,1.),vec3(2.2,1.1,.3),smoothstep(24.,9.,h)),a);c*=.7+.5*step(.5,fract(h*2.5-now*3.));gl_FragColor=vec4(c*on*gain,1.);}' });
const strips = new T.InstancedMesh(box3, stripM, 4), m4 = new T.Matrix4(); [[0, .235], [0, -.235], [.235, 0], [-.235, 0]].forEach(([x, z], i) => strips.setMatrixAt(i, m4.compose(V(x, 16.4, z), new T.Quaternion(), V(x ? .03 : .13, 15.4, z ? .03 : .13)))); strips.frustumCulled = false; tower.add(strips); sc.add(tower);

/* ---------- searchlights ---------- */
const beamG = new T.CylinderGeometry(1.7, .16, 1, 28, 1, true).translate(0, .5, 0), beamM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: C('#9cc4ff') }, on: { value: 0 } },
  vertexShader: 'varying float h;varying vec3 n,v;void main(){h=position.y;vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*vec3(position.x,0.,position.z));v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform vec3 c;uniform float on;varying float h;varying vec3 n,v;void main(){float e=pow(abs(dot(normalize(n),v)),2.2);gl_FragColor=vec4(c*e*pow(1.-h,1.6)*on,1.);}' });
const beams = [...Array(8)].map((_, i) => { const a = (i + .5) / 8 * TAU, b = new T.Mesh(beamG, beamM); b.position.set(Math.sin(a) * 19, 1.5, Math.cos(a) * 19); b.scale.set(1, 46, 1); b.visible = false; b.a = a; b.aim = V(0, 1, 0); b.frustumCulled = false; sc.add(b); return b; });

/* ---------- the great gold sunburst that opens behind the ball ---------- */
const decoE = document.createElement('canvas'); decoE.width = decoE.height = 1024; { const x = decoE.getContext('2d'), G = 'rgb(255,196,96)'; x.translate(512, 512); x.strokeStyle = x.fillStyle = G;
  const n = 48; for (let i = 0; i < n; i++) { const a = i / n * TAU, long = i % 4 === 0 ? 500 : i % 2 ? 330 : 420, w = i % 4 === 0 ? .022 : .012, g = x.createRadialGradient(0, 0, 90, 0, 0, long); g.addColorStop(0, 'rgba(255,214,140,.95)'); g.addColorStop(1, 'rgba(255,170,60,.12)'); x.fillStyle = g; x.beginPath(); x.moveTo(Math.cos(a - w) * 100, Math.sin(a - w) * 100); x.lineTo(Math.cos(a - w) * long, Math.sin(a - w) * long); x.lineTo(Math.cos(a) * (long + 12), Math.sin(a) * (long + 12)); x.lineTo(Math.cos(a + w) * long, Math.sin(a + w) * long); x.lineTo(Math.cos(a + w) * 100, Math.sin(a + w) * 100); x.fill(); }
  // rings of overlapping scallops, like the top of a 1920s skyscraper
  for (const [q, m, k] of [[190, 16, .75], [285, 24, .5], [390, 32, .3]]) { x.globalAlpha = k; for (let i = 0; i < m; i++) { const a = i / m * TAU, r = q * Math.PI / m; x.save(); x.rotate(a); x.translate(q, 0); for (const f of [1, .66, .34]) { x.lineWidth = 4 * f + 1; x.beginPath(); x.arc(0, 0, r * f, -Math.PI / 2, Math.PI / 2); x.stroke(); } x.restore(); } x.lineWidth = 3; x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); } }
const decoT = new T.CanvasTexture(decoE); decoT.colorSpace = T.SRGBColorSpace; decoT.anisotropy = 4;
const deco = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: decoT, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); deco.visible = false; deco.renderOrder = 5; sc.add(deco);

/* ---------- shockwave and confetti ---------- */
const waveM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { on: { value: 0 }, c: { value: C('#ffd48a') } }, vertexShader: 'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float on;uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c*pow(1.-h,2.6)*on,1.);}' });
const wave = new T.Mesh(new T.CylinderGeometry(1, 1, 1, 96, 1, true).translate(0, .5, 0), waveM); wave.visible = false; sc.add(wave);
const NC = quietEyes ? 200 : small ? 900 : 1500, cg = new T.BufferGeometry(); { const p = new Float32Array(NC * 3), c = new Float32Array(NC * 3), s = new Float32Array(NC); for (let i = 0; i < NC; i++) { p.set([R(-15, 15), R(0, 22), R(-15, 15)], i * 3); const k = C(pick(['#ffcf4a', '#ffb52b', '#fff3da', '#ffffff', '#ffd98a', '#d8b46a'])); c.set([k.r, k.g, k.b], i * 3); s[i] = Math.random(); } cg.setAttribute('position', new T.BufferAttribute(p, 3)); cg.setAttribute('c', new T.BufferAttribute(c, 3)); cg.setAttribute('s', new T.BufferAttribute(s, 1)); }
const confM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, px: { value: 500 }, on: { value: 0 }, at: { value: V() } },
  vertexShader: `attribute vec3 c;attribute float s;uniform float t,px,on;uniform vec3 at;varying vec3 k;varying float r,q;void main(){vec3 p=position;float v=1.5+s*1.3;p.y=mod(p.y-t*v,22.);p.x+=sin(t*(1.+s)+s*40.)*.9;p.z+=cos(t*(.8+s)+s*30.)*.9;p.xz=mod(p.xz-at.xz+15.,30.)-15.+at.xz;r=t*(2.+s*5.)+s*20.;q=abs(sin(t*(3.+s*6.)+s*9.));k=c*(.55+q*1.5);vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=step(s,on)*clamp(px*.17/-m.z,0.,30.);}`,
  fragmentShader: 'varying vec3 k;varying float r,q;void main(){vec2 p=gl_PointCoord-.5;p=mat2(cos(r),-sin(r),sin(r),cos(r))*p;if(abs(p.x)>.34||abs(p.y)>.06+.2*q)discard;gl_FragColor=vec4(k,1.);}' });
const confetti = new T.Points(cg, confM); confetti.frustumCulled = false; confetti.visible = false; sc.add(confetti);

/* ---------- each frame. s: seconds to (-) or since (+) midnight, or null on an ordinary day ---------- */
const ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, UP = V(0, 1, 0), to = V(), DROP = 30;
let boom = 9, party = 0, beatPulse = 0;
function step(t, dt, s) {
  if (s !== null && s < -DROP) s = null;
  time += dt; for (let i = due.length; i--;) if (due[i][0] <= time) due.splice(i, 1)[0][1]();
  const gain = 1 / Math.max(.1, mood.dim), before = s === null || s < 0, k = s === null ? 0 : Math.min(1, Math.max(0, (s + DROP) / DROP)), px = innerHeight * world.scale() / Math.tan(cam.fov * Math.PI / 360) / 2;
  mood.flash *= Math.exp(-dt * 3.4);
  const y = TOP + (REST - TOP) * k; mood.ballY = y; orb.position.y = y; orb.rotation.y += dt * (before ? .35 + k * 1.5 : 2.2 * Math.exp(-Math.max(0, s) * .1) + .3);
  const last = s !== null && s > -DROP && s < 0, beat = last ? Math.exp(-((s % 1 + 1) % 1) * 6) * (s > -11 ? 1 : .35) : 0; boom += dt; beatPulse *= Math.exp(-dt * 6);
  const u = ballM.uniforms; u.now.value = t; u.beat.value = beat + (before ? 0 : Math.exp(-s * 1.4) * 2.5); u.mode.value = s === null ? 0 : before ? ease(-DROP, -DROP + 3, s) : 2; u.gain.value = gain * (s === null ? .8 : before ? .75 + k * .15 : .9);
  aura.position.y = flare.position.y = y; aura.material.color.set(before ? '#ffc068' : '#ffb550').multiplyScalar(gain * (.6 + beat * 1.2 + (before ? k * .5 : .8))); aura.scale.setScalar(8 + k * 4 + beat * 4 + (before ? 0 : 22 * Math.exp(-s * 1.1)));
  flare.material.opacity = before ? beat * .5 : Math.exp(-s * 1.5); flare.material.color.setScalar(gain * 2); flare.scale.setScalar(before ? 5 + beat * 3 : 24 * Math.exp(-s * 1.8) + 4);
  mood.ball.set(before ? '#ffd9a0' : '#ffc070'); mood.ballOn = s === null ? 6 : before ? 6 + k * 14 + beat * 34 : 26 + 700 * Math.exp(-s * 2);
  stripM.uniforms.y.value = s === null ? 99 : y; stripM.uniforms.now.value = t; stripM.uniforms.gain.value = gain; stripM.uniforms.on.value = before ? .4 + k * .5 + beat * .6 : .3 + .5 * Math.exp(-s);
  // searchlights wander, close in on the ball for the last ten seconds, then swing out
  const on = s === null ? 0 : s < 0 ? ease(-DROP, -DROP + 2, s) * (1 - ease(-1.2, -1, s) * .85) : s < 70 ? 1 - ease(60, 70, s) : 0, lock = s === null ? 0 : ease(-12, -8, s) * (1 - ease(0, .8, s)); beamM.uniforms.on.value = on * gain * (.3 + .12 * lock); beamM.uniforms.c.value.set(before ? '#ffe6bd' : '#ffcf8a');
  for (const b of beams) { b.visible = on > .01; if (!b.visible) continue; const w = t * .7 + b.a * 3, sp = before ? .32 : .62; to.set(Math.sin(w) * sp - Math.sin(b.a) * .35, 1, Math.cos(w * .83) * sp - Math.cos(b.a) * .35).normalize(); b.getWorldPosition(b.aim); b.aim.set(-b.aim.x, y - b.aim.y, -b.aim.z).normalize(); to.lerp(b.aim, lock).normalize(); b.quaternion.setFromUnitVectors(UP, to); }
  // the sunburst glimmers through the last ten seconds and bursts open at midnight
  { const near = s === null ? 0 : s < 0 ? ease(-10, -2, s) * .22 * (1 - ease(-1.1, -.9, s)) : (.9 * Math.exp(-s * .3) + .11) * (1 - ease(58, 62, s)); deco.visible = near > .01; if (deco.visible) { const open = s < 0 ? 9 + 3 * k : 9 + 21 * (1 - Math.exp(-s * 3.2)) + beatPulse * 1.2, a = Math.atan2(cam.position.x, cam.position.z); deco.position.set(-Math.sin(a) * 2.6, y, -Math.cos(a) * 2.6); deco.lookAt(cam.position); deco.rotateZ(quietEyes ? 0 : t * .05); deco.scale.setScalar(open); deco.material.opacity = 1; deco.material.color.setScalar(near * gain * (1 + beatPulse * .7)); } }
  wave.visible = boom < 2.2; if (wave.visible) { const r = 2 + boom * 30; wave.scale.set(r, 5.5, r); waveM.uniforms.on.value = 2.2 * Math.max(0, 1 - boom / 2) ** 1.5; }
  party = s !== null && s > .4 ? Math.min(1, party + dt * .7) * (s > 66 ? Math.max(0, 1 - (s - 66) / 8) : 1) : 0; confetti.visible = party > .01; if (confetti.visible) { confM.uniforms.t.value = t; confM.uniforms.on.value = party; confM.uniforms.px.value = px; confM.uniforms.at.value.copy(cam.position).multiplyScalar(.72); }
  sparkM.uniforms.now.value = time; sparkM.uniforms.px.value = px; sparkM.uniforms.gain.value = gain; cloud.visible = latest > time;
  if (hi > lo) { for (const n in SIZES) { const a = geo.attributes[n]; a.updateRange.offset = lo * SIZES[n]; a.updateRange.count = (hi - lo) * SIZES[n]; a.needsUpdate = true; } }
}
return { step, firework, launch, burst, comet, blast() { boom = 0; }, pulse(v) { beatPulse = Math.max(beatPulse, v); }, clear() { due.length = 0; }, get waveAt() { return 2 + boom * 30; }, DROP, set onBang(f) { onBang = f; } };
}
