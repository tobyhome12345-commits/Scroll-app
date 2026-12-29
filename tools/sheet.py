#!/usr/bin/env python3
"""Glue screenshots into one strip: sheet.py out.png cols width a.png b.png ..."""
import sys
from PIL import Image
out, c, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = [Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims = [i.resize((w, round(i.height * w / i.width)), Image.LANCZOS) for i in ims]; h = max(i.height for i in ims); g = 10
W = Image.new('RGB', ((w + g) * c - g, (h + g) * ((len(ims) + c - 1) // c) - g), (13, 10, 30))
for n, i in enumerate(ims): W.paste(i, ((w + g) * (n % c), (h + g) * (n // c)))
W.save(out)
