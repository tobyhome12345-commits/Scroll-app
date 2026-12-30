"""Sheet music, as text.

A line of music is words with bar lines:   "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q"
  3        a step of the scale (1-7).  '  up an octave   ,  down an octave   # b  sharper / flatter
  w h q e s t   whole, half, quarter, eighth, sixteenth, thirty-second.   .  half as long again   3  triplet
  ~q       tied on     -q  a rest     [1 3 5]q  a chord     !  louder  ?  softer  ^  short  _  joined on
Every bar is added up, so a wrong rhythm stops the build instead of sounding wrong.
"""
import re

MODES = dict(major=[0,2,4,5,7,9,11], minor=[0,2,3,5,7,8,10], harmonic=[0,2,3,5,7,8,11], dorian=[0,2,3,5,7,9,10], phrygian=[0,1,3,5,7,8,10],
             lydian=[0,2,4,6,7,9,11], mixolydian=[0,2,4,5,7,9,10], locrian=[0,1,3,5,6,8,10], melodic=[0,2,3,5,7,9,11], phrygdom=[0,1,4,5,7,8,10], mixb6=[0,2,4,5,7,8,10], hungarian=[0,2,3,6,7,8,11])
NAMES = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
LEN = dict(w=4, h=2, q=1, e=.5, s=.25, t=.125)

def pc(name):
    n = NAMES[name[0]]
    for ch in name[1:]: n += {'#':1,'b':-1}[ch]
    return n % 12

PROBLEMS = []      # every wrong bar, all at once
TOK = re.compile(r"^(\[[^\]]+\]|-|x|[#b]*\d[',]*)([!?^_]*)((?:[whqest](?:\.|3)*(?:~[whqest](?:\.|3)*)*)?)([!?^_]*)$")
DEG = re.compile(r"^([#b]*)(\d)([',]*)$")

def length(s):
    n = 0
    for p in s.split('~'):
        if not p: continue
        v = LEN[p[0]]; k = v
        for ch in p[1:]:
            if ch == '.': k /= 2; v += k
            if ch == '3': v = v * 2 / 3
        n += v
    return n

