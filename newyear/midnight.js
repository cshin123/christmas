// The countdown to midnight, and the show when it gets there.
//
// Midnight is each phone's own midnight. Phones with a wrong clock are put right by the live server,
// so everyone in the same time zone counts down together, and every phone works out the same show.
// Anyone can also play the show early, just for themselves: that is a rehearsal, and it runs on its own clock.
'use strict';
function makeMidnight({ world, show, music, toast, count, names }) {
const { mood } = world, { BEAT, SWING, AULD, SHOUT, LAST } = BAND, FULL = 80, RUN = 78, BALL = 31; // seconds
let ahead = 0, rehearsal = null, began = null, counted = null, list = null, cue = 0, warned = false, s = null, year = 0;
const clock = () => Date.now() + ahead;

// The midnight that matters now: this New Year's in December, or the one just gone on January 1.
function midnight() {
  const d = new Date(clock());
  if (d.getMonth() === 11) return new Date(d.getFullYear() + 1, 0, 1).getTime();
  if (d.getMonth() === 0 && d.getDate() === 1) return new Date(d.getFullYear(), 0, 1).getTime();
  return null;
}
const two = n => String(n).padStart(2, '0'), ease = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function left(s) {
  const d = s / 86400 | 0, h = (s / 3600 | 0) % 24, m = (s / 60 | 0) % 60;
  if (d) return `${d} ${d === 1 ? 'day' : 'days'} ${h} h ${two(m)} m`;
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

/* ---------- the camera, as if a crane were filming: seconds, angle round the tree, distance, height, height it looks at ---------- */
const PATH = [[-14, -.5, 17, 1.5, 9], [-10, -.1, 14.5, 1.7, 11.5], [-6, .5, 12, 5, 13], [-3, .95, 9.5, 9.5, 11.4], [-1, 1.2, 7.6, 11.2, 11], [0, 1.27, 7, 11, 11], [.9, 1.42, 17, 7, 13], [3, 1.62, 22, 5, 14.6], [9, 2, 24, 7, 15.4], [16, 2.7, 22, 7.5, 15], [23, 3.3, 23, 13, 14], [29, 3.95, 22.5, 10, 14.4], [36, 4.7, 21, 5.5, 15.5], [44, 5.4, 23, 7, 15], [54, 6.2, 24, 11, 14.4], [60.8, 6.7, 25, 7, 15.4], [68, 7.1, 21, 5, 13.5], [80, 7.6, 18, 3.6, 11]];
// Before that, the stage: [from, until, where the camera starts, looks, ends, looks]. Each one is a cut.
const SHOTS = [[-74, -64.25, [-1.6, 5.2, 16.5], [0, 3.2, 5], [-.9, 2.8, 14.3], [-.1, 2.4, 6]], [-64.25, -60.8, [2.5, 2.6, 10.6], [1.2, 2.1, 6.4], [2.1, 2.5, 10.1], [1.2, 2.15, 6.4]], [-60.8, -54.5, [-2.9, 2.5, 11], [-1.1, 2.25, 6.4], [-2.2, 2.6, 10.2], [-1.2, 2.3, 6.4]], [-54.5, -43.9, [1.7, 2.2, 10], [1.1, 2.1, 6.4], [.9, 2.9, 12.6], [.6, 2.3, 6.2]], [-43.9, -37.6, [-1.9, 2.5, 10.3], [-1.2, 2.3, 6.4], [-.7, 2.3, 12], [-.2, 2.6, 6.4]], [-37.6, -29, [0, 1.5, 13.4], [0, 4.6, 6.4], [0, 1.7, 10.6], [0, 3, 6.4]]];
const FROM = -74, TO = 74, mixed = (a, b, k) => a + (b - a) * k, angleAt = t => at(t)[0];
function at(t) {
  let i = 0; while (i < PATH.length - 2 && PATH[i + 1][0] <= t) i++;
  const p0 = PATH[Math.max(0, i - 1)], p1 = PATH[i], p2 = PATH[i + 1], p3 = PATH[Math.min(PATH.length - 1, i + 2)], w = p2[0] - p1[0], u = Math.min(1, Math.max(0, (t - p1[0]) / w));
  return [1, 2, 3, 4].map(n => { const slope = (a, b, c) => { const l = (b[n] - a[n]) / (b[0] - a[0] || 1), r = (c[n] - b[n]) / (c[0] - b[0] || 1); return l * r <= 0 ? 0 : 2 * l * r / (l + r); }, m1 = slope(p0, p1, p2) * w, m2 = slope(p1, p2, p3) * w, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[n] + (u3 - 2 * u2 + u) * m1 + (3 * u2 - 2 * u3) * p2[n] + (u3 - u2) * m2; });
}

/* ---------- the show: everything lands on a beat of the music ---------- */
function plan() {
  const all = [], roll = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(year * 7 + 1), who = [...names()].sort((a, b) => a.localeCompare(b)), RISE = .95;
  const add = (t, go, late = 1) => all.push([t, go, late]), beat = b => { const w = Math.floor(b), f = b - w; return (w + (f === .5 ? .64 : f)) * BEAT; };
  // a shell that opens exactly at time t, `side` metres across the picture and `back` metres behind the tower
  const shell = (t, kind, side, y, back, size = 1) => { const a = angleAt(t), n = roll() * 65536 | 0, X = Math.cos(a) * side - Math.sin(a) * back, Z = -Math.sin(a) * side - Math.cos(a) * back, k = .8 + roll() * .1; add(t - RISE, () => show.launch(kind, X * k, Z * k, X, y, Z, n, size, RISE)); };
  const comets = (t, n, tilt, up, colour, turn = 0) => add(t, () => { for (let i = 0; i < n; i++) { const a = (i + turn) / n * Math.PI * 2; show.comet(Math.sin(a) * 5.4, Math.cos(a) * 5.4, Math.sin(a) * tilt, up, Math.cos(a) * tilt, colour); } show.pulse(.6); });
  const wide = () => (roll() * 2 - 1) * 10;

  // midnight itself: low, middle and high at the same moment
  add(0, () => { show.blast(); mood.flash = calm ? .3 : 1.1; mood.colour.set('#ffd9a0'); }, 2);
  comets(.02, 20, 5, 15, '#ffb52b'); comets(.4, 14, 9, 11, '#ffffff', .5);
  shell(.12, 'willow', 0, 22, 9, 1.35); shell(.3, 'fan', -8, 17, 7, 1.1); shell(.3, 'fan', 8, 17, 7, 1.1); shell(.8, 'peony', -5, 23, 12, 1.2); shell(.8, 'peony', 5, 23, 12, 1.2); shell(1.6, 'crackle', 0, 25, 12, 1.4); shell(2, 'willow', -9, 20, 10, 1.15); shell(2, 'willow', 9, 20, 10, 1.15); shell(2.8, 'fan', 0, 19, 8, 1.5);
  add(.9, () => world.skyWrite('Happy', 'New Year'), 9);
  // the tune: one burst on the first beat of each bar, answered on the off beat, with comets every fourth bar
  for (let bar = 0; bar < 16; bar++) { const b = SWING + bar * 4, side = bar % 2 ? 1 : -1; if (bar % 4 === 3) { comets(beat(b), 16, 6, 14, bar % 8 === 3 ? '#12d69a' : '#ffb52b', bar / 8); shell(beat(b + 2), 'crackle', side * 3, 23, 11, 1.1); continue; } shell(beat(b), ['fan', 'peony', 'ring'][bar % 3], side * (4 + roll() * 5), 17 + roll() * 6, 7 + roll() * 5, 1.2); shell(beat(b + 1), ['peony', 'willow', 'crackle'][bar % 3], -side * (2 + roll() * 7), 20 + roll() * 6, 10 + roll() * 5, 1); shell(beat(b + 2.5), ['ring', 'palm', 'peony'][bar % 3], -side * (4 + roll() * 6), 16 + roll() * 6, 7 + roll() * 6, 1.05); }
  add(beat(SWING + 24), () => world.skyWrite(String(year)), 6);
  // Auld Lang Syne: everyone's names in lights
  const pairs = who.length > 6, slides = pairs ? Array.from({ length: Math.min(6, Math.ceil(who.length / 2)) }, (_, i) => who.slice(i * 2, i * 2 + 2)) : who.map(n => ['Happy ' + year, n]), each = Math.min(5.2, 64 * BEAT / slides.length);
  slides.forEach((l, i) => add(beat(AULD) + i * each, () => world.skyWrite(...l), 3)); add(beat(AULD) + slides.length * each, () => world.skyWrite(String(year)), 9);
  for (let bar = 0; bar < 16; bar++) { const b = AULD + bar * 4, side = bar % 2 ? 1 : -1; shell(beat(b), ['willow', 'heart', 'palm', 'willow'][bar % 4], side * (3 + roll() * 7), 18 + roll() * 6, 8 + roll() * 6, 1.15); shell(beat(b + 2), ['peony', 'fan', 'ring'][bar % 3], -side * (2 + roll() * 7), 17 + roll() * 6, 9, bar > 7 ? 1.1 : .9); if (bar > 7) shell(beat(b + 3), 'peony', wide(), 21 + roll() * 5, 13, 1.1); if (bar === 8) comets(beat(b), 20, 7, 14, '#ff2f4f'); }
  // the last push fills the sky on every hit
  [0, 1.5, 3, 4, 5.5, 7, 8, 9, 10, 11, 12, 12.5, 13, 13.5, 14, 14.5].forEach((q, i) => { const t = beat(SHOUT + q), side = i % 2 ? 1 : -1; shell(t, ['fan', 'peony', 'ring', 'crackle'][i % 4], side * (2 + i * .55), 15 + i * .6, 8 + roll() * 5, 1.1 + i * .03); shell(t + .06, i % 2 ? 'peony' : 'willow', -side * (1 + roll() * 9), 19 + roll() * 7, 12, 1.1); if (i % 4 === 0) comets(t, 14, 4 + i * .3, 14, i % 8 ? '#ffffff' : '#ffb52b', i * .2); });
  // one last giant boom, then slow golden rain
  const end = LAST * BEAT; add(end, () => { show.blast(); mood.flash = calm ? .3 : 1.4; mood.colour.set('#ffc56b'); }); [[0, 25, 1.7], [-9, 22, 1.35], [9, 22, 1.35], [-5, 27, 1.3], [5, 27, 1.3], [0, 18, 1.2]].forEach(([x, y, q], i) => shell(end + (i ? .1 + i * .07 : .02), 'willow', x, y, 9 + i, q)); comets(end, 24, 6, 16, '#ffb52b');
  for (let i = 0; i < 6; i++) shell(end + 2.6 + i * 1.3, 'willow', (i % 2 ? 1 : -1) * (2 + i * 1.3), 21, 11, .8);
  add(end + 12, () => world.skyWrite(), 99);
  for (let b = 0; b < LAST; b++) add(b * BEAT, () => show.pulse(b % 4 ? .35 : .8), .2);
  return all.sort((a, b) => a[0] - b[0]);
}

/* ---------- how the village is lit ---------- */
// The lights go out ring by ring from the edge as the ball comes down, then midnight switches them back on as the shockwave passes.
function light() {
  const low = calm ? .5 : .13;
  if (s === null || s < -RUN + 3 || s > FULL) { mood.dim = 1; mood.tree = 1; mood.power = () => 1; return; }
  if (s < 0) { const k = ease(-10.5, -2, s), last = ease(-1.15, -.95, s); const talk = ease(-75, -71, s) * .42; mood.dim = 1 - talk + (talk - .18) * ease(-29, -20, s) - .37 * k - (.45 - low) * last; mood.tree = 1 - ease(-5, -1, s); mood.power = d => 1 - ease(-1, 1, (s + 10) * 1.35 - (14 - d) * 1.1); return; }
  const back = calm ? ease(0, 2, s) : Math.min(1, s * 9), after = ease(56, 60, s) * (1 - ease(74, FULL, s)); mood.dim = low + (.86 - low) * back - after * .2 + (1 - .86) * ease(74, FULL, s); mood.tree = Math.min(1, s * 2.2); mood.power = d => s * 30 + 2 > d ? 1 : 0;
}
function tidy() { show.clear(); music.stop(); count(''); world.skyWrite(); list = null; counted = null; }

return {
  // `now` is the server's clock. Small differences are only the time the message took.
  setClock(now) { const d = now - Date.now(); ahead = Math.abs(d) > 1500 ? d : 0; },
  // Play the whole thing now, for this person only.
  rehearse(quick) {
    const m = midnight(), real = m === null ? Infinity : (m - clock()) / 1000;
    if (s !== null && s > -RUN && s < FULL) return false;
    if (real > 0 && real < RUN + FULL + 40) { toast('The real midnight is nearly here'); return false; }
    tidy(); rehearsal = performance.now() + (quick ? BALL : RUN) * 1000; return true;
  },
  // Jump past the speech to the ball. Only in a rehearsal: at the real midnight nobody can hurry the clock.
  skip() { if (this.skippable) rehearsal = performance.now() + BALL * 1000; },
  get skippable() { return rehearsal !== null && s !== null && s > -RUN && s < -BALL - 2; },
  // whether there is time for a rehearsal before the real thing
  get free() { const m = midnight(), real = m === null ? Infinity : (m - clock()) / 1000; return real < 0 || real > RUN + FULL + 40; },
  shot(cam, eye, aim) {
    const wide = cam.aspect > 1 ? .86 : 1, cut = SHOTS.find(c => s >= c[0] && s < c[1]) || (s < -29 ? SHOTS[0] : null);
    if (cut) { const k = ease(0, 1, (s - cut[0]) / (cut[1] - cut[0])) * .6 + Math.max(0, (s - cut[0]) / (cut[1] - cut[0])) * .4; eye.set(...[0, 1, 2].map(i => mixed(cut[2][i], cut[4][i], k))); aim.set(...[0, 1, 2].map(i => mixed(cut[3][i], cut[5][i], k) - (i === 1 && cam.aspect > 1 ? .45 : 0))); return; }
    const [a, d, y, look] = at(Math.max(s, -14)); eye.set(Math.sin(a) * d * wide, y, Math.cos(a) * d * wide); aim.set(0, look, 0);
    // from the host, tip back and up to the ball as it starts to fall
    if (s < -14) { const k = ease(-29, -14, s), [, , , , e, l] = SHOTS[5]; eye.set(mixed(e[0], eye.x, k), mixed(e[1], eye.y, k) - Math.sin(k * Math.PI) * .2, mixed(e[2], eye.z, k)); const u = ease(-29, -25.5, s); aim.set(0, mixed(mixed(l[1], 14.5, u), look + 1, ease(-24, -14, s)), mixed(l[2], 0, u)); if (s > -15) aim.y = mixed(aim.y, look, ease(-15, -14, s)); }
  },
  get filming() { return s !== null && s > FROM && s < TO; },
  get running() { return s !== null && s > -RUN && s < FULL; },
  // Called every frame. Returns the seconds since midnight for the ball, the words for the top of the screen, and whether to watch the sky.
  step() {
    const m = midnight(), real = m === null ? null : (clock() - m) / 1000;
    if (rehearsal !== null) { s = (performance.now() - rehearsal) / 1000; if (s > FULL || real !== null && real > -RUN - 1 && real < 0) { rehearsal = null; tidy(); began = null; } }
    if (rehearsal === null) {
      if (real === null) { s = null; light(); return { s: null, text: '', watch: false }; }
      if (real < 0) { began = null; s = real; }
      else { if (began === null) began = real > FULL - 25 ? clock() + 4000 : m; s = (clock() - began) / 1000; } // someone who comes in later on January 1 gets the show too
      if (s > FULL) { light(); count(''); return { s: null, text: 'Happy New Year ' + new Date(m).getFullYear() + '!', watch: false }; }
    }
    year = m === null ? new Date(clock()).getFullYear() + 1 : new Date(m).getFullYear();
    const whole = Math.ceil(-s);
    if (s > -240) music.ready();
    if (s > -RUN) music.play(s);
    if (s > -200 && s < -90 && !warned && rehearsal === null) { warned = true; toast('Nearly midnight. The party starts by the tree!', 6000); }
    if (whole > 0 && whole <= 10) { if (counted !== whole) { counted = whole; count(String(whole)); } } else count('');
    if (s > -5 && !list) { list = plan(); cue = 0; }
    while (list && cue < list.length && s >= list[cue][0]) { const [t, go, late] = list[cue++]; if (s - t < late) go(); }
    light();
    return { s, year, text: whole > 10 ? left(whole) + ' to ' + year : '', watch: s > -30 && s < TO };
  },
};
}
