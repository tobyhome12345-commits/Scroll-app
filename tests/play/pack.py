# Packs one playthrough for somebody who has never seen the game:
#   python3 tests/play/pack.py <full.mjs outdir> <packdir>
# Contact sheets, in order, plus the words. Nothing else: no file names that give anything away.
import sys, os, re, glob; from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1:3]; os.makedirs(dst, exist_ok=True)
for f in glob.glob(dst + '/*'): os.remove(f)
pics = [f for f in sorted(glob.glob(src + '/*.png')) if not re.search(r'title-after|stuck', f)]
font = ImageFont.truetype(os.path.dirname(os.path.abspath(__file__)) + '/../../www/fonts/shantell-sans-latin-700-normal.woff2', 26)
lines = {}
for l in open(src + '/story.txt', encoding='utf8'):
    m = re.match(r'\[(\d+)-[^\]]*\] (.*)', l)
    if m: lines[int(m[1])] = m[2]
W, C, R = 330, 6, 1; n = 0; out = []
for i, f in enumerate(pics, 1):
    k = int(os.path.basename(f)[:3]); out.append((i, f, lines.get(k, '')))
for p in range(0, len(out), C * R):
    part = out[p:p + C * R]; ims = [Image.open(f).convert('RGB') for _, f, _ in part]; H = W * ims[0].height // ims[0].width
    s = Image.new('RGB', ((W + 10) * C, (H + 44) * R), (24, 20, 26)); d = ImageDraw.Draw(s)
    for j, (im, (i, _, _)) in enumerate(zip(ims, part)): x, y = (j % C) * (W + 10), (j // C) * (H + 44); s.paste(im.resize((W, H), Image.LANCZOS), (x, y + 40)); d.text((x + 6, y + 4), 'screen %d' % i, font=font, fill=(245, 230, 200))
    n += 1; s.save('%s/sheet-%02d.jpg' % (dst, n), quality=86)
open(dst + '/words.txt', 'w', encoding='utf8').write('Every word on each screen, in the order you would see it.\n\n' + '\n'.join('screen %d: %s' % (i, t) for i, _, t in out if t))
print(len(out), 'screens,', n, 'sheets')
