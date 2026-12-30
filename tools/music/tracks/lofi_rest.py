"""Lo-fi: the title, the act breaks, the endings."""
import common
O = dict(style='lofi', swing=.13, wet=.42, wow=[6, .5], loose=1.5, bpm=dict(title=70, act=72, true=68, shadow=66, juno=84), key=dict(title=63, act=63, true=65, shadow=58, juno=68),
  roles=dict(lead=('felt', .48, 0, dict(pan=-.05, rev=.5, soft=2000)), soft=('vibes', .26, 0, dict(pan=.22, rev=.55, soft=2200)), shad=('horn', .24, 0, dict(pan=-.12, rev=.6, att=.08)), june=('flute', .24, 0, dict(pan=.2, rev=.5, att=.05)), arp=('ep', .34, 0, dict(pan=-.2, rev=.35, soft=1500)),
    pad=('strings', .10, 0, dict(pan=.15, rev=.7, att=.45)), bass=('bass', .46, 0, dict(rev=.08, soft=700)), high=('gtr', .24, 0, dict(pan=.35, rev=.4, soft=1700)), kit=('drums', .46, 0, dict(rev=.14)), clock=('drums', .24, 0, dict(pan=.35, rev=.4))),
  arp=(50, 71, 4), pad=(60, 83, 3), pat=dict(thin=dict(comp='x=======', strum=.04, vel=.46, pad=.4, bass='1.......'), soft=dict(comp='x==.x===', strum=.025, vel=.48, pad=.5, bass='1...5.a.'), full=dict(comp='x=.x=.x=', strum=.02, vel=.50, pad=.6, bass='1..15.a.')),
  beats=dict(clock=[('clock', {'dust': 'x...', 'tick': 'o.......', 'tock': '....o...'}, .5)], soft=[('kit', {'kick': 'x.........o.....', 'rim': '....x.......x...', 'hat': 'x.o.x.o.x.o.x.o.'}, .40), ('clock', {'dust': 'x...'}, .5)], full=[('kit', {'kick': 'x......o..x.....', 'snare': '....x.......x...', 'hat': 'x.o.x.o.x.o.x.oo'}, .44), ('clock', {'dust': 'x...'}, .5)]))
if __name__ == '__main__': common.build(O, dict(title='Blankets', act='Other Side of the Record', true='Kettle On', shadow='Warm Coat', juno='Ring Me Later'))
