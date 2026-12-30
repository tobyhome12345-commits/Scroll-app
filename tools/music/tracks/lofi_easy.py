"""STILL IN BED. Lo-fi, Easy. Eb major, 74, swung sixteenths that lean back so far they nearly fall over.
A (8) the feed's tune with all the gaps left in · B (8) up a bit, the tune underneath · A2 (8) the tune on the vibes, a guitar talking back · C (4) the drums stop to look at something · Juno (4)"""
from compose import *; from kinds import kinds; from scenes import *
def build():
    P = Piece('lofi-easy', 'Still in Bed', Key(63), 74, swing=.17, swung=.25, wet=.36, wow=[6, .5], loose=1.5)
    P.ch('ep', 'ep', .42, pan=-.12, rev=.3, soft=1500).ch('lead', 'felt', .46, pan=.06, rev=.42, soft=2000).ch('vib', 'vibes', .416, pan=.22, rev=.5, soft=2200).ch('gtr', 'gtr', .32, pan=.34, rev=.3, soft=1700).ch('bass', 'bass', .46, rev=.06, soft=700)
    P.ch('horn', 'horn', .300, pan=-.2, rev=.6, att=.07).ch('flute', 'flute', .300, pan=.18, rev=.5, att=.05).ch('str', 'strings', .10, pan=-.3, rev=.6, att=.35).ch('warm', 'warm', .16, rev=.4, att=.4).ch('kit', 'drums', .50, rev=.14, soft=2600).ch('dust', 'drums', .16, pan=.1)
    A = P.section('A', 8); B = P.section('B', 8); A2 = P.section('A2', 8); C = P.section('C', 4); J = P.section('J', 4); P.hook = P.B(A2)
    a = 'Ebmaj9 | Dm7b5 G7b9 | Cm9 | Bbm7 Eb9 | Abmaj9 | Gm7 C7b9 | Fm9 | Bb7sus4 Bb7'; pa, pa2 = P.prog(a, A), P.prog(a, A2); pb = P.prog('Abmaj7 | Gm7 | Fm9 | Ebmaj7 | Abmaj7 | G7 | Cm9 | F9', B); pbw = P.prog('Abmaj7 | Eb/G | Fm9 | Ebmaj7 | Abmaj7 | Bb/Ab | Gm7 Cm7 | Fm7 Bb7', B); pc = P.prog('Bmaj7 | Bmaj7 | Bbmaj7 | Bb7sus4', C); pj = P.prog('Ebmaj7 | Cm9 | Fm9 | Bb7sus4', J)
    # ── the tune: three notes and a yawn ──
    lazy = "-e 3s 5s 6h -q | -e 2s 3s 5h -q | -e 1s 2s 3q. 5e 6q | 5e^ -e 5e^ -q. -q | -e 3s 5s 6h -q | -e 2s 3s 5h -q | -e 4s 6s 1'q. 6e 5q | 2e^ -e 2e^ -q. -q"
    more = "-e 3s 5s 6e. 6s? 6q 5e 3e | -e 2s 3s 5e. 5s? 5q 3e 2e | -e 1s 2s 3e. 5s 6e 5e 3q | 5e^ -e 5s^ 5s^? 5e^ -h | -e 3s 5s 6e. 6s? 7e 6e 5e 3e | -e 2s 3s 5e. 5s? 6e 5e 3e 2e | -e 4s 6s 1'e. 1's? 2'e 1'e 6e 5e | 2e^ -e 2s^ 2s^? 2e^ -h"
    late = "3s 5s 3s 5s 6e. 6s? 6s 5s 3e 3s 5s 3e | 2s 3s 2s 3s 5e. 5s? 5s 3s 2e 2s 3s 2e | 1s 2s 1s 2s 3e. 5s 6s 5s 3e 6s 5s 3e | 5s^ 5s^? 5e^ 5s^ 5s^? 5e^ 5e^ 5e^ -q | 3s 5s 3s 5s 6e. 6s? 6s 5s 3e 3s 5s 3e | 2s 3s 2s 3s 5e. 5s? 5s 3s 2e 2s 3s 2e | 4s 6s 4s 6s 1'e. 1's? 1's 6s 5e 6s 5s 4e | 2s^ 2s^? 2e^ 2s^ 2s^? 2e^ 2e^ 2e^ -q"
    for g, t in (((0, 3), lazy), ((4, 7), more), ((8, 9), late)): P.mel('lead', t, A, up=0, vel=.70, g=g, human=1.5, late=.012); P.mel('vib', t, A2, up=12, vel=.62, g=g, human=1.4, late=.01)
    P.mel('lead', "-h -e 5's? 3's? 1'e? 6e? | -w | -h -e 3's? 1's? 5q? | -w | -h -e 5's? 3's? 1'e? 6e? | -w | -h -e 1's? 6s? 4e? 2e? | -h 4'e? 2'e? 7q?", A, vel=.5, g=(2, 9)); P.mel('gtr', "-q. 5s 6s 1'e 5e 3q | -q. 4s 5s 7e 4e 2q | -q. 3s 5s 1'e 5e 3q | -h -e b2'e b7e 5e | -q. 3s 5s 1'e 5e 3q | -q. b7s 5s 3e #1e 3q | -q. 1s 4s 6e 4e 2q | -h 1's 7s 5e 4q", A2, up=-12 + 12, vel=.55, g=(1, 9), human=1.5)
    # ── B: the shadow in the doorway ──
    P.mel('horn', "-e 6q.~h | 5q. 3e~h | 4h.~e -e | 3q. 2e~h | -e 6q.~h | 5q. 1'e~h | 2'h.~e -e | 1'h 6h", B, up=0, vel=.62, f='!warm', arch=.1, human=1.8); P.mel('horn', tunes.shadow.replace("2'w | 1'w", "2'h 1'h | 1'h 2'h"), B, vel=.72, f='warm', arch=.1, human=1.6)
    P.mel('vib', "-h. 1'e? 3'e? | -h. 7e? 2'e? | -h. 1'e? 3'e? | -h. 5'q? | -h. 1'e? 3'e? | -h. #5'q? | -h. 3'e? 2'e? | -h -q #4'q?", B, vel=.5, g=(0, 9), f='!warm'); P.mel('gtr', "1's 5s 3s 5s -q -h | 7s 5s 3s 5s -q -h | 1's 6s 4s 6s -q -h | 7s 5s 3s 5s -q -h | 1's 5s 3s 5s -q -h | 7s 5s 2s 5s -q -h | 5s 3s 7,s 3s -q 5s 3s 1s 3s -q | 6s 4s 1s 4s -q 7s 4s 2s 4s -q", B, vel=.5, f='warm', human=1.4)
    # ── C: a chord from the wrong house ──
    P.mel('ep', "5e? b6e? 1'e? b3'e? -h | 5'e? b3'e? 1'e? b6e? -h | 5e? 6e? 1'e? 3'e? -h | 5'q? 4'q? -h", C, vel=.5, human=1.6); P.mel('lead', "-h -e 3s 5s 6q | -w | -h -e 3s 5s 6q | -h. -e 6s 5s", C, vel=.55, g=(3, 9))
    # ── Juno, on her way past ──
    ju = "5'e. {0}e. 6s 7s 1'e. 3's~q | 1'q {0}h. | 4'e. {1}e. 5s 6s 7e. 2's~q | {2}h. -q"
    for f, x in (('!fake', ('5', '4', "2'")), ('fake', ('b5', '#4', "2'"))): P.mel('flute', ju.format(*x), J, vel=.72, f=f, human=1.4); P.mel('gtr', ju.format(*x), J, vel=.45, f=f, late=.01)
    # ── chords, bass, sleep ──
    for q, g, f in ((pa, (0, 9), None), (pa2, (0, 9), None), (pj, (0, 9), None), (pb, (0, 9), '!warm'), (pbw, (0, 9), 'warm')): P.comp('ep', q, 'x=====.o=.x=====.' if False else 'x======.o==x====', grid=.25, lo=50, hi=71, n=4, vel=.52, strum=.022, g=g, f=f)
    P.comp('ep', pc, 'x=======x=======', grid=.25, lo=50, hi=71, n=4, vel=.46, strum=.05)
    for q, f in ((pa, None), (pa2, None), (pj, None), (pb, '!warm'), (pbw, 'warm')): P.bass('bass', q, '1..1....5.1...a.' if q is not pa else '1......1..5.....', grid=.25, vel=.72, hold=.9, g=(1, 9), f=f)
    P.bass('bass', pa, '1.......', vel=.6, g=(0, 0)); P.bass('bass', pc, '1.......', vel=.6)
    P.pad('warm', pa2, 54, 75, 3, .55, g=(3, 9)); P.pad('str', pa, 67, 84, 2, .5, g=(6, 9)); P.pad('str', pa2, 67, 84, 2, .5, g=(5, 9)); P.pad('str', pbw, 67, 84, 2, .55, f='warm'); P.pad('warm', pb, 54, 75, 3, .55, f='!warm'); P.pad('str', pc, 67, 86, 3, .5); P.mel('str', "3'w | 2'h 7h | 1'w | b7h 5h | 1'h #1'h | 2'h b2'h | 1'w | 4'h 2'h", A2, vel=.6, g=(7, 9), arch=0)
    # ── the kit ──
    bb = {'kick': 'x......o..x.....', 'snare': '....x.......x...', 'hat': 'x.o.x.o.x.o.x.oo'}; b2 = {'kick': 'x..o...o..x..o..', 'snare': '....x..,.,..x...', 'hat': 'x.o.x.o.x.oox.o.'}
    P.beat('kit', {'kick': 'x.........x.....', 'rim': '............x...', 'hat': '..o...o...o...o.'}, A, 8, vel=.42, g=(1, 3), late=.012); P.beat('kit', bb, A, 8, vel=.46, g=(4, 9), late=.012); P.beat('kit', bb, B, 7, vel=.44, g=(2, 9), late=.014); P.beat('kit', {'kick': 'x.........x.....', 'snare': '....x.....o.x.xx', 'hat': 'x.o.x.o.........'}, B + 7, 1, vel=.44, g=(2, 9), late=.012); P.beat('kit', b2, A2, 8, vel=.48, g=(1, 9), late=.014); P.beat('kit', {'rim': '....x.......x...', 'shake': 'o.o.o.o.o.o.o.o.'}, J, 4, vel=.42, late=.01); P.beat('kit', {'kick': 'x.........x.....'}, J, 4, vel=.44, g=(2, 9)); P.beat('kit', {'spin': '............x...'}, C + 3, 1, vel=.42, g=(3, 9)); P.beat('kit', {'boom': 'x...............'}, C, 4, vel=.42, g=(5, 9))
    P.beat('dust', {'dust': 'x...'}, 0, len(P.bars), vel=.5)
    suspicion(P, [(pa, None), (pb, '!warm'), (pbw, 'warm'), (pa2, None), (pc, None), (pj, None)], 'gtr', 'str', '0 - - 0 0 - 1 -', grid=.25, highr=(75, 87), step=.5, hv=.30); P.beat('kit', {'boom': 'x..o............'}, 0, len(P.bars), vel=.46, layer='sus'); P.beat('kit', {'tick': 'x.o.x.o.x.o.x.o.'}, 0, len(P.bars), vel=.28, layer='sus')
    # ── PANIC: it's half past eight ──
    p = P.prog('Cm7 | Abmaj7 | Fm7 | G7b9 | Cm7 | Gb7 | Fm7 | G7', layer='panic'); no = '!freeze sleepy'; P.size['panic'] = 32
    P.comp('ep', p, 'x..x..x.x..x..x.', grid=.25, lo=52, hi=73, n=4, vel=.62, ring=.2, layer='panic', k=no); P.bass('bass', p, '1.11..8.1.11.8a.', grid=.25, vel=.85, hold=.6, layer='panic', k=no); P.arp('gtr', p, '3 2 1 2 0 1 2 1', grid=.25, lo=62, hi=78, vel=.5, hold=1.2, layer='panic', k=no); P.pad('str', p, 67, 86, 3, .6, layer='panic', k=no)
    P.mel('lead', "3's 5's 3's 5's 6'e 5'e 3's 5's 3's 5's 6'e 5'e | 3's 5's 3's 5's 6'e 5'e 3'q 1'q | 4's 6's 4's 6's 1''e 6'e 4's 6's 4's 6's 1''e 6'e | 5's^ 5's^? 5'e^ 5's^ 5's^? 5'e^ #5'e^ 5'e^ 4'e^ 2'e^ | 3's 5's 3's 5's 6'e 5'e 3's 5's 3's 5's 6'e 5'e | b3's 5's b3's 5's b7'e 5'e b3'q b2'q | 4's 6's 4's 6's 1''e 6'e 4'q 2'q | 2's^ 2's^? 2'e^ 2's^ 2's^? 2'e^ 7e^ 2'e^ #5'q!", layer='panic', vel=.68, k=no)
    P.mel('vib', "-e 3's? 5's? 6'h? -q | -w | -e 4's? 6's? 1''h? -q | -w | -e 3's? 5's? 6'h? -q | -w | -e 4's? 6's? 1''h? -q | -w", layer='panic', vel=.55, k='sleepy', human=2); P.pad('warm', p, 54, 75, 3, .6, layer='panic', k='sleepy'); P.bass('bass', p, '1.......', vel=.55, layer='panic', k='sleepy'); P.pad('str', p, 76, 92, 2, .6, layer='panic', k='freeze')
    kinds(P, 'kit', dict(low=('kick', 1), mid=('tom', .8), crack=('snare', .85), tick=('tick', .7), tock=('tock', .8), shake=('hat', .75), sweep=('spin', .8)), bars=8, vel=.62)
    R = dict(shad='horn', june=['flute', 'vib'], feed='lead', arp='gtr', pad='warm', bass='bass', tick=('kit', 'tock'), kit='kit', last='vib', up=dict(shad=-12, last=12)); reveals(P, R, 63, 4, padr=(54, 75, 3)); R['up']['last'] = 0
    beg(P, R, lazy, a, 8, arp='0 2 1 3 2 1 3 2', beat={'kick': 'x.........x.....', 'rim': '....x.......x...', 'hat': 'x.o.x.o.x.o.x.o.'}, bass='1......1..5.....', bgrid=.25, last="3'w | 2'w | 1'w | 5w | 3'w | 2'w | 1'w | 7w", vel=.66)
    P.story(frantic=('lead', 'vib')); P.haunt('lead', 'vib', 1.5, up=0, vel=.6)
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], round(d['len'] * 60 / d['bpm'], 1), 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
