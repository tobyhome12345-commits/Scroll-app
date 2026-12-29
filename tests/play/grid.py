# Puts screenshots side by side: python3 tests/play/grid.py out.png cols width a.png b.png ...
import sys; from PIL import Image
o,c,W,*n=sys.argv[1:]; c,W=int(c),int(W); ims=[Image.open(x).convert('RGB') for x in n]; ims=[m.resize((W,W*m.height//m.width),Image.LANCZOS) for m in ims]; H=max(m.height for m in ims); r=-(-len(ims)//c); s=Image.new('RGB',(W*c+8*(c-1),H*r+8*(r-1)),(20,18,22))
for i,m in enumerate(ims): s.paste(m,((i%c)*(W+8),(i//c)*(H+8)))
s.save(o)
