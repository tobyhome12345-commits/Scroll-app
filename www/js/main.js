// The way in: loads everything, shows the title, starts levels, and decides
// what comes after each one.
import { loadTweaks } from './config.js';
import { Game } from './game.js';
import { Feed } from './core/feed.js';
import { Story } from './core/story.js';
import { save } from './save.js';
import { sound } from './audio.js';
import { haptics } from './haptics.js';
import { skins } from './ui/skins.js';
import { Title } from './ui/title.js';
import { Settings, Debug } from './ui/panels.js';
import { showTutorialEnd, showRecap, hideEnd, Ending } from './ui/ending.js';

const json = async u => (await fetch(u)).json(), $ = s => document.querySelector(s);
// A post can start from another one: {"from": "bakery", "caption": …}
const inherit = posts => { const get = id => { const p = posts[id]; if (!p.from) return p; const b = get(p.from); return posts[id] = Object.assign({}, b, p, { from: undefined, art: Object.assign({}, b.art, p.art) }); }; for (const id in posts) get(id); return posts; };

class App {
  constructor(posts, levels) { this.posts = posts; this.levels = levels; this.game = new Game(posts, { menu: () => this.settings.show(), debug: () => this.debug.open ? this.debug.close() : this.debug.show(), ended: kind => this.ended(kind) }); this.title = new Title($('#title')); this.settings = new Settings($('#panel'), this); this.debug = new Debug($('#debug'), this.game); this.cut = null; }
  get playing() { return !this.game.ended; }
  // Fade out, do something, fade back in.
  fade(fn) { const v = $('#veil'); v.classList.add('on'); setTimeout(() => { fn(); requestAnimationFrame(() => setTimeout(() => v.classList.remove('on'), 40)); }, 460); }

  home() {
    const p = save.progress(), old = this.saved(), tut = p.tutorial, k = Object.keys(p.found).length, all = p.endings.true, art = { scene: 'room', time: all ? 'dawn' : k > 3 ? 'late' : 'night', title: 1, who: k && !all ? 1 : 0 };
    const L = []; if (old) L.push(['Continue', () => this.title.dive(() => this.resume(old))]); else if (tut) L.push(['Next week', () => this.title.dive(() => this.play('next-week'))]); else L.push(['Start', () => this.title.dive(() => this.play('tutorial'))]);
    if (tut || old) L.push(['Chapters', () => this.chapters(), 'quiet']); this.title.show(art, L, [['Settings', () => this.settings.show(), 'quiet']]); sound.play('title', 0);
  }
  chapters() {
    const p = save.progress(), L = this.levels['next-week'], top = p.acts['next-week'], go = fn => () => this.title.open ? this.title.dive(fn) : fn(), keys = a => L.beats.filter(b => b.key && L.acts[a].slots.includes('!' + b.id)), got = a => keys(a).filter(b => p.found[b.id]).length;
    this.settings.chapters([{ name: 'Tutorial', note: '', go: go(() => this.play('tutorial')) }, ...L.acts.map((a, i) => ({ name: a.title, note: `${got(i)} of ${keys(i).length} key posts`, locked: !p.tutorial || i > (top === undefined ? 0 : top), go: go(() => this.play('next-week', { act: i })) }))]);
  }
  saved() { const s = save.game(); return s && s.v === 2 && this.levels[s.level] && s.entries && s.entries[s.index] && s.entries.every(e => e.kind === 'card' || this.posts[e.id]) ? s : null; }
  resume(s) { const L = this.levels[s.level]; try { const F = L.kind === 'story' ? new Story(L, this.posts, s) : new Feed(L, this.posts, s); this.begin(L, F, s.index); } catch { this.play(s.level); } }
  play(id, opts = {}) {
    const L = this.levels[id], s = save.settings(); s.plays++; save.setSettings(s); const lv = Object.assign({}, L, { seed: L.seed + s.plays * 97 });
    const F = L.kind === 'story' ? new Story(L, this.posts, null, Object.assign({ found: save.progress().found }, opts)) : opts.missed ? Feed.retryMissed(lv, this.posts, opts.missed) : new Feed(lv, this.posts); this.begin(L.kind === 'story' ? L : lv, F, 0);
  }
  begin(level, feed, i) { if (this.cut) { this.cut.end(); this.cut = null; } hideEnd(); this.level = level; this.game.start(level, feed, i); }
  leave() { this.fade(() => { this.game.stop(); this.home(); }); }

  ended(kind) {
    const F = this.game.feed; save.setGame(null);
    if (kind === 'tutorial') { save.edit(p => { p.tutorial = true; }); sound.play('act', 0.2); showTutorialEnd(F, k => this.fade(() => k === 'next' ? this.play('next-week') : this.play('tutorial', k === 'missed' ? { missed: F } : {}))); return; }
    save.edit(p => { p.endings[kind] = true; }); this.fade(() => { sound.play(kind === 'true' ? 'dawn' : 'quiet', 0); this.cut = new Ending(this.level.endings[kind], () => this.fade(() => { this.cut.end(); this.cut = null; this.recap(kind); })); });
  }
  recap(kind) { const p = save.progress(), L = this.levels['next-week'], miss = L.beats.filter(b => b.key && !p.found[b.id]).map(b => b.id); showRecap(L, this.posts, p.found, kind, k => this.fade(() => { if (k === 'missed') this.play('next-week', { only: miss, act: 0 }); else { hideEnd(); this.home(); } })); }

  frame(now) { const dt = Math.min(0.05, Math.max(0, (now - (this.last || now)) / 1000)); this.last = now; if (!this.game.paused) { this.title.frame(dt); if (this.cut) this.cut.frame(dt); } this.game.frame(now); }
  // Android back: close whatever's open, then settings, then let go of the app.
  back() { if (this.debug.open) { this.debug.close(); return true; } if (this.settings.open) { this.settings.close(); return this.playing || !this.title.open; } if (this.title.open) return false; this.settings.show(); return true; }
}

async function boot() {
  loadTweaks(); const [posts, names] = await Promise.all([json('data/posts.json').then(inherit), json('data/levels/index.json')]), levels = {}; for (const n of names) levels[n] = await json(`data/levels/${n}.json`);
  await Promise.all(['400 20px "Londrina Solid"', '900 20px "Londrina Solid"', '900 20px Londrina', '500 20px "Shantell Sans"', '700 20px "Shantell Sans"'].map(f => document.fonts.load(f))).catch(() => {}); skins();
  const app = new App(posts, levels), game = app.game; app.home();
  const hidden = () => document.hidden ? game.pause() : game.resume(); document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', () => game.pause()); window.addEventListener('pageshow', hidden);
  window.addEventListener('pointerdown', () => sound.unlock(), true); window.onAndroidBack = () => app.back(); window.addEventListener('resize', () => { if (app.title.scene) app.title.scene.fit(); if (app.cut) app.cut.scene.fit(); });
  const loop = now => { requestAnimationFrame(loop); app.frame(now); }; requestAnimationFrame(loop); window.game = game; window.app = app; window.ready = true;
}
boot();
