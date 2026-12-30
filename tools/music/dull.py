"""Looks for boring stretches: bars that repeat themselves, tunes that go quiet for too long, players who never rest.   python3 dull.py [ids…] [-g5]"""
import json, sys, os, collections
D = '../../www/data/music/'; G = next((int(a[2:]) for a in sys.argv if a[:2] == '-g'), 5); ids = [a for a in sys.argv[1:] if a[0] != '-'] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death', 'title', 'true', 'shadow', 'juno') if os.path.exists(f'{D}{s}-{m}.json')]
def look(p, g=G, flags=('warm',)):
    d = json.load(open(D + p + '.json')); spb = 60 / d['bpm']; B = d['bars'] + [d['len']]; n = len(B) - 1; bars = [collections.defaultdict(set) for _ in range(n)]; lead = [0] * n
    for q in d['parts']:
        f = q.get('f'); c = d['ch'][q['c']]
        if q['l'] != 'calm' or (f and ((f[0] == '!') == (f.lstrip('!') in flags))) or (q.get('g') and not q['g'][0] <= g <= q['g'][1]): continue
        e = q['e']; j = 0
        for i in range(0, len(e), 4):
            t = e[i] + .04
            while j + 1 < n and B[j + 1] <= t: j += 1
            while j > 0 and B[j] > t: j -= 1
            bars[j][q['c']].add((round((t - B[j]) * 4), e[i + 1])); 
            if c['i'] != 'drums' and c['i'] not in ('bass', 'sub', 'pad', 'poly', 'warm', 'strings', 'vox') and e[i + 2] > .3: lead[j] += 1
    sig = [frozenset((c, x) for c, s in b.items() for x in s) for b in bars]; same = lambda a, b: len(a & b) / max(1, len(a | b)); rep = 0; worst = (0, 0); back = []
    for i in range(1, n):
        m = max((same(sig[i], sig[i - k]) for k in (1, 2, 4) if i - k >= 0), default=0); back.append(m); rep = rep + 1 if m > .82 else 0; worst = max(worst, (rep * (B[1] - B[0]) * spb, i))
    # does anything ever stop?
    ch = {c: sum(1 for b in bars if c in b) / n for c in range(len(d['ch']))}; always = [d['ch'][c]['i'] for c, x in ch.items() if x > .9]; dens = [sum(len(s) for s in b.values()) / ((B[i + 1] - B[i]) * spb) for i, b in enumerate(bars)]; sec = [round(sum(dens[i] for i in range(n) if a <= B[i] < z - .01) / max(1, sum(1 for i in range(n) if a <= B[i] < z - .01))) for a, z in zip(d['sections'], d['sections'][1:] + [d['len']])]
    uniq = len(set(sig)) / n; return d, uniq, worst, always, sec, sum(back) / len(back), len(ch) - sum(1 for x in ch.values() if x == 0)
if __name__ == '__main__':
    for p in ids: d, u, w, a, s, r, k = look(p); print(f"{p:13} different bars {u * 100:3.0f}%  alike {r:.2f}  longest repeat {w[0]:4.1f}s (to bar {w[1] + 1:2})  players {k:2}  never rest: {' '.join(a) or '-':22} busy {s}")
