"""Draws the notes of whole tracks, so you can look for boring stretches.   python3 roll.py out.png ids…"""
import json, sys, colorsys; from PIL import Image, ImageDraw
out, ids = sys.argv[1], sys.argv[2:]; W, H = 1900, 330; im = Image.new('RGB', (W, H * len(ids)), '#fbf6ea'); g = ImageDraw.Draw(im); D = '../../www/data/music/'
for r, p in enumerate(ids):
    d = json.load(open(D + p + '.json')); k = (W - 20) / d['len']; y = lambda n: r * H + H - 40 - (n - 30) * 4.2; names = {}
    for i, s in enumerate(d['sections']): g.line([(10 + s * k, r * H + 14), (10 + s * k, r * H + H - 6)], fill='#999'); g.text((13 + s * k, r * H + 2), d['marks'][i], fill='#000')
    for q in sorted(d['parts'], key=lambda q: -len(q['e'])):
        if q['l'] != 'calm' or (q.get('g') and not q['g'][0] <= 7 <= q['g'][1]) or q.get('f') in ('!warm', 'fake', 'pier'): continue
        c = d['ch'][q['c']]; h = q['c'] * .381 % 1; col = tuple(int(255 * v) for v in colorsys.hsv_to_rgb(h, .75, .8 if c['i'] != 'bass' else .35)); names[q['c']] = (c['i'], col)
        for t, n, l, v in zip(*[iter(q['e'])] * 4):
            x = 10 + t * k
            if c['i'] == 'drums': g.point([(x, r * H + H - 30 + (n % 12) * 2)], fill='#555'); continue
            g.rectangle([x, y(n) - 1.6, max(x + 1, x + l * k - 1), y(n) + 1.6 * (.5 + v)], fill=col)
    x = 200
    for c, (n, col) in sorted(names.items()): g.text((x, r * H + 2), n, fill=col); x += 60
    g.text((70, r * H + 2), p, fill='#c00')
im.save(out)
