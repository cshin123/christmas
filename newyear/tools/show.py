"""The midnight show's music, played by a sampled 1920s swing band. python3 show.py out.wav
The first tune is original. The second is Auld Lang Syne, which is traditional. The times match newyear/speech.js."""
import sys
from band import *
BEAT, SWING, AULD, SHOUT, LAST, LEAD, END = .4, 8, 72, 136, 152, 78, 80.6
mx = Mix(-LEAD, END); N = lambda *a, **k: note(mx, *a, **k); C = X + '../crowd/'
J = lambda s=.008: rng.normal(0, s)
def swing(b): w = np.floor(b + 1e-6); f = b - w; return (w + (.64 if abs(f - .5) < .01 else f)) * BEAT

# ---- the players ----
def tpt(m, t, d, v=.8, vol=1., pan=.25, other=0, **k):
    i = trumpetS if d < .2 else trumpetV if d > .55 and v < .9 else trumpet
    N('brass', i, m, t + J(), max(d, .09), v, vol, pan, other, rel=.07 if d < .3 else .1, cents=rng.normal(0, 5), scoop=k.pop('scoop', .35 if d > .25 else 0), vib=k.pop('vib', 0 if i is trumpetV else 11), **k)
def tbn(m, t, d, v=.8, vol=1., pan=-.25, other=0, **k):
    while m > 68: m -= 12
    N('brass', boneS if d < .2 else bone, m, t + J(), max(d, .1), v, vol, pan, other, rel=.09, cents=rng.normal(0, 5), scoop=k.pop('scoop', .4 if d > .25 else 0), vib=9, **k)
def alto(m, t, d, v=.7, vol=1., pan=0., other=0, **k): N('reeds', sax, m, t + J(), max(d, .1), v, vol, pan, other, rel=.07, cents=rng.normal(0, 6), scoop=k.pop('scoop', .5 if d > .2 else .15), vib=k.pop('vib', 14), **k)
def clarinet(m, t, d, v=.6, vol=1., pan=.35, **k): N('reeds', clarS if d < .16 else clar, m, t + J(.006), max(d, .09), v, vol, pan, rel=.06, scoop=k.pop('scoop', .3 if d > .3 else 0), vib=k.pop('vib', 8), **k)
def bass(m, t, d, v=.7, vol=1.):
    while m < 28: m += 12
    N('bass', upright, m, t + J(.005), d, v, vol, 0, rel=.07, level=True)
def keys(m, t, d, v=.5, vol=1., pan=-.4): N('keys', piano, m, t + J(.005), d, v, vol, pan + (m - 60) * .008, rel=.12)
def bell(m, t, v=1.): N('bells', glock, m if m > 78 else m + 12, t, 2, .5, .8 * v, .3, tail=True)
def pluck(m, t, v=1., pan=-.3): N('bells', harp, m, t + J(.004), 3, .5, v, pan, tail=True)
def bow(ms, a, b, lo, hi, trem=False, vol=1.):
    """a string section holding a chord that swells from lo to hi"""
    for m in ms:
        i, p = ((vcT if trem else vc, .35) if m < 55 else (vlaT if trem else vla, .12) if m < 65 else (vlnT if trem else vln, -.35))
        N('strings', i, m, a + J(.015), b - a, .75, vol, p, 0, rel=.3, att=.35, swell=(lo, (lo + hi) / 2.2, hi))
        if m >= 48 and not trem: N('strings', i, m, a + .02 + J(.02), b - a, .3, vol * .6, p * .5, 1, rel=.3, att=.45, cents=7, swell=(lo, (lo + hi) / 2.2, hi))
K = D + '%s/%s/%s_%s_%s_*'
def kit(part, how, t, v, vol, close=None, cut=None, pan=0., off=0.):
    hit(mx, 'drums', K % ('oh', part, 'oh', part, how), t, v, vol, pan, cut=cut, off=off)
    hit(mx, 'drums', K % ('room', part, 'room', part, how), t, v, vol * .3, pan, cut=cut, off=off)
    if close: hit(mx, 'drums', K % (close, part, close, part, how), t, v, vol * .75, 0, cut=cut, off=off)
