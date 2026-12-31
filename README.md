# Don't Scroll *(working title)*

### 📲 [Download the latest APK](https://github.com/tobyhome12345-commits/Scroll-app/raw/main/download/dont-scroll.apk) (version 0.12.1)

Open that link on an Android phone (7.0 or newer), tap the file, and allow installs from your browser if it asks. New versions install right over the old one.

![Title screen, Juno and a gull on the pier, a baker whose bread is dated next week, a lost phone nobody can agree about, and a shadow running off down the street](docs/screenshots/play.png)

You find a phone on a bench by the sea. It's got one app on it, and the app's already open. Every single post is from **next week**.

Whose phone is it? What's that shadow doing in the pictures? What's up with your friend Juno? And why does the app get so *upset* whenever you stop scrolling?

A short opening, a tutorial, then one full level: **Next Week**. Four acts, four big questions, eight secret clues, three endings, about 20 minutes. Play it again and it changes: different order, different details, different comments. And your room on the title screen remembers who you saved, and who you didn't.

The whole thing is made of paper: cut out, folded, taped, torn and drawn by hand. It starts off neat and bright. It doesn't stay that way.

### Things you'll do

Hold on while the feed tries to pull you away. Wind a video back to the moment that's wrong. Peel things off to see what's under them. Work out which comment the feed wrote. Flick between two photos and catch the lie. Chase a shadow down a street, one post at a time. Keep *very* still. Ask your best friend a question only they'd know. Prod people (they're ticklish). Like and skip things on purpose, to make the feed show you what it's hiding. And at the end of each act, something you haven't done before.

### Pick how much it messes with you

![The difficulty slider at all four stops: Easy, Medium, Hard and Death Wish](docs/screenshots/modes.png)

| | The clues | Wrong guesses | The feed |
| --- | --- | --- | --- |
| **Easy** | Big ones | As many as you like | Plays fair |
| **Medium** | Smaller | 5 strikes | Pulls harder |
| **Hard** | Subtle, with innocent oddities to fool you | 3 strikes | Faster, with two tricks at once |
| **Death Wish** | Tiny, or blink and you miss it | 1 strike, then back to the start of the act | Everything at once, and it lies |

Everybody gets the whole story and every kind of puzzle. You can move the slider whenever you like, even in the middle: it starts from the next post.

### Pick how it sounds

Every difficulty has its own track in every style, all original, and the music reacts to what you do: it gets suspicious after *you* do, panics with the feed, and falls apart when you let go. Tap a style to hear a bit of it. **Shuffle** changes style every act. You never need to hear anything to solve a puzzle.

![The music picker: Music Box, Lo-fi, Synth, Chiptune and Shuffle](docs/screenshots/music.png)

<!-- styles -->

- **Music Box**: little bells and paper
- **Lo-fi**: warm, wobbly and half asleep
- **Synth**: humming wires in the dark
- **Chiptune**: a tiny game that knows too much

<!-- /styles -->

Fully offline. No ads, no accounts, no tracking, no internet permission.

## Play it

- **Swipe** like any feed. Looking and reading are always safe.
- When there's something to do, a note at the top says what. It folds away once you've read it, and comes back if you stop for a bit.
- **The red book** at the top: your notes. The question you're trying to answer, and everything you know so far.
- **Tap anybody** in a picture. They'll have something to say about it.
- What you **like** and where you **stop** changes whose story you see more of.
- Scroll past something you don't fancy and it asks once more, then leaves you alone.
- **Chapters** on the title screen: go back to any act you've reached, or just for the clues you missed. It saves as you go.
- **•••** top right: music, music style, sound effects, vibration, reduced flashing, tidy menus, back to the title screen.
- **Secret debug panel**: tap the **more.** logo 5 times quickly. Change every feel value live, or jump to any post.

## Change it

| Want to change… | Look in |
| --- | --- |
| How anything feels | [`www/js/config.js`](www/js/config.js): every value, with its range and what it does |
| Posts | [`www/data/posts.json`](www/data/posts.json): who, caption, comments, which picture |
| Acts, puzzles, facts, recaps (**spoilers!**) | [`tools/data/level.py`](tools/data/level.py), which writes [`www/data/levels/next-week.json`](www/data/levels/next-week.json) |
| What's wrong in each picture, on each difficulty, and where (**spoilers!**) | [`www/data/hunts.json`](www/data/hunts.json) |
| How each kind of puzzle works | [`www/js/play/`](www/js/play): one small file each |
| Pictures | [`www/js/art/scenes/`](www/js/art/scenes) (places), [`cast.js`](www/js/art/cast.js) (characters), [`ink.js`](www/js/art/ink.js) (the brush and the palette) |
| Sound effects | [`www/js/audio.js`](www/js/audio.js) |
| Music | [`www/js/music/`](www/js/music/) plays it, [`tools/music/`](tools/music/) wrote it, and [`docs/music.md`](docs/music.md) lists every track (⚠️ spoilers) |
| What comes next, and why | [`www/js/core/story.js`](www/js/core/story.js) and [`algorithm.js`](www/js/core/algorithm.js): pure logic, no screen code |
| The whole plan, post by post (**spoilers!**) | [`docs/design/next-week-SPOILERS.md`](docs/design/next-week-SPOILERS.md), and how every round of testing went in [`rounds.md`](docs/design/rounds.md) |

An act has `slots`: a plain name is a quiet post, `!name` is a puzzle, `{ "shadow": …, "juno": … }` lets the feed pick by what the player likes, and a `mix` can come in any order the second time you play.

## Run, test, build

```sh
npm install
npm start               # play in a browser
npm test                # the rules: no two of a kind in a row, every ending, every difficulty, saves
npm run play            # a robot thumb plays the whole thing, start to finish, with pictures
node tests/play/one.mjs moons hard      # just one puzzle
node tests/play/endings.mjs tests/out/endings   # all 3 endings on all 4 difficulties
node tests/play/leave.mjs     # can you always scroll away?
node tests/play/feel.mjs      # how it feels, measured
tools/build-apk.sh      # raises the version, builds download/dont-scroll.apk
```

Building needs JDK 21, the Android SDK, and the **original signing key** in `~/.dontscroll-signing/`. The key is never in this repo. Without it, a new build can't update an installed game.

Fonts: Londrina Solid and Shantell Sans (SIL Open Font License, see `www/fonts/OFL.txt`). Every picture and sound is drawn and made by code. Nothing is copied from a real app.
