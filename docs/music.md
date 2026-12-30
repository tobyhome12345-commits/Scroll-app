# The music

> ⚠️ **Spoilers.** This page says what the three tunes mean.

Everything here was written for this game. There are no samples: every instrument is built from scratch by the scripts in `tools/music/synth/`, and every note is written down in `tools/music/tracks/`. The game plays the notes live, which is how it can change on the beat, bend, get stuck, and peel itself apart.

## Three tunes

| | Its opening, in steps of the scale | |
|---|---|---|
| **The feed** | 3 5 6 · 5 3 | The main theme. First it's cute. Then it repeats itself (*needy*). Then it can't sit still (*desperate*). It only gets to finish its last line in the endings. |
| **The shadow** | 6 · 5 3 · 4 · 3 2 | Slow. Sad chords until you find out it's helping, then the very same notes over warm ones. |
| **Juno** | HIGH low, 6 7 1 2, 3 1 low | Her handshake. When the feed's pretending to be her, the low one is a semitone out, but only once you've found that out. |

All three fit over one set of chords, and that's what the endings are built on. The other versions that were tried are in `tools/music/tunes.py`.

## The tracks

### Music Box

**Easy: Paper Boats** (G major, 1:38 before it comes round again)  
G major, unhurried, a little swing. A (8) the feed's tune over a bass that walks downstairs · B (8) the shadow, humming, under a clock · A' (8) the tune again, passed about · C (8) Juno skips through · D (4) two chords from somewhere else: the hint that something's off.  
*The main tune:* 0:00, 0:43, 1:27. *The shadow's:* 0:00, 0:21, 0:43. *Juno's:* 1:05.

**Medium: Who's at the Window?** (D minor, 1:33 before it comes round again)  
A tiptoeing waltz in D dorian: curious (that bright B natural) and uneasy (it keeps slipping to B flat). A (16) the feed's tune turned into a waltz · B (12) the shadow, holding its breath · A2 (16) the tune on the celesta, the box peeping round the corner · C (16) Juno on the squeezebox, in the sunshine next door · A3 (12) tiptoeing out  
*The main tune:* 0:00, 0:36, 1:11, 1:18. *The shadow's:* 0:13, 0:20, 0:49, 1:11. *Juno's:* 0:57.

