"""The title, the act breaks and the three endings. The notes that tell the story are the same whoever's playing; how they're played belongs to each style.
An orchestra is a dict: roles {role: (instrument, loudness, octaves up, mix…)}, the keys, speeds and patterns it likes."""
import re, tunes
from compose import *
def tr(text, n):
    """The same chords, n steps up."""
    names = 'C Db D Eb E F Gb G Ab A Bb B'.split(); pc = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
    def one(w):
        m = re.match(r'([A-G][#b]?)([^/]*)(?:/([A-G][#b]?))?$', w)
        return w if not m else names[(pc[m[1]] + n) % 12] + m[2] + ('/' + names[(pc[m[3]] + n) % 12] if m[3] else '')
    return ' '.join(one(w) for w in text.split())
ROLES = 'lead soft shad june arp pad bass high kit clock'.split()
def desk(O, kind, name, once=False, **k):
    bpm, key = O['bpm'][kind], O['key'][kind]; P = Piece(f"{O['style']}-{kind}", name, Key(key), bpm, swing=O.get('swing', 0), once=once, wet=O.get('wet', .5), wow=O.get('wow'), echo=O.get('echo'), loose=O.get('loose', 1.1), **k)
    P.O = O; P.up = {}
    for r in ROLES:
        if r in O['roles']: i, g, up, mix = O['roles'][r]; P.ch(r, i, g, **mix); P.up[r] = up
    P.t = key - 60; P.H = HOME if O['style'] == 'box' else HOME.replace('| G7sus4 | Fmaj7 | C |', '| C/G G7sus4 | Fmaj7 | C |'); return P
def sing(P, role, text, bar, up=0, **k):
    if role in P.up: P.mel(role, text, bar, up=P.up[role] + up, **k)
def under(P, text, bar, style='soft', g=None, f=None, vel=1.0, layer='calm', bass=True, o=None):
    """The accompaniment, in the style's own way: thin, soft, full."""
    O = P.O; q = P.prog(tr(text, P.t), bar, layer=layer); A = O['pat'][style]; k = dict(layer=layer, g=g, f=f, o=o)
    if A.get('arp'): P.arp('arp', q, A['arp'], grid=A.get('grid', .5), lo=O['arp'][0], hi=O['arp'][1], n=O['arp'][2], vel=A.get('vel', .45) * vel, hold=A.get('hold', 1.8), **k)
    if A.get('comp'): P.comp('arp', q, A['comp'], grid=A.get('grid', .5), lo=O['arp'][0], hi=O['arp'][1], n=O['arp'][2], vel=A.get('vel', .45) * vel, strum=A.get('strum', .015), ring=A.get('ring'), **k)
    if A.get('pad') and 'pad' in P.up: P.pad('pad', q, *O['pad'], vel=A['pad'] * vel, **k)
    if A.get('bass') and bass: P.bass('bass', q, A['bass'], base=O.get('base', 36), vel=.6 * vel, **k)
    return q
def alone(P, bar, **k):
    """The tune by itself. (In a music box nothing's ever quite by itself. Everywhere else, the band waits four bars.)"""
    if P.O['style'] == 'box': under(P, P.H, bar, 'thin', **k)
    else: under(P, ' | '.join(P.H.split(' | ')[4:]), bar + 4, 'thin', **k)
def drums(P, bar, bars, which, g=None, f=None, **k):
    if which in P.O['beats']:
        for ch, pats, vel in P.O['beats'][which]: P.beat(ch, pats, bar, bars, vel=vel, g=g, f=f, **k)

