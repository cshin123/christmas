// Joining, walking around, and talking to the live server.
'use strict';
{
const $ = id => document.getElementById(id);
const store = (box, k, v) => { try { return v === undefined ? box.getItem(k) : box.setItem(k, v); } catch { return null; } };
const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const server = (local && new URLSearchParams(location.search).get('server')) || SERVER;
const code = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');

/* ---------- which village: the private code at the end of the link ---------- */
let room = location.hash.slice(1);
const invited = /^[A-Za-z0-9]{12,40}$/.test(room);
if (!invited) {
  room = store(localStorage, 'ny-room') || code(16);
  if (server) history.replaceState(null, '', '#' + room);
}
store(localStorage, 'ny-room', room);
addEventListener('hashchange', () => { if (/^[A-Za-z0-9]{12,40}$/.test(location.hash.slice(1)) && location.hash.slice(1) !== room) location.reload(); });
// Lets this phone take its own place back after losing signal. It is never shown to anyone else.
const key = store(sessionStorage, 'ny-key') || code(24);
store(sessionStorage, 'ny-key', key);

/* ---------- sound: the small ones are made on the spot ---------- */
let ac, out, noise, quiet = store(localStorage, 'ny-quiet') === '1';
function sound() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return false;
    ac = new A(); out = ac.createGain(); out.gain.value = quiet ? 0 : .8;
    const lim = ac.createDynamicsCompressor(); out.connect(lim).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return true;
}
function tone(midi, at, len, vol, type = 'sine', to) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(440 * 2 ** ((midi - 69) / 12), t);
  if (to) o.frequency.exponentialRampToValueAtTime(440 * 2 ** ((to - 69) / 12), t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + .05);
}
function hiss(at, len, vol, type, from, to) {
  if (!ac) return;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
  s.buffer = noise; s.loop = true; f.type = type; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
}
const sounds = {
  wave: () => [76, 81].forEach((m, i) => tone(m, i * .1, .35, .12, 'triangle')),
  dance: () => [72, 76, 79, 76, 84].forEach((m, i) => tone(m, i * .13, .25, .1, 'triangle')),
  heart: () => [79, 86].forEach((m, i) => tone(m, i * .14, .8, .1)),
  firework: () => hiss(0, .8, .1, 'bandpass', 700, 3800),
  bang(vol) { tone(41, 0, 1.3, .7 * vol, 'sine', 24); hiss(0, 1.1, .45 * vol, 'lowpass', 1800, 180); hiss(.35, 1, .1 * vol, 'highpass', 5000, 7000); },
  join: () => [72, 79, 84, 88].forEach((m, i) => tone(m, i * .09, 1, .12)),
};
const showSound = () => { $('sound').setAttribute('aria-pressed', !quiet); document.querySelector('.s1').toggleAttribute('hidden', quiet); document.querySelector('.s0').toggleAttribute('hidden', !quiet); };
$('sound').onclick = () => { quiet = !quiet; store(localStorage, 'ny-quiet', quiet ? '1' : '0'); if (sound()) out.gain.value = quiet ? 0 : .8; showSound(); };
showSound();

