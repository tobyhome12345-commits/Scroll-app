// The way in: loads everything, shows the title, starts the story, and decides
// what comes after it.
import { loadTweaks } from './config.js';
import { Game } from './game.js';
import { Story } from './core/story.js';
import { inherit } from './core/posts.js';
import { warm } from './ui/papers.js';
import { save } from './save.js';
import { sound } from './audio.js';
import { music } from './music/index.js';
import { ears } from './ears.js';
import { haptics } from './haptics.js';
import { Intro } from './intro.js';
import { skins } from './ui/skins.js';
import { Title } from './ui/title.js';
import { Turns } from './ui/turns.js';
import { boot as wake } from './ui/boot.js';
import { Notes } from './ui/notes.js';
import { Settings, Debug } from './ui/panels.js';
import { showRecap, hideEnd, Ending } from './ui/ending.js';

const json = async u => (await fetch(u)).json(), $ = s => document.querySelector(s), ID = 'next-week';
class App {
  constructor(posts, levels) {
    this.posts = posts; this.levels = levels; this.level = levels[ID];
    this.game = new Game(posts, { menu: () => { this.settings.show(); music.leaving(); }, over: () => this.game.feed.ending(save.progress()), notes: () => this.showNotes(), debug: () => this.debug.open ? this.debug.close() : this.debug.show(), ended: kind => this.ended(kind) });
    this.title = new Title($('#title')); this.notes = new Notes($('#notes')); this.settings = new Settings($('#panel'), this); this.debug = new Debug($('#debug'), this.game); this.cut = null; this.intro = null; this.turns = new Turns($('#veil'));
  }
  get playing() { return !this.game.ended; }
  // Cover it all up with paper, do something, and take the paper away. (see turns.js)
  fade(fn, kind = 'page') { this.turns.go(kind, fn); }
  showNotes() { this.game.breathe(); this.notes.show(this.game.feed, this.game.entry); }

  // ── difficulty ───────────────────────────────────────
  get mode() { return save.settings().mode; }
  // The slider was moved. Applies from the next post; nothing is lost.
  setMode(mode) {
    const s = save.settings(); if (s.mode === mode) return; s.mode = mode; save.setSettings(s); this.title.again({ mode }); if (!this.playing) return; music.mode = mode;
    this.game.feed.setMode(mode, this.game.scroller.index); if (this.game.scroller.mode === 'idle') this.game.layout(); this.game.showStrikes();
  }
  settled() {}

  // ── title ────────────────────────────────────────────
  home(note) {
    const p = save.progress(), old = this.saved(), k = Object.keys(p.found).length, all = p.endings.true, been = Object.keys(p.endings).length || p.acts[ID] > 0, end = all ? 'true' : p.endings.juno && p.endings.shadow ? p.last : p.endings.juno ? 'juno' : p.endings.shadow ? 'shadow' : null, L = [];
    // Your room, as you left it. Whoever you got out is here. Whoever you didn't is knocking on the glass.
    const F = p.found, cards = Object.assign({}, p.endings, p.deathwish ? { death: true } : {}), art = { time: all ? 'dawn' : end ? 'dusk' : k > 3 ? 'late' : 'night', mode: this.mode, who: k && !end ? 1 : 0, mate: all || end === 'juno' ? 1 : 0, stuck: all ? 0 : end === 'juno' ? 'shadow' : end === 'shadow' ? 'juno' : 0, cards, been, found: Object.keys(F), hurt: end ? 4 : Math.min(4, p.acts[ID] || 0), healed: !!all, tiny: !!p.deathwish };
    // One big button for whatever you most likely want. The rest are small.
    const again = [old || been ? 'Start again' : 'Start', () => this.ask('How hard?', () => this.play())]; if (old) L.push(again); if (been) L.push(['Chapters', () => this.chapters()]); L.push(['Settings', () => this.settings.show()]);
    this.title.cards = c => this.settings.gallery(cards, c); this.title.show(art, old ? ['Continue', () => this.title.dive(() => this.resume(old))] : again, L); sound.play(''); music.begin(this.mode, Date.now() & 0xffff, 0, {}); music.go('title');
    if (note) this.settings.tell('The story’s been rebuilt!', 'It’s got a proper beginning now, and lots of new things to do. So it starts from the first page. Your endings and settings are still here.');
  }
  // The slider, then in you go.
  ask(title, fn) { this.settings.choose(title, () => { save.setSettings(save.settings()); return this.title.open ? this.title.dive(fn) : this.fade(fn, 'deal'); }); }
  chapters() {
    const p = save.progress(), L = this.level, top = p.acts[ID] || 0, F = new Story(L, this.posts), keys = a => F.keys.filter(b => F.actOf(b.id) === a), got = a => keys(a).filter(b => p.found[b.id]).length;
    this.settings.chapters(L.acts.map((a, i) => ({ name: a.title, got: got(i), of: keys(i).length, locked: i > top, go: () => this.ask(a.title, () => this.play(i ? { act: i } : {})) })));
  }

