"""Synth: a rack of old boxes with too many blinking lights. Every wave's drawn by hand, one overtone at a time, so nothing buzzes that shouldn't."""
from .common import *
from .box import click, put, sweep
def osc(f, sec, kind, fc, R, Q=.9, det=(0,), drift=.0012, vib=0, rate=5.2, width=.5, top=70, vin=.25):
    """A wave through a filter that can move. kind: saw, square, pulse, tri. fc: a number, or one for every sample."""
    t = T(sec); n = len(t); y = np.zeros(n); fc = np.broadcast_to(np.asarray(fc, float), (n,)); v = vib * np.clip((t - .12) / vin, 0, 1)
    for d in det:
        slow = np.interp(t, np.linspace(0, sec, 8), R.normal(0, drift, 8)); ph = 2 * np.pi * np.cumsum(f * (1 + d) * (1 + slow + v * np.sin(2 * np.pi * rate * t))) / SR + R.uniform(0, 6.28)
        for k in range(1, top):
            if k * f > min(SR * .4, 13000): break
            a = {'saw': 1 / k, 'square': (k % 2) / k, 'tri': (k % 2) / k ** 2, 'pulse': np.sin(np.pi * k * width) / k}[kind]
            if abs(a) < 1e-4: continue
            x = k * f / fc; y += a * np.sin(k * ph) / np.sqrt((1 - x * x) ** 2 + (x / Q) ** 2)
    return y
def env(sec, k, lo, hi): return lo + (hi - lo) * np.exp(-T(sec) * k)
def warmth(y, k=1.3): return drive(y / (np.max(np.abs(y)) + 1e-9) * .8, k)

def bass(m, R):      # a fat saw with its mouth closing
    f = hz(m); s = .9; y = osc(f, s, 'saw', env(s, 9, 260, 1500 + 3 * f), R, Q=1.3, det=(-.004, .004)) + .7 * osc(f, s, 'square', env(s, 9, 200, 900), R) + .5 * np.sin(2 * np.pi * f * T(s)); y *= np.exp(-T(s) * 1.6); return fade(warmth(y, 1.9), .003, .05)
def sub(m, R):       # long and round, for when the bass has to hold its breath
    f = hz(m)
    def make(sec): return warmth(osc(f, sec, 'saw', 420, R, Q=1.0, det=(-.003, .003)) + .8 * np.sin(2 * np.pi * f * T(sec)), 1.6)
    return loopable(make)
def pluck(m, R):     # the arpeggio machine
    f = hz(m); s = .8; y = osc(f, s, 'pulse', env(s, 16, 420 + .6 * f, 3600 + 2 * f), R, Q=1.5, det=(-.0025, .003), width=.32); y *= np.exp(-T(s) * 5.5); return fade(warmth(y, 1.2), .0015, .06)
def bell(m, R):      # numbers pretending to be a bell
    f = hz(m); s = 2.4; t = T(s); I = 2.0 * np.exp(-t * 3.2) * min(1.2, (520 / f) ** .5); y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t * 2.3) + .5 * np.sin(2 * np.pi * f * 1.002 * t + .6 * I * np.sin(2 * np.pi * f * 1.0 * t)) * np.exp(-t * 1.7) + .12 * np.sin(2 * np.pi * f * 7.02 * t) * np.exp(-t * 9)
    return fade(lp(y, 7600, 1), .002, .2)
def lead(m, R):      # two saws leaning on each other
    f = hz(m)
    def make(sec): return warmth(osc(f, sec, 'saw', 1500 + 2.2 * f, R, Q=1.1, det=(-.0045, .0005, .005), vib=.0042, rate=5.3), 1.2)
    return loopable(make, .4, 1.4)
def ghost(m, R):     # you play it by not touching it
    f = hz(m)
    def make(sec): t = T(sec); y = osc(f, sec, 'tri', 1800, R, vib=.0085, rate=4.7, vin=.3, drift=.003) + .16 * osc(f * 2, sec, 'tri', 2600, R, vib=.0085, rate=4.7, vin=.3); return y * (1 + .10 * np.sin(2 * np.pi * 4.7 * t)) + bp(noise(sec, R), f * .9, f * 3, 1) * .03
    return loopable(make, .5, 1.5)
def sqr(m, R):       # bright, square and pleased with itself
    f = hz(m)
    def make(sec): return osc(f, sec, 'pulse', 3000 + 1.5 * f, R, Q=.8, det=(0, .003), vib=.005, rate=6.0, width=.28)
    return loopable(make, .4, 1.4)
def poly(m, R):      # the big warm pad that every one of these boxes was bought for
    f = hz(m)
    def make(sec): t = T(sec); return osc(f, sec, 'saw', 1150 + 260 * np.sin(2 * np.pi * .31 * t) + .8 * f, R, Q=.8, det=(-.0062, -.0021, .0018, .0066), drift=.0018, top=30)
    return loopable(make, .4, 1.9, .55)
def vox(m, R):       # a choir, as described over the phone
    f = hz(m)
    def make(sec): y = osc(f, sec, 'saw', 5200, R, det=(-.005, .0, .0055), vib=.004, rate=4.9, drift=.002, top=40); return sum(g * res(y, c, q) * 7 for c, q, g in ((520, 6, .9), (980, 8, .7), (2500, 10, .20), (3300, 10, .08))) + .12 * lp(y, 500)
    return loopable(make, .4, 1.7, .5)
