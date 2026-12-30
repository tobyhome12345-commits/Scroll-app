"""Music Box: the title, the act breaks, the endings."""
import common
O = dict(style='box', swing=.1, wet=.55, bpm=dict(title=76, act=80, true=72, shadow=69, juno=92), key=dict(title=65, act=65, true=62, shadow=60, juno=65),
  roles=dict(lead=('mbox', .50, 0, dict(pan=-.05, rev=.6, soft=2400)), soft=('celesta', .30, 0, dict(pan=.2, rev=.6, soft=1800)), shad=('hum', .32, 0, dict(pan=-.1, rev=.7, att=.12)), june=('whistle', .20, 0, dict(pan=.22, rev=.6, att=.05)), arp=('harp', .30, 0, dict(pan=-.25, rev=.5, soft=1600)),
    pad=('glass', .10, 0, dict(pan=.1, rev=.8, att=.5)), bass=('bass', .40, 0, dict(rev=.15, soft=700)), high=('glock', .13, 0, dict(pan=.3, rev=.8)), kit=('drums', .50, 0, dict(rev=.3)), clock=('drums', .30, 0, dict(pan=.4, rev=.6))),
  arp=(50, 69, 4), pad=(60, 83, 3), pat=dict(thin=dict(arp='0 - 1 - 2 - 3 -', hold=3, vel=.42, pad=.45, bass='1.......'), soft=dict(arp='0 1 2 3 2 1 2 3', hold=2.5, vel=.42, pad=.55, bass='1...5...'), full=dict(arp='0 2 (13) 2 3 2 (13) 2', hold=2.2, vel=.46, pad=.65, bass='1..15.8.')),
  beats=dict(clock=[('clock', {'tick': 'x.......', 'tock': '....x...'}, .55)], soft=[('kit', {'shake': '..o...o...o...oo', 'kick': 'o.......o.......'}, .40)], full=[('kit', {'kick': 'x.....o.x.......', 'snap': '....o.......o...', 'shake': 'o.o.x.o.o.o.x.oo'}, .46)]))
if __name__ == '__main__': common.build(O, dict(title='Just One More', act='Turn the Page', true='Outside', shadow='Three Steps Up', juno='High, Low'))
