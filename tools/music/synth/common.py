"""The workshop: how every instrument is made. Nothing is recorded or borrowed; it's all maths about things that ring."""
import numpy as np, math
from numba import njit
from scipy import signal as sg
SR = 48000
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def rng(*a): return np.random.default_rng([sum(ord(c) * (i * 7 + 1) for i, c in enumerate(str(x))) % 99991 for x in a])
def T(sec): return np.arange(int(round(sec * SR))) / SR
def fade(x, a=0.002, r=0.01):
    x = x.copy(); n, m = max(1, int(a * SR)), max(1, int(r * SR)); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2; x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x
def lp(x, f, o=2): return sg.sosfilt(sg.butter(o, min(f, SR * .45), 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sg.sosfilt(sg.butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, lo, hi, o=2): return sg.sosfilt(sg.butter(o, [lo, min(hi, SR * .45)], 'band', fs=SR, output='sos'), x)
def peak(x, f, q, db):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A]); return sg.lfilter(b / a[0], a / a[0], x)
def shelf(x, f, db, high=True):
    A = 10 ** (db / 40); w = 2 * np.pi * f / SR; c, s = np.cos(w), np.sin(w); al = s / 2 * math.sqrt(2); r = 2 * math.sqrt(A) * al; k = 1 if high else -1
    b = np.array([A * ((A + 1) + k * (A - 1) * c + r), -2 * k * A * ((A - 1) + k * (A + 1) * c), A * ((A + 1) + k * (A - 1) * c - r)]); a = np.array([(A + 1) - k * (A - 1) * c + r, 2 * k * ((A - 1) - k * (A + 1) * c), (A + 1) - k * (A - 1) * c - r]); return sg.lfilter(b / a[0], a / a[0], x)
def res(x, f, q): w = 2 * np.pi * f / SR; r = np.exp(-w / (2 * q)); return sg.lfilter([1 - r], [1, -2 * r * np.cos(w), r * r], x)
def noise(sec, R): return R.standard_normal(int(round(sec * SR)))
def drive(x, k): return np.tanh(x * k) / np.tanh(k)

def modal(f, parts, sec, R, wob=0.0015, stretch=0):
    """Something struck: a handful of partials, each with its own size and its own way of dying away. parts: (ratio, size, decay seconds to -60dB)"""
    t = T(sec); y = np.zeros_like(t)
    for r, a, d in parts:
        fr = f * r * (1 + stretch * r * r) * (1 + R.normal(0, wob if r > 1 else wob * .2))
        if fr > SR * .44: continue
        e = np.exp(-6.9 * t / d); y += a * np.sin(2 * np.pi * fr * t + R.uniform(0, 6.28)) * e
    return y

@njit(cache=True)
def _ks(exc, period, damp, bright, n):
    N = int(period - 0.5); frac = period - 0.5 - N; buf = np.zeros(N + 4); L = N + 4; y = np.zeros(n); p1 = 0.0; w = 0; ap = 0.0; last = 0.0; g = (1 - frac) / (1 + frac)
    for i in range(n):
        x = exc[i] if i < exc.shape[0] else 0.0
        d = buf[(w - N) % L]; f = bright * d + (1 - bright) * p1; p1 = d            # a string loses its brightness first
        a = g * f + last - g * ap; last = f; ap = a                                       # (tuning the last bit of the string)
        v = x + damp * a; buf[w] = v; w = (w + 1) % L; y[i] = v
    return y
def string(f, sec, R, decay=2.5, bright=0.5, pick=0.18, hard=0.5, body=(), body_mix=0.5):
    """A plucked string: where you pluck it, how hard, and what it's tied to."""
    per = SR / f - (1 - bright); n = int(sec * SR); m = int(per) + 1; e = R.standard_normal(m); e = lp(np.concatenate([e, np.zeros(int(.004 * SR))]), 900 + 9000 * hard, 1)
    k = max(1, int(per * pick)); c = e.copy(); c[k:] -= 0.9 * e[:-k]; damp = 10 ** (-3 * per / SR / decay); y = _ks(c, per + 0.0, damp, 1 - (1 - bright) * 0.5, n); y -= np.mean(y); y = hp(y, 40)
    if body: y = (1 - body_mix) * y + body_mix * sum(g * res(y, bf, q) * 6 for bf, q, g in body)
    return y / (np.max(np.abs(y)) + 1e-9)

