# Don't Scroll *(working title)*

### 📲 [Download the latest APK](https://github.com/tobyhome12345-commits/Scroll-app/raw/main/download/dont-scroll.apk) (version 0.4.1)

Open that link on an Android phone (7.0 or newer), tap the file, and allow installs from your browser if it asks. New versions install right over the old one.

![Title screen, a baker who loves bread, a hoodie at a bus stop, the feed fighting back, and a paper Juno](docs/screenshots/play.png)

There's a feed on your phone that really, *really* wants you to keep scrolling. Its posts are from **next week**, and the dates are counting down. Something in the pictures isn't right. Notice it, stop, and hold on.

A tutorial, then one full level: **Next Week**. Four acts, eight key posts, two stories hiding in one feed, three endings.

### Pick how much it messes with you

![The difficulty slider at all four stops: Easy, Medium, Hard and Death Wish](docs/screenshots/modes.png)

| | Finding the wrong detail | Wrong guesses | The pull |
| --- | --- | --- | --- |
| **Easy** | Just stop on it | None to make | Normal |
| **Medium** | Find it, then press and hold on it | 5 strikes | A bit stronger |
| **Hard** | Subtle and logical, with innocent oddities to fool you | 3 strikes | Stronger, no rhythm, two tricks at once |
| **Death Wish** | Tiny, brief or spread over several posts | 1 strike, then back to the start of the act | Panics chain together and the feed lies |

You can move the slider whenever you like, even mid-level. It starts from the next post.

Fully offline. No ads, no accounts, no tracking, no internet permission.

## Play it

- **Swipe** like any feed. Stopping to look is always safe.
- **Easy:** stop on a post that looks wrong and it starts by itself. **Medium and up:** find the one thing that can't be true and **press and hold** on it.
- When it starts pulling, **keep holding**, and drag back when it slips. Two thumbs is allowed.
- Weird doesn't always mean wrong.
- Which posts you stay on and **like** decides whose story you see more of.
- **Chapters** on the title screen: go back to any act you've reached. It saves as you go.
- **•••** top right: sound, vibration, reduced flashing, back to the title screen.
- **Secret debug panel**: tap the **more.** logo 5 times quickly. Change every feel value live, watch the tag scores, jump to any post.

## Change it

| Want to change… | Look in |
| --- | --- |
| How anything feels | [`www/js/config.js`](www/js/config.js): every value, with its range and what it does |
| Posts | [`www/data/posts.json`](www/data/posts.json): who, caption, comments, which picture |
| Difficulty | the `easy`, `medium`, `hard`, `death` and `search` blocks in [`www/js/config.js`](www/js/config.js) (also in the debug panel) |
| What's wrong in each post, on each mode, and where (**spoilers!**) | [`www/data/hunts.json`](www/data/hunts.json) |
| Pictures | [`www/js/art/scenes/`](www/js/art/scenes) (places), [`cast.js`](www/js/art/cast.js) (characters), [`ink.js`](www/js/art/ink.js) (the brush and the palette) |
| Sounds and music | [`www/js/audio.js`](www/js/audio.js) |
| Levels | [`www/data/levels/`](www/data/levels): add a file, list it in `index.json` |
| What the feed learns | [`www/js/core/algorithm.js`](www/js/core/algorithm.js): pure logic, no screen code |
| Distractions | [`www/js/distractions/`](www/js/distractions) (rules) and [`www/js/ui/distractview.js`](www/js/ui/distractview.js) (looks) |

A story level is a list of `acts`. Each act has `slots`: a plain name is a post, `!name` is a suspicious one, and `{ "shadow": …, "juno": … }` lets the feed pick by what the player likes. Suspicious posts are the `beats`: the `forms` they come back in if you miss them, a `clue` for the end page, and their `panics` (which distractions, how long, how strong).

## Run, test, build

```sh
npm install
npm start               # play in a browser
npm test                # rules and difficulty
npm run play            # a robot thumb plays the tutorial and the level, start to finish
tests/play/crowd.sh     # lots of robots on Easy: stubborn, impatient, sleepy, button-mashing
tests/play/hunters.sh 4 "finder:medium:1 random:hard:2 finder:death:t"   # robots that search, guess or wait
node tests/play/tells.mjs medium   # makes sure nothing gives a suspicious post away
node tests/play/back.mjs   # goes back to posts that got away: if it looks suspicious, it must respond
node tests/play/update.mjs <old> <new>   # an old save, opened by a new version (unzipped assets/public folders)
tools/build-apk.sh      # raises the version, builds download/dont-scroll.apk
```

Building needs JDK 21, the Android SDK, and the **original signing key** in `~/.dontscroll-signing/`. The key is never in this repo. Without it, a new build can't update an installed game.

Fonts: Londrina Solid and Shantell Sans (SIL Open Font License, see `www/fonts/OFL.txt`). Every picture and sound is drawn and made by code. Nothing is copied from a real app.
