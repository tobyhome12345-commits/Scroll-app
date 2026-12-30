"""Plays every note of a style's instruments once, evens them out, and packs them into one sound file with an index."""
import sys, json, tempfile, importlib, os, subprocess, numpy as np, soundfile as sf
from synth.common import *
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../www/audio'); GAP = .03
def needs(style, notes):
    """What the written music really asks for: {instrument: {root: longest it's ever left ringing}}. No point carrying notes nobody plays."""
    out = {n: {} for n in notes}; d = os.path.join(OUT, '../data/music'); fs = [f for f in os.listdir(d) if f.startswith(style + '-')] if os.path.isdir(d) else []
    for f in fs:
        s = json.load(open(os.path.join(d, f))); spb = 60 / (s['bpm'] * .74)
        for q in s['parts']:
            c = s['ch'][q['c']]['i']
            if c not in notes: continue
            _, lo, hi, step, _, rel = notes[c]; rs = list(range(lo, hi + 1, step)); e = q['e']; o = out[c]
            for m, l in zip(e[1::4], e[2::4]):
                b = min(range(len(rs)), key=lambda i: abs(rs[i] - m))
                for j in (b - 1, b, b + 1):
                    if 0 <= j < len(rs) and (j == b or abs(rs[j] - m) <= 3): o[rs[j]] = max(o.get(rs[j], 0), (l * spb + rel * 1.6) * 2 ** ((m - rs[j]) / 12) + .05)
    return out if fs else None
def make(style):
    S = importlib.import_module('synth.' + style); need = None if FULL else needs(style, S.NOTES); bits, idx, at = [], {}, .05
    def add(y): nonlocal at; bits.append((at, y)); a = at; at += len(y) / SR + GAP; return round(a, 5)
    for name, (fn, lo, hi, step, trim, rel) in S.NOTES.items():
        rs = list(range(lo, hi + 1, step)); ys = []; loops = []
        for m in rs:
            y = fn(m, rng(style, name, m))
            if isinstance(y, tuple): y, a, b = y; loops.append((a, b)); y = fade(y, .004, .02)
            else: loops.append(None)
            ys.append(y - np.mean(y) if len(y) > SR * .3 else y)
        # Loud the same, by ear not by numbers, with a gentle lean so high notes don't shout.
        L = np.array([lufs(y[:int(.55 * SR)], gate=False, win=.2).max() if len(y) >= int(.2 * SR) else -20 for y in ys]); fit = np.polyval(np.polyfit(range(len(L)), L, min(2, len(L) - 1)), range(len(L))); zs = []
        for i, (m, y, l) in enumerate(zip(rs, ys, loops)):
            g = 10 ** ((-20 + trim - (.65 * fit[i] + .35 * L[i])) / 20); y = y * g; p = np.max(np.abs(y)); zs.append(dict(m=m, y=y, l=l, p=p))
        idx[name] = dict(rel=rel, z=[]); big = max(z['p'] for z in zs); k = min(1.0, .93 / big); idx[name]['g'] = round(1 / k, 4)
        if need is not None: zs = [z for z in zs if z['m'] in need[name]]
        for z in zs:
            if need is not None and not z['l'] and len(z['y']) > need[name][z['m']] * SR: z['y'] = fade(z['y'][:int(need[name][z['m']] * SR)], .0, .04)
            a = add(z['y'] * k); idx[name]['z'].append([z['m'], a, round(len(z['y']) / SR, 4)] + ([round(a + z['l'][0], 5), round(a + z['l'][1], 5)] if z['l'] else []))
    idx['drums'] = {}
    for name, (fn, n, vol) in S.DRUMS.items():
        zs = []
        for i in range(n):
            y = fn(rng(style, name, i)); l = max(lufs(np.concatenate([y, np.zeros(int(.4 * SR))])[:int(.4 * SR)], gate=False, win=.4).max(), -60); zs.append(y * 10 ** ((-23 - l) / 20) * vol)
        big = max(np.max(np.abs(y)) for y in zs); k = .93 / big; idx['drums'][name] = dict(g=round(1 / k, 4), z=[[add(y * k), round(len(y) / SR, 4)] for y in zs])
    n = int((at + .05) * SR); X = np.zeros(n)
    for a, y in bits: i = int(round(a * SR)); X[i:i + len(y)] += y
    os.makedirs(OUT, exist_ok=True); wav = os.path.join(tempfile.gettempdir(), f'_{style}.wav'); sf.write(wav, X, SR, subtype='PCM_24')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libvorbis', '-q:a', '6', f'{OUT}/{style}.ogg'], check=True)
    ir = S.ROOM(rng(style, 'room')); sf.write(wav, ir * .5 / np.max(np.abs(ir)), SR, subtype='PCM_24'); idx['room'] = round(float(np.max(np.abs(ir)) / .5), 5); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libvorbis', '-q:a', '5', f'{OUT}/{style}-room.ogg'], check=True); os.remove(wav)
    idx['secs'] = round(at, 2); idx['names'] = list(S.DRUMS); json.dump(idx, open(f'{OUT}/{style}.json', 'w'), separators=(',', ':')); print(style, f'{at:.0f} s of sound', os.path.getsize(f'{OUT}/{style}.ogg') // 1024, 'KB')
FULL = '-full' in sys.argv      # (keep everything, for trying things out)
if __name__ == '__main__': [make(s) for s in sys.argv[1:] if s[0] != '-']
