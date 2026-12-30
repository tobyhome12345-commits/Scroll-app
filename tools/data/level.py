#!/usr/bin/env python3
"""Writes www/data/levels/next-week.json. (SPOILERS! Easier to read here than there.)
Run it after changing anything:  python3 tools/data/level.py"""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../www/data/levels/next-week.json')
E = {}
def enc(id, type, post, fact, **k): E[id] = dict(type=type, post=post, fact=fact, **k)
def ph(time, pull=1, trick=None, dir=None):
    p = dict(time=time, pull=pull)
    if trick is not None: p['trick'] = trick
    if dir is not None: p['dir'] = dir
    return p

# ── THE PHONE (tutorial) ────────────────────────────────
enc('date', 'hold', 'date', 'These posts are all from next {day}. That hasn’t happened yet!', style='dates', twist='date', safe=1, word='IT HASN’T\nHAPPENED YET', time=3.6,
    tip='Something’s wrong here. Read the date. Then press and hold it.', hint1='The little red tag. Press it and keep holding.')
enc('board', 'behind', 'board', 'Somebody’s lost this phone! But the feed tore their name off.', simple=1, time=3.2,
    tip='Something’s been covered up. Drag the sticker off.', hint1='Put your finger on the sticker and pull it away.',
    pieces=[dict(kind='sticker', at=[200, 470], size=[196, 84], text='NOTHING HERE!', color='gold', tilt=-0.06, hides=1, face=False)])
enc('nana', 'hold', 'nana', 'There’s a shadow in the posts. It wants me to stop scrolling.', word='STOP\nSCROLLING', style='stepout', time=4.4, first=1, soft=0.55,
    tip='Somebody’s standing in Nana Bo’s room. Press and hold them.', hint1='Behind the chair, by the lamp. Press and hold.',
    fight=dict(phases=[ph(3.2, 0.8), ph(6.5, 0.95, 'loading')], tricks=['loading'], says=dict(loading=['loading something better', 'nearly there', 'all done! let go'])))

# ── ACT 1: WHOSE PHONE IS THIS? ─────────────────────────
enc('bench', 'rewind', 'bench', 'The shadow got out for ONE second, and left me this phone. It’s from next week!', show='The shadow’s holding the feed still for you! Watch the bench…', loop=6.5, when=[0.56], seen=[0.44, 0.74], bar=700, time=4,
    tip='This one’s on a loop. Drag the knob. Stop when somebody’s there, and keep still.', hint1='Wind it slowly. Watch the bench.', hint2='Somebody puts something down. Stop right there and keep still.',
    odd=[dict(when=0.2, wide=0.07, say='just a gull'), dict(when=0.88, wide=0.14, say='a phone! but who put it there? wind it back a bit', free=1)])
enc('found', 'comment', 'found', 'The feed writes fake comments. It doesn’t want me asking about the phone.', style='busted', word='THE FEED\nWROTE IT!', time=3.4, top=17,
    tip='The feed wrote one of these comments! It doesn’t want you asking about the phone. Hold it.', hint1='Most people want to find out whose phone it is. Who changes the subject?', hint2='Everybody’s trying to help… except one.',
    sets=[dict(
        one=dict(easy=['tim.tam.tom', 'who cares about a phone!! keep scrolling!!'], medium=['tim.tam.tom', 'boring!! the next post is way better!!'], hard=['tim.tam.tom', 'someone will sort it out. what’s the next post?'], death=['nana.bo', 'It’s only a phone, dear. On to the next one!']),
        rest=[['nana.bo', 'Try the lost property board, dear. love Nana Bo'], ['dez.fixes.it', 'is it broken? can i have it if it’s broken'], ['pell.bakes', 'Not mine. Mine is full of flour.'], ['mrs_okafor', 'Has anybody looked on the back?']]),
      dict(
        one=dict(easy=['fern.next.door', 'nobody needs a phone back!! swipe!!'], medium=['fern.next.door', 'ooh never mind that!! look what’s next!!'], hard=['fern.next.door', 'probably nobody’s. let’s all move on'], death=['pell.bakes', 'i do not know whose. best not to ask']),
        rest=[['tim.tam.tom', 'ring it and see who picks up?'], ['nana.bo', 'Somebody will be missing that. love Nana Bo'], ['dez.fixes.it', 'i could take it apart and look for a name'], ['mrs_okafor', 'Has anybody looked on the back?']])])
enc('calls', 'behind', 'calls', '17 missed calls, and they’re ALL from Juno! So she KNOWS whose phone it is.', name='17 calls', key=1, thread='juno', time=3.8, clue='Act 1. Somebody kept ringing. Look under the stickers.',
    tip='The feed’s covered up this phone’s screen. Look behind the stickers.', hint1='Peel them all off. One of them’s hiding something about Juno.', ask='That’s it! Now hold what it was hiding.',
    sets=[[dict(kind='sticker', at=[200, 316], size=[212, 82], text='NO CALLS!!', color='red', tilt=0.05, hides=1, face=False), dict(kind='sticker', at=[200, 415], size=[204, 70], text='BORING', color='teal', tilt=-0.05, face=False, say='just the weather'), dict(kind='sticker', at=[200, 500], size=[206, 74], text='SWIPE!', color='gold', tilt=0.04, face=False, say='just a shopping list'), dict(kind='sticker', at=[200, 580], size=[200, 66], text='hi!!', color='navy', tilt=-0.03, face=False, say='that’s only the battery')],
          [dict(kind='sticker', at=[200, 500], size=[212, 82], text='NOTHING!!', color='gold', tilt=0.05, hides=1, face=False), dict(kind='sticker', at=[200, 415], size=[204, 70], text='SHH!', color='red', tilt=-0.05, face=False, say='just the weather'), dict(kind='sticker', at=[200, 316], size=[206, 74], text='LOOK UP!', color='teal', tilt=0.04, face=False, say='just a shopping list'), dict(kind='sticker', at=[200, 580], size=[200, 66], text='hi!!', color='navy', tilt=-0.03, face=False, say='that’s only the battery')]],
    looks=[dict(art=dict(row=0)), dict(art=dict(row=2))])
