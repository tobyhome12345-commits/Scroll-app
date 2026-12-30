"""Does act 4 sound like act 1? For every track: how busy each act is, and how much of each act's music wasn't in the act before.   python3 grow.py [ids…]"""
import sys, json, collections
D = '../../www/data/music/'; ids = [a for a in sys.argv[1:] if a[0] != '-'] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death')]
def notes(d, g, flags):
    s = collections.Counter()
    for q in d['parts']:
        f = q.get('f')
        if q['l'] != 'calm' or (f and ((f[0] == '!') == (f.lstrip('!') in flags))) or (q.get('g') and not q['g'][0] <= g <= q['g'][1]): continue
        e = q['e']
        for i in range(0, len(e), 4): s[(q['c'], round(e[i] * 4), e[i + 1])] += 1
    return s
for p in ids:
    d = json.load(open(D + p + '.json')); L = d['len'] * 60 / d['bpm']; was = None; o = []; first = None
    for g in (2, 4, 6, 8): n = notes(d, g, ('warm',)); T = sum(n.values()); new = 1 - sum((n & was).values()) / T if was else 0; first = first or n; o.append(f'{T / L:5.1f}/s' + (f' new {new * 100:3.0f}%' if was else '')); was = n
    a = 1 - sum((was & first).values()) / sum((was | first).values()); print(f'{p:13}', '  '.join(o), f'   act 4 differs from act 1 by {a * 100:.0f}%', '' if a > .3 else '<< too alike', ' g:', dict(sorted(collections.Counter(tuple(q['g']) for q in d['parts'] if q['l'] == 'calm' and q.get('g')).items())) if '-v' in sys.argv else '')
