"""Can you hear the tune? In every section: how loud the player with the tune is, next to everybody else added together.   python3 front.py [ids…]"""
import json, sys, math, collections
D = '../../www/data/music/'; ids = [a for a in sys.argv[1:] if a[0] != '-'] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death', 'title', 'true', 'shadow', 'juno')]
RING = 1.1                                                   # plucked things die away: count at most this many seconds
for p in (ids if __name__ == "__main__" else []):
    d = json.load(open(D + p + '.json')); spb = 60 / d['bpm']; S = d['sections'] + [d['len']]; line = []
    for i, m in enumerate(d['marks']):
        a, b = S[i], S[i + 1]; E = collections.defaultdict(float); many = collections.defaultdict(list)
        for q in d['parts']:
            if q['l'] != 'calm' or (q.get('g') and not q['g'][0] <= 6 <= q['g'][1]) or q.get('f') in ('!warm', 'fake', 'pier'): continue
            c = d['ch'][q['c']]
            for t, n, l, v in zip(*[iter(q['e'])] * 4):
                if a <= t < b: E[q['c']] += (c['g'] * v) ** 2 * (.12 if c['i'] == 'drums' else min(l * spb, RING if c['i'] not in ('hum', 'horn', 'ghost', 'flute', 'strings', 'warm', 'poly', 'vox', 'pad', 'glass', 'lead', 'sqr', 'sweet', 'thin', 'reed', 'whistle') else 9)); many[q['c']].append((round(t, 2), n))
        tune = {}
        for c, N in many.items():                              # a tune is mostly one note at a time, and it moves
            if d['ch'][c]['i'] in ('drums', 'bass', 'sub'): continue
            ts = collections.Counter(t for t, _ in N); solo = sum(1 for t in ts if ts[t] == 1) / len(ts)
            if solo > .8 and len(N) >= (b - a) / 6 and len({n for _, n in N}) > 2: tune[c] = E[c]
        if not tune: line.append(f'{m}: –'); continue
        c = max(tune, key=tune.get); rest = sum(E.values()) - E[c]; r = 10 * math.log10(E[c] / max(rest, 1e-9)); line.append(f"{m}: {d['ch'][c]['i']} {r:+.0f}" + (' <<' if r < -6 else ''))
    print(f'{p:13}', '  '.join(line))
