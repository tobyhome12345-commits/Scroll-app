"""The composing desk. A Piece collects parts written as text, adds the small wobbles real hands make, and writes the sheet the game plays from."""
import json, os, importlib, score, numpy as np, math
from score import *
import tunes, story
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../www/data/music')
TRIM = os.path.join(HERE, 'trims.json')

class Piece:
    def __init__(s, id, name, key, bpm, bar=4, swing=0, swung=.5, once=False, wet=.5, wow=None, echo=None, seed=None, loose=1.0, pulse=None):
        s.id, s.name, s.key, s.bpm, s.bar, s.swing, s.swung, s.once, s.wet, s.wow, s.echo, s.loose = id, name, key, bpm, bar, swing, swung, once, wet, wow, echo, loose
        s.pulse = pulse; s.style = id.split('-')[0]; score.SMART[0] = s.style != 'box'; band = importlib.import_module('synth.' + s.style); s.names = list(band.DRUMS); s.gone = getattr(band, 'GONE', ()); s.chs, s.idx, s.parts, s.secs, s.bars, s.size, s.hook = [], {}, [], [], [], {}, 0; s.total = 0; s.kind = 'mel'; s.R = np.random.default_rng([ord(c) for c in id] + [seed or 1]); s.where = {}; s.keys = []; s.marks = []
    # ── the shape of it ──
    def section(s, name, bars, bar=None, key=None):
        """bars: how many (or a list of bar lengths). Returns the first bar's number."""
        a = len(s.bars); L = bars if isinstance(bars, (list, tuple)) else [bar or s.bar] * bars; s.where[name] = a; k = key or s.key; s.keys.append([round(s.total, 3), k.tonic % 12, 1 if MODES[k.mode][2] == 3 else 0]); s.secs.append((name, s.total, len(L)))
        for b in L: s.bars.append(s.total); s.total += b
        return a
    def B(s, n): return s.bars[n] if n < len(s.bars) else s.total
    def L(s, a, n): return [s.B(a + i + 1) - s.B(a + i) for i in range(n)]
    def ch(s, name, inst, g=.5, **mix): s.idx[name] = len(s.chs); s.chs.append(dict(i=inst, g=g, **mix)); return s
    def part(s, ch, ev, layer='calm', g=None, f=None, k=None, o=None, human=1.0, late=0, accent=1.0, arch=0.0, swing=None):
        """ev: [[beat, midi, beats, loudness]…]  g: (from, to) how far into the story it plays  f: only if this is known ('warm', '!warm')"""
        if not ev: return s
        sw = s.swing if swing is None else swing; out = []; hi = max(e[1] for e in ev); span = max(e[0] for e in ev) - min(e[0] for e in ev) + 1e-6; t0 = min(e[0] for e in ev)
        for t, m, d, v in ev:
            u = t / s.swung; off = u - math.floor(u + 1e-6)
            if sw and abs(u - round(u)) < 1e-3 and int(round(u)) % 2 == 1: t = t + sw * s.swung
            beat = t % 1; w = 1 + accent * (.05 if beat < .02 else -.05 if abs(beat - .5) < .3 else -.02); w *= 1 + arch * (math.sin(math.pi * (((t - t0) % 16) / 16)) - .5)
            j = s.R.normal(0, .0065 * human * s.loose) * s.bpm / 60 + late * s.bpm / 60; out.append([max(0, round(t + j, 4)), int(m), round(max(.04, d), 3), round(float(np.clip(v * w * (1 + s.R.normal(0, .05 * human)), .02, 1.3)), 3)])
        out = sorted(x for x in out if x[1] >= 0); kind, s.kind = s.kind, 'mel'         # (below nothing: a sound that's been taken out)
        if not out: return s
        s.parts.append(dict(l=layer, c=s.idx[ch], e=out, _k=kind, **({'g': list(g)} if g else {}), **({'f': f} if f else {}), **({'k': k} if k else {}), **({'o': o} if o is not None else {}))); return s
    # ── ways of writing ──
    def at(s, bar, layer): return s.B(bar) if layer in ('calm', 'sus') else bar * (s.bar if not isinstance(s.bar, (list, tuple)) else s.bar[0])
    def mel(s, ch, text, bar=0, up=0, vel=.7, key=None, layer='calm', arch=.18, meter=None, **k):
        n = text.count('|') + 1; L = meter or (s.L(bar, n) if layer in ('calm', 'sus') else s.bar); ev, _ = line(text, key or s.key, bar=L, up=up, vel=vel, at=s.at(bar, layer), where=f'{s.id} {ch}'); return s.part(ch, ev, layer=layer, arch=arch, **k)
    def prog(s, text, bar=0, layer='calm', meter=None):
        n = text.count('|') + 1; L = meter or (s.L(bar, n) if layer in ('calm', 'sus') else s.bar); c, _ = chords(text, L); a = s.at(bar, layer); return [[t + a, l, x] for t, l, x in c]
    def voice(s, prog, lo=52, hi=70, n=4):
        out, prev = [], None
        for t, l, c in prog: prev = near(c.pcs, prev, lo, hi, n); out.append(prev)
        return out
    def arp(s, ch, prog, pat, grid=.5, lo=52, hi=72, n=4, vel=.5, hold=1.0, **k):
        """pat: one mark per step. 0-9 a note of the chord (bottom up), - nothing, (02) together, b the bass note."""
        steps = []; i = 0
        while i < len(pat):
            if pat[i] == '(': j = pat.index(')', i); steps.append(pat[i + 1:j]); i = j + 1
            elif pat[i].isspace(): i += 1
            else: steps.append(pat[i]); i += 1
        V = s.voice(prog, lo, hi, n); ev = []
        for (t, l, c), v in zip(prog, V):
            for q in range(int(round(l / grid))):
                st = steps[int(round((t - prog[0][0]) / grid) + q) % len(steps)]
                for x in st:
                    if x == '-': continue
                    if x == 'b': m = c.bass + 36; m += 12 if m < lo - 14 else 0
                    else: k0 = int(x); m = v[k0 % len(v)] + 12 * (k0 // len(v))
                    ev.append([t + q * grid, m, grid * hold, vel])
        s.kind = 'arp'; return s.part(ch, ev, **k)
    def comp(s, ch, prog, rhythm, grid=.5, lo=52, hi=70, n=4, vel=.5, strum=.0, ring=None, **k):
        """Whole chords in a rhythm. x a hit, X a big one, o a soft one, . nothing, = keep holding."""
        r = rhythm.replace(' ', ''); V = s.voice(prog, lo, hi, n); ev = []; up = 0
        for (t, l, c), v in zip(prog, V):
            for q in range(int(round(l / grid))):
                p = int(round((t - prog[0][0]) / grid) + q); x = r[p % len(r)]
                if x in '.=': continue
                d = 1
                while q + d < int(round(l / grid)) and r[(p + d) % len(r)] == '=': d += 1
                up += 1; order = v if up % 2 else v[::-1]
                for i, m in enumerate(order): ev.append([t + q * grid + i * strum, m, ring or d * grid * .95, vel * {'x': 1, 'X': 1.25, 'o': .62}[x]])
        s.kind = 'comp'; return s.part(ch, ev, **k)
    def pad(s, ch, prog, lo=52, hi=70, n=3, vel=.4, over=.12, **k):
        V = s.voice(prog, lo, hi, n); ev = []; hold = {}
        for (t, l, c), v in zip(prog, V):                                        # a note both chords share is simply held
            for m in v:
                if m in hold and abs(hold[m][0] + hold[m][2] - t) < 1e-3: hold[m][2] += l
                else: e = [t, m, l, vel]; hold[m] = e; ev.append(e)
        for e in ev: e[2] += over
        s.kind = 'pad'; return s.part(ch, ev, **k)
    def bass(s, ch, prog, pat, grid=.5, base=36, vel=.7, hold=.9, **k):
        """pat: 1 root, 3 5 7 8 that step of the chord, a a step below the next root, . keep ringing, - stop"""
        r = pat.replace(' ', ''); ev = []; N = len(prog)
        def low(p): m = base + (p - base) % 12; return m
        for i, (t, l, c) in enumerate(prog):
            root = low(c.bass); nx = low(prog[(i + 1) % N][2].bass); q = 0; n = int(round(l / grid)); off = int(round((t - prog[0][0]) / grid))
            while q < n:
                x = r[(off + q) % len(r)]
                if x in '.-': q += 1; continue
                d = 1
                while q + d < n and r[(off + q + d) % len(r)] == '.': d += 1
                kd = c.kind; third = kd[1] if len(kd) > 1 else 0; fifth = next((z for z in kd if z in (6, 7, 8)), 7); sev = next((z for z in kd if z in (9, 10, 11)), 12); b0 = root if c.bass == c.root else root
                m = {'1': b0, '3': low(c.root + third) if c.bass == c.root else b0, '5': root + fifth if c.bass == c.root else b0, '7': root + sev if c.bass == c.root else b0, '8': root + 12, 'a': nx - 1 if nx > root else nx + (1 if nx < root else -1), 'u': nx - 2}[x]
                if m < base - 5: m += 12
                ev.append([t + q * grid, m, d * grid * hold, vel * (1.05 if x == '1' else .9)]); q += d
        s.kind = 'bass'; return s.part(ch, ev, **k)
    def beat(s, ch, pats, bar=0, bars=1, grid=.25, vel=.6, layer='calm', meter=None, skip=(), **k):
        """pats: {'kick': 'x...x...'}. x hit, X big, o soft, . nothing. Written for one bar (or more), repeated."""
        ev = []; a = s.at(bar, layer); L = meter or (s.bar if not isinstance(s.bar, (list, tuple)) else s.bar[0])
        for name, p in pats.items():
            p = p.replace(' ', '').replace('|', ''); d = -1 if name in s.gone else s.names.index(name); end = s.at(bar + bars, layer) if layer in ('calm', 'sus') else a + bars * L; n = int(round((end - a) / grid))
            for i in range(n):
                x = p[i % len(p)]
                if x != '.': ev.append([a + i * grid, d, grid, vel * {'x': 1, 'X': 1.3, 'o': .55, ',': .32}[x]])
        s.kind = 'beat'; return s.part(ch, sorted(ev), layer=layer, **k)
    def story(s, **k): return story.story(s, **k)
    def haunt(s, *a, **k): return story.haunt(s, *a, **k)
    def hush(s, *a, **k): return story.hush(s, *a, **k)
    def write(s):
        if score.PROBLEMS: raise SystemExit('WRONG BARS\n  ' + '\n  '.join(score.PROBLEMS))
        t = json.load(open(TRIM)) if os.path.exists(TRIM) else {}; os.makedirs(OUT, exist_ok=True); s.size.setdefault('panic', 32); r3 = lambda x: round(x, 3)
        d = dict(id=s.id, name=s.name, bpm=s.bpm, len=r3(s.total), bars=[r3(b) for b in s.bars], sections=[r3(x[1]) for x in s.secs], marks=[x[0] for x in s.secs], hook=r3(s.hook), keys=s.keys, ch=s.chs, size=s.size, trim=t.get(s.id, {}).get('trim', 1), lev=t.get(s.id, {}).get('lev', {}), wet=s.wet)
        if s.pulse: d['pulse'] = s.pulse
        if s.once: d['once'] = 1
        if s.wow: d['wow'] = s.wow
        if s.echo: d['echo'] = s.echo
        d['parts'] = [dict((k, v) for k, v in p.items() if k not in ('e', '_k')) | {'e': [x for e in p['e'] for x in e]} for p in s.parts]; json.dump(d, open(f'{OUT}/{s.id}.json', 'w'), separators=(',', ':')); return d