// The band, kept in step with the clock.
let tape = null, mixing = null, player = null;
const music = {
  ready() { if (!ac || mixing) return; mixing = fetch('art/band.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { tape = b; }).catch(e => { console.error(e); setTimeout(() => { mixing = null; }, 5000); }); },
  play(s) {
    const at = s + BAND.LEAD; if (!tape || ac?.state !== 'running' || at < 0 || at > tape.duration - .2) return;
    if (player && Math.abs(ac.currentTime - player.zero - at) < .25) return;
    this.stop(); player = ac.createBufferSource(); player.buffer = tape; player.vol = ac.createGain(); player.vol.gain.value = 1.1; player.connect(player.vol).connect(out); player.start(0, at); player.zero = ac.currentTime - at;
  },
  under(on) { if (player) player.vol.gain.setTargetAtTime(on ? .34 : 1.1, ac.currentTime, on ? .12 : .4); }, // softer while somebody is speaking
  stop() { if (!player) return; const p = player; player = null; p.vol.gain.setTargetAtTime(0, ac.currentTime, .15); p.stop(ac.currentTime + 1); },
};

// The voices of the speech. Each recording is measured as it loads, so that the mouths move with it.
const voices = new Map(); let speaker = null;
const voice = {
  ready() {
    if (ac) for (const { clip } of SPEECH) if (clip && !voices.has(clip)) {
      voices.set(clip, null);
      fetch(clip).then(r => { if (!r.ok) throw Error(clip + ' ' + r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(tape => {
        const d = tape.getChannelData(0), n = tape.sampleRate / 25 | 0, loud = []; for (let i = 0; i < d.length; i += n) { let q = 0; for (let j = i; j < Math.min(d.length, i + n); j += 4) q += d[j] * d[j]; loud.push(Math.sqrt(q / n * 4)); }
        voices.set(clip, { tape, loud });
      }).catch(e => { console.error(e); setTimeout(() => voices.delete(clip), 5000); });
    }
  },
  // s: seconds since midnight. Returns whether the mouth is open now, or undefined when there is no recording to follow.
  step(line, s, year) {
    const v = line?.clip && (!line.year || line.year === year) && ac?.state === 'running' ? voices.get(line.clip) : null, at = v ? s + line.at - .12 : 0;
    if (speaker && (!v || speaker.line !== line || Math.abs(ac.currentTime - speaker.zero - at) > .3)) this.stop();
    if (!v || at < 0 || at > v.tape.duration) { music.under(false); return v ? false : undefined; }
    if (!speaker) { const q = ac.createBufferSource(), g = ac.createGain(); g.gain.value = 1.25; q.buffer = v.tape; q.connect(g).connect(out); q.start(0, at); speaker = { q, g, line, zero: ac.currentTime - at }; }
    music.under(true); return v.loud[at * 25 | 0] > .07;
  },
  stop() { if (!speaker) return; speaker.g.gain.setTargetAtTime(0, ac.currentTime, .04); speaker.q.stop(ac.currentTime + .3); speaker = null; },
};

// The village itself: carols from the square, a little wind, bells far away, and footsteps in the snow.
const CAROLS = ['deck-the-halls', 'silent-night', 'jingle-bells', 'we-wish-you'];
const around = {
  turn: Math.random() * 4 | 0, wait: 1.5, bells: 9, song: null, bus: null,
  begin() {
    if (this.bus || !ac) return; const g = this.bus = ac.createGain(), f = this.air = ac.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 9000; f.connect(g).connect(out);
    const w = ac.createBufferSource(), wf = ac.createBiquadFilter(), slow = ac.createOscillator(), deep = ac.createGain(); this.wind = ac.createGain(); this.wind.gain.value = 0;
    w.buffer = noise; w.loop = true; w.playbackRate.value = .5; wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .8; slow.frequency.value = .07; deep.gain.value = 190; slow.connect(deep).connect(wf.frequency); w.connect(wf).connect(this.wind).connect(out); w.start(); slow.start();
  },
  // far: how far you are from the tree. off: the midnight show has its own music.
  step(dt, far, off) {
    if (ac?.state !== 'running') return; this.begin(); const t = ac.currentTime;
    this.bus.gain.setTargetAtTime(off ? 0 : .62 / (1 + (far / 13) ** 2) + .12, t, off ? .5 : .3); this.air.frequency.setTargetAtTime(Math.max(1100, 9000 - far * 330), t, .3); this.wind.gain.setTargetAtTime(off ? 0 : .06 + Math.min(.08, far * .002), t, .8);
    if (off) { if (this.song?.q) { this.song.q.stop(t + 2.5); this.song = null; } this.wait = 2; return; }
    if ((this.bells -= dt) < 0) { this.bells = 16 + Math.random() * 22; const v = .012 + Math.random() * .012; for (let i = 0; i < 9; i++) for (const m of [96, 103, 108]) tone(m + Math.random() * .4, i * .21 + (i % 2) * .03, .16, v * Math.sin((i + 1) / 10 * Math.PI), 'triangle'); }
    if (this.song || (this.wait -= dt) > 0) return;
    const song = this.song = {}, name = CAROLS[this.turn++ % CAROLS.length], over = wait => { if (this.song === song) { this.song = null; this.wait = wait; } };
    fetch(`../music/${name}.mp3`).then(r => { if (!r.ok) throw Error(name + ' ' + r.status); return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { if (this.song !== song) return; const q = song.q = ac.createBufferSource(); q.buffer = b; q.connect(this.air); q.onended = () => over(5); q.start(); }).catch(e => { console.error(e); over(15); });
  },
  // p: somebody walking. near: 1 for you, less for people further away.
  walk(p, dt, ice, near) {
    if (!(p.speed > .5) || near <= 0) { p.pace = .45; return; }
    p.pace = (p.pace ?? 0) + p.speed * dt; if (p.pace < (ice ? 1.9 : 1)) return; p.pace = 0; p.foot = !p.foot;
    const v = near * (.8 + Math.random() * .4), f = (p.foot ? 1 : .86) * (.92 + Math.random() * .16);
    if (ice) return hiss(0, .42, .16 * v, 'bandpass', 2600 * f, 5200 * f);
    hiss(0, .075, 1.3 * v, 'bandpass', 1500 * f, 700 * f); hiss(.045, .12, .9 * v, 'bandpass', 2300 * f, 900 * f); hiss(0, .09, 1.1 * v, 'lowpass', 260 * f, 90);
  },
};

/* ---------- the village ---------- */
let world;
try { world = buildVillage($('view')); } catch (e) { console.error(e); halt('This browser can\'t draw the village', 'Try opening the link in Chrome or Safari.', 'Try again', () => location.reload()); }

function halt(title, why, button, act) {
  $('st').textContent = title; $('why').textContent = why; $('again').textContent = button; $('again').onclick = act; $('stop').hidden = false; $('again').focus();
}
let toastT = 0;
function toast(text, ms = 3200) { $('toast').textContent = text; $('toast').className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => $('toast').className = '', ms); }

if (world) world.ready.then(start, () => halt('The elves got lost in the snow', 'Part of the village didn\'t load. Check your signal and try again.', 'Try again', () => location.reload()));

function start() {
const { T, sc, cam, sp } = world, LOOKS = ['Holly', 'Berry', 'Pip', 'Tinsel'], LASTS = { wave: 2.4, dance: 4, heart: 2, firework: 1.6 }, MOVES = { ...LASTS, throw: .55, oof: .9, cheer: 1.8 };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const EDGE = 22.5, SPEED = 4.2;

const people = new Map(); // everyone else, by id
const door = -.02 - Math.random() * .18, far0 = 8.7 + Math.random() * 1.2, me = { x: Math.sin(door) * far0, z: Math.cos(door) * far0, r: door, vx: 0, vz: 0, act: null, look: clamp(+store(localStorage, 'ny-look') || 0, 0, 3), name: store(localStorage, 'ny-name') || '' };
const sky = makeSpectacle(world), stage = makeStage(world, sky);
const things = makeThings(world); let games = null; // set up below, once the rest is ready
let inside = false, watch = 0, yaw = door, pitch = .2, swing = 0, lookUp = 0;

const label = (name, mine) => { const b = document.createElement('b'); b.textContent = name; if (mine) b.className = 'me'; $('names').append(b); return b; };
function setLook(n) { me.look = (n + 4) % 4; if (me.elf) sc.remove(me.elf); me.elf = world.makeElf(me.look); if (me.wear) things.dress(me); $('which').textContent = LOOKS[me.look]; me.act = ['wave', now]; store(localStorage, 'ny-look', me.look); }

/* ---------- everyone else ---------- */
function meet(p) {
  leave(p.id);
  people.set(p.id, { ...p, elf: world.makeElf(p.look), tag: label(p.name), trail: [{ t: performance.now(), x: p.x, z: p.z, r: p.r }], sx: p.x, sz: p.z, sr: p.r, speed: 0, act: null });
}
function leave(id) { const p = people.get(id); if (!p) return; things.undress(p); sc.remove(p.elf); p.tag.remove(); people.delete(id); return p; }
function perform(p, what, n) {
  p.act = [what, now];
  const x = p.sx ?? p.x, z = p.sz ?? p.z;
  if (what === 'firework') { sky.firework(x, z, p.sr ?? p.r, n); lookUp = 2.6; }
  if (what === 'heart') hearts(x, z);
  const near = clamp(1.2 - Math.hypot(x - me.x, z - me.z) / 26, .15, 1);
  if (inside && near > .3) sounds[what]();
}
let bangs = 0;
sky.onBang = (x, z, size) => { if (!inside || now - bangs < .09) return; bangs = now; const d = Math.hypot(x - me.x, z - me.z); setTimeout(() => sounds.bang(clamp(1.1 - d / 45, .3, 1) * size * (night.running ? .4 : 1)), night.running ? 0 : d * 6); };

const heartArt = (() => { const e = document.createElement('canvas'); e.width = e.height = 64; const x = e.getContext('2d'); x.fillStyle = '#ff4f73'; x.beginPath(); x.moveTo(32, 57); x.bezierCurveTo(-8, 30, 6, 2, 32, 17); x.bezierCurveTo(58, 2, 72, 30, 32, 57); x.fill(); const t = new T.CanvasTexture(e); t.colorSpace = T.SRGBColorSpace; return t; })();
const floating = [];
function hearts(x, z) { for (let i = 0; i < 5; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: heartArt, transparent: true, depthWrite: false, toneMapped: false })); s.wait = i * .18; s.age = 0; s.o = [x + R(-.45, .45), world.ground(x, z) + 1.7, z + R(-.45, .45)]; s.visible = false; sc.add(s); floating.push(s); } }
function floatHearts(dt) { for (let i = floating.length; i--;) { const s = floating[i]; if ((s.wait -= dt) > 0) continue; s.age += dt / 1.9; if (s.age >= 1) { sc.remove(s); s.material.dispose(); floating.splice(i, 1); continue; } s.visible = true; s.position.set(s.o[0] + Math.sin(s.age * 7 + i) * .14, s.o[1] + s.age * 1.8, s.o[2]); s.scale.setScalar(.42 * Math.min(1, s.age * 6)); s.material.opacity = Math.min(1, (1 - s.age) * 2.5); } }

/* ---------- the live connection ---------- */
let ws, state = server ? 'wait' : 'solo', tries = 0, retryT = 0, heard = 0, sent = { at: 0 };
function status() {
  const n = people.size + 1;
  $('who').className = state === 'live' ? 'live' : state === 'wait' ? 'wait' : '';
  $('count').textContent = state === 'solo' ? 'Just you for now' : state === 'wait' ? (tries ? 'Reconnecting' : 'Connecting') : n === 1 ? 'Only you here' : n + ' here';
  $('list').replaceChildren(...[me.name + ' (you)', ...[...people.values()].map(p => p.name)].map(t => { const li = document.createElement('li'); li.textContent = t; return li; }));
}
function connect() {
  clearTimeout(retryT);
  if (!server || !inside || state === 'off') return;
  const s = ws = new WebSocket(server.replace(/^http/, 'ws').replace(/\/$/, '') + '/v/' + room);
  heard = performance.now();
  s.onopen = () => { sent = { x: me.x, z: me.z, r: me.r, at: 0 }; s.send(JSON.stringify({ t: 'hi', key, name: me.name, look: me.look, x: me.x, z: me.z, r: me.r })); };
  s.onmessage = e => { if (s !== ws) return; heard = performance.now(); if (e.data !== 'pong') hear(JSON.parse(e.data)); };
  s.onclose = e => {
    if (s !== ws) return;
    ws = null;
    if (e.code === 4001) { state = 'off'; return halt('You\'re in the village somewhere else', 'This village is open in another tab with your elf.', 'Use this one', back); }
    if (e.code === 4002) { state = 'off'; return halt('The village is full', 'Thirty people are in there already. Try again when someone has left.', 'Try again', back); }
    state = 'wait'; tries++; status();
    if (tries === 4) toast('Still trying to reach the others. You can keep walking around.', 5000);
    retryT = setTimeout(connect, Math.min(15000, 700 * 2 ** Math.min(tries, 5)) * R(.8, 1.2));
  };
}
// Newcomers all arrive at the same place, so step aside to the nearest gap.
let placed = false;
function freeSpot(who) {
  const clear = (x, z) => who.every(p => Math.hypot(p.x - x, p.z - z) > 1.25) && world.solid.every(([a, b, q]) => Math.hypot(a - x, b - z) > q + .5);
  for (let i = 0; i < 60; i++) { const a = i * 2.4, d = .55 * Math.sqrt(i), x = me.x + Math.cos(a) * d, z = me.z + Math.sin(a) * d; if (clear(x, z)) { me.x = x; me.z = z; return; } }
}
function back() { $('stop').hidden = true; state = 'wait'; tries = 0; status(); connect(); }
function hear(m) {
  if (m.t === 'in') {
    state = 'live'; tries = 0; night.setClock(m.now); [...people.keys()].forEach(leave); m.who.forEach(meet);
    if (m.name !== me.name) { me.name = m.name; me.tag.textContent = m.name; }
    if (!placed) { placed = true; if (!me.moved) freeSpot(m.who); }
    status(); games.reshare(); return;
  }
  if (m.t === 'join') { meet(m.p); games.reshare(); status(); if (people.size % 5 === 4) world.fresh(); if (!m.back && !filming()) { toast(m.p.name + ' joined'); sounds.join(); } return; }
  if (m.t === 'left') { const p = leave(m.id); status(); if (p && !filming()) toast(p.name + ' left'); return; }
  const p = people.get(m[1]); if (!p) return;
  if (m[0] === 'm') { p.trail.push({ t: performance.now(), x: m[2], z: m[3], r: m[4] }); if (p.trail.length > 12) p.trail.shift(); }
  if (m[0] === 'e' && m[2] === 'wave' && m[3] >= 4096) return games.hear(p, m[3]);
  if (m[0] === 'e' && LASTS[m[2]]) perform(p, m[2], m[3]);
}
const say = m => { if (state === 'live' && ws?.readyState === 1) ws.send(typeof m === 'string' ? m : JSON.stringify(m)); };
// Tell the others where I am, up to eight times a second, and only while something changes.
function report() {
  const t = performance.now();
  if (t - sent.at < 125 || Math.hypot(me.x - sent.x, me.z - sent.z) < .02 && Math.abs(turnTo(sent.r, me.r)) < .06) return;
  sent = { x: me.x, z: me.z, r: me.r, at: t };
  const two = v => Math.round(v * 100) / 100;
  say(['m', two(me.x), two(me.z), two(turnTo(0, me.r))]);
}
setInterval(() => {
  if (state !== 'live') return;
  if (performance.now() - heard > 50000) { const s = ws; ws.onclose({}); s.onclose = null; s.close(); return; }
  say('ping');
}, 20000);
// a phone can pause the sound, for a call or a locked screen, so it is woken again at the next touch
for (const what of ['pointerup', 'keydown']) addEventListener(what, () => { if (inside && ac && ac.state !== 'running') sound(); }, true);
document.addEventListener('visibilitychange', () => { if (ac && inside) document.hidden ? ac.suspend().catch(() => {}) : sound(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return stay(); stay(); if (state === 'wait' && inside && !ws) connect(); else say('ping'); });
addEventListener('online', () => { if (state === 'wait' && inside && !ws) connect(); });
addEventListener('pagehide', () => { if (ws) { const s = ws; ws = null; s.close(1000); } });
addEventListener('pageshow', e => { if (e.persisted && inside && state !== 'off') { state = 'wait'; connect(); } });

let lock; async function stay() { if (inside && !document.hidden && navigator.wakeLock) try { lock = await navigator.wakeLock.request('screen'); } catch { /* the phone said no, for example on low battery */ } }

/* ---------- midnight ---------- */
function count(n) { const b = $('num'); if (b.textContent === n) return; b.textContent = n; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
const night = makeMidnight({ world, show: sky, music, toast, count, names: () => [me.name, ...[...people.values()].map(p => p.name)] }), practice = new URLSearchParams(location.search).has('practice');
let wasOn = false, strolling = false; // true when someone would rather walk around than watch the film
const filming = () => night.filming && !strolling;
function stroll() { if (!filming()) return; strolling = true; swing = .6; yaw = Math.atan2(me.x, me.z); pitch = .1; turned = 9; toast('Tap "Watch the show" to go back', 3500); }
function begin(quick) { $('early').hidden = true; if (night.rehearse(quick)) { strolling = false; goal = null; stage.reset(); sound(); world.skyWrite(); } $('view').focus({ preventScroll: true }); }
$('clock').onclick = $('peek').onclick = () => { if (night.running) { strolling = false; return; } $('early').hidden = false; $('all').focus(); };
$('all').onclick = () => begin(false); $('drop').onclick = () => begin(true); $('later').onclick = () => { $('early').hidden = true; $('view').focus({ preventScroll: true }); };
$('early').onclick = e => { if (e.target === $('early')) $('later').onclick(); };
$('walk').onclick = stroll; $('skip').onclick = () => night.skip();
let spoken = null;
function caption(line, year) {
  if (line === spoken) return; spoken = line; $('say').className = line ? 'on' : ''; if (!line) return;
  $('say').children[0].textContent = CAST[line.who]; $('say').children[1].textContent = line.say.replace('{year}', year);
}

/* ---------- things to do: games.js ---------- */
games = makeGames({ world, things, me, people, tell: n => say(['e', 'wave', n]), toast, tone, hiss, act: what => { me.act = [what, now]; }, busy: () => night.running, inside: () => inside, turn: a => { yaw = a; pitch = .2; turned = 0; }, $, store });

/* ---------- coming in ---------- */
$('sub').textContent = invited ? 'Someone is saving you a spot. Pick your elf and come in.' : 'Pick your elf and come in';
$('name').value = me.name;
$('prev').onclick = () => setLook(me.look + 3); $('next').onclick = () => setLook(me.look + 1);
$('go').disabled = false; $('go').textContent = 'Come in';
$('form').onsubmit = e => {
  e.preventDefault(); if (inside) return;
  const n = $('name').value.replace(/\s+/g, ' ').trim();
  if (!n) { $('name').focus(); return toast('Type your name first, so people know it\'s you'); }
  $('name').blur(); me.name = n; store(localStorage, 'ny-name', n); inside = true; swing = 1; me.act = null; me.face = door + Math.PI;
  me.tag = label(n, true); $('join').hidden = true; $('hud').hidden = false; $('view').focus({ preventScroll: true });
  sound(); sounds.join(); stay(); status(); connect(); setTimeout(stage.load, 4000);
  if (practice) return begin(false);
  toast(matchMedia('(pointer:coarse)').matches ? 'Slide the circle to walk, or tap where you want to go' : 'Walk with the arrow keys, or click where you want to go', 5200);
};
$('who').onclick = () => { $('list').hidden = !$('list').hidden; $('who').setAttribute('aria-expanded', !$('list').hidden); };
$('invite').hidden = !server;
const link = () => location.origin + location.pathname + '#' + room;
$('invite').onclick = () => { $('link').value = link(); $('send').textContent = navigator.share ? 'Send the link' : 'Copy the link'; $('share').hidden = false; $('send').focus(); };
$('close').onclick = () => { $('share').hidden = true; $('invite').focus(); };
$('share').onclick = e => { if (e.target === $('share')) $('close').onclick(); };
$('send').onclick = async () => {
  try { if (navigator.share) return void await navigator.share({ title: 'New Year\'s village', text: 'Come and join me in the village!', url: link() }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(link()); $('send').textContent = 'Copied'; } catch { $('link').focus(); $('link').select(); toast('Press and hold the link to copy it'); }
};

/* ---------- controls ---------- */
const keys = new Set(), stick = { id: null, x: 0, y: 0 }; let drag = null, goal = null, turned = 9;
const typing = () => !inside || !$('share').hidden || !$('stop').hidden || !$('early').hidden || games.shopping();
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (games.shopping()) return games.shop.close(); if (!$('early').hidden) return $('later').onclick(); if (!$('share').hidden) return $('close').onclick(); return stroll(); }
  if (typing() || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (/^arrow|^[wasd]$/.test(k)) { stroll(); keys.add(k); goal = null; e.preventDefault(); }
  if (k === 'f' && !e.repeat) games.throwBall();
  if (k === 'e' && !e.repeat) games.doNear();
  if (/^[1-4]$/.test(k) && !e.repeat) act(['wave', 'dance', 'heart', 'firework'][k - 1]);
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
const stickAt = e => { const b = $('stick').getBoundingClientRect(); return [(e.clientX - b.x - b.width / 2), (e.clientY - b.y - b.height / 2), b.width / 2]; };
function push(e) { const [x, y, q] = stickAt(e), d = Math.hypot(x, y), k = Math.min(1, d / (q * .8)) / (d || 1); stick.x = x * k; stick.y = y * k; if (Math.hypot(stick.x, stick.y) < .14) stick.x = stick.y = 0; $('knob').style.transform = `translate(${stick.x * q * .62}px,${stick.y * q * .62}px)`; }
const el = $('view'), ray = new T.Raycaster(), flat = new T.Plane(new T.Vector3(0, 1, 0), -.2), spot = new T.Vector3();
el.onpointerdown = e => {
  if (!inside || filming()) return;
  if (games.shopping()) return games.shop.close();
  el.setPointerCapture?.(e.pointerId); $('list').hidden = true;
  const [x, y, q] = stickAt(e);
  if (stick.id === null && Math.hypot(x, y) < q * 1.5) { stick.id = e.pointerId; goal = null; return push(e); }
  if (!drag) drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
};
el.onpointermove = e => {
  if (e.pointerId === stick.id) return push(e);
  if (e.pointerId !== drag?.id) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far += Math.hypot(dx, dy); drag.x = e.clientX; drag.y = e.clientY;
  if (drag.far > 8) { yaw -= dx * .0068; pitch = clamp(pitch + dy * .0042, -1, .75); turned = 0; }
};
const lift = tap => e => {
  if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; $('knob').style.transform = ''; return; }
  if (e.pointerId !== drag?.id) return;
  const quick = drag.far <= 8; drag = null;
  if (!tap || !quick) return;
  ray.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2 }, cam);
  if (ray.ray.intersectPlane(flat, spot) && Math.hypot(spot.x - me.x, spot.z - me.z) < 30) { goal = { x: spot.x, z: spot.z, stuck: 0 }; sp.emit(spot.x, world.ground(spot.x, spot.z) + .15, spot.z, 14, ['#ffd98a', '#ffffff'], 1.4, .7, 1); }
};
el.onpointerup = lift(true); el.onpointercancel = lift(false);
function act(what) {
  if (me.act && now - me.act[1] < (what === 'firework' ? .45 : .3)) return;
  const n = what === 'firework' ? Math.random() * 65536 | 0 : 0; goal = null; perform(me, what, n); say(['e', what, n]);
}
document.querySelectorAll('#acts [data-e]').forEach(b => b.onclick = () => { act(b.dataset.e); el.focus({ preventScroll: true }); });

/* ---------- moving ---------- */
function walk(dt) {
  let fx = (keys.has('arrowright') || keys.has('d')) - (keys.has('arrowleft') || keys.has('a')) + stick.x, fy = (keys.has('arrowdown') || keys.has('s')) - (keys.has('arrowup') || keys.has('w')) + stick.y;
  if (games.frozen()) { fx = fy = 0; goal = null; }
  const m = Math.hypot(fx, fy); if (m > 1) { fx /= m; fy /= m; }
  let wx = fx * Math.cos(yaw) + fy * Math.sin(yaw), wz = -fx * Math.sin(yaw) + fy * Math.cos(yaw);
  if (goal) { const dx = goal.x - me.x, dz = goal.z - me.z, d = Math.hypot(dx, dz); if (d < .25 || goal.stuck > .5) goal = null; else { wx = dx / d * Math.min(1, d); wz = dz / d * Math.min(1, d); } }
  const ice = world.onIce(me.x, me.z), grip = 1 - Math.exp(-dt * (ice ? 1.6 : 11)), top = SPEED * (ice ? 1.35 : 1);
  if ((wx || wz) && me.act && me.act[0] !== 'wave') me.act = null;
  me.vx += (wx * top - me.vx) * grip; me.vz += (wz * top - me.vz) * grip;
  const x0 = me.x, z0 = me.z; me.x += me.vx * dt; me.z += me.vz * dt;
  for (const [x, z, q] of world.solid) { const dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz), min = q + .3; if (d < min) { const k = d || 1; me.x = x + dx / k * min; me.z = z + dz / k * min; const into = (me.vx * dx + me.vz * dz) / k; if (into < 0) { me.vx -= into * dx / k; me.vz -= into * dz / k; } } }
  const out = Math.hypot(me.x, me.z); if (out > EDGE) { me.x *= EDGE / out; me.z *= EDGE / out; }
  me.speed = Math.hypot(me.x - x0, me.z - z0) / dt;
  if (goal && me.speed < .5) goal.stuck += dt;
  if (wx || wz) { me.face = null; me.moved = true; } else if (me.face != null) me.r += turnTo(me.r, me.face) * Math.min(1, dt * 4);
  if (wx || wz) me.r += turnTo(me.r, Math.atan2(wx, wz)) * Math.min(1, dt * 11);
  // the camera drifts round behind you, unless you have just turned it yourself
  turned += dt; if (turned > 1.2 && me.speed > 1) { const a = turnTo(yaw, me.r + Math.PI); yaw += Math.sin(a) * (1 - Math.max(0, -Math.cos(a)) ** 2) * dt * 1.15; }
}
// Others are drawn a moment behind, so there is always a next point to walk towards.
function follow(p, dt) {
  const at = performance.now() - 200, q = p.trail; while (q.length > 2 && q[1].t <= at) q.shift();
  const a = q[0], b = q[1] || a, gap = Math.min(300, b.t - a.t), k = b === a ? 1 : clamp((at - (b.t - gap)) / (gap || 1), 0, 1), x = a.x + (b.x - a.x) * k, z = a.z + (b.z - a.z) * k, soft = Math.min(1, dt * 16), x0 = p.sx, z0 = p.sz;
  if (Math.hypot(x - p.sx, z - p.sz) > 6) { p.sx = x; p.sz = z; } else { p.sx += (x - p.sx) * soft; p.sz += (z - p.sz) * soft; }
  p.sr += turnTo(p.sr, a.r + turnTo(a.r, b.r) * k) * soft; const s = Math.min(8, Math.hypot(p.sx - x0, p.sz - z0) / dt); p.speed += ((s > .15 ? s : 0) - p.speed) * Math.min(1, dt * 12);
}
const doing = p => { if (!p.act) return null; const u = now - p.act[1]; if (u > MOVES[p.act[0]]) return p.act = null; return [p.act[0], u]; };
function stand(p, x, z, r, dt) { const e = p.elf; e.pose(now, dt, p.speed || 0, world.onIce(x, z), doing(p)); p.y = (p.y ?? world.ground(x, z)) + (world.ground(x, z) - (p.y ?? 0)) * Math.min(1, dt * 14); e.position.set(x, p.y + e.hop, z); e.rotation.y = r + e.turn; things.step(p, x, z, r, now, dt, camera.film > .5 || inside && Math.hypot(x - me.x, z - me.z) > 16); }

/* ---------- camera and name tags ---------- */
const eye = new T.Vector3(), aim = new T.Vector3(), v = new T.Vector3();
function camera(dt) {
  const tall = cam.aspect < 1, want = tall ? 6.6 : 6;
  let D = want; const sx = Math.sin(yaw), cz = Math.cos(yaw);
  if (!inside) { const a = door, d = tall ? 4.5 : 4; eye.set(me.x + Math.sin(a) * d, me.y + 1.35, me.z + Math.cos(a) * d); aim.set(me.x, me.y + (tall ? .72 : .5), me.z); cam.position.copy(eye); cam.lookAt(aim); return; }
  // come closer when something would stand between the camera and you
  for (const [x, z, q] of world.solid) { if (q < .5) continue; const dx = x - me.x, dz = z - me.z, along = dx * sx + dz * cz, off = Math.abs(dx * cz - dz * sx), w = q + (q === 2.7 ? .7 : .25); if (along > 0 && off < w) D = Math.min(D, Math.max(1.7, along - Math.sqrt(w * w - off * off))); }
  camera.d = (camera.d ?? want) + (D - (camera.d ?? want)) * Math.min(1, dt * (D < (camera.d ?? want) ? 9 : 2.5));
  lookUp = Math.max(0, lookUp - dt); camera.up = (camera.up ?? 0) + ((lookUp > 0 && me.speed < 1 ? 1 : 0) - (camera.up ?? 0)) * Math.min(1, dt * 2.6);
  swing = Math.max(0, swing - dt / 1.6); const s = swing * swing * (3 - 2 * swing), d = camera.d * (1 - s) + 4.5 * s, p = Math.max(.03, pitch) * (1 - s) + .1 * s, up = camera.up, tilt = Math.max(0, .03 - pitch) * (1 - s);
  eye.set(me.x + sx * Math.cos(p) * d, me.y + 1.35 + Math.sin(p) * d - up * .7, me.z + cz * Math.cos(p) * d); eye.y = Math.max(eye.y, world.ground(eye.x, eye.z) + .5);
  aim.set(me.x - sx * up * 2, me.y + 1.45 - s * .6 + up * 3.3, me.z - cz * up * 2); // for the clock and the midnight show, look over your own head at the sky above the tree
  if (tilt > 0) { eye.y = Math.max(me.y + 1.35 - tilt * .7, world.ground(eye.x, eye.z) + .5); aim.y = eye.y + Math.tan(Math.min(1.25, tilt * 1.25)) * Math.hypot(eye.x - aim.x, eye.z - aim.z) + .1; } // dragging up looks up, all the way to the top of the sky
  const still = watch > 0 && me.speed < 1 && turned > 1.2 && !drag; camera.sky = (camera.sky ?? 0) + ((still ? 1 : 0) - (camera.sky ?? 0)) * Math.min(1, dt * 1.8);
  if (still) yaw += turnTo(yaw, Math.atan2(me.x, me.z)) * Math.min(1, dt * 1.6);
  if (camera.sky > .001) { const k = camera.sky * camera.sky * (3 - 2 * camera.sky); aim.lerp(v.set(0, Math.max(9, world.mood.ballY * .8), 0), k); eye.y -= k * (eye.y - Math.max(me.y + 1.1, world.ground(eye.x, eye.z) + .6)); }
  // in a shop, stand in front of your elf and leave room for the shelf
  camera.shop = clamp((camera.shop ?? 0) + (games.shopping() ? dt / .5 : -dt / .5), 0, 1);
  if (camera.shop > 0) { const k = camera.shop * camera.shop * (3 - 2 * camera.shop), far = tall ? 5.1 : 4.2, side = tall ? 0 : .95; v.set(me.x + sx * far, me.y + 1.35, me.z + cz * far); eye.lerp(v, k); v.set(me.x + cz * side, me.y + (tall ? -.1 : .95), me.z - sx * side); aim.lerp(v, k); }
  // the film of the show, easing in from wherever you were standing and back again
  camera.film = clamp((camera.film ?? 0) + (filming() ? dt / 1.8 : -dt / 2.2), 0, 1);
  if (camera.film > 0) { const k = camera.film * camera.film * (3 - 2 * camera.film); if (night.running) night.shot(cam, camera.eye ??= new T.Vector3(), camera.aim ??= new T.Vector3()); if (camera.eye) { eye.lerp(camera.eye, k); aim.lerp(camera.aim, k); } eye.y = Math.max(eye.y, world.ground(eye.x, eye.z) + .5); }
  cam.position.copy(eye); cam.lookAt(aim);
}
function tag(p, x, z) {
  if (camera.film > .3) { p.tag.style.display = 'none'; return; }
  v.set(x, (p.y || 0) + p.elf.hop + 1.98, z); const far = v.distanceTo(cam.position); v.project(cam); const show = v.z < 1 && far < 32 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
  p.tag.style.display = show ? '' : 'none'; if (show) p.tag.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px) translate(-50%,-100%) scale(${clamp(9 / far, .62, 1).toFixed(3)})`;
}

/* ---------- each frame ---------- */
let now = 0, last = performance.now(), mouth;
setLook(me.look); me.y = world.ground(me.x, me.z);
function tick(dt, raw) {
  now += dt;
  if (inside) { walk(dt); report(); }
  stand(me, me.x, me.z, inside ? me.r : me.r + Math.sin(now * .5) * .18, dt);
  for (const p of people.values()) { follow(p, dt); stand(p, p.sx, p.sz, p.sr, dt); }
  const n = inside ? night.step() : { s: null, text: '' }, on = inside && filming(); sky.step(now, dt, n.s);
  if (inside && (n.s !== null && n.s > -240 || practice)) voice.ready();
  const line = stage.step(now, dt, n.s, mouth).line; caption(line, n.year); mouth = inside ? voice.step(line, n.s, n.year) : undefined;
  if (inside) {
    around.step(dt, Math.hypot(me.x, me.z), night.running); const hush = on ? 0 : 1; around.walk(me, dt, world.onIce(me.x, me.z), hush);
    for (const p of people.values()) around.walk(p, dt, world.onIce(p.sx, p.sz), hush * clamp(.7 - Math.hypot(p.sx - me.x, p.sz - me.z) / 14, 0, .7));
  }
  if (inside) {
    if (!night.running) strolling = false;
    const text = night.filming && strolling ? 'Watch the show' : n.text; $('clock').hidden = !text; if ($('clock').textContent !== text) $('clock').textContent = text; watch = Math.max(watch - dt, n.watch ? .5 : 0);
    $('peek').hidden = night.running || !night.free || !$('game').hidden; $('skip').hidden = !night.skippable; if (document.body.classList.toggle('film', on) && !wasOn) world.fresh(); wasOn = on; // the show is heavier, so check again how sharp this phone can draw
  }
  if (games.shopping()) { me.r += turnTo(me.r, yaw) * Math.min(1, dt * 9); }
  floatHearts(dt); games.step(now, dt, camera.film > .5); camera(dt); cam.updateMatrixWorld();
  if (inside) { tag(me, me.x, me.z); for (const p of people.values()) tag(p, p.sx, p.sz); }
  // in the film, nobody stands right in front of the camera
  world.inFilm.value = camera.film > .5 ? 1 : 0; for (const p of [me, ...people.values()]) p.elf.visible = camera.film < .5 || p.elf.position.distanceTo(cam.position) > 3.4; for (const h of world.houses) h.visible = !!h.geometry.index && (camera.film < .5 || Math.hypot(h.position.x - cam.position.x, h.position.z - cam.position.z) > 7); // nothing blocks the film camera
  world.draw(now, dt, raw, me);
}
(function frame(t) { requestAnimationFrame(frame); const raw = ((t ?? last) - last) / 1000; if (raw < .0095) return; last = t; if (!document.hidden) tick(Math.min(raw, .05), raw); })();
if (local) window.village = { night, sky, stage, world, games, things, music, voice, around, audio: () => ({ ac, out, speaker }), begin, stroll, me, people, tick, status: () => state, drop: () => ws?.close(), turn: (a, b) => { yaw = a; pitch = b ?? pitch; turned = -99; swing = 0; camera.d = undefined; } };
}
}
