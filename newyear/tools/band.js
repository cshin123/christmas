// The music for midnight: a small 1920s style swing band, written and played by this file.
// The first tune is original. The second is Auld Lang Syne, which is traditional.
// Mixing it live would be too much work for a phone, so it is played once here and saved as art/band.mp3.
// To make it again: open this in a browser with ../speech.js, call playBand(from, to) for each stretch of seconds, and join them up.
'use strict';
async function playBand(from, to) {
const { BEAT, SWING, AULD, SHOUT, LAST } = BAND, rate = 44100, LEAD = 30 - from, // starts thirty seconds early, so long notes and echoes from before are there
  out = (t, len) => t + len + 3 < from || t > to, Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
const ac = new Off(2, (to - from + 30) * rate, rate), dice = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(1927), hz = m => 440 * 2 ** ((m - 69) / 12);
const wire = (...n) => { n.reduce((a, b) => (a.connect(b), b)); return n[0]; }, gain = v => { const g = ac.createGain(); g.gain.value = v; return g; };
const pan = v => { if (!ac.createStereoPanner) return gain(1); const p = ac.createStereoPanner(); p.pan.value = v; return p; };
const filter = (type, f, q = .7) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; };
const noise = ac.createBuffer(1, rate * 2, rate); { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = dice() * 2 - 1; }

/* ---------- the ballroom ---------- */
const limit = ac.createDynamicsCompressor(); limit.threshold.value = -14; limit.ratio.value = 5; limit.attack.value = .004; limit.release.value = .18;
const dry = gain(.85), wet = gain(.34), hall = ac.createConvolver(), room = ac.createBuffer(2, rate * 2.4, rate);
for (let c = 0; c < 2; c++) { const d = room.getChannelData(c); let low = 0; for (let i = 0; i < d.length; i++) { low += ((dice() * 2 - 1) - low) * .5; d[i] = low * (1 - i / d.length) ** 3.2; } }
hall.buffer = room; wire(dry, limit); wire(dry, hall, wet, limit);
// a breath of complete silence just before midnight
const hush = gain(1); wire(limit, hush, ac.destination);
if (from < 0 && to >= 0) { hush.gain.setValueAtTime(1, LEAD - 1); hush.gain.linearRampToValueAtTime(0, LEAD - .92); hush.gain.setValueAtTime(1, LEAD - .02); }