enc('photo', 'hold', 'photo', '“L” is me: L for Lemon! I took this photo of Juno. So why’s it on THIS phone?', name='my photo', key=1, thread='shadow', time=4.2, clue='Act 1. A photo of Juno on the pier. Who took it?',
    tip='Juno’s on her own in this photo. So who took it? Hold what gives them away.', hint1='Look down at the planks.',
    fight=dict(rhythm='yanks', end='snap', phases=[ph(5.4, 1.02), ph(2.6, 1.08)], tricks=[]))
enc('mirror', 'mirror', 'mirror', 'It’s MY phone, from next week! There’s the lemon sticker Juno gave me.', must=1, time=5,
    tip='A MIRROR! That’s the back of this phone! Peel off the stickers, fast!', tip2='A LEMON! Press it and don’t let go!')

# ── ACT 2: WHAT IS THE SHADOW? ──────────────────────────
enc('street', 'chase', 'street', 'It isn’t scary! It waved at me. And it knows I’m called Lemon…', through=['c-lamp', 'c-line', 'c-queue'], time=4, word='HI\nLEMON!',
    tip='The shadow’s running away from the feed! Push the posts UP to keep up with it.', tip2='Not too slow, not too fast.')
enc('moons', 'hold', 'moons', 'The shadow puts the mistakes in! It wants me to stop and look.', name='on purpose', key=1, thread='shadow', time=4.2, clue='Act 2. A bright moon. Something under it can’t be true.',
    tip='Something in this picture can’t be true. Hold it.', hint1='One of everything, please. Count.',
    fight=dict(rhythm='tide', end='fade', phases=[ph(4, 0.85, None, -1), ph(8.5, 0.95, True, -1)], tricks=['loading', 'hands', 'notice'], says=dict(loading=['counting moons', 'one. definitely one', 'all done! let go'], notice=['ONE MOON', 'look away', 'ONE! MOON!', 'YES! SCROLL!'])))
enc('hidden', 'steer', 'hidden', 'The feed was hiding this one. It doesn’t want me and the shadow to talk!', time=4, want='shadow', label='HIDDEN POST', open='it’s unlocked! scroll down!',
    names=dict(shadow='shadows', cat='cats', bread='bread', bus='rides'),
    topics=dict(shadow=['s-fan', 's-sea', 's-loaf', 's-nana'], cat=['x-nap', 'q-cat'], bread=['x-loaf', 'q-bread'], bus=['q-bus', 'x-boat']),
    tip='The feed’s hiding a post about shadows. Tap the heart if there’s a shadow in it. If not, scroll on!', tip2='It shows you more of whatever you like.')
enc('freeze', 'freeze', 'freeze', 'The feed can’t see me! It only feels me touch the screen. And it HATES being alone.', time=3.6,
    tip='It’s looking for you. Take your finger off and keep still.', lines=['hello?', 'are you there?', 'i can’t feel you…', 'hello???', 'oh.'], caught=['THERE YOU ARE!', 'I FELT THAT!', 'GOTCHA!'])
enc('flour', 'behind', 'flour', 'The shadow wrote that! It kept saying “one more minute”. That’s how it got stuck.', time=4,
    tip='Somebody’s been writing in the flour. Move Mr Pell’s things out of the way.', hint1='Drag the bread, the cloth and the bag aside.', ask='That’s the shadow’s writing. Hold it!',
    sets=[[dict(kind='cloth', at=[196, 672], size=[176, 104], hides=1), dict(kind='bag', at=[330, 640], size=[96, 120], say='just more flour'), dict(kind='loaf', at=[52, 664], size=[104, 74], say='just crumbs'), dict(kind='tray', at=[196, 566], size=[150, 62], say='just the counter')]])
enc('pancakes', 'comment', 'pancakes', 'Nobody’s seen the real Juno for days! The feed just answers for her.', time=4, top=15,
    tip='One of these comments isn’t a person. Which one’s the feed? Hold it.', hint1='Somebody’s answering for Juno.',
    sets=[dict(
        one=dict(easy=['juno.and.co', 'yes!! yes!! yes!! keep scrolling friend!!'], medium=['juno.and.co', 'haha yes!! so fun!! stay for more!!'], hard=['juno.and.co', 'i’m having a lovely time. don’t come round'], death=['juno.and.co', 'all fine here! no need to call back']),
        rest=[['dez.fixes.it', 'juno?? your light’s been off for days'], ['mrs_okafor', 'Juno, your mum is looking for you.'], ['nana.bo', 'Those pancakes haven’t got cold, dear. How odd. love Nana Bo'], ['tim.tam.tom', 'juno why won’t you pick up']])])
enc('machine', 'rewind', 'machine', 'The shadow wears my hoodie. One string’s longer, just like mine.', name='the hoodie', key=1, thread='shadow', twist='pull', loop=5.2, when=[0.62], seen=[0.572, 0.668], bar=646, time=4.2, clue='Act 2. Something’s going round and round in machine 4.',
    tip='What’s in machine 4? Drag the knob, and stop at the right moment.', hint1='Hold it at the bit where you can see the strings.')
