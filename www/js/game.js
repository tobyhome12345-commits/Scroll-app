// Ties a level together: feed (what), scroller (where), stay (what happens
// when you stop), and the screen, sound and vibration that go with them.
import { cfg } from './config.js';
import { frame, fitFrame } from './frame.js';
import { hit } from './core/hunt.js';
import { LIES, tricksIn } from './core/fight.js';
import { Scroller } from './core/scroller.js';
import { Stay } from './core/stay.js';
import { Finale } from './core/finale.js';
import { Touch, releaseVelocity } from './core/touch.js';
import { Rng } from './core/rng.js';
import { Card, stamp, dateOf, words } from './ui/card.js';
import { Calendar, Pop } from './ui/hud.js';
import { makePlay } from './play/index.js';
import { makeView } from './ui/distractview.js';
import { Heave } from './ui/heave.js';
import { Tug } from './ui/tug.js';
import { Shout } from './ui/shout.js';
import { logo } from './ui/skins.js';
import { Dangle } from './ui/lurk.js';
import { Frame } from './ui/frame.js';
import { music } from './music/index.js';
import { sound } from './audio.js';
import { haptics } from './haptics.js';
import { save } from './save.js';

const $ = s => document.querySelector(s), clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const text = (el, s) => { if (el.textContent !== s) el.textContent = s; };

export class Game {
  // hooks: menu(), notes(), debug(), ended(kind)
  constructor(posts, hooks) {
    this.posts = posts; this.hooks = hooks; this.root = $('#feed'); this.over = $('#over'); this.ringEl = $('#ring'); this.ringI = $('#ring i'); this.ringB = $('#ring b'); this.ringA = $('#ring u'); this.ringS = $('#ring em'); this.ringT = $('#ring span');
    this.ghost = $('#ghost'); this.markEl = $('#mark'); this.mark = $('#mark canvas'); this.peek = $('#peek'); this.strikeEl = $('#strikes'); this.tipEl = $('#tip'); this.begEl = $('#beg'); this.big = new Shout(this.begEl); this.toastEl = $('#toast'); this.stripEl = $('#strip'); this.bookEl = $('#book'); this.today = new Calendar($('#today')); this.mo = new Pop($('#mo')); this.edge = new Frame($('#edge')); this.dangle = new Dangle(this);
    this.cards = [0, 1, 2, 3].map(() => new Card(this.root)); this.views = []; this.calm = false;
    this.rng = new Rng((Date.now() & 0xffff) + 1); this.time = 0; this.last = 0; this.paused = false; this.scale = null; this.slow = 0; this.log = []; this.ended = true;
    this.scroller = new Scroller({ canGo: i => i >= 0 && !this.ended && this.feed.ensure(i), target: (i, from) => this.onTarget(i, from), land: i => this.onLand(i), pass: i => { this.feed.ensure(i); this.arrived = i; this.since = 0; sound.pass(); }, dragStart: () => { this.idle = 0; } });
    const on = {
      tension: () => { this.beatIn = 0.1; }, warn: () => { sound.hush1(); haptics.stop(); music.found(); }, panic: back => this.onPanic(back), distraction: list => this.onDistraction(list),
      survived: () => this.onSurvived(), revealed: () => this.onRevealed(), lost: (how, v) => this.onLost(how, v), reset: () => { this.releaseFeed(); }, beg: on => this.onBeg(on), over: () => this.onOver(), lull: s => this.onLull(s), fade: () => { this.say('fine.', 2); sound.land(); },
    };
    this.watch = new Stay(on); this.finale = new Finale(on); this.stay = this.watch;
    this.touch = new Touch($('#app'), {
      down: f => this.fingerDown(f), move: f => this.fingerMove(f), up: (f, c) => this.fingerUp(f, c), extra: f => { this.hold = null; if (this.stay.gripping) this.pokeAt(f); else if (this.play && this.play.multi && this.mine) { const o = this.mine; this.mine = null; this.play.up(o); return true; } },
      wants: f => !this.stay.gripping && !this.mine && this.scroller.wants(f), take: f => { this.idle = 0; this.downTarget = f.target; this.scroller.take(f); },
    });
    window.addEventListener('resize', () => this.resize()); this.resize(); this.name('more.');
  }

  // ── starting and stopping ───────────────────────────
  start(level, feed, index = 0) {
    this.bitten = 0; this.edge.key = null; this.edge.gone = false;
    this.level = level; this.feed = feed; this.ended = false; this.arrived = null; this.idle = 0; this.taps = null; this.said = 0; this.mine = this.also = null; this.unplay(); this.hint(''); this.mo.hide(); this.told = {}; this.moAt = 6; this.stuckFor = 0; this.since = 0; this.overT = 0; this.name('more.'); this.hold = null; this.haul = null; this.scroller.locked = false;
    this.calmDown(); this.touch.clear(); this.unview(); this.empty(); this.today.clear(); this.badge(false);
    feed.ensure(index); this.scroller.jump(index); this.scroller.locked = false; music.begin(feed.mode, (feed.born || 1) % 65521 + feed.run * 17, this.feed.entries[index].act || 0, this.known()); this.layout(); const c = this.cardFor(index); c.stage.finish(); this.shown(c); this.onLand(index);
  }
  empty() { for (const c of this.cards) { c.drop(); c.move(this.H * 2, 2); } }
  calmDown() { this.watch.clear(); this.finale.clear(); this.stay = this.watch; this.begEl.style.opacity = '0'; this.big.set(''); }
  store() { if (!this.ended && this.feed) save.setGame(this.feed.serialize(this.scroller.index)); }
  stop() { this.store(); this.ended = true; this.calmDown(); this.unview(); this.unplay(); this.empty(); this.hint(''); this.mo.hide(); this.strikeEl.classList.remove('on'); this.today.clear(); this.touch.clear(); haptics.stop(); }

