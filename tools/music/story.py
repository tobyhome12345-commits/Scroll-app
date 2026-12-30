"""Four acts. The same track has to be simple in act one and coming apart by act four, a player at a time."""
# The game says how far you've got: 2 at the start of act one; 4, 6 and 8 for the other three; one more once you've found something.
WHEN = {0: 0, 1: 3, 2: 4, 3: 6, 4: 6, 5: 6, 6: 8, 7: 8, 8: 8, 9: 9, 10: 10}
def story(s, thin=('beat', 'arp', 'bass'), frantic=(), leave=()):
    """Act one: just the bones. Act two: everybody's sat down. Act three: the tune's got needy. Act four: it can't stop itself.
    thin: what starts out simple. frantic: players who start repeating themselves in act four. leave: players who are always themselves."""
    new = []; stay = {s.idx[c] for c in leave}; wild = {s.idx[c] for c in frantic}
    for q in s.parts:
        if q['l'] != 'calm': new.append(q); continue
        a, b = q.get('g', [0, 9]); a, b = WHEN[a], WHEN[b + 1] - 1; drum = s.chs[q['c']]['i'] == 'drums'; q = dict(q, g=[a, b]); k = q['_k']
        if q['c'] in wild and k == 'mel' and b >= 8 and not drum:
            if a < 8: new.append(dict(q, g=[a, 7]))
            q = dict(q, g=[max(a, 8), b], e=stutter(q['e']))
        if k in thin and a < 3 and b > 3 and q['c'] not in stay:
            e = simple(s, q['e'], k, drum)
            if len(e) < len(q['e']) * .92: new.append(dict(q, g=[a, 3], e=e)); q = dict(q, g=[4, b])
        new.append(q)
    s.parts = new; return s
def simple(s, e, k, drum):
    out = []; B = s.bars + [s.total]; j = 0; top = max(x[3] for x in e); rate = len(e) / max(1, max(x[0] for x in e) - min(x[0] for x in e) + .1)
    for x in e:
        while j + 2 < len(B) and B[j + 1] <= x[0] + .05: j += 1
        p = x[0] - B[j]; near = abs(p - round(p)) < .07; half = abs(p * 2 - round(p * 2)) < .14
        if drum:
            n = s.names[x[1]]; soft = n in ('hat', 'shake', 'open', 'brush', 'rustle')
            if n != 'dust' and ((soft and not near) or not half or x[3] < top * .45): continue
            out.append(x)
        elif k == 'arp':
            if half and (near or rate < 2.3): out.append([x[0], x[1], x[2] * 1.9, x[3]])
        elif near: out.append([x[0], x[1], x[2] * 1.25, x[3]])
    return out
def stutter(e):
    """The same notes, but it can't leave them alone."""
    out = []; n = 0
    for t, m, d, v in e:
        if d > 1.2: K = max(2, int(round(d / .5))); h = d / K; out += [[round(t + i * h, 4), m, round(h * (.55 if i < K - 1 else .9), 3), round(v * (1 if i == 0 else .62 + .3 * i / K), 3)] for i in range(K)]
        elif d > .8 and n % 2: out += [[t, m, round(d * .26, 3), v], [round(t + .25, 4), m, round(d * .2, 3), round(v * .6, 3)], [round(t + .5, 4), m, round(d * .48, 3), round(v * .85, 3)]]
        else: out.append([t, m, d, v])
        n += d > .8
    return out
def haunt(s, src, dst, late, up=0, g=(8, 9), vel=.5, a=0, b=None):
    """Somebody else starts copying a tune, a bit behind. Call it last, after story(). They only play the notes that fit with everybody else."""
    a, b = s.B(a), s.B(b) if b else s.total; c = s.idx[src]; busy = {}; on = lambda q: q['l'] == 'calm' and s.chs[q['c']]['i'] != 'drums' and q.get('g', [0, 9])[1] >= g[0]
    for q in s.parts:
        if on(q):
            for t, m, d, v in q['e']:
                for k in range(int(t * 4 + .2), int((t + min(d, 4)) * 4) + 1): busy.setdefault(k, set()).add(m)
    for q in [q for q in s.parts if on(q) and q['c'] == c and q['_k'] == 'mel']:
        ev = []
        for t, m, d, v in q['e']:
            t, m = t + late, m + up
            if not a <= t < b - .2: continue
            around = set().union(*[busy.get(k, set()) for k in range(int(t * 4 + .2), int((t + min(d, 2)) * 4) + 1)])
            if any(abs(m - o) in (0, 1, 11, 13, 25) for o in around): continue
            ev.append([t, m, d, v * vel])
        if len(ev) > 3: s.part(dst, ev, g=g, f=q.get('f'), accent=0)
    return s
def hush(s, bar, beats=1, keep=()):
    """Everybody stops dead just before this bar, so that it lands. keep: anyone who's allowed to carry on."""
    b = s.B(bar); a = b - beats; k = {s.idx[c] for c in keep}
    for q in s.parts:
        if q['l'] != 'calm' or q['c'] in k: continue
        q['e'] = [[t, m, d if t + d <= a or t >= b - .06 else round(max(.08, a - t), 3), v] for t, m, d, v in q['e'] if not a - .04 <= t < b - .06]
    s.parts = [q for q in s.parts if q['e']]; return s
