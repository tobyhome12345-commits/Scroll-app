"""Draws the three tunes like a page out of the notebook."""
import sys, tunes; from score import *
K = Key(60); W, X0, BW = 1080, 16, 262; WORDS = {'feed': "just one MORE. one more! just one MORE. one more!".split(), 'juno': 'HIGH! low! too slow, I always get you!'.split()}
def row(name, s, col, bars=4, up=0):
    ev, _ = line(s, K); ev = [e for e in ev if e[0] < bars * 4]; lo, hi = min(e[1] for e in ev), max(e[1] for e in ev); H = (hi - lo) * 9 + (84 if name in WORDS else 34); o = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}">']
    for b in range(bars + 1): o.append(f'<line x1="{X0 + b * BW}" y1="6" x2="{X0 + b * BW + 2}" y2="{H - 8}" stroke="#221c22" stroke-opacity=".22" stroke-width="2.5" stroke-dasharray="2 7" stroke-linecap="round"/>')
    pts = []
    for i, (t, m, d, v) in enumerate(ev):
        x, y, w = X0 + t * BW / 4 + 3, (hi - m) * 9 + 14, max(12, d * BW / 4 - 6); r = (i * 37 % 7 - 3) * .5; o.append(f'<g transform="rotate({r} {x + w / 2} {y})"><rect x="{x}" y="{y - 9}" width="{w}" height="19" rx="8" fill="{col}" stroke="#221c22" stroke-width="3.4"/></g>')
        ws = WORDS.get(name, []); 
        if i < len(ws): o.append(f'<text x="{x + w / 2}" y="{(hi - lo) * 9 + 50 + 22 * (i % 2)}" text-anchor="middle" font-family="Shantell" font-weight="700" font-size="19" fill="#221c22">{ws[i]}</text>')
    return ''.join(o) + '</svg>'
F = 'file:///home/user/Scroll-app/www/fonts/'
html = f"""<style>@font-face{{font-family:Londrina;src:url({F}londrina-solid-latin-900-normal.woff2)}}@font-face{{font-family:Shantell;font-weight:700;src:url({F}shantell-sans-latin-700-normal.woff2)}}@font-face{{font-family:Shantell;src:url({F}shantell-sans-latin-500-normal.woff2)}}
body{{margin:0;background:#f0b8a0;width:1160px;padding:26px}}.p{{background:#f8ecd2;border:5px solid #221c22;border-radius:16px 22px 14px 24px;padding:18px 26px 10px;margin-bottom:20px;box-shadow:0 7px 0 #221c22;width:1100px}}h1{{font:900 62px/1 Londrina;color:#221c22;margin:0 0 16px 6px}}h2{{font:900 36px/1 Londrina;margin:0}}p{{font:500 18px/1.35 Shantell;color:#4c4046;margin:4px 0 12px}}</style><h1>THE THREE TUNES</h1>
<div class=p><h2 style="color:#d9502c">THE FEED</h2><p>You can sing “just one MORE, one more” to it. It always stops one note before the end. It only gets to finish when you win.</p>{row('feed', tunes.feed, '#e0572f')}</div>
<div class=p><h2 style="color:#46505f">THE SHADOW</h2><p>Three slow steps down. The same notes sound spooky over sad chords and kind over warm ones.</p>{row('shadow', tunes.shadow, '#5d5a6b')}</div>
<div class=p><h2 style="color:#27877b">JUNO</h2><p>It’s her handshake: a HIGH, a low, then a quick run. The fake one gets the low note wrong.</p>{row('juno', tunes.juno, '#f0ad3d')}</div>"""
open(sys.argv[1], 'w').write(html)