/* ---------- the players. t is in seconds, midnight is 0 ---------- */
function shape(t, len, vol, up = .012, hold = .75) { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + up); g.gain.setTargetAtTime(vol * hold, t + up, .09); g.gain.setTargetAtTime(0, t + Math.max(up, len), .045); return g; }
function brass(m, t, len, vol, side = 0, wah = 1) { if (out(t, len)) return; t += LEAD; const f = filter('lowpass', 700, 1.1), top = Math.min(9000, 900 + hz(m) * 4.2 * wah); f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(top, t + .045); f.frequency.setTargetAtTime(top * .55, t + .05, .16); const g = shape(t, len, vol); wire(f, g, pan(side), dry); for (const d of [-7, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz(m) * .965, t); o.frequency.exponentialRampToValueAtTime(hz(m), t + .04); o.detune.value = d; if (len > .5) { const v = ac.createOscillator(), a = gain(0); v.frequency.value = 5.6; a.gain.setValueAtTime(0, t + .25); a.gain.linearRampToValueAtTime(13, t + .55); v.connect(a); a.connect(o.detune); v.start(t); v.stop(t + len + .3); } o.connect(f); o.start(t); o.stop(t + len + .3); } }
function clarinet(m, t, len, vol, side = .3) { if (out(t, len)) return; t += LEAD; const g = shape(t, len, vol, .02, .85), f = filter('lowpass', 2600), o = ac.createOscillator(); o.type = 'square'; o.frequency.value = hz(m); wire(o, f, g, pan(side), dry); o.start(t); o.stop(t + len + .3); }
function bass(m, t, len, vol) { if (out(t, len)) return; t += LEAD; const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + len + .12); const f = filter('lowpass', 900); wire(f, g, dry); for (const [k, type, v] of [[1, 'triangle', 1], [1, 'sine', .7], [2, 'triangle', .22]]) { const o = ac.createOscillator(); o.type = type; o.frequency.value = hz(m) * k; wire(o, gain(v), f); o.start(t); o.stop(t + len + .2); } }
function bell(m, t, len, vol) { if (out(t, len)) return; t += LEAD; for (const [k, v, l] of [[1, 1, 1], [2, .5, .7], [3.01, .22, .45], [5.4, .08, .2]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = hz(m) * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + len * l); wire(o, g, dry); o.start(t); o.stop(t + len * l + .02); } }
function strings(m, start, end, a, b) { if (out(start, end - start)) return; const t = start + LEAD, e = end + LEAD,  g = ac.createGain(), f = filter('lowpass', 1500); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a, t + .6); g.gain.linearRampToValueAtTime(b, e); g.gain.setTargetAtTime(0, e, .12); wire(f, g, dry); for (const d of [-9, 0, 8]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(t); o.stop(e + .8); } }
function hit(t, len, vol, type, f, q = .7, side = 0, to = f) { if (out(t, len)) return; t += LEAD; const s = ac.createBufferSource(), b = filter(type, f, q), g = ac.createGain(); s.buffer = noise; s.loop = true; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); wire(s, b, g, pan(side), dry); s.start(t, dice()); s.stop(t + len); }
function thud(t, vol, from = 110, to = 42, len = .3) { if (out(t, len)) return; t += LEAD; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + len * .6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); wire(o, g, dry); o.start(t); o.stop(t + len); }
const kick = (t, v = .5) => thud(t, v), snare = (t, v = .2) => { hit(t, .16, v, 'highpass', 1700); thud(t, v * .7, 230, 150, .1); }, ride = (t, v = .06) => hit(t, .13, v, 'highpass', 7500, .8, .35), crash = (t, v = .3) => { hit(t, 2.4, v, 'highpass', 4200, .5, -.3); hit(t, 1.2, v * .6, 'bandpass', 7800, .6, .4); };
const cheer = (t, len, v) => { if (out(t, len)) return; for (const [f, q, s] of [[900, 1.4, -.5], [1300, 1.8, .5], [2100, 1.6, 0]]) { const a = t + LEAD, n = ac.createBufferSource(), g = ac.createGain(); n.buffer = noise; n.loop = true; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(v, a + .5); for (let i = 1; i < len * 3; i++) g.gain.linearRampToValueAtTime(v * (1 - i / len / 3) * (.6 + dice() * .7), a + .5 + i / 3); g.gain.linearRampToValueAtTime(0, a + len + .5); wire(n, filter('bandpass', f, q), g, pan(s), dry); n.start(a, dice()); n.stop(a + len + .5); } };
const cork = t => { thud(t, .5, 900, 260, .07); hit(t + .03, .9, .05, 'highpass', 6000); };
const swing = b => { const w = Math.floor(b + 1e-6), f = b - w; return (w + (Math.abs(f - .5) < .01 ? .64 : f)) * BEAT; };