def blip(m, R): f = hz(m); y = osc(f, .16, 'square', env(.16, 30, 900, 5200), R) * np.exp(-T(.16) * 26); return fade(y, .001, .03)
# ── the drum machine ──
DRUMS = {}
def drum(name, n=2, vol=1.0):
    def d(fn): DRUMS[name] = (fn, n, vol); return fn
    return d
@drum('kick', 2)
def _(R): t = T(.36); y = sweep(240, 52, 42, .36) * np.exp(-t * 9) + .4 * sweep(520, 150, 60, .36) * np.exp(-t * 30); put(y, click(R, .006, (1200, 6000)), 0, .5); return warmth(fade(y, .0005, .06), 2.2)
@drum('snare', 3)
def _(R): n = .34; t = T(n); g = np.clip((.20 - t) / .03, 0, 1); y = 1.0 * sweep(330, 178, 40, n) * np.exp(-t * 16) + bp(noise(n, R), 700, 7800) * (np.exp(-t * 26) + .42 * g) * .55; put(y, click(R, .006, (1500, 7000)), 0, .5); return warmth(fade(y, .0005, .04), 1.7)      # the reverb gets cut off, like it owes money
@drum('clap', 3)
def _(R): n = .26; t = T(n); y = np.zeros(int(n * SR)); [put(y, click(R, .02, (900, 5200)), d + R.uniform(0, .002), .8) for d in (0, .010, .021)]; y += bp(noise(n, R), 900, 4800) * np.exp(-np.clip(t - .024, 0, 1) * 20) * (t > .024) * .7; return fade(y, .0005, .04)
@drum('hat', 4)
def _(R): n = .07; y = bp(noise(n, R), 6000, 13000) * np.exp(-T(n) * 75) + .3 * sum(np.sign(np.sin(2 * np.pi * q * T(n))) for q in (5230, 6630, 8310)) / 3 * np.exp(-T(n) * 90); return fade(lp(hp(y, 5000), 10500, 1), .0005, .015)
@drum('open', 2)
def _(R): n = .32; y = bp(noise(n, R), 5600, 12000) * np.exp(-T(n) * 11); return fade(lp(y, 9500, 1), .001, .05)
@drum('shake', 3)
def _(R): n = .08; t = T(n); y = bp(noise(n, R), 4200, 10000) * np.clip(t / .02, 0, 1) ** 1.5 * np.exp(-np.clip(t - .02, 0, 1) * 70); return fade(y, .001, .02)
@drum('tom', 3)
def _(R): f = R.uniform(.985, 1.015); t = T(.5); y = sweep(330 * f, 118 * f, 13, .5) * np.exp(-t * 7.5) + .3 * sweep(660 * f, 236 * f, 13, .5) * np.exp(-t * 11); return warmth(fade(y, .001, .08), 1.8)
@drum('rim', 2)
def _(R): y = modal(1820, [(1, 1, .03), (.47, .8, .04)], .08, R); put(y, click(R, .003, (2000, 8000)), 0, .5); return fade(y, .0004, .02)
@drum('tick', 2)
def _(R): y = np.sin(2 * np.pi * 2093 * T(.05)) * np.exp(-T(.05) * 110) + .3 * np.sin(2 * np.pi * 4186 * T(.05)) * np.exp(-T(.05) * 160); return fade(y, .0005, .01)
@drum('tock', 2)
def _(R): y = np.sin(2 * np.pi * 1396.9 * T(.06)) * np.exp(-T(.06) * 90) + .3 * np.sin(2 * np.pi * 2793.8 * T(.06)) * np.exp(-T(.06) * 140); return fade(y, .0005, .01)
@drum('zap', 2)
def _(R): n = .32; t = T(n); f = 300 + 2600 * np.exp(-((t - .16) / .07) ** 2); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / n) + .35 * bp(noise(n, R), 800, 5000) * np.sin(np.pi * t / n) ** 2; return fade(y, .005, .04)
@drum('boom', 2)
def _(R): t = T(1.1); y = sweep(170, 46, 9, 1.1) * np.exp(-t * 3.6) + .45 * sweep(340, 104, 11, 1.1) * np.exp(-t * 6); return warmth(fade(y, .002, .3), 2.4)
@drum('rise', 1)
def _(R): n = 1.7; t = T(n); y = sum(bp(noise(n, R), c, c * 1.7) * np.exp(-((t / n - i / 7) / .16) ** 2) for i, c in enumerate(np.geomspace(500, 6500, 8))); return fade(y * (t / n) ** 1.3, .05, .02)
NOTES = dict(bass=(bass, 26, 55, 3, 0, .06), sub=(sub, 26, 55, 4, 0, .12), pluck=(pluck, 45, 96, 3, 0, .1), bell=(bell, 57, 100, 4, 0, .4), lead=(lead, 50, 90, 4, 0, .14), ghost=(ghost, 48, 88, 4, 0, .2), sqr=(sqr, 55, 96, 4, 0, .1), poly=(poly, 45, 88, 5, 0, .5), vox=(vox, 50, 86, 5, 0, .4), blip=(blip, 60, 100, 4, 0, .05))
ROOM = lambda R: room(2.2, R, bright=4600, pre=.02, size=1.4)
