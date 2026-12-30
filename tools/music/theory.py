"""Reads the notes themselves (not the sound): what rubs, what's out of reach, how busy each part of the piece is, how many things ring at once, and where the main tune is."""
import json, sys, os, numpy as np
import tunes; from score import *
N = 'C C# D Eb E F F# G Ab A Bb B'.split(); nm = lambda m: f'{N[m % 12]}{m // 12 - 1}'
def load(p): return json.load(open(f'../../www/data/music/{p}.json'))
def notes(d, layer='calm', grow=5, flags=(), kind='tug', which='shadow'):
    pack = json.load(open(f"../../www/audio/{d['id'].split('-')[0]}.json")); out = []
    for q in d['parts']:
        if q['l'] != layer or 'g' in q and not q['g'][0] <= grow <= q['g'][1]: continue
        now = which if layer == 'reveal' else kind
        if 'k' in q and (now in q['k'] if q['k'][0] == '!' else q['k'] != now): continue
        if 'f' in q and not all((x[1:] not in flags) if x[0] == '!' else x in flags for x in q['f'].split()): continue
        c = d['ch'][q['c']]; e = q['e']; dr = c['i'] == 'drums'; I = None if dr else pack['inst'][c['i']] if 'inst' in pack else pack[c['i']]
        for i in range(0, len(e), 4): out.append((e[i], e[i + 1], e[i + 2], e[i + 3] * (c['g']), q['c'], dr, I and I['rel'], I and I['z']))
    return sorted(out, key=lambda x: x[0])
def rubs(ns, least=.45, spb=.6):
    """Semitones (or 13ths) that sit on each other long enough to hurt, between parts loud enough to notice."""
    P = [n for n in ns if not n[5] and n[2] * spb > .25]; bad = {}
    for i, a in enumerate(P):
        for b in P[i + 1:]:
            if b[0] > a[0] + a[2]: break
            o = min(a[0] + a[2], b[0] + b[2]) - b[0]
            if o * spb > least * .6 and abs(a[1] - b[1]) in (1, 13) and min(a[1], b[1]) > 40 and min(a[3], b[3]) > .06: bad.setdefault((round(b[0] * 2) / 2), []).append((min(a[1], b[1]), max(a[1], b[1]), round(o * spb, 2), a[4], b[4]))
    return bad
def poly(ns, spb):
    ev = [];
    for n in ns: r = min(n[2] * spb + (n[6] or .3) * 1.6, 6) if not n[5] else .4; ev += [(n[0] * spb, 1), (n[0] * spb + r, -1)]
    ev.sort(); c = m = 0; tot = 0; last = 0
    for t, x in ev: tot += c * (t - last); last = t; c += x; m = max(m, c)
    return m, tot / max(1e-6, last)
def show(p, grow=5, flags=('warm',)):
    d = load(p); spb = 60 / d['bpm']; ns = notes(d, 'calm', grow, flags); print(f"{p} “{d['name']}” {d['bpm']} bpm, {d['len'] * spb:.0f}s, g{grow}: {len(ns)} notes, {len(ns) / (d['len'] * spb):.0f}/s, at once max {poly(ns, spb)[0]} avg {poly(ns, spb)[1]:.0f}")
    sec = d['sections'] + [d['len']]
    for i, m in enumerate(d['marks']): a, b = sec[i], sec[i + 1]; q = [n for n in ns if a <= n[0] < b]; t = [n[1] for n in q if not n[5]]; print(f"   {m:8} {(b - a) * spb:5.1f}s  {len(q) / ((b - a) * spb):5.1f}/s  {nm(min(t))}–{nm(max(t))} parts {len(set(n[4] for n in q))}", end='')
    print(); names = [f"{c['i']}{i}" for i, c in enumerate(d['ch'])]
    for l, kw in (('calm', {}), ('panic', {}), ('reveal', dict(which='shadow')), ('reveal', dict(which='juno')), ('reveal', dict(which='feed')), ('beg', {}), ('sus', {})):
        x = notes(d, l, grow, flags, **kw)
        if l == 'sus': continue
        if 0: x = sorted(x + notes(d, 'calm', grow, flags), key=lambda v: v[0])
        B = rubs(x, spb=spb); tot = sum(len(v) for v in B.values())
        def bar(t): b = [i for i, s in enumerate(d['bars']) if s <= t + .01]; return f"{b[-1] + 1}.{t - d['bars'][b[-1]]:g}"
        print(f"   {l} {kw.get('which', '')}: {tot} rubs", '; '.join(f"{bar(t)} " + ','.join(f"{nm(a)}/{nm(b)} {o}s {names[i]}+{names[j]}" for a, b, o, i, j in v[:2]) for t, v in list(sorted(B.items(), key=lambda kv: -max(z[2] for z in kv[1])))[:9]))
if __name__ == '__main__':
    for a in sys.argv[1:]: q = a.split(':'); show(q[0], int(q[1]) if len(q) > 1 else 5)