/* ---------- under the speech: soft and slow, then a drum roll and a fanfare for the host ---------- */
{ const s0 = -73, C2 = [['Dm', 38, [53, 57, 60, 64]], ['Gm', 43, [53, 58, 62, 65]], ['C7', 36, [52, 58, 62, 64]], ['F', 41, [52, 57, 60, 64]], ['Bb', 46, [53, 57, 62, 65]], ['E7', 40, [52, 56, 62, 65]], ['A7', 45, [55, 58, 61, 64]], ['Dm', 38, [53, 57, 60, 65]]];
  for (let t = s0; t < s0 + 2.6; t += .05) hit(t, .07, .02 + (t - s0) * .05, 'highpass', 1500); [[2.7, .2], [2.9, .2], [3.1, 1.1]].forEach(([q, l], i) => { [50, 57, 62, 65, 69].forEach((m, j) => brass(m + (i > 1 ? 5 : 0), s0 + q, l, .075, (j - 2) * .25)); }); crash(s0 + 3.1, .3); cheer(s0 + 3.1, 3.5, .03);
  for (let bar = 0; bar < 11; bar++) { const t = -69.2 + bar * 2.4, [, r, v] = C2[bar % 8]; bass(r, t, 1.1, .2); bass(r + 7, t + 1.2, 1.1, .16); v.forEach((m, i) => bell(m + 12, t + .6 + i * .09, 1.6, .022)); for (const q of [.6, 1.2, 1.8]) hit(t + q, .18, .016, 'highpass', 6000); strings(v[0], t, t + 2.3, .006, .008); strings(v[2], t, t + 2.3, .005, .007); if (bar % 2) clarinet(v[3] + 12, t + 1.2, 1, .022); }
  for (let t = -42.4; t < -37.35; t += .05) hit(t, .07, .012 + (t + 42.4) * .028, 'highpass', 1500);
  const e = -37.2; thud(e, 1, 95, 28, 1.8); crash(e, .5); cheer(e, 5.5, .06); [[0, .5, 0], [.62, .14, 3], [.8, .14, 5], [1.0, 1.7, 7]].forEach(([q, l, up]) => [46, 53, 58, 62, 65, 70, 74].forEach((m, j) => brass(m + up, e + q, l, .085, (j - 3) * .2))); [74, 77, 81, 86, 89, 93].forEach((m, i) => bell(m, e + 1 + i * .07, 1.4, .05)); crash(e + 1, .35);
  strings(57, -34.8, -30, .008, .016); strings(62, -34.8, -30, .008, .014); strings(65, -34.8, -30, .006, .014); }

/* ---------- while the ball comes down ---------- */
{ const walk = [38, 41, 45, 44, 38, 41, 45, 47, 43, 46, 50, 49, 45, 43, 40, 37];
  for (let i = 0; i < 50; i++) { const t = -30 + i * BEAT; if (i % 2 === 0) bass(walk[i / 2 % 16], t, .5, .2 + i * .004); if (i % 2) ride(t, .035 + i * .0008); if (i % 4 === 3) ride(t + .64 * BEAT, .03); if (i > 24 && i % 4 === 2) hit(t, .12, .04, 'bandpass', 2600); }
  [[8, 74, .5], [8.5, 77, .5], [9, 81, 2], [16, 73, .5], [16.5, 76, .5], [17, 79, 2], [24, 74, .5], [24.5, 77, .5], [25, 81, 1], [26.5, 80, .5], [27, 81, 2], [33, 82, .5], [33.5, 81, .5], [34, 79, 1], [35, 76, 1], [36, 73, 3], [42, 74, .5], [42.5, 77, .5], [43, 81, .5], [43.5, 86, 4]].forEach(([b, m, l]) => clarinet(m - 12, -30 + swing(b), l * BEAT, .05));
  strings(50, -30, -10, .004, .022); strings(57, -22, -10, .003, .018); strings(65, -18, -10, .003, .014);
  strings(45, -10, -1, .02, .06); [57, 61, 64, 67].forEach((m, i) => strings(m, -10 + i * 1.6, -1, .01, .045)); strings(76, -4.5, -1, .004, .05);
  for (let n = 10; n > 0; n--) { const v = 1 - n / 11; thud(-n, .45 + v * .5, 105, 55, .55); thud(-n + .28, .25 + v * .3, 95, 50, .4); brass(57 + (10 - n), -n, .34, .05 + v * .08); if (n < 6) brass(45 + (10 - n), -n, .34, .1); bell(81, -n, .8, .05); }
  for (let t = -5; t < -1; t += .05) hit(t, .07, .012 + (t + 5) * .035, 'highpass', 1500); }

