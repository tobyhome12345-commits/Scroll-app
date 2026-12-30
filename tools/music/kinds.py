"""Every kind of panic has its own rhythm. Written once in plain parts (low, mid, crack, tick, tock, shake, sweep), then each style plays them on its own kit."""
FOUR = dict(
 tug=     dict(low='X.....x.X.......', mid='....x.......x.x.', shake='x.x.x.x.x.x.x.x.'),                    # heave … heave
 loading= dict(tick='x...x...x...x...x...x...x...x.x.xxxxxxxxxxxxxxxx................', low='x...............x...............x.......x.......X...............'),   # stuck at 99%
 notice=  dict(tock='x..x..x...x.x...', tick='....x.......x..x', low='x.......x.......'),                                   # a very polite tapping on the glass
 cute=    dict(low='x.......x.......', shake='....x.......x...', tock='..x...x...x...xx'),                                    # oom-pah, oom-pah
 hands=   dict(crack='x..x..x.x..x..x.x..x..x.xxx.xxx.', low='x.......x.......', mid='..x...x...x...x.'),                      # knock knock knock
 rewind=  dict(sweep='x.......x.......', low='......x.......x.x.....x.......x.', shake='x.xxx.xxx.xxx.xx'),                    # everything the wrong way round
 sleepy=  dict(low='x...............', shake='........x.......', tick='x.....x.....x...'),                                    # half asleep
 chase=   dict(low='x...x...x...x...', crack='....x.......x...', shake='xxxxxxxxxxxxxxxx', mid='.............xxx'),             # run!
 freeze=  dict(tick='x.......', tock='....x...'),                                                                      # don't. move.
 gulls=   dict(mid='x.xx..x.x.xx....', shake='..x...x...x...x.', crack='......x.......xx'),                                   # flap flap
 shake=   dict(shake='x.xxx.xxx.xxx.xx', low='x.....x...x.....', mid='........x.....x.'),
 creep=   dict(low='x.........x.....', tock='....x...........', tick='............x..x'),                                           # one step … then the other
 storm=   dict(low='X..x..X.X..x..X.', mid='....x..x....x.xx', crack='....X.......X...', shake='xxxxxxxxxxxxxxxx', sweep='x...............................'))
# The same ideas in a bar of six (each mark is half a step).
SIX = dict(
 tug=     dict(low='X.....x..x..', mid='...x......xx', shake='x.x.x.x.x.x.'), loading= dict(tick='x.....x.....x.....x.....x.x.x.x.x.x.xxxxxxxxxxxx............', low='x...........x.....x.....X...........'),
 notice=  dict(tock='x..x..x.x...', tick='....x....x..', low='x.....x.....'), cute= dict(low='x.....x.....', shake='..x.x...x.x.', tock='..x.x...x.xx'),
 hands=   dict(crack='x..x..x.x.x.x..x..xxxxxx', low='x.....x.....', mid='..x..x...x..'), rewind= dict(sweep='x.....x.....', low='....x.....x.', shake='x.xx.xx.xx.x'),
 sleepy=  dict(low='x...........', shake='......x.....', tick='x...x...x...'), chase= dict(low='x..x..x..x..', crack='......x.....', shake='xxxxxxxxxxxx', mid='.........xxx'),
 freeze=  dict(tick='x...........', tock='......x.....'), gulls= dict(mid='x.xx..x.xx..', shake='..x...x...x.', crack='.....x.....x'), shake= dict(shake='x.xx.xx.xx.x', low='x....x..x...', mid='......x...x.'),
 creep= dict(low='x.......x...', tock='...x........', tick='.........x.x'),
 storm=   dict(low='X..x..X..x..', mid='....x.....xx', crack='......X.....', shake='xxxxxxxxxxxx', sweep='x.......................'))
def bend(p, bar):       # the same idea, fitted into bars that aren't four beats long
    n = int(round(bar * 4)); out = ''
    for i in range(0, len(p), 16): b = p[i:i + 16]; out += (b + b)[:n] if n > 16 else b[:n]
    return out
def kinds(P, ch, kit, bar=4, vel=.6, layer='panic', bars=8, six=False, **k):
    for kind, pats in (SIX if six else FOUR).items():
        for part, p in pats.items():
            if part in kit: d, v = kit[part]; P.beat(ch, {d: p if six else bend(p, bar)}, grid=.5 if six else .25, bar=0, bars=bars, vel=vel * v, layer=layer, meter=bar, k=kind, **k)
