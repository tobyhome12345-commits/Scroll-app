"""The three tunes, and every version that didn't win. Written as steps of the scale, so any track can sing them in its own key."""
from score import *

# The feed. It should sound like it wants something. (4/4, 8 bars)
FEED = {
 'just one more': "3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 1e 2e 3q. 5e 6q | 5e^ -e 5e^ -e 5q -q | 3e 5e 6q. 5e 3q | 2e 3e 5q. 3e 2q | 4e 6e 1'q. 6e 5q | 2e^ -e 2e^ -e 2q -q",
 'playground':    "5e 3e 5e 3e 6q 5q | 4e 2e 4e 2e 5h | 5e 3e 5e 3e 1'q 6q | 5h. -q | 5e 3e 5e 3e 6q 5q | 4e 2e 4e 2e 5h | 6e 4e 6e 4e 7q 6q | 2h. -q",
 'skipping rope': "1q. 3q. 5q | 6q. 5q. 3q | 4q. 2q. 4q | 3h. -q | 1q. 3q. 5q | 1'q. 6q. 5q | 4e 5e 6e 5e 4q 2q | 2h. -q",
 'cartoon':       "5e 5e 5e #4e 5q 3q | 6e 6e 6e #5e 6q 4q | 1'e 1'e 7e 6e 5e 4e 3e 2e | 5h. -q | 5e 5e 5e #4e 5q 3q | 6e 6e 6e #5e 6q 1'q | 7e 6e 5e 4e 3q 5q | 2h. -q",
 'hiccup':        "-e 5e 3'e 5e 2'q 1'q | -e 5e 2'e 5e 1'q 7q | -e 4e 1'e 4e 7q 6q | 5h. -q | -e 5e 3'e 5e 2'q 1'q | -e 5e 2'e 5e 1'q 6q | -e 4e 1'e 4e 7q 1'q | 2'h. -q",
 'ice cream van': "5q 1'q 3'q. 2'e | 1'q 6q 5h | 4q 6q 1'q. 6e | 5h. -q | 5q 1'q 3'q. 2'e | 1'q 6q 5h | 4q 5q 6q 7q | 2'h. -q"}
# The shadow. Slow, because it's had to wait. The same notes sit over sad chords and over kind ones.
SHADOW = {
 'three steps down': "6w | 5h 3h | 4w | 3h 2h | 6w | 5h 1'h | 2'w | 1'w",
 'who goes there':   "6h 6h | 7h 6h | 5h 3h | 2w | 6h 6h | 7h 2'h | 1'h 6h | 1'w",
 'cellar door':      "6h. 7q | 1'h 3h | 4h. 5q | 3w | 6h. 7q | 1'h 3'h | 2'h 7h | 1'w",
 'long sigh':        "3'h. 2'q | 6w | 2'h. 1'q | 5w | 3'h. 2'q | 1'w | 7h 2'h | 1'w",
 'footsteps':        "6q -q 5q -q | 3q -q -h | 4q -q 3q -q | 2q -q -h | 6q -q 5q -q | 1'q -q -h | 2'q -q 7q -q | 1'w",
 'breathing':        "3h 6h | 5w | 2h 5h | 4w | 3h 6h | 1'w | 7h 6h | 1'w"}
