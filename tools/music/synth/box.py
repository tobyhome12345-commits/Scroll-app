"""Music Box: things you could make at a kitchen table. Metal teeth, thumbs, string, a breath, and a lot of paper."""
from .common import *
WOOD = ((210, 6, .5), (415, 8, .35), (720, 9, .25), (1180, 10, .16))        # a small wooden box likes these notes best

def click(R, sec=.012, f=(1500, 7000), v=1.0): return fade(bp(noise(sec, R), *f), .0005, sec * .7) * v
def put(y, x, at=0.0, v=1.0):
    i = int(at * SR); n = min(len(x), len(y) - i); y[i:i + n] += x[:n] * v; return y
def boxed(y, k=.35): return (1 - k) * y + k * sum(g * res(y, f, q) * 5 for f, q, g in WOOD)

def mbox(m, R):      # a comb tooth in a music box
    f = hz(m); d = 3.0 * (440 / f) ** .45; y = modal(f, [(1, 1, d), (2.0, .10, d * .5), (3.01, .035, d * .3), (6.27, .16, d * .16), (17.5, .03, .05)], min(3.0, d * .9 + .2), R) + .22 * modal(f * 1.0016, [(1, 1, d * .8)], min(3.0, d * .9 + .2), R)
    put(y, click(R, .009, (2500, 9000)), 0, .16); put(y, click(R, .02, (300, 900)), 0, .10); return boxed(fade(y, .0008, .12), .22)
def kalimba(m, R):   # a thumb on a metal tongue, in a wooden box
    f = hz(m); d = 1.7 * (300 / f) ** .5; y = modal(f, [(1, 1, d), (2.0, .16, d * .6), (3.0, .05, d * .4), (5.42, .11, .12), (8.9, .05, .05)], min(2.4, d + .2), R); y = y * (1 + .10 * np.sin(2 * np.pi * 5.5 * T(len(y) / SR)) * np.exp(-3 * T(len(y) / SR)))
    put(y, click(R, .03, (180, 700)), 0, .5); put(y, click(R, .008, (1200, 4000)), 0, .14); return boxed(fade(y, .0015, .1), .45)
def celesta(m, R):   # soft little hammers on steel plates
    f = hz(m); d = 2.4 * (520 / f) ** .4; y = modal(f, [(1, 1, d), (2.0, .05, d * .5), (3.0, .22, d * .35), (4.08, .10, d * .22), (6.6, .05, .12)], min(2.8, d + .1), R); put(y, click(R, .014, (600, 2500)), 0, .10); return boxed(fade(y, .003, .12), .25)
def glock(m, R):     # bright bars
    f = hz(m); d = 2.2 * (1000 / f) ** .4; y = modal(f, [(1, 1, d), (2.756, .30, d * .35), (5.404, .16, d * .16), (8.93, .06, .07)], min(2.6, d + .1), R); put(y, click(R, .006, (3000, 11000)), 0, .2); return fade(y, .0008, .12)
def toy(m, R):       # a toy piano with a clunky key
    f = hz(m); d = 1.5 * (520 / f) ** .4; y = modal(f, [(1, .8, d), (2.0, .3, d * .5), (2.72, .32, d * .4), (4.1, .2, d * .25), (5.35, .16, d * .2), (7.8, .08, .08)], min(2.0, d + .1), R, wob=.004); put(y, click(R, .035, (250, 1100)), 0, .55); put(y, click(R, .008, (2000, 6000)), 0, .2); return boxed(fade(y, .0008, .1), .3)
def harp(m, R):      # a lap harp
    f = hz(m); return fade(boxed(tuned(f, min(3.0, 3.2 * (200 / f) ** .3), R, decay=3.6 * (200 / f) ** .4, bright=.62, pick=.32, hard=.35), .25), .001, .2)
def uke(m, R):       # four nylon strings
    f = hz(m); return fade(boxed(tuned(f, 1.5, R, decay=1.5 * (300 / f) ** .4, bright=.45, pick=.14, hard=.6), .45), .001, .15)
def pizz(m, R):      # a plucked cello: a thud with a note in it
    f = hz(m); y = tuned(f, 1.0, R, decay=.62 * (150 / f) ** .35, bright=.32, pick=.22, hard=.3); put(y, click(R, .03, (120, 500)), 0, .25); return fade(boxed(y, .5), .002, .15)
def bass(m, R):      # a big plucked string: thump first, then a growl a phone can still hear
    f = hz(m); y = tuned(f, 2.0, R, decay=2.4 * (80 / f) ** .3, bright=.36, pick=.12, hard=.3); y = y + .5 * drive(bp(y, 180, 900), 3) * .5; put(y, click(R, .04, (70, 300)), 0, .4); put(y, click(R, .02, (900, 2400)), .002, .05); return fade(peak(y, 260, .9, 4), .003, .3)
