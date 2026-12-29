# Labelled picture sheets: python3 tests/play/sheet.py out.png cols width "Title" "label=pic.png" …
import sys; from PIL import Image, ImageDraw, ImageFont
import glob, os
o, c, W, title, *n = sys.argv[1:]; c, W = int(c), int(W); here = os.path.dirname(os.path.abspath(__file__)); ttf = glob.glob(here + '/../../www/fonts/londrina*900*')
font = lambda s: ImageFont.truetype(ttf[0], s) if ttf else ImageFont.load_default(s)
ims = [(x.split('=', 1)[0], Image.open(x.split('=', 1)[1]).convert('RGB')) for x in n]; ims = [(l, m.resize((W, W * m.height // m.width), Image.LANCZOS)) for l, m in ims]; H = max(m.height for _, m in ims); r = -(-len(ims) // c); G, T, L = 22, 96, 50
s = Image.new('RGB', (W * c + G * (c + 1), T + (H + L + G) * r), (32, 26, 32)); d = ImageDraw.Draw(s); d.text((G, 24), title, font=font(52), fill=(241, 175, 58))
for i, (l, m) in enumerate(ims): x, y = G + (i % c) * (W + G), T + (i // c) * (H + L + G); s.paste(m, (x, y + L)); d.text((x + 4, y + 6), l, font=font(33), fill=(248, 238, 216))
s.save(o)