enc('shake', 'shake', 'shake', 'The shadow is ME, next week. I kept scrolling, and the feed pulled me in.', must=1, time=5.6,
    tip='It’s holding out its hand. You know this one. Tap it!', tip2='Put your hand on its hand. Hold on.', caught=['WHO’S THERE?', 'I SAW A HAND!', 'NO SHAKING HANDS!'])

# ── ACT 3: WHAT'S WRONG WITH JUNO? ──────────────────────
K = lambda **a: dict(scene='juno-kitchen', same=1, **a)
enc('kitchens', 'compare', 'kitchens', 'She never moved! The FEED made these, badly. It cut her out of MY photo. It forgot an arm!', name='two kitchens', key=1, thread='juno', time=4.4, clue='Act 3. Two kitchens at ten past four.',
    tip='Two posts, both at TEN PAST FOUR! Flick sideways to see both.', tip2='Same place, same minute. So they should MATCH! Hold what doesn’t.', hint1='What’s it like outside?', hint2='It can’t rain AND be sunny. Hold the window.',
    sets=[dict(
        easy=[dict(a=K(weather='rain'), b=K(), capA='4:10. so cosy!! no plans', capB='4:10. so cosy!! no plans', spots=[[230, 230, 130], [70, 470, 190, 340]], why='rain AND sun? but Juno hasn’t moved a bit!')],
        medium=[dict(a=K(weather='rain'), b=K(), capA='4:10. so cosy!! no plans', capB='4:10. so cosy!! no plans', spots=[[230, 230, 126], [70, 470, 190, 340]], why='rain AND sun? but Juno hasn’t moved a bit!', odd=[dict(at=[62, 246, 56], say='same time in both. so what’s different?', free=1)])],
        hard=[dict(a=K(), b=K(odd='flower'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[302, 300, 70]], why='a new flower! but Juno hasn’t moved a bit', hint='Something’s GROWN. In no time at all!', odd=[dict(at=[62, 246, 56], say='same time in both. so what’s different?', free=1)])],
        death=[dict(a=K(), b=K(odd='plaster'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[206, 420, 66]], why='her plaster swapped sides', hint='Look at her face. Then look at it in the other one.', odd=[dict(at=[62, 246, 56], say='same time in both. so what’s different?', free=1)])]),
      dict(
        easy=[dict(a=K(), b=K(weather='rain'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[230, 230, 130], [70, 470, 190, 340]], why='rain AND sun? but Juno hasn’t moved a bit!')],
        medium=[dict(a=K(), b=K(odd='chimney'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[166, 240, 70]], why='a new chimney! but Juno hasn’t moved a bit', hint='Look at the houses out of the window, in both.', odd=[dict(at=[62, 246, 56], say='same time in both. so what’s different?', free=1)])],
        hard=[dict(a=K(), b=K(odd='plaster'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[206, 420, 66]], why='her plaster swapped sides', hint='Look at her face. Then look at it in the other one.')],
        death=[dict(a=K(), b=K(odd='gerald'), capA='4:10. so cosy!!', capB='4:10. so cosy!!', spots=[[300, 316, 62]], why='Gerald’s lost his face', hint='Juno’s fine. How’s her plant pot?')])])
enc('chat', 'message', 'chat', 'The real Juno calls me Lemon. This is the FEED! I rang the REAL Juno. No answer…', known=dict(id='upstreet', fact='The real Juno calls me Lemon. This one’s just the FEED, pretending to be her!'), name='“friend”', key=1, thread='juno', time=4.2, clue='Act 3. Ask her something only Juno knows.',
    tip='Is that really Juno? Ask things only she would know. Don’t tell her the answers!', hint1='What did she call you on the pier? What did she HATE? It’s all in your Notes.',
    hello=['hi friend!! it’s me, juno!! why did you stop scrolling??', 'heyyy it’s juno!! don’t go anywhere!!'], bust='…', bye='ok bye!! keep scrolling!!',
    asks=[dict(ask='What do you call me?', leak='You call me Lemon, right?', dull='How are you?', lie='haha i call you FRIEND of course!!', why='the real Juno calls me Lemon!', thanks='yes!! LEMON!! that’s what i call you!!', chat='so good!! i’m always so good!!'),
          dict(ask='How do you feel about gulls?', leak='Still scared of gulls?', dull='Nice weather!', lie='i LOVE gulls!! so fluffy!!', why='the real Juno HATES gulls!', thanks='yes!! sooo scared!! brr!!', chat='it’s always sunny in here!!'),
          dict(ask='What did you stick on my phone?', leak='Thanks for the lemon sticker!', dull='What are you eating?', lie='i stuck a LIKE on it!! one million likes!!', why='it was a lemon sticker, not a like!', thanks='you’re welcome!! i love that sticker!!', chat='pancakes!! always pancakes!!'),
          dict(ask='How do you say goodbye?', leak='You say bye twice, don’t you?', dull='See you soon?', lie='goodbye?? nobody says goodbye here!!', why='the real Juno says bye twice!', thanks='bye!! bye!! see??', chat='you can see me right now!!')])
enc('singer', 'hold', 'singer', 'She’s cardboard! Every time I stop for Juno, the feed makes another one.', time=5,
    tip='Look at her. Look at the mirror. Hold what’s wrong IN the mirror!', hint1='What’s her reflection doing?',
    fight=dict(axis='x', rhythm='stop', end='tug', phases=[ph(4, 0.95), ph(4.4, 1, None, -1), ph(3.6, 1.05, 'hands')], tricks=['hands'], says=dict(hands=['this way!', 'no, this way!', 'hey!'])))