kick = lambda t, v=.6, vol=None: kit('kick', 'snon', t + J(.004), v, v * .7 if vol is None else vol, 'kickmic')
snare = lambda t, v=.6: kit('snare', 'center' if v < .8 else 'rimshot', t + J(.004), v, .12 + v * v * .75, 'snaremic')
ride = lambda t, v=.5: kit('ride', 'ride', t + J(.004), v, .1 + v * .22, pan=.15)
hat = lambda t, v=.5, how='pedal': kit('hh', how, t + J(.004), v, .08 + v * .25, pan=-.2)
tom = lambda t, v=.6, hi=0: kit('htom' if hi else 'ltom', 'center', t + J(.004), v, .3 + v * .5)
crash = lambda t, v=.8, vol=.6: (kit('crash', 'crash', t, v, vol, pan=-.15), kit('ride', 'ride', t, .9, vol * .2))
clash = lambda t, vol=.6: hit(mx, 'perc', V + 'Percussion/cymbal-crash1_ff_rr*', t, .9, vol)
def bigdrum(t, v=1., vol=1.): hit(mx, 'perc', V + 'Percussion/BDrumNewhit_v*', t, v, vol * 1.5)
def timp(t, m, v=.7, vol=.8, roll=0.):
    i = timpani; tune = {1: 41, 2: 45, 3: 49, 4: 52, 5: 54}
    z = min(tune, key=lambda q: abs(tune[q] - m)); f = 'Percussion/Timpani/' + (f'Rolls/Timpani{z}_Roll_v*' if roll else f'Timpani{z}_Hit_v*')
    hit(mx, 'perc', V + f, t, v, vol, .3, rate=2 ** ((m - tune[z]) / 12), cut=roll or None)
def roll(a, b, lo, hi, tenor=False):
    """a drum roll, single strokes getting closer and louder"""
    t = a; i = 0
    while t < b:
        u = (t - a) / (b - a); v = lo + (hi - lo) * u ** 1.4; kit('snare', 'center', t + J(.003), v, (.05 + v * v * .6) * (1 if i % 2 else .86), 'snaremic', cut=.12); t += .058; i += 1
def swell(t, vol=.8, long=False): # a cymbal that grows and peaks at t
    f = 'susCymb1-cresc-Median_v1' if long else 'susCymb1-cresc-Short_v1'; hit(mx, 'perc', V + f'Percussion/{f}.wav', t - (3.3 if long else 1.2), .5, vol, .1, cut=(3.3 if long else 1.2) + .3)
def crowd(f, t, d, vol, pan=0., start=0., fin=.25, fout=1.2):
    x = load(C + f + '.wav')[int(start * SR):]; n = min(len(x), int(d * SR)); y = x[:n] / (np.percentile(np.abs(x[:n]), 97) + 1e-6) * .12
    y = eq(y, 'high', 160); y = y * curve(n, [(0, 0), (fin, 1), (max(fin, n / SR - fout), 1), (n / SR, 0)])[:, None]; mx.put('crowd', y.astype('float32'), t, pan, vol)
def cheer(t, d, vol):
    crowd('221568', t, d, vol, -.55, start=.6); crowd('346685', t + .05, d, vol * .8, .6, start=2); crowd('221567', t + .1, min(d, 8), vol * .7, .25); crowd('267247', t, d, vol * .5, -.1)
