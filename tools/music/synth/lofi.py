"""Lo-fi: an electric piano with a loose leg, a double bass, brushes, and a tape machine that's been left in the sun."""
from .common import *
from .box import click, put, tuned, sweep
def tape(y, top=7200, k=1.25): return lp(drive(y / (np.max(np.abs(y)) + 1e-9) * .8, k), top, 1)      # everything's been through the same old machine
def ep(m, R):        # electric piano: a tine and a tone bar, singing at each other
    f = hz(m); sec = min(3.6, 3.4 * (260 / f) ** .35); t = T(sec); d = 2.6 * (260 / f) ** .45; I = 1.5 * np.exp(-t * 5.5) * min(1.3, (300 / f) ** .3) + .22 * np.exp(-t * .9)
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t + .3)) * np.exp(-6.9 * t / (d * 1.7)) + .20 * np.sin(2 * np.pi * f * 2.001 * t) * np.exp(-6.9 * t / d) + .10 * np.sin(2 * np.pi * min(f * 13.8, 9000) * t) * np.exp(-t * 26)
    y *= 1 + .11 * np.sin(2 * np.pi * 4.3 * t + R.uniform(0, 6)) * np.clip(t / .5, 0, 1); put(y, click(R, .012, (500, 2600)), 0, .07); return fade(tape(y, 5200, 1.5), .0025, .2)
def felt(m, R):      # an upright piano with a cardigan over the hammers
    f = hz(m); d = 3.2 * (260 / f) ** .5; B = .00018 * (f / 260) ** 1.1; ps = [(n * (1 + B * n * n), (1 / n ** 1.55) * (1 if n % 7 else .3), d / (1 + .33 * (n - 1))) for n in range(1, 11)]; y = modal(f, ps, min(3.2, d + .2), R, wob=.0004) + .5 * modal(f * 1.0011, ps[:5], min(3.2, d + .2), R, wob=.0003)
    put(y, click(R, .05, (90, 420)), 0, .55); put(y, click(R, .03, (500, 1500)), .003, .10); return fade(tape(lp(y, 1500 + 2.6 * f, 1), 5200), .005, .25)
def gtr(m, R):       # nylon strings, played by somebody half asleep
    f = hz(m); y = tuned(f, 2.2, R, decay=2.0 * (220 / f) ** .4, bright=.42, pick=.24, hard=.36); put(y, click(R, .02, (300, 1600)), 0, .10); return fade(tape(peak(y, 210, 1.1, 4), 5600), .002, .18)
def vibes(m, R):     # soft mallets, with the motor on
    f = hz(m); d = 3.2 * (440 / f) ** .35; y = modal(f, [(1, 1, d), (3.98, .16, d * .3), (9.9, .05, .1)], min(3.2, d), R); t = T(len(y) / SR); y = y * (1 + .22 * np.sin(2 * np.pi * 5.1 * t[:len(y)] + R.uniform(0, 6))); put(y, click(R, .02, (300, 1400)), 0, .16); return fade(tape(y, 6000), .003, .2)
def bass(m, R):      # double bass: a finger, a string, a big wooden belly
    f = hz(m); y = tuned(f, 2.0, R, decay=1.9 * (80 / f) ** .3, bright=.30, pick=.15, hard=.22); y = y + .55 * drive(bp(y, 160, 800), 3) * .5; put(y, click(R, .05, (60, 260)), 0, .45); return fade(peak(lp(y, 2600, 1), 230, .9, 4), .004, .25)
# ── breath and tape ──
def horn(m, R):      # a trumpet with a hat over it, two rooms away
    f = hz(m)
    def make(sec): t = T(sec); y = harm(f, sec, [1, .72, .5, .34, .2, .13, .08, .05, .03], R, vib=.0045, rate=4.9, drift=.002, phase=0); y = peak(peak(y, 620, 1.3, 5), 1500, 2.0, 4); return lp(y, 2300) * (1 + .05 * np.sin(2 * np.pi * 4.9 * t)) + bp(noise(sec, R), 700, 3200) * .035
    return loopable(make)
def flute(m, R):     # mostly air
    f = hz(m)
    def make(sec): t = T(sec); return harm(f, sec, [1, .20, .09, .03], R, vib=.0052, rate=5.0, drift=.0015, phase=0) * (1 + .12 * np.sin(2 * np.pi * 5.0 * t)) + bp(noise(sec, R), f * .92, f * 2.3, 1) * .10 + bp(noise(sec, R), 2500, 6000) * .018
    return loopable(make)
def strings(m, R):   # a whole string section squashed onto a very old tape
    f = hz(m); amps = [1 / (i + 1) ** 1.15 for i in range(14)]
    def make(sec): y = sum(harm(f * (1 + d), sec, amps, R, vib=.0032, rate=5.1 + 70 * d, drift=.0028) for d in (-.0042, -.001, .0036)); return peak(lp(hp(y, 150), 2500, 1), 700, 1, 3) + bp(noise(sec, R), 900, 3000) * .10
    return loopable(make, .4, 1.6, .45)
def warm(m, R):      # nothing you'd notice, until it stops
    f = hz(m)
    def make(sec): return lp(harm(f * 1.002, sec, [1, .3, .22, .08, .06], R, drift=.002) + harm(f * .998, sec, [1, .3, .22, .08, .06], R, drift=.002), 1300, 1)
    return loopable(make, .4, 1.6, .45)
# ── a small, tired drum kit ──
DRUMS = {}
def drum(name, n=2, vol=1.0):
    def d(fn): DRUMS[name] = (fn, n, vol); return fn
    return d
