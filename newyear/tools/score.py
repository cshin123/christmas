"""The opening film's music and the three taps on the present, played by a sampled orchestra.
python3 score.py score out.wav    python3 score.py tap N jingle-bells.wav people-folder out.wav
Cues around two public domain tunes, O Christmas Tree and Joy to the World. The times are the page's CUE."""
import sys
from band import *
SL = D + 'perc/mid/sleighbells/*'
class Orch:
    def __init__(s, n): s.mx = Mix(0, n); s.N = lambda *a, **k: note(s.mx, *a, **k)
    def bell(s, m, t, v=.5, pan=.3): s.N('bells', glock, m if m > 78 else m + 12, t, 2, .5, .7 * v, pan, tail=True)
    def pluck(s, m, t, v=.7, pan=-.3): s.N('bells', harp, m, t + rng.normal(0, .004), 3, .5, v, pan, tail=True)
    def pizz(s, m, t, v=.6): i, p = (vcP, .4) if m < 55 else (vlaP, .1) if m < 66 else (vlnP, -.35); s.N('strings', i, m, t + rng.normal(0, .006), .5, .6, v, p, tail=True)
    def bow(s, m, t, d, v=.6, vel=.6, att=.08, swell=None, trem=False, rel=.22):
        i, p = ((vcT if trem else vc, .4) if m < 55 else (vlaT if trem else vla, .12) if m < 66 else (vlnT if trem else vln, -.35))
        if d < .24 and not trem: s.N('strings', {vc: vcS, vla: vlaS, vln: vlnS}[i], m, t + rng.normal(0, .006), d, vel, v, p, rel=.12); return
        s.N('strings', i, m, t + rng.normal(0, .008), d, vel, v, p, rel=rel, att=att, swell=swell)
        if not trem: s.N('strings', i, m, t + .012, d, .35, v * .55, p * .5, 1, rel=rel, att=att + .03, cents=6, swell=swell)
    def low(s, m, t, d, v=.6, att=.08, swell=None): s.N('bass', cb, m if m > 29 else m + 12, t, d, .7, v, .4, rel=.25, att=att, swell=swell)
    def brass(s, m, t, d, v=.6, vel=.75, other=0, swell=None):
        i, p = (trumpetS if d < .2 else trumpetV if d > .6 and vel < .9 else trumpet, .3) if m >= 62 else (boneS if d < .2 else bone, -.05)
        s.N('brass', i, m if m < 86 else m - 12, t + rng.normal(0, .007), max(d, .12), vel, v, p + other * .15, other, rel=.12, vib=8, swell=swell)
    def fr(s, m, t, d, v=.5, vel=.6, swell=None): s.N('brass', horn, m, t + rng.normal(0, .01), d, vel, v, -.3, rel=.2, att=.03, swell=swell)
    def wood(s, i, m, t, d, v=.6, vel=.6, pan=0.): fl = i in (flute, fluteX); s.N('woods', i, m, t + rng.normal(0, .008), d, vel, v, pan, rel=.12, early=.06 if fl else 0, att=.03 if fl else 0, vib=6 if i is clar else 0)
    def sleigh(s, t, v=.6): hit(s.mx, 'perc', SL, t + rng.normal(0, .004), v, .75 * v, -.2)
    def timp(s, t, m=41, v=.7, vol=.8, roll=0.):
        tune = {1: 41, 2: 45, 3: 49, 4: 52, 5: 54}
        while m < 39: m += 12
        z = min(tune, key=lambda q: abs(tune[q] - m)); hit(s.mx, 'perc', V + 'Percussion/Timpani/' + (f'Rolls/Timpani{z}_Roll_v*' if roll else f'Timpani{z}_Hit_v*'), t, v, vol, .25, rate=2 ** ((m - tune[z]) / 12), cut=roll or None)
    def boom(s, t, v=1.): hit(s.mx, 'perc', V + 'Percussion/BDrumNewhit_v*', t, v, 1.7 * v); hit(s.mx, 'perc', V + 'Percussion/gongHit_p.wav', t, 1, .3 * v)
    def clash(s, t, v=.6): hit(s.mx, 'perc', V + 'Percussion/cymbal-crash1_ff_rr*', t, .9, v); hit(s.mx, 'perc', V + 'Percussion/susCymb1-hit_f_rr*', t, .9, v * .7, -.2)
    def rise(s, t, v=.7, long=False): p = 3.3 if long else 1.2; hit(s.mx, 'perc', V + f"Percussion/susCymb1-cresc-{'Median' if long else 'Short'}_v1.wav", t - p, .5, v, .1, cut=p + .35)
    def gliss(s, a, b, lo, hi, v=.5, scale=(0, 2, 4, 5, 7, 9, 11)):
        ms = [m for m in range(lo, hi + 1) if (m % 12) in scale]; [s.pluck(m, a + (b - a) * i / len(ms), v * (.5 + .6 * i / len(ms))) for i, m in enumerate(ms)]
    def mix(s, sec=2.1, lev=None):
        lev = {**dict(strings=.75, woods=.7, brass=1.05, bells=.62, bass=.7, perc=1.), **(lev or {})}; send = dict(strings=.45, woods=.45, brass=.38, bells=.45, bass=.12, perc=.3); dry = np.zeros((s.mx.n, 2), 'float32'); rev = dry.copy()
        for k, x in s.mx.bus.items(): x = eq(x, 'high', 30 if k in ('bass', 'perc') else 55 if k in ('strings', 'brass') else 120) * lev[k]; print(k, round(20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9), 1), end='  '); dry += x; rev += x * send[k]
        return shelf(shelf(dry + wet(eq(rev, 'high', 130), hall(sec, seed=9)), 5000, 2.), 300, -1.5, False)