enc('upstreet', 'chase', 'upstreet', 'The real Juno’s stuck INSIDE the feed! The shadow showed me.', twist='up', through=['c-roof', 'c-street', 'c-harbour'], time=4.6, word='SHE’S IN\nHERE',
    tip='The shadow’s off to find Juno! Pull the posts DOWN. Don’t let the feed catch you!', tip2='Faster than the fluffy one. Not faster than the shadow.')
enc('prints', 'rewind', 'prints', 'First your hands go dark. Then it pulls you in, and only your phone’s left.', loop=6, when=[0.5], seen=[0.43, 0.75], bar=646, time=4,
    tip='Somebody walked down this beach and never walked back. Drag the knob, and stop when you see why.', hint1='Stop it when something’s got them, and keep still.',
    odd=[dict(when=0.88, wide=0.13, say='only their phone’s left! so what happened? wind it back a bit', free=1)])
enc('drawer', 'behind', 'drawer', 'The feed’s made a fake ME! Once I’m stuck, it’ll post as me too.', time=4,
    tip='What’s the feed keeping in here? Move things out of the way.', ask='A fake… who? Hold it!', hint1='Start with the biggest sign. What’s it covering up?',
    sets=[[dict(kind='poster', at=[200, 560], size=[250, 180], text='JUST SOCKS!!', color='teal', hides=1), dict(kind='sticker', at=[98, 330], size=[128, 90], text='JAM', color='red', tilt=0.05, say='a jar of sun. for photos', face=False), dict(kind='sticker', at=[300, 330], size=[128, 90], text='MORE JAM', color='gold', tilt=-0.05, say='a jar of steam. for mugs', face=False), dict(kind='sticker', at=[300, 170], size=[120, 80], text='CLOCKS', color='navy', tilt=0.04, say='they all say ten past four', face=False)]])
enc('door', 'steer', 'door', 'Juno knocked on my door YESTERDAY. I was too busy scrolling to hear!', twist='stop', time=4.4, want='juno', label='HIDDEN POST', open='it’s run out of fake Junos! scroll down!',
    names=dict(juno='juno', bread='bread', nana='nana', dez='dez', bus='rides'),
    topics=dict(juno=['j-1', 'j-2', 'j-3', 'j-4'], bread=['q-bread', 'x-loaf'], nana=['q-nana', 'q-nana2'], dez=['q-dez', 'x-lantern'], bus=['q-bus', 'x-boat']),
    tip='What’s behind all these Junos? Scroll past her, FAST! Tap the heart on posts with NO Juno in.', tip2='Too slow, and it presses the heart FOR you.', tip3='Hey! The feed pressed the heart! Tap it off.')
enc('gulls', 'gulls', 'gulls', 'When I didn’t answer, Juno opened the feed to look for me. And it grabbed her!', must=1, time=5.6,
    tip='One of these is the REAL Juno! What’s she scared of? Drag the gull over them.', tip2='She flinched! Hold the gull right there.', tip3='Juno always says bye twice. Hold the real one.')

# ── ACT 4: HOW DO I GET OUT? ────────────────────────────
enc('nobody', 'comment', 'nobody', 'The feed got Nana Bo, Mr Pell and Dez once, too. But they got OUT! So there IS a way.', known=dict(id='pairs', fact='The feed got Nana Bo, Mr Pell and Dez once, too. And they ALL got out!'), twist='real', time=3.8, top=17,
    tip='The feed wrote all of these but ONE. Drag the real one out THROUGH the hole!', hint1='The feed LOVES it in here. Who disagrees? Drag that one to the hole.',
    sets=[dict(
        one=dict(easy=['nana.bo', 'I got out, dear. I’m in the garden. love Nana Bo'], medium=['nana.bo', 'It isn’t true, dears. I’m in my garden. love Nana Bo'], hard=['nana.bo', 'I put mine down, dear. Lovely out. love Nana Bo'], death=['nana.bo', 'Not everybody, dear. love Nana Bo']),
        rest=[['happy_person_1', 'nobody leaves!! why would they!!'], ['happy_person_2', 'i’ve been here for ever!! it’s great!!'], ['definitely_dez', 'who needs outside!! not me!!'], ['nana.bo', 'i love it here!! i’m nana!!']])])
enc('sticker', 'behind', 'sticker', 'Juno nearly got out! She let go for NINE seconds. Then she touched it.', name='nine seconds', twist='cups', key=1, thread='juno', time=5, clue='Act 4. Juno left a note. Keep your eyes on it.',
    y=470, size=[104, 128], words=['HERE!', 'NOPE!', 'ME! ME!', 'PSST!'], note=['*LEMON!', 'x Juno'],
    tip='Juno left you a note! Watch where it goes…', pick='Which sticker is it under? Pull it off.', hint1='Pull one off and see.')