  pause() {
    if (this.paused) return; this.paused = true; this.letGo(); this.touch.clear(); this.scroller.grab = null;
    if (!this.ended) { this.hold = null; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); this.calmly(); this.store(); } haptics.stop(); sound.sleep();
  }
  resume() { if (!this.paused) return; this.paused = false; this.last = 0; }
  calmly() { if (this.haul) return; const s = this.stay; if (s.opts && s.opts.hunt && (s.state === 'tension' || s.state === 'warn')) this.scroller.locked = false; s.interrupt(); }
  // Settings open: panics take a breather.
  // The play's finger has gone, whether it lifted or not.
  letGo() { const f = this.mine || this.also; this.mine = this.also = null; if (f && this.play) this.play.up(f, true); }
  breathe() { this.letGo(); this.touch.clear(); this.scroller.grab = null; this.hold = null; if (this.ended) return; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); this.calmly(); haptics.stop(); }

  resize() { fitFrame($('#app')); this.W = $('#app').clientWidth || 400; this.H = $('#app').clientHeight || 800; this.scroller.height = this.H; this.applyScale(); for (const c of this.cards) c.y = null; if (this.edge && this.edge.key) this.edge.set({}); }
  applyScale() { const s = Math.min(this.scale || cfg.look.renderScale, (window.devicePixelRatio || 1) * frame.k, 3); for (const c of this.cards) c.size(this.W, this.H, Math.max(0.6, s)); }
  setCalm(v) { this.calm = v; for (const c of this.cards) c.calm = v; }

  // ── fingers ──────────────────────────────────────────
  fingerDown(f) {
    sound.unlock(); if (this.ended) return; const b = f.target && f.target.closest && f.target.closest('#hud [data-tap]'); if (b) { this.unpoke(); this.poked = b; b.classList.add('poke'); } this.idle = 0; this.downTarget = f.target; const s = this.stay;
    if (s.gripping) {
      if (this.pokeAt(f)) f.poke = true; s.press(f.y / this.H, f.x / this.W); const deep = Math.min(1, Math.abs(s.fight.caught) / 0.25); sound.grab(deep); if (s.fight.wasDanger > 0.35 && !s.def) { this.say('hey!', 1.1); sound.save(); haptics.send([30, 40, 60], [1, 0, .8]); } haptics.thud(0.4 + 0.5 * deep, 20 + 30 * deep); this.catchT = this.time; return;
    }
    const p = this.play && !this.scroller.moving && !this.haul ? this.play : null, got = p && this.mine !== f ? p.down(f) : false; this.taken = got === true; if (got === true) { this.mine = f; this.hold = null; return; } this.also = got === 'maybe' ? f : null;
    if (s.state !== 'beg') this.scroller.down(f); this.startHold(f);
  }
  pokeAt(f) { const t = f.target && f.target.closest && f.target.closest('[data-poke]'); if (t && this.stay.poke(t.dataset.poke)) { haptics.send([20, 30, 20, 30, 40], [.7, 0, .7, 0, .9]); return true; } return false; }
  // Plays can take a finger away from the feed, or hand it back.
  keep(f) { this.mine = f; this.also = null; this.scroller.grab = null; this.hold = null; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); }
  release(f) { this.mine = this.also = null; if (!this.scroller.locked) { this.scroller.take(f); this.idle = 0; } }
  fingerMove(f) { if (this.mine === f) { if (this.play) this.play.move(f); return; } if (this.also === f && this.play) { this.play.move(f); if (this.mine === f) return; } const h = this.hold; if (h && !h.done && (this.scroller.grab && this.scroller.grab.moved || Math.hypot(f.x - h.x, f.y - h.y) > cfg.search.wobble)) this.hold = null; if (!this.stay.gripping && !this.ended) this.scroller.move(f); }
  unpoke() { if (this.poked) this.poked.classList.remove('poke'); this.poked = null; }
  fingerUp(f, cancelled) {
    this.unpoke();
    if (this.ended) return; const pl = this.play, held = this.hold && this.hold.t > cfg.search.ringAfter + 0.1; if (this.hold && this.hold.play && pl && pl.unpress) pl.unpress(); this.hold = null; if (this.mine === f) { this.mine = null; if (pl) pl.up(f, cancelled); return; } if (this.also === f) { this.also = null; if (pl) pl.up(f, cancelled); }
    const s = this.stay, moved = Math.abs(f.y - f.y0) > cfg.scroll.touchSlop || Math.abs(f.x - f.x0) > 14, quick = (f.tUp || 0) - f.t0 < 380;
    if (s.gripping) { const side = s.opts.axis === 'x'; s.lift(cancelled || side ? 0 : -releaseVelocity(f) / this.H, side ? 0 : (f.y0 - f.y) / this.H); if (s.gripping) sound.slip(); return; }
    const g = this.scroller.grab, wasDrag = g && g.moved, speed = -releaseVelocity(f) / this.H, dir = this.scroller.up(f, cancelled);
    if (dir) sound.swipe(Math.abs(speed), dir);
    if (!moved && quick && !held && !wasDrag && !cancelled && !f.handover) this.tap(f);
  }
  tap(f) {
    const hit = f.target && f.target.closest ? f.target.closest('[data-tap]') : null, what = hit && hit.dataset.tap, now = this.time;
    if (what === 'menu') { sound.tap(); return this.hooks.menu(); }
    if (what === 'notes') { sound.tap(); this.badge(false); return this.hooks.notes(); }
    if (what === 'mark') { this.marks = (this.marks || []).filter(t => now - t < 2.2); this.marks.push(now); if (this.marks.length >= 5) { this.marks = []; this.hooks.debug(); } return; }
    if (this.entry.kind === 'card' || this.entry.kind === 'finale') return;
    if (what === 'like') return this.like(!this.entry.liked);
    if (this.taps && now - this.taps.t < 0.34 && Math.hypot(this.taps.x - f.x, this.taps.y - f.y) < 60) { this.taps = null; this.burst(f.x, f.y); this.like(true); }
    else { this.taps = { t: now, x: f.x, y: f.y }; this.boop(f); }
  }
  // Prod the picture and somebody says something.
  boop(f) { const c = this.cardFor(this.scroller.index); if (!this.stay.still || !c || c.entry.revealed) return; const k = c.stage.w / this.W; c.prod = { x: f.x * k, y: f.y * k, t: 0, who: null }; c.next = 0; }
  // Each of them says their own things, in their own voice.
  prodded(c, dt) {
    const p = c.prod; p.t += dt; c.jolt(p); if (p.t > 0.85) { c.prod = null; return; } if (!p.who || p.said) return; p.said = true; const k = c.stage.w / this.W, w = this.level.prod[p.who], n = this.boops = (this.boops || 0) + 1; if (!w) return;
    this.pop('boop', Math.max(84, Math.min(this.W - 84, p.x / k)), Math.max(110, p.y / k - 58), w[n % w.length]); sound.prod(p.who, n); haptics.tick(p.who === 'juno' ? 0.5 : 0.3);
  }
  like(on) {
    const e = this.entry, c = this.cardFor(this.scroller.index); if (e.liked === on) return;
    e.liked = on; const tags = this.feed.post(e).tags; on ? this.feed.algo.liked(tags) : this.feed.algo.unliked(tags); this.feed.stats.likes += on ? 1 : -1;
    c.el.classList.toggle('liked', on); c.count(); c.heart(on); sound.like(on); haptics.tick(on ? 0.5 : 0.25); this.feed.redecideAfter(this.scroller.index); if (this.play && this.play.liked) this.play.liked(on); else if (on) this.noticed(tags);
  }
  // Like a few of the same thing and it says so. Once each.
  noticed(tags) { const L = this.level.mo.liked; for (const t of tags || []) if (L[t] && !this.told[t] && this.feed.algo.score(t) >= 2) { this.told[t] = 1; this.pipe(L[t]); return; } }
  pop(cls, x, y, s = '') { const b = document.createElement('div'); b.className = cls; b.style.left = x + 'px'; b.style.top = y + 'px'; b.textContent = s; $('#app').insertBefore(b, $('#hud')); setTimeout(() => b.remove(), 800); }
  burst(x, y) { this.pop('burst', x, y); }

  // ── pressing and holding on what's wrong ─────────────
  // Resting, reading, scrolling, tapping and liking are never a guess. Only a
  // still finger on the picture, held until the ring has closed around it.
  startHold(f) {
    const e = this.entry, p = this.play, on = q => f.target && f.target.closest && f.target.closest(q); this.hold = null;
    if (!this.stay.still || this.haul || this.scroller.mode !== 'idle' || f.handover || on('[data-tap]')) return; const [x, y] = this.spotAt(f.x, f.y);
    const ok = p ? p.holds(x, y, f.target) : (e.kind === 'normal' || this.isGone(e)) && !on('.label, .date, .why'); if (!ok) return;
    this.hold = { t: 0, x: f.x, y: f.y, f, play: !!p, done: false }; if (p && p.press) p.press(f.target);
  }
  updateHold(dt) {
    const h = this.hold; if (!h || h.done) return; if (!this.stay.still || this.scroller.mode !== 'idle') { this.hold = null; return; }
    h.t += dt; if (h.t >= cfg.search.holdTime) { h.done = true; this.judge(h); }
  }
  // Where on the picture is that? (400 wide, 888 tall, whatever the phone)
  spotAt(x, y) { const c = this.cardFor(this.scroller.index), s = c.stage, k = s.w / this.W, X = (x * k - s.f.dx) / s.f.k, Y = (y * k - s.f.dy) / s.f.k; return [c.art.flip ? 400 - X : X, Y]; }
  glassAt(x, y) { const c = this.cardFor(this.scroller.index), s = c.stage, k = s.w / this.W, X = c.art.flip ? 400 - x : x; return [(X * s.f.k + s.f.dx) / k, (y * s.f.k + s.f.dy) / k]; }
  judge(h) {
    const e = this.entry, p = this.post(e), [x, y] = this.spotAt(h.x, h.y); let r;
    if (h.play) {
      r = this.play.judge(x, y, h.f.target) || {}; if (r.skip) return;
      if (r.ok) { h.right = true; const sc = this.scroller; sc.grab = null; sc.locked = true; this.note('found', e.enc); this.taps = null; sound.found(); haptics.thud(0.8, 45); this.toastEl.classList.remove('on'); if (r.why) this.toast(r.why, 2000); return; }
    } else r = p.free ? { say: p.free, free: true } : (p.odd || []).find(o => hit([o.at], x, y));
    this.wrong(h, e, r && r.say ? r : null);
  }
  // Not that. Returns false if it was your last strike.
  wrong(h, e, odd) {
    this.note(odd ? 'decoy' : 'wrong', e.id); this.pop('cross', h.x, h.y); sound.nope(); haptics.send([50, 60, 80], [.8, 0, .6]); const F = this.feed, R = F.rules, n = this.wrongs = (this.wrongs || 0) + 1;
    const free = !R.strikes || F.safe(e) || odd && odd.free, left = free ? 1 : F.strike(); this.showStrikes(!free);
    if (left > 0 || odd) this.toast(odd ? odd.say : ['nothing wrong there', 'that bit’s fine', 'no. not that'][n % 3], odd ? 2400 : 1500);
    if (left > 0) { this.say('nope.', 1.1); if (!free && !this.told.strike) { this.told.strike = 1; setTimeout(() => this.toast(`that cost you a strike. ${left} left`, 2400), odd ? 2500 : 1500); } else if (n % 3 === 0) this.muse('slip'); return true; }
    if (!odd) this.toastEl.classList.remove('on'); this.say('mine now.', 2.4); this.scroller.locked = true; this.scroller.grab = null; if (e.mode === 'death') this.fall(); else this.drift(); return false;
  }
  // The further in, the less anybody's looking after the paper. (style.css, .act0 … .act4)
  worn(a) { if (this.wear === a) return; this.wear = a; const c = $('#app').classList; for (let i = 0; i < 5; i++) c.toggle('act' + i, i === a); for (const q of this.cards) q.slip = document.body.classList.contains('tidy') || this.calm ? 0 : [0, 0, 0.5, 1.1, 1.8][a]; if (this.markW === 'more.') this.name('more.'); }
  showStrikes(hurt) {
    const F = this.feed, e = this.entry, n = !F.safe(e) && e.kind !== 'finale' ? F.rules.strikes : 0; if (n && !F.run && !this.told.tries && e.kind === 'normal') { this.told.tries = 1; setTimeout(() => this.entry === e && this.toast(n > 1 ? `${n} strikes. a wrong guess loses one` : 'one strike. don’t guess wrong', 3400), 1500); }
    const el = this.strikeEl, key = n + '/' + F.strikes; if (this.strikeK !== key) { this.strikeK = key; el.textContent = ''; for (let i = 0; i < n; i++) { const s = document.createElement('i'); if (i >= F.strikes) s.className = 'x' + (hurt && i === F.strikes ? ' now' : ''); el.append(s); } }
    el.classList.toggle('on', n > 0); if (n) this.bitten = n - F.strikes; this.worn(e.act || 0); this.edge.set({ act: e.act || 0, gone: n ? n - F.strikes : this.bitten || 0, death: F.mode === 'death', neat: document.body.classList.contains('tidy') }, hurt);
  }
  // Out of strikes. The feed drags you through some rubbish of its own.
  drift() { music.lost(); const e = this.entry, i = this.scroller.index; this.note('drift', e.id); this.unplay(); this.feed.drag(e, i); this.redraw(e); this.haul = { t: -0.75, left: cfg.search.drift }; this.scroller.locked = true; this.shout('OUT OF STRIKES', 1.6); }
  // Death wish. Right back to the start of the act.
  fall() { music.lost(true); const e = this.entry, i = this.scroller.index; this.note('fall', e.id); this.unplay(); if (e.live) this.feed.lose(e, i); this.haul = { t: -0.75, down: true, from: this.scroller.pos }; this.shout('BACK TO THE START', 2.2); }
  updateHaul(dt) {
    const H = this.haul, sc = this.scroller; if (this.shoutT && this.time > this.shoutT) { this.shoutT = 0; this.begEl.style.opacity = '0'; } if ((this.stackN = (this.stackN || 0) + 1) % 5 === 0) this.stack(); this.big.frame(dt); if (H && !this.heave) this.heave = new Heave(this, H.down); if (this.heave) this.heave.frame(dt); if (!H) return; H.t += dt;
    if (H.down) {
      if (H.t < 0) return; if (!H.go) { H.go = true; sc.mode = 'held'; sc.snap = null; sound.lose(-1); haptics.send([60, 40, 90, 40, 140], [.8, 0, .9, 0, 1]); }
      const k = Math.min(1, H.t / 0.8); sc.pos = Math.max(-0.4, H.from - 1.7 * k * k); if (k < 1) return;
      const at = this.feed.restartAct(sc.index); this.haul = null; this.empty(); this.feed.ensure(at); this.calmDown(); sc.jump(at); sc.locked = false; this.arrived = null; this.layout(); const c = this.cardFor(at); c.stage.finish(); this.shown(c); this.onLand(at); this.toast('the act starts again'); return;
    }
    if (H.t < 0 || H.t < (H.n || 0) * 0.36 || sc.mode !== 'idle') return; const i = sc.index; this.feed.ensure(i + 1); const nx = this.feed.entries[i + 1];
    if (H.left <= 0 || this.entry.kind === 'card' || nx.kind === 'finale') { this.haul = null; sc.locked = false; this.feed.hauls++; this.feed.refill(); this.arrive(); this.store(); this.toast(this.feed.strikes > 1 ? `${this.feed.strikes} strikes this time` : 'one strike this time'); return; }
    H.left--; H.n = (H.n || 0) + 1; H.t = Math.max(H.t, 0); sound.lose(1); haptics.send([40], [.8]); sc.go(i + 1, 1);
  }
  onLull(s) { this.unview(); this.say(s, 1.6); sound.land(); }

  // ── moving between posts ────────────────────────────
  get entry() { return this.feed.entries[this.scroller.index]; }
  post(e) { return e.kind === 'card' ? { user: '', caption: '', likes: 0, mood: 'act' } : this.feed.post(e); }
  onTarget(i, from) {
    const old = this.feed.entries[from]; if (old && this.arrived !== null && this.posts[old.id] && old.kind !== 'steer') this.feed.algo.left(this.posts[old.id].tags, old.revealed || old.kind !== 'normal' ? 1.5 : this.since, old.liked);
    if (this.play && this.play.away) this.play.away(this.since, i - from); this.unplay(); this.calmDown(); this.unview(); this.toastEl.classList.remove('on'); this.hint(''); this.darkV = 0; this.arrived = i; this.since = 0; this.idle = 0; this.feed.stats.posts++; this.feed.ensure(i);
    // Walked properly away from a secret without solving it? Another one's on its way (but you can still turn round).
    for (const e of this.feed.leftBehind(i)) { this.note('missed', e.id); this.feed.lose(e, i, this.haul ? 'dragged' : 'walked'); this.redraw(e); }
    this.music(i);
  }
  // The band hears which act it is and how much you've found in it. Never what's on the post.
  music(i) { const e = this.entry, a = e.act || 0; sound.play(this.post(e).mood, this.wrongOf(e)); music.know(this.known()); if (e.kind === 'card') music.card(a); else music.post(i, a, this.feed.entries.filter(x => (x.act || 0) === a && x.revealed).length, this.wrongOf(e)); }
  // warm: you know who the shadow is. fake: you know what the feed's Juno is.
  known() { const F = this.feed, got = a => F.keys.some(b => F.actOf(b.id) === a && F.found[b.id]), a = this.entry.act || 0; return { warm: a > 2 && got(2), fake: a > 3 && got(3) }; }
  onLand(i) {
    if (this.arrived !== i || this.arrived === null) { this.arrived = i; this.since = 0; } this.music(i); sound.land(); haptics.tick(cfg.buzz.snapTick);
    if (this.play && this.play.landed) return this.play.landed(i);
    if (this.stay.entry !== this.entry) this.arrive(); this.store();
  }
  arrive() {
    const e = this.entry, i = this.scroller.index, c = this.cardFor(i), F = this.feed; this.hold = null; this.stuckFor = 0;
    this.today.set(dateOf(F.day(e), F.born), e.kind !== 'card' || !!this.haul);
    if (e.kind === 'finale') { this.unplay(); this.stay = this.finale; this.finale.arrive(e, this.level.finale, { rng: this.rng, loop: e.loop, begs: this.begs || 0 }); this.showStrikes(); return; }
    if (!this.haul && F.wake(e, i)) { this.note('awake', e.id); this.play = null; this.equip(c); this.redraw(e); }
    this.stay = this.watch; let plan = null, opts = null; if (F.hunted(e)) { [plan, opts] = F.plan(e); opts.rng = this.rng; } this.stay.arrive(e, plan, opts); F.met(e); if (e.kind === 'card' && !this.haul) F.fresh(); this.showStrikes(); if (this.haul) return;
    if (e.kind === 'card') { this.badge(false); sound.act(e.act); haptics.send([30, 90, 50], [.5, 0, .8]); save.reach(this.level.id, e.act); if (e.act > 1) this.toast('progress saved'); this.begs = 0; this.fresh = true; }
    if (c.play && !c.play.done && c.play !== this.play) { const p = this.play = c.play; if (p.begun) p.again(); else { p.begun = true; p.begin(); } this.note('play', e.enc); }
    else if (e.kind === 'secret' && e.live && e.type === 'chase') this.won(e, [200, 480]);   // (closed the app just as you caught up with it)
    if (e.kind !== 'normal' && this.mo.on) this.mo.hide(true);
    while (F.remarks.length) this.pipe(F.remarks.shift(), 5); if (this.fresh && e.kind === 'normal' && e.id !== 'mo-hi') { this.fresh = false; this.muse('start'); }
  }
  // Which kind of encounter is on this card, if any? (Made early, so it's all there as the post slides in.)
  wants(e) { return e.kind === 'secret' ? e.live && e.type !== 'chase' : e.kind === 'run' ? e.k === 0 && !e.over : e.kind === 'steer' && !e.over; }
  equip(c) { if (c.play) { c.play.end(); c.play = null; } const e = c.entry; if (this.wants(e)) c.play = makePlay(this, e, this.feed.enc(e), c); }
  unplay() { const p = this.play; this.play = null; this.mine = this.also = null; if (p) { if (p.wasLocked) this.scroller.locked = false; if (p.stop) p.stop(); if (p.mus && music.state === 'panic') music.to('calm', { at: 'bar' }); p.mus = null; } }
  // The feed's own logo reacts. It's the closest thing it has to a face.
  name(w, hot) { this.markW = w; logo(this.mark, w, hot, document.body.classList.contains('tidy') ? 0 : this.wear || 0); }
  say(word, secs = 1.6) { this.said = this.time + secs; this.name(word, true); }
  // Tips, the feed's pop-up, big shouts and little messages all want the top of the screen. They queue: each sits under the one before.
  stack() {
    const on = this.toastEl.classList.contains('on'); if (!this.shoutT && !on) return; let y = 0;
    for (const el of [this.stripEl, this.mo.el, this.tipEl]) if (el && (el === this.stripEl ? el.childNodes.length : el.classList.contains('on') && !el.classList.contains('low') && !el.classList.contains('hush'))) y = Math.max(y, el.offsetTop + el.offsetHeight);
    if (this.shoutT) { const top = Math.max(this.H * (this.stay && /beg|over/.test(this.stay.state) || this.play && this.play.high ? 0.095 : 0.17), y + 12); this.begEl.style.top = top + 'px'; y = Math.max(y, top + this.begEl.offsetHeight); }
    if (on) this.toastEl.style.top = y && !this.toastEl.classList.contains('low') ? y + 26 + 'px' : '';
  }
  toast(s, ms = 1700, low = this.play && this.play.low) { text(this.toastEl, s); const L = this.toastEl.classList; L.toggle('low', !!low); L.toggle('mid', low === 2); L.toggle('sign', !low && !!this.entry && this.entry.kind === 'card'); L.add('on'); this.tipEl.classList.toggle('hush', !!(low || this.play && this.play.swap)); this.stack(); clearTimeout(this.toastT); this.toastT = setTimeout(() => { L.remove('on'); this.tipEl.classList.remove('hush'); }, ms); }
  // The feed pops up in person. (Not while you're in the middle of something.)
  pipe(s, secs) { if (!s) return; this.mo.say(this.fill(s), secs, this.entry.act || 0); this.moAt = this.time + 9; }
  // It has something to say about whatever just happened. kind: see "mo" in the level.
  muse(kind) {
    const M = this.level.mo, mood = this.level.acts[this.entry.act || 0].mood, L = M[mood][kind] || M[kind]; if (!L || this.time < this.moAt && kind !== 'start' || this.haul) return; const k = mood + kind, n = this.told[k] = (this.told[k] === undefined ? this.feed.run : this.told[k]) + 1; this.pipe(L[(n - 1) % L.length]);
  }
  fill(s) { return words(s, this.feed.born, this.feed.day(this.entry)); }
  badge(on) { this.bookEl.classList.toggle('new', on); }
  // What to do, under the logo. It stays until it's done.
  hint(s) {
    // (It used to fade out once you'd had time to read it. Then you're stuck, and nothing's telling you why.)
    const low = !!(s && this.play && this.play.low), T = this.tipEl; if (this.hintS === s && this.hintLow === low) return; this.hintS = s; if (s) text(T, s); T.classList.toggle('on', !!s); if (!s) return;
    this.hintLow = low; T.classList.toggle('low', low); const c = low && this.cardFor(this.scroller.index).el, foot = c && (c.querySelector('.tags') || c.querySelector('.label')); T.style.bottom = foot ? Math.round(this.H - foot.getBoundingClientRect().top + 8) + 'px' : '';
  }
  redraw(e) { for (const c of this.cards) if (c.entry === e) c.dirty = true; }
  note(what, id) { this.log.push({ what, id, t: +this.time.toFixed(2) }); }
  enc(e) { return this.feed.enc(e) || {}; }

  // ── tension → panic → reveal ────────────────────────
  onPanic(back) {
    music.panic(this.stay.def ? 'storm' : 'tug');
    const sc = this.scroller; sc.locked = false; this.hold = null; sc.grab = null; sc.mode = 'held'; sc.snap = null; sc.pos = sc.index; this.note('panic', this.entry.id); this.waves = -1; this.cardFor(sc.index).el.classList.add('tense');
    if (this.stay.def) { const loop = this.entry.loop + (this.begs || 0); if (back) { const B = this.level.finale.back; this.shout(B[(this.stay.begs - 1) % B.length], 1.5); sound.angry(); } else if (loop >= 2) this.hintAt = 2.2; this.say(back ? 'mine!' : 'stay!', 1.6); } else this.say('swipe.', 1.2);
    sound.yank(1); haptics.thud(0.9, 60);
  }
  onDistraction(list) {
    this.unview(); const c = this.cardFor(this.scroller.index); if (this.stay.opts.lies && !this.stay.def) this.say(LIES[Math.floor(this.rng.next() * LIES.length)], 3);
    if (!this.stay.def && list.length) music.twist(list[list.length - 1].name); for (const d of list) { if (d.name === 'cute' && !this.stay.def) this.feed.bait(this.scroller.index); this.note('distraction:' + d.name, this.entry.id); sound.enter(d.name); d.calm = this.calm; this.views.push(makeView(d, c, this.peek, this.over)); }
    if (list.some(d => d.name === 'notice' || d.name === 'rewind')) for (const v of this.views) v.quiet = true; // one sign at a time
  }
  unview() { for (const v of this.views) v.end(); this.views = []; }
  // Held on through all of it.
  onSurvived() { const e = this.entry, f = this.touch.lead; this.feed.tried(tricksIn(this.stay.plan), true); save.learn(tricksIn(this.stay.plan)); this.turned(e, f ? this.spotAt(f.x, f.y) : [200, 480]); }
  // Beaten some other way.
  won(e, grip) { if (this.ended || e.revealed || !e.live) return; this.stay = this.watch; this.stay.solve(e, this.enc(e).time || cfg.reveal.time); this.turned(e, grip || [200, 480]); }
  // The picture turns into the truth.
  turned(e, grip) {
    const sc = this.scroller, i = sc.index, n = this.feed.entries[i + 1], c = this.cardFor(i), b = this.enc(e); if (n) n.glimpsed = false; // nobody will believe you saw it
    this.note('survived', e.enc); this.slamT = 0; this.gripAt = grip; this.unplay(); if (c.play) { const p = c.play; c.play = null; setTimeout(() => p.end(), 380); } this.hint(''); this.toastEl.classList.remove('on');
    this.feed.reveal(e, i); this.releaseFeed(); sc.locked = true; c.tear.style.opacity = '0'; setTimeout(() => c.clearTears(), 260); c.el.classList.add('busy'); c.next = 0;
    save.learn([b.twist || b.type]); this.say('no', 1.2); const len = this.stay.opts.time || cfg.reveal.time; music.turned(); sound.reveal(b.style || b.id, len); haptics.story(b.style || b.id, len, cfg.buzz.reveal); this.store(); if (b.key) save.find(b.id, e.mode);
  }
  onRevealed() {
    const e = this.entry, b = this.enc(e), c = this.cardFor(this.scroller.index), F = this.feed; c.el.classList.add('true'); c.el.classList.remove('busy', 'tense'); c.write(1); c.stampIt(); this.scroller.locked = false; haptics.thud(cfg.buzz.reveal * 0.6, 60); sound.scribble(); this.idle = 0; this.note('revealed', e.enc);
    this.badge(true); if (b.key) { e.big = [Object.keys(F.found).length, F.keys.length]; c.clue(); sound.clue(...e.big); if (e.big[0] === 1) setTimeout(() => this.entry === e && this.toast(this.level.first, 3600, 2), 1500); } else if (!F.run && !this.told.book) { this.told.book = 1; setTimeout(() => this.entry === e && this.toast('it’s in my notebook now! tap it any time', 3400, 2), 1300); } this.moAt = Math.min(this.moAt, this.time + 1.2); this.after = this.time + 2.4;
  }
  // It got away (not a tug of war: those end in onLost).
  flunk(e, how) {
    music.lost();
    const F = this.feed, sc = this.scroller, i = sc.index; this.note('flunk:' + how, e.enc); if (!F.safe(e) && e.mode === 'death') { if (sc.mode === 'free') { F.quit(e, i); sc.unroll(i); this.haul = { t: -0.75, down: true, from: sc.pos }; this.unplay(); sc.locked = true; this.shout('BACK TO THE START', 2.2); return; } return this.fall(); }
    this.say('yum.', 1.8); sound.lose(1); this.toast(this.level.lost[how] || this.level.lost.any, 2400); if (e.kind === 'run' || e.type === 'chase') { F.quit(e, i); this.unplay(); sc.unroll(i); return; }
    this.unplay(); F.lose(e, i, how); F.ensure(i + 1); sc.locked = false; sc.go(i + 1, 1.2); this.redraw(e);
  }
  onLost(how, v) {
    music.lost();
    const e = this.entry, sc = this.scroller, i = sc.index, way = this.stay.way || 1, c = this.cardFor(i); this.note('lost:' + how, e.id); c.el.classList.remove('tense'); c.clearTears();
    this.say(this.stay.def ? 'again.' : how === 'swiped' ? 'good.' : way < 0 ? 'back!' : 'yum.', 1.8); if (this.stay.def) this.begs = (this.begs || 0);
    if (!this.stay.def) this.feed.tried(tricksIn(this.stay.plan), false); this.unplay(); this.feed.lose(e, i); this.feed.ensure(i + 1); sc.grab = null; sc.mode = 'idle'; sound.lose(way); haptics.send([40, 60, 90], [.9, 0, .5]); if (e.mode === 'death' && !this.feed.safe(e) && !this.stay.def && !e.practice) { this.fall(); sc.locked = true; this.haul.t = -0.05; this.redraw(e); return; } sc.go(i + (i > 0 ? way : 1), Math.max(1.2, v) * way); this.redraw(e);
  }
  releaseFeed() { const sc = this.scroller; if (sc.mode === 'held') { sc.mode = 'idle'; if (Math.abs(sc.offset) > 0.0005) { sc.go(sc.index, 0); sc.landed = true; } else sc.pos = sc.index; } sc.regrab(this.touch.lead); this.peek.style.display = 'none'; const c = this.cardFor(sc.index); if (!this.stay.gripping) c.el.classList.remove('tense'); if (!c.entry.revealed) c.clearTears(); }

  // ── the last post ────────────────────────────────────
  onBeg(on) { music.beg(on); this.begLine = -1; if (on) { this.begs = (this.begs || 0) + 1; this.say('...', 11); sound.begin(); haptics.stop(); } else { this.begEl.style.opacity = '0'; sound.begOff(); } }
  onOver() { this.note('let go', this.entry.id); this.feed.won = true; this.scroller.locked = true; this.overT = 0.001; this.name(''); this.said = 0; sound.letGo(); music.over(this.hooks.over()); haptics.thud(0.5, 200); }
  shout(s, secs, you) { this.begEl.className = you ? 'you' : this.play && this.play.enc && this.play.enc.type === 'freeze' && !this.play.enc.twist ? 'fur' : ''; const F = this.level.finale.beg, low = this.stay && this.stay.def && this.stay.state === 'beg' ? this.begLine / (F.length - 1) : 0; this.big.set(s, { kind: this.begEl.className, aside: this.stay && this.stay.state === 'beg' && this.begLine < 3, line: low > 0 && this.begLine > 2, low: Math.round(low * 20) / 20, mean: /[A-Z]{3}/.test(s) && !low, calm: this.calm }); this.begEl.style.opacity = '1'; this.shoutT = this.time + secs; this.stack(); }
  begging(dt) {
    const s = this.stay, F = this.level.finale; if (!s.def) return;
    if (s.state === 'beg') {
      music.peel(s.beg);
      const n = Math.min(F.beg.length - 1, Math.floor(s.beg * F.beg.length)), k = 1 - s.beg; if (n !== this.begLine) { this.begLine = n; this.shout(F.beg[n], 99); this.begEl.classList.toggle('aside', n < 3); sound.plead(n, F.beg.length); haptics.send([40, 60, 40], [.7 * k + .1, 0, .5 * k + .08]); }
      const c = Math.floor(s.beg * 10); if (c !== this.fingers) { this.fingers = c; if (c) { sound.finger(c); haptics.tick(0.35 + c * 0.05); } }
      this.begEl.style.transform = `scale(${(1.12 - 0.5 * s.beg + Math.sin(this.time * 9) * 0.015 * k).toFixed(3)}) rotate(${(Math.sin(this.time * 2) * 2 * k).toFixed(2)}deg)`;
    } else if (s.state === 'panic') { if (this.hintAt && s.t > this.hintAt) { this.hintAt = 0; this.shout('LET GO', 3.4, true); this.begEl.style.transform = ''; sound.chalk(); } if (this.shoutT && this.time > this.shoutT) { this.shoutT = 0; this.begEl.style.opacity = '0'; } }
    else if (s.state === 'over') { this.overT += dt; this.begEl.style.opacity = clamp01(1.6 - this.overT).toFixed(2); if (this.overT > 3.4) this.finish(); }
  }
  finish() { if (this.ended) return; this.note('end', ''); this.ended = true; this.calmDown(); this.unview(); haptics.stop(); this.hint(''); this.mo.hide(); this.hooks.ended(this.feed.ending()); }

  // ── every frame ──────────────────────────────────────
  // Settings or notes are open: hold everything.
  idleFrame(dt) { this.last = 0; if (!this.paused) sound.frame(dt); }
  frame(now) {
    if (this.paused) return; const real = this.last ? (now - this.last) / 1000 : 1 / 60; this.last = now;
    const dt = Math.min(0.05, Math.max(0, real)); this.time += dt; this.since += dt;
    if (!this.ended) {
      this.watchSpeed(real); if (this.slamT !== undefined) this.slamT += dt; const sc = this.scroller, st = this.stay, f = this.touch.lead;
      const pl = this.play; sc.update(Math.min(0.1, real)); if (pl && this.play === pl && !this.haul) { pl.tick(dt); if (this.play === pl && pl.locked !== !!pl.wasLocked) { pl.wasLocked = pl.locked; if (!(this.hold && this.hold.right)) sc.locked = pl.locked; } } this.updateHold(dt); this.updateHaul(dt); st.update(dt, { down: !!f, x: f ? f.x / this.W : 0, y: f ? f.y / this.H : 0 }, sc.moving);
      if (this.stay.gripping || this.stay.state === 'beg') { const side = this.stay.opts && this.stay.opts.axis === 'x'; this.sideways(side ? st.fight.shown : 0); sc.pos = sc.index + (side ? 0 : st.fight.shown); st.fight.wasDanger = st.fight.held ? 0 : st.fight.danger; } else this.straighten(dt);
      if (!this.ended) { this.idle = f || !st.still && st.state !== 'revealed' ? 0 : this.idle + dt; this.feed.stats.time += dt; this.feel(dt); this.begging(dt); this.chatter(dt); this.hint(this.haul || sc.moving && sc.mode !== 'free' || !this.play ? '' : this.play.tip()); }
      if (!this.ended) { this.layout(); this.dangle.frame(dt); this.draw(dt); this.hud(dt, this.touch.lead); }
    }
    // A cat purring, a toaster, the sea. Only while everything's calm.
    if (!this.ended && this.entry && this.entry.kind !== 'card') { const q = !this.scroller.moving && !this.haul && !this.entry.revealed && this.stay.state === 'calm'; if (this.entry !== this.placeE) { this.placeE = this.entry; this.placeT = 1.3; } else if (q && (this.placeT -= dt) < 0) { this.placeT = cfg.sound.places * (0.8 + Math.random() * 0.6); sound.place((this.post(this.entry).art || {}).scene); } }
    this.mo.frame(dt); sound.frame(dt);
  }
  // A sideways fight: the picture gets dragged across instead of up.
  sideways(x) { if (x === this.sideX) return; this.sideX = x; if (x && !this.sideC) this.sideC = this.cardFor(this.scroller.index); if (this.sideC) this.sideC.shove(x * this.W); if (!x) this.sideC = null; }
  // Won, lost or let go: the picture slides back to where it belongs.
  straighten(dt) { if (this.sideX) this.sideways(Math.abs(this.sideX) < 0.004 ? 0 : this.sideX * Math.max(0, 1 - dt * 14)); }
  // Small talk, when there's room for it.
  chatter() {
    const st = this.stay; if (this.after && this.time > this.after) { this.after = 0; if (st.state === 'revealed') this.muse('found'); } if (this.idle > 26 && this.entry.kind === 'normal' && !this.play) { this.idle = 12; this.muse('idle'); }
  }

  // Sound and vibration that follow what's going on.
  feel(dt) {
    const st = this.stay, T = st.state === 'panic' || st.state === 'warn' ? 1 : st.state === 'beg' ? 0.7 * (1 - st.beg) : st.tension;
    sound.tension += ((st.state === 'warn' ? 0.55 : T) - sound.tension) * Math.min(1, dt * 7);
    const pull = st.gripping ? st.fight.pull : 0; sound.pull += (Math.min(1.3, pull * (st.fight && st.fight.held ? 1 : 0.7)) - sound.pull) * Math.min(1, dt * 16);
    if (st.state === 'tension') { this.beatIn -= dt; if (this.beatIn <= 0) { this.beatIn = 0.98 - 0.46 * T; sound.heart(0.35 + 0.65 * T); haptics.beat(cfg.buzz.heartbeat * (0.3 + 0.7 * T)); } }
    if (st.gripping) { haptics.rumble(this.time, cfg.buzz.pull * Math.max(0, pull - 0.2) * 1.15 * (st.fight.held ? 1 : 0.45)); if (st.fight.waves !== this.waves) { this.waves = st.fight.waves; this.yanked = false; } if (!this.yanked && st.fight.waveT / st.fight.waveLen > 0.42) { this.yanked = true; sound.yank(Math.min(1, pull + 0.35)); } }
  }

  layout() {
    const sc = this.scroller, lo = Math.floor(sc.pos + 0.0004), hi = Math.ceil(sc.pos - 0.0004), st = this.stay;
    for (let i = Math.max(0, lo); i <= hi; i++) { if (!this.feed.ensure(i)) continue; this.place(i); this.feed.entries[i].glimpsed = true; }
    // Get the neighbours ready while nothing is moving, so swipes never stutter.
    if (sc.mode === 'free') for (let i = sc.free.lo; i <= sc.free.hi; i++) this.place(i);
    else if (sc.mode === 'idle' || (sc.grab && sc.mode !== 'snap')) { const i = sc.index; if (this.feed.ensure(i + 1)) this.place(i + 1); if (i > 0) this.place(i - 1); }
    const s = this.slamT, rattle = s !== undefined && s < 0.7 && !this.calm ? cfg.reveal.slam * Math.exp(-7 * s) * Math.sin(s * 48) : 0;
    for (const c of this.cards) { if (!c.entry) { c.move(this.H * 2, 2); continue; } const d = c.index - sc.pos, y = d * this.H * sc.flip + rattle; Math.abs(d) > 1.5 ? c.move(this.H * 2, 2) : c.move(y, d); }
    if (st.gripping && !st.def) this.cardFor(sc.index).rip(st.progress);
  }
  cardFor(i) { return this.place(i); }
  isGone(e) { return !!this.feed.gone && this.feed.gone(e); }
  wrongOf(e) { return Math.min(0.62, this.level.acts[e.act || 0].wrong + this.feed.stats.reveals * 0.007); }
  place(i) {
    const c = this.cards[((i % 4) + 4) % 4], e = this.feed.entries[i], gone = this.isGone(e); if (c.entry === e && c.index === i && (c.gone === gone || Math.abs(i - this.scroller.pos) < 0.98)) return c;   // (it never changes while you can see it)
    c.drop(); c.index = i; c.gone = gone; c.entry = e; this.equip(c); const p = this.post(e), F = this.feed, o = { wrong: this.wrongOf(e), calm: this.calm, born: F.born, day: F.day(e) }, b = this.enc(e);
    if (e.kind === 'card') { o.act = this.level.acts[e.act]; o.recap = F.recap(e.act); const D = F.day(e); o.art = Object.assign({ date: [stamp(7, F.born)[0], stamp(D, F.born)[1]], gone: D ? [2, 1].map(k => stamp(D - k, F.born)[0]) : [] }, o.act.art); }
    else o.art = Object.assign(b.style ? { style: b.style } : {}, c.play && c.play.art || p.art); if (c.play && c.play.caption) o.caption = c.play.caption;
    c.bind(e, p, o); this.shown(c); return c;
  }
  // Don't show a sheet until it's been drawn.
  shown(c) { const s = c.stage, bg = !s.jobs.includes('bg'); c.bg.style.opacity = bg ? '1' : '0'; c.live.style.opacity = c.fg.style.opacity = s.ready ? '1' : '0'; }

  draw(dt) {
    const sc = this.scroller, st = this.stay, slow = 1 / (this.weak ? Math.min(11, cfg.look.sceneFps) : cfg.look.sceneFps); let best = null, late = -Infinity;
    // Still pictures first: whatever's on screen. A few milliseconds a frame, so nothing ever stops to wait for a drawing.
    const wants = c => c.entry && (c.stage.jobs.length || c.stage.raw && c.stage.ready), seen = c => Math.abs(c.y) < this.H - 0.5;
    const now = this.cards.find(c => c.entry && c.stage.jobs.length && !c.stage.ready && seen(c)); if (now) { now.stage.work(cfg.look.bite * 2); if (now.stage.ready) { now.stage.paint(now.t, this.look(now)); now.dirty = false; } this.shown(now); }
    for (const c of this.cards) {
      if (!c.entry || !c.stage.ready) continue; const vis = Math.abs(c.y) < this.H - 0.5, cur = c.index === sc.index, T = cur && c.entry.live ? st.tension : 0;
      if (c.prod) this.prodded(c, dt);
      if (vis && c.entry.kind === 'card') this.unfold(c, dt, cur);
      if (vis) { c.t += dt * (1 - 0.7 * T); c.next -= dt; if (cur && !sc.moving) { if (c.chat(dt, !this.play && !this.hintS && (st.still || st.state === 'tension'))) { sound.comment(); }  } }
      const need = c.dirty ? (vis ? 1e6 : -Infinity) : vis && c.next <= 0 ? -c.next : -Infinity; if (need > late) { late = need; best = c; }
    }
    // Nothing to move this frame? Get on with the neighbours. (On a slow phone there's ALWAYS something to move: every third frame is theirs anyway. And when something's waiting for them, they come first.)
    const press = !!(this.play && this.play.waiting); this.starved = best && !now ? (this.starved || 0) + 1 : 0; const turn = this.starved > (press ? 0 : 2) && !best.dirty;
    if ((!best || turn) && !now && (sc.mode === 'idle' || sc.mode === 'free' || st.locked) && (!sc.grab || sc.mode === 'free')) {
      const job = this.cards.find(c => wants(c) && c.index === sc.index + 1) || this.cards.find(c => wants(c) && (sc.mode === 'free' || Math.abs(c.index - sc.index) <= 1));
      if (job) { if (job.stage.ready && job.stage.raw) { job.stage.paint(job.t, this.look(job)); job.dirty = false; } else job.stage.work(cfg.look.bite * (press ? 3 : 1)); this.shown(job); if (turn) { this.starved = 0; return; } }
    }
    // While the feed is moving, moving it smoothly comes first.
    if (!best || (sc.moving && !best.dirty && (this.weak || best.index !== sc.index && !best.fold))) return;
    const every = (st.state === 'turn' || best.prod || best.fold) && (best.index === sc.index || best.fold) ? 1 / (this.weak ? 14 : 24) : best.play && best.play === this.play && best.play.busy ? 1 / (this.weak ? 18 : cfg.play.fps) : slow; best.next = Math.max(best.next + every, every * 0.4); best.paint(this.look(best));
  }
  // The page between acts opens while you're swiping onto it, then does the rest by itself.
  // Your finger moves things about on it. (fold: it's busy, so it gets drawn more often.)
  unfold(c, dt, cur) {
    const f = !this.haul && cur ? this.touch.lead : null, away = Math.min(1, Math.abs(c.y) / this.H), A = c.at || (c.at = [0, 0]); if (c.openFor !== c.entry) { c.openFor = c.entry; c.open = 0; A[0] = A[1] = 0; c.on = c.sw = c.vs = 0; }
    c.open = this.calm ? 1 : away > 0.02 ? Math.max(c.open, 0.5 * (1 - away)) : Math.min(1, c.open + dt / 0.95); const x = f ? f.x / this.W * 2 - 1 : 0, y = f ? f.y / this.H * 2 - 1 : 0, k = Math.min(1, dt * (f ? 12 : 2.4)), was = A[0]; A[0] += (x - A[0]) * k; A[1] += (y - A[1]) * k; c.on += ((f ? 1 : 0) - c.on) * Math.min(1, dt * 8);
    c.vs += ((A[0] - was) / Math.max(dt, 0.004) * 9 - c.sw * 60) * dt; c.vs *= 1 - Math.min(1, dt * 3); c.sw = Math.max(-1.4, Math.min(1.4, c.sw + c.vs * dt)); c.fold = !this.calm && (c.open < 1 || c.on > 0.03);
  }
  // What the picture needs to know about right now.
  look(c) {
    const st = this.stay, e = c.entry, v = {}, cur = st.entry === e;
    if (cur && e.live) { v.wake = st.state === 'panic' || st.state === 'warn' ? 1 : st.tension; v.reach = st.gripping ? clamp01(0.4 + Math.abs(st.fight.y) * 2) : 0; }
    if (e.kind === 'card') { v.open = this.calm ? 1 : c.openFor === e ? c.open : 0; if (!this.calm) { v.at = c.at; v.on = c.on; v.sw = c.sw; } }
    if (c.prod) v.prod = c.prod; if (c.play && !e.revealed) c.play.look(v);
    if (e.revealed) { v.word = this.fill(this.enc(e).word || ''); v.today = stamp(this.feed.day(e), this.feed.born)[0]; v.then = stamp(7, this.feed.born)[0]; v.grip = this.gripAt; v.wake = 1; v.r = cur && st.state === 'turn' ? Math.max(0.0001, st.r) : 1; }
    if (e.kind === 'finale') { const help = (e.loop || 0) + (this.begs || 0); v.want = cur ? st.want : 0.35; v.small = cur ? st.small : 0; v.up = help > 0 ? 1 : 0; v.wave = help ? 0 : 0.6; v.mood = cur && st.state === 'beg' ? (st.beg > 0.62 ? 'cry' : st.beg > 0.1 ? 'sad' : 'happy') : cur && st.state === 'over' ? 'sad' : 'happy'; if (st.state === 'beg') { v.want *= 0.4; const q = st.beg * 10; v.fallen = q; v.count = Math.min(10, Math.floor(q)); v.raise = st.t / 0.45; v.pop = v.count ? Math.max(0, 1 - (q % 1) * 4) : 0; } else if (cur && st.state === 'over') { v.fallen = 10 + this.overT * 0.6; v.count = 10; v.raise = 1; v.pop = 0; } const f = this.touch.lead; v.look = f ? [(f.x / this.W - 0.5) * 12, (f.y / this.H - 0.6) * 12] : [Math.sin(this.time) * 4, 0]; }
    return v;
  }

  hud(dt, f) {
    const st = this.stay, H = this.H, grip = st.gripping; if (!st) return;
    const dark = (st.state === 'panic' ? 0.82 : st.state === 'warn' ? 1 : st.state === 'beg' ? 0.8 - 0.4 * st.beg : st.state === 'revealed' || st.state === 'turn' ? 0 : st.tension) * cfg.look.vignette; this.darkV = (this.darkV || 0) + (dark - (this.darkV || 0)) * Math.min(1, dt * 8);
    for (const c of this.cards) if (c.entry) c.dim(c.index === this.scroller.index ? this.darkV : c.darkO * Math.max(0, 1 - dt * 5));
    const fp = f ? { x: f.x, y: f.y, w: this.W } : null; for (const v of this.views) v.frame(dt, grip ? st.fight.shown : 0, H, fp);
    // Ring under the finger: squashes with the pull, turns red when slipping.
    const R = this.ringEl; if (!grip && this.tug) this.untug(st.state === 'turn');
    if (grip) {
      const F = st.fight, p = Math.min(1.3, F.pull), d = F.dir, x = f ? f.x : this.W / 2, y = f ? f.y : H * 0.56, slip = f && F.pull > cfg.hold.gripLimit; R.style.opacity = '1'; R.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; R.classList.toggle('ask', !f); R.classList.toggle('slip', !!slip); R.classList.add('sewn');
      const side = st.opts && st.opts.axis === 'x', tc = this.cardFor(this.scroller.index); if (this.tug && this.tug.card !== tc) this.untug(false); if (!this.tug) this.tug = new Tug(this, tc); this.tug.frame(dt, F, f, side);
      const snap = 1 + 0.5 * Math.max(0, 1 - (this.time - (this.catchT || 0)) / 0.22); // claps shut around a fresh grab
      this.ringI.style.transform = f ? `translateY(${(-p * 15 * d).toFixed(1)}px) scale(${((1 - p * 0.1) * snap).toFixed(3)},${((1 + p * 0.2) * snap).toFixed(3)})` : ''; this.ringB.style.transform = `translateY(${(-p * 6 * d).toFixed(1)}px) scale(${(0.7 + 0.42 * (1 - Math.min(1, Math.max(0, F.y) / cfg.hold.loseAt))).toFixed(3)}) rotate(${(this.time * 40).toFixed(0)}deg)`;
      const has = n => (st.dis || []).find(q => q.name === n), hands = has('hands'), sleepy = has('sleepy'), push = f && F.y > 0.13; const drift = Math.abs(Math.sin(this.time * 6)) * 14;
      this.ringA.style.opacity = push && !side ? '1' : '0'; if (push && !side) this.ringA.style.transform = d > 0 ? `translateY(${drift.toFixed(1)}px)` : `translateY(${(-186 - drift).toFixed(1)}px) rotate(180deg)`;
      const wig = f && !push && sleepy && sleepy.lids > 0.42; this.ringS.style.opacity = wig ? '1' : '0'; if (wig) this.ringS.style.transform = `translateX(${(Math.sin(this.time * 9) * 13).toFixed(1)}px)`;
      const word = st.def ? (f ? '' : (this.entry.loop + (this.begs || 0) ? '' : 'hold on :)')) : f ? (hands && hands.grip > 0.72 && hands.shakes < 2 && !push ? 'lift off, grab again' : wig && sleepy.lids > 0.6 && sleepy.wigs < 1.5 ? 'wiggle!' : '') : 'hold'; this.ringT.style.top = wig ? '-116px' : word && st.def && has('loading') ? '158px' : ''; R.classList.toggle('now', !f && F.danger > 0.2); text(this.ringT, word); this.ringOn = true;
    } else if (this.hold && this.hold.t > cfg.search.ringAfter && (!this.hold.done || this.hold.right)) { // closing in on whatever you're holding
      const h = this.hold, k = Math.min(1, (h.t - cfg.search.ringAfter) / Math.max(0.05, cfg.search.holdTime - cfg.search.ringAfter)), T = h.right ? st.tension : 0; R.style.opacity = Math.min(1, k * 4).toFixed(2); R.style.transform = `translate3d(${(f ? f.x : h.x).toFixed(1)}px,${(f ? f.y : h.y).toFixed(1)}px,0)`; R.classList.remove('ask', 'now'); R.classList.toggle('slip', !!h.right);
      this.ringI.style.transform = `scale(${(h.right ? 1 + 0.07 * Math.sin(this.time * (8 + 10 * T)) * T : 1.9 - 0.9 * k).toFixed(3)})`; this.ringB.style.transform = 'scale(.8)'; this.ringA.style.opacity = this.ringS.style.opacity = '0'; text(this.ringT, ''); this.ringOn = true;
    } else if (this.play && this.play.ring) { const q = this.play.ring; R.style.opacity = Math.min(1, q.k * 4).toFixed(2); R.style.transform = `translate3d(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px,0)`; R.classList.remove('ask', 'now', 'slip'); this.ringI.style.transform = `scale(${(1.9 - 0.9 * q.k).toFixed(3)})`; this.ringB.style.transform = 'scale(.8)'; this.ringA.style.opacity = this.ringS.style.opacity = '0'; text(this.ringT, ''); this.ringOn = true;
    } else if (this.ringOn) { this.ringOn = false; R.style.opacity = '0'; R.classList.remove('slip'); }
    // Ghost finger: shows a swipe, only when someone seems stuck.
    const e = this.entry, n = this.feed.stats.posts, early = e.kind === 'card' ? (e.act ? 6 : 2.4) : e.act ? 40 : n < 4 ? 4 : 12, show = !f && !this.play && !this.haul && e.kind !== 'finale' && this.idle > early && (st.still || st.state === 'revealed');
    // (On a recap page it stays above the words.)
    const page = show && this.entry && this.entry.kind === 'card', words = page && this.cardFor(this.scroller.index).el.querySelector('.act .n, .act p'), low = words ? words.getBoundingClientRect().top - 104 : H * 0.62;
    if (show) { const p = ((this.idle - early) % 1.7) / 1.7, k = p < 0.62 ? 1 - Math.pow(1 - p / 0.62, 2.4) : 1; this.ghost.style.opacity = (p < 0.1 ? p * 10 : p > 0.62 ? Math.max(0, 1 - (p - 0.62) * 5) : 1).toFixed(2); this.ghost.style.transform = `translate3d(${(this.W * (page ? 0.17 : 0.8)).toFixed(1)}px,${(low - H * (page ? 0.2 : 0.3) * k).toFixed(1)}px,0) rotate(${(-8 + k * 12).toFixed(1)}deg)`; this.ghostOn = true; } else if (this.ghostOn) { this.ghostOn = false; this.ghost.style.opacity = '0'; }
    if (this.said && this.time > this.said) { this.said = 0; this.name('more.'); }
    if (this.markT === undefined || this.time > this.markT) { this.markT = this.time + 0.1; const j = this.calm ? 0 : st.state === 'turn' ? 7 : grip ? 2.5 : 0; this.markEl.style.transform = j ? `translate(${((Math.random() - 0.5) * j).toFixed(1)}px,${((Math.random() - 0.5) * j).toFixed(1)}px)` : ''; }
  }

  untug(won) { this.tug.end(won); this.tug = null; this.ringEl.classList.remove('sewn'); }
  // Phone struggling? Draw the pictures a little softer rather than stutter.
  watchSpeed(real) {
    if (real > 0.25) return; this.slow = this.slow * 0.97 + (real > 0.0215 ? 0.03 : 0);
    if (this.slow > 0.6 && !this.softer && (this.scale || cfg.look.renderScale) > 1) { this.scale = Math.max(1, Math.min(this.scale || cfg.look.renderScale, window.devicePixelRatio || 1) - 0.5); this.slow = 0; this.softer = true; this.weak = true; }
    // Only swap sizes in a quiet moment: doing it mid-swipe would be the hitch.
    if (this.softer && this.scroller.mode === 'idle' && !this.touch.lead && !this.stay.locked) { this.softer = false; this.applyScale(); }
  }
}