BELOW = "6,w | 5,h 3,h | 4,w | 3,h 2,h | 6,w | 5,h 1h | 2w | 1w"
def title(O, name):
    """Intro (4) · the feed's tune, slow and pretty (8) · the shadow comes and stands behind it (8) · the tune again with Juno waving from a long way off (8) · somewhere to breathe (4).
    On the pier, before any of it happened, the same piece is all Juno."""
    P = desk(O, 'title', name); I = P.section('I', 4); A = P.section('A', 8); B = P.section('B', 8); C = P.section('C', 8); D = P.section('D', 4); no, yes = '!pier', 'pier'; own = O.get('front')
    if own: own(P, I, A, B, C, D, no); no = 'never'
    under(P, 'Fmaj7 | Fmaj7 | Am7 | G7sus4', I, 'thin', f=no); sing(P, 'shad', "6w | 5h 3h | -w | -w", I, vel=.42, f=no); sing(P, 'high', "-w | -w | -h 5'q 3'q | 5'h -h", I, vel=.5, f=no); drums(P, I, 4, 'clock', f=no)
    under(P, tunes.UNDER, A, 'soft', f=no); sing(P, 'lead', tunes.feed, A, vel=.70, f=no, arch=.25)
    under(P, 'Am | C/G | Dm/F | E7sus4 E7 | Am | C/G | Dm7 | Am/E', B, 'soft', f=no); sing(P, 'shad', tunes.shadow, B, vel=.62, f=no); sing(P, 'lead', "-h -e 1'e? 7e? 6e? | -h 5q? 3q? | -h -e 6e? 5e? 4e? | -h #5h? | -h -e 1'e? 7e? 6e? | -h 5q? 1'q? | -h -e 4'e? 2'e? 1'e? | 3'q? 1'q? 6h?", B, vel=.58, f=no); drums(P, B, 8, 'clock', f=no)
    under(P, tunes.UNDER, C, 'full', f=no); sing(P, 'lead', tunes.feed, C, vel=.74, f=no, arch=.25); sing(P, 'high', "-w | -h -q 5'q | -w | -h 5'q 5q | -w | -h 3'q 1'q | -w | 4'q 4q -h", C, vel=.52, f=no); sing(P, 'soft', "1'w | 5w | 6w | 5h 4h | 1'w | 5w | 4w | 4h 5h", C, vel=.45, f=no); drums(P, C, 8, 'soft', f=no)
    under(P, 'Fmaj7 | Em7 | Dm7 | G7sus4', D, 'thin', f=no); sing(P, 'lead', "3e 5e 6q. 5e 3q | -w | 1e 2e 4q. 3e 2q | -w", D, vel=.55, f=no); sing(P, 'shad', "-w | 3w | -w | 2h 5,h", D, vel=.4, f=no)
    # On the pier. Nothing's wrong yet.
    j = 'C | Am7 | F | G | C/E | Am7 | Dm7 G7 | C'; under(P, 'C | F/C | C | G7sus4', I, 'soft', f=yes); sing(P, 'june', "-w | -w | -w | -h 5q 5q", I, vel=.5, f=yes)
    for b, v in ((A, .62), (C, .66)): under(P, j, b, 'soft', f=yes); sing(P, 'june', tunes.juno, b, vel=v, f=yes)
    under(P, 'Fmaj7 | C/E | Dm7 | C | Fmaj7 | C/E | Dm7 | G7sus4', B, 'soft', f=yes); sing(P, 'soft', "1'h 6h | 5w | 4h 6h | 5w | 1'h 6h | 5h 1'h | 2'h 1'h | 7w", B, vel=.5, f=yes); sing(P, 'high', "-h 5'q 5q | -w | -h 4'q 4q | -w | -h 5'q 5q | -w | -w | -w", B, vel=.45, f=yes); under(P, 'F | C/E | Dm7 | G7sus4', D, 'thin', f=yes)
    if own: P.parts = [q for q in P.parts if q.get('f') != 'never']
    P.hook = P.B(A); return P

def act(O, name):
    """Turning the page. Four bars and a long last note, different for every act, and each a bit further from home than the last."""
    P = desk(O, 'act', name, once=True); A = P.section('A', O.get('actbars', 5))
    if O.get('page'):
        for n in range(5): O['page'](P, A, n, dict(g=(n * 2, n * 2 + 1)))
        P.size.pop('panic', None); return P
    g = (0, 1); under(P, 'C | Am7 | Dm7 G7 | C | C', A, 'soft', g=g); sing(P, 'lead', "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 4e 6e 1'q 6e 5q 2e | 1h_ -h | -w", A, vel=.7, g=g); drums(P, A, 3, 'soft', g=g)
    g = (2, 3); under(P, 'Fmaj7 | Em7 | Dm7 | G7sus4 | G7sus4', A, 'soft', g=g); sing(P, 'lead', "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e 6q | 5e^ -e 5e^ -h -e | -w", A, vel=.68, g=g); sing(P, 'high', "-w | -w | -w | -h 5'q 3'q | -w", A, vel=.5, g=g)
    g = (4, 5); under(P, 'Am | Am/G | Fmaj7 | E7sus4 | E7', A, 'thin', g=g); sing(P, 'shad', "6w | 5h 3h | 4w | 3w | -w", A, vel=.72, g=g); sing(P, 'lead', "-h -e 1'e? 7e? 6e? | -w | -h -e 6e? 5e? 4e? | -w | #5w?", A, vel=.5, g=g); drums(P, A, 4, 'clock', g=g)
    g = (6, 7); under(P, 'C | Am7 | F | G7sus4 | Bb', A, 'soft', g=g); sing(P, 'june', "5'q 5q 6e 7e 1'e 2'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 1'e | 2'w | -w", A, vel=.68, g=g); sing(P, 'shad', "-w | -w | -w | -w | b7,w", A, vel=.4, g=g)
    g = (8, 9); under(P, 'Fmaj7 | Fm6 | C/G | Abmaj7 | G7sus4', A, 'full', g=g); sing(P, 'lead', "3e 5e 6e 3e 5e 6e 5e 3e | 3e 5e b6e 3e 5e b6e 5e 3e | 3e 5e 3e 5e 3e 5e 3e 5e | b6q^ -q b6q^ -q | 5q^ -h.", A, vel=.72, g=g); sing(P, 'shad', "6,w | b6,w | 5,w | b6,w | 5,w", A, vel=.55, g=g); drums(P, A, 4, 'clock', g=g)
    P.size.pop('panic', None); return P

