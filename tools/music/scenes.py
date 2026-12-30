"""The little story moments every track needs: who was it (the shadow, Juno, the feed), and the letting-go. Written once for each kind of bar, played by whoever the track says."""
from compose import *; from common import tr
SH = {4: ("6w | 5h 3h | 4w | 3h 2h", "6w | 5h 3h | 4h 2h | 1w"), 3: ("6h. | 5h 3q | 4h. | 3h 2q | 6h.", "6h. | 5h 3q | 4h 2q | 1h. | 1h."), 3.5: ("6h.~e | 5h 3q. | 4h.~e | 3h 2q.", "6h.~e | 5h 3q. | 4h 2q. | 1h.~e"), 6: ("6w~h | 6w~h | 5w~h | 3w~h | 4w~h | 4w~h | 3w~h | 2w~h | 6,w~h | 6,w~h", "6w~h | 6w~h | 5w~h | 3w~h | 4w~h | 2w~h | 1w~h | 1w~h | 1w~h | -w -h")}
JU = {4: "5'q {0}q 6e 7e 1'e 2'e | 3'q 1'q {0}h | 4'q {1}q 5e 6e 7e 2'e | {2}h. -q", 3: "5'q {0}q 6e 7e | 1'q 3'q {0}q | 4'q {1}q 5e 7e | {2}h. | -h.", 3.5: "5'q {0}q 6e 7e 1'e | 3'q 1'q {0}q. | 4'q {1}q 5e 7e 2'e | {2}h.~e", 6: "5'h. {0}h. | 6q 7q 1'q 2'q 3'q 1'q | {0}w~h | -w -h | 4'h. {1}h. | 5q 6q 7q 1'q 2'q 7q | {2}w~h | {2}w~h | -w -h | -w -h"}
FE = {4: "3e 5e 6q. 5e 3q | 3e 5e 6q. 5e 3q | b3e 5e b6q. 5e b3q | b2q 1q -h", 3: "3e 5e 6q 5q | 3h. | b3e 5e b6q 5q | b2q 1q -q | -h.", 3.5: "3e 5e 6q 5e 3q | 3e 5e 6q 5e 3q | b3e 5e b6q 5e b3q | b2q 1q. -q", 6: "3q 5q 6h 5q 3q | -w -h | 3q 5q 6h 5q 3q | -w -h | b3q 5q b6h 5q b3q | -w -h | b2h. 1h. | 1w~h | -w -h | -w -h"}
CH = {n: dict(cold=c, warm=w, juno=j, feed=f) for n, (c, w, j, f) in {4: ('Am | C/G | Dm/F | E7sus4', 'Fmaj7 | C/E | Dm7 G7 | C', 'C | Am7 | F G | C', 'Fmaj7 | C/E | Fm6 | C7b9'), 3: ('Am | C/G | Dm/F | E7sus4 | Am', 'Fmaj7 | C/E | Dm7 | C | C', 'C | Am7 | G | C | C', 'Fmaj7 | Fmaj7 | Fm6 | Db | C7b9'),
  3.5: ('Am | C/G | Dm/F | E7sus4', 'Fmaj7 | C/E | Dm7 | C', 'C | Am7 | G | C', 'Fmaj7 | C/E | Fm6 | C7b9'), 6: ('Am | Am | C/G | C/G | Dm/F | Dm/F | E7sus4 | E7 | Am | Am', 'F | F | C/E | C/E | Dm7 | G7 | C | C | C | C', 'C | Am | G | G | F | G | C | C | C | C', 'F | F | F | F | Fm6 | Fm6 | Db | C7b9 | C7b9 | C7b9')}.items()}
