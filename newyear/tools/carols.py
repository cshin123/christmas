"""The four carols of the Christmas page, played by a sampled orchestra. python3 carols.py songs.json out-folder [number]
The tunes, words and lengths come from the page itself (S and plan), so the words still light up in time."""
import sys, json
from band import *
SONGS = json.load(open(sys.argv[1])); FILES = ['jingle-bells', 'we-wish-you', 'deck-the-halls', 'silent-night']
SL = D + 'perc/mid/sleighbells/*'

def play(i):
    s = SONGS[i]; beat, bar, lead = s['b'], s['m'], s['m']; p = s.get('p', 0); soft = i == 3; rounds = 1 if soft else 2; rnd = s['len'] - p
    tot = lead + rnd * rounds + p; mx = Mix(0, tot * beat + 3.6); N = lambda *a, **k: note(mx, *a, **k); J = lambda q=.008: rng.normal(0, q)
    root0 = 55 if s['c'][0] == 'G' else 60; notes = s['notes']; chords = []
    for c in s['c'].split(): r = 48 + dict(C=0, D=2, E=4, F=5, G=-5, A=-3, B=-1)[c[0]]; chords.append((r, 3 if c[1:] == 'm' else 4))
    end = tot * beat
    # ---- players ----
    def bell(m, t, v=.6): N('bells', glock, m if m > 78 else m + 12, t, 2, .5, .75 * v, .3, tail=True)
    def pluck(m, t, v=.7, pan=-.35): N('bells', harp, m, t + J(.005), 3, .5, v, pan, tail=True)
    def strings(m, t, d, v=1., v2=.75, inst=None, pan=None, att=.05):
        a, q = inst or ((vc, .4) if m < 55 else (vla, .15) if m < 66 else (vln, -.35)); q = q if pan is None else pan; short = d < .24
        if short: a = {vc: vcS, vla: vlaS, vln: vlnS}[a]
        N('strings', a, m, t + J(), d * (.96 if d > .4 else .9), v2, v, q, 0, rel=.16, att=0 if short else att); 
        if not short: N('strings', a, m, t + J(.014), d * .96, .4, v * .55, q * .6, 1, rel=.18, att=att + .03, cents=6)
    def tpt(m, t, d, v=.6, vol=.6, pan=.35, other=0): N('brass', trumpetS if d < .2 else trumpetV if d > .5 else trumpet, m, t + J(), max(d * .9, .1), v, vol, pan, other, rel=.09, vib=8)
    def tbn(m, t, d, v=.6, vol=.55, pan=.1, other=0): N('brass', boneS if d < .2 else bone, m if m < 67 else m - 12, t + J(), max(d * .9, .1), v, vol, pan, other, rel=.1, vib=6)
    def fr(m, t, d, v=.6, vol=.6, pan=-.2, other=0): N('brass', horn, m, t + J(.01), d * .95, v, vol, pan, other, rel=.13, att=.02)
    def wood(inst, m, t, d, v=.6, vol=.6, pan=0.): N('woods', inst, m, t + J(), max(d * .92, .1), v, vol, pan, rel=.09, vib=6 if inst is clar else 0, early=.06 if inst in (flute, fluteX) else 0, att=.02 if inst in (flute, fluteX) else 0)
    def sleigh(t, v): hit(mx, 'perc', SL, t + J(.004), v, .28 * v, -.25)
    def timp(t, m, v=.6, vol=.5, roll=0.):
        tune = {1: 41, 2: 45, 3: 49, 4: 52, 5: 54}; m = m + 12 if m < 40 else m - 12 if m > 56 else m; z = min(tune, key=lambda q: abs(tune[q] - m))
        hit(mx, 'perc', V + 'Percussion/Timpani/' + (f'Rolls/Timpani{z}_Roll_v*' if roll else f'Timpani{z}_Hit_v*'), t, v, vol, .3, rate=2 ** ((m - tune[z]) / 12), cut=roll or None)
    def cym(t, vol=.5): hit(mx, 'perc', V + 'Percussion/susCymb1-hit_f_rr*', t, .6, vol, -.1)
    def swell(t, vol=.5): hit(mx, 'perc', V + 'Percussion/susCymb1-cresc-Short_v1.wav', t - 1.2, .5, vol, -.1, cut=1.4)
    def tri(t, v=.5): hit(mx, 'perc', D + 'perc/mid/triangle/*Hit*', t, v, .12, .4)
    def tamb(t, v): hit(mx, 'perc', D + 'perc/mid/tambourine/*Shake*', t + J(.004), v, .10 * v, .35)
    def under(m, r, th, k=2):
        o, q, ok = [], m - 3, {r % 12, (r + th) % 12, (r + 7) % 12}
        while len(o) < k:
            if q % 12 in ok: o.append(q); q -= 2
            q -= 1
        return o
    # ---- a bar of sleigh bells to lead in ----
    for q in range(lead + p):
        sleigh(q * beat, .5 + q * .1); sleigh((q + .5) * beat, .3); a = root0 + (12, 16, 19, 24)[q % 4]; pluck(a, q * beat, .8); bell(a, q * beat, .25)
        if not soft: N('strings', vlnP, a, q * beat, .4, .5, .4, -.35, tail=True)
    for k in (-12, 0, 4, 7): strings(root0 + k, 0, (lead + p) * beat, .3, .3, att=.4)
    if not soft: swell((lead + p) * beat, .3)
    # ---- the verses, the second one fuller ----
    for v in range(rounds):
        T0 = (lead + v * rnd) * beat; full = v == 1
        for n in notes:
            if v < rounds - 1 and n['t'] >= rnd: continue
            t, d, m = T0 + n['t'] * beat, n['d'] * beat, n['m']; r, th = chords[min(len(chords) - 1, max(0, int((n['t'] - p) // bar)))]; first = int(max(0, n['t'] - p) // bar) < len(chords) // 2
            if soft:
                N('strings', solo, m if m >= 67 else m, t + J(), d * .97, .5, .75, -.2, rel=.25, att=.05) if m >= 67 else strings(m, t, d, .6, .5, (vln, -.3))
                strings(m, t, d, .42, .4, (vln, -.35)); wood(flute if first else clar, m + 12 if first and m < 72 else m, t, d, .4, .32, .25); pluck(m, t, .35)
                for i2, k in enumerate(under(m, r, th)): strings(k, t, d, .32, .4)
            elif not full:
                lead1 = {0: (clar, flute), 1: (oboe, clar), 2: (flute, clar)}[i]
                wood(lead1[0], m if lead1[0] is not flute else m + 12, t, d, .7, .6, .05); wood(lead1[1], m if lead1[1] is not flute else m + 12, t, d, .6, .4, .3); strings(m, t, d, .95, .7); bell(m, t, .1)
                if not first: [wood(clar if j else oboe, k, t, d, .5, .4, .2 - j * .4) for j, k in enumerate(under(m, r, th)) if k >= 58]; fr(m - 12, t, d, .5, .4)
            else:
                strings(m, t, d, .8, .85); strings(m + 12, t, d, .75, .85, (vln, -.45)); tpt(m, t, d, .75, .8, .3); wood(fluteX if d > .4 else flute, min(m + 12, 96), t, d, .8, .4, .05); bell(m + 12, t, .16)
                for j, k in enumerate(under(m, r, th)): tpt(k, t, d, .6, .45, .45 + j * .1, 1) if k >= 57 else tbn(k, t, d, .6, .45, .1, 1); fr(k if k < 66 else k - 12, t, d, .7, .4, -.2 - j * .1); wood(clar, k, t, d, .7, .3, -.1)
                tbn(m - 12, t, d, .7, .55, 0.)
        for j, (r, th) in enumerate(chords):
            t = T0 + (p + j * bar) * beat; L = beat * bar; up = [r + 12, r + 12 + th, r + 19]; low = r - 12
            if t >= end - .01: continue
            if soft:
                for k in up: strings(k, t, L, .3, .35, att=.25)
                strings(low if low > 35 else r, t, L, .45, .4, att=.15); N('bass', cb, low - 0 if low < 48 else low, t, L * .96, .4, .5, .4, rel=.2, att=.12)
                for q, k in enumerate((r, r + 7, r + 12, r + 12 + th, r + 19, r + 12 + th)): pluck(k, t + q * beat / 2, .27)
                if j % 2 == 0: sleigh(t, .3); tri(t, .3)
                continue
            for q in range(bar):
                a = t + q * beat; strong = q % (2 if bar == 4 else 3) == 0
                sleigh(a, .75 if strong else .55); sleigh(a + beat / 2, .35)
                if strong:
                    b = low if q == 0 else (low + 7 if low + 7 < 45 else low - 5); b = b + 12 if b < 33 else b; N('bass', upright, b, a + J(.004), beat * .9, .7, .8, .3); N('strings', vcP, b if b >= 36 else b + 12, a, .5, .7, .45, .4, tail=True)
                    if full: N('brass', tubaS, b, a, beat * .7, .6, .4, .1, rel=.08); timp(a, b, .45, .28) if q == 0 else None
                else:
                    for k in up: N('strings', (vlaS if not full else vlaS) if k < 68 else vlnS, k, a + J(), beat * .5, .6, .42 if full else .3, .15, rel=.06); keys = N('keys', piano, k, a + J(.004), beat * .35, .5, .22, -.2, rel=.1)
                    if full: tamb(a, .8)
                if not full and q % 2 == 0: pluck(up[(q // 2 + j) % 3] + 12, a + beat / 2, .35)
            for k in up[:2]: strings(k, t, L, .26 if not full else .34, .35, att=.12)
            if full: fr(up[0] - 12 if up[0] > 62 else up[0], t, L, .45, .3); 
            if full and j % 4 == 0: cym(t, .28)
            if j % 4 == 3 and not (v == rounds - 1 and j == len(chords) - 1): # a small run into the next line
                for q, k in enumerate((0, 4, 7, 12)): pluck(chords[(j + 1) % len(chords)][0] + 12 + k, t + L - beat + q * beat / 4, .45)
        if v < rounds - 1: swell(T0 + rnd * beat, .45); [hit(mx, 'perc', K, T0 + (rnd - 1 + q / 4) * beat, .3 + q * .1, .16 + q * .04) for q, K in enumerate([D + 'oh/snare/oh_snare_center_*'] * 4)]
    # ---- the last chord, for the next song to grow out of ----
    for k in (-24, -12, 0, 4, 7, 12): m = root0 + k; m = m + 12 if m < 36 else m; strings(m, end, 2.5, .5 if soft else .7, .4 if soft else .7, att=.12)
    if not soft: [tpt(root0 + k, end, 2.0, .6, .5, .3 + k * .02) for k in (4, 7, 12)]; [tbn(root0 + k - 12, end, 2.0, .6, .45, .1) for k in (0, 7)]; timp(end, root0 - 12, .8, .7); timp(end + .2, root0 - 12, .4, .3, roll=1.6); cym(end, .5)
    N('bass', cb, root0 - 24 if root0 - 24 > 30 else root0 - 12, end, 2.4, .5, .6, .4, rel=.3, att=.05)
    for q, k in enumerate((0, 4, 7, 12, 16, 19, 24)): pluck(root0 + 12 + k, end + q * .09, .7); bell(root0 + 12 + k, end + q * .09, .35)
    for q in range(9): sleigh(end + q * .2, .6 - q * .05)
    # ---- the hall ----
    lev = dict(strings=.75, woods=.8, brass=.6, bells=.75, bass=.75, keys=.6, perc=2.6); send = dict(strings=.42, woods=.35, brass=.34, bells=.42, bass=.1, keys=.25, perc=.25)
    if soft: send = {k: x * 1.35 for k, x in send.items()}
    dry = np.zeros((mx.n, 2), 'float32'); rev = dry.copy()
    for k, x in mx.bus.items(): x = eq(x, 'high', 32 if k == 'bass' else 60 if k in ('strings', 'brass') else 120) * lev[k]; print(k, round(20 * np.log10(np.sqrt(np.mean(x ** 2))), 1), end='  '); dry += x; rev += x * send[k]
    out = dry + wet(eq(rev, 'high', 150), hall(2.2 if soft else 1.8, seed=9)); out = shelf(shelf(out, 5000, 2), 300, -1.5, False); out = glue(out, -20, 1.5, .03, .3)
    return out * curve(mx.n, [(0, 1), (end + 2.4, 1), (end + 3.55, 0)])[:, None]
def finish(x, lufs):
    import subprocess; tmp = f'/tmp/_f{os.getpid()}.wav'; sf.write(tmp, x, SR, 'FLOAT'); r = subprocess.run(f'ffmpeg -hide_banner -i {tmp} -af ebur128=framelog=quiet -f null -'.split(), capture_output=True, text=True).stderr
    now = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); return limit(x * 10 ** ((lufs - now) / 20), .9)
if __name__ == '__main__':
    for i in ([int(sys.argv[3])] if len(sys.argv) > 3 else range(4)): x = finish(play(i), -14.5 if i < 3 else -16); sf.write(f'{sys.argv[2]}/{FILES[i]}.wav', x, SR); print(FILES[i], len(x) / SR)
