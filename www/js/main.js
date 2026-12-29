// The way in: loads everything, shows the title, starts levels, and decides
// what comes after each one.
import { loadTweaks } from './config.js';
import { Game } from './game.js';
import { Feed } from './core/feed.js';
import { Story } from './core/story.js';
import { Lesson } from './core/lesson.js';
import { inherit } from './core/posts.js';
import { save } from './save.js';
import { sound } from './audio.js';
import { haptics } from './haptics.js';
import { skins } from './ui/skins.js';
import { Title } from './ui/title.js';
import { Settings, Debug } from './ui/panels.js';
import { showTutorialEnd, showRecap, hideEnd, endFrame, Ending } from './ui/ending.js';

const json = async u => (await fetch(u)).json(), $ = s => document.querySelector(s);
class App {
  constructor(posts, levels) { this.posts = posts; this.levels = levels; this.game = new Game(posts, { menu: () => this.settings.show(), debug: () => this.debug.open ? this.debug.close() : this.debug.show(), ended: kind => this.ended(kind) }); this.title = new Title($('#title')); this.settings = new Settings($('#panel'), this); this.debug = new Debug($('#debug'), this.game); this.cut = null; }
  get playing() { return !this.game.ended; }
  // Fade out, do something, fade back in.
  fade(fn) { const v = $('#veil'); v.classList.add('on'); setTimeout(() => { fn(); requestAnimationFrame(() => setTimeout(() => v.classList.remove('on'), 40)); }, 460); }

  // ── difficulty ───────────────────────────────────────
  get mode() { return save.settings().mode; }
  // Anything this mode needs that nobody has shown you yet?
  needs(mode = this.mode) { return mode !== 'easy' && Lesson.steps(this.levels['tutorial-find'], mode, save.progress().learned, true).length > 0; }
  // The slider was moved. Applies from the next post; nothing is lost.
  setMode(mode) {
    const s = save.settings(); if (s.mode === mode) return; s.mode = mode; save.setSettings(s); if (!this.playing) return; const F = this.game.feed, i = this.game.scroller.index;
    if (this.level.kind === 'story') { F.setMode(mode, i); this.game.scroller.mode === 'idle' && this.game.layout(); }
    else this.swap = mode === 'easy' !== (this.level.id === 'tutorial'); // the easy tutorial and the other one are different levels
    if (this.level.kind === 'lesson') F.setMode(mode, i);
  }
  // Settings just closed: is there something new to learn before the next post?
  settled() {
    if (!this.playing) return; const F = this.game.feed;
    if (this.swap) { this.swap = false; this.fade(() => { if (F.practice) { this.game.stop(); return this.next(); } this.play('tutorial', { from: F }); }); return; }
    if (this.level.kind === 'story' && this.needs() && this.game.stay.still && !this.game.haul) { this.game.store(); const s = save.game(); this.game.toast('quick practice first'); setTimeout(() => this.fade(() => this.practise(() => this.resume(s))), 700); }
  }
  practise(then) { const L = this.levels['tutorial-find']; this.next = then; this.begin(L, this.lesson(L, null, { practice: true }), 0); }
  lesson(L, saved, o) { const F = new Lesson(L, this.posts, saved, Object.assign({ mode: this.mode === 'easy' ? 'medium' : this.mode, learned: save.progress().learned }, o)); F.onLearn = t => save.learn([t]); return F; }