FAKE = ('b5', '#4', "b2'")
def reveals(P, R, tonic, m=4, arp='0 1 2 3 4 5 6 5', grid=.5, lo=50, hi=64, hold=2.5, vel=.8, padr=(65, 84, 3), base=36, junoarp=None):
    """tonic: home, as a sunny (major) key. R: who plays what."""
    r, C, k0, n = 'reveal', CH[m], Key(tonic), SH[m][0].count('|') + 1; up = R.get('up', {})
    for w in ('shadow', 'juno', 'feed'): P.size['reveal:' + w] = n * m
    pr = lambda x: P.prog(tr(C[x], tonic - 60), layer=r, meter=m); kw = dict(layer=r, meter=m, key=k0)
    def bed(q, k, f, a, v=1.0):
        if a: P.arp(R['arp'], q, a, grid=grid, lo=lo, hi=hi, vel=.6 * v, hold=hold, layer=r, k=k, f=f)
        if 'pad' in R: P.pad(R['pad'], q, *padr, .62 * v, layer=r, k=k, f=f)
        P.bass(R['bass'], q, '1.......', base=base, vel=.62 * v, layer=r, k=k, f=f)
    for f, i in (('!warm', 0), ('warm', 1)):
        P.mel(R['shad'], SH[m][i], vel=vel, f=f, k='shadow', arch=0, up=up.get('shad', 0), **kw)
        if 'glow' in R: P.mel(R['glow'], SH[m][i], vel=vel * 1.0, f=f, k='shadow', arch=0, up=up.get('shad', 0) + 12, late=.02, **kw)          # somebody an octave up, so a phone's little speaker can hear it too
        bed(pr('cold' if i == 0 else 'warm'), 'shadow', f, arp)
    for f, t in (('!fake', JU[m].format('5', '4', "1'")), ('fake', JU[m].format(*FAKE))):
        for j, c in enumerate(R['june'] if isinstance(R['june'], (list, tuple)) else [R['june']]): P.mel(c, t, vel=vel * (1 if j == 0 else .7), f=f, k='juno', up=up.get('june', 0), **kw)
    bed(pr('juno'), 'juno', None, junoarp or arp); P.mel(R['feed'], FE[m], vel=vel, k='feed', up=up.get('feed', 0), human=1.6, **kw); bed(pr('feed'), 'feed', None, None)
    if 'tick' in R: P.beat(R['tick'][0], {R['tick'][1]: 'x...............'}, 0, n, layer=r, k='feed', vel=.6, meter=m)
def beg(P, R, tune, chord, bars, m=4, key=None, arp='0 2 1 3 2 1 3 2', grid=.5, lo=50, hi=68, beat=None, last=None, bass='1...5...', vel=.6, padr=(55, 74, 3), hold=1.8, base=36, bgrid=.5, **k):
    """One player leaves at a time: the drums, the pad, the bass, the little fingers, the tune. Then there's one note left."""
    P.size['beg'] = bars * m; q = P.prog(chord, layer='beg', meter=m); kw = dict(layer='beg', meter=m)
    if beat: P.beat(R['kit'], beat, 0, bars, o=.2, vel=.5, **kw)
    if 'pad' in R: P.pad(R['pad'], q, *padr, .55, layer='beg', o=.34)
    P.bass(R['bass'], q, bass, grid=bgrid, base=base, layer='beg', o=.46, vel=.62); P.arp(R['arp'], q, arp, grid=grid, lo=lo, hi=hi, layer='beg', o=.63, vel=.48, hold=hold)
    P.mel(R['feed'], tune, key=key, up=R.get('up', {}).get('feed', 0), o=.80, vel=vel, **kw); P.mel(R['last'], last, key=key, o=1.01, vel=.75, up=R.get('up', {}).get('last', 0), **kw)
def suspicion(P, E, low, high, lowpat='0 0 - 0 0 - 0 1', grid=.5, lowr=(43, 58, 3), highr=(74, 86), step=.25, vel=.55, hv=.32, swell=16):
    """Something under the floorboards and something shivering on top. E: [(chords, only-if)]"""
    for q, f in E:
        P.arp(low, q, lowpat, grid=grid, lo=lowr[0], hi=lowr[1], n=lowr[2], vel=vel, hold=.5, layer='sus', f=f); V = P.voice(q, *highr, 2)
        P.part(high, [[t + i * step, V[j][i % 2], step * .9, hv + .10 * math.sin((t + i * step) / swell * math.pi)] for j, (t, l, x) in enumerate(q) for i in range(int(round(l / step)))], layer='sus', f=f, human=1.6)
