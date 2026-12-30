"""Makes the mp3s for listening to.   python3 preview.py <outdir> box-easy box-title …
A track gets a guided tour: early in the game → late in the game → suspicion → two panics → a reveal → the letting-go. Anything else plays right through."""
import sys, json, os, subprocess; from check import *
S = os.environ.get('AU', '/tmp/claude-0/s/313774221263/scratchpad/au'); out, ids = sys.argv[1], sys.argv[2:]; os.makedirs(out, exist_ok=True); jobs = []; N = {}
STY = dict(box='Music Box', lofi='Lo-fi', synth='Synth', chip='Chiptune'); WHO = dict(easy=('shadow', 'tug', 'cute'), medium=('juno', 'loading', 'tug'), hard=('feed', 'notice', 'rewind'), death=('shadow', 'tug', 'chase')); LAB = dict(easy='Easy', medium='Medium', hard='Hard', death='Death Wish', title='Title', act='Act break', true='Ending A', shadow='Ending B', juno='Ending C')
for p in ids:
    d = json.load(open(f'../../www/data/music/{p}.json')); st, m = p.split('-'); N[p] = f"{STY[st]} - {LAB[m]} - {d['name'].replace('?', '').replace(':', '.').rstrip('.')}"; spb = 60 / d['bpm']
    if m == 'act': jobs += [dict(piece=p, out=f'{S}/pv-{p}' + (f'-{g}' if g else ''), secs=d['len'] * spb + 2, grow=g, flags={'warm': 1}) for g in (0, 2, 4, 6, 8)]; continue          # all five page-turns, in order
    if m not in WHO: jobs.append(dict(piece=p, out=f'{S}/pv-{p}', secs=d['len'] * spb + (4 if d.get('once') or m not in ('title',) else 2), grow=9 if m != 'title' else 5, flags={'warm': 1})); continue
    who, k1, k2 = WHO[m]; hook = d['sections'].index(d['hook']) if d['hook'] in d['sections'] else 1; a = min(24, d['sections'][1] * spb + 1); rl = d['size']['reveal:' + who] * spb; T = [a]; T += [T[-1] + 21, T[-1] + 32, T[-1] + 39, T[-1] + 46]; r = T[-1] + rl + 1.5; bl = d['size']['beg'] * spb; step = max(1.8, min(3.4, bl / 5))
    jobs.append(dict(piece=p, out=f'{S}/pv-{p}', secs=r + step * 6 + 2, grow=1, flags={}, script=[[T[0] - .5, 'setGrow', 9, True], [T[0] - .5, 'flags', {'warm': 1}], [T[0] - .5, 'go', 'calm', {'at': 'bar'}], [T[1], 'go', 'sus', {'at': 'bar'}], [T[2], 'go', 'panic', {'at': 'beat', 'kind': k1}], [T[3], 'setKind', k2], [T[4], 'go', 'rest', {'at': 'beat'}], [T[4] + .8, 'go', 'reveal', {'at': 'beat', 'which': who}], [r, 'go', 'beg', {'at': 'beat'}]] + [[r + step * (i + 1), 'setPeel', q] for i, q in enumerate((.25, .4, .55, .7, .9))]))
json.dump(jobs, open(f'{S}/pv-{ids[0]}.job', 'w')); r = subprocess.run(['node', 'render.mjs', f'{S}/pv-{ids[0]}.job'], capture_output=True, text=True); print(r.stderr[-800:], '\n'.join(l for l in r.stdout.split('\n') if 'ERR' in l))
for p in ids:
    if p.endswith('-act'): x = np.concatenate([load(f'{S}/pv-{p}' + (f'-{g}' if g else '')) for g in (0, 2, 4, 6, 8)]); x.astype(np.float32).tofile(f'{S}/pv-{p}.f32')
jobs = [j for j in jobs if '-act-' not in j['out']]
for j in jobs: f = f"{out}/{N[j['piece']]}.mp3"; mp3(j['out'], f); x = load(j['out']); print(os.path.basename(f), round(len(x) / SR), 's', 'peak %.1f' % (20 * np.log10(np.abs(x).max())))
