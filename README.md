# Don't Scroll *(working title)*

### 📲 [Download the latest APK](https://github.com/tobyhome12345-commits/Scroll-app/raw/claude/cool-brahmagupta-9t4wfi/download/dont-scroll.apk)

Open that link on an Android phone (7.0 or newer), tap the file, and allow installs from your browser if it asks. New versions install right over the old one.

![Beach post, loading screen, cute post, combo finale, reveal](docs/screenshots/play.png)

You've found a phone with one app open: a feed that really, *really* wants you to keep scrolling. It's hiding something. Notice what's off, stop, and hold on.

Fully offline. No ads, no accounts, no tracking, no internet permission.

## Play it

- **Swipe** like any feed. **Stop** on a post that feels wrong. When it starts pulling, **hold**, and drag back when it slips.
- **•••** top right: sound, vibration, start over.
- **Secret debug panel**: tap the **more.** logo 5 times quickly. Change every feel value live, watch the tag scores, jump to any post.

## Change it

| Want to change… | Look in |
| --- | --- |
| How anything feels | [`www/js/config.js`](www/js/config.js): every value, with its range and what it does |
| Posts | [`www/data/posts.json`](www/data/posts.json) |
| Levels | [`www/data/levels/`](www/data/levels): add a file, list it in `index.json` |
| What the feed learns | [`www/js/core/algorithm.js`](www/js/core/algorithm.js): pure logic, no screen code |
| Distractions | [`www/js/distractions/`](www/js/distractions) (rules) and [`www/js/ui/distractview.js`](www/js/ui/distractview.js) (looks) |

A level is a list of `beats` (secrets). Each has a `word` to reveal, three `forms` (the disguises it comes back in), a `gap` (normal posts before it) and a `panic` (which distractions, how long, how strong).

## Run, test, build

```sh
npm install
npm start               # play in a browser
npm test                # rules and difficulty
npm run play            # robot players finish the whole tutorial
tools/build-apk.sh      # raises the version, builds download/dont-scroll.apk
```

Building needs JDK 21, the Android SDK, and the **original signing key** in `~/.dontscroll-signing/`. The key is never in this repo. Without it, a new build can't update an installed game.

Font: Fredoka (SIL Open Font License, see `www/fonts/OFL.txt`). All pictures and sounds are drawn and made by code.