P2 = lambda scene, who, **a: dict(scene=scene, held=who, **a)
enc('pairs', 'compare', 'pairs', 'They all got out the same way. They put the phone down, and LEFT it down.', show='How did they get out? Just watch. What happens to the phone?', style='putdown', twist='quick', put=1, tabs=['BEFORE', 'AFTER'], time=4.2,
    tip='How did they get out? Flick sideways to see AFTER.', tip2='The phone’s gone! Flick back to BEFORE, and drag it down on to the table.', hint1='What are they holding? Drag it down on to the table.',
    sets=[[dict(a=P2('bakery', 'pell', plain=1), b=dict(scene='bakery', plain=1), capA='How we got out. Before…', capB='…and after! love Nana Bo', spots=[[200, 596, 74]], why='Mr Pell put his phone down', odd=[dict(at=[200, 470, 70], say='happier, too! but what did they put down?', free=1)]),
           dict(a=P2('nana-chess', 'nana'), b=dict(scene='nana-chess'), capA='This was me. Before…', capB='…and after! I got my chess back. love Nana Bo', spots=[[112, 560, 74]], why='Nana Bo put hers down', odd=[dict(at=[122, 430, 70], say='happier, too! but what did they put down?', free=1)]),
           dict(a=P2('garage-toaster', 'dez'), b=dict(scene='garage-toaster'), capA='And Dez. Before…', capB='…and after! He’s fixed a toaster. love Nana Bo', spots=[[306, 590, 74]], why='so did Dez', odd=[dict(at=[226, 430, 70], say='happier, too! but what did they put down?', free=1)])]])
enc('cans', 'message', 'cans', 'The REAL Juno! The feed hugs everybody at ONCE. If it lets go of me, it lets go of her.', show='It’s the REAL Juno! She’s putting her words right. Read what she says…', name='two tin cans', twist='cans', time=4.8,
    tip='The REAL Juno’s calling! But the feed keeps swapping one of her words…', tip2='Read what she says. Which word isn’t hers? Tap it!', hint1='Think what the REAL Juno’s like. Which word would she never say?',
    lines=[dict(say='It’s really me, {}', end='!', ok='LEMON', why='that’s what she calls me!', bad=dict(easy='FRIEND!', medium='friend', hard='mate', death='Melon')),
           dict(say='You know me and gulls. I {} them!', ok='HATE', why='that’s more like it!', bad=dict(easy='LOVE!!', medium='love', hard='like', death='miss')),
           dict(say='I always say bye {}', end='!', ok='TWICE', why='bye! …bye again!', bad=dict(easy='NEVER!', medium='never', hard='once', death='quietly')),
           dict(say='Put the phone down, Lemon. And {} it!', ok='LEAVE', why='put it down and LEAVE it. got it!', bad=dict(easy='GRAB!!', medium='grab', hard='check', death='watch')),
           dict(say='We’re all stuck TOGETHER! If you get out, {} gets out!', ok='EVERYBODY', why='you, me, EVERYBODY!', bad=dict(easy='NOBODY!', medium='nobody', hard='nobody', death='nobody'))])
enc('bed', 'freeze', 'bed', 'The feed will beg me to stay. Don’t touch ANYTHING till the shadow’s counted to TEN.', last=1, name='count to ten', twist='creep', key=1, thread='shadow', time=5.6, clue='Act 4. A note in your room. Pull it out while nobody’s looking.',
    pull=[200, 560, 150], tip='A note from the shadow! Pull it out, but ONLY while the feed isn’t looking.', hint1='Pull it down a bit at a time. When it turns round, let go.', caught=['HANDS OFF THAT!', 'WHAT’S THAT?', 'PUT IT BACK!'])

# ── bridges: short ones, only used to keep two of a kind apart ──
enc('b-comment', 'comment', 'b-comment', 'The feed always tells me to keep going.', style='busted', word='THAT’S\nTHE FEED!', time=2.6, top=17, tip='The feed wrote one of these! It always wants you to keep scrolling. Hold it.', hint1='Which one’s about the NEXT post, not this one?',
    sets=[dict(one=dict(easy=['gull_facts', 'gull fact: scroll!! scroll!! scroll!!'], hard=['gull_facts', 'gull fact: there’s another post after this']), rest=[['pigeon.council', 'coo'], ['dad_of_dez', 'Is that my boat'], ['mrs_okafor', 'Lovely. More boats, please.'], ['gull_facts', 'gull fact: that is a boat']]),
          dict(one=dict(easy=['dad_of_dez', 'don’t stop now son!! keep going!!'], hard=['dad_of_dez', 'the next one is even better, son']), rest=[['pigeon.council', 'coo'], ['gull_facts', 'gull fact: gulls like boats'], ['mrs_okafor', 'Very restful.'], ['tim.tam.tom', 'boat']])])
enc('b-behind', 'behind', 'b-behind', 'If the feed covers something up, it’s worth a look.', style='busted', word='THE FEED\nHID IT!', simple=1, time=2.6, tip='What’s it covering up now?', pieces=[dict(kind='poster', at=[200, 500], size=[230, 190], text='DON’T LOOK', color='red', hides=1)])
enc('b-freeze', 'freeze', 'b-freeze', 'It can’t feel me if I don’t touch it.', needs='freeze', word='STILL CAN’T\nFEEL ME!', time=2.6, tip='Finger off. Keep still.', lines=['hello again?', 'still there?', 'hm.'], caught=['THERE YOU ARE!', 'I FELT THAT!'])

# Things you have to touch, low down in the picture. On short screens it slides up so the words never cover them.
for k, y in dict(flour=722, drawer=650, machine=664, prints=724, bench=714, calls=620, bed=650, sticker=640).items(): E[k]['low'] = y

