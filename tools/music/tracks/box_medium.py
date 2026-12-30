"""WHO'S AT THE WINDOW? Music Box, Medium. A tiptoeing waltz in D dorian: curious (that bright B natural) and uneasy (it keeps slipping to B flat).
A (16) the feed's tune turned into a waltz · B (12) the shadow, holding its breath · A2 (16) the tune on the celesta, the box peeping round the corner · C (16) Juno on the squeezebox, in the sunshine next door · A3 (12) tiptoeing out"""
from compose import *; from kinds import kinds; from scenes import *
def build():
    P = Piece('box-medium', "Who's at the Window?", Key(62, 'dorian'), 138, bar=3, wet=.5, loose=1.0); F = Key(65)
    P.ch('lead', 'mbox', .46, pan=-.1, rev=.5, soft=2400).ch('cel', 'celesta', .36, pan=.15, rev=.5, soft=2000).ch('top', 'glock', .10, pan=.3, rev=.7).ch('thumb', 'kalimba', .32, pan=.22, rev=.35, soft=1600).ch('piz', 'pizz', .36, pan=-.25, rev=.3, soft=1100).ch('bass', 'bass', .42, rev=.12, soft=700)
    P.ch('hum', 'hum', .30, pan=-.1, rev=.6, att=.14).ch('reed', 'reed', .15, pan=.12, rev=.4, att=.05, lp=2600).ch('glass', 'glass', .10, pan=-.3, rev=.8, att=.4).ch('whis', 'whistle', .230, pan=.2, rev=.6, att=.05).ch('harp', 'harp', .26, pan=.35, rev=.5, soft=1500).ch('bow', 'bowed', .12, pan=.3, rev=.5, att=.12, lp=3200).ch('kit', 'drums', .55, rev=.25, soft=2600).ch('clock', 'drums', .32, pan=.35, rev=.5).ch('toy', 'toy', .30, pan=.1, rev=.35)
    A = P.section('A', 16); B = P.section('B', 12); A2 = P.section('A2', 16); C = P.section('C', 16, key=F); A3 = P.section('A3', 12); P.hook = P.B(A)
    a = 'Dm | Dm | G/B | G | Bbmaj7 | G/B | A7sus4 | A7 | Dm | F/C | G/B | Gm/Bb | G | Dm/A | E7b9 | A7sus4'; pa, pa2 = P.prog(a, A), P.prog(a, A2); pb = P.prog('Dm | Am/C | Dm/A | Gm/Bb | Dm/A | Em7b5 | Dm | Am/C | F | C7/E | Bb | Dm/A', B); pbw = P.prog('Bbmaj7 | F/A | Dm7 | Gm7 | F/A | C | Bb | Am7 | Bb | C | F | F/A', B)
    pc = P.prog('F | F/A | Dm7 | C | Bb | C7 | Gm7 | C7sus4 | F | F/A | Dm7 | C | Bb | C7 | F | A7', C); p3 = P.prog('Dm | Dm/C | G/B | Gm/Bb | Dm/A | E7b9 | Gm6 | A7sus4 | Dm | Dm | Em7b5 | A7', A3)
    # ── the tune, on tiptoe ──
    t1 = "3e 5e 6q 5q | 3h. | 2e 3e 5q 3q | 2h. | 1e 2e 3q 5q | 6h 5q | 5q^ 5q^ 5q^ | 5h. | 3e 5e 6q 5q | 3h 6q | 2e 3e 5q 3q | 2h 5q | 4e 6e 1'q 6q | 5h #4q | 2q^ 2q^ 2q^ | 2h."
    t2 = "3e 5e 6e 6e? 5q | 3h 3e? 3e? | 2e 3e 5e 5e? 3q | 2h 2e? 2e? | 1e 2e 3e 3e? 5q | 6e 6e? 6e 5e 3q | 5e^ 5e^? 5q^ 5q^ | 5e^ 5e^? 5q^ -q | 3e 5e 6e 6e? 5q | 3e 5e 6e b7e 6e 5e | 2e 3e 5e 5e? 3q | 2e 3e 5e 6e 5e 3e | 4e 6e 1'e 1'e? 6q | 5e 5e? 5e #4e 5e #4e | 2e^ 2e^? 2q^ 2q^ | 2e^ 2e^? 2q^ -q"
    for g, t in (((0, 4), t1), ((5, 9), t2)):
        P.mel('lead', t, A, up=12, vel=.70, g=g, arch=.2); P.mel('cel', t, A2, up=12, vel=.70, g=g, arch=.2)
    P.mel('top', t1, A, up=24, vel=.5, g=(3, 9), late=.01)
    P.mel('lead', "-h. | -q 6'e? 5'e? 3'q? | -h. | -q 5'e? 3'e? 2'q? | -h. | -q 2'e? 3'e? 5'q? | -h. | 3'e? 2'e? #1'q? -q | -h. | -q 1'e? 3'e? 5'q? | -h. | -q b3'e? 2'e? 1'q? | -h. | -q 3'e? 4'e? 5'q? | -h. | 4'e? 2'e? 1'q? 5q?", A2, up=0, vel=.62)
    P.mel('piz', "-h. | -q 5q 3q | -h. | -q 5q 4q | -h. | -q 3q 1q | -h. | -q 5q #1q | -h. | -q 5q 3q | -h. | -q 5q 4q | -h. | -q 3q 5q | -h. | -q 5q #1q", A, vel=.5, g=(2, 9))
    # ── somebody's standing there ──
    sh = "6h. | 5h. | 3h. | 4h. | 3h. | 2h. | 6h. | 5h. | 1'h. | 2'h. | 1'h. | 1'h."; P.mel('hum', sh, B, key=F, up=-12, vel=.72, arch=0); P.mel('glass', "3'h. | 3'h. | 1'h. | 2'h. | 1'h. | 7h. | 2'h. | 1'h. | 4'h. | 5'h. | 3'h. | 3'h.", B, key=F, vel=.6, f='warm', arch=0)
    P.mel('lead', "-h. | -q 5'e? #5'e? 6'q? | -h. | -h. | -h. | -q 4'e? #4'e? 5'q? | -h. | -q 3'e? 4'e? 5'q? | -h. | -h. | -h. | -q #5'q? 3'q?", B, key=F, vel=.6, f='!warm'); P.mel('lead', "-q 3'q? 5'q? | -q 3'q? 5'q? | -q 1'q? 3'q? | -q 2'q? 4'q? | -q 3'q? 5'q? | -q 2'q? 5'q? | -q 1'q? 4'q? | -q 1'q? 3'q? | -q 4'q? 6'q? | -q 5'q? 7'q? | -q 5'q? 3'q? | -q 1'q? 3'q?", B, key=F, vel=.58, f='warm')
    # ── next door, somebody's having a lovely time ──
    ju = "5'q {0}q 6e 7e | 1'q 2'q 3'q | 1'h {0}q | {0}h. | 4'q {1}q 5e 6e | 7q 1'q 7q | 2'h. | -h. | 5'q {0}q 6e 7e | 1'q 2'q 3'q | 1'h {0}q | {0}h. | 4'q {1}q 5e 6e | 7q 2'q 7q | {2}h. | -h."
    for f, x in (('!fake', ('5', '4', "1'")), ('fake', ('b5', '#4', "1'"))): P.mel('reed', ju.format(*x), C, key=F, vel=.95, f=f); P.mel('whis', ju.format(*x), C + 0, key=F, vel=.5, f=f, g=(4, 9), late=.02)
    P.mel('lead', "-h. | -h 5'e? 3'e? | -h. | 2'e? 3'e? 5'q? -q | -h. | -h 4'e? 5'e? | -h. | 5'e? 4'e? 2'e? 7e? 5q? | -h. | -h 5'e? 3'e? | -h. | 2'e? 3'e? 5'q? -q | -h. | -h 4'e? 2'e? | -h 3'q? | 5'e? 3'e? #1'e? 6e? 5q?", C, key=F, vel=.52)
    # ── and out again, backwards ──
    P.mel('thumb', "3e 5e 6q 5q | 3h 1q | 2e 3e 5q 3q | b3h 2q | 1e 2e 3q 5q | #4h 2q | 4e 5e 6q 4q | 2h 5q | -h. | -h. | -h. | -h.", A3, up=0, vel=.72); P.mel('lead', "-h. | -q 5'q? 3'q? | -h. | -q 4'q? b3'q? | -h. | -q 4'q? 2'q? | -h. | -q 4'q? 2'q? | 3e' 5'e 6'q 5'q | 3'h. | 2'e 4'e b6'q 4'q | #1'h.".replace("3e'", "3'e"), A3, vel=.62); P.mel('hum', "1h. | 7,h. | 6,h. | 5,h. | 5,h. | 2h. | b7,h. | 5,h. | 1h. | 1h. | 2h. | 5,h.", A3, vel=.4, g=(4, 9), arch=0)
    # ── one-two-three ──
    for q, g in ((pa, (0, 9)), (pa2, (0, 9))): P.bass('bass', q, '1..', grid=1, vel=.72, hold=.8, g=g); P.comp('piz', q, '.xx', grid=1, lo=52, hi=66, n=3, vel=.5, ring=.35, g=g)
    P.comp('reed', pa2, '.xx', grid=1, lo=57, hi=71, n=3, vel=.5, ring=.35, g=(3, 9)); P.arp('harp', pa2, '0 1 2 3 4 3', lo=50, hi=64, vel=.42, hold=1.8, g=(4, 9)); P.arp('harp', pa, '0 1 2 3 4 3', lo=50, hi=64, vel=.36, hold=1.8, g=(6, 9))
    for q, f in ((pb, '!warm'), (pbw, 'warm')): P.bass('bass', q, '1..', grid=1, vel=.62, f=f); P.arp('thumb', q, '0 - 1 - 2 -', lo=52, hi=67, n=3, vel=.42, hold=2, f=f)
    P.bass('bass', pc, '1.5', grid=1, vel=.68, hold=.75); P.arp('thumb', pc, '- - (12) - (12) 0', lo=53, hi=69, n=3, vel=.48, hold=1); P.arp('harp', pc, '0 1 2 3 4 3', lo=50, hi=65, vel=.38, hold=1.8, g=(2, 9)); P.bass('bass', p3, '1..', grid=1, vel=.6); P.comp('piz', p3, '.x.', grid=1, lo=52, hi=66, n=3, vel=.45, ring=.3); P.pad('glass', p3, 62, 82, 3, .6)
    P.pad('bow', pa2, 65, 82, 2, .5, g=(8, 9)); P.pad('bow', pa, 65, 82, 2, .5, g=(8, 9))
    # ── paper and clocks ──
    P.beat('kit', {'brush': '....x...x...', 'tick': 'o...........'}, A, 16, vel=.36, g=(1, 9)); P.beat('kit', {'kick': 'x...........', 'brush': '....x...x...', 'shake': 'o.o.o.o.o.o.'}, A2, 16, vel=.42, g=(2, 9)); P.beat('clock', {'tick': 'x...........|............', 'tock': '............|x...........'}, B, 12, vel=.6); P.beat('kit', {'kick': 'x...........', 'clap': '....o...o...', 'shake': 'x.o.x.o.x.o.'}, C, 16, vel=.40, g=(1, 9)); P.beat('clock', {'tick': 'x...o...o...', 'tock': '..o...o...o.'}, A3, 12, vel=.42)
    P.beat('kit', {'knock': '............|....x..x....'}, B + 4, 2, vel=.6); P.beat('kit', {'boom': 'x...........|............|............|............'}, B, 12, vel=.45, g=(5, 9))
    suspicion(P, [(pa, None), (pb, '!warm'), (pbw, 'warm'), (pa2, None), (pc, None), (p3, None)], 'piz', 'bow', '0 - 0 0 - -', step=1 / 3, swell=12); P.beat('kit', {'boom': 'x...o.......', 'tick': 'x.x.x.x.x.x.'}, 0, len(P.bars), vel=.5, layer='sus')
    # ── PANIC: the waltz runs down the stairs ──
    K = P.key; p = P.prog('Dm | Dm | Dm/C | Dm/C | G/B | G/B | Bb | Bb | Gm | Gm | Em7b5 | Em7b5 | A7 | A7 | Bb7 | A7', layer='panic'); P.size['panic'] = 48; no = '!freeze sleepy'
    P.arp('lead', p, '3 2 1 2 1 0', grid=.5, lo=69, hi=84, n=4, vel=.55, hold=1.2, layer='panic', k=no); P.bass('bass', p, '1.51.a', grid=.5, vel=.85, hold=.7, layer='panic', k=no); P.comp('piz', p, 'x.xx.x', grid=.5, lo=50, hi=64, n=3, vel=.55, ring=.2, layer='panic', k=no); P.pad('bow', p, 62, 81, 3, .6, layer='panic', k=no)
    P.mel('toy', "3'e 5'e 6'e 5'e 3'q | 3'e 5'e 6'e 5'e 3'q | 3'e 5'e b7'e 5'e 3'q | 3'e 5'e b7'e 5'e 3'q | 2'e 4'e 6'e 4'e 2'q | 2'e 4'e 6'e 5'e 4'q | 3'e b6'e 1''e b6'e 3'q | 3'e b6'e 1''e b6'e 5'q | 4'e b6'e 1''e b6'e 4'q | 4'e b6'e 1''e b6'e 4'q | 2'e 4'e b6'e 4'e 2'q | 2'e 4'e b6'e b7'e b6'q | 5'e^ 5'e^ 5'e^ 5'e^ 5'q | 5'e^ 5'e^ 5'e^ 5'e^ #1'q | b6'e 1''e b6'e 4'e b6'q | 5'e^ 5'e^ 5'e^ 5'e^ 5'q!", layer='panic', vel=.72, k=no)
    P.mel('lead', "3'h? 5'q? | 6'h? 5'q? | 3'h.? | -h. | 2'h? 4'q? | 5'h? 4'q? | 3'h.? | -h. | 4'h? 5'q? | b6'h? 5'q? | 4'h.? | -h. | 2'h? 5'q? | 3'h? 2'q? | #1'h.? | -h.", layer='panic', vel=.6, k='sleepy', human=2); P.pad('hum', p, 50, 66, 3, .5, layer='panic', k='sleepy'); P.bass('bass', p, '1.....', vel=.5, layer='panic', k='sleepy'); P.pad('glass', p, 74, 92, 2, .6, layer='panic', k='freeze')
    kinds(P, 'kit', dict(low=('kick', 1), mid=('drum', .8), crack=('snap', .8), tick=('tick', .7), tock=('tock', .8), shake=('shake', .75), sweep=('zip', .9)), bar=6, six=True, bars=8, vel=.62)
    R = dict(shad='hum', glow='reed', june=['whis', 'cel'], feed='lead', arp='harp', pad='glass', bass='bass', tick=('kit', 'ratchet'), kit='kit', last='top', up=dict(shad=-12, feed=0, last=0)); reveals(P, R, 65, 3, arp='0 1 2 3 4 3'); R['up'] = dict(feed=12, last=12); R['pad'] = 'reed'
    beg(P, R, ' | '.join(t1.split(' | ')[:8]), ' | '.join(a.split(' | ')[:8]), 8, 3, arp='0 - 1 - 2 -', beat={'kick': 'x...........', 'brush': '....x...x...'}, bass='1.....', last="3'h. | 3'h. | 2'h. | 2'h. | 1'h. | 6h. | 5h. | 5h.")
    P.story(thin=('beat', 'arp'), frantic=('lead',)); P.haunt('lead', 'cel', 1.5, up=0, vel=.55)
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], round(d['len'] * 60 / d['bpm'], 1), 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
