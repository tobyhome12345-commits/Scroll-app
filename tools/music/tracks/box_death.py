"""THE BOX WON'T CLOSE. Music Box, Death Wish. Six to the bar and far too fast. Somebody keeps winding it: every time the ratchet goes, it jumps up a key.
I (8) winding · A (16) D minor, the feed's tune as a mad little dance · B (16) E flat minor, the shadow underneath it all · C (16) E major, Juno, much too sunny ·
D (16) the spring slips: half speed, holes in it · E (16) F minor, the tune chasing itself · F (16) unwinding, back down the stairs to the start."""
from compose import *; from kinds import kinds
SONG = "6h 5q 3q 2q 3q | 5h 3q 2q 1q 2q | 3h 5q 6h. | 5q^ 5q^ 5q^ 5q^ 3q 5q | 6h 5q 3q 2q 3q | 5h 3q 2q 4q 6q | 1'h 6q 5h. | 2q^ 2q^ 2q^ 2q^ 3q 5q"
WILD = "6q 6q 5q 3q 2q 3q | 5q 5q 3q 2q 1q 2q | 3q 3q 5q 6q #6q #7q | 5e^ 5e^ 5q^ 5e^ 5e^ 5q^ 3q 5q | 6q #7q 6q 5q 3q 5q | 5q 6q 5q 3q 4q 6q | 1'q #7q 1'q 6q b6q 5q | 2e^ 2e^ 2q^ 2e^ 2e^ 2q^ 3q 5q"
def build():
    P = Piece('box-death', "The Box Won't Close", Key(62, 'harmonic'), 396, bar=6, swing=0, wet=.36, loose=.75, pulse=3); K = P.key
    P.ch('lead', 'mbox', .46, pan=-.1, rev=.4, soft=3000).ch('top', 'glock', .10, pan=.25, rev=.6).ch('toy', 'toy', .34, pan=.28, rev=.3, soft=1700).ch('whirl', 'kalimba', .22, pan=-.3, rev=.3, soft=1700).ch('piz', 'pizz', .30, pan=.2, rev=.25, soft=900).ch('bass', 'bass', .42, rev=.08, soft=800)
    P.ch('reed', 'reed', .12, pan=-.18, rev=.35, att=.02, lp=2600).ch('hum', 'hum', .30, rev=.55, att=.08).ch('low', 'reed', .20, pan=.05, rev=.4, att=.05, lp=1800).ch('whis', 'whistle', .230, pan=.12, rev=.5, att=.03).ch('bow', 'bowed', .13, pan=.3, rev=.4, att=.06, lp=3600).ch('harp', 'harp', .24, pan=-.35, rev=.4)
    P.ch('kit', 'drums', .58, rev=.18, soft=2600).ch('clock', 'drums', .34, pan=.35, rev=.45).ch('glass', 'glass', .10, pan=-.2, rev=.8, att=.3)
    I = P.section('winding', 8); A = P.section('A', 16); k2, k3, k4 = Key(63, 'harmonic'), Key(64, 'major'), Key(65, 'harmonic'); B = P.section('B', 16, key=k2); C = P.section('C', 16, key=k3); D = P.section('D', 16, key=k4); E = P.section('E', 16, key=k4); F = P.section('F', 16); P.hook = P.B(A)
    pi = P.prog('Dm | Dm | Bb | A7 | Dm | Eb | E7 | A7', I); a1 = 'Dm | A7/C# | F Bb | A7 | Dm | Gm/Bb | Ebmaj7 | A7'; pa = P.prog(a1 + ' | Gm | C7 | F | Bb | Eb | A7 | Dm | Bb7', A)
    pb = P.prog('Ebm | % | Bbm/Db | % | Bmaj7 | % | Bb7 | % | Ebm | % | Gb/Db | % | Abm | F7 | Ebm | B7', B); pc_ = P.prog('E | A | E | C#m | F#m | B7 | E | B7sus4 | E | A | E | C#m | F#m | F#m7b5 | Bbm7b5 | C7b9', C)
    pd = P.prog('Fm | % | Db | % | Fm | % | Edim7 | % | Fm | % | Bbm6 | % | Gb | % | C7b9 | %', D); e1 = 'Fm | C7/E | Ab Db | C7 | Fm | Bbm/Db | Gbmaj7 | C7'; pe = P.prog(e1 + ' | ' + e1, E); pf = P.prog('Fm | C7 | E7 | B7 | Ebm | Bb7 | D7 | A7 | Dm | A7 | Bb | F#dim7 | Gm | E7 | A7 | A7', F)

    # ── somebody turns the key ──
    P.beat('clock', {'ratchet': 'x...........|............'}, I, 6, grid=.5, vel=.9); P.mel('lead', "-w -h | -w 3q 5q | 6h. -h. | -w 3q 5q | 6h 5q 3h. | -w 4q 6q | 1'h 6q 5h. | 2q^ 2q^ 2q^ 2q^ 3q 5q", I, vel=.66); P.arp('whirl', pi, '0 - 1 - 2 -', grid=1, lo=50, hi=65, n=3, vel=.42)
    # ── A: the dance ──
    P.mel('lead', SONG, A, vel=.76, g=(0, 6), arch=.2); P.mel('lead', WILD, A, vel=.74, g=(7, 9), arch=.2); P.mel('top', SONG, A, up=12, vel=.62, g=(3, 9))
    ans = "4q 5q 6q 1'q 6q 4q | 3q 4q 5q 7q 5q 3q | 2q 3q 4q 6q 4q 2q | 1q 2q 3q 5q 3q 1q | b2q 4q 6q b2'q 6q 4q | #7,q 2q 5q 7q 5q 2q | 1'q 7q 1'q 5q 4q 3q | 4h. 6q 5q 4q"
    P.mel('toy', ans.replace('#7,', '7,'), A + 8, vel=.76, arch=.2); P.mel('lead', "1'h. 6h. | b7h. 5h. | 6h. 4h. | 5h. 3h. | 4h. b2'h. | 7h. 5h. | 1'h 7q 1'h. | 4'q 2'q b7q 4q 3q 5q", A + 8, vel=.60)
    # ── B: the shadow ──
    sh = "1w~h | 1w~h | b7,w~h | 5,w~h | 6,w~h | 6,w~h | 5,w~h | 4,h. 5,h. | 1w~h | 1w~h | b7,w~h | 3w~h | 4w~h | 4h. 5h. | 1w~h | 1h. 1h."
    P.mel('low', sh, B, key=k2, vel=.70, arch=0); P.mel('hum', sh, B, key=k2, vel=.72, arch=0, g=(2, 9)); P.mel('bow', "3w~h | 3w~h | b7w~h | 5w~h | 3w~h | 1w~h | 7w~h | 7w~h | 3w~h | 3w~h | b7w~h | 5w~h | 6w~h | 4w~h | 3w~h | 6w~h", B, key=k2, vel=.62, f='warm', arch=0)
    P.arp('lead', pb, '0 1 2 3 2 1 0 2 1 3 2 3', grid=1, lo=70, hi=88, n=4, vel=.56, hold=1.4); P.mel('toy', "-w -h | -w 3q 5q | 6h 5q 3h. | -w -h | -w -h | -w 3q 5q | 6h 5q 3h. | 2q^ 2q^ 2q^ 2h. | -w -h | -w 3q 5q | 6h 5q 3h. | -w -h | -w 4q 6q | 1'h 6q 5h. | -w -h | 2q^ 2q^ 2q^ 2q^ 3q 5q", B, key=k2, vel=.62)
    # ── C: Juno, too bright to look at ──
    jn = "5'h. 5h. | 6q 7q 1'q 2'q 3'q 1'q | 5w~h | -h. 5q 6q 7q | 4'h. 4h. | 5q 6q 7q 1'q 2'q 7q | 3'w~h | 2'q 1'q 7q 6q 5q 4q | 5'h. 5h. | 6q 7q 1'q 2'q 3'q 5'q | 1''w~h | 7'q 6'q 5'q 4'q 3'q 2'q | 4'h. 4h. | 5q 6q 7q 1'q 2'q 4'q | b4'h. b2'h. | b7q b2'q b7q 5q b4q 5q"
    fk = jn.replace("5'h. 5h.", "5'h. b5h.").replace("4'h. 4h.", "4'h. #4h."); P.mel('uke' if 'uke' in P.idx else 'toy', jn, C, key=k3, vel=.62, f='!fake'); P.mel('toy', fk, C, key=k3, vel=.62, f='fake'); P.mel('whis', jn, C, key=k3, vel=.72, f='!fake', g=(2, 9)); P.mel('whis', fk, C, key=k3, vel=.72, f='fake', g=(2, 9))
    P.arp('lead', pc_, '(02) - 1 (13) - 2', grid=1, lo=71, hi=88, n=4, vel=.46)
    # ── D: the spring slips ──
    P.mel('lead', "3h. 5h. | 6w~h | 5h. 3h. | -w -h | 2h. 3h. | 5w~h | 3h. 2h. | -w -h | 1h. 2h. | 3w~h | 5h. 6h. | -w -h | b2h. 4h. | 6h. 5h. | 2h. 2h. | 2w -h", D, key=k4, vel=.62, human=2.2); P.mel('top', "-w -h | -w 6'q 5'q | 3'w~h | -w -h | -w -h | -w 5'q 3'q | 2'w~h | -w -h | -w -h | -w 3'q 5'q | 6'w~h | -w -h | -w -h | -w -h | 5'h. 4'h. | b2'w -h", D, key=k4, vel=.66, human=2)
    P.pad('glass', pd, 60, 80, 3, .75); P.mel('hum', "1w~h | 1w~h | 6,w~h | 6,w~h | 5,w~h | 5,w~h | 5,w~h | 5,w~h | 1w~h | 1w~h | 4w~h | 4w~h | b2w~h | b2w~h | 5,w~h | 5,w~h", D, key=k4, vel=.6, g=(1, 9), arch=0)
    # ── E: chasing itself. One bar behind, and it can't catch up ──
    P.mel('lead', SONG + ' | ' + SONG, E, key=k4, vel=.80, arch=.15, g=(0, 6)); P.mel('lead', WILD + ' | ' + WILD, E, key=k4, vel=.78, arch=.15, g=(7, 9)); late = "-w -h | " + SONG + ' | ' + SONG.rsplit('|', 1)[0].rstrip(' |')
    P.mel('toy', late, E, key=k4, up=-12, vel=.62, arch=.15); P.mel('top', SONG, E + 8, key=k4, up=12, vel=.85)
    P.mel('bow', "1'w~h | 7w~h | 1'h. 6h. | 5w~h | 1'w~h | 4'w~h | b2'w~h | 7w~h | 1'w~h | 7w~h | 1'h. 6h. | 7w~h | 1'w~h | 4'w~h | b2'w~h | 7h. 2'h.", E, key=k4, vel=.62, g=(3, 9), arch=0)
    # ── F: down the stairs ──
    cell = "6h 5q 3q 2q 3q"; tail = "5q^ 5q^ 5q^ 5h."
    for i, k in enumerate((65, 64, 63, 62)): P.mel('lead' if i % 2 == 0 else 'toy', cell + ' | ' + tail, F + i * 2, key=Key(k, 'harmonic'), vel=.76 - i * .02); P.mel('top', "-w -h | -h. 5q 3q 2q", F + i * 2, key=Key(k, 'harmonic'), up=12, vel=.6, g=(3, 9))
    P.mel('lead', "1'h 7q 1'h 5q | 7h 6q 7h 5q | 6h 5q 6h 4q | #3q 6q 1'q #3'q 1'q 6q | 4'h 2'q 6h 4q | 2q #4q 7q 2'q #4'q 2'q | 5'q^ -q 5q^ -h. | -w 3q 5q", F + 8, vel=.74); P.mel('toy', "3q 5q 1'q 3'q 1'q 5q | 2q 5q 7q 2'q 7q 5q | 1q 4q 6q 1'q 6q 4q | -w -h | 4q 6q 2'q 4'q 2'q 6q | -w -h | -w -h | -w -h", F + 8, vel=.6, g=(2, 9))

    # ── the machinery ──
    for q in (pa, pe): P.arp('whirl', q, '0 1 2 1 2 1', grid=1, lo=52, hi=67, n=3, vel=.50, hold=1.3); P.bass('bass', q, '1..5..', grid=1, vel=.76, hold=.7); P.comp('piz', q, '.xx.xx', grid=1, lo=48, hi=62, n=3, vel=.55, ring=.8); P.comp('reed', q, '.xx.xx', grid=1, lo=55, hi=70, n=3, vel=.62, ring=.7, g=(2, 9))
    P.bass('bass', pb, '1.....1..5..', grid=1, vel=.78, hold=.8); P.comp('piz', pb, '...x..', grid=1, lo=48, hi=62, n=3, vel=.5, ring=.8, g=(1, 9)); P.bass('bass', pc_, '1..5..', grid=1, vel=.72, hold=.6); P.comp('reed', pc_, '.xx.xx', grid=1, lo=56, hi=71, n=3, vel=.66, ring=.6); P.comp('piz', pc_, '.xx.xx', grid=1, lo=48, hi=62, n=3, vel=.5, ring=.7, g=(3, 9))
    P.bass('bass', pd, '1...........', grid=1, vel=.62); P.bass('bass', pf, '1..8..', grid=1, vel=.74, hold=.65); P.arp('whirl', pf, '2 1 0 2 1 0', grid=1, lo=52, hi=67, n=3, vel=.46, hold=1.2); P.comp('piz', pf, '.xx.xx', grid=1, lo=48, hi=62, n=3, vel=.5, ring=.7, g=(1, 9)); P.bass('bass', pi, '1.....', grid=1, vel=.6)
    P.arp('harp', pe, '0 1 2 3 4 5 6 5 4 3 2 1', grid=.5, lo=50, hi=64, n=4, vel=.42, hold=2, g=(5, 9)); P.arp('harp', pa, '0 1 2 3 4 5 6 5 4 3 2 1', grid=.5, lo=50, hi=64, n=4, vel=.36, hold=2, g=(7, 9))

    # ── a cardboard drum kit, galloping ──
    go = {'kick': 'x.....x.....', 'shake': 'o.o.x.o.o.x.', 'knock': '....o.....o.'}
    P.beat('kit', {'kick': 'x...........', 'shake': '..o.o...o.o.'}, A, 16, grid=.5, vel=.5, g=(0, 1)); P.beat('kit', {'kick': 'x.....x.....', 'snap': '......x.....', 'shake': 'o.oox.o.oox.', 'knock': '....o......o'}, A, 16, grid=.5, vel=.56, g=(2, 9))
    P.beat('kit', {'boom': 'x...........|............', 'shake': 'o.o.o.o.o.o.', 'tick': 'x..x..x..x..'}, B, 16, grid=.5, vel=.50, g=(0, 9)); P.beat('kit', {'drum': '......x..x..|......x.xxx.'}, B, 16, grid=.5, vel=.5, g=(4, 9))
    P.beat('kit', {'kick': 'x.....x.....', 'clap': '......x.....', 'shake': 'xoxoxoxoxoxo'}, C, 16, grid=.5, vel=.50, g=(1, 9)); P.beat('kit', go, C, 16, grid=.5, vel=.42, g=(0, 0))
    P.beat('clock', {'tick': 'x.....o.....', 'tock': '......x.....'}, D, 15, grid=.5, vel=.62); P.beat('kit', {'boom': 'x...........|............|............|............'}, D, 16, grid=.5, vel=.6); P.beat('clock', {'ratchet': 'x...........'}, D + 15, 1, grid=.5, vel=1)
    P.beat('kit', {'kick': 'x..x..x.....', 'snap': '......X.....', 'shake': 'xoxoxoxoxoxo', 'drum': '..........xx', 'clap': '......x.....'}, E, 16, grid=.5, vel=.60, g=(2, 9)); P.beat('kit', {'kick': 'x.....x.....', 'snap': '......x.....', 'shake': 'o.o.o.o.o.o.'}, E, 16, grid=.5, vel=.55, g=(0, 1))
    P.beat('kit', {'kick': 'x.....x.....', 'snap': '......x.....', 'shake': 'o.oxo.o.oxo.'}, F, 14, grid=.5, vel=.55, g=(1, 9)); P.beat('clock', {'ratchet': '............|............|............|x...........'}, A + 12, 4, grid=.5, vel=.95); P.beat('clock', {'ratchet': '............|............|............|x...........'}, B + 12, 4, grid=.5, vel=.95); P.beat('kit', {'boom': 'x...........'}, C, 1, grid=.5, vel=.7); P.beat('kit', {'boom': 'x...........'}, E, 1, grid=.5, vel=.8)

    # ── SUSPICION ──
    for q in (pi, pa, pb, pc_, pd, pe, pf):
        V = P.voice(q, 76, 88, 2); P.part('bow', [[t + i, V[j][i % 2], .9, .36 + .12 * math.sin(i / 6 * math.pi)] for j, (t, l, x) in enumerate(q) for i in range(int(l))], layer='sus', human=1.6); P.arp('piz', q, '0 - 0 0 - 1', grid=1, lo=40, hi=54, n=3, vel=.62, hold=.6, layer='sus')
    P.beat('kit', {'boom': 'x....o......', 'tick': 'x.x.x.x.x.x.'}, 0, len(P.bars), grid=.5, vel=.55, layer='sus')

    # ── PANIC: no melody left, only "more" ──
    p = P.prog('Dm | Dm | Ab7 | Ab7 | Dm | Dm | Eb | A7 | Dm | F#dim7 | Gm | Eb | Bb7 | A7 | Ab7 | A7', layer='panic'); P.size['panic'] = 96
    P.arp('lead', p, '3 2 1 0 1 2 3 4 3 2 1 2', grid=.5, lo=67, hi=82, n=4, vel=.52, hold=1.2, layer='panic', k='!freeze sleepy'); P.bass('bass', p, '1..1.a', grid=1, vel=.85, hold=.6, layer='panic', k='!freeze sleepy'); P.comp('reed', p, 'x.xx.x', grid=1, lo=55, hi=70, n=4, vel=.75, ring=.7, layer='panic', k='!freeze sleepy'); P.pad('bow', p, 64, 82, 3, .60, layer='panic')
    P.mel('toy', "3q 5q 6h 5q 3q | 3q 5q 6h 5q 3q | #4q 6q b1'h 6q #4q | #4q 6q b1'h 6q #4q | 3q 5q 6h 5q 3q | 3q 5q 1'h 6q 5q | 4q 6q b2'h 6q 4q | 5e^ 5e^ 5q^ 5e^ 5e^ 5q^ 5q^ 5q^ | 3q 5q 6h 5q 3q | #3q 6q 1'h 6q #3q | 4q 6q 1'h 6q 4q | 4q 6q b2'h 1'q 6q | 4q 6q 2'h 6q 4q | 5q 7q 2'h 7q 5q | #4q 6q b1'h 6q #4q | 5e^ 5e^ 5q^ 5e^ 5e^ 5q^ 5q^ 5q^", layer='panic', vel=.86, arch=.1, k='!freeze sleepy')
    P.arp('lead', p, '3 - - - 2 - - - 1 - - -', grid=1, lo=62, hi=80, n=4, vel=.52, hold=4, layer='panic', k='sleepy', human=2); P.bass('bass', p, '1.....', grid=1, vel=.5, layer='panic', k='sleepy'); P.pad('glass', p, 74, 91, 2, .7, layer='panic', k='freeze')
    P.mel('hum', "1w~h | 1w~h | b5w~h | b5w~h | 1w~h | 1w~h | b2w~h | 7,w~h | 1w~h | #3w~h | 4w~h | b2w~h | 6,w~h | 5,w~h | b5w~h | 5w~h", layer='panic', vel=.75, arch=0)
    kinds(P, 'kit', dict(low=('kick', 1.1), mid=('drum', .85), crack=('snap', .9), tick=('tick', .7), tock=('tock', .8), shake=('shake', .75), sweep=('zip', .9)), bar=6, six=True, bars=16, vel=.66)

    # ── REVEALS ──
    r = 'reveal'; P.size.update({'reveal:shadow': 72, 'reveal:juno': 72, 'reveal:feed': 72, 'beg': 72}); two = lambda x: ' | '.join(f'{b} | %' if ' ' not in b.strip() else b for b in x.split(' | '))
    n2 = "1w~h | 1w~h | b7,w~h | 5,w~h | 6,w~h | 6,w~h | 5,w~h | 4,w~h | 1w~h | 1w~h | 1w~h | -w -h"; nw = "1w~h | 1w~h | b7w~h | 5w~h | 6w~h | 6w~h | 5w~h | 3w~h | 5w~h | 5w~h | 4w~h | -w -h"
    for Q, f, s_, up in (('Dm | F/C | Bb | A7 | Dm | Dm', '!warm', n2, 0), ('Bb | F/A | Gm7 | F | Bb | F', 'warm', nw, 0)): q = P.prog(two(Q), layer=r); P.mel('hum', s_, layer=r, vel=.85, f=f, k='shadow', arch=0); P.mel('low', s_, layer=r, vel=.62, f=f, k='shadow', arch=0, up=12, late=.02); P.arp('harp', q, '0 1 2 3 4 5', grid=1, lo=48, hi=62, vel=.6, hold=3, layer=r, f=f, k='shadow'); P.pad('glass', q, 65, 82, 3, .8, layer=r, f=f, k='shadow'); P.bass('bass', q, '1.....', grid=1, layer=r, f=f, k='shadow')
    q = P.prog('F | F | C | Am | Bb | C7 | F | F | F | Bb | C7 | F', layer=r); fk2 = "5'h. {}h. | 6q 7q 1'q 2'q 3'q 1'q | 5w~h | -w -h | 4'h. {}h. | 5q 6q 7q 1'q 2'q 7q | {}w~h | -w -h | 5'h. {}h. | 6q 7q 1'q 2'q 3'q 5'q | {}w~h | -w -h"
    for f, t in (('!fake', fk2.format('5', '4', "3'", '5', "1''")), ('fake', fk2.format('b5', '#4', "b3'", 'b5', "b2''"))): P.mel('whis', t, layer=r, key=Key(65), vel=.85, f=f, k='juno'); P.mel('toy', t, layer=r, key=Key(65), vel=.6, f=f, k='juno')
    P.arp('whirl', q, '0 1 2 3 2 1', grid=1, lo=53, hi=69, vel=.6, hold=1.4, layer=r, k='juno'); P.bass('bass', q, '1..5..', grid=1, layer=r, k='juno')
    q = P.prog('Dm | Dm | Db7 | Db7 | C7 | C7 | B7 | B7 | Bb | A7 | A7 | A7', layer=r); P.mel('lead', "3q 5q 6h 5q 3q | -w -h | b3q b5q b6h b5q b3q | -w -h | 2q #4q #5h #4q 2q | -w -h | b2q 4q 5h 4q b2q | -w -h | 1h. b7,h. | 5,w~h | -w -h | -w -h", layer=r, vel=.8, k='feed'); P.bass('bass', q, '1.....', grid=1, layer=r, k='feed'); P.arp('whirl', q, '0 - - 1 - -', grid=1, lo=50, hi=66, vel=.5, hold=2, layer=r, k='feed'); P.beat('clock', {'ratchet': 'x...........|............'}, 0, 9, grid=.5, layer=r, k='feed', vel=.8, meter=6)

    # ── LETTING GO ──
    g = P.prog('Dm | A7/C# | F Bb | A7 | Dm | Gm/Bb | Ebmaj7 | A7 | Dm | A7/C# | F Bb | A7', layer='beg'); P.beat('kit', {'kick': 'x.....x.....', 'shake': 'o.o.x.o.o.x.'}, 0, 12, grid=.5, layer='beg', o=.2, vel=.55, meter=6); P.comp('reed', g, '.xx.xx', grid=1, lo=55, hi=70, n=3, vel=.6, ring=.7, layer='beg', o=.32); P.bass('bass', g, '1..5..', grid=1, layer='beg', o=.46, vel=.65, hold=.7); P.arp('whirl', g, '0 1 2 1 2 1', grid=1, lo=52, hi=67, n=3, layer='beg', o=.62, vel=.45, hold=1.3)
    P.mel('lead', SONG + ' | ' + ' | '.join(SONG.split(' | ')[:4]), layer='beg', o=.80, vel=.62); P.mel('top', "5'w~h | -w -h | 3'w~h | -w -h | 5'w~h | -w -h | 3'w~h | -w -h | 2'w~h | -w -h | 2'w~h | -w -h", layer='beg', o=1.01, vel=.9)
    P.story(thin=('beat', 'arp')); P.haunt('lead', 'top', 1, up=0, vel=.5)
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], round(d['len'] * 60 / d['bpm'], 1), 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