# Juno. Loud, quick, always gets the last word. (HIGH! low! too-slow-I-always | get you: it's her handshake.)
JUNO = {
 'high low':        "5'q 5q 6e 7e 1'e 2'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 1'e | 2'h. -q | 5'q 5q 6e 7e 1'e 2'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 2'e | 1'h. -q",
 'high low, first go': "5'q 5q 6e 7e 1'e 2'e | 3'q 1'q 5h | 4'q 4q 5e 6e 7e 1'e | 2'h. -q | 5'q 5q 6e 7e 1'e 2'e | 3'q 5'q 1''h | 6'e 5'e 4'e 3'e 2'e 5e 7e 2'e | 1'h. -q",
 'the old one':     "1'q 6q 5q 6q | 3h. -q | 5q 6q 1'q 3'q | 2'q 1'q 6q 1'q | 1'q 6q 5q 6q | 3h. -q | 5q 6q 1'q 3'q | 2'q 1'h -q",
 'skipping':        "5q3 1'e3 3'q3 1'e3 5'q 3'q | 4'q3 3'e3 2'q3 1'e3 2'h | 5q3 7e3 2'q3 7e3 4'q 2'q | 3'h. -q | 5q3 1'e3 3'q3 1'e3 5'q 6'q | 5'q3 4'e3 3'q3 2'e3 4'h | 3'q3 2'e3 1'q3 7e3 2'q 7q | 1'h. -q",
 'bike bell':       "5'e 5'e 3'q 5'e 5'e 3'q | 4'e 3'e 2'e 1'e 2'h | 4'e 4'e 2'q 4'e 4'e 2'q | 3'e 2'e 1'e 7e 1'h | 5'e 5'e 3'q 5'e 5'e 3'q | 4'e 5'e 6'e 5'e 1''h | 7'e 6'e 5'e 4'e 3'q 2'q | 1'h. -q",
 'big hello':       "1'q. 5e 3'h | 2'e 3'e 4'q 3'h | 2'q. 5e 4'h | 3'h. -q | 1'q. 5e 5'h | 4'e 5'e 6'q 5'h | 4'e 3'e 2'e 1'e 7q 2'q | 1'h. -q",
 'show off':        "1's 2's 3's 4's 5'q 3'q 1'q | 6's 5's 4's 3's 4'q 2'h | 7s 1's 2's 3's 4'q 2'q 7q | 5's 4's 3's 2's 3'h. | 1's 2's 3's 4's 5'q 6'q 7'q | 1''q 5'q 3'h | 4's 3's 2's 1's 7q 2'q 5q | 1'h. -q"}
PICK = dict(feed='just one more', shadow='three steps down', juno='high low')
feed, shadow, juno = FEED[PICK['feed']], SHADOW[PICK['shadow']], JUNO[PICK['juno']]
# How the feed's tune falls apart. Same tune: first it's cute, then it can't let go of the ends of things, then it can't sit still.
needy = "3e 5e 6e 6e? 6e 5e 3q | 2e 3e 5e 5e? 5e 3e 2q | 1e 2e 3e 3e? 3e 5e 6q | 5e^ 5e^? 5e^ 5e^? 5q -q | 3e 5e 6e 6e? 6e 5e 3q | 2e 3e 5e 5e? 5e 3e 2q | 4e 6e 1'e 1'e? 1'e 6e 5q | 2e^ 2e^? 2e^ 2e^? 2e^ 2e^? 2q"
desperate = "3e 5e 6e b7e 6e 5e #4e 3e | 2e 3e 5e b6e 5e 3e b3e 2e | 1e 2e 3e 1e? 2e 3e 5e 6e | 5s^ 5s^? 5e^ 5s^ 5s^? 5e^ 5e^ 5e^ 5q! | 3e 5e 6e 3e? 5e 6e 5e 3e | 2e 3e 5e 2e? 3e 5e 3e 2e | 4e 6e 1'e 7e 1'e 6e b6e 5e | 2s^ 2s^? 2e^ 2s^ 2s^? 2e^ 2s^ 2s^ 2s^ 2s^ 2q!"
home = feed.rsplit('|', 1)[0] + "| 2e^ -e 2e^ -e 1h_"        # the only time it ever gets to the end
fake = juno.replace("5'q 5q", "5'q b5q").replace("4'q 4q", "4'q #4q")     # the high's right. The low isn't.
UNDER = 'Fmaj7 | C/E | Dm7 | G7sus4 | Fmaj7 | C | Dm7 | G7'          # one set of chords (here in C) all three can share: that's what the endings are built on
_S = dict(w='w~w', h='w', q='h', e='q', s='e', t='s'); _F = dict(w='h', h='q', q='e', e='s', s='t')
def slow(text): return re.sub(r'[whqest]', lambda m: _S[m[0]], text)      # the same tune at half the speed (play it with meter=8)
def fast(text): return re.sub(r'[whqes]', lambda m: _F[m[0]], text)      # …and at double (meter=2)
