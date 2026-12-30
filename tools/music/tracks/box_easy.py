"""PAPER BOATS. Music Box, Easy. G major, unhurried, a little swing.
A (8) the feed's tune over a bass that walks downstairs · B (8) the shadow, humming, under a clock · A' (8) the tune again, passed about ·
C (8) Juno skips through · D (4) two chords from somewhere else: the hint that something's off."""
from compose import *; from kinds import kinds
def build():
    P = Piece('box-easy', 'Paper Boats', Key(67), 88, swing=.14, wet=.42, loose=1.1); K = P.key
    P.ch('lead', 'mbox', .50, pan=-.08, rev=.5, soft=2400).ch('top', 'mbox', .16, pan=.15, rev=.7).ch('thumb', 'kalimba', .30, pan=.22, rev=.35, soft=1500).ch('cel', 'celesta', .34, pan=.1, rev=.5, soft=1800).ch('uke', 'uke', .24, pan=-.32, rev=.3, soft=1800)
    P.ch('harp', 'harp', .26, pan=.34, rev=.45, soft=1500).ch('bass', 'bass', .40, rev=.12, soft=700).ch('hum', 'hum', .30, pan=-.12, rev=.6, att=.12).ch('reed', 'reed', .10, pan=.05, rev=.5, att=.25, lp=2200).ch('glass', 'glass', .11, pan=-.3, rev=.8, att=.5).ch('whis', 'whistle', .230, pan=.18, rev=.6, att=.05)
    P.ch('kit', 'drums', .55, rev=.25, soft=2600).ch('clock', 'drums', .30, pan=.4, rev=.5).ch('bow', 'bowed', .12, pan=-.25, rev=.5, att=.2, lp=3000).ch('piz', 'pizz', .34, pan=.2, rev=.3).ch('toy', 'toy', .30, pan=-.15, rev=.4)
    A = P.section('A', 8); B = P.section('B', 8); A2 = P.section("A'", 8); C = P.section('C', 8); D = P.section('D', 4); P.hook = 0
    a = P.prog('G | D/F# | Em7 | Cadd9 | G | D/F# | Cmaj7 | D7sus4 D7', A); a2 = P.prog('Cmaj7 | G/B | Am7 | D7sus4 | Cmaj7 | G | A7 | D7sus4 D7', A2); c = P.prog('G | Em7 | Cadd9 | D | G/B | Em7 | Am7 D7 | G', C); d = P.prog('Ebmaj7 | F6 | Ebmaj7 | D7sus4 D7', D)
    bw = P.prog('Em7 | G/D | Cmaj7 | Bm7 | Em7 | G/B | Am7 | Cadd9 D', B); bc = P.prog('Em | G/D | C | B7 | Em | G/B | Am6 | B7sus4 B7', B)

    # ── the feed's tune. Cute, then needy, then desperate. ──
    for g, t in (((0, 3), tunes.feed), ((4, 7), tunes.needy), ((8, 9), tunes.desperate)):
        P.mel('lead', t, A, vel=.72, g=g, arch=.22); P.mel('top', t, A, up=12, vel=.5, g=g, human=1.4, late=.012)
    # Second time round the celesta has it, and the music box answers in the gaps.
    t2 = "3e 5e 6q. 5e 3e 4e | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e 6e 7e | 5q. 4e 5q -q | 3e 5e 6q. 5e 3e 5e | 2e 3e 5q. 6e 7q | 6e 1'e 3'q. 1'e 6e #5e | 6e -e 1'e -e 2'q -q"
    P.mel('cel', t2, A2, vel=.70, g=(0, 7)); P.mel('cel', tunes.desperate, A2, vel=.72, g=(8, 9))
    P.mel('lead', "-h 7q? 5q? | -h 5'q? 2'q? | -h 5'q? 3'q? | -q 2'e? 1'e? 2'q? -q | -h 7q? 3'q? | -h 5'q? 2'q? | -h -e 5'e? 3'q? | -q 4'q? -q 3'e 2'e", A2, vel=.6, g=(2, 9))

    # ── the shadow. Under everything, humming. It's the chords that change once you know who it is. ──
    P.mel('hum', tunes.shadow, B, vel=.58, f='!warm', arch=.1, human=1.5); P.mel('hum', tunes.shadow.replace("2'w | 1'w", "2'w | 1'h 2'h"), B, vel=.66, f='warm', arch=.1, human=1.5)
    P.mel('glass', "1'w | 7h 5h | 6w | 5w | 1'w | 7h 2'h | 4'w | 3'h 2'h", B, vel=.6, f='warm'); P.mel('hum', "3w | 3h 1h | 6,w | 7,h 5,h | 3w | 3h 5h | 4w | 6h 7h", B, vel=.36, f='warm', g=(4, 9))
    P.mel('lead', "-q 3'q? -e 7e? -q | -q 5'q? -e 2'e? -q | -q 3'q? -e 1'e? -q | -q #2'q? -h | -q 3'q? -e 7e? -q | -q 5'q? -e 2'e? -q | -q 4'q? -e 1'e? -q | -q #2'q? -q 7e? #2'e?", B, vel=.52, f='!warm', g=(0, 9))
    P.mel('lead', "-e 5e? 1'e? 2'e? 3'q? -q | -e 5e? 7e? 2'e? 5'q? -q | -e 3e? 5e? 1'e? 3'q? -q | -e 4e? 6e? 2'e? 4'q? -q | -e 5e? 1'e? 2'e? 3'q? -q | -e 5e? 7e? 2'e? 5'q? -q | -e 4e? 6e? 1'e? 4'q? -q | 3'e? 1'e? 5e? 1'e? 2'e? 6e? 4e? 2e?", B, vel=.62, f='warm')

    # ── Juno, skipping. A bit further off each time, and once you know she's a fake, the low note's wrong. ──
    J = tunes.juno
    P.mel('uke', J, C, vel=.78, g=(0, 1), arch=.1)
    for f, t in (('!fake', J), ('fake', tunes.fake)): P.mel('whis', t, C, vel=.62, g=(2, 9), f=f, human=1.5); P.mel('uke', t, C, up=0, vel=.6, g=(2, 9), f=f)
    P.mel('lead', "-h -e 2'e? 1'e? 7e? | -h 5q? 3q? | -h -e 1'e? 7e? 6e? | -h 4e? 6e? 2'q? | -h -e 2'e? 1'e? 7e? | -h 3'q? 1'q? | -h -e 6e? 4e? 2e? | -q 3e? 5e? 1'q? -q", C, vel=.55)

    # ── two chords from another room ──
    P.mel('lead', "5e? b6e? 1'q.? b6e? 5q? | 4e? 5e? 1'q.? 5e? 4q? | 5e? b6e? 1'q.? 5e? b6q? | 5q? 4q? -h", D, vel=.62, g=(0, 5)); P.mel('lead', "3e 5e 6q. 5e 3q | 3e 5e 6q. 5e 3q | 3e 5e 6e 5e 3e 5e 6e 5e | 2s 2s 2e 2s 2s 2e 2e 2e 2q", D, vel=.62, g=(6, 9), key=K.shift(-4))
    P.pad('glass', d, 62, 80, 3, .62)

    # ── what holds it up ──
    P.arp('thumb', a, '0 2 1 3 2 1 3 2', lo=50, hi=69, vel=.50, hold=1.8); P.arp('thumb', a2, '0 (13) 2 1 3 (12) 2 3', lo=50, hi=69, vel=.48, hold=1.8, g=(0, 9)); P.arp('thumb', c, '0 - (12) 3 - 2 (13) -', lo=50, hi=69, vel=.52, hold=1.5); P.arp('thumb', d, '0 1 2 3 2 1 2 1', lo=52, hi=72, vel=.42, hold=2)
    P.arp('thumb', bc, '0 - 2 - 1 - 2 -', lo=50, hi=67, vel=.44, hold=1.8, f='!warm'); P.arp('thumb', bw, '0 2 1 3 2 3 1 2', lo=50, hi=69, vel=.44, hold=1.8, f='warm')
    for q, p in ((a, '1...5.8.'), (a2, '1..15...'), (c, '1.5.8.5.')): P.bass('bass', q, p, vel=.62, g=(1, 9), hold=.95)
    P.bass('bass', bc, '1.......', vel=.62, f='!warm'); P.bass('bass', bw, '1...5...', vel=.62, f='warm'); P.bass('bass', d, '1.....5.', vel=.56); P.bass('bass', a, '1.......', vel=.55, g=(0, 0)); P.bass('bass', c, '1...5...', vel=.55, g=(0, 0))
    P.comp('uke', a, '..x...xo', lo=57, hi=74, vel=.42, strum=.022, ring=.42, g=(2, 9)); P.comp('uke', a2, '..x.o.xo', lo=57, hi=74, vel=.42, strum=.022, ring=.42, g=(3, 9))
    P.arp('harp', a2, '0 1 2 3 4 5 6 7', grid=.5, lo=48, hi=62, n=4, vel=.40, hold=2, g=(4, 9)); P.arp('harp', bw, '0 1 2 3 4 5 6 5', lo=48, hi=62, vel=.40, hold=2, f='warm')
    for q, f in ((a, None), (a2, None), (bw, 'warm'), (bc, '!warm'), (c, None)): P.pad('reed', q, 55, 71, 3, .55, g=(5, 9), f=f)
    # an inside line that wants something, once the feed does
    P.mel('harp', "5h #5h | 6h 5h | 5h #4h | 5w | 5h #5h | 6h 5h | 3h 6h | 4h 5h", A, up=-12, vel=.62, g=(6, 9)); P.mel('bow', "1'w | 7w | 7h b7h | 6w | 5h #5h | 6w | 6h 5h | 1'h 7h", A, up=0, vel=.5, g=(8, 9))

    # ── paper ──
    P.beat('kit', {'shake': '..o...o...o...oo'}, A, 8, vel=.42, g=(1, 9)); P.beat('kit', {'kick': 'x.........o.....', 'shake': 'o.o.x.o.o.o.x.oo', 'snap': '............,...'}, A2, 8, vel=.44, g=(2, 9)); P.beat('kit', {'kick': 'x.....o.x.......', 'snap': '....o.......o...', 'shake': 'o.o.o.o.o.o.o.o.'}, C, 8, vel=.46, g=(1, 9))
    P.beat('clock', {'tick': 'x.......', 'tock': '....x...'}, B, 8, vel=.62); P.beat('kit', {'brush': '........o.......'}, B, 8, vel=.4, g=(3, 9)); P.beat('kit', {'ratchet': 'o...............|................'}, D, 4, vel=.5); P.beat('kit', {'zip': '................|................|................|........x.......'}, A2, 8, vel=.36, g=(4, 9))
    P.beat('clock', {'tick': 'x...o...x...o...', 'tock': '..o...o...o...o.'}, A, 8, vel=.34, g=(8, 9)); P.beat('kit', {'boom': 'x...............'}, D, 4, vel=.5, g=(6, 9))

    # ── SUSPICION: over the top of whatever's playing ──
    E = [(a, None), (a2, None), (c, None), (d, None), (bw, 'warm'), (bc, '!warm')]
    for q, f in E:
        P.arp('piz', q, '0 0 - 0 0 - 0 1', grid=.5, lo=43, hi=58, n=3, vel=.55, hold=.5, layer='sus', f=f); V = P.voice(q, 74, 86, 2); P.part('bow', [[t + i * .25, V[j][i % 2], .22, .34 + .10 * math.sin(i / 16 * math.pi)] for j, (t, l, x) in enumerate(q) for i in range(int(l * 4))], layer='sus', f=f, human=1.6)
    P.beat('kit', {'boom': 'x..o............', 'tick': 'x.x.x.x.x.x.x.x.'}, 0, len(P.bars), vel=.5, layer='sus')

    # ── PANIC: the same tune, scurrying ──
    m = Key(64, 'minor'); p = P.prog('Em | C | Am | B7 | Em | G | F#m7b5 | B7', layer='panic'); P.size['panic'] = 32
    P.arp('piz', p, '0 1 2 1 0 1 2 1 0 1 2 1 0 2 1 2', grid=.25, lo=50, hi=65, n=3, vel=.62, hold=.8, layer='panic', k='!freeze sleepy'); P.bass('bass', p, '1.158.5a', vel=.75, hold=.6, layer='panic', k='!freeze sleepy'); P.pad('bow', p, 60, 77, 3, .60, layer='panic')
    P.mel('toy', "5e 3e 1'e 5e 6e 5s 6s 5e 3e | 5e 3e 1'e 5e 6e 5s 6s 5q | 4e 1e 6e 4e 5e 4s 5s 4e 1e | #7,e 2e 4e 5e #7e 5e 4e 2e | 5e 3e 1'e 5e 6e 5s 6s 5e 3e | 3'e 2'e 7e 5e 3'e 2'e 7q | 2'e 1'e 7e 6e 4e 6e 1'e 2'e | #7e -e #7e -e #7s #7s #7e #7q", key=m, vel=.70, layer='panic', arch=.1, k='!freeze sleepy')
    P.mel('top', "-q 3's 5's 3''q -e 3'q | -h 3's 5's 1''q. | -q 4's 6's 1''q. -q | -h #7's 2''s #7'q. | -q 3's 5's 3''q -e 3'q | -h 7's 2''s 3''q. | -q 2's 4's 1''q. -q | #7's 2''s #7's 4's #7's 2''s #7's 4's #7'q -q", key=m, vel=.9, layer='panic', k='!freeze sleepy')
    P.mel('lead', "3h? 5h? | 6h.? 5q? | 3w? | -w | 2h? 3h? | 5h.? 3q? | 2w? | -w", key=m, vel=.62, layer='panic', k='sleepy', human=2); P.pad('hum', p, 50, 66, 3, .5, layer='panic', k='sleepy'); P.bass('bass', p, '1.......', vel=.5, layer='panic', k='sleepy'); P.pad('glass', p, 74, 90, 2, .6, layer='panic', k='freeze')
    kinds(P, 'kit', dict(low=('kick', 1), mid=('drum', .8), crack=('snap', .8), tick=('tick', .7), tock=('tock', .8), shake=('shake', .75), sweep=('zip', .9)), vel=.62)

    # ── REVEALS: who was it? ──
    r = 'reveal'; P.size.update({'reveal:shadow': 16, 'reveal:juno': 16, 'reveal:feed': 16, 'beg': 16})
    q = P.prog('Em7 | G/D | Cadd9 | Bm7', layer=r); qw = P.prog('Cmaj7 | G/B | Am7 | G', layer=r)
    for Q, f in ((q, '!warm'), (qw, 'warm')): P.mel('hum', "6w | 5h 3h | 4w | 3h 2h" if f == '!warm' else "6w | 5h 3h | 4h 2h | 1w", layer=r, vel=.8, f=f, k='shadow'); P.arp('harp', Q, '0 1 2 3 4 5 6 5', lo=50, hi=64, vel=.6, hold=2.5, layer=r, f=f, k='shadow'); P.pad('glass', Q, 67, 84, 3, .7, layer=r, f=f, k='shadow'); P.bass('bass', Q, '1.......', layer=r, f=f, k='shadow')
    q = P.prog('G | Em7 | C D | G', layer=r)
    for f, t in (('!fake', "5'q 5q 6e 7e 1'e 2'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 2'e | 1'h. -q"), ('fake', "5'q b5q 6e 7e 1'e 2'e | 3'q 1'q b5h | 4'q #4q 5e 6e 7e 2'e | b2'h. -q")): P.mel('whis', t, layer=r, vel=.8, f=f, k='juno'); P.mel('cel', t, layer=r, vel=.55, f=f, k='juno')
    P.arp('uke', q, '0 1 2 3 1 2 3 2', lo=55, hi=72, vel=.6, hold=1.2, layer=r, k='juno'); P.bass('bass', q, '1...5...', layer=r, k='juno')
    q = P.prog('Ebmaj7 | Cm6 | Am7b5 | D7b9', layer=r); P.mel('lead', "3e 5e 6q. 5e 3q | 3e 5e 6q. 5e 3q | 1e b3e 5q. b3e 1q | b2q 1q -h", layer=r, vel=.8, k='feed', key=K.shift(-4)); P.arp('thumb', q, '0 - 1 - 2 - 3 -', lo=50, hi=67, vel=.55, hold=2, layer=r, k='feed'); P.bass('bass', q, '1.......', layer=r, k='feed'); P.beat('kit', {'ratchet': 'x...............|................'}, 0, 4, layer=r, k='feed', vel=.6)

    # ── LETTING GO: one player leaves at a time, until there's one note left ──
    g = P.prog('G | D/F# | Em7 | Cadd9', layer='beg'); P.beat('kit', {'boom': 'x..o............'}, 0, 4, layer='beg', o=.22, vel=.5); P.bass('bass', g, '1...5...', layer='beg', o=.44, vel=.6); P.arp('thumb', g, '0 2 1 3 2 1 3 2', lo=50, hi=69, layer='beg', o=.62, vel=.5, hold=1.8); P.pad('reed', g, 55, 71, 3, .55, layer='beg', o=.34)
    P.mel('lead', "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e 6q | 5e^ -e 5e^ -e 5q -q", layer='beg', o=.80, vel=.6); P.mel('top', "3'w | 2'w | 1'w | 2'w", layer='beg', o=1.01, vel=.75)
    P.story(thin=())
    return P
if __name__ == '__main__': d = build().write(); print(d['name'], d['len'] * 60 / d['bpm'], 's', sum(len(p['e']) // 4 for p in d['parts']), 'notes')