/* ---------- midnight ---------- */
const chord = (ms, t, len, v) => ms.forEach((m, i) => brass(m, t, len, v, (i / (ms.length - 1) - .5) * 1.1, 1.3));
thud(0, 1.1, 90, 24, 2.6); thud(0, .7, 180, 40, .8); hit(0, 2, .5, 'lowpass', 2400, .7, 0, 160); crash(0, .5); cheer(.1, 9, .075); cheer(LAST * BEAT, 9, .075); [.15, .5, 1.05, 2.3, 28.9, 30.5, 61.3, 62.4].forEach(cork);
chord([38, 50, 57, 62, 65, 69, 74, 81], 0, 1.05, .12); { const r = [[3, 57], [3.5, 61], [4, 64], [4.5, 67], [5, 69], [5.5, 73], [6, 76], [6.5, 79]]; r.forEach(([b, m], i) => { brass(m, swing(b), .16, .13); snare(swing(b), .1 + i * .025); }); chord([45, 57, 61, 67, 73, 81], swing(7), .26, .1); }

/* ---------- the rhythm section, and one chorus of a new tune in D minor ---------- */
const NAMES = { Dm: [38, 0, 3, 7, 9], A7: [45, 0, 4, 7, 10], D7: [38, 0, 4, 7, 10], Gm: [43, 0, 3, 7, 10], E7: [40, 0, 4, 7, 10], C7: [36, 0, 4, 7, 10], F: [41, 0, 4, 7, 9], Bb: [46, 0, 4, 7, 9], G7: [43, 0, 4, 7, 10] };
function rhythm(first, bars, heat) { bars.forEach((n, i) => { const [root, ...up] = NAMES[n], b = first + i * 4; for (let q = 0; q < 4; q++) { bass(root + up[q] - (root > 43 && q ? 12 : 0), (b + q) * BEAT, .3, .34); kick((b + q) * BEAT, q % 2 ? .22 : .36); ride((b + q) * BEAT, .07); if (q % 2) { snare((b + q) * BEAT, .13 * heat); ride(swing(b + q + .5), .055); } }
    const v = [root + 12 + up[1], root + 12 + up[2], root + 12 + up[3]].map(m => m > 62 ? m - 12 : m); for (const q of [1, 3]) v.forEach((m, j) => { bass(m + 12, (b + q) * BEAT, .1, .045); if (j === 2) hit((b + q) * BEAT, .05, .05, 'bandpass', 2400); });
    if (i % 2) for (const q of [1.5, 3]) v.forEach((m, j) => brass(m + (m < 55 ? 12 : 0), swing(b + q), .13, .035 * heat, -.5 + j * .15)); if (i % 8 === 7) { for (let q = 2; q < 4; q += .5) snare(swing(b + q), .16 + q * .03); } if (i % 8 === 0) crash(b * BEAT, .2); }); }
const TUNE = '0:74:.5 .5:77:.5 1:81:1 2.5:80:.5 3:81:1 4.5:77:.5 5:74:1 6:77:.5 6.5:74:1 8:73:.5 8.5:76:.5 9:79:1 10.5:82:.5 11:81:1 12.5:79:.5 13:76:1 14:79:.5 14.5:76:1 16:76:.5 16.5:79:.5 17:82:1 18.5:81:.5 19:79:1 20.5:76:.5 21:73:1 22:76:.5 22.5:69:1 24:74:1 25:77:.5 25.5:81:2 28:84:1 29:81:.5 29.5:78:2 32:82:.5 32.5:86:.5 33:82:1 34.5:81:.5 35:79:1 36.5:82:.5 37:79:1 38:74:.5 38.5:79:1 40:81:.5 40.5:86:.5 41:81:1 42.5:80:.5 43:81:1 44.5:77:.5 45:74:1 46:77:.5 46.5:81:1 48:83:.5 48.5:80:.5 49:76:1 50:80:1 51:83:1 52:85:.5 52.5:81:.5 53:79:1 54:76:1 55:73:1 56:74:.5 57:74:.5 58:77:.5 58.5:81:1 60:82:.5 61:82:.5 62:79:.5 62.5:82:.5'.split(' ').map(s => s.split(':').map(Number));
const CHORUS = 'Dm Dm A7 A7 A7 A7 Dm D7 Gm Gm Dm Dm E7 A7 Dm C7'.split(' ');
// each tune note gets two more horns under it, on the nearest notes of the chord
function under(m, n) { const [root, ...up] = NAMES[n], out = []; for (let k = m - 3; out.length < 2 && k > m - 14; k--) if (up.includes(((k - root) % 12 + 12) % 12)) { out.push(k); k -= 2; } return out; }
function horns(m, b, len, n, v) { const t = swing(b), l = len * BEAT * .86; brass(m, t, l, v, -.1); brass(m - 12, t, l, v * .5, .25); under(m, n).forEach((k, i) => brass(k, t, l, v * .62, i ? .45 : -.45)); }
rhythm(SWING, CHORUS, 1); TUNE.forEach(([b, m, l]) => horns(m, SWING + b, l, CHORUS[b >> 2], .1));