def harm(f, sec, amps, R, vib=0.0, rate=5.2, drift=0.002, phase=None):
    """A steady tone from a list of overtones, never perfectly steady."""
    t = T(sec); n = len(t); slow = np.interp(t, np.linspace(0, sec, max(3, int(sec * 3))), R.normal(0, drift, max(3, int(sec * 3)))); ph = 2 * np.pi * np.cumsum(f * (1 + slow + vib * np.sin(2 * np.pi * rate * t + R.uniform(0, 6)))) / SR
    y = np.zeros(n)
    for i, a in enumerate(amps):
        if a and f * (i + 1) < SR * .42: y += a * np.sin((i + 1) * ph + (R.uniform(0, 6.28) if phase is None else phase))
    return y
def loopable(make, head=0.35, body=1.4, x=0.35):
    """make(sec) → sound. Returns (sound, loop start, loop end) where the join is a long, equal-power blend."""
    y = make(head + body + x); a, b, k = int(head * SR), int((head + body) * SR), int(x * SR); w = np.linspace(0, 1, k); y = y.copy()
    y[b - k:b] = y[b - k:b] * np.cos(w * np.pi / 2) + y[a - k:a] * np.sin(w * np.pi / 2) if a >= k else y[b - k:b]
    return np.concatenate([y[:b], y[a:a + int(.06 * SR)]]), head, head + body
def room(sec, R, bright=5000, low=1.0, pre=0.012, early=9, size=1.0):
    """A stereo room to put the band in."""
    n = int(sec * SR); out = np.zeros((n, 2)); t = np.arange(n) / SR
    for ch in range(2):
        x = R.standard_normal(n); a = lp(x, 500) * np.exp(-6.9 * t / (sec * low)) * 1.7 + bp(x, 500, 2500) * np.exp(-6.9 * t / (sec * .8)) + hp(lp(x, bright), 2500) * np.exp(-6.9 * t / (sec * .45)) * .8
        a *= np.clip(t / (0.02 * size), 0, 1) ** 1.5; p = int(pre * SR); a = np.concatenate([np.zeros(p), a[:-p]])
        for i in range(early): k = int((pre * .5 + R.uniform(.002, .055 * size)) * SR); a[k:k + 24] += R.choice([-1, 1]) * R.uniform(1.5, 4) * np.hanning(24) * (1 - i / early * .6)
        out[:, ch] = hp(a, 160)
    return out / np.sqrt(np.sum(out ** 2) / 2)

# ── how loud does it sound? (BS.1770, the one radio stations use) ──
_k1 = sg.tf2sos([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]); _k2 = sg.tf2sos([1, -2, 1], [1, -1.99004745483398, 0.99007225036621])
def kw(x): return sg.sosfilt(_k2, sg.sosfilt(_k1, x, axis=0), axis=0)
def lufs(x, gate=True, win=.4):
    x = x if x.ndim > 1 else x[:, None]; y = kw(x) ** 2; n, h = int(win * SR), int(win * SR / 4)
    if len(y) < n: return -0.691 + 10 * np.log10(np.sum(np.mean(y, axis=0)) + 1e-12)
    c = np.concatenate([[0], np.cumsum(np.sum(y, axis=1))]); p = (c[n::h] - c[:-n:h][:len(c[n::h])]) / n; L = -0.691 + 10 * np.log10(p + 1e-12)
    if not gate: return L
    g = p[L > -70]
    if not len(g): return -99.
    r = -0.691 + 10 * np.log10(np.mean(g)) - 10; g = g[-0.691 + 10 * np.log10(g) > r]; return -0.691 + 10 * np.log10(np.mean(g))
