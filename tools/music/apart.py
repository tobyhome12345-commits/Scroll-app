"""How different are the tracks from each other? Compares speed, metre, key, chords, how busy they are, register and drums, and says which pairs are most alike.   python3 apart.py [ids…]"""
import json, sys, glob, os, itertools, numpy as np
D = '../../www/data/music/'; ids = sys.argv[1:] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death') if os.path.exists(f'{D}{s}-{m}.json')]
def look(p):
    d = json.load(open(D + p + '.json')); spb = 60 / d['bpm']; pack = json.load(open(f"../../www/audio/{p.split('-')[0]}.json")); prof = np.zeros((24, 12)); on = np.zeros(48); dr = np.zeros(48); dens = np.zeros(24); reg = np.zeros(12); mel = []; L = d['len']
    for q in d['parts']:
        if q['l'] != 'calm' or q.get('f') in ('!warm', 'fake') or (q.get('g') and not q['g'][0] <= 5 <= q['g'][1]): continue
        drum = d['ch'][q['c']]['i'] == 'drums'; e = np.array(q['e'], float).reshape(-1, 4); b = e[:, 0]; bar = np.searchsorted(d['bars'], b + .03, side='right') - 1; ph = b - np.array(d['bars'])[np.clip(bar, 0, None)]
        for x, v in zip(ph, e[:, 3]): (dr if drum else on)[int(round(x * 6)) % 48] += v
        if drum: continue
        for t, m, l, v in e: prof[int(min(23, t / L * 24)), int(m) % 12] += l * v; dens[int(min(23, t / L * 24))] += 1; reg[int(np.clip((m - 24) // 6, 0, 11))] += l * v
    n = lambda x: x / (np.linalg.norm(x) + 1e-9); k = d['keys'][0]; return dict(bpm=d['bpm'], key=k[1], minor=k[2], prof=prof, on=n(on), dr=n(dr), dens=n(dens / (L * spb / 24)), mean=dens.sum() / (L * spb), reg=n(reg), secs=[round(b - a) for a, b in zip(d['sections'], d['sections'][1:] + [L])], name=d['name'])
A = {p: look(p) for p in ids}; rows = []
for a, b in itertools.combinations(ids, 2):
    x, y = A[a], A[b]; h = max(float(np.sum(np.roll(x['prof'], r, 1) * y['prof']) / (np.linalg.norm(x['prof']) * np.linalg.norm(y['prof']) + 1e-9)) for r in range(12))
    t = np.exp(-abs(np.log(x['bpm'] / y['bpm'])) * 6); s = dict(speed=t, chords=h, rhythm=float(x['on'] @ y['on']), drums=float(x['dr'] @ y['dr']), shape=float(x['dens'] @ y['dens']), register=float(x['reg'] @ y['reg'])); same = a.split('-')[0] == b.split('-')[0]; rows.append((.2 * t + .3 * h + .2 * s['rhythm'] + .1 * s['drums'] + .1 * s['shape'] + .1 * s['register'] + (.06 if same else 0), a, b, s))
for p in ids: x = A[p]; print(f"{p:13}{x['name'][:30]:31} {x['bpm']:4} bpm  home {'C C# D Eb E F F# G Ab A Bb B'.split()[x['key']]:2}{'m' if x['minor'] else ' '} {x['mean']:4.0f} notes/s  parts {x['secs']}")
print('\nmost alike:'); [print(f'  {v:.2f} {a:12} {b:12}', ' '.join(f'{k}={z:.2f}' for k, z in s.items())) for v, a, b, s in sorted(rows, key=lambda r: -r[0])[:9]]