/* ---------- Auld Lang Syne, swung ---------- */
const AULD_TUNE = '60:1 65:1.5 65:.5 65:1 69:1 67:1.5 65:.5 67:1 69:1 65:1.5 65:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 74:1 72:1.5 69:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3'.split(' ').map(s => s.split(':').map(Number));
const AULD_BARS = 'F C7 F Bb F C7 Bb F F C7 F Bb F C7 Bb F'.split(' ');
rhythm(AULD, AULD_BARS, 1.2); { let b = -1; for (const [m, l] of AULD_TUNE) { const n = AULD_BARS[Math.max(0, b) >> 2], high = b >= 31; horns(m + 12, AULD + b, l, n, high ? .12 : .1); if (high) bell(m + 24, swing(AULD + b), l * BEAT + .7, .05); b += l; } }
// a clarinet dances over the top of the second half
[[33, 84], [33.5, 86], [34, 89], [34.5, 93], [35, 91], [37.5, 88], [38, 91], [38.5, 94], [41, 89], [41.5, 93], [42, 96], [45, 94], [45.5, 91], [46, 89], [46.5, 86], [49.5, 89], [50, 93], [50.5, 96], [53, 94], [53.5, 91], [54, 88], [57, 86], [57.5, 89], [58, 94], [58.5, 98]].forEach(([b, m]) => clarinet(m, swing(AULD + b), .2, .035));

/* ---------- the last push: hits climbing step by step, then the biggest chord of all ---------- */
[[0, 65], [1.5, 65], [3, 66], [4, 67], [5.5, 67], [7, 68], [8, 69], [9, 70], [10, 71], [11, 72], [12, 74], [12.5, 74], [13, 76], [13.5, 76], [14, 77], [14.5, 79]].forEach(([b, m]) => { const t = swing(SHOUT + b); chord([m - 24, m - 12, m - 8, m - 5, m, m + 4, m + 12], t, .2, .085); kick(t, .6); snare(t, .24); crash(t, .12); });
for (let t = (SHOUT + 8) * BEAT; t < (LAST - .5) * BEAT; t += .05) hit(t, .07, .03 + (t - (SHOUT + 8) * BEAT) * .035, 'highpass', 1500);
{ const t = LAST * BEAT; thud(t, 1.1, 90, 24, 2.8); hit(t, 2.2, .5, 'lowpass', 2400, .7, 0, 160); crash(t, .55); chord([41, 53, 57, 60, 65, 69, 72, 77, 81, 84], t, 2.4, .1); strings(53, t + 1.5, 77, .02, .006); strings(60, t + 1.5, 77, .016, .004); strings(69, t + 1.5, 77, .012, .004);
  let at = t + 3.2; for (const [m, l] of AULD_TUNE.slice(-14)) { bell(m + 12, at, l * .72 + 1.6, .12); at += l * .72; } }
return ac.startRendering(); // the first thirty seconds are the run-up
}
