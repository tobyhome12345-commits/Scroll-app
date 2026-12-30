"""Does anything leap out? The loudest moments (a third of a second) of each recording, against the rest of it.   python3 jumps.py [ids…]"""
import sys, os, glob, numpy as np; ids = sys.argv[1:]; sys.argv = ['x']; from check import *
A = os.environ.get('AU', '/tmp/claude-0/s/313774221263/scratchpad/au') + '/'
for f in sorted(glob.glob(A + '*-*.g?.f32')) + sorted(glob.glob(A + '*-*.sus.f32')) + sorted(glob.glob(A + 'pv-*.f32')):
    p = os.path.basename(f)[:-4]
    if ids and p.split('.')[0].replace('pv-', '') not in ids: continue
    x = load(f[:-4]); y = hp(x.T, 90, 2).T; w = int(.35 * SR); c = np.concatenate([[0], np.cumsum((y ** 2).sum(1))]); e = ((c[w:] - c[:-w]) / w)[::SR // 20]; e = 10 * np.log10(e + 1e-9); q = np.percentile(e, 50); out = []
    for i in np.argsort(-e):
        if e[i] < q + 6.5: break
        if all(abs(i / 20 - t) > 1.5 for t, _ in out): out.append((round(float(i / 20), 1), round(float(e[i] - q), 1)))
    if out: print(f'{p:18}', ' '.join(f'{t}s +{v}' for t, v in out[:8]))
