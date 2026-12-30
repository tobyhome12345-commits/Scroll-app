"""The winners: each on its own, then all three at once. Also hunts for clashes."""
import sys, subprocess; from contest import *
def third(ev): return ev
if __name__ == '__main__':
    kit = Kit('box'); ir, _ = sf.read('../../www/audio/box-room.ogg'); bpm = 96; F = line(tunes.feed, K, up=12)[0]; S = line(tunes.shadow, K)[0]; J = line(tunes.juno, K, up=12)[0]
    # In the endings the feed finally finishes its sentence.
    home = [e for e in F if e[0] < 28] + [[28, 74, .5, .7], [29, 74, .5, .7], [30, 72, 2, .8]]; bad = []
    for A, B, n in ((home, J, 'feed/juno'), (home, S, 'feed/shadow'), (J, S, 'juno/shadow')):
        for a in A:
            for b in B:
                o = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
                if o >= .45 and abs(a[1] - b[1]) % 12 in (1, 11): bad.append((n, 'bar', int(max(a[0], b[0]) // 4) + 1, a[1], b[1], round(o, 2)))
    print('clashes that last:', len(bad), bad[:12])
    def back(ch, full=1):
        P = []; prev = None
        for t, l, c in chords(ch)[0]:
            prev = near(c.pcs, prev, 52, 69, 4); P += [('harp', [[t + i * .5, prev[[0, 2, 1, 3, 2, 1, 3, 2][i]], 1, .5] for i in range(8)], .2), ('reed', [[t, m, 3.9, .5] for m in prev[:3]], .05 * full), ('bass', [[t, 36 + c.bass if c.bass < 5 else 24 + c.bass, 1.9, .7], [t + 2, 36 + c.bass if c.bass < 5 else 24 + c.bass, 1.8, .5]], .30)]
        return P
    W = tunes.UNDER.rsplit('|', 1)[0] + '| G7sus4 C'; sh = [('hum', S, .5), ('hum', [[e[0], e[1] - 12, e[2], e[3]] for e in S], .3)]; ju = [('whistle', J, .34), ('uke', [[e[0], e[1] - 12, e[2], e[3]] for e in J], .3)]
    bits = [[('mbox', F, .5)] + back(tunes.UNDER, 0), sh + back('Am | C/G | Dm | E7 | Am | Am/C | Dm | Am', 0), ju + back(tunes.UNDER, 0), [('mbox', home, .42), ('celesta', [[e[0], e[1], e[2], e[3]] for e in home], .2)] + [(a, b, g * .8) for a, b, g in sh] + [(a, b, g * .8) for a, b, g in ju] + back(W)]; Z = []
    for P in bits:
        X = mix(P, bpm, 32, kit); wet = np.stack([sg.fftconvolve(X, ir[:, c])[:len(X)] for c in (0, 1)], 1); Y = X[:, None] + wet * .5; Y *= 10 ** ((-16.5 - lufs(Y)) / 20); Z += [Y]
    Z = np.concatenate(Z); print('peak', np.max(np.abs(Z))); sf.write('/tmp/_t.wav', np.clip(Z, -.99, .99), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/_t.wav', '-b:a', '192k', sys.argv[1]], check=True)
