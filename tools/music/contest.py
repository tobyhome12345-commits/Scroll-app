"""Scores every version of every tune, draws them, and plays them."""
import sys, json, numpy as np, soundfile as sf, subprocess
from score import *; import tunes
from synth.common import *
K = Key(60)
def grams(x, n): return [tuple(x[i:i + n]) for i in range(len(x) - n + 1)]
def judge(s, up=0):
    ev, total = line(s, K); p = [e[1] for e in ev]; on = [e[0] for e in ev]; d = np.diff(p); r = [round(b - a, 3) for a, b in zip(on, on[1:])]
    bars = [[(round(o % 4, 3)) for o in on if int(o // 4) == b] for b in range(8)]; same = np.mean([bars[a] == bars[b] for a in range(8) for b in range(a)])      # does the rhythm come round again?
    head = [tuple(d[i:i + 2]) for i in range(len(d) - 1)]; big = np.max(np.abs(d))
    out = dict(notes=len(p), range=max(p) - min(p), steps=round(float(np.mean(np.abs(d) <= 2)), 2), leaps=int(np.sum(np.abs(d) >= 5)), rhythm=round(float(same), 2), again=round(1 - len(set(grams(list(d), 3))) / max(1, len(grams(list(d), 3))), 2), peak=round(on[int(np.argmax(p))] / total, 2), ends=(p[-1] - 60) % 12)
    # Does it still work over the shared chords? (share of strong beats that are in the chord)
    ch, _ = chords(tunes.UNDER); fit = [(e[1] % 12) in [c for t, l, c in ch if t <= e[0] < t + l][0].pcs for e in ev if e[0] % 2 == 0]; out['fits'] = round(float(np.mean(fit)), 2)
    hum = 1 - abs(out['range'] - 12) / 14; cat = .30 * out['rhythm'] + .22 * out['again'] + .18 * out['steps'] + .15 * max(0, hum) + .15 * out['fits']; out['catchy'] = round(cat, 3); return out
class Kit:
    def __init__(self, style): self.x, _ = sf.read(f'../../www/audio/{style}.ogg'); self.i = json.load(open(f'../../www/audio/{style}.json'))
    def note(self, inst, m, v, dur):
        I = self.i[inst]; z = min(I['z'], key=lambda z: abs(z[0] - m)); a = int(z[1] * SR); r = 2 ** ((m - z[0]) / 12); n = int((dur + I['rel']) * SR); pos = np.arange(n) * r
        if len(z) > 3: ls, le = z[3] * SR - a, z[4] * SR - a; pos = np.where(pos < le, pos, ls + np.mod(pos - ls, le - ls))
        else: pos = pos[pos < z[2] * SR - 2]
        y = np.interp(a + pos, np.arange(a, a + int(z[2] * SR)), self.x[a:a + int(z[2] * SR)]) * v * I['g']; k = min(len(y), int(I['rel'] * SR)); d = int(dur * SR)
        if len(y) > d: y[d:] *= np.exp(-5 * np.arange(len(y) - d) / (I['rel'] * SR))
        return y
def mix(parts, bpm, total, kit):
    X = np.zeros(int((total * 60 / bpm + 3) * SR)); R = np.random.default_rng(3)
    for inst, ev, g in parts:
        for t, m, d, v in ev: y = kit.note(inst, m, v * g * R.uniform(.92, 1.06), d * 60 / bpm); a = int(max(0, t * 60 / bpm + R.normal(0, .005)) * SR); X[a:a + len(y)] += y[:len(X) - a]
    return X
if __name__ == '__main__':
    kit = Kit('box'); ir, _ = sf.read('../../www/audio/box-room.ogg'); out = sys.argv[1]
    for who, lead, bpm in (('FEED', 'mbox', 104), ('SHADOW', 'hum', 84), ('JUNO', 'whistle', 116)):
        S = getattr(tunes, who); print(who); lib = []
        for name, s in S.items():
            j = judge(s); print(f"  {name:17}", ' '.join(f'{k}={v}' for k, v in j.items()), '  <<<' if name == tunes.PICK[who.lower()] else '')
            ev, tot = line(s, K, up={'FEED': 12, 'SHADOW': 0, 'JUNO': 12}[who]); parts = [(lead, ev, .5)]
            ch, _ = chords(tunes.UNDER if who != 'SHADOW' else 'Am | C/G | Dm | E7 | Am | Am/C | Dm | Am'); prev = None
            for t, l, c in ch:
                prev = near(c.pcs, prev, 52, 69, 3); parts.append(('harp', [[t + i * .5 % l, prev[i % 3], 1, .5] for i in range(8 if who != 'SHADOW' else 4)], .22)); parts.append(('bass', [[t, 36 + (c.bass % 12) if c.bass < 5 else 24 + c.bass, 3, .6]], .28))
            if who == 'JUNO': parts.append(('uke', [[e[0], e[1] - 12, e[2], e[3]] for e in ev], .25))
            X = mix(parts, bpm, tot, kit); wet = np.stack([sg.fftconvolve(X, ir[:, c])[:len(X)] for c in (0, 1)], 1); Y = X[:, None] + wet * .5; Y *= 10 ** ((-17 - lufs(Y)) / 20); lib.append((name, Y))
        # best one first, then the others, a breath between each
        lib.sort(key=lambda q: q[0] != tunes.PICK[who.lower()]); Z = np.concatenate([np.concatenate([y, np.zeros((int(.5 * SR), 2))]) for _, y in lib]); print('  order:', ', '.join(n for n, _ in lib)); sf.write('/tmp/_t.wav', np.clip(Z, -.99, .99), SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_t.wav', '-b:a', '160k', f'{out}/tune-{who.lower()}-all-6.mp3'], check=True)