# ── the second time round ───────────────────────────────
# One that got away, or a new game: the same trick never comes back wearing the same clothes. F = the picture's the other way round.
F = 1
ALT = dict(
    date=[('It looked better in the oven.', F), ('Baked with love. And a sneeze.', 0)],
    board=[('Lost property. The teapot is not lost. It’s resting.', F), ('Still nobody’s come for the welly.', 0)],
    nana=[('Who keeps moving my lamp? love Nana Bo', F), ('The cat’s staring at something again. love Nana Bo', 0)],
    bench=[('Same bench, a week ago: {start}. Not a soul.', F), ('One week ago, {start}: the best bench on the pier. Nobody on it.', 0)],
    found=[('This phone’s still in my box. It’s been buzzing all day. Anyone?', F), ('It’s buzzing again. The gulls have started humming along.', 0)],
    calls=[('Seventeen missed calls. I counted. Twice.', 0), ('It buzzed all through my lunch. It isn’t a call. It’s that app.', 0)],
    street=[('There’s that somebody again. Hello, somebody.', F), ('Stopped for them. They didn’t get on. They just waved.', 0)],
    hidden=[('there’s NOTHING in this cupboard!! i checked!!', F), ('move along!! just a boring old cupboard!!', 0)],
    freeze=[('hellooo? i had you a second ago. ARE YOU THERE?', F), ('nobody move. wait. SOMEBODY move.', 0)],
    flour=[('Wiped it twice. It came back twice. Still just flour.', F), ('My flour has better handwriting than me.', 0)],
    pancakes=[('pancakes again!! i’m not even hungry!! so fun!!', F), ('day four of pancakes!! still warm!!', 0)],
    machine=[('Rang the man about machine 4. The man won’t come.', F), ('Machine 4 is free today. Nobody wants it. I don’t blame them.', 0)],
    chat=[('hi hi hi!! it’s juno!! ask me anything!!', 0), ('who’s juno?? ME!! i’m juno!! say hi!!', 0)],
    singer=[('la la laaa!! hairbrush concert!!', 0), ('singing!! again!! same song!!', 0)],
    upstreet=[('Every window’s lit. Nobody’s looking out.', F), ('Can’t sleep. There’s somebody on the roof.', 0)],
    prints=[('Footprints. They only go one way.', F), ('Lovely quiet beach. Too quiet, if you ask me.', 0)],
    drawer=[('ignore this one!! there’s nothing in my drawer!!', F), ('who took this?? not me!! it’s only socks!!', 0)],
    door=[('Knock knock knock. Nobody ever answers next door.', 0), ('She’s still knocking. I gave her a biscuit.', 0)],
    nobody=[('EVERYBODY LOVES IT HERE!!! nobody’s EVER gone outside!!', F), ('one million happy friends!!! not one of them bored!!', 0)],
    sticker=[('i’m so cosy!! i’m never leaving!! new post!!', 0), ('look at my stickers!! don’t look under my stickers!!', 0)],
    cans=[('you’re through to juno!! probably!!', 0), ('this call is VERY important to us!!', 0)],
    bed=[('nothing under me!! just sitting!! la la la!', 0), ('i LIVE here now. don’t look down.', 0)],
    photo=[('me and… nobody!! who took this one??', 0), ('smiling at SOMEBODY!! can’t remember who!!', 0)],
    moons=[('Up again. Something’s not right about tonight.', 0), ('Counted the stars. Lost count. Looked at the moon instead.', 0)],
    kitchens=[('red mug!! sunny window!! no plans!!', 0), ('another lovely day in!! just like yesterday!!', 0)],
    pairs=[('Three more photos of everybody. They look so well.', 0), ('Before and after. Can you see it, love?', 0)],
    mirror=[('ew!! a mirror!! keep going!!', 0), ('nothing on the back!! never look at the back!!', 0)],
    shake=[('STILL NOTHING!! DARK AND BORING!!', 0), ('WHO TURNED THE LIGHTS OFF?? NOT ME!!', 0)],
    gulls=[('it’s me!! no, me!! over here!!', 0), ('which one’s juno?? ALL of them!! ha ha!!', 0)],
    **{'b-comment': [('Another boat.', F), ('Boat number three.', 0), ('Boats all day.', F)], 'b-behind': [('Is there a hole in this one, dear? love Nana Bo', F), ('It’s stuck a sign on my jigsaw! love Nana Bo', 0)], 'b-freeze': [('i can’t feel you. are you there??', F), ('knock knock?? anybody??', 0)]})
# …and it's not the same time of day, either. (Not the ones where you have to spot something in the picture: those come back CLEARER.)
for k, v in dict(board='rain', calls='night', found='night', flour='night', pancakes='dusk', drawer='night', nobody='dusk', chat='dusk', date='night').items(): E[k]['late'] = v
for k, v in ALT.items(): E[k]['alts'] = [dict(caption=c, **(dict(flip=1) if f else {})) for c, f in v]