_c = load(C + '434143.wav'); POPS = [int(i) * 441 for i in np.flatnonzero(env(_c, 441) > .25)]; POPS = [p for i, p in enumerate(POPS) if i == 0 or p - POPS[i - 1] > SR // 4]
def cork(t, i=0): p = POPS[i % len(POPS)]; y = _c[max(0, p - 700):p + 9000].copy(); y[-3000:] *= np.linspace(1, 0, 3000)[:, None]; mx.put('perc', y, t, (-.6, .5, .1, -.3)[i % 4], .8)
def hornchord(ms, t, d, v=.9, vol=1., scoop=.3, fall=0.):
    """the whole brass section: trombones below, trumpets above, two to a note where the chord is thin"""
    ms = sorted(set(ms)); lo = [m for m in ms if m < 62]; hi = [m for m in ms if m >= 62]
    if lo: N('brass', tubaS if d < .25 else tuba, lo[0] if lo[0] < 50 else lo[0] - 12, t + J(.005), d, v, vol * .7, -.1, rel=.09)
    for i, m in enumerate(lo): tbn(m, t, d, v, vol * .9, -.55 + i * .2, i % 2, scoop=scoop, fall=fall)
    for i, m in enumerate(hi): tpt(min(m, 88), t, d, v, vol * (.95 if i < len(hi) - 1 else 1.05), .55 - i * .18, i % 2, scoop=scoop, fall=fall)
    for i, m in enumerate([m for m in ms if 55 <= m <= 80][:4]): alto(m, t, d, min(v, .85), vol * .5, -.3 + i * .2, scoop=scoop, fall=fall)

# ---- under the speech: soft and slow, then a drum roll and a fanfare for the host ----
s0 = -73
roll(s0, s0 + 2.62, .15, .75)
for q, l, up in [(2.7, .15, 0), (2.9, .15, 0), (3.1, 1.15, 5)]: hornchord([m + up for m in (50, 57, 62, 65, 69)], s0 + q, l, .8, .75)
crash(s0 + 3.1, .7, .5); kick(s0 + 3.1, .9); timp(s0 + 3.1, 43, .8); crowd('277024', s0 + 3.2, 4.2, .55, -.4); crowd('334941', s0 + 3.25, 4.5, .55, .4)
C2 = [(38, [53, 57, 60, 64]), (43, [53, 58, 62, 65]), (36, [52, 58, 62, 64]), (41, [52, 57, 60, 64]), (46, [53, 57, 62, 65]), (40, [52, 56, 62, 65]), (45, [55, 58, 61, 64]), (38, [53, 57, 60, 65])]
SING = [[(0, 69, 1.1), (1.2, 74, 1.1)], [(0, 70, 1.6), (1.8, 69, .5)], [(0, 67, 1.1), (1.2, 70, 1.1)], [(0, 69, 2.2)], [(0, 65, 1.1), (1.2, 69, 1.1)], [(0, 68, 1.6), (1.8, 71, .5)], [(0, 70, 1.1), (1.2, 67, 1.1)], [(0, 65, 2.2)]]
for bar in range(11):
    t = -69.2 + bar * 2.4; r, v = C2[bar % 8]
    bass(r, t, 1.1, .45, .8); bass(r + 7 if r < 43 else r - 5, t + 1.2, 1.05, .4, .7)
    for i, m in enumerate(v): keys(m, t + .6 + i * .012, 1.4, .3, .33); keys(m, t + 1.8 + i * .012, .5, .25, .24)
    pluck(v[0] + 12, t + .02, .35)
    for q in (.6, 1.2, 1.8): kit('snare', 'stickshot1' if False else 'center', t + q, .05, .05, cut=.15)
    hat(t + .6, .3); hat(t + 1.8, .3); bow([v[0], v[2]], t, t + 2.45, .3, .42, vol=.75); bow([v[1] + 12], t, t + 2.45, .2, .3, vol=.7)
    for q, m, l in SING[bar % 8]: (clarinet(m, t + q, l, .35, .42) if bar % 4 < 2 else N('brass', harmon, m, t + q, l, .3, .5, .3, vib=10, rel=.12, scoop=.3))
roll(-42.4, -37.32, .08, .95); timp(-41, 41, .5, .5, roll=3.6); swell(-37.2, .7, True)
e = -37.2; bigdrum(e, 1, .8); crash(e, .95, .7); clash(e, .35); timp(e, 46, .95, 1.1); cheer(e + .1, 3.6, .55)
for q, l, up in [(0, .42, 0), (.62, .13, 3), (.8, .13, 5), (1.0, 1.7, 7)]: hornchord([m + up for m in (46, 53, 58, 62, 65, 70, 74)], e + q, l, .95, .85); kick(e + q, .8); snare(e + q, .8 if q else .9)
for i, m in enumerate((74, 77, 81, 86, 89, 93)): bell(m, e + 1 + i * .07, .5); pluck(m - 12, e + 1 + i * .06, .7)
crash(e + 1, .8, .5); bow([57, 62, 65, 69], -35, -29.8, .1, .3, trem=True)

# ---- while the ball comes down ----
walk = [38, 41, 45, 44, 38, 41, 45, 47, 43, 46, 50, 49, 45, 43, 40, 37]
for i in range(50):
    t = -30 + i * BEAT; h = i / 50
    if i % 2 == 0: bass(walk[i // 2 % 16], t, .7, .5 + h * .3, .85)
    if i % 2: hat(t, .35 + h * .3)
    kit('snare', 'crossstick', t, .4, .16 + h * .12, cut=.2) if i % 4 == 3 else None
    if i % 4 == 1 and i > 16: ride(t, .3 + h * .2)
    if i % 4 == 3 and i > 16: ride(t + .64 * BEAT, .25)
    if i % 8 == 1: [keys(m, t + .01 * j, .3, .35, .35) for j, m in enumerate({0: (53, 57, 62), 1: (53, 57, 62), 2: (55, 58, 62), 3: (52, 55, 61)}[i // 8 % 4])]
for b, m, l in [(8, 74, .5), (8.5, 77, .5), (9, 81, 2), (16, 73, .5), (16.5, 76, .5), (17, 79, 2), (24, 74, .5), (24.5, 77, .5), (25, 81, 1), (26.5, 80, .5), (27, 81, 2), (33, 82, .5), (33.5, 81, .5), (34, 79, 1), (35, 76, 1), (36, 73, 3), (42, 74, .5), (42.5, 77, .5), (43, 81, .5), (43.5, 86, 4)]:
    clarinet(m - 12, -30 + swing(b), l * BEAT * .95, .55, .85, .2, scoop=.6 if l > 1 else .2)
    if b > 23: N('brass', muted, m - 12, -30 + swing(b), l * BEAT * .9, .5, .3, .5, rel=.08)
bow([50, 57], -30, -20, .15, .4); bow([50, 57, 65], -20, -10, .35, .7)
bow([45, 57, 61, 64], -10, -1, .4, 1.25, trem=True); bow([67, 73, 76], -5.5, -1, .3, 1.3, trem=True); N('strings', cb, 33, -10, 9, .8, 1, .4, rel=.15, att=.5, swell=(.4, .7, 1.2))
for n in range(10, 0, -1):
    v = 1 - n / 11; timp(-n, 45, .5 + v * .5, .5 + v * .6); tom(-n, .5 + v * .4); tom(-n + .28, .35 + v * .4, 1); bigdrum(-n, .3 + v * .6, .3 + v * .4)
    m = 57 + 10 - n; tbn(m if m < 66 else m - 12, -n, .36, .55 + v * .4, .5 + v * .5); tpt(m + (12 if n < 5 else 0), -n, .34, .5 + v * .45, .45 + v * .45); bell(81, -n, .55); N('bells', piano, 93, -n, 1, .6, .25, .3, tail=True)
    if n < 6: hornchord([45 + 10 - n, 52 + 10 - n, 57 + 10 - n], -n, .34, .8, .6)
roll(-5, -1.0, .1, .95); swell(-1.05, 1.0, True)

# ---- midnight ----
D9 = [38, 50, 57, 62, 65, 69, 74, 77, 81, 86]
bigdrum(0, 1, 1.4); bigdrum(.02, .9, .7); timp(0, 50, 1, 1.4); clash(0, .85); crash(0, 1, .9); hit(mx, 'perc', V + 'Percussion/gongHit_f.wav', 0, 1, .5); hornchord(D9, 0, 1.0, 1, 1.05, fall=.0); bow([50, 62, 69, 74, 77], 0, 1.3, 1, .7)
cheer(.05, 10, 1.0); cheer(LAST * BEAT + .1, 9, 1.05); [cork(t, i) for i, t in enumerate((.15, .5, 1.05, 2.3, 28.9, 30.5, 61.3, 62.4))]
for i in range(10): bell((74, 77, 81, 86, 89, 93, 98, 101, 98, 101)[i], .08 + i * .06, .5)
for i, (b, m) in enumerate([(3, 57), (3.5, 61), (4, 64), (4.5, 67), (5, 69), (5.5, 73), (6, 76), (6.5, 79)]):
    t = swing(b); tbn(m, t, .16, .85); tpt(m if m > 60 else m + 12, t, .16, .85, .8); alto(m, t, .16, .8, .6); snare(t, .4 + i * .06); kick(t, .5) if i % 2 == 0 else None
hornchord([45, 57, 61, 67, 73, 79, 85], swing(7), .24, .95, .9); kick(swing(7), .9); snare(swing(7), .95)

# ---- the rhythm section ----
NAMES = dict(Dm=(38, 0, 3, 7, 9), A7=(45, 0, 4, 7, 10), D7=(38, 0, 4, 7, 10), Gm=(43, 0, 3, 7, 10), E7=(40, 0, 4, 7, 10), C7=(36, 0, 4, 7, 10), F=(41, 0, 4, 7, 9), Bb=(46, 0, 4, 7, 9))
def rhythm(first, bars, heat):
    for i, n in enumerate(bars):
        root, *up = NAMES[n]; b = first + i * 4; nxt = NAMES[bars[(i + 1) % len(bars)]][0]
        line = [root, root + up[1], root + up[2], nxt + rng.choice([-1, 1])] if i % 2 == 0 or nxt != root else [root + 12 if root < 41 else root, root + up[3], root + up[2], root + up[1]]
        for q in range(4):
            t = (b + q) * BEAT; m = line[q]; m = m - 12 if m > 52 else m
            bass(m, t, .36, .7 + .15 * (q % 2 == 0), 1.0); kick(t, .45 if q % 2 == 0 else .3, .22 if q % 2 == 0 else .12)
            ride(t, .55 + .1 * (q % 2)); keys(0, 0, 0) if False else None
            if q % 2: hat(t, .7); ride(swing(b + q + .5), .45); snare(t, .35 * heat)
            elif rng.random() < .3: snare(swing(b + q + .5), .12)
        top = sorted({(root + u - 60) % 12 + 60 for u in up[1:]} | {(root + up[2] - 48) % 12 + 53})
        for q in ((1, 2.5) if i % 2 else (0, 1.5, 3)):
            for j, m in enumerate(top): keys(m, swing(b + q) + j * .004, .16, .6, .42)
        for q in range(4): # the guitar's place in the band: short chords on every beat, on low strings of the piano
            for m in top[:2]: keys(m - 12, (b + q) * BEAT, .1, .4, .2, .4)
        if i % 8 == 7:
            for k, (q, h) in enumerate([(2, 0), (2.33, 0), (2.67, 1), (3, 1), (3.33, 2), (3.67, 2)]): snare((b + q) * BEAT, .5 + k * .07) if h == 0 else tom((b + q) * BEAT, .6 + k * .06, 2 - h)
        if i % 8 == 0: crash(b * BEAT, .8, .5); kick(b * BEAT, .9, .5)
CH = lambda n: {(NAMES[n][0] + u) % 12 for u in NAMES[n][1:]}
def under(m, n, k=3):
    """the next notes of the chord below m, for the players harmonising it"""
    o, q = [], m - 3
    while len(o) < k and q > m - 17:
        if q % 12 in CH(n): o.append(q); q -= 2
        q -= 1
    return o
def lead(m, b, l, n, vol=1., hot=False, high=False):
    t = swing(b); d = l * BEAT * (.92 if l >= 1 else .8) if l > .5 else .15 if (b % 1) else .2; v = .85 if not hot else .97; f = 1.5 if l >= 1.5 and hot else 0
    tpt(m, t, d, v, 1.05 * vol, .15, fall=f); tpt(m, t, d, v * .8, .5 * vol, .4, 1)
    for i, k in enumerate(under(m, n)): (tpt(k, t, d, v * .85, .6 * vol, .35 + i * .15) if i < 2 and k > 60 else None); alto(k - (12 if k > 80 else 0), t, d, .7, .55 * vol, -.3 + i * .2)
    alto(m - 12, t, d, .8, .8 * vol, -.15); tbn(m - 12, t, d, v, .75 * vol, -.35); [tbn(k - 12, t, d, .75, .5 * vol, -.5 + i * .15) for i, k in enumerate(under(m, n, 2))]
def reeds(m, b, l, n, vol=1.):
    t = swing(b); d = l * BEAT * .95 if l > .5 else .17
    clarinet(m, t, d, .7, .75 * vol, .1); alto(m - (12 if m > 80 else 0), t, d, .75, .95 * vol, -.1); [alto(k - (12 if m > 80 else 0), t, d, .65, .7 * vol, (-.45, .35, .55)[i], i % 2) for i, k in enumerate(under(m, n))]; alto(max(m - 12, 50), t, d, .7, .6 * vol, .15, 1)
TUNE = [tuple(map(float, s.split(':'))) for s in '0:74:.5 .5:77:.5 1:81:1 2.5:80:.5 3:81:1 4.5:77:.5 5:74:1 6:77:.5 6.5:74:1 8:73:.5 8.5:76:.5 9:79:1 10.5:82:.5 11:81:1 12.5:79:.5 13:76:1 14:79:.5 14.5:76:1 16:76:.5 16.5:79:.5 17:82:1 18.5:81:.5 19:79:1 20.5:76:.5 21:73:1 22:76:.5 22.5:69:1 24:74:1 25:77:.5 25.5:81:2 28:84:1 29:81:.5 29.5:78:2 32:82:.5 32.5:86:.5 33:82:1 34.5:81:.5 35:79:1 36.5:82:.5 37:79:1 38:74:.5 38.5:79:1 40:81:.5 40.5:86:.5 41:81:1 42.5:80:.5 43:81:1 44.5:77:.5 45:74:1 46:77:.5 46.5:81:1 48:83:.5 48.5:80:.5 49:76:1 50:80:1 51:83:1 52:85:.5 52.5:81:.5 53:79:1 54:76:1 55:73:1 56:74:.5 57:74:.5 58:77:.5 58.5:81:1 60:82:.5 61:82:.5 62:79:.5 62.5:82:.5'.split()]
CHORUS = 'Dm Dm A7 A7 A7 A7 Dm D7 Gm Gm Dm Dm E7 A7 Dm C7'.split()
rhythm(SWING, CHORUS, 1.)
for b, m, l in TUNE: # brass, then the reeds take the middle with the brass answering, then everybody
    n = CHORUS[int(b) // 4]; m = int(m)
    if 32 <= b < 48: reeds(m, SWING + b, l, n)
    else: lead(m, SWING + b, l, n, hot=b >= 48)
def stab(b, n, vol=.6, d=.13): r, *up = NAMES[n]; hornchord(sorted({(r + u) % 12 + o for u, o in zip(up, (48, 60, 60, 60))} | {(r + up[1]) % 12 + 72}), swing(b), d, .85, vol); kick(swing(b), .6)
for bar in (8, 9, 10, 11): stab(SWING + bar * 4 + 2, CHORUS[bar]); stab(SWING + bar * 4 + 3.5, CHORUS[bar], .7)
for bar in (1, 3, 5): stab(SWING + bar * 4 + 3.5, CHORUS[bar], .35)

# ---- Auld Lang Syne, swung ----
SYNE = [tuple(map(float, s.split(':'))) for s in '60:1 65:1.5 65:.5 65:1 69:1 67:1.5 65:.5 67:1 69:1 65:1.5 65:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 74:1 72:1.5 69:.5 69:1 72:1 74:3 74:1 72:1.5 69:.5 69:1 65:1 67:1.5 65:.5 67:1 69:1 65:1.5 62:.5 62:1 60:1 65:3'.split()]
BARS = 'F C7 F Bb F C7 Bb F F C7 F Bb F C7 Bb F'.split()
rhythm(AULD, BARS, 1.25); b = -1
for m, l in SYNE:
    n = BARS[max(0, int(b)) >> 2]; high = b >= 31; lead(int(m) + 12, AULD + b, l, n, 1.05 if high else .95, hot=high)
    if high: bell(int(m) + 24, swing(AULD + b), .22); bow([int(m), int(m) + 12], swing(AULD + b), swing(AULD + b + l), .9, .8, vol=.55)
    else: bow([int(m) + 12], swing(AULD + b), swing(AULD + b + l), .7, .6, vol=.7)
    b += l
for i, n in enumerate(BARS[:8]): stab(AULD + i * 4 + 3.5, n, .35)
for b, m in [(33, 84), (33.5, 86), (34, 89), (34.5, 93), (35, 91), (37.5, 88), (38, 91), (38.5, 94), (41, 89), (41.5, 93), (42, 96), (45, 94), (45.5, 91), (46, 89), (46.5, 86), (49.5, 89), (50, 93), (50.5, 96), (53, 94), (53.5, 91), (54, 88), (57, 86), (57.5, 89), (58, 94), (58.5, 98)]: clarinet(m - (12 if m > 92 else 0), swing(AULD + b), .22, .75, .5)

# ---- the last push, then the biggest chord of all ----
for b, m in [(0, 65), (1.5, 65), (3, 66), (4, 67), (5.5, 67), (7, 68), (8, 69), (9, 70), (10, 71), (11, 72), (12, 74), (12.5, 74), (13, 76), (13.5, 76), (14, 77), (14.5, 79)]:
    t = swing(SHOUT + b); hornchord([m - 24, m - 12, m - 8, m - 5, m, m + 4, m + 7, m + 12 if m < 75 else m], t, .2, .95, .8); kick(t, .85); snare(t, .75 + b * .012); crash(t, .5, .2); timp(t, 41 + (m - 65) // 2, .8, .6)
roll((SHOUT + 8) * BEAT, (LAST - .4) * BEAT, .2, 1); swell(LAST * BEAT - .02, 1., True)
t = LAST * BEAT; bigdrum(t, 1, 1.4); timp(t, 53, 1, 1.4); clash(t, .85); crash(t, 1, .9); hornchord([41, 53, 57, 60, 65, 69, 72, 77, 81, 84], t, 2.4, 1, 1.05); bow([53, 60, 65, 69, 77], t, t + 2.6, 1.1, .8); timp(t + .3, 41, .9, .5, roll=2.1)
bow([53, 60, 65, 69], t + 2.2, 77.5, .5, .16)
at = t + 3.2
for m, l in SYNE[-14:]:
    m = int(m); bell(m + 12, at, .3); pluck(m, at + .01, .7); N('strings', solo, m + 12, at, l * .72, .5, .75, -.2, rel=.2, att=.06); N('brass', harmon, m, at, l * .7, .3, .45, .3, rel=.15, vib=9); [keys(k, at, l * .72, .3, .3) for k in (m - 12, m - 8, m - 5)]; at += l * .72
for i, m in enumerate((53, 57, 60, 65, 69, 72, 77, 81)): pluck(m, at - 1.9 + i * .07, .6)

# ---- the ballroom ----
lev = dict(brass=.62, reeds=.62, bass=.68, keys=.62, bells=.7, strings=.62, drums=2.5, perc=.95, crowd=.8)
send = dict(brass=.30, reeds=.24, bass=.04, keys=.2, bells=.45, strings=.4, drums=.12, perc=.3, crowd=.2)
h = hall(1.5); dry = np.zeros((mx.n, 2), 'float32'); rev = np.zeros((mx.n, 2), 'float32')
for k, x in mx.bus.items():
    if k == 'brass': x = glue(x, -16, 2.2, .012, .16)
    if k == 'reeds': x = glue(eq(x, 'high', 110), -18, 2, .015, .16)
    if k == 'bass': x = glue(eq(x, 'high', 34), -20, 3, .01, .14)
    if k in ('strings', 'keys', 'bells'): x = eq(x, 'high', 45 if k == 'strings' else 120)
    print(k, 'peak %.2f' % np.abs(x).max(), 'rms %.3f' % np.sqrt(np.mean(x ** 2)))
    dry += x * lev[k]; rev += x * lev[k] * send[k]
out = dry + wet(eq(rev, 'high', 140), h)
stem = {k: float(np.sqrt(np.mean((v * lev[k])[int((LEAD + 3.2) * SR):int((LEAD + 28) * SR)] ** 2))) for k, v in mx.bus.items()}; print('mix in the first tune', {k: round(20 * np.log10(v + 1e-9), 1) for k, v in stem.items()})
out = shelf(shelf(out, 5200, 2.5), 320, -2.0, False)
# softer under the speech and at the very end
out *= (10 ** (curve(mx.n, [(0, -1), (LEAD - 70, -1), (LEAD - 69.3, -4), (LEAD - 43, -4), (LEAD - 38, 0), (LEAD - .1, 0), (LEAD - .05, 2.8), (LEAD + 1.0, 2.8), (LEAD + 1.6, 0), (LEAD + LAST * BEAT - .05, 0), (LEAD + LAST * BEAT, 1.2), (LEAD + 62, 1.2), (LEAD + 62.6, 0), (LEAD + 65, -5), (LEAD + END, -7)]) / 20))[:, None]
# a breath of complete silence just before midnight
out *= curve(mx.n, [(0, 1), (LEAD - 1, 1), (LEAD - .92, 0), (LEAD - .012, 0), (LEAD - .008, 1)])[:, None]
out = glue(out, -17, 1.8, .025, .25); out *= .3 / np.sqrt(np.mean(out[int((LEAD + 3) * SR):int((LEAD + 60) * SR)] ** 2)) * .66
out = limit(np.tanh(out * .9) / .9, .93); out *= curve(mx.n, [(0, 1), (LEAD + END - 2, 1), (LEAD + END, 0)])[:, None]
sf.write(sys.argv[1], out, SR); print('done', out.shape)