def score():
    open_, seed, plant, sing, grow, g1, g2, g3, moon, town, chase, face, star, H, end = 1.9, 2.6, 11.2, 18.73, 24.63, 26.3, 27.94, 29.75, 34.83, 41.43, 46.63, 52.43, 55.73, 57.33, 63.13; B = .43
    o = Orch(end + 5.5); up = (0, .6, 1.2)
    # out of the dark
    o.low(33, 0, 2.0, 1.0, .5, (.2, .7, 1.4)); o.bow(45, 0, 1.9, .8, trem=True, att=.4, swell=(.2, .6, 1.4)); o.bow(52, .3, 1.6, .7, trem=True, att=.4, swell=(.2, .5, 1.3)); [o.timp(.3 + i * .18, 41, .3 + i * .07, .2 + i * .08) for i in range(9)]; o.rise(open_, .9)
    o.boom(open_, .9); o.clash(open_, .5); [(o.bell(m, open_ + i * .07, .45), o.pluck(m - 12, open_ + i * .06, .7)) for i, m in enumerate((72, 76, 79, 84, 88, 91, 96, 100))]; [o.bow(m, open_, 1.4, .5, swell=(1.1, .5)) for m in (48, 55, 64, 72)]; [o.brass(m, open_, .9, .5, .7, swell=(1, .5)) for m in (60, 67, 72)]
    # once upon a time: plucked strings and harp, slow enough to talk over
    pl = [60, 67, 64, 67, 62, 67, 65, 67, 60, 67, 64, 69, 62, 67, 59, 67]; t = seed + .4; i = 0
    while t < plant - .3: m = pl[i % 16]; o.pizz(m - 12, t, .6); o.pizz(m, t, .35); o.pluck(m, t + .2, .22) if i % 2 else None; i += 1; t += .4
    for m, q in [(76, 0), (79, .8), (84, 1.6), (83, 2.4), (79, 2.8), (81, 3.2), (77, 4), (74, 4.8), (79, 5.6), (83, 6), (84, 6.4), (79, 7.2), (76, 8)]: o.pluck(m, seed + .4 + q, .85, .1); o.bell(m, seed + .4 + q, .22); o.wood(flute, m, seed + .4 + q, .7, .3, .4, .25)
    for m in (48, 55, 64): o.bow(m, seed + .3, 4.4, .32, .3, .5)
    for m in (43, 55, 62, 65): o.bow(m, seed + 4.7, 4.1, .32, .3, .4)
    for m in (41, 53, 60, 65, 69): o.bow(m, plant, 4.2, .36, .3, .5)
    for m in (48, 55, 60, 64, 70): o.bow(m, plant + 4.2, sing - plant - 4, .36, .3, .4, swell=(.9, 1.1, .7))
    o.fr(53, plant, 4.1, .3, .3); o.fr(55, plant + 4.2, 3, .3, .3)
    for i, m in enumerate((77, 81, 84, 89, 84, 81, 76, 79, 82, 88)): o.pluck(m, plant + .6 + i * .78, .7, .3 if i % 2 else -.4); o.bell(m, plant + .6 + i * .78, .16); o.wood(clar, m - 12, plant + .6 + i * .78, .7, .26, .3, -.2)
    # the elves sing O Christmas Tree, then the tune swells as the tree grows
    tan = [(60, 0, .9), (65, 1, .7), (65, 1.75, .25), (65, 2, .95), (67, 3, .95), (69, 4, .7), (69, 4.75, .25), (69, 5, 1.4), (69, 6.5, .45), (67, 7, .45), (69, 7.5, .45), (70, 8, .95), (64, 9, .95), (67, 10, .95), (65, 11, 1.4)]
    ch = [(41, 1, 3), (41, 4, 3), (48, 7, 1), (46, 8, 1), (48, 9, 2), (41, 11, 1.4)]; q1 = .45
    for m, t, d in tan: a = sing + t * q1; o.wood(flute, m + 12, a, d * q1 + .08, .75, .5, -.15); o.wood(clar, m + 8, a, d * q1 + .08, .4, .4, .2); o.N('strings', solo, m + 12, a + .01, d * q1 + .06, .4, .35, .05, rel=.15, att=.04); o.pluck(m, a, .4)
    for r, t, d in ch: [o.bow(r + k, sing + t * q1, d * q1, .3, .3, .15) for k in (0, 12, 16, 19)]
    q2 = (moon - grow - .7) / 12.4
    for i, (m, t, d) in enumerate(tan):
        a, v = grow + t * q2, .35 + i * .06; L = d * q2; vel = min(.95, .35 + i * .045)
        o.brass(m, a, L, .75 * v, vel); o.brass(m + 12, a, L, .7 * v, vel, 1) if i > 7 else None; o.brass(m - 8 if i > 3 else m, a, L, .5 * v, vel, -1); o.fr(m if m < 68 else m - 12, a, L, .6 * v, vel); o.bow(m + 12, a, L, 1.0 * v, vel); o.bow(m, a, L, .7 * v, vel); o.wood(fluteX if L > .4 else flute, m + 24, a, L, .35 * v, .7); o.bell(m + 12, a, .3 * v)
    for i, (r, t, d) in enumerate(ch): a = grow + t * q2; L = d * q2; o.low(r - 12, a, L, .5 + i * .1); o.N('brass', tuba, r - 0 if r < 46 else r - 12, a, L, .5 + i * .08, .3 + i * .08, 0, rel=.15); [o.bow(r + k, a, L, .35 + i * .05, .5, .12) for k in (0, 12, 16, 19)]; o.timp(a, r, .4 + i * .1, .35 + i * .12)
    for j, t in enumerate((g1, g2, g3)):
        for i in range(14 + j * 5): m = 65 + (0, 4, 7, 12, 16, 19, 24)[i % 7] + i // 7 * 3; o.pluck(min(m, 101), t + i * .05, .55 + j * .12, (i % 7) / 4 - .8); o.bell(m, t + i * .05, .12 + j * .04)
        o.timp(t, 41, .6 + j * .15, .5 + j * .25); o.sleigh(t, .6)
    o.boom(g3, .6); o.clash(g3, .4); o.rise(g3, .5)
    # under the moon
    for c, a in (((45, 52, 57, 60, 64), moon - .2), ((41, 53, 57, 60, 65), moon + 3.2)): [o.bow(m, a, 3.6, .42, .3, .5) for m in c]; o.fr(c[2], a, 3.4, .3, .3); o.low(c[0] - 12, a, 3.5, .4, .4)
    for m, t, d in [(79, 0, .75), (81, .75, .25), (79, 1, .5), (76, 1.5, 1.4), (79, 3.2, .75), (81, 3.95, .25), (79, 4.2, .5), (76, 4.7, 1.6)]: a = moon + .2 + t; o.N('strings', solo, m, a, d, .4, .75, -.1, rel=.25, att=.05); o.pluck(m, a, .6, .2); o.bell(m, a, .15); o.wood(flute, m, a, d, .3, .4, .3)
    [o.sleigh(moon + .3 + i * .26, .16 + i * .008) for i in range(24)]
    # everybody waits
    for m in (38, 45, 50, 53, 57): o.bow(m, town, 3, .5, .5, .3, trem=m > 40, swell=(.6, .8, 1))
    for m in (40, 47, 52, 56, 59): o.bow(m, town + 3, chase - town - 3.1, .65, .7, .1, trem=True, swell=(.7, 1, 1.6))
    t = town; i = 0
    while t < chase - .5: o.timp(t, 45, .45 + i * .07, .45 + i * .08); o.timp(t + .22, 45, .3 + i * .05, .28 + i * .06); o.pizz(38 if t < town + 3 else 40, t, .7); t += .72; i += 1
    o.rise(chase - 1.5, .4); o.rise(chase - .02, .8); o.gliss(chase - 1.0, chase - .03, 52, 93, .7); [o.bow(76 + k, chase - .9 + i * .075, .09, .6, .7) for i, k in enumerate((-12, -10, -8, -7, -5, -3, -1, 0, 2, 3, 5, 7))]; o.timp(chase - 1.5, 45, .8, .6, roll=1.45)
    # the sleigh: Joy to the World
    joy = [(72, 0, 1), (71, 1, .75), (69, 1.75, .25), (67, 2, 1.5), (65, 3.5, .5), (64, 4, 1), (62, 5, 1), (60, 6, 1.6), (67, 7.6, .4), (69, 8, 1.5), (69, 9.5, .5), (71, 10, 1.5), (71, 11.5, .4), (72, 12, 1.6)]
    o.boom(chase, .8); o.clash(chase, .6); low = [48, 48, 48, 43, 48, 43, 48, 43, 41, 41, 43, 43, 48, 48]
    def third(m, r): return next(m - k for k in range(3, 9) if (m - k - r) % 12 in (0, 4, 7))
    for m, t, d in joy: a = chase + t * B; L = d * B * .93; r = low[min(13, int(t))]; h = third(m, r); o.brass(m, a, L, .8, .85); o.brass(m, a, L, .5, .8, 1); o.brass(h, a, L, .55, .8, -1); o.brass(m - 12, a, L, .55, .8); o.fr(h if h < 66 else h - 12, a, L, .5, .8); o.bow(m + 12, a, L, .7, .8); o.wood(fluteX if L > .4 else flute, m + 12, a, L, .3, .8)
    for i, r in enumerate(low):
        a = chase + i * B; o.timp(a, r, .8, .8 if i % 2 == 0 else .55); o.low(r - 12, a, B * .9, .7, .01); o.N('brass', tubaS, r - 12 if r > 46 else r, a, B * .7, .8, .5, 0, rel=.08)
        for j in range(4): a2 = a + j * B / 4; o.bow(r + (0, 7, 12, 7)[j], a2, B / 4, .7, .8); o.bow(r + 12 + (0, 7, 4, 7)[j], a2, B / 4, .6, .8); o.bow(r + 24 + (4, 7, 12, 7)[j], a2, B / 4, .5, .8); o.sleigh(a2, .45 if j % 2 else .85)
        if i % 2: hit(o.mx, 'perc', D + 'perc/mid/tambourine/*Shake*', a, .8, .15, .4)
    # Santa himself
    FL = star - face; o.boom(face, .5); o.rise(face, .4)
    for c, a in (((44, 51, 56, 60, 63), face), ((46, 53, 58, 62, 65), face + FL / 2)): [o.bow(m, a, FL / 2, .6, .6, .12) for m in c]; [o.fr(m, a, FL / 2, .4, .6) for m in c[1:4]]; o.low(c[0] - 12, a, FL / 2, .6)
    for i, m in enumerate((72, 75, 80, 84, 74, 77, 82, 86)): o.pluck(m, face + i * FL / 8, .8); o.bell(m, face + i * FL / 8, .25); o.wood(clar, m, face + i * FL / 8, FL / 9, .3, .5)
    [o.sleigh(face + i * FL / 16, .5) for i in range(16)]
    # up to the top of the tree
    for m in (43, 50, 55, 59, 62, 65): o.bow(m, star, H - star - .04, .8, .8, .1, trem=True, swell=(.6, 1, 1.9), rel=.06)
    [o.brass(m, star + .3, H - star - .36, .7, .85, swell=(.3, .8, 1.5)) for m in (55, 59, 65)]; o.rise(H - .02, 1.); o.gliss(star + .5, H - .03, 55, 98, .8, (7, 9, 11, 0, 2, 5)); [o.timp(star + i * .1, 43, .35 + i * .04, .25 + i * .06) for i in range(16)]
    [o.bow(67 + k, star + .5 + i * .078, .09, .55 + i * .04, .8) for i, k in enumerate((0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23))]
    # the star is lit
    o.boom(H, 1.15); o.clash(H, 1.); o.clash(H + 1.88, .45)
    for m in (36, 43, 48, 55, 60, 64, 67, 72): o.bow(m, H, 3.9, .55, .75, .03, swell=(1.2, .9, .7))
    lo2 = [48, 43, 48, 41, 48, 43, 43, 36]
    for m, t, d in joy[:8]: a = H + t * .47; L = d * .45; r = lo2[min(7, int(t))]; h = third(m, r); o.brass(m, a, L, 1.25, .95); o.brass(m, a, L, .6, .9, 1); o.brass(h, a, L, .7, .9, -1); o.brass(m + 12, a, L, .5, .9, 1) if m < 73 else None; o.brass(m - 12, a, L, .7, .9); o.fr(h if h < 66 else h - 12, a, L, .6, .9); o.bow(m + 12, a, L, .85, .9); o.bell(m + 12, a, .1); o.wood(fluteX if L > .4 else flute, m + 12, a, L, .2, .9)
    for i, r in enumerate(lo2): a = H + i * .47; o.timp(a, r, .95, 1.); o.low(r - 12, a, .45, .9, .01); o.N('brass', tuba, r - 12 if r > 46 else r, a, .4, .9, .6, 0, rel=.1)
    [o.sleigh(H + i * .235, .8) for i in range(14)]; [(o.bell(m, H + .05 + i * .06, .14), o.pluck(m - 12, H + .04 + i * .05, .7)) for i, m in enumerate((84, 88, 91, 96, 100, 103, 108))]
    # settle down and hand over to the first carol
    for i, c in enumerate(((41, 57, 60, 65), (43, 55, 59, 62, 65), (48, 55, 60, 64))): [o.bow(m, H + 3.8 + i * 2, 2.25, .45, .35, .25, rel=.4) for m in c]; o.fr(c[1], H + 3.8 + i * 2, 2.1, .3, .3); o.low(c[0] - 12, H + 3.8 + i * 2, 2.1, .4, .2)
    for i, m in enumerate((77, 81, 84, 79, 83, 86, 84, 88, 91, 96)): o.pluck(m, H + 3.9 + i * .55, .75, .3 if i % 2 else -.3); o.bell(m, H + 3.9 + i * .55, .2)
    [o.sleigh(end + .4 + i * .3, .2 + i * .035) for i in range(14)]
    return glue(o.mix(2.1, dict(strings=.95)), -18, 1.7, .015, .25) * curve(o.mx.n, [(0, 1), (end + 4.6, 1), (end + 5.45, 0)])[:, None]

