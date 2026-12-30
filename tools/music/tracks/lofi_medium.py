"""TWELVE BARS OF RAIN. Lo-fi, Medium. A slow minor blues in C, with triplets, brushes and a walking bass that keeps looking behind it.
1 (12) the feed's tune, asked three ways: the third time it doesn't like the answer · 2 (12) the shadow takes a chorus on the horn · 3 (12) Juno and the feed, four bars each, both pretending the other isn't there · tag (4) the last line again, and again"""
from compose import *; from kinds import kinds; from scenes import *
def build():
    P = Piece('lofi-medium', 'Twelve Bars of Rain', Key(60, 'dorian'), 80, swing=.1667, wet=.42, wow=[7, .42], loose=1.4); E = Key(63); e = dict(key=E)
    P.ch('ep', 'ep', .42, pan=.18, rev=.35, soft=1500).ch('lead', 'gtr', .44, pan=-.08, rev=.4, soft=1900).ch('felt', 'felt', .40, pan=.1, rev=.45, soft=1900).ch('vib', 'vibes', .30, pan=.28, rev=.55, soft=2200).ch('bass', 'bass', .50, rev=.08, soft=750).ch('horn', 'horn', .330, pan=-.14, rev=.6, att=.07).ch('flute', 'flute', .300, pan=.2, rev=.5, att=.05)
    P.ch('str', 'strings', .10, pan=-.3, rev=.7, att=.4).ch('warm', 'warm', .15, rev=.4, att=.4).ch('kit', 'drums', .46, rev=.2, soft=2600).ch('dust', 'drums', .15).ch('clock', 'drums', .28, pan=.38, rev=.5)
    A = P.section('1', 12); B = P.section('2', 12, key=Key(63)); C = P.section('3', 12); D = P.section('tag', 4); P.hook = P.B(A)
    bl = 'Cm9 | Fm9 | Cm9 | C7b9 | Fm9 | Fm9 | Cm9 | Am7b5 | Dm7b5 | G7b9 | Cm9 | Dm7b5 G7b9'; a, c = P.prog(bl, A), P.prog('Cm9 | Bb6 | Abmaj7 | G7b9 | Fm9 | Fm9 | Cm9 | Ebm7 Ab7 | Dm7b5 | Db7 | Cm9 | Dm7b5 G7b9', C); bc = P.prog(bl, B); bw = P.prog('Abmaj7 | Eb/G | Fm9 | Bb7sus4 | Abmaj7 | Bb/Ab | Gm7 | Cm9 | Fm9 | Bb7 | Ebmaj9 | Dm7b5 G7b9', B); d = P.prog('Dm7b5 | G7b9 | Ab7 | G7sus4 G7', D)
    # ── 1: question, question, bad answer ──
    q1 = "3e 5e 6q. 5e 3q | -w | 2e 3e 5q. 3e 2q | -w | 3e 5e 6q. 5e 3q | -w | 2e 3e 5q. 3e 2q | -w | 4e 6e 1'q. 6e 4q | 3e 5e b6q. 5e 3q | 6e -e 6e -e 6q -q | -w"
    q2 = "3e 5e 6e 6e? 6e 5e 3q | -h -q 3e 5e | 2e 3e 5e 5e? 5e 3e 2q | -h -q 2e 3e | 3e 5e 6e 6e? 1'e 6e 5q | -h -q 3e 5e | 2e 3e 5e 5e? 6e 5e 3q | -w | 4e 6e 1'e 1'e? 2'e 1'e 6q | 3e 5e b6e b6e? 5e 3e b2q | 6e^ 6e^? 6e^ 6e^? 6q -q | -w"
    for g, t in (((0, 4), q1), ((5, 9), q2)): P.mel('lead', t, A, vel=.76, g=g, human=1.4, late=.012, **e)
    P.mel('felt', "-w | -q 5'q3 3'e3 1'q -q | -w | -q 5'q3 b2'e3 b7q -q | -w | -q 6'q3 5'e3 3'q -q | -w | -q 5'q3 #4'e3 2'q -q | -w | -h 2'q3 7e3 #5q | -q 3'e 5'e 1''q -q | -q 2'q3 1'e3 7q #5q", A, vel=.56, human=1.4, **e)
    # ── 2: the horn. First time you hear it you check the door's locked ──
    sh = "6h.~q3 6e3 | 5h 3h | 4h.~q3 3e3 | 3h 2h | 6h.~q3 6e3 | 5h 1'h | 2'h.~q3 1'e3 | 1'h #1'h | 2'h.~q3 1'e3 | 7h 4h | 6h.~q -q".replace("7h 4h | 6h.~q -q", "7h 4h | 6w")
    P.mel('horn', sh + " | -w", B, vel=.66, f='!warm', arch=.12, human=1.6, **e); P.mel('horn', "6h.~q3 6e3 | 5h 3h | 4h.~q3 3e3 | 3h 2h | 6h.~q3 6e3 | 5h 1'h | 2'h.~q3 1'e3 | 1'h 3'h | 4'h.~q3 3'e3 | 2'h 7h | 1'w | -w", B, vel=.74, f='warm', arch=.12, human=1.6, **e)
    P.mel('vib', "-w | -h -q3 3'e3? 1'q? | -w | -h -q3 b2'e3? b7q? | -w | -h -q3 3'e3? 1'q? | -w | -h -q3 #4'e3? 2'q? | -w | -h -q3 #5'e3? 2'q? | -q 5'q3? 3'e3? 1'q? 6q? | -w", B, vel=.55, f='!warm', **e); P.mel('gtr' if False else 'lead', "-q 5'q3? 3'e3? 1'q? -q | -q 5'q3? 3'e3? 7q? -q | -q 6'q3? 4'e3? 1'q? -q | -q 4'q3? 2'e3? 7q? -q | -q 5'q3? 3'e3? 1'q? -q | -q 4'q3? 2'e3? 7q? -q | -q 5'q3? 2'e3? 7q? -q | -q 5'q3? 3'e3? 1'q? -q | -q 6'q3? 4'e3? 1'q? -q | -q 4'q3? 2'e3? 7q? -q | -q 5'q3? 2'e3? 7q? 5q? | -w", B, vel=.5, f='warm', **e)
    P.mel('str', "5'w | 3'w | 5'w | 2'h b2'h | 1'w | 3'w | 2'w | 5'w | 4'w | 2'w | 5'w | 4'h 2'h", B, vel=.6, f='warm', arch=0, **e)
    # ── 3: trading fours ──
    ju = "5'q3 {0}e3 -q 6q3 7e3 1'q3 2'e3 | 3'q 1'q {0}h | 4'q3 {1}e3 -q 5q3 6e3 7q3 1'e3 | 2'h -h"; fe = "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e b6q | 5e^ -e 5e^ -e 5q -q"
    for f, x in (('!fake', ('5', '4')), ('fake', ('b5', '#4'))): P.mel('flute', ju.format(*x), C, vel=.78, f=f, human=1.4, **e); P.mel('flute', "-w | -w | 6'q3 {0}e3 -q 7q3 1'e3 2'q3 3'e3 | -h -q3 5'e3 {1}q".format('6', '5' if f == '!fake' else 'b5'), C + 8, vel=.74, f=f, human=1.4, **e)
    P.mel('lead', fe, C + 4, vel=.74, human=1.4, **e); P.mel('lead', "4e 6e 1'q. 6e 4q | 4e b6e b7q. b6e 4q | -w | 6e^ -e 6e^ -h -e", C + 8, vel=.74, human=1.4, **e); P.mel('felt', "-w | -h 5'q3 b2'e3 b7q | -w | -h 3'q3 1'e3 6q | -w | -w | -w | -w | -w | -w | -w | -w".replace("-w | -h 5'q3 b2'e3 b7q | -w | -h 3'q3 1'e3 6q", "-w | -w | -w | -h 5'q3 #5e3 7q"), C, vel=.55, **e)
    P.mel('lead', "4e 6e 1'q. 6e 4q | 3e 5e b6q. 5e 3q | 3e 5e 3e 5e 3e 5e 3e 5e | 2e^ -e 2e^ -e 7e^ -e 5q", D, vel=.70, **e); P.mel('vib', "4e 6e 1'q. 6e 4q | 3e 5e b6q. 5e 3q | -w | -h 4'q3 2'e3 7q", D, up=12, vel=.5, g=(3, 9), **e)
    # ── the band ──
    wk = [('1.3.5.a.', a, None), ('1.3.5.a.', c, None), ('1.3.5.a.', bc, '!warm'), ('1...5.a.', bw, 'warm')]
    for pt, q, f in wk: P.bass('bass', q, pt, vel=.74, hold=.92, g=(1, 9), f=f)
    P.bass('bass', a, '1...5...', vel=.62, g=(0, 0)); P.bass('bass', c, '1...5...', vel=.62, g=(0, 0)); P.bass('bass', d, '1.3.5.a.', vel=.74)
    for q, f in ((a, None), (c, None), (bc, '!warm'), (bw, 'warm'), (d, None)): P.comp('ep', q, '..x=...x|x=....x=|..x=...x|.x=.x=..'.replace('|', ''), lo=50, hi=71, n=4, vel=.50, strum=.018, f=f)
    P.pad('warm', c, 54, 75, 3, .55, g=(3, 9)); P.pad('str', a, 67, 85, 2, .5, g=(6, 9)); P.pad('str', c, 67, 85, 2, .5, g=(5, 9)); P.pad('str', bc, 67, 85, 2, .42, f='!warm', g=(3, 9)); P.pad('str', d, 67, 85, 3, .5, g=(2, 9))
    # ── brushes (every third triplet), and rain on the window ──
    br = {'brush': 'x..o..', 'hat': '..................'}; ride = {'hat': 'x..x.xx..x.x'}; k = dict(grid=1 / 3)
    P.beat('kit', {'brush': 'o..x..o..x..', 'hat': '...x.....x..'}, A, 12, vel=.44, g=(0, 3), **k); P.beat('kit', {'brush': 'o..x..o..x..', 'hat': 'x..x.xx..x.x', 'kick': 'x.....o....o'}, A, 12, vel=.46, g=(4, 9), **k); P.beat('clock', {'tick': 'x.....', 'tock': '...x..'}, B, 12, vel=.6, f='!warm', **k); P.beat('kit', {'brush': 'o..x..o..x..'}, B, 12, vel=.40, g=(2, 9), **k); P.beat('kit', {'hat': 'x..x.xx..x.x', 'kick': 'x....ox.....'}, B, 12, vel=.42, f='warm', **k); P.beat('kit', {'snare': '...x....,x..', 'hat': 'x..x.xx..x.x', 'kick': 'x....ox....o'}, C, 11, vel=.44, g=(1, 9), **k); P.beat('kit', {'snare': '...x..xxxxxx'}, C + 11, 1, vel=.38, g=(1, 9), **k); P.beat('kit', {'rim': '...x.....x..', 'kick': 'x.....x.....'}, D, 4, vel=.42, **k)
    P.beat('dust', {'dust': 'x...'}, 0, len(P.bars), vel=.55); P.beat('dust', {'brush': 'o...............|................'}, 0, len(P.bars), vel=.4)
    suspicion(P, [(a, None), (bc, '!warm'), (bw, 'warm'), (c, None), (d, None)], 'felt', 'str', '0 - 0 0 - 0 0 - 1 0 - 0', grid=1 / 3, lowr=(43, 57, 3), highr=(74, 86), step=1 / 3, hv=.27); P.beat('kit', {'boom': 'x....o......', 'tick': 'x.xx.xx.xx.x'}, 0, len(P.bars), vel=.46, layer='sus', **k)
    # ── PANIC: double time ──
    p = P.prog('Cm7 | Ab7 | Fm7 | G7b9 | Cm7 | Gb7 | Dm7b5 | G7b9', layer='panic'); no = '!freeze sleepy'; P.size['panic'] = 32
    P.bass('bass', p, '1353583a', vel=.85, hold=.8, layer='panic', k=no); P.comp('ep', p, '..x..x..x..x', grid=1 / 3, lo=52, hi=73, n=4, vel=.62, ring=.18, layer='panic', k=no); P.pad('str', p, 67, 86, 3, .6, layer='panic', k=no)
    P.mel('lead', "3'q3 5'e3 6'q3 5'e3 3'q3 5'e3 6'q3 5'e3 | 3'q3 5'e3 b7'q3 5'e3 3'q3 1'e3 b7q | 4'q3 6'e3 1''q3 6'e3 4'q3 6'e3 1''q3 6'e3 | 5'e3^ 5'e3^ 5'e3^ 5'q^ b6'e3^ b6'e3^ b6'e3^ 5'q^ | 3'q3 5'e3 6'q3 5'e3 3'q3 5'e3 6'q3 5'e3 | b3'q3 5'e3 b7'q3 5'e3 b3'q3 b2'e3 b7q | 4'q3 6'e3 1''q3 6'e3 4'q3 2'e3 7q | 2'e3^ 2'e3^ 2'e3^ 2'q^ 7e3^ 7e3^ 7e3^ #5q!", layer='panic', vel=.80, k=no, swing=0, **e)
    P.mel('vib', "3'q3? 5'e3? 6'h.? | -w | 4'q3? 6'e3? 1''h.? | -w | 3'q3? 5'e3? 6'h.? | -w | 4'q3? 6'e3? 1''h.? | -w", layer='panic', vel=.55, k='sleepy', human=2, **e); P.pad('warm', p, 54, 75, 3, .6, layer='panic', k='sleepy'); P.bass('bass', p, '1.......', vel=.55, layer='panic', k='sleepy'); P.pad('str', p, 76, 92, 2, .6, layer='panic', k='freeze')
    kinds(P, 'kit', dict(low=('kick', 1), mid=('tom', .8), crack=('snare', .85), tick=('tick', .7), tock=('tock', .8), shake=('hat', .75), sweep=('spin', .8)), bars=8, vel=.62)
    R = dict(shad='horn', june=['flute', 'vib'], feed='lead', arp='felt', pad='warm', bass='bass', tick=('kit', 'tock'), kit='kit', last='vib', up=dict(shad=-12)); reveals(P, R, 63, 4, padr=(54, 75, 3))
    beg(P, R, "3e 5e 6q. 5e 3q | -w | 2e 3e 5q. 3e 2q | -w | 4e 6e 1'q. 6e 4q | 2e 3e 4q. 3e 2q | 6e^ -e 6e^ -h -e | -w", 'Cm9 | Fm9 | Cm9 | C7b9 | Dm7b5 | G7b9 | Cm9 | G7sus4', 8, key=E, arp='0 - 1 - 2 - 1 -', beat={'brush': 'o...x...o...x...', 'hat': 'x...x...x...x...'}, bass='1.3.5.a.', last="3'w | -w | 2'w | -w | 1'w | 7w | 6w | -w", vel=.68)
    P.story(frantic=('lead',)); P.haunt('lead', 'vib', 4 / 3, up=12, vel=.6); P.haunt('horn', 'str', 1, up=12, vel=.8, g=(6, 9))
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], round(d['len'] * 60 / d['bpm'], 1), 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
