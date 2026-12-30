"""Chiptune: three little voices and some static, the way a toy with four batteries would do it. They fade, wobble and slide like somebody means it."""
from .common import *
from .box import put, sweep
from .synth import osc, env
def table(f, sec, steps, R, vib=0, rate=5.5, vin=.25, top=9000, bend=0):
    """A wave drawn with a handful of steps, like graph paper. (Built from its overtones, so the steps stay but the squeal doesn't.)"""
    w = np.asarray(steps, float); w = w - w.mean(); w = w / np.max(np.abs(w)); n = len(w); C = np.fft.rfft(np.repeat(w, 64)) / (n * 64); t = T(sec); v = vib * np.clip((t - .14) / vin, 0, 1); ph = 2 * np.pi * np.cumsum(f * (1 + v * np.sin(2 * np.pi * rate * t) + bend * np.exp(-t * 45))) / SR; y = np.zeros(len(t))
    for k in range(1, min(len(C), 90)):
        if k * f > min(SR * .4, top): break
        if abs(C[k]) > 1e-4: y += 2 * abs(C[k]) * np.cos(k * ph + np.angle(C[k])) / np.sqrt(1 + (k * f / 6500) ** 4)
    return y
def pulse(d, n=32): return [1 if i < n * d else -1 for i in range(n)]
TRI = [abs((i + 8) % 32 - 16) - 8 for i in range(32)]
SOFT = [0, 3, 6, 8, 9, 10, 9, 8, 7, 7, 8, 8, 7, 5, 3, 1, 0, -3, -6, -8, -9, -10, -9, -8, -7, -7, -8, -8, -7, -5, -3, -1]          # drawn by hand to sound like a cardboard flute
def stair(sec, k, floor=0.0, n=15): e = floor + (1 - floor) * np.exp(-T(sec) * k); q = np.round(e * n) / n; return lp(q, 260, 1) + 0 * e       # it only has fifteen volumes, but nobody said they had to click
def lead(m, R):      # two waves in one: it starts thin and fills out
    f = hz(m)
    def make(sec): a = table(f, sec, pulse(.25), R, vib=.0055, bend=-.03); b = table(f, sec, pulse(.5), R, vib=.0055, bend=-.03); k = np.clip(T(sec) / .07, 0, 1); return a * (1 - .75 * k) + b * .75 * k
    return loopable(make, .4, 1.2, .3)
def thin(m, R):      # like it's coming through the wall
    f = hz(m); return loopable(lambda sec: table(f, sec, pulse(.125), R, vib=.004, top=7000), .35, 1.2, .3)
def sweet(m, R):     # Juno's: quarter-width, quick wobble
    f = hz(m); return loopable(lambda sec: table(f, sec, pulse(.25), R, vib=.007, rate=6.6, vin=.12, bend=.04), .35, 1.2, .3)
def flute(m, R):     # the drawn one
    f = hz(m); return loopable(lambda sec: table(f, sec, SOFT, R, vib=.0065, rate=4.8, vin=.3) * (1 + .06 * np.sin(2 * np.pi * 4.8 * T(sec))), .45, 1.4, .35)
def pad(m, R):       # two of the drawn ones, slightly disagreeing
    f = hz(m); return loopable(lambda sec: table(f * 1.0025, sec, SOFT, R, top=3500) + table(f * .9975, sec, TRI, R, top=3500), .4, 1.6, .4)
def blip(m, R): f = hz(m); s = .5; return fade(table(f, s, pulse(.25), R, bend=.02) * stair(s, 8.5), .001, .03)
def tick2(m, R): f = hz(m); s = .22; return fade(table(f, s, pulse(.125), R) * stair(s, 17), .001, .02)
def bell(m, R): f = hz(m); s = 1.5; t = T(s); return fade((table(f, s, TRI, R) + .28 * table(f * 4, s, pulse(.5), R) * np.exp(-t * 14)) * stair(s, 3.4), .001, .1)
def bass(m, R): f = hz(m); s = 1.1; return fade((table(f, s, TRI, R, bend=.12) + .30 * table(f, s, pulse(.5), R, top=1800) * np.exp(-T(s) * 5)) * stair(s, 1.9), .002, .04)
def lfsr(sec, rate, R, short=False):
    """Static, from a shift register going round and round."""
    n = int(sec * SR); out = np.zeros(n); r = 1 + int(R.integers(1, 30000)); hold = np.asarray(np.broadcast_to(rate, (n,)), float); ph = 0.0; v = 1.0
    for i in range(n):
        ph += hold[i] / SR
        while ph >= 1: ph -= 1; b = (r ^ (r >> (6 if short else 1))) & 1; r = (r >> 1) | (b << 14); v = 1.0 if r & 1 else -1.0
        out[i] = v
    return out