def tap(n, jingle, people):
    """a full orchestra hit, then the village inside the box. Taps 1 and 2 repeat from second 5 to 17, so everything after 5 s has to come round every 12 s."""
    o = Orch(5. if n < 3 else 4.6); up = (0, 2, 5, 7)[n]; o.boom(.02, .8 + n * .12); o.timp(.02, 43 + up, .95, 1.2); o.clash(.02, .3 + n * .2)
    for i, m in enumerate((48, 55, 60, 64, 67, 72, 76, 79)[:4 + n]): o.brass(m + up, .02, .4 + n * .15, .75 + n * .12, .95, i % 2); o.bow(m + up, .02, .4 + n * .12, .5, .9, .005)
    o.N('brass', tuba, 36 + up, .02, .5 + n * .12, .95, .8, 0, rel=.12); [o.brass(m + up, .02, .16, .5, .9, 1) for m in (72, 76)]
    for i, k in enumerate((0, 4, 7, 12, 16, 19, 24, 28, 31)[:5 + n * 2]): o.bell(72 + up + k, .1 + i * .055, .55, .4 if i % 2 else -.4); o.pluck(60 + up + k, .1 + i * .05, .8)
    if n == 3: [o.sleigh(.1 + i * .09, .9) for i in range(12)]; o.gliss(.12, 1.0, 60, 100, .7, tuple((up + k) % 12 for k in (0, 2, 4, 7, 9))); o.rise(1.7, .6)
    else: # knocking from inside the box, faster and louder each time
        for i, t in enumerate([.62, .8, 1.2, 1.38, 1.9, 2.08, 2.7, 2.88] if n == 1 else [.5, .62, .74, 1, 1.12, 1.24, 1.5, 1.62, 1.74, 1.95, 2.07, 2.19, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9]): hit(o.mx, 'perc', V + 'Percussion/LogDrumLo_MedM_v*', t, .5 + t * .15, .6 + t * .08, rate=1.1 + i % 3 * .1); o.sleigh(t + .03, .7)
        L = 3.4; [o.bow(m + up, .45, L, .3 * n, .6, .5, trem=True, swell=(.2, .6, 1.2, 0)) for m in (60, 63, 67)[:1 + n]]
    x = o.mix(1.3 if n < 3 else 1.9); print(); length = 17.6 if n < 3 else 4.6; N = int(length * SR); out = np.zeros((N, 2), 'float32'); k = min(N, len(x)); x = x[:k] * curve(k, [(0, 1), ((4.5 if n < 3 else 4.2), 1), ((4.95 if n < 3 else 4.6), 0)])[:, None]
    out[:k] += x / np.abs(x).max() * (.62, .72, .95)[n - 1]
    p, _ = sf.read(f'{people}/tap-{n}-people.wav', dtype='float32'); p = p[:N] / .7; out[:len(p)] += p * (.62, .75, .8)[n - 1]
    j = load(jingle); P = 12 * SR; a = int(1.2 * SR); f = int(.4 * SR); w = np.linspace(0, 1, f)[:, None]; m = j[a:a + P].copy(); m[:f] = m[:f] * w + j[a + P:a + P + f] * (1 - w) # ten bars of Jingle Bells that join up with themselves
    lp = {1: 1300, 2: 4200}.get(n)
    if lp: m = eq(np.concatenate([m, m]), 'low', lp, 1)[P:]
    m = m[(np.arange(N)) % P]; e = curve(N, [(0, 0), (.12, 0), (.9, 1), (length, 1)] if n < 3 else [(0, .4), (2.3, 1), (3.7, 0), (5, 0)]); out += m * e[:, None] * (.62, .6, .45)[n - 1]
    return limit(np.tanh(out * (1.75, 1.85, 1.75)[n - 1]) / 1.02, .93)
if __name__ == '__main__':
    x = score() if sys.argv[1] == 'score' else tap(int(sys.argv[2]), *sys.argv[3:5]); sf.write(sys.argv[-1], x, SR, 'FLOAT'); print('done', len(x) / SR)