@drum('kick', 3)
def _(R): y = sweep(165, 62, 34, .34) * np.exp(-T(.34) * 11) + .5 * sweep(330, 150, 40, .34) * np.exp(-T(.34) * 24); put(y, click(R, .02, (200, 1700)), 0, .35); return tape(fade(y, .001, .08), 3800, 1.9)
@drum('snare', 4)
def _(R): n = .24; t = T(n); y = .9 * modal(196 * R.uniform(.98, 1.02), [(1, 1, .16), (1.6, .5, .1)], n, R) + bp(noise(n, R), 900, 6200) * np.exp(-t * 21) * .75; put(y, click(R, .012, (900, 4000)), 0, .5); return tape(fade(y, .001, .05), 6000, 1.7)
@drum('rim', 3)
def _(R): y = modal(1720 * R.uniform(.98, 1.02), [(1, 1, .04), (.44, .8, .06), (1.9, .3, .02)], .12, R); put(y, click(R, .006, (900, 5000)), 0, .5); return tape(fade(y, .0005, .03), 5600)
@drum('hat', 5)
def _(R): n = .09; y = bp(noise(n, R), 5200, 11500) * np.exp(-T(n) * R.uniform(60, 85)); return fade(lp(y, 8800, 1), .0008, .02)
@drum('open', 2)
def _(R): n = .34; y = bp(noise(n, R), 4600, 10500) * np.exp(-T(n) * 12); return fade(lp(y, 8200, 1), .001, .06)
@drum('shake', 4)
def _(R): n = .1; t = T(n); y = bp(noise(n, R), 3600, 9500) * np.clip(t / .03, 0, 1) ** 1.6 * np.exp(-np.clip(t - .03, 0, 1) * 55); return fade(y, .001, .02)
@drum('brush', 3)
def _(R): n = .4; t = T(n); y = bp(noise(n, R), 1300, 6800) * np.sin(np.pi * np.clip(t / n, 0, 1)) ** 1.2 * (1 + .35 * np.interp(t, np.linspace(0, n, 50), R.normal(0, 1, 50))); return fade(y, .01, .08)
@drum('snap', 3)
def _(R): y = np.zeros(int(.16 * SR)); put(y, click(R, .022, (1300, 5200)), 0, 1); put(y, click(R, .03, (1100, 3800)), .009, .6); return tape(fade(y, .0005, .04), 6500)
@drum('tom', 3)
def _(R): f = R.uniform(.98, 1.02); y = sweep(210 * f, 112 * f, 26, .45) * np.exp(-T(.45) * 9) + .4 * modal(112 * f, [(1.59, 1, .25), (2.14, .6, .18), (2.9, .4, .1)], .45, R); return tape(fade(y, .001, .08), 3600, 1.6)
@drum('tick', 3)
def _(R): y = modal(2050 * R.uniform(.98, 1.02), [(1, 1, .03), (1.7, .5, .02)], .06, R); put(y, click(R, .004, (1800, 7000)), 0, .5); return fade(lp(y, 6000, 1), .0004, .02)
@drum('tock', 3)
def _(R): y = modal(1240 * R.uniform(.98, 1.02), [(1, 1, .04), (1.7, .5, .025)], .08, R); put(y, click(R, .004, (1200, 5000)), 0, .5); return fade(lp(y, 5000, 1), .0004, .02)
@drum('dust', 6)
def _(R):            # the crackle of a record nobody's cleaned
    y = lp(noise(1.1, R), 5200) * .006
    for _ in range(int(R.integers(9, 17))): put(y, click(R, R.uniform(.0008, .004), (900, 5200)), R.uniform(0, 1.05), R.uniform(.08, 1) ** 2)
    for a in (.12, .27): put(y, click(R, .002, (900, 5200)), a + R.uniform(-.03, .03), .3)
    return fade(np.tanh(y * 11) / 11, .1, .1)            # …but no pop's allowed to make anybody jump
@drum('spin', 2)
def _(R): t = T(.42); f = 210 + 620 * np.sin(np.pi * np.clip(t / .42, 0, 1)) ** 1.6; y = sum(np.sin(2 * np.pi * np.cumsum(f * r) / SR) * a for r, a in ((1, 1), (2, .5), (3.02, .3))) * (.6 + .4 * np.interp(t, np.linspace(0, .42, 60), R.normal(0, 1, 60))) + bp(noise(.42, R), 900, 4000) * .5; return tape(fade(y * np.sin(np.pi * t / .42) ** .7, .01, .05), 4200, 1.4)     # a thumb on the record
@drum('boom', 2)
def _(R): y = sweep(130, 54, 12, .9) * np.exp(-T(.9) * 5) + .5 * sweep(270, 116, 16, .9) * np.exp(-T(.9) * 8); return tape(fade(y, .003, .25), 2400, 1.8)
NOTES = dict(ep=(ep, 40, 92, 4, 0, .22), felt=(felt, 40, 96, 4, 0, .3), gtr=(gtr, 40, 84, 4, 0, .12), vibes=(vibes, 60, 100, 4, 0, .4), bass=(bass, 28, 55, 3, 0, .1), horn=(horn, 48, 84, 4, 0, .16), flute=(flute, 64, 96, 4, 0, .12), strings=(strings, 48, 88, 5, 0, .4), warm=(warm, 48, 84, 5, 0, .4))
ROOM = lambda R: room(1.2, R, bright=3400, pre=.012, size=.7)