def tuned(f, sec, R, **k):
    seed = R.integers(1 << 30); g = f
    for _ in range(3):
        y = string(g, sec, np.random.default_rng(seed), **k); n = min(len(y), int(.5 * SR)); w = y[int(.03 * SR):n] * np.hanning(n - int(.03 * SR)); S = np.abs(np.fft.rfft(w, 1 << 18)); fr = np.fft.rfftfreq(1 << 18, 1 / SR); b = (fr > f * .94) & (fr < f * 1.06); p = fr[b][np.argmax(S[b])]
        if abs(p / f - 1) < 3e-4: break
        g *= f / p
    return y
# ── things that breathe ──
def hum(m, R):       # somebody humming with their mouth shut
    f = hz(m)
    def make(sec):
        y = harm(f, sec, [1, .42, .26, .14, .09, .05, .03], R, vib=.0045, rate=4.6, drift=.0025) ; y = peak(peak(y, 280, 1.2, 6), 1050, 2.2, 4); a = bp(noise(sec, R), f * 1.5, 3000, 1) * .05; s = 1 + .06 * np.sin(2 * np.pi * 4.6 * T(sec)); return lp((y + a) * s, 2600)
    return loopable(make)
def whistle(m, R):   # a person whistling, slightly out of breath
    f = hz(m)
    def make(sec): t = T(sec); v = .006 * np.clip((t - .18) / .25, 0, 1); ph = 2 * np.pi * np.cumsum(f * (1 - .035 * np.exp(-t * 38) + v * np.sin(2 * np.pi * 5.4 * t) + np.interp(t, np.linspace(0, sec, 9), R.normal(0, .0016, 9)))) / SR; a = noise(sec, R); return (np.sin(ph) + .045 * np.sin(2 * ph) + .012 * np.sin(3 * ph)) * (1 - .10 * np.sin(2 * np.pi * 5.4 * t + 1) * np.clip((t - .18) / .3, 0, 1)) + bp(a, f * .9, f * 1.12, 1) * .30 + hp(a, 4500) * .010
    return loopable(make, .5, 1.3)
def reed(m, R):      # a squeezebox: two reeds that don't quite agree
    f = hz(m); amps = [1, .75, .62, .40, .34, .20, .17, .11, .09, .06, .05, .03]
    def make(sec): y = harm(f * 1.0014, sec, amps, R, drift=.0008) + harm(f * .9986, sec, amps, R, drift=.0008); return lp(peak(y, 900, 1.0, 3), 3200, 1) * (1 + .05 * np.sin(2 * np.pi * 3.1 * T(sec)))
    return loopable(make)
def glass(m, R):     # a wet finger round a glass
    f = hz(m)
    def make(sec): t = T(sec); return (harm(f, sec, [1, .10, .05, .015], R, vib=.0016, rate=4.2, drift=.0008) * (1 + .13 * np.sin(2 * np.pi * 3.7 * t)) + harm(f * 1.0025, sec, [.5, .04], R, drift=.0008)) + bp(noise(sec, R), f * .98, f * 1.02, 1) * .2
    return loopable(make, .6, 1.6, .5)
def bowed(m, R):     # a thin little fiddle section, bowing nervously
    f = hz(m); amps = [1 / (i + 1) ** .95 for i in range(18)]
    def make(sec): y = sum(harm(f * (1 + d), sec, amps, R, vib=.004, rate=5.6 + d * 90, drift=.002) for d in (-.003, .0, .0034)); return peak(lp(hp(y, 180), 4200, 1), 1100, 1.4, 4) + bp(noise(sec, R), 1500, 5000) * .10
    return loopable(make, .3, 1.3)
# ── paper and boxes ──
def crumple(R, sec, f=(900, 7000), n=26, v=1):
    y = np.zeros(int(sec * SR))
    for _ in range(n): lo = R.uniform(*f) * .6; put(y, click(R, R.uniform(.003, .02), (lo, lo * R.uniform(1.8, 4))), R.uniform(0, sec * .85), R.uniform(.2, 1) * v)
    return y
DRUMS = {}
def drum(name, n=2, vol=1.0):
    def d(fn): DRUMS[name] = (fn, n, vol); return fn
    return d
