"""Who's loudest in each section, player by player (dB, next to the loudest).   python3 stems.py ids…"""
import json, sys, math, collections
from front import D, RING
LONG = ('hum', 'horn', 'ghost', 'flute', 'strings', 'warm', 'poly', 'vox', 'pad', 'glass', 'lead', 'sqr', 'sweet', 'thin', 'reed', 'whistle')
for p in sys.argv[1:]:
    d = json.load(open(D + p + '.json')); spb = 60 / d['bpm']; S = d['sections'] + [d['len']]; print(p)
    for i, m in enumerate(d['marks']):
        a, b = S[i], S[i + 1]; E = collections.defaultdict(float)
        for q in d['parts']:
            if q['l'] != 'calm' or (q.get('g') and not q['g'][0] <= 6 <= q['g'][1]) or q.get('f') in ('!warm', 'fake', 'pier'): continue
            c = d['ch'][q['c']]
            for t, n, l, v in zip(*[iter(q['e'])] * 4):
                if a <= t < b: E[q['c']] += (c['g'] * v) ** 2 * (.12 if c['i'] == 'drums' else min(l * spb, 9 if c['i'] in LONG else RING))
        top = max(E.values()); print(f'   {m:8}', '  '.join(f"{d['ch'][c]['i']}{c} {10 * math.log10(e / top):.0f}" for c, e in sorted(E.items(), key=lambda x: -x[1])))
