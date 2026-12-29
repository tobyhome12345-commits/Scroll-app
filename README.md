# Don't Scroll *(working title)*

### 📲 [Download the latest APK](https://github.com/tobyhome12345-commits/Scroll-app/raw/claude/cool-brahmagupta-9t4wfi/download/dont-scroll.apk)

Open that link on an Android phone (7.0 or newer), tap the file, and allow installs from your browser if it asks. New versions install right over the old one.

![Title screen, a baker who loves bread, a hoodie at a bus stop, the feed fighting back, and a paper Juno](docs/screenshots/play.png)

There's a feed on your phone that really, *really* wants you to keep scrolling. Its posts are from **next week**, and the dates are counting down. Something in the pictures isn't right. Notice it, stop, and hold on.

A tutorial, then one full level: **Next Week**. Four acts, eight key posts, two stories hiding in one feed, three endings.

Fully offline. No ads, no accounts, no tracking, no internet permission.

## Play it

- **Swipe** like any feed. **Stop** on a post that looks wrong. When it starts pulling, **hold**, and drag back when it slips. Two thumbs is allowed.
- Which posts you stay on and **like** decides whose story you see more of.
- **Chapters** on the title screen: go back to any act you've reached. It saves as you go.
- **•••** top right: sound, vibration, reduced flashing, back to the title screen.
- **Secret debug panel**: tap the **more.** logo 5 times quickly. Change every feel value live, watch the tag scores, jump to any post.

## Change it

| Want to change… | Look in |
| --- | --- |
| How anything feels | [`www/js/config.js`](www/js/config.js): every value, with its range and what it does |
| Posts | [`www/data/posts.json`](www/data/posts.json): who, caption, comments, which picture |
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
tests/play/crowd.sh     # lots of robots: stubborn, impatient, sleepy, button-mashing
tools/build-apk.sh      # raises the version, builds download/dont-scroll.apk
```

Building needs JDK 21, the Android SDK, and the **original signing key** in `~/.dontscroll-signing/`. The key is never in this repo. Without it, a new build can't update an installed game.

Fonts: Londrina Solid and Shantell Sans (SIL Open Font License, see `www/fonts/OFL.txt`). Every picture and sound is drawn and made by code. Nothing is copied from a real app.
