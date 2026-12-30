"""BATTERY LOW. Chiptune, Hard. D minor, 116. A tango on a handheld that keeps dying: it cuts out in the middle of a word, thinks about it, and carries on from exactly where it stopped.
1 (8) the feed's tune as a tango, all elbows · 2 (10) again, and the power goes three times · 3 (8) running on nothing: the shadow over a slow habanera · 4 (9) Juno, in a hurry, getting shorter and shorter until there's only the low-battery beep · 5 (8) on charge: the first bar of the tune climbing a semitone at a time · 6 (8) full power"""
from compose import *; from kinds import kinds; from scenes import *
def build():
    P = Piece('chip-hard', 'Battery Low', Key(62, 'harmonic'), 116, wet=.20, echo=[.75, .3, .35], loose=.22); F = Key(77); Fl = Key(65)
    P.ch('lead', 'lead', .24, pan=-.08, rev=.18, echo=.15, att=.003, soft=3200).ch('two', 'thin', .16, pan=.51, rev=.25, echo=.2, att=.003, soft=2800).ch('blip', 'blip', .21, pan=-.53, rev=.15, soft=2400).ch('run', 'tiny', .20, pan=.56, rev=.2, echo=.2, soft=2600).ch('bell', 'bell', .24, pan=.22, rev=.35, echo=.2).ch('bass', 'bass', .34, soft=1200)
    P.ch('flute', 'flute', .25, pan=-.13, rev=.55, echo=.2, att=.05).ch('sweet', 'sweet', .20, pan=.13, rev=.2, echo=.15, att=.003).ch('pad', 'pad', .13, rev=.45, att=.12).ch('kit', 'drums', .43, rev=.05, soft=3400).ch('clock', 'drums', .17, pan=.58, rev=.4, echo=.3)
    cut = [4, 4, 4, 4, 4, 3, 4, 4, 4, 4]; fade = [4, 4, 4, 4, 3, 3, 2, 2, 4]; A = P.section('1', 8); A2 = P.section('2', cut); B = P.section('3', 8); J = P.section('4', fade); X = P.section('5', 8); Z = P.section('6', 8); P.hook = P.B(A2)
    ca = P.prog('Dm | C/E | F | D7/F# | Gm | Bb | Em7b5 | A7', A); cx = P.prog('Dm | Ebm | Em | Fm | F#m | Gm | Em7b5 | A7', X); cz = P.prog('Dm | C/E | F | D7/F# | Gm | Bb | Em7b5 | A7', Z); cj = P.prog('F | Dm | Bb | C7 | F | Dm | Bb | C7 | A7', J)
    bc = P.prog('Dm | Am/C | Ebmaj7/Bb | Dm/A A7 | Bbmaj7 | F/A | Em7b5 | Dm/A A7', B); bw = P.prog('Bb | F/A | Gm7 | F C | Bbmaj7 | F/A | Gm7 C7 | F A7', B); lone = P.prog('Dm | Dm | C/E | F | D7/F# | Gm | Gm | Bb | Em7b5 | A7', A2)
    # ── a tango, all elbows ──
    one, two, three = "3e^ 5e^ 6q 6e? 5e^ 3q^", "2e^ 3e^ 5q 5e? 3e^ 2q^", "1e^ 2e^ 3q 3e? 5e^ 6q^"; stab = "5e^ -q 5e^ -q 5q^"; end = "#5e^ -q #5e^ -q 7q^"; six, sev = "4e^ 6e^ 1'q 1'e? 6e^ 4q^", "4e^ 6e^ 7q 7e? 6e^ 4q^"
    t0 = ' | '.join([one, two, three, stab, one, six, sev, end]); n1, n2, n3 = "3e^ 5e^ 6s 6s? 6s? 6s? 6e 5e^ 3s 3s? 3e", "2e^ 3e^ 5s 5s? 5s? 5s? 5e 3e^ 2s 2s? 2e", "1e^ 2e^ 3s 3s? 3s? 3s? 3e 5e^ 6s 6s? 6e"; ns = "5e^ 5s? 5s? 5e^? 5e^ 5s? 5s? 5e^? 5q^"; ne = "#5e^ #5s? #5s? #5e^? #5e^ #5s? #5s? #5e^? 7q^"; n6 = "4e^ 6e^ 1's 1's? 1's? 1's? 1'e 6e^ 4s 4s? 4e"; n7 = "4e^ 6e^ 7s 7s? 7s? 7s? 7e 6e^ 4s 4s? 4e"
    t1 = ' | '.join([n1, n2, n3, ns, n1, n6, n7, ne]); P.mel('lead', t0, A, vel=.78, key=F, human=.6, arch=.1, g=(0, 4)); P.mel('lead', t1, A, vel=.76, key=F, human=.6, arch=.1, g=(5, 9))
    P.mel('bell', "-w | -h -e 4'e? 3'e? 1'e? | -w | -w | -h -e 6'e? 5'e? 4'e? | -w | -h -e 4'e? 2'e? 1'e? | -w", A, vel=.55, key=Fl, g=(1, 9))
    # ── and the power goes ──
    P.mel('lead', f"{one} | 2e^ 3e^ -q -h | -q 5q 5e? 3e^ 2q^ | {three} | {stab} | 3e^ 5e^ 6q 6e^ -e | {one} | {six} | 4e^ 6e^ 7q -h | {end}", A2, vel=.80, key=F, human=.6, arch=.1)
    P.mel('two', "-h 1'q. 6e | 7e^ -e -q -h | -q 7h 7e? -e | 1'h 1'q -q | -w | -h 4'e^ -e | 4'q. 3'e 2'h | 1'h 6h | 6h -h | -w", A2, vel=.58, key=F, up=0, human=.6)
    P.mel('bell', "-w | -h 3'e 3'e -q | -w | -w | -w | -h. | -w | -w | -h 3'e 3'e -q | -w", A2, vel=.72, key=F, human=.4)                    # the low-battery beep
    # ── running on nothing ──
    P.mel('flute', "6w | 5h 3h | 4w | 3h 2h | 6w | 5h 1'h | 2'w | 1'h #5h", B, vel=.78, f='!warm', key=Fl, arch=.1); P.mel('flute', "6w | 5h 3h | 4w | 3h 2h | 6w | 5h 1'h | 2'w | 1'h 2'h", B, vel=.82, f='warm', key=Fl, arch=.1); P.arp('run', bw, '0 1 2 3 2 1 2 1', grid=.5, lo=65, hi=82, vel=.42, hold=1.2, f='warm')
    P.mel('run', "-w | -h -e 5'e? 5'e? -e | -w | -w | -w | -h -e 3'e? 3'e? -e | -w | #5'e? -e #5'e? -e #5's? #5's? #5'e? #5's? #5's? #5'e?", B, vel=.6, f='!warm', key=Fl)
    # ── Juno, running out ──
    ju = "5'q {0}q 6e 7e 1'e 2'e | 3'q 1'q {0}h | 4'q {1}q 5e 6e 7e 1'e | 2'q {0}q {0}s^ {0}s^? {0}s^? {0}s^? {0}q | 5'q {0}q 6e 7e | 3'q 1'q {0}q | 4'q {1}q | 2's^ 2's^? 2's^? 2's^? 2'e^ -e | -w"
    for f, x in (('!fake', ('5', '4')), ('fake', ('b5', '#4'))): P.mel('sweet', ju.format(*x), J, vel=.84, f=f, key=Fl, human=.6); P.mel('two', ju.format(*x), J, up=12, vel=.40, f=f, key=Fl)
    P.mel('bell', "-w | -w | -w | -w | -h. | -h. | -h | -h | -q 3'e 3'e -q 3'e? 3'e?", J, vel=.72, key=F, human=.4)
    # ── on charge ──
    for i in range(6): k = Key(77 - 12 + i); P.mel('lead', (one, one, n1, n1, n1, n1)[i], X + i, vel=.68 + .03 * i, key=k, human=.5, arch=0); P.mel('two', "-e 1'e^ -q 1'e^ -e 7q^" if i < 3 else "1'e^ -e 1'e^ -q 6e^ 7q^", X + i, vel=.5 + .03 * i, key=k, human=.5, arch=0)
    P.mel('lead', "4s 6s 7s 2's 7s 6s 4s 6s 7s 2's 4's 2's 7s 6s 4s 7s | #5e^ -q #5e^ -h", X + 6, vel=.84, key=F, human=.5, arch=0); P.mel('two', "2's 4's 6's 4's 2's 7s 2's 4's 2's 7s 6s 7s 2's 4's 6's 4's | 3'e^ -q 3'e^ -h", X + 6, vel=.55, key=F, human=.5, arch=0)
    # ── full power ──
    P.mel('lead', t1, Z, vel=.84, key=F, human=.5, arch=.1); P.mel('two', "1'q 1'e? 6e 1'q. 6e | 7q 7e? 5e 7q. 5e | 5q 5e? 3e 5q 1'q | 3'e^ -q 3'e^ -q 3'q^ | 4'q 4'e? 2'e 4'q. 2'e | 4'q 4'e? 1'e 4'q. 1'e | 2'q 2'e? 7e 2'q. 7e | 3'e^ -q 3'e^ -q 3'q^", Z, vel=.60, key=F, human=.5)
    P.mel('flute', "6w | 5h 3h | 1'w | 3'w | 2'w | 1'h 6h | 2'w | 3'h #5h", Z, vel=.72, key=Fl, arch=.1, g=(3, 9))
    # ── machinery. When the power goes, it goes for everybody ──
    def kit(sec, bars, vel=.44, **k):
        for i, p in enumerate(bars):
            if p: n = int(round(P.L(sec + i, 1)[0] * 4)); P.beat('kit', {a: x[:n] for a, x in p.items()}, sec + i, 1, vel=vel, **k)
    tan = {'kick': 'x.....x.....x...', 'clank': '....x.......x...'}; roll = {'kick': 'x.....x.....x...', 'clank': '....x...........', 'snare': '............x.xx'}; big = {'kick': 'x.....x...x.x...', 'snare': '....x.......x..x', 'hat': '..x.x.x...x.x.x.'}; hit = {'kick': 'x.....x.....x...', 'snare': 'x.....x.....x...', 'tom': '..xx....xx......'}; dead = {'kick': 'x.x.............', 'zip': '...x............'}; wake = {'kick': '....x.....x.x...', 'snare': '............x.xx', 'clank': '....x...........'}; pol = {'kick': 'x.......x.......', 'snare': '....x.......x...', 'hat': '..x...x...x...x.'}; go = {'kick': 'x...x...x...x...', 'snare': '....x.......x...', 'hat': 'x.x.x.x.x.x.x.x.'}
    kit(A, [tan, tan, tan, hit, tan, tan, roll, hit]); kit(A2, [big, dead, wake, tan, hit, {'kick': 'x.....x.....', 'clank': '....x.......', 'zip': '........x...'}, big, big, {'kick': 'x.....x.........', 'zip': '........x.......'}, hit]); kit(J, [pol, pol, pol, dict(pol, snare='....x...xxxxx...'), pol, pol, pol, {'kick': 'x.......', 'snare': 'xxxxx...', 'zip': '......x.'}, None]); kit(X, [{'kick': 'x...............', 'tick': '....x...x...x...'}, {'kick': 'x.....x.........', 'tick': '....x...x...x...'}, {'kick': 'x.....x.....x...', 'tick': 'x.x.x.x.x.x.x.x.'}, {'kick': 'x...x...x...x...', 'tick': 'x.x.x.x.x.x.x.x.'}, go, go, {'kick': 'x...x...x.x.x.x.', 'snare': 'x...x...x.x.xxxx'}, {'kick': 'x.....x.........', 'snare': 'x.....x.........', 'boom': '........x.......'}], vel=.42); kit(Z, [dict(big, hat='x.x.x.x.x.x.x.x.')] * 3 + [hit] + [dict(big, hat='x.x.x.x.x.x.x.x.')] * 2 + [go, hit], vel=.46)
    P.beat('clock', {'boom': 'x.....x.........|................'}, B, 8, vel=.9); P.beat('clock', {'tick': '........x.......', 'tock': '............x...'}, B, 8, vel=.55); P.beat('clock', {'tick': 'x...x...x...x...'}, J + 8, 1, vel=.6)
    alive = [0, 2, 3, 4, 5, 6, 7, 9]; on = lambda i: [c for c in lone if P.B(A2 + i) - .01 <= c[0] < P.B(A2 + i + 1) - .01]; T3 = 'x..x..x.'
    P.comp('blip', ca, T3, lo=57, hi=74, n=3, vel=.50, ring=.2); P.bass('bass', ca, '1..8..5.', vel=.80, hold=.5)
    for i in alive: P.comp('blip', on(i), {2: '..xx..x.', 5: 'x..x..'}.get(i, T3), lo=57, hi=74, n=3, vel=.52, ring=.2); P.bass('bass', on(i), {2: '..18..5.', 5: '1..8..'}.get(i, '1..8..5.'), vel=.82, hold=.5)
    for i in (1, 8): P.bass('bass', on(i), '11......' if i == 1 else '1..8....', vel=.82, hold=.3); P.comp('blip', on(i), 'xx......' if i == 1 else 'x..x....', lo=57, hi=74, n=3, vel=.52, ring=.2)
    P.bass('bass', bc, '1..5..8.', vel=.60, hold=.8, f='!warm'); P.bass('bass', bw, '1..5..8.', vel=.64, hold=.8, f='warm'); P.pad('pad', bw, 60, 79, 2, .6, f='warm'); P.pad('pad', bc, 57, 74, 2, .5, f='!warm')
    P.bass('bass', cj[:-1], '1.5.', vel=.74, hold=.5); P.comp('blip', cj[:-1], '.x.x', lo=57, hi=74, n=3, vel=.50, ring=.15); P.bass('bass', cx[:6], '1..1..1.', vel=.78, hold=.5); P.bass('bass', cx[6:], '1.1.1.8.1..1....', vel=.82, hold=.4); P.arp('blip', cx[2:6], '0 1 2 1', grid=.25, lo=57, hi=76, n=3, vel=.44, hold=.9); P.pad('pad', cx[:7], 57, 78, 2, .5)
    P.bass('bass', cz, '1.8118.5', vel=.84, hold=.5); P.arp('blip', cz, '0 1 2 0 1 2 0 1 2 0 1 2 0 2 1 2', grid=.25, lo=60, hi=77, n=3, vel=.50, hold=.9); P.pad('pad', cz, 60, 79, 2, .5, g=(3, 9)); P.arp('run', ca, '- - 2 - - 1 - 0', grid=.5, lo=69, hi=86, n=3, vel=.42, hold=.5, g=(3, 9))
    suspicion(P, [(ca, None), (lone, None), (bc, '!warm'), (bw, 'warm'), (cj, None), (cx, None), (cz, None)], 'run', 'run', '0 0 - 0 - 0 -', lowr=(57, 71, 3), vel=.50, step=.25, highr=(81, 93), hv=.20)
    for i, L in enumerate(P.L(0, len(P.bars))): P.beat('kit', {'boom': 'x..o............'[:int(L * 4)], 'tick': 'x.x.x.x.x.x.x.x.'[:int(L * 4)]}, i, 1, vel=.42, layer='sus')
    # ── PANIC ──
    p = P.prog('Dm | Dm | Eb/D | Eb/D | Gm/D | Gm/D | Em7b5 | A7b9', layer='panic'); no = '!freeze sleepy'; P.size['panic'] = 32
    P.arp('blip', p, '0 1 2 0 1 2 1 2', grid=.25, lo=60, hi=77, n=3, vel=.52, hold=.9, layer='panic', k=no); P.arp('run', p, '2 1 0', grid=.25, lo=72, hi=89, n=3, vel=.44, hold=.9, layer='panic', k=no); P.bass('bass', p, '11811811', vel=.88, hold=.5, layer='panic', k=no)
    P.mel('lead', "3e 5e 6e 6s? 6s? 6e 5e 3q | 3e 5e 6e 6s? 6s? 6e 5e 3q | b2e 4e b7e b7s? b7s? b7e 4e b2q | b2e 4e b7e b7s? b7s? b7e 4e b2q | 4e 6e 2'e 2's? 2's? 2'e 6e 4q | 4e 6e 2'e 2's? 2's? 2'e 6e 4q | 4s 6s 7s 6s 4s 6s 7s 6s 4s 6s 7s 6s 4s 6s 7s 6s | #5e^ #5e^ #5e^ #5e^ 7e^ 7e^ 7q!", layer='panic', vel=.78, k=no, human=.5, key=F)
    P.mel('flute', "3h? 5h? | 6w? | 4h? b7h? | b2'w? | 4h? 6h? | 2'w? | 4h? 6h? | #5w?", layer='panic', vel=.60, k='sleepy', key=F); P.pad('pad', p, 55, 74, 2, .6, layer='panic', k='sleepy'); P.bass('bass', p, '1.......', vel=.55, layer='panic', k='sleepy'); P.pad('two', p, 76, 92, 2, .4, layer='panic', k='freeze')
    kinds(P, 'kit', dict(low=('kick', 1), mid=('tom', .8), crack=('snare', .85), tick=('tick', .7), tock=('tock', .8), shake=('hat', .75), sweep=('zip', .8)), bars=8, vel=.58)
    R = dict(shad='flute', june=['sweet', 'bell'], feed='lead', arp='run', pad='pad', bass='bass', tick=('kit', 'tock'), kit='kit', last='bell', up=dict(shad=0, feed=0)); reveals(P, R, 65, 4, arp='0 1 2 3 2 1 2 1', lo=65, hi=82, padr=(58, 77, 2)); R['up'] = dict(feed=0, last=0); R['arp'] = 'blip'
    beg(P, R, "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e 6q | 5e^ -e 5e^ -e 5q -q | 3e 5e 6q. 5e 3q | 4e 6e 1'q. 6e 4q | 4e 6e 7q. 6e 4q | #5e^ -e #5e^ -e 7q -q", 'Dm | Bb | Gm | A7sus4 | Dm | Bb | Em7b5 | A7', 8, key=F, arp='0 1 2 1 0 2 1 2', grid=.25, lo=57, hi=74, hold=.9, beat=dict(big, hat='..o...o...o...o.'), bass='1..8..5.', last="3w | 1w | 6,w | 7,w | 3w | 1w | 6,w | 7,w", padr=(58, 77, 2))
    P.hush(P.where['6'], 2)
    P.story(thin=('beat', 'arp', 'bass', 'comp'), frantic=('two', 'flute')); P.haunt('lead', 'run', 1.5, up=12, vel=.6); P.haunt('flute', 'two', 1.5, up=12, vel=.8, g=(6, 9))
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], round(d['len'] * 60 / d['bpm'], 1), 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