**Hard: Seven Little Steps** (E minor, 1:37 before it comes round again)  
Seven quavers to the bar over a bass line that only ever walks down (E, D#, D, C#, C…), again and again, while everything on top of it changes. Just when you've got used to seven, a bar's too long or too short. 1 the tune, alone on the stairs · 2 with somebody behind it · 3 the shadow, very slow · 4 bits fall off · 5 Juno, in the wrong building · 6 running up the down stairs · 7 the tune, chased by itself  
*The main tune:* 0:33, 1:11, 1:32. *The shadow's:* 0:28, 1:11. *Juno's:* 0:55.

**Death Wish: The Box Won't Close** (D minor, 1:34 before it comes round again)  
Six to the bar and far too fast. Somebody keeps winding it: every time the ratchet goes, it jumps up a key. I (8) winding · A (16) D minor, the feed's tune as a mad little dance · B (16) E flat minor, the shadow underneath it all · C (16) E major, Juno, much too sunny · D (16) the spring slips: half speed, holes in it · E (16) F minor, the tune chasing itself · F (16) unwinding, back down the stairs to the start.  
*The main tune:* 0:08, 1:06. *The shadow's:* 0:20, 0:21. *Juno's:* 0:36.

Title: *Just One More*. Act breaks: *Turn the Page*. Endings: *Outside* (everybody), *Three Steps Up* (the shadow), *High, Low* (Juno).

### Lo-fi

**Easy: Still in Bed** (E♭ major, 1:43 before it comes round again)  
Eb major, 74, swung sixteenths that lean back so far they nearly fall over. A (8) the feed's tune with all the gaps left in · B (8) up a bit, the tune underneath · A2 (8) the tune on the vibes, a guitar talking back · C (4) the drums stop to look at something · Juno (4)  
*The main tune:* 0:00, 0:51. *The shadow's:* 0:03, 0:25, 0:51. *Juno's:* 1:37.

**Medium: Twelve Bars of Rain** (C minor, 2:00 before it comes round again)  
A slow minor blues in C, with triplets, brushes and a walking bass that keeps looking behind it. 1 (12) the feed's tune, asked three ways: the third time it doesn't like the answer · 2 (12) the shadow takes a chorus on the horn · 3 (12) Juno and the feed, four bars each, both pretending the other isn't there · tag (4) the last line again, and again  
*The main tune:* 0:00, 1:24, 1:51. *The shadow's:* 0:18, 0:36, 1:27. *Juno's:* 1:12.

**Hard: The Table With a Short Leg** (F♯ minor, 2:07 before it comes round again)  
F sharp minor, 86, big sour chords, and every so often a beat goes missing or one too many turns up. 1 (8) the tune, tripping · 2 (8) the same chords with the floor pulled out · 3 (8) the shadow under the table · 4 (6) nobody's playing the drums · 5 (8) Juno, two beats early every time · 6 (8) the tune against itself  
*The main tune:* 0:00, 0:22, 1:06, 1:45. *The shadow's:* 0:02, 0:25, 0:44, 1:48. *Juno's:* 1:23.

**Death Wish: 3:47 A.M.** (E minor, 1:48 before it comes round again)  
E minor, 168: very fast drums, very slow everything else, like lying perfectly still with your heart going. 0 (4) lying there, listening · A (16) the feed's tune at half speed over the break · B (16) the shadow, long notes, the drums thin out · C (8) nothing but the electric piano and a tapping foot, Juno on the phone · D (16) up a step every four bars · E (16) the tune at both speeds at once  
*The main tune:* 0:05, 0:34, 1:05, 1:25. *The shadow's:* 0:10, 0:28, 1:25. *Juno's:* 0:51.

Title: *Blankets*. Act breaks: *Other Side of the Record*. Endings: *Kettle On* (everybody), *Warm Coat* (the shadow), *Ring Me Later* (Juno).

### Synth

**Easy: Screensaver** (D major, 1:45 before it comes round again)  
D major over one long low D, 100. It builds like something's booting up, one light at a time. 0 (4) one light, then two, then all of them · A (8) the arpeggio, with the feed's tune picked out in bells · B (8) the ghost of somebody, no drums · A2 (8) everything's on, tune on the big saws · C (8) Juno, square and delighted · D (8) the picture flickers: chords from a different screen  
*The main tune:* 0:09, 0:43, 0:48, 1:36. *The shadow's:* 0:12, 0:28, 0:48. *Juno's:* 1:07.

**Medium: Blinking Cursor** (G minor, 2:00 before it comes round again)  
G dorian, 112. Two arpeggios counting to different numbers, and a tune that takes twice as long as you expect. 0 (4) one, two, three. One, two, three, four, five · A (16) the tune in slow motion · B (12) somebody's typing at the other end, and it isn't words · C (12) Juno, sending the same message again and again · A2 (12) the tune in slow motion and at full speed, at once  
*The main tune:* 0:08, 1:34. *The shadow's:* 0:15, 0:42, 1:51. *Juno's:* 1:08.

**Hard: Do Not Unplug** (E minor, 1:54 before it comes round again)  
Seven beats in the bar, E phrygian: the chord next door is only half a step away and it keeps coming round. 1 (8) the feed's whole tune squeezed into seven, over one low E · 2 (6) the ghost in the wires · 3 (8) Juno's message, corrupted · 4 (6) the plug wobbles: three notes going round in fives while the bar goes round in sevens · 5 (8) the tune again with the bass running up behind it  
*The main tune:* 0:00, 0:31, 1:29. *The shadow's:* 0:09, 0:25. *Juno's:* 0:44.

**Death Wish: Everything Is Loading** (C minor, 1:46 before it comes round again)  
C minor, 144. A bass in sixteenths that never once stops to think, and every sixteen bars the whole floor drops by the worst interval there is. 0 (4) it's warming up · A (16) the tune over the engine; halfway through it falls down a hole and carries on · B (12) half speed: the ghost, enormous · C (8) Juno in a very small room · D (8) the bar goes up · E (16) the feed's tune, the ghost's, and Juno's first bar, all at the same time  
*The main tune:* 0:06, 0:50, 1:06, 1:20. *The shadow's:* 0:08, 0:33, 1:21. *Juno's:* 0:53, 1:33.

Title: *Power On*. Act breaks: *Please Wait*. Endings: *Power Off* (everybody), *Dial Tone* (the shadow), *Full Signal* (Juno).

### Chiptune

**Easy: Pocket Money** (C major, 1:30 before it comes round again)  
C major, 138, skanking off-beats, and a bass that thinks it's the star. A (8) the feed's tune, hopping · A' (8) the band stops dead and the tune keeps going, over a bass that's walking downstairs · B (8) round the back of the shop: the shadow, and somebody's tiptoeing · C (8) Juno races it · X (4) the bass gets its big moment · A'' (8) all together, up a step, and the shadow's humming along underneath · T (8) game over? continue? the music hangs on one odd chord and counts  
*The main tune:* 0:00, 0:13, 0:55, 1:02. *The shadow's:* 0:01, 0:15, 0:27, 0:59, 1:02. *Juno's:* 0:41.

**Medium: Wrong Way Round the Maze** (A minor, 1:39 before it comes round again)  
A minor, 126, a shuffle. The feed's tune is a round: the second voice comes in half a bar late and never catches up. 0 (4) footsteps · 1 (8) the round, on tiptoe · 2 (8) up a fourth, the walls have moved: the bass runs off with the tune and everybody has to chase it · 3 (12) the shadow at the end of a corridor · 4 (8) Juno, and an echo of Juno that isn't quite · 5 (12) three voices, nobody knows who's following who  
*The main tune:* 0:07, 0:22, 1:16. *The shadow's:* 0:38. *Juno's:* 1:00.

**Hard: Battery Low** (D minor, 1:41 before it comes round again)  
D minor, 116. A tango on a handheld that keeps dying: it cuts out in the middle of a word, thinks about it, and carries on from exactly where it stopped. 1 (8) the feed's tune as a tango, all elbows · 2 (10) again, and the power goes three times · 3 (8) running on nothing: the shadow over a slow habanera · 4 (9) Juno, in a hurry, getting shorter and shorter until there's only the low-battery beep · 5 (8) on charge: the first bar of the tune climbing a semitone at a time · 6 (8) full power  
*The main tune:* 0:00, 0:16, 1:08, 1:25. *The shadow's:* 0:00, 0:20, 0:36, 1:27. *Juno's:* 0:53.

**Death Wish: Fugue for Four Thumbs** (G minor, 1:31 before it comes round again)  
G minor, 178. The feed's tune gets itself a wig and a church organ and starts copying itself. A (8) a grand entrance, slightly too fast · F (16) a real fugue: the tune, then the tune answering itself a fifth away, then in the bass, then everybody · B (16) half speed: the shadow's hymn · C (8) Juno, at the speed Juno actually talks · S (8) the copies start before the last one's finished · Z (12) the tune, the ghost and the fugue all at once, and off the end of the pier  
*The main tune:* 0:05, 0:10, 0:33, 1:04, 1:15. *The shadow's:* 0:17, 0:32, 1:15. *Juno's:* 0:53.

Title: *Press Anything*. Act breaks: *Next Stage*. Endings: *Batteries Out* (everybody), *Player Two* (the shadow), *Best of Three* (Juno).

## How it reacts

- **Calm** is the track itself. It grows by a player or two each act.
- **Suspicion** starts after you've got something right, and hangs around for a couple of posts whatever they are.
- **Panic** has its own chords, and thirteen different rhythms: one for each thing the feed does.
- **Reveal** plays the tune of whoever it was.
- **Letting go** takes the players away one by one: drums, pad, bass, fingers, tune. Then one note's left.
- Changes happen on a beat. Some posts get no music at all, chosen by counting, never by what's on them.
- From act two the feed interferes: slowing down, sticking on a bar, starting its tune again when you head for the menu.
- **Nothing you hear is ever a clue.** The bandleader (`www/js/music/index.js`) isn't told what kind of post you're on.

## Checking it

`check.py` and `level.py` listen for clipping, clicks, jumps, mud, harshness and bad joins. `theory.py` reads the notes for clashes, `dull.py` looks for boring stretches, `apart.py` for tracks that are too alike, and `where.py` finds the three tunes. `tests/play/hear.mjs` records the speaker while a robot plays, `manners.mjs` checks it stops when it should, and `smooth.mjs` that it never makes scrolling stutter.
