import { loadTweaks } from './config.js';
import { Game } from './game.js';
import { Feed } from './core/feed.js';
import { save } from './save.js';
import { Settings, Debug } from './ui/panels.js';

const json = async u => (await fetch(u)).json();

async function boot() {
  loadTweaks();
  const [posts, levels] = await Promise.all([json('data/posts.json'), json('data/levels/index.json')]);
  const level = await json(`data/levels/${levels[0]}.json`);
  await Promise.all([document.fonts.load('600 20px Fredoka'), document.fonts.load('400 20px Fredoka')]).catch(() => {});
  const game = new Game(posts, level), settings = new Settings(document.querySelector('#panel'), game), debug = new Debug(document.querySelector('#debug'), game);
  game.hooks = { menu: () => settings.show(), debug: () => debug.open ? debug.close() : debug.show() };

  const old = save.game();
  let feed = null, index = 0;
  if (old && old.v === 1 && old.level === level.id && old.entries && old.entries.every(e => posts[e.id])) { try { feed = new Feed(level, posts, old); index = old.index; } catch { feed = null; } }
  if (!feed) { const s = save.settings(); feed = new Feed(Object.assign({}, level, { seed: level.seed + s.plays * 97 }), posts); index = 0; }
  game.start(feed, index);

  const hidden = () => document.hidden ? game.pause() : game.resume();
  document.addEventListener('visibilitychange', hidden);
  window.addEventListener('pagehide', () => game.pause());
  window.addEventListener('pageshow', hidden);
  // Android back: close whatever's open, then settings, then let go of the app.
  window.onAndroidBack = () => { if (debug.open) { debug.close(); return true; } if (settings.open) { settings.close(); return false; } settings.show(); return true; };

  const loop = now => { game.frame(now); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  window.game = game;
}
boot();