  home() {
    const p = save.progress(), old = this.saved(), tut = p.tutorial, k = Object.keys(p.found).length, all = p.endings.true, art = { scene: 'room', time: all ? 'dawn' : k > 3 ? 'late' : 'night', title: 1, who: k && !all ? 1 : 0 };
    const L = []; const on = () => this.resume(old); if (old) L.push(['Continue', () => save.chosen() ? this.title.dive(on) : this.ask('How hard?', on)]); else if (tut) L.push(['Next week', () => this.ask('Next week', () => this.play('next-week'))]); else L.push(['Start', () => this.ask('How hard?', () => this.play('tutorial'))]);
    if (tut || old) L.push(['Chapters', () => this.chapters(), 'quiet']); this.title.show(art, L, [['Settings', () => this.settings.show(), 'quiet']]); sound.play('title', 0);
  }
  // The slider, then in you go.
  ask(title, fn) { this.settings.choose(title, () => { save.setSettings(save.settings()); return this.title.open ? this.title.dive(fn) : this.fade(fn); }); }
  chapters() {
    const p = save.progress(), L = this.levels['next-week'], top = p.acts['next-week'], keys = a => L.beats.filter(b => b.key && L.acts[a].slots.includes('!' + b.id)), got = a => keys(a).filter(b => p.found[b.id]).length;
    this.settings.chapters([{ name: 'Tutorial', note: p.tutorial ? 'play it again' : '', go: () => this.ask('Tutorial', () => this.play('tutorial')) }, ...L.acts.map((a, i) => ({ name: a.title, note: `${got(i)} of ${keys(i).length} key posts`, locked: !p.tutorial || i > (top === undefined ? 0 : top), go: () => this.ask(a.title, () => this.play('next-week', { act: i })) }))]);
  }
  saved() { const s = save.game(); return s && s.v === 2 && this.levels[s.level] && !s.practice && s.entries && s.entries[s.index] && s.entries.every(e => e.kind === 'card' || this.posts[e.id]) ? s : null; }
  resume(s) { const L = this.levels[s.level], K = L.kind, easy = this.mode === 'easy';
    if (K === 'story' && this.needs()) return this.practise(() => this.resume(s));   // a harder mode, picked on the way back in
    try { const F = K === 'story' ? new Story(L, this.posts, s) : K === 'lesson' ? this.lesson(L, s, {}) : new Feed(L, this.posts, s); if (K !== 'story' && easy !== (L.id === 'tutorial')) return this.play('tutorial', { from: F }); if (F.mode !== this.mode && F.setMode) F.setMode(this.mode, s.index); this.begin(L, F, s.index); } catch (e) { console.warn(e); this.play(s.level); } }
  play(id, opts = {}) {
    const s = save.settings(), p = save.progress(); s.plays++; save.setSettings(s); if (id === 'tutorial' || id === 'tutorial-find') return this.tutorial(opts, s.plays);
    if (this.needs()) return this.practise(() => this.play(id, opts));
    const L = this.levels[id]; this.begin(L, new Story(L, this.posts, null, Object.assign({ found: p.found, mode: this.mode }, opts)), 0);
  }
  // Two tutorials: staying (easy) and searching (everything else).
  // from: a tutorial already under way, whose words you keep. missed: just the ones that got away.
  tutorial(o, n) {
    const words = F => F.beats.slice(0, 5).map(b => ['revealed', 'known'].includes(b.result));
    if (this.mode === 'easy') { const L = this.levels.tutorial, lv = Object.assign({}, L, { seed: L.seed + n * 97 }), old = o.missed || o.from; this.begin(lv, old ? Feed.retryMissed(lv, this.posts, { beats: words(old).map(w => ({ tries: 0, result: w ? 'revealed' : null })), algo: old.algo }) : new Feed(lv, this.posts), 0); return; }
    const L = this.levels['tutorial-find'], old = o.missed || o.from, F = this.lesson(L, null, o.missed ? { only: L.beats.filter((b, i) => !words(old)[i] && !b.extra).map(b => b.id) } : o.from ? { rest: true } : {}); if (old) words(old).forEach((w, i) => { if (w) F.beats[i].result = 'known'; }); this.begin(L, F, 0);
  }
  begin(level, feed, i) { if (this.cut) { this.cut.end(); this.cut = null; } hideEnd(); this.swap = false; this.level = level; this.game.start(level, feed, i); }
  leave() { this.fade(() => { this.game.stop(); this.home(); }); }
  // Only offered once you've finished it before.
  skip() { const p = this.game.feed.practice; this.fade(() => { this.game.stop(); if (p) { save.learn(this.game.feed.steps.flatMap(s => s.teaches || [])); this.next(); } else { save.setGame(null); this.play('next-week'); } }); }