ACTS = [
    dict(title='WHAT IS THIS APP?', question='What is this app?', today=0, wrong=0, mood='friendly', kicker='THE PHONE', recap=['I found a phone on the pier.', 'There’s one app on it, and it’s already open.'], art=dict(scene='act-quilt', n=1),
         slots=['mo-hi', 'nap', '!date', 'juno-gull', '!board', 'fan', '!nana'], told=['date', 'board', 'nana']),
    dict(title='WHOSE PHONE IS THIS?', question='Whose phone is this?', today=0, wrong=0.04, mood='friendly', kicker='ACT 1', recap=['This app shows posts from next {day}.', dict(got='nana', yes='There’s a shadow in them. It wants me to stop scrolling.', no='Somebody was standing in Nana Bo’s room. It wasn’t Nana Bo.'), dict(got='board', yes='And somebody lost this phone.', no='And I found this phone on a bench. Why?')], art=dict(scene='act-quilt', n=1),
         slots=['tug', '!found', dict(shadow='line', juno='gerald'), dict(mix=[['!calls', 'queue'], ['!photo', 'toaster']]), '!bench', 'q-nana2', '!mirror'], told=['bench', 'mirror']),
    dict(title='WHAT IS THE SHADOW?', question='What is the shadow?', today=2, wrong=0.14, mood='needy', kicker='ACT 2', recap=['It’s MY phone, from next week. Mine’s still in my pocket!', dict(got='bench', yes='The shadow got out for one second, and left it for me.', no='Somebody got out of a post for one second, and left it for me!'), 'Two whole days of scrolling! My hand’s gone a funny colour.'], art=dict(scene='act-quilt', n=2),
         slots=['burnt', '!street', dict(mix=[['chess', '!moons'], ['!hidden'], ['!freeze'], ['nightbus', '!machine']]), 'council', '!shake'], told=['street', 'moons', 'shake']),
    dict(title='WHAT’S WRONG WITH JUNO?', question='What’s wrong with Juno?', today=4, wrong=0.3, mood='needy', kicker='ACT 3', recap=['The shadow is me, next week, stuck inside the feed.', 'It left me the phone as a warning. But the feed was on it!', 'And Juno says she LOVES gulls now. She HATES gulls!'], art=dict(scene='act-quilt', n=3),
         slots=['umbrella', '!kitchens', dict(shadow='!flour', juno='!pancakes'), dict(mix=[['park', '!chat'], [dict(shadow='!prints', juno='!drawer', again='!singer', later=1)]]), 'letter', '!door', '!upstreet', 'empty', '!gulls'], told=['kitchens', 'gulls']),
    dict(title='HOW DO I GET OUT?', question='How do I get out?', today=6, wrong=0.46, mood='desperate', kicker='ACT 4', recap=['The real Juno’s trapped. The one who posts is a FAKE.', 'My hands are going dark. That’s how it starts!', '{day} is TOMORROW. That’s when it pulls me in.'], art=dict(scene='act-quilt', n=4),
         slots=['shut', '!nobody', dict(mix=[['onegone', '!pairs'], ['!sticker'], ['soupdoor', '!cans']]), 'stars', '!bed', 'friend'], told=[]),
]
MO = dict(
    friendly=dict(start=['see? isn’t this nice? and there’s SO much more!', 'new posts! all for you! no need to read them properly!'], found=['ooh, what’s that? never mind! next one!', 'you stopped! how funny! ok, off we go!'], slip=['whoops! easy mistake! keep scrolling!'], idle=['still there? there’s a good one next!']),
    needy=dict(start=['you came back! i KNEW you’d come back!', 'don’t look at the shadow. look at ME.'], found=['stop finding things. please. just scroll.', 'that wasn’t for you!! who put that there!!', 'can’t we just have a nice time?'], slip=['see? there’s nothing there. come on.', 'ha! mine!'], idle=['hello? are you still holding me?', 'why have you stopped? did i do something?']),
    desperate=dict(start=['don’t listen to them. nobody leaves. NOBODY.', 'i’ll be good! i’ll be SO good! stay!'], found=['no no no no no', 'WHO TOLD YOU THAT', 'put that back! PUT IT BACK!'], slip=['yes! yes! stay with me!', 'you NEED me!'], idle=['say something. touch something. please.']),
    peek=['nothing under there! only me!', 'boo! it’s me again!'], cover=['put that back, please!', 'i JUST stuck that on!'], busted=['…how did you know it was me?', 'that was a very good impression, actually.'], cups=['HA! not that one!', 'wrong! i love this game!'], mirror=['stop peeling! those are EXPENSIVE!', 'i’ve got loads more!'],
    right=['shadows? are you SURE?', 'eww. fine. more like that, then.', 'ok but don’t look too closely at it'], wrong=['oh you like THAT? i’ve got LOADS of those!', 'great taste! more of that!'], cheat=['i pressed it for you! you’re welcome!', 'you were going to like it. i could tell!', 'oops! my paw slipped!'], slapped=['ow!! i was HELPING!', 'hey! that was MY like!', 'ok, ok! paws off!'], skipped=['you don’t want juno? everyone wants juno!', 'fine! no juno! see if i care!'],
    liked=dict(cat='you LOVE cats! i’ll remember that!', food='bread person! got it!', juno='you like juno best. good to know.', dez='you like dez! i can do dez.', nana='you like nana! i can do nana too.', shadow='you like… shadows? hm.', outside='outside? it’s much nicer in here.'))
# Prod somebody and they say one of these. Juno's cardboard, so she goes "tok".
PROD = dict(soup=['prrt?', 'mrow.', 'one more.', 'MROW.'], mo=['hee!', 'again!', 'tickles!', 'hee hee!'], pell=['Oi!', 'Floury!', 'Ho ho!'], nana=['Ooh!', 'Cheeky!', 'Hello, love!'], dez=['Boop!', 'Ha!', 'Gerroff!'], marguerite=['Hmph.', 'Tickets.', 'Sit down.'],
    pigeon=['coo?', 'COO.', 'crumbs?'], gull=['MINE.', 'CHIP?', 'SQUAWK!'], gerald=['rustle.', '…', 'rustle?'], shadow=['shh!', 'shhh.', 'SHH!'], juno=['tok.', 'tok tok.', 'tok?'])