DRUMS = {}
def drum(name, n=2, vol=1.0):
    def d(fn): DRUMS[name] = (fn, n, vol); return fn
    return d
@drum('kick', 1)
def _(R): s = .22; y = table(1, .01, TRI, R)[:0]; t = T(s); f = 52 + 260 * np.exp(-t * 34); ph = np.cumsum(f) / SR; y = np.round((2 * np.abs(2 * (ph % 1) - 1) - 1) * 7) / 7 * np.exp(-t * 11); return fade(lp(y, 5000) + .25 * lp(lfsr(s, 7000, R), 6000) * np.exp(-t * 90), .001, .04)
@drum('snare', 3)
def _(R): s = .2; t = T(s); return fade(lp(lfsr(s, 11000, R), 7600, 1) * stair(s, 19) + .5 * np.sin(2 * np.pi * np.cumsum(180 + 160 * np.exp(-t * 40)) / SR) * np.exp(-t * 22), .001, .03)
@drum('hat', 3)
def _(R): s = .06; return fade(hp(lp(lfsr(s, 30000, R), 10500, 1), 4200) * stair(s, 62), .0008, .012)
@drum('open', 2)
def _(R): s = .24; return fade(hp(lp(lfsr(s, 26000, R), 9800, 1), 3600) * stair(s, 14), .001, .03)
@drum('shake', 3)
def _(R): s = .07; t = T(s); return fade(hp(lp(lfsr(s, 21000, R), 9000, 1), 3000) * np.sin(np.pi * t / s) ** 1.5, .001, .012)
@drum('tom', 1)
def _(R): s = .3; t = T(s); f = 110 + 210 * np.exp(-t * 13); ph = np.cumsum(f) / SR; return fade(lp(np.round((2 * np.abs(2 * (ph % 1) - 1) - 1) * 7) / 7, 4200) * np.exp(-t * 9), .001, .05)
@drum('clank', 2)
def _(R): s = .18; return fade(lp(lfsr(s, 9000, R, True), 6500, 1) * stair(s, 21), .001, .03)       # (the short loop of static nearly has a note in it)
@drum('tick', 1)
def _(R): return fade(table(1975.5, .045, pulse(.25), R) * np.exp(-T(.045) * 95), .0006, .01)
@drum('tock', 1)
def _(R): return fade(table(1318.5, .055, pulse(.25), R) * np.exp(-T(.055) * 80), .0006, .01)
@drum('zip', 2)
def _(R): s = .34; t = T(s); f = 2000 + 15000 * np.sin(np.pi * t / s) ** 2; return fade(lp(lfsr(s, f, R), 7000, 1) * np.sin(np.pi * t / s) ** .8, .004, .04)
@drum('boom', 2)
def _(R): s = .8; t = T(s); f = 44 + 170 * np.exp(-t * 10); ph = np.cumsum(f) / SR; return fade(lp(np.round((2 * np.abs(2 * (ph % 1) - 1) - 1) * 7) / 7, 2600) * np.exp(-t * 4.5) + .35 * lp(lfsr(s, 2600, R), 1800) * np.exp(-t * 7), .002, .2)
@drum('fall', 1)
def _(R): s = .55; t = T(s); f = 1100 * np.exp(-t * 4.2); ph = np.cumsum(f) / SR; return fade(lp(np.sign(np.sin(2 * np.pi * ph)), 4200) * stair(s, 2.6) * .8, .001, .08)
NOTES = dict(lead=(lead, 52, 97, 3, 0, .05), thin=(thin, 57, 97, 4, 0, .06), sweet=(sweet, 57, 97, 4, 0, .05), flute=(flute, 48, 88, 4, 0, .1), pad=(pad, 48, 86, 5, 0, .15), blip=(blip, 50, 98, 4, 0, .04), tiny=(tick2, 60, 100, 5, 0, .03), bell=(bell, 60, 100, 5, 0, .12), bass=(bass, 28, 57, 3, 0, .04))
ROOM = lambda R: room(.7, R, bright=4200, pre=.012, size=.5)