  // ── playing ──────────────────────────────────────────
  // Saves from before the rebuild (v < 3) can't carry on: save.upgrade() clears them.
  saved() { const s = save.game(); try { return s && s.v === 3 && s.level === ID && s.entries && s.entries[s.index] && s.entries.every(e => e.kind === 'card' || this.posts[e.id] && (!e.enc || this.level.encounters[e.enc])) ? s : null; } catch { return null; } }
  resume(s) { try { const F = new Story(this.level, this.posts, s); if (F.mode !== this.mode) F.setMode(this.mode, s.index); this.begin(F, s.index); } catch (e) { console.warn(e); save.setGame(null); this.play(); } }
  // From the top (with the pier first), or from a later chapter.
  play(opts = {}) {
    const p = save.progress(), top = !opts.act && !opts.only; if (top && p.acts[ID] > 0) save.edit(p => { p.runs++; });
    const go = born => this.begin(new Story(this.level, this.posts, null, Object.assign({ found: top ? {} : opts.only ? Object.fromEntries(Object.entries(p.found).filter(([k]) => !opts.only.includes(k))) : p.found, mode: this.mode, run: save.progress().runs, scores: halve(p.scores), born }, opts)), 0);
    if (!top) return go(); this.clear(); this.intro = new Intro(() => { const b = this.intro.born; this.fade(() => { this.clear(); go(b); }, 'hole'); });
  }
  clear() { if (this.cut) { this.cut.end(); this.cut = null; } if (this.intro) { this.intro.end(); this.intro = null; } hideEnd(); }
  begin(F, i) { this.clear(); this.game.start(this.level, F, i); }
  leave() { this.fade(() => { this.clear(); this.game.stop(); this.home(); }); }

  // ── the end ──────────────────────────────────────────
  ended(kind) {
    const F = this.game.feed; const was = save.progress(); kind = F.ending(was); const gap = F.gap(kind, was), mode = F.played, keys = F.keys; save.setGame(null); const p = save.edit(p => { p.endings[kind] = true; p.last = kind; if (kind === 'true') p.beaten[mode] = true; p.scores = F.algo.scores; p.notes = [...new Set([...(p.notes || []), ...F.notes.slice(F.prior || 0)])]; }), death = kind === 'true' && mode === 'death' && keys.every(b => p.best[b.id] >= 3), E = this.level.endings; if (death) save.edit(p => { p.deathwish = true; });
    const recap = d => this.fade(() => this.recap(F, kind, mode, d), 'hole'); this.fade(() => { this.game.empty(); sound.play(''); if (!music.want || music.want.place !== 'end') music.go('end', { kind }); this.show(E[kind], mode, F.born, () => death ? this.fade(() => { music.go('end', { kind: 'shadow', n: 'death' }); this.show(E.death, mode, F.born, () => recap(true)); }, 'fold') : recap(), gap); }, 'rip');
  }
  show(def, mode, born, then, gap) { this.clear(); this.cut = new Ending(def, then, mode, born, gap); }
  recap(F, kind, mode, death) { this.clear(); const q = save.progress(), p = Object.assign({}, q, { found: kind !== 'true' && F.keys.every(b => q.found[b.id]) ? F.found : q.found }), miss = F.keys.filter(b => !p.found[b.id]).map(b => b.id); showRecap(F, this.posts, p, kind, { mode, death }, k => this.fade(() => { if (k === 'missed') this.play({ only: miss }); else { hideEnd(); this.home(); } }, k === 'missed' ? 'deal' : 'page')); }

  frame(now) { const dt = Math.min(0.05, Math.max(0, (now - (this.last || now)) / 1000)); this.last = now; if (!this.game.paused) { this.title.frame(dt); if (this.cut) this.cut.frame(dt); if (this.intro) this.intro.frame(dt); } if (!this.notes.open && !this.settings.open) this.game.frame(now); else this.game.idleFrame(dt); }
  // Android back: close whatever's open, then settings, then let go of the app.
  back() { if (this.debug.open) { this.debug.close(); return true; } if (this.notes.open) { this.notes.close(); return true; } if (this.settings.open) { this.settings.close(); return this.playing || !this.title.open; } if (this.title.open) return false; this.settings.show(); return true; }
}
// Last time's favourites still count, but only half.
const halve = s => { const o = {}; for (const k in s || {}) o[k] = s[k] / 2; return o; };

async function boot() {
  const open = wake();
  loadTweaks(); const news = save.upgrade(); const [posts, names, hunts] = await Promise.all([json('data/posts.json').then(inherit), json('data/levels/index.json'), json('data/hunts.json')]), levels = {}; for (const n of names) levels[n] = await json(`data/levels/${n}.json`); Object.assign(levels[ID], hunts);
  await Promise.all(['400 20px "Londrina Solid"', '900 20px "Londrina Solid"', '900 20px Londrina', '500 20px "Shantell Sans"', '700 20px "Shantell Sans"'].map(f => document.fonts.load(f))).catch(() => {}); skins();
  const app = new App(posts, levels), game = app.game; ears.app = app; app.home(news); ears.start();
  const hidden = () => { if (document.hidden) game.pause(); else if (game.paused) { game.resume(); ears.start(); } }; document.addEventListener('visibilitychange', hidden); window.addEventListener('pagehide', () => game.pause()); window.addEventListener('pageshow', hidden);
  window.addEventListener('pointerdown', () => { if (!app.settings.open) ears.unhush(); sound.unlock(); }, true); window.onAndroidBack = () => app.back(); window.addEventListener('resize', () => { app.title.fit(); for (const x of [app.cut && app.cut.scene, app.intro && app.intro.scene]) if (x) x.fit(); });
  const loop = now => { requestAnimationFrame(loop); app.frame(now); }; requestAnimationFrame(loop); window.game = game; window.app = app; warm(); window.ready = true; requestAnimationFrame(() => requestAnimationFrame(open));
}
boot();
