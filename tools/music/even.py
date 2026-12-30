"""How loud is each section, early and late in the game? And where exactly are the clicks?   python3 even.py [ids…]"""
import sys, json, os; from check import *
A = os.environ.get('AU', '/tmp/claude-0/s/313774221263/scratchpad/au') + '/'; ids = sys.argv[1:] or [f'{s}-{m}' for s in ('box', 'lofi', 'synth', 'chip') for m in ('easy', 'medium', 'hard', 'death')]
for p in ids:
    d = json.load(open(f'../../www/data/music/{p}.json')); spb = 60 / d['bpm']; o = f'{p:13}'
    for g in ('g2', 'g6', 'g9'):
        if not os.path.exists(f'{A}{p}.{g}.f32'): continue
        x = load(f'{A}{p}.{g}'); L = [lufs(x[int((a * spb + .3) * SR):int((b * spb) * SR)]) for a, b in zip(d['sections'], d['sections'][1:] + [d['len']])]; o += f" {g}: " + ' '.join(f'{v:5.1f}' for v in L) + f'  (spread {max(L) - min(L):.1f})'
        c = tears(x)
        if len(c): o += ' clicks at beat ' + ', '.join(sorted({f'{t / SR / spb:.2f}' for t in c})[:6])
    print(o)