LOST = {'any': 'it got away. it’ll be back', 'lost it': 'you lost it. it’ll be back', 'ran past': 'you went past it! it’ll be back', 'caught': 'the feed caught you! try again soon', 'bored': 'the feed got bored. it’ll be back'}
L = dict(id='next-week', kind='story', lost=LOST, prod=PROD, title='Next Week', maxTries=2, retryGap=2, threads=dict(shadow=dict(name='THE SHADOW', why='shadows'), juno=dict(name='JUNO', why='juno')),
    acts=ACTS, encounters=E, bridges=['b-comment', 'b-behind', 'b-freeze'], extras=['x-loaf', 'x-lantern', 'x-gerald', 'x-boat', 'x-queue', 'x-nap', 'x-tug', 'x-park', 'x-knot', 'x-umbrella', 'knot'], junk=['mo-junk-1', 'mo-junk-2', 'mo-junk-3'], bait='mo-bait', mo=MO,
    first='A SECRET CLUE! Find all 8, and you can save EVERYBODY!',
    about=dict(me=['Only Juno calls me Lemon.', 'One of my hoodie strings is longer.', 'Juno put a lemon sticker on my phone.'], juno=['She’s scared of gulls.', 'She always says bye twice.', 'Our handshake: high, low, too slow!'],
        feed=[[0, 'It’s ever so friendly.'], [1, 'It wants me to keep scrolling. For ever, if it can.'], [2, 'It gets upset when I stop.'], [3, 'It doesn’t want me to listen to the shadow.'], [4, 'It pretends to be Juno, so I won’t leave.'], [4, 'It’s lonely. It can’t bear it when anybody goes.']]),
    finale=dict(post='last', calm=3.4, begTime=10, again=['today.', 'today. again.', 'today. still.', 'today. hi.', 'today. it’s always today.'],
        storm=[dict(time=3.6, distraction='loading', text=['loading everything', 'everything!', 'EVERYTHING']), dict(time=3.6, distraction=['hands', 'notice'], texts=[['i’ve got you!', 'i’ve got you!', 'hey!'], ['DON’T GO', 'stay', 'DON’T GO!!', 'YES!']]), dict(time=4, distraction=['rewind', 'loading'], texts=[['remember this?', 'back! back!', 'remember?'], ['more', 'more', 'more']]), dict(time=4, distraction=['sleepy', 'hands'], texts=[['shhh', 'stay here', 'stay'], ['stay!', 'stay!', 'hey!']]), dict(time=60, distraction=['cute', 'notice', 'hands'], texts=[None, ['DON’T LET GO', 'never', 'NEVER!', 'YES!'], ['mine!', 'mine!', 'mine!']])],
        beg=['wait.', 'you let go.', 'nobody lets go.', 'i have puppies!', 'i have JUNO!', 'i can BE juno', 'just one more', '…please?', 'oh.', 'ok.'], back=['THERE you are!', 'i KNEW it!', 'don’t do that again!', 'hold on tight!']),
    endings=dict(
        shadow=dict(scene='end-a', title='ONE HAND', pics=[dict(scene='hands', grab='shadow'), 'end-a', 'end-a', dict(scene='hands', lost='juno')], lines=['I let go. The shadow counted to ten… and the feed let go of EVERYBODY! Two hands came out of the phone.', 'It was the shadow’s. It stepped out, stretched, and was just… me again.', 'So I’m out, and the shadow’s out. There’s only one of me again!', 'But then a hundred FAKE Junos stuck their hands out too! I’d missed {gap} of her clues, so I couldn’t tell which was real.'], who=dict(you=1, shadow=1, juno=0)),
        juno=dict(scene='end-b', title='THE OTHER HAND', pics=[dict(scene='hands', grab='juno'), 'end-b', 'end-b', dict(scene='hands', lost='shadow')], lines=['I let go. The shadow counted to ten… and the feed let go of EVERYBODY! Two hands came out of the phone.', 'It was Juno’s! “Took you long enough, Lemon,” she said. Then she hugged me. Twice.', 'I’m out, and the real Juno’s out. No more fake ones.', 'But then a hundred FAKE shadows stuck their hands out too! I’d missed {gap} of its clues, so I couldn’t tell which was real.'], who=dict(you=1, shadow=0, juno=1)),
        true=dict(scene='end-true', title='EVERYBODY OUT', big=2, pics=[dict(scene='hands', grab='both'), 'end-a', 'end-b', dict(scene='pier', v=dict(step='shake', done=1, clap=2)), 'end-true'], lines=['I let go. The shadow counted to ten… and the feed let go of EVERYBODY! Two hands came out of the phone. I’d know them ANYWHERE. I grabbed them both!', 'The shadow climbed out, stretched, and turned back into me. Just one of me again.', 'Then out climbed Juno. The REAL one. “Took you long enough, Lemon.”', 'At ten past four we were on the pier, like we said. High. Low. Too slow!', 'Everybody came. “Bye!” said Juno. “…Bye again!” Nobody posted any of it. That phone went flat. Mine stayed in my pocket.'], who=dict(you=1, shadow=1, juno=1)),
        death=dict(scene='end-death', title='IT GIVES UP', lines=['Early in the morning, something taps on my window. It’s about the size of a bun.', '“ok,” says the feed. “i did everything. i did PUPPIES. i LIED in the COMMENTS.”', '“nobody ever just looks at things. what do i do now?”', 'Soup thinks about it for a long time. Then he budges up and makes some room.'])))
os.makedirs(os.path.dirname(OUT), exist_ok=True); json.dump(L, open(OUT, 'w'), ensure_ascii=False, indent=1); print('level written:', len(E), 'encounters')