def sweep(f0, f1, k, sec): t = T(sec); return np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * k)) / SR)
@drum('kick', 2)
def _(R): y = sweep(190, 74, 38, .30) * np.exp(-T(.30) * 15) + .45 * sweep(420, 170, 45, .30) * np.exp(-T(.30) * 26); put(y, click(R, .02, (200, 1400)), 0, .5); return boxed(fade(y, .001, .05), .4)         # a thumb on a cardboard box
@drum('knock', 3)
def _(R): f = R.uniform(.97, 1.03); y = modal(330 * f, [(1, 1, .09), (1.72, .6, .06), (2.9, .4, .04), (4.4, .2, .025)], .16, R); put(y, click(R, .008, (800, 4000)), 0, .5); return boxed(fade(y, .0005, .04), .3)
@drum('snap', 3)
def _(R): y = np.zeros(int(.2 * SR)); put(y, click(R, .03, (900, 6500)), 0, 1); put(y, click(R, .05, (1500, 8000)), .008, .7); put(y, crumple(R, .13, n=10), .02, .5); return fade(y, .0005, .05)               # a sheet of paper, flicked
@drum('shake', 4)
def _(R): n = int(.1 * SR); t = np.arange(n) / SR; y = bp(noise(.1, R), 3800, 11000) * (np.clip(t / .025, 0, 1) ** 1.6) * np.exp(-np.clip(t - .025, 0, 1) * 60); return fade(y, .001, .02)                 # rice in a matchbox
@drum('tick', 3)
def _(R): y = modal(2350 * R.uniform(.98, 1.02), [(1, 1, .035), (1.63, .6, .025), (2.7, .3, .015)], .06, R); put(y, click(R, .004, (2500, 9000)), 0, .7); return fade(y, .0004, .02)
@drum('tock', 3)
def _(R): y = modal(1480 * R.uniform(.98, 1.02), [(1, 1, .045), (1.63, .6, .03), (2.7, .25, .015)], .08, R); put(y, click(R, .004, (1500, 6000)), 0, .6); return fade(y, .0004, .02)
@drum('brush', 3)
def _(R): t = T(.26); y = bp(noise(.26, R), 1400, 7500) * np.sin(np.pi * np.clip(t / .26, 0, 1)) ** 1.4 * (1 + .4 * np.interp(t, np.linspace(0, .26, 40), R.normal(0, 1, 40))); return fade(y, .01, .05)                    # a hand across a page
@drum('tear', 2)
def _(R): t = T(.55); y = hp(noise(.55, R), 1300) * (.25 + np.abs(np.interp(t, np.linspace(0, .55, 120), R.normal(0, 1, 120)))) * np.clip(t / .3, 0, 1) ** .7; return fade(lp(y, 8500), .01, .03)
@drum('ratchet', 2)
def _(R): y = np.zeros(int(.5 * SR)); [put(y, DRUMS['tick'][0](R), i * .045 + R.uniform(0, .004), .5 + .06 * i) for i in range(9)]; return fade(y, .001, .05)                                                          # winding the key
@drum('boom', 2)
def _(R): y = sweep(150, 58, 14, .8) * np.exp(-T(.8) * 6) + .5 * sweep(300, 128, 18, .8) * np.exp(-T(.8) * 9) + .18 * lp(noise(.8, R), 700) * np.exp(-T(.8) * 9); return drive(fade(y, .002, .2), 1.6)
@drum('clap', 3)
def _(R): y = np.zeros(int(.2 * SR)); [put(y, click(R, .025, (800, 4500)), d + R.uniform(0, .003), v) for d, v in ((0, .6), (.011, .8), (.024, 1))]; return fade(y, .0005, .05)
@drum('zip', 2)
def _(R): t = T(.3); y = noise(.3, R); y = sum(bp(y, f, f * 1.5) * np.exp(-((t - c) / .05) ** 2) for f, c in ((900, .05), (1500, .11), (2500, .17), (4200, .23))); return fade(y, .005, .03)
@drum('drum', 3)
def _(R): f = R.uniform(.98, 1.02); y = sweep(260 * f, 138 * f, 30, .4) * np.exp(-T(.4) * 11) + .4 * modal(138 * f, [(1.59, 1, .2), (2.14, .6, .15), (2.65, .4, .1)], .4, R); put(y, click(R, .015, (300, 2500)), 0, .5); return boxed(fade(y, .001, .08), .3)

# name: (maker, lowest note, highest, gap between notes, loudness trim, release seconds)
NOTES = dict(mbox=(mbox, 60, 98, 3, 0, .5), kalimba=(kalimba, 48, 86, 3, 0, .25), celesta=(celesta, 55, 96, 4, 0, .3), glock=(glock, 72, 103, 5, -1, .5), toy=(toy, 60, 93, 4, 0, .15), harp=(harp, 40, 84, 4, 0, .5), uke=(uke, 50, 84, 4, 0, .12), pizz=(pizz, 36, 74, 4, 0, .1), bass=(bass, 28, 55, 3, 0, .12),
    hum=(hum, 45, 81, 4, 0, .22), whistle=(whistle, 67, 96, 4, 0, .1), reed=(reed, 43, 79, 4, 0, .12), glass=(glass, 57, 93, 5, 0, .6), bowed=(bowed, 45, 88, 4, 0, .12))
ROOM = lambda R: room(1.5, R, bright=5200, pre=.010, size=.8)