HOME = 'Fmaj7 | C/E | Dm7 | G7sus4 | Fmaj7 | C | Dm7 | G7sus4 C'
def true(O, name):
    """Everybody's out. The feed's tune, alone, and this time it gets home (8). Then the shadow's under it (8). Then Juno's on top, and all three turn out to have been one piece of music all along (16). Then the sun's up (8)."""
    P = desk(O, 'true', name); S = P.section('alone', 8); T = P.section('two', 8); A = P.section('three', 16); own = O.get('finale'); Z = P.section('after', 8, key=Key(P.key.tonic + 2) if own else None); J2 = tunes.juno
    sing(P, 'lead', tunes.home, S, vel=.66, arch=.35, human=1.8); alone(P, S, vel=.85)
    sing(P, 'lead', tunes.home, T, vel=.70, arch=.3); sing(P, 'shad', tunes.shadow, T, up=-12, vel=.66); under(P, P.H, T, 'soft')
    for i in (0,) if own else (0, 8): sing(P, 'lead', tunes.home, A + i, vel=.72, arch=.25); sing(P, 'shad', tunes.shadow, A + i, up=-12, vel=.70); sing(P, 'june', J2, A + i, vel=.62); under(P, P.H, A + i, 'full')
    drums(P, T + 4, 4, 'soft')
    if own: drums(P, A, 8, 'full'); P.t += 2; own(P, A + 8, Z, dict(key=Key(P.key.tonic + 2))); P.t -= 2; P.hook = P.B(A + 4); return P          # up a step, and every style finishes in its own way
    sing(P, 'soft', "1'w | 5w | 6h 1'h | 2'w | 1'h 6h | 5w | 6w | 5h 3h", A + 8, vel=.45); drums(P, A, 15, 'full'); sing(P, 'high', "5'h 6'h | 5'w | 4'h 3'h | 2'w | 3'h 6'h | 5'w | 4'h 2'h | 2'q 7q 1'h", A + 8, vel=.5)
    under(P, 'Fmaj7 | C/E | Dm7 | C | Fmaj7 | C/E | Dm7 G7sus4 | C', Z, 'thin'); sing(P, 'lead', "3e 5e 6q. 5e 3q | -w | -w | -h 2q 1q | -w | -w | 2q -q 2q -q | 1w_", Z, vel=.55, human=2); sing(P, 'june', "-w | 5'q 5q -h | -w | -w | -w | 5'q 5q -h | -w | -w", Z, vel=.42); sing(P, 'shad', "-w | -w | 6h 5h | 3w | -w | -w | 2'h 7h | 1'w", Z, vel=.46)
    P.hook = P.B(A); return P
