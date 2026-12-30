"""Where are the three tunes? Looks for each tune's opening notes in every part of every track.   python3 where.py [ids…] [-md]"""
import json, sys, os
D = '../../www/data/music/'; md = '-md' in sys.argv; ids = [a for a in sys.argv[1:] if a[0] != '-'] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death', 'title', 'act', 'true', 'shadow', 'juno') if os.path.exists(f'{D}{s}-{m}.json')]
# steps between notes (a semitone either way, because the tune changes mode with the track). Repeats of the same note don't count.
T = dict(feed=[[3, 2, -2, -3]], shadow=[[-2, -3, 1], [-2, -3, 1, -1]], juno=[[-12, 2, 2, 1, 2]]); LOOSE = dict(feed=1, shadow=1, juno=1)
def runs(ns, pat, tol):
    out = []; q = []
    for t, m, d, v in ns:
        if q and q[-1][1] == m: continue
        q.append((t, m))
    n = len(pat)
    for i in range(len(q) - n):
        iv = [q[i + k + 1][1] - q[i + k][1] for k in range(n)]
        if all(abs(a - b) <= tol and (a * b > 0) for a, b in zip(iv, pat)) and sum(abs(a - b) for a, b in zip(iv, pat)) <= 2: out.append(q[i][0])
    return out
def find(p):
    d = json.load(open(D + p + '.json')); res = {}
    for name, pats in T.items():
        hits = {}
        for q in d['parts']:
            if q['l'] != 'calm' or d['ch'][q['c']]['i'] == 'drums': continue
            e = [q['e'][i:i + 4] for i in range(0, len(q['e']), 4)]; e.sort(); mono = [x for i, x in enumerate(e) if i + 1 == len(e) or e[i + 1][0] - x[0] > .06]
            if len(mono) > 900: continue
            for t in runs(mono, pats[0], LOOSE[name]): b = max(i for i, x in enumerate(d['bars']) if x <= t + .1); hits.setdefault(b, set()).add(d['ch'][q['c']]['i'])
        res[name] = hits
    return d, res
for p in (ids if __name__ == "__main__" else []):
    d, r = find(p); spb = 60 / d['bpm']; sec = lambda b: max(i for i, x in enumerate(d['sections']) if x <= d['bars'][b] + .01)
    def show(h):
        if not h: return '—'
        by = {}
        for b in sorted(h): by.setdefault(d['marks'][sec(b)], []).append(b)
        return ', '.join(f"{k} ({int(d['bars'][v[0]] * spb) // 60}:{int(d['bars'][v[0]] * spb) % 60:02d})" for k, v in by.items())
    print(f"| {d['name']} | {show(r['feed'])} | {show(r['shadow'])} | {show(r['juno'])} |" if md else f"{p:13} feed: {show(r['feed'])}\n{'':13} shadow: {show(r['shadow'])}   juno: {show(r['juno'])}")