  ended(kind) {
    const F = this.game.feed; if (kind === 'practice') { this.fade(() => this.next()); return; } save.setGame(null);
    if (kind === 'tutorial') { save.edit(p => { p.tutorial = true; }); sound.play('act', 0.2); showTutorialEnd(F, k => k === 'next' ? this.settings.choose('Next week', () => this.fade(() => this.play('next-week'))) : this.fade(() => this.play('tutorial', k === 'missed' ? { missed: F } : {}))); return; }
    const mode = F.played, p = save.edit(p => { p.endings[kind] = true; if (kind === 'true') p.beaten[mode] = true; }), keys = this.level.beats.filter(b => b.key), death = kind === 'true' && mode === 'death' && keys.every(b => p.best[b.id] >= 3); if (death) save.edit(p => { p.deathwish = true; });
    this.fade(() => { sound.play(kind === 'true' ? 'dawn' : 'quiet', 0); this.show(this.level.endings[kind], mode, () => death ? this.fade(() => { sound.play('quiet', 0); this.show(this.level.endings.death, mode, () => this.fade(() => { this.recap(kind, mode, true); })); }) : this.fade(() => this.recap(kind, mode))); });
  }
  show(def, mode, then) { if (this.cut) this.cut.end(); this.cut = new Ending(def, then, mode); }
  recap(kind, mode, death) { if (this.cut) { this.cut.end(); this.cut = null; } const p = save.progress(), L = this.levels['next-week'], miss = L.beats.filter(b => b.key && !p.found[b.id]).map(b => b.id); showRecap(L, this.posts, p, kind, { mode, death }, k => this.fade(() => { if (k === 'missed') this.play('next-week', { only: miss, act: 0 }); else { hideEnd(); this.home(); } })); }

  frame(now) { const dt = Math.min(0.05, Math.max(0, (now - (this.last || now)) / 1000)); this.last = now; if (!this.game.paused) { this.title.frame(dt); if (this.cut) this.cut.frame(dt); endFrame(dt); } this.game.frame(now); }
  // Android back: close whatever's open, then settings, then let go of the app.
  back() { if (this.debug.open) { this.debug.close(); return true; } if (this.settings.open) { this.settings.close(); return this.playing || !this.title.open; } if (this.title.open) return false; this.settings.show(); return true; }
}

async function boot() {
  loadTweaks(); save.upgrade(); const [posts, names] = await Promise.all([json('data/posts.json').then(inherit), json('data/levels/index.json')]), levels = {}; for (const n of names) levels[n] = await json(`data/levels/${n}.json`); Object.assign(levels['next-week'], await json('data/hunts.json'));
  await Promise.all(['400 20px "Londrina Solid"', '900 20px "Londrina Solid"', '900 20px Londrina', '500 20px "Shantell Sans"', '700 20px "Shantell Sans"'].map(f => document.fonts.load(f))).catch(() => {}); skins();
  const app = new App(posts, levels), game = app.game; app.home();
  const hidden = () => document.hidden ? game.pause() : game.resume(); document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', () => game.pause()); window.addEventListener('pageshow', hidden);
  window.addEventListener('pointerdown', () => sound.unlock(), true); window.onAndroidBack = () => app.back(); window.addEventListener('resize', () => { if (app.title.scene) app.title.scene.fit(); if (app.cut) app.cut.scene.fit(); });
  const loop = now => { requestAnimationFrame(loop); app.frame(now); }; requestAnimationFrame(loop); window.game = game; window.app = app; window.ready = true;
}
boot();
