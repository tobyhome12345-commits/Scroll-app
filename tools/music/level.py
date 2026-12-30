"""Records every state of a piece, evens out how loud they are, and prints what the ears found.   python3 level.py box-easy [box-death …]"""
import sys, json, os, subprocess; from check import *
S = os.environ.get('AU', '/tmp/claude-0/s/313774221263/scratchpad/au'); T = json.load(open('trims.json')) if os.path.exists('trims.json') else {}; WANT = dict(calm=-18, sus=-17, panic=-16, reveal=-17.5, beg=-18.5)
ids = [a for a in sys.argv[1:] if a[0] != '-']; fast = '-fast' in sys.argv; jobs = []
for p in ids:
    d = json.load(open(f'../../www/data/music/{p}.json')); long = d['len'] * 60 / d['bpm'] + 6
    T.setdefault(p, {})
    for name, kw in dict(g0=dict(grow=0, secs=long), g5=dict(grow=5, secs=long, flags={'warm': 1}), g9=dict(grow=9, secs=long, flags={'warm': 1, 'fake': 1})).items():
        if not fast or name == 'g5': jobs.append(dict(piece=p, out=f'{S}/{p}.{name}', **kw))
    if not any(q['l'] == 'panic' for q in d['parts']): jobs = [j for j in jobs if not (j['piece'] == p and d.get('once') and j['out'].endswith(('g0', 'g9')))]; continue
    jobs += [dict(piece=p, out=f'{S}/{p}.sus', grow=5, secs=30, script=[[0, 'go', 'sus']])] + [dict(piece=p, out=f'{S}/{p}.panic{i}', grow=5, secs=24, kind=k, state='panic') for i, k in enumerate(['tug', 'chase'])] + [dict(piece=p, out=f'{S}/{p}.r-{w}', grow=5, secs=12, script=[[0, 'go', 'reveal', {'which': w}]], flags=f) for w, f in (('shadow', {}), ('juno', {}), ('feed', {}))] + [dict(piece=p, out=f'{S}/{p}.beg', grow=9, secs=14, script=[[0, 'go', 'beg']])]
json.dump(jobs, open(f'{S}/level-{ids[0]}.json', 'w')); r = subprocess.run(['node', 'render.mjs', f'{S}/level-{ids[0]}.json'], capture_output=True, text=True); print(r.stderr[-1500:], '\n'.join(l for l in r.stdout.split('\n') if 'ERR' in l))
for p in ids:
    d = json.load(open(f'../../www/data/music/{p}.json')); L = {}; X = {}
    for j in jobs:
        if j['piece'] == p: n = j['out'].split('.')[-1]; X[n] = load(j['out']); L[n] = report(j['out'], X[n], loop=.05 + d['len'] * 60 / d['bpm'] if n in ('g0', 'g5', 'g9') and not d.get('once') else None); print(f'{p:10} {n:9}', ' '.join(f'{k}={v}' for k, v in L[n].items()), ' <<', warn(L[n]) or 'ok')
    old = d['trim']; olv = d.get('lev') or {}; trim = old * 10 ** ((WANT['calm'] - L['g5']['lufs']) / 20); lev = {}; k = trim / old
    if 'panic0' in L:
        db = lambda x: 20 * np.log10(x)
        lev['panic'] = olv.get('panic', 1) * 10 ** ((WANT['panic'] - max(L['panic0']['lufs'], L['panic1']['lufs']) - db(k)) / 20); lev.update({w: olv.get(w, olv.get('reveal', 1)) * 10 ** ((WANT['reveal'] - L[w]['hi'] - db(k)) / 20) for w in ('r-shadow', 'r-juno', 'r-feed')}); lev['beg'] = olv.get('beg', 1) * 10 ** ((WANT['beg'] - L['beg']['hi'] - db(k)) / 20)
    T[p] = dict(trim=round(float(trim), 3), lev={a: round(float(b), 3) for a, b in lev.items()}); d['trim'] = T[p]['trim']; d['lev'] = T[p]['lev']; json.dump(d, open(f'../../www/data/music/{p}.json', 'w'), separators=(',', ':')); print('   ->', T[p])
U = json.load(open('trims.json')) if os.path.exists('trims.json') else {}; U.update({p: T[p] for p in ids}); json.dump(U, open('trims.json', 'w'), indent=1)
