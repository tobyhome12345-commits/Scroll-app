# Every stage of every reveal, one row per secret.  python3 tests/play/reveals.py out.png width R3-stop R3-pier …
import sys, glob
from PIL import Image
out, w, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; rows = []
for i in ids:
    p = sorted(glob.glob(f'tests/out/{i}-p[0-9]-*.png')); p = p[:1] + p[-1:] if len(p) > 1 else p; r = [f'tests/out/{i}-0.png'] + p + [f'tests/out/{i}-r{k}.png' for k in (18, 36, 54, 75)] + [f'tests/out/{i}-z.png']; rows.append([x for x in r if glob.glob(x)])
h = round(w * 915 / 412); n = max(map(len, rows)); im = Image.new('RGB', (n * (w + 6), len(rows) * (h + 6)), '#201a20')
for y, r in enumerate(rows):
    for x, f in enumerate(r): im.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x * (w + 6), y * (h + 6)))
im.save(out)