class Key:
    """A key: tonic as a midi number (the octave where step 1 sits) and a mode."""
    def __init__(self, tonic, mode='major'):
        self.tonic, self.mode, self.scale = tonic, mode, MODES[mode]
    def note(self, d):
        a, n, o = DEG.match(d).groups(); n = int(n)
        return self.tonic + self.scale[(n - 1) % 7] + 12 * ((n - 1) // 7) + a.count('#') - a.count('b') + 12 * (o.count("'") - o.count(','))
    def shift(self, n, mode=None): return Key(self.tonic + n, mode or self.mode)

def words(s):
    out, buf, deep = [], '', 0
    for ch in s:
        if ch == '[': deep += 1
        if ch == ']': deep -= 1
        if ch.isspace() and not deep:
            if buf: out.append(buf); buf = ''
        elif ch == '|' and not deep:
            if buf: out.append(buf); buf = ''
            out.append('|')
        else: buf += ch
    if buf: out.append(buf)
    return out

def line(s, key, bar=4, up=0, vel=0.7, at=0, where=''):
    """→ [[beat, midi, beats, loudness], …], total beats. bar: beats per bar, or a list of them."""
    out, t, start, n, last = [], 0.0, 0.0, 0, 'q'
    bars = bar if isinstance(bar, (list, tuple)) else None
    def check():
        nonlocal start, n, t
        want = bars[n % len(bars)] if bars else bar
        if abs(t - start - want) > 1e-3: PROBLEMS.append(f'{where} bar {n + 1} is {t - start:g} beats, not {want}: {s.split("|")[n].strip()}'); t = start + want
        start = t; n += 1
    ws = words(s)
    for i, w in enumerate(ws):
        if w == '|':
            check(); continue
        m = TOK.match(w)
        if not m: PROBLEMS.append(f'{where}: what is "{w}"? in {s[:60]}'); continue
        what, marks, ln, more = m.groups(); marks += more; last = ln or last; L = length(last)
        if what != '-':
            v = vel * (1.22 ** marks.count('!')) * (0.74 ** marks.count('?'))
            long = 0.45 if '^' in marks else 1.03 if '_' in marks else 0.92
            for d in (what[1:-1].split() if what[0] == '[' else [what]):
                out.append([at + t, (0 if d == 'x' else key.note(d) + up), L * long, v])
        t += L
    if t - start > 1e-3: check()
    return out, t

# ── chords ─────────────────────────────────────────────
KINDS = {'': [0,4,7], 'm': [0,3,7], '7': [0,4,7,10], 'maj7': [0,4,7,11], 'm7': [0,3,7,10], 'dim': [0,3,6], 'dim7': [0,3,6,9], 'm7b5': [0,3,6,10], 'aug': [0,4,8], 'sus4': [0,5,7], 'sus2': [0,2,7], '6': [0,4,7,9], 'm6': [0,3,7,9],
         '9': [0,4,7,10,14], 'maj9': [0,4,7,11,14], 'm9': [0,3,7,10,14], 'add9': [0,4,7,14], 'madd9': [0,3,7,14], '7b9': [0,4,7,10,13], '7#9': [0,4,7,10,15], '7sus4': [0,5,7,10], '9sus4': [0,5,7,10,14], 'mmaj7': [0,3,7,11], '7#5': [0,4,8,10], '7b5': [0,4,6,10],
         'maj7#11': [0,4,7,11,18], 'm11': [0,3,7,10,14,17], '13': [0,4,10,14,21], '5': [0,7], '69': [0,4,7,9,14], 'maj7#5': [0,4,8,11], 'm9b5': [0,3,6,10,14], '7alt': [0,4,10,13,20], 'mmaj9': [0,3,7,11,14], '7#11': [0,4,7,10,18]}
class Chord:
    def __init__(self, s):
        m = re.match(r'^([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$', s)
        if not m or m.group(2) not in KINDS: raise ValueError('chord? ' + s)
        self.name, self.root, self.kind = s, pc(m.group(1)), KINDS[m.group(2)]
        self.bass = pc(m.group(3)) if m.group(3) else self.root
        self.pcs = [(self.root + k) % 12 for k in self.kind]
def chords(s, bar=4):
    """'Am7 | F G | C . . G'  → [[beat, beats, Chord], …]. Chords in a bar share it; '.' holds the one before."""
    out, t = [], 0.0; bars = s.split('|')
    for i, b in enumerate(bars):
        B = bar[i % len(bar)] if isinstance(bar, (list, tuple)) else bar; ws = b.split(); n = len(ws)
        for w in ws:
            if w == '.': out[-1][1] += B / n
            elif w == '%': c = out[-1][2]; out.append([t, B / n, c])
            else: out.append([t, B / n, Chord(w)])
            t += B / n
    return out, t

SMART = [False]
def near(pcs, prev, lo, hi, n):
    """Voice a chord as close as it'll go to the one before, inside lo..hi."""
    import itertools
    pcs = list(dict.fromkeys(pcs)); want = pcs[:n] if len(pcs) >= n else pcs + pcs[:n - len(pcs)]
    if len(pcs) > n: want = ([p for p in pcs if p not in (pcs[2],)] + [pcs[2]])[:n]    # the fifth is the one you can lose
    best = None; sets = [(want, 0)]
    if SMART[0] and len(pcs) > n:                                                          # drop whatever isn't pulling its weight: the bass has the root, nobody misses the fifth
        dear = lambda i: [2.5, 14, 0, 9, 4, 3, 2][min(i, 6)]; sets = [([pcs[i] for i in c], sum(dear(i) for i in range(len(pcs)) if i not in c)) for c in itertools.combinations(range(len(pcs)), n)]
    for want, extra in sets:
      for v in itertools.product(*[[m for m in range(lo, hi + 1) if m % 12 == p] for p in want]):
          v = sorted(v)
          if len(set(v)) < len(v) or any(b - a < 2 for a, b in zip(v, v[1:])) and len(v) > 3 and v[1] - v[0] < 2: continue
          gap = sum(max(0, 3 - (b - a)) for a, b in zip(v, v[1:])) * 0.8 + max(0, v[-1] - v[0] - 16)
          gap += sum({1: 40, 13: 34, 25: 8}.get(b - a, 0) for i, a in enumerate(v) for b in v[i + 1:])          # (a major seventh sings, a semitone just rubs)
          cost = extra + gap + (sum(abs(a - b) for a, b in zip(v, prev)) if prev and len(prev) == len(v) else abs(sum(v) / len(v) - (lo + hi) / 2) * 1.5)
          if best is None or cost < best[0]: best = (cost, v)
    return list(best[1]) if best else sorted((lo + ((p - lo) % 12)) for p in want)