def shadow(O, name):
    """The shadow's out, and it has the best tune in the world now it's allowed to be warm. Juno's still in there: her tune starts, twice, and there's nobody to finish it."""
    P = desk(O, 'shadow', name); I = P.section('alone', 8); S = P.section('A', 8); A = P.section('B', 8); B = P.section('far away', 8); Z = P.section('C', 4)
    if O['style'] == 'box': sing(P, 'lead', tunes.home, I, vel=.62, arch=.35, human=1.8); under(P, P.H, I, 'thin', vel=.8)
    else:                                                       # the feed keeps losing its thread. Somebody finishes its sentences.
        sing(P, 'lead', "3e 5e 6q. 5e 3q | -w | 2e 3e 5q. -q. | -w | 1e 2e 3q -h | -w | -h 3e 5e 6q | 5q -q -h", I, vel=.62, human=1.8); sing(P, 'shad', "-w | 6h 5h | -w | 5h 3h | -h 5h | 3h 2h | 6w | 5h 3h", I, vel=.62, human=1.5); under(P, 'Fmaj7 | C/E | Am7 | C/G G7sus4 | Fmaj7 | C/E', I + 2, 'thin', vel=.8)
    under(P, P.H, S, 'soft'); sing(P, 'shad', tunes.shadow, S, vel=.74); sing(P, 'soft', "-w | -h -q 1'q | 1'w | 5h 5h | -w | 1'h 3'h | 4'w | 4'h 3'h", S, vel=.42)
    if O.get('walk'): O['walk'](P, A)
    else: under(P, P.H, A, 'full'); sing(P, 'shad', tunes.shadow, A, vel=.76); sing(P, 'lead', tunes.home, A, up=12, vel=.60); drums(P, A, 7, 'soft')
    under(P, 'Am7 | Fmaj7 | C/G | G7sus4 | Am7 | Fmaj7 | Dm7 | G7sus4' if O['style'] == 'box' else 'Am7 | Fmaj7 | C/G | G7sus4 C/G | Am7 | Am/F | Dm7 | G7sus4', B, 'thin'); sing(P, 'june', "-w | 5'q 5q 6e 7e 1'e 2'e | 3'q 1'q -h | -w | -w | 4'q 4q 5e 6e 7e 1'e | 2'h. -q | -w", B, vel=.36, human=1.6); sing(P, 'shad', "6w | -w | -w | 5h 3h | 6w | -w | -w | 5h 2h", B, vel=.56)
    under(P, 'Fmaj7 | Em7 | Dm7 G7 | Cadd9', Z, 'soft'); sing(P, 'shad', "6w | 5h 3h | 4h 2h | 1w", Z, vel=.62); sing(P, 'high', "-w | -w | -w | -h 5'q -q", Z, vel=.35); P.hook = P.B(S); return P
def juno(O, name):
    """Juno's out and she won't stop running about. Under her the feed's tune has gone quiet and ordinary. And when she stops for breath, there's three notes going down, by themselves."""
    P = desk(O, 'juno', name); I = P.section('alone', 8); S = P.section('A', 8); A = P.section('B', 8); B = P.section('left behind', 8); Z = P.section('C', 4); j = 'C | Am7 | F | G | C/E | Am7 | Dm7 G7 | C'
    if O['style'] == 'box': sing(P, 'lead', tunes.home, I, vel=.62, arch=.35, human=1.8); under(P, P.H, I, 'thin', vel=.8)
    else:                                                       # the feed starts. Juno interrupts. Juno interrupts again. Juno's got it from here.
        sing(P, 'lead', "3e 5e 6q. 5e 3q | 2e 3e 5q -h | 1e 2e 3q. 5e 6q | 5q -h. | 3e 5e 6q -h | -w | -w | -w", I, vel=.62, human=1.8); sing(P, 'june', "-w | -h 3'q 5q | -w | -q 5'q 5q -q | -h 5'q 5q | 5'q 5q 6e 7e 1'e 2'e | 4'q 4q 5e 6e 7e 1'e | 2'h. -q", I, vel=.60, human=1.4); under(P, 'Dm7 | G7sus4 | Am/F | C | Dm7 | G7', I + 2, 'thin', vel=.8)
    under(P, j, S, 'soft'); sing(P, 'june', tunes.juno, S, vel=.72); drums(P, S, 8, 'soft')
    if O.get('race'): O['race'](P, A)
    else: under(P, P.H, A, 'full'); sing(P, 'june', tunes.juno, A, vel=.74); sing(P, 'lead', tunes.home, A, vel=.58); drums(P, A, 7, 'full')
    under(P, 'Am | C/G | Dm/F | E7sus4 E7 | Am | C/G | Fmaj7 | E7sus4', B, 'thin'); sing(P, 'shad', "6w | 5h 3h | 4w | 3w | 6w | 5h 3h | -w | -w", B, vel=.60); sing(P, 'june', "-w | -w | -w | -h 5'q? -q | -w | -w | -h 4'q? -q | -w", B, vel=.36)
    under(P, 'F | C/E | Dm7 G7 | C', Z, 'soft'); sing(P, 'june', "4'q 4q 5e 6e 7e 1'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 2'e | 1'h. -q", Z, vel=.56); P.hook = P.B(S); return P
ALL = dict(title=title, act=act, true=true, shadow=shadow, juno=juno)
def build(O, names):
    for k, n in names.items(): d = ALL[k](O, n).write(); print(f"{d['id']:12} {d['name']:28} {d['len'] * 60 / d['bpm']:.0f} s")
