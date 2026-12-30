"""My ears. For each recording: how loud, how even, how it's spread from low to high, what a phone speaker keeps, and anything that clips, clicks or shouts."""
import sys, numpy as np
from synth.common import *
BANDS = [(40, 120), (120, 250), (250, 500), (500, 1000), (1000, 2000), (2000, 4000), (4000, 8000), (8000, 16000)]
def load(f): return np.fromfile(f + '.f32', dtype=np.float32).reshape(-1, 2).astype(float)
def spectrum(x):
    f, p = sg.welch(x.mean(1), SR, nperseg=8192); return [10 * np.log10(np.sum(p[(f >= a) & (f < b)]) + 1e-15) for a, b in BANDS]
def phone(x): return hp(x.T, 380, 2).T          # a phone's little speaker, roughly
def tears(x):
    """Real clicks: one jagged sample all by itself. (A drum's first moment is jagged too, but it stays that way for a while.)"""
    out = []
    for c in (0, 1):
        d = np.abs(np.diff(x[:, c], n=2)); at = np.where(d > .25)[0]; last = -9999
        for i in at:
            if i - last < 600: continue
            last = i; pk = d[i:i + 12].max(); after = d[i + 40:i + 400]; before = d[max(0, i - 400):max(1, i - 40)]
            if after.size and after.max() < .16 * pk and before.max() < .16 * pk: out.append(i)
    return out
def report(f, x=None, loop=None):
    x = load(f) if x is None else x; L = lufs(x); st = lufs(x, gate=False, win=3.0); st = st[st > -60]; pk = np.max(np.abs(x)); sp = np.array(spectrum(x)); sp -= sp.max(); P = lufs(phone(x)); m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    clicks = len(tears(x)); quiet = np.mean(np.sqrt(np.convolve(m ** 2, np.ones(4800) / 4800, 'same')[::4800]) < 10 ** (-52 / 20))
    d = dict(lufs=round(L, 1), peak=round(20 * np.log10(pk + 1e-9), 1), lo=round(float(np.percentile(st, 10)), 1), hi=round(float(np.max(st)), 1), phone=round(P - L, 1), width=round(float(np.std(s) / (np.std(m) + 1e-9)), 2), clicks=clicks, silent=round(float(quiet), 2), bands=' '.join(f'{v:.0f}' for v in sp))
    if loop:                                        # the join: is it any different from an ordinary bar line?
        def flux(t): i = int(t * SR); a = x[i - 4096:i].mean(1); b = x[i:i + 4096].mean(1); A, B = [np.log(np.abs(np.fft.rfft(v * np.hanning(4096))) + 1e-3) for v in (a, b)]; return float(np.mean(np.abs(A - B)))
        join = flux(loop); other = [flux(t) for t in np.linspace(3, loop - 3, 40)]; d['join'] = f'{join:.2f}/{np.median(other):.2f}/{np.max(other):.2f}'
    return d
def warn(d):
    w = []; b = [float(v) for v in d['bands'].split()]
    if d['peak'] > -.3: w.append('CLIPS')
    if d['hi'] - d['lufs'] > 5: w.append('jumps out')
    if d['phone'] < -6: w.append('gets lost on a phone')
    if b[5] > -5.5 or b[6] > -8 or b[7] > -11: w.append('harsh')
    if b[1] - b[3] > 7: w.append('muddy')
    if d['clicks']: w.append('clicks')
    return ', '.join(w)
def mp3(f, out, x=None, gain=None, a=0, b=None):
    import subprocess, soundfile as sf; x = load(f) if x is None else x; x = x[int(a * SR):int(b * SR) if b else None]; n = min(len(x), int(1.5 * SR)); x = x.copy(); x[-n:] *= np.linspace(1, 0, n)[:, None] ** 1.5; g = 10 ** (((-16 if gain is None else gain) - lufs(x)) / 20); g = min(g, .95 / np.max(np.abs(x)))
    sf.write(out + '.wav', x * g, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', out + '.wav', '-b:a', '192k', out], check=True); os.remove(out + '.wav')
import os
if __name__ == '__main__':
    for f in sys.argv[1:]: d = report(f); print(f"{os.path.basename(f):12}", ' '.join(f'{k}={v}' for k, v in d.items()), '  <<', warn(d) or 'ok')
