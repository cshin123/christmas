"""A small sampler: plays notes with recordings of real instruments."""
import numpy as np, soundfile as sf, re, glob, os, zlib
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 44100
X = os.environ.get('SAMPLES', '/tmp/smp/x') + '/'
V, D, S, B = X + 'VSCO-2-CE-master/', X + 'virtuosity_drums-master/Samples/', X + 'karoryfer.weresax-master/Samples/alto/', X + 'karoryfer.meatbass-master/Samples/pizz/'
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
rng = np.random.default_rng(1927)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
_wav = {}

def load(path):
    if path not in _wav:
        x, r = sf.read(path, dtype='float32', always_2d=True)
        x = x[:int(r * 14)]
        if r != SR: g = np.gcd(r, SR); x = resample_poly(x, SR // g, r // g, axis=0).astype('float32')
        if x.shape[1] == 1: x = np.repeat(x, 2, 1)
        _wav[path] = x[:, :2]
    return _wav[path]

def env(x, n=256):
    m = np.abs(x).max(1); k = len(m) // n
    return m[:k * n].reshape(k, n).max(1)

def pitch(x, guess):
    """The real pitch of a recording, near where its name says it is."""
    e = env(x); a = int(np.argmax(e > e.max() * .5)) * 256 + 4000; y = x[a:a + 32768].mean(1)
    if len(y) < 6000: a = max(0, a - 3500); y = x[a:a + 32768].mean(1)
    n = 1 << 18; sp = np.abs(np.fft.rfft(y * np.hanning(len(y)), n)); f0 = hz(guess); best = (-1, 0)
    for c in np.arange(-70, 71, 2):
        f = f0 * 2 ** (c / 1200); s = 0
        for h in range(1, 7):
            i = int(round(f * h * n / SR))
            if i < len(sp) - 2: s += np.sqrt(sp[i - 1:i + 2].max())
        best = max(best, (s, c))
    return guess + best[1] / 100

class Inst:
    """files: glob. name -> (note, layer) comes from the file name. up: semitones between the names and C4 = 60."""
    def __init__(self, pat, up=12, layers=None, tuned=True, note=None):
        self.zones = {}
        for f in sorted(glob.glob(glob.escape(pat[0]) + pat[1])):
            b = os.path.basename(f)
            m = note(b) if note else None
            if m is None:
                g = re.search(r'(?:^|_)([A-Ga-g])([#b]?)(-?\d)(?=_|\.|$)', b)
                if not g: continue
                m = PC[g[1].upper()] + (g[2] == '#') - (g[2] == 'b') + 12 * int(g[3]) + 12 + up
            l = re.search(r'_v[l]?(\d)|_dyn(\d)|_(ppp|pp|p|mp|mf|f|ff|fff)[_.]', b)
            l = 0 if not l else int(l[1] or l[2]) if (l[1] or l[2]) else ['ppp', 'pp', 'p', 'mp', 'mf', 'f', 'ff', 'fff'].index(l[3])
            self.zones.setdefault(l, {}).setdefault(m, []).append(f)
        self.levels = sorted(self.zones); self.tuned = tuned; self.info = {}; self.turn = {}
        assert self.zones, pat
    def get(self, f, m):
        if f not in self.info:
            x = load(f); e = env(x); p = e.max(); on = int(np.argmax(e > p * .06)) * 256
            fine = pitch(x, m) if self.tuned else m
            body = x[on:on + int(SR * 1.2)]; rms = np.sqrt(np.mean(np.sort(np.mean(body ** 2, 1))[-len(body) // 2:])) + 1e-6
            self.info[f] = (max(0, on - 200), fine, rms, p)
        return self.info[f]
    def pick(self, m, vel, other=0):
        l = self.levels[min(len(self.levels) - 1, int(vel * len(self.levels)))]; z = self.zones[l]
        near = sorted(z, key=lambda k: abs(k - m) + (.3 if k > m else 0)); k = near[min(other, len(near) - 1)]
        if abs(k - m) > 5: k = near[0]
        i = self.turn[(l, k)] = self.turn.get((l, k), rng.integers(9)) + 1; fs = z[k]
        return fs[i % len(fs)], k

def curve(n, pts):
    t, v = zip(*pts); return np.interp(np.arange(n) / SR, t, v).astype('float32')

class Mix:
    def __init__(self, a, b):
        self.a, self.n = a, int((b - a) * SR); self.bus = {}
    def out(self, bus):
        if bus not in self.bus: self.bus[bus] = np.zeros((self.n, 2), 'float32')
        return self.bus[bus]
    def put(self, bus, x, t, pan=0., gain=1.):
        i = int((t - self.a) * SR); o = self.out(bus); s = max(0, -i); e = min(len(x), self.n - i)
        if e <= s: return
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        o[i + s:i + e, 0] += x[s:e, 0] * gain * l; o[i + s:i + e, 1] += x[s:e, 1] * gain * r

def read(x, pos):
    i = pos.astype(int); f = (pos - i)[:, None].astype('float32'); i = np.minimum(i, len(x) - 2)
    return x[i] * (1 - f) + x[i + 1] * f

def note(mix, bus, inst, m, t, d, vel=.7, vol=1., pan=0., other=0, rel=.09, att=0., cents=0., scoop=0., fall=0., vib=0., swell=None, tail=False, early=0., level=True):
    """d: how long it is held. tail: let the recording ring on. scoop: semitones slid up from. swell: volume points over the note, 0..1."""
    f, k = inst.pick(m, vel, other); x = load(f); on, fine, rms, peak = inst.get(f, k)
    rate = 2 ** ((m - fine + cents / 100) / 12); n = int((d + rel * 5 if not tail else 12) * SR)
    q = np.full(n, rate, 'float64'); tt = np.arange(n) / SR
    if scoop: q *= 2 ** (-scoop * np.exp(-tt / .035) / 12)
    if fall: q *= 2 ** (-fall * np.clip((tt - d * .6) / .35, 0, 1) ** 1.6 / 12)
    if vib and d > .4: q *= 2 ** (vib / 1200 * np.clip((tt - .22) / .35, 0, 1) * np.sin(2 * np.pi * (5.3 + rng.normal(0, .15)) * tt + rng.random() * 6))
    pos = on + early * SR + np.cumsum(q) - q[0]; end = len(x) - 3000
    if pos[-1] > end and not tail:      # go round the middle of the recording again
        a, b = on + (end - on) * .45, on + (end - on) * .85; L = b - a; F = .18 * SR
        w = np.where(pos > b, a + (pos - a) % L, pos); y = read(x, w); fade = (w - (b - F)) / F; c = (fade > 0) & (w <= b)
        # crossfade into the start of the loop
        if c.any(): u = fade[c][:, None].astype('float32'); y[c] = y[c] * np.sqrt(1 - u) + read(x, w[c] - L) * np.sqrt(u)
    else:
        keep = pos < len(x) - 3; pos = pos[keep]; y = read(x, pos)
    n = len(y); g = np.ones(n, 'float32'); tt = tt[:n]
    if att: g *= np.clip(tt / att, 0, 1) ** .7
    else: g[:60] *= np.linspace(0, 1, min(60, n))[:n]
    if swell is not None: g *= np.interp(tt / d, np.linspace(0, 1, len(swell)), swell)
    if not tail: g *= np.where(tt < d, 1, np.exp(-(tt - d) / rel * 1.6))
    if tail: g[-2000:] *= np.linspace(1, 0, 2000)[-n:]
    lev = (.1 / rms if level else 1) * vol
    mix.put(bus, y * g[:, None], t, pan, lev)

_hits = {}
def hit(mix, bus, pat, t, vel=.7, vol=1., pan=0., rate=1., cut=None, norm=True, off=0.):
    """Plays one of the recordings that match, louder ones for a higher vel."""
    if pat not in _hits:
        fs = sorted(glob.glob(pat)); assert fs, pat; z = {}
        for f in fs: g = re.search(r'_vl?(\d+)', os.path.basename(f)); z.setdefault(int(g[1]) if g else 0, []).append(f)
        _hits[pat] = [z[k] for k in sorted(z)], [0]
    z, c = _hits[pat]; fs = z[min(len(z) - 1, int(vel * len(z)))]; c[0] += 1; f = fs[c[0] % len(fs)]
    x = load(f); e = env(x); on = max(0, int(np.argmax(e > e.max() * .08)) * 256 - 150)
    n = int((len(x) - on - 4) / rate); y = read(x, on + off * SR + np.arange(int(n - off * SR)) * rate)
    if cut: y = y[:int((cut + .3) * SR)] * np.exp(-np.maximum(0, np.arange(min(len(y), int((cut + .3) * SR))) / SR - cut) / .06)[:, None]
    y = y.copy(); y[-1500:] *= np.linspace(1, 0, 1500)[:, None][-len(y):]
    mix.put(bus, y, t, pan, vol * (.35 / e.max() if norm else 1))

def hall(sec=2.1, bright=6500, seed=5, pre=.018):
    """A wooden ballroom: a few early echoes, then a tail whose top fades first."""
    r = np.random.default_rng(seed); n = int(sec * 1.5 * SR); t = np.arange(n) / SR; o = np.zeros((n, 2))
    for lo, hi, k in [(90, 350, 1.05), (350, 1400, 1.), (1400, 4000, .72), (4000, min(bright * 1.6, 15000), .42)]:
        w = r.normal(size=(n, 2)); w = sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), w, axis=0); w /= np.sqrt(np.mean(w ** 2)) * (1 if hi < 4100 else 1.9)
        o += w * (10 ** (-3 * t / (sec * k)))[:, None] * (1 - np.exp(-t / .02))[:, None]
    o *= .02; h = np.zeros((n + int(pre * SR), 2)); h[int(pre * SR):] = o
    for i in range(14): a = .011 + r.random() * .07; h[int(a * SR), i % 2] += .22 * (1 - a * 8) * r.choice([-1, 1])
    return (h / np.sqrt((h ** 2).sum(0))).astype('float32') # as loud as what goes in
wet = lambda x, h: np.stack([fftconvolve(x[:, c], h[:, c])[:len(x)] for c in (0, 1)], 1).astype('float32')
def eq(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0).astype('float32')

def shelf(x, f, db, high=True):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c, a = np.cos(w), np.sin(w) / 2 * 2 ** .5; q = 2 * np.sqrt(A) * a; s = 1 if high else -1
    b = [A * ((A + 1) + s * (A - 1) * c + q), -s * 2 * A * ((A - 1) + s * (A + 1) * c), A * ((A + 1) + s * (A - 1) * c - q)]; d = [(A + 1) - s * (A - 1) * c + q, s * 2 * ((A - 1) - s * (A + 1) * c), (A + 1) - s * (A - 1) * c - q]
    return sosfilt([[v / d[0] for v in b] + [1, d[1] / d[0], d[2] / d[0]]], x, axis=0).astype('float32')
from numba import njit
@njit(cache=True)
def _follow(p, up, dn, thr, ratio, knee):
    g = np.empty(len(p), np.float32); e = -80.
    for i in range(len(p)):
        c = up if p[i] > e else dn; e = c * e + (1 - c) * p[i]; o = e - thr
        r = 0. if o < -knee else (o + knee) ** 2 / (4 * knee) * (1 - 1 / ratio) if o < knee else o * (1 - 1 / ratio); g[i] = -r
    return g
def glue(x, thr=-18, ratio=2.2, up=.02, dn=.22, knee=6):
    p = 20 * np.log10(np.sqrt(np.mean(sosfilt(butter(1, 110, 'high', fs=SR, output='sos'), x, axis=0) ** 2, 1)) + 1e-5)
    return x * (10 ** (_follow(p.astype('float64'), np.exp(-1 / SR / up), np.exp(-1 / SR / dn), thr, ratio, knee) / 20))[:, None]
def limit(x, top=.89):
    from scipy.ndimage import maximum_filter1d, uniform_filter1d
    p = np.abs(x).max(1); n = int(.004 * SR); g = np.minimum(1, top / np.maximum(maximum_filter1d(p, n * 2 + 1), 1e-6)); g = uniform_filter1d(-maximum_filter1d(-g, n), n) if False else uniform_filter1d(g, n)
    r = np.empty_like(g); k = np.exp(-1 / SR / .12); r = _rel(g.astype('float64'), k); return np.clip(x * r[:, None], -top, top).astype('float32')
@njit(cache=True)
def _rel(g, k):
    o = np.empty(len(g)); v = 1.
    for i in range(len(g)): v = min(g[i], v * k + (1 - k)); o[i] = v
    return o
