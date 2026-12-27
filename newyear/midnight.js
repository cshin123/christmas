// The countdown to midnight, and the show when it gets there.
//
// Midnight is each phone's own midnight. Phones with a wrong clock are put right by the live server,
// so everyone in the same time zone counts down together, and every phone works out the same show.
'use strict';
function makeMidnight({ world, tone, hiss, toast, bang, names, practice }) {
const PRACTICE_FROM = 20, SHOW = 78; // seconds
let ahead = 0, shift = 0, began = null, counted = null, cue = 0, list = [], entered = false, warned = false;
const clock = () => Date.now() + ahead + shift;

// The midnight that matters now: this New Year's in December, or the one just gone on January 1.
function midnight() {
  const d = new Date(clock());
  if (d.getMonth() === 11) return new Date(d.getFullYear() + 1, 0, 1).getTime();
  if (d.getMonth() === 0 && d.getDate() === 1) return new Date(d.getFullYear(), 0, 1).getTime();
  return null;
}
const two = n => String(n).padStart(2, '0');
function left(s) {
  const d = s / 86400 | 0, h = (s / 3600 | 0) % 24, m = (s / 60 | 0) % 60;
  if (d) return `${d} ${d === 1 ? 'day' : 'days'} ${h} h ${two(m)} m`;
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`;
}

/* ---------- Auld Lang Syne, on bells: note:beats ---------- */
const TUNE = '60:1 65:1.5 65:.5 65:1 69:1 67:1.5 65:.5 67:1 69:1 65:1.5 65:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 74:1 72:1.5 69:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3';
const CHORDS = [[53, 57, 60], [48, 52, 55], [53, 57, 60], [46, 50, 53], [53, 57, 60], [48, 52, 55], [46, 50, 53], [53, 57, 60]], BEAT = .52;
function song(from) {
  let t = 0;
  for (const s of TUNE.split(' ')) { const [m, b] = s.split(':').map(Number), at = t * BEAT - from; if (at >= 0) { tone(m + 12, at, b * BEAT + 1, .13); tone(m, at, b * BEAT + .5, .1, 'triangle'); } t += b; }
  for (let bar = 0; bar < 16; bar++) { const at = (1 + bar * 4) * BEAT - from; if (at >= 0) CHORDS[bar % 8].forEach((m, i) => { tone(m, at, 4 * BEAT + .3, .075, 'triangle'); if (i) tone(m + 12, at + 2 * BEAT, 1.4, .035); }); }
}
const toll = () => [[53, .3, 3.5], [65, .16, 3], [68, .09, 2.2], [72, .08, 2], [77, .06, 1.5]].forEach(([m, v, l]) => tone(m, 0, l, v));

/* ---------- the show, in seconds after midnight ---------- */
function plan(year) {
  const all = [], who = [...names()].sort((a, b) => a.localeCompare(b)).slice(0, 7), dice = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(year * 7 + 1);
  all.push([0, late => { world.sign(''); if (late < 3) { toll(); bang(1); } song(late); }], [.1, () => world.skyWrite('Happy', 'New Year')], [9, () => world.skyWrite(String(year))]);
  who.forEach((n, i) => all.push([17 + i * 5, () => world.skyWrite('Happy 2027'.replace('2027', year), n)]));
  all.push([17 + who.length * 5, () => world.skyWrite(String(year))], [SHOW - 8, () => world.skyWrite()]);
  // volleys at the start and end, and a steady run between, all round the village so nobody misses it
  for (let t = 0; t < SHOW - 10; t += t < 8 || t > SHOW - 22 ? .38 : 1.25) { const a = dice() * Math.PI * 2, d = 8 + dice() * 9, r = dice() * 6.3, n = dice() * 65536 | 0, up = dice() * 4; all.push([t, late => { if (late < 1) world.firework(Math.sin(a) * d, Math.cos(a) * d, r, n, up); }]); }
  return all.sort((a, b) => a[0] - b[0]);
}
function start(at) { began = at; cue = 0; list = null; }

return {
  // `now` is the server's clock. Small differences are only the time the message took.
  setClock(now) { if (practice) return; const d = now - Date.now(); ahead = Math.abs(d) > 1500 ? d : 0; },
  enter() {
    entered = true;
    if (practice) { const d = new Date(); shift = new Date(d.getFullYear() + (d.getMonth() > 5 ? 1 : 0), 0, 1).getTime() - PRACTICE_FROM * 1000 - Date.now() - ahead; }
  },
  // Called every frame. Returns the words for the top of the screen, and whether to watch the sky.
  step() {
    const m = midnight();
    if (m === null || !entered) { world.sign(''); return { text: '', watch: false }; }
    const year = new Date(m).getFullYear(), s = (m - clock()) / 1000;
    if (s > 0) {
      began = null;
      const whole = Math.ceil(s);
      if (whole <= 60 && !warned) { warned = true; if (whole > 13) toast('Nearly midnight. Look up!'); }
      if (whole <= 10) { world.sign(String(whole), true); if (counted !== whole) { counted = whole; tone(whole > 3 ? 69 : 76, 0, .5, .2, 'triangle'); tone(45, 0, .25, .3); if (whole === 1) hiss(0, 1, .16, 'bandpass', 300, 6000); } }
      else world.sign(left(whole));
      return { text: whole <= 10 ? '' : left(whole) + ' to ' + year, watch: whole <= 15 };
    }
    if (began === null) start(-s > SHOW - 25 ? clock() + 2500 : m); // someone who comes in later on January 1 gets the show too
    const t = (clock() - began) / 1000;
    if (t >= 0 && !list) list = plan(year);
    while (list && cue < list.length && t >= list[cue][0]) { const [at, go] = list[cue++]; go(t - at); }
    if (t < 0 || t > SHOW - 6) world.sign(String(year));
    return { text: t < 0 || t > SHOW ? 'Happy New Year ' + year + '!' : '', watch: t > -1 && t < 40 };
  },
};
}
