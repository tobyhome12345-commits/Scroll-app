// Ties a level together: feed (what), scroller (where), stay (what happens
// when you stop), and the screen, sound and vibration that go with them.
import { cfg } from './config.js';
import { hit, LIES } from './core/hunt.js';
import { Scroller } from './core/scroller.js';
import { Stay } from './core/stay.js';
import { Finale } from './core/finale.js';
import { Touch, releaseVelocity } from './core/touch.js';
import { Rng } from './core/rng.js';
import { Card, stamp } from './ui/card.js';
import { makeView } from './ui/distractview.js';
import { logo } from './ui/skins.js';
import { sound } from './audio.js';
import { haptics } from './haptics.js';
import { save } from './save.js';
import { teaserText } from './ui/ending.js';

const $ = s => document.querySelector(s), clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const text = (el, s) => { if (el.textContent !== s) el.textContent = s; };

export class Game {
  // hooks: menu(), debug(), ended(kind)
  constructor(posts, hooks) {
    this.posts = posts; this.hooks = hooks; this.root = $('#feed'); this.over = $('#over'); this.ringEl = $('#ring'); this.ringI = $('#ring i'); this.ringB = $('#ring b'); this.ringA = $('#ring u'); this.ringS = $('#ring em'); this.ringT = $('#ring span');
    this.ghost = $('#ghost'); this.markEl = $('#mark'); this.mark = $('#mark canvas'); this.peek = $('#peek'); this.strikeEl = $('#strikes'); this.tipEl = $('#tip'); this.begEl = $('#beg'); this.toastEl = $('#toast');
    this.cards = [0, 1, 2, 3].map(() => new Card(this.root)); this.views = []; this.calm = false;
    this.rng = new Rng((Date.now() & 0xffff) + 1); this.time = 0; this.last = 0; this.paused = false; this.scale = null; this.slow = 0; this.log = []; this.ended = true;
    this.scroller = new Scroller({ canGo: i => i >= 0 && !this.ended && this.feed.ensure(i), target: (i, from) => this.onTarget(i, from), land: i => this.onLand(i), dragStart: () => { this.idle = 0; } });
    const on = {
      tension: () => { this.beatIn = 0.1; }, warn: () => { sound.hush1(); haptics.stop(); }, panic: back => this.onPanic(back), distraction: list => this.onDistraction(list),
      survived: () => this.onSurvived(), revealed: () => this.onRevealed(), lost: (how, v) => this.onLost(how, v), reset: () => { this.releaseFeed(); }, beg: on => this.onBeg(on), over: () => this.onOver(), lull: s => this.onLull(s),
    };
    this.watch = new Stay(on); this.finale = new Finale(on); this.stay = this.watch;
    this.touch = new Touch($('#app'), {
      down: f => this.fingerDown(f), move: f => this.fingerMove(f), up: (f, c) => this.fingerUp(f, c), extra: f => { this.hold = null; if (this.stay.gripping) this.pokeAt(f); },
      wants: f => !this.stay.gripping && this.scroller.wants(f), take: f => { this.idle = 0; this.downTarget = f.target; this.scroller.take(f); },
    });
    window.addEventListener('resize', () => this.resize()); this.resize(); this.name('more.');
  }

  // ── starting and stopping ───────────────────────────
  start(level, feed, index = 0) {
    this.level = level; this.feed = feed; this.ended = false; this.arrived = null; this.idle = 0; this.taps = null; this.teaser = null; this.said = 0; this.since = 0; this.overT = 0; this.name('more.'); this.hold = null; this.haul = null; this.scroller.locked = false;
    this.calmDown(); this.touch.clear(); this.unview(); for (const c of this.cards) { c.entry = null; c.index = -1; c.move(this.H * 2); }
    feed.ensure(index); this.scroller.jump(index); this.scroller.locked = false; this.layout(); const c = this.cardFor(index); c.stage.finish(); this.shown(c); this.onLand(index);
  }
  calmDown() { this.watch.clear(); this.finale.clear(); this.stay = this.watch; this.begEl.style.opacity = '0'; this.begEl.textContent = ''; }
  store() { if (!this.ended && this.feed && !this.feed.practice) save.setGame(this.feed.serialize(this.scroller.index)); }
  stop() { this.store(); this.ended = true; this.calmDown(); this.unview(); this.touch.clear(); haptics.stop(); }

  pause() {
    if (this.paused) return; this.paused = true; this.touch.clear(); this.scroller.grab = null;
    if (!this.ended) { this.hold = null; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); this.calmly(); this.store(); } haptics.stop(); sound.sleep();
  }
  resume() { if (!this.paused) return; this.paused = false; this.last = 0; sound.wake(); }
  calmly() { if (this.haul) return; const s = this.stay; if (s.opts && s.opts.hunt && (s.state === 'tension' || s.state === 'warn')) this.scroller.locked = false; s.interrupt(); }
  // Settings open: panics take a breather.
  breathe() { this.touch.clear(); this.scroller.grab = null; this.hold = null; if (this.ended) return; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); this.calmly(); haptics.stop(); }

  resize() { this.W = $('#app').clientWidth || 400; this.H = $('#app').clientHeight || 800; this.scroller.height = this.H; this.applyScale(); for (const c of this.cards) c.y = null; }
  applyScale() { const s = Math.min(this.scale || cfg.look.renderScale, window.devicePixelRatio || 1, 3); for (const c of this.cards) c.size(this.W, this.H, Math.max(0.6, s)); }
  setCalm(v) { this.calm = v; for (const c of this.cards) c.calm = v; }

  // ── fingers ──────────────────────────────────────────
  fingerDown(f) {
    sound.unlock(); if (this.ended) return; this.idle = 0; this.downTarget = f.target; const s = this.stay;
    if (s.gripping) {
      if (this.pokeAt(f)) f.poke = true; s.press(f.y / this.H); const deep = Math.min(1, Math.abs(s.fight.caught) / 0.25); sound.grab(deep); if (s.fight.wasDanger > 0.35 && !s.def) { this.say('hey!', 1.1); sound.save(); haptics.send([30, 40, 60], [1, 0, .8]); } haptics.thud(0.4 + 0.5 * deep, 20 + 30 * deep); this.catchT = this.time; return;
    }
    if (s.state !== 'beg') this.scroller.down(f); this.startHold(f);
  }
  pokeAt(f) { const t = f.target && f.target.closest && f.target.closest('[data-poke]'); if (t && this.stay.poke(t.dataset.poke)) { haptics.send([20, 30, 20, 30, 40], [.7, 0, .7, 0, .9]); return true; } return false; }
  fingerMove(f) { const h = this.hold; if (h && !h.done && (this.scroller.grab && this.scroller.grab.moved || Math.hypot(f.x - h.x, f.y - h.y) > cfg.search.wobble)) this.hold = null; if (!this.stay.gripping && !this.ended) this.scroller.move(f); }
  fingerUp(f, cancelled) {
    if (this.ended) return; this.hold = null; const s = this.stay, moved = Math.abs(f.y - f.y0) > cfg.scroll.touchSlop || Math.abs(f.x - f.x0) > 14, quick = (f.tUp || 0) - f.t0 < 380;
    if (s.gripping) { s.lift(cancelled ? 0 : -releaseVelocity(f) / this.H, (f.y0 - f.y) / this.H); if (s.gripping) sound.slip(); return; }
    const g = this.scroller.grab, wasDrag = g && g.moved, speed = -releaseVelocity(f) / this.H, dir = this.scroller.up(f, cancelled);
    if (dir) sound.swipe(Math.abs(speed), dir); else if (wasDrag && this.entry.kind === 'ending' && speed > 0.2) this.finish();
    if (!moved && quick && !cancelled && !f.handover) this.tap(f);
  }
  tap(f) {
    const hit = f.target && f.target.closest ? f.target.closest('[data-tap]') : null, what = hit && hit.dataset.tap, now = this.time;
    if (what === 'menu') { sound.tap(); return this.hooks.menu(); }
    if (what === 'mark') { this.marks = (this.marks || []).filter(t => now - t < 2.2); this.marks.push(now); if (this.marks.length >= 5) { this.marks = []; this.hooks.debug(); } return; }
    if (this.entry.kind === 'ending' || this.entry.kind === 'card' || this.entry.kind === 'finale') return;
    if (what === 'like') return this.like(!this.entry.liked);
    if (this.taps && now - this.taps.t < 0.34 && Math.hypot(this.taps.x - f.x, this.taps.y - f.y) < 60) { this.taps = null; this.burst(f.x, f.y); this.like(true); }
    else { this.taps = { t: now, x: f.x, y: f.y }; this.boop(f); }
  }
  // Prod the picture and somebody says something.
  boop(f) { const w = this.feed.post(this.entry).boop; if (!w || !this.stay.still) return; const n = this.boops = (this.boops || 0) + 1; this.pop('boop', f.x, f.y - 26, w[n % w.length]); sound.boop(this.entry.id, n); haptics.tick(0.3); }
  like(on) {
    const e = this.entry, c = this.cardFor(this.scroller.index); if (e.liked === on) return;
    e.liked = on; const tags = this.feed.post(e).tags; on ? this.feed.algo.liked(tags) : this.feed.algo.unliked(tags); this.feed.stats.likes += on ? 1 : -1;
    c.el.classList.toggle('liked', on); c.count(); sound.like(on); haptics.tick(on ? 0.5 : 0.25); this.feed.redecideAfter(this.scroller.index);
  }
  pop(cls, x, y, s = '') { const b = document.createElement('div'); b.className = cls; b.style.left = x + 'px'; b.style.top = y + 'px'; b.textContent = s; $('#app').insertBefore(b, $('#hud')); setTimeout(() => b.remove(), 800); }
  burst(x, y) { this.pop('burst', x, y); }

  // ── pressing and holding on what's wrong ─────────────
  // Resting, reading, scrolling, tapping and liking are never a guess. Only a
  // still finger on the picture, held until the ring has closed around it.
  startHold(f) {
    const e = this.entry, ok = e.mode && e.mode !== 'easy' && (e.kind === 'normal' || e.live || this.isGone(e)) && this.stay.still && !this.haul && this.scroller.mode === 'idle' && !f.handover && !(f.target && f.target.closest && f.target.closest('[data-tap], .label, .date, .why'));
    this.hold = ok ? { t: 0, x: f.x, y: f.y, f, done: false } : null;
  }
  updateHold(dt) {
    const h = this.hold; if (!h || h.done) return; if (!this.stay.still || this.scroller.mode !== 'idle') { this.hold = null; return; }
    h.t += dt; if (h.t >= cfg.search.holdTime) { h.done = true; this.judge(h); }
  }
  // Where on the picture is that? (400 wide, 888 tall, whatever the phone)
  spotAt(x, y) { const c = this.cardFor(this.scroller.index), s = c.stage, k = s.w / this.W, X = (x * k - s.f.dx) / s.f.k, Y = (y * k - s.f.dy) / s.f.k; return [c.art.flip ? 400 - X : X, Y]; }
  judge(h) {
    const e = this.entry, p = this.post(e), [x, y] = this.spotAt(h.x, h.y);
    if (this.feed.hunted(e) && hit(p.spots, x, y) && this.stay.accuse()) {
      h.right = true; const sc = this.scroller; sc.grab = null; sc.locked = true; this.note('found', e.id); this.taps = null; sound.found(); haptics.thud(0.8, 45); if (this.feed.right) this.feed.right(e); this.toastEl.classList.remove('on'); if (!this.feed.tip) this.hint(p.why || ''); return;
    }
    this.wrong(h, e, p.free ? { say: p.free, free: true } : (p.odd || []).find(o => hit([o.at], x, y)));
  }
  wrong(h, e, odd) {
    this.note(odd ? 'decoy' : 'wrong', e.id); this.pop('cross', h.x, h.y); sound.nope(); haptics.send([50, 60, 80], [.8, 0, .6]); const F = this.feed, R = F.rules || {}, n = this.wrongs = (this.wrongs || 0) + 1;
    const free = !R.strikes || odd && odd.free || F.free && F.free(e), left = free ? 1 : F.strike(); this.showStrikes(!free);
    if (!F.demo && !(e.does === 'strike' && !e.ok) && (left > 0 || odd)) this.toast(odd ? odd.say : ['nothing wrong there', 'that bit’s fine', 'no. not that'][n % 3], odd ? 2600 : 1500); if (F.guessed) F.guessed(e, odd); if (F.demo) { this.scroller.locked = true; this.scroller.grab = null; }
    if (left > 0) { this.say('nope.', 1.1); return; }
    if (!odd) this.toastEl.classList.remove('on'); this.say('mine now.', 2.4); this.scroller.locked = true; this.scroller.grab = null; if (e.mode === 'death') this.fall(); else this.drift();
  }
  showStrikes(hurt) {
    const F = this.feed, e = this.entry, n = F.rules && !(F.coy && F.coy(e)) && e.mode !== 'easy' && ['normal', 'secret', 'card'].includes(e.kind) ? F.rules.strikes : 0, el = this.strikeEl, key = n + '/' + F.strikes; if (this.strikeK !== key) { this.strikeK = key; el.textContent = ''; for (let i = 0; i < n; i++) { const s = document.createElement('i'); if (i >= F.strikes) s.className = 'x' + (hurt && i === F.strikes ? ' now' : ''); el.append(s); } }
    el.classList.toggle('on', n > 0);
  }
  // Out of strikes. The feed takes you a few posts further on.
  struck() { sound.nope(); haptics.send([40, 50, 60], [.7, 0, .5]); }
  drift(demo) { const e = this.entry, i = this.scroller.index; this.note('drift', e.id); if (e.live) this.feed.lose(e, i); this.redraw(e); this.haul = { t: -0.75, left: cfg.search.drift, demo }; this.scroller.locked = true; this.shout('OUT OF STRIKES', 1.6); }
  // Death wish. Right back to the start of the act.
  fall() { const e = this.entry, i = this.scroller.index; this.note('fall', e.id); if (e.live) this.feed.lose(e, i); this.haul = { t: -0.75, down: true, from: this.scroller.pos }; this.shout('BACK TO THE START', 2.2); }
  updateHaul(dt) {
    const H = this.haul, sc = this.scroller; if (this.shoutT && this.time > this.shoutT) { this.shoutT = 0; this.begEl.style.opacity = '0'; } if (!H) return; H.t += dt;
    if (H.down) {
      if (H.t < 0) return; if (!H.go) { H.go = true; sc.mode = 'held'; sc.snap = null; sound.lose(-1); haptics.send([60, 40, 90, 40, 140], [.8, 0, .9, 0, 1]); }
      const k = Math.min(1, H.t / 0.8); sc.pos = Math.max(-0.4, H.from - 1.7 * k * k); if (k < 1) return;
      const at = this.feed.restartAct(sc.index); this.haul = null; for (const c of this.cards) { c.entry = null; c.index = -1; c.move(this.H * 2); } this.feed.ensure(at); this.calmDown(); sc.jump(at); sc.locked = false; this.arrived = null; this.layout(); const c = this.cardFor(at); c.stage.finish(); this.shown(c); this.onLand(at); this.toast('the act starts again'); return;
    }
    if (H.t < 0 || H.t < (H.n || 0) * 0.36 || sc.mode !== 'idle') return; const i = sc.index; this.feed.ensure(i + 1); const nx = this.feed.entries[i + 1];
    if (H.left <= 0 || this.entry.kind === 'card' || nx.kind === 'finale' || nx.kind === 'ending') { this.haul = null; sc.locked = false; if (this.feed.hauls !== undefined) this.feed.hauls++; this.feed.refill(); if (this.feed.hauled) this.feed.hauled(this.entry); this.arrive(); this.store(); if (!H.demo) this.toast(this.feed.strikes > 1 ? `${this.feed.strikes} strikes this time` : 'one strike this time'); return; }
    H.left--; H.n = (H.n || 0) + 1; H.t = Math.max(H.t, 0); sound.lose(1); haptics.send([40], [.8]); sc.go(i + 1, 1);
  }
  onLull(s) { this.unview(); this.say(s, 1.6); sound.land(); }

  // ── moving between posts ────────────────────────────
  get entry() { return this.feed.entries[this.scroller.index]; }
  post(e) { return e.kind === 'card' ? { user: '', caption: '', likes: 0, mood: 'act' } : this.feed.post(e); }
  onTarget(i, from) {
    const old = this.feed.entries[from]; if (old && this.arrived !== null && this.posts[old.id]) this.feed.algo.left(this.posts[old.id].tags, old.revealed ? 1.5 : this.since, old.liked);
    this.calmDown(); this.unview(); this.toastEl.classList.remove('on'); this.hint(''); if (old && this.feed.left && i > from) { const s = this.feed.left(old, i); if (s) this.toast(s); } this.darkV = 0; this.arrived = i; this.since = 0; this.idle = 0; this.feed.stats.posts++; this.feed.ensure(i);
    // Walked properly away from a secret without solving it? Another one's on its way (but you can still turn round).
    this.feed.entries.forEach((e, k) => { if (e.live && !e.practice && (this.feed.hunted(e) ? i - k : Math.abs(k - i)) >= 2) { this.note('missed', e.id); this.feed.lose(e, i, this.haul ? 'dragged' : 'walked'); this.redraw(e); } });
    this.music();
  }
  music() { const e = this.entry; sound.play(this.post(e).mood, this.wrongOf(e), e.act || 0); }
  onLand(i) {
    if (this.arrived !== i || this.arrived === null) { this.arrived = i; this.since = 0; } this.music(); sound.land(); haptics.tick(cfg.buzz.snapTick);
    if (this.stay.entry !== this.entry) this.arrive(); this.store();
  }
  arrive() {
    const e = this.entry, c = this.cardFor(this.scroller.index);
    if (e.kind === 'finale') { this.stay = this.finale; this.finale.arrive(e, this.level.finale, { rng: this.rng, loop: e.loop, begs: this.begs || 0 }); this.hold = null; this.showStrikes(); return; }
    if (!this.haul && this.feed.wake(e, this.scroller.index)) { this.note('awake', e.id); this.redraw(e); }
    this.stay = this.watch; let plan = null, opts = null; if (e.live) { [plan, opts] = this.feed.plan(e); opts.rng = this.rng; } this.stay.arrive(e, plan, opts);
    this.hold = null; this.feed.met(e); if (e.kind === 'card' && this.feed.fresh && !this.haul) this.feed.fresh(); this.showStrikes(); if (this.haul) return;
    if (e.kind === 'card') { sound.act(e.act); haptics.send([30, 90, 50], [.5, 0, .8]); if (this.feed.story) save.reach(this.level.id, e.act); if (this.feed.story && (e.act || this.feed.only)) this.toast('progress saved'); this.begs = 0; }
    if (e.kind === 'ending' && !this.teaser) { this.teaser = { t: 0, n: 0, text: teaserText(this.feed) }; c.user.textContent = this.teaser.text.user; c.cap.textContent = ''; }
  }
  // The feed's own logo reacts. It's the closest thing it has to a face.
  name(w, hot) { this.markW = w; logo(this.mark, w, hot, this.feed && !this.ended && this.entry ? this.wrongOf(this.entry) : 0); }
  say(word, secs = 1.6) { this.said = this.time + secs; this.name(word, true); }
  toast(s, ms = 1700) { text(this.toastEl, s); this.toastEl.classList.add('on'); clearTimeout(this.toastT); this.toastT = setTimeout(() => this.toastEl.classList.remove('on'), ms); }
  // A line from the tutorial, under the logo. It stays until it's done.
  hint(s) {
    const F = this.feed, low = !!(s && F.tipLow && F.tipLow(this.entry, this.stay)), T = this.tipEl; if (this.hintS === s && this.hintLow === low) return; this.hintS = s; if (s) text(T, s); T.classList.toggle('on', !!s); if (!s) return;
    this.hintLow = low; T.classList.toggle('low', low); const c = low && this.cardFor(this.scroller.index).el, foot = c && (c.querySelector('.tags') || c.querySelector('.label')); T.style.bottom = foot ? Math.round(this.H - foot.getBoundingClientRect().top + 8) + 'px' : '';
  }
  redraw(e) { for (const c of this.cards) if (c.entry === e) c.dirty = true; }
  note(what, id) { this.log.push({ what, id, t: +this.time.toFixed(2) }); }
  beat(e) { return this.level.beats[e.beat]; }

  // ── tension → panic → reveal ────────────────────────
  onPanic(back) {
    const sc = this.scroller; sc.locked = false; this.hold = null; if (!this.feed.tip) this.hint(''); sc.grab = null; sc.mode = 'held'; sc.snap = null; sc.pos = sc.index; this.note('panic', this.entry.id); this.waves = -1; this.cardFor(sc.index).el.classList.add('tense');
    if (this.stay.def) { const loop = this.entry.loop + (this.begs || 0); if (back) { const B = this.level.finale.back; this.shout(B[(this.stay.begs - 1) % B.length], 1.5); sound.angry(); } else if (loop >= 2) this.hintAt = 2.2; this.say(back ? 'mine!' : 'stay!', 1.6); } else this.say('swipe.', 1.2);
    sound.yank(1); haptics.thud(0.9, 60);
  }
  onDistraction(list) {
    this.unview(); const c = this.cardFor(this.scroller.index); if (this.stay.opts.lies && !this.stay.def) this.say(LIES[Math.floor(this.rng.next() * LIES.length)], 3);
    for (const d of list) { if (d.name === 'cute' && !this.stay.def) this.feed.bait(this.scroller.index); this.note('distraction:' + d.name, this.entry.id); sound.enter(d.name); d.calm = this.calm; this.views.push(makeView(d, c, this.peek, this.over)); }
    if (list.some(d => d.name === 'notice' || d.name === 'rewind')) for (const v of this.views) v.quiet = true; // one sign at a time
  }
  unview() { for (const v of this.views) v.end(); this.views = []; }
  onSurvived() {
    const sc = this.scroller, i = sc.index, n = this.feed.entries[i + 1], c = this.cardFor(i), e = this.entry; if (n) n.glimpsed = false; // nobody will believe you saw it
    this.note('survived', e.id); this.slamT = 0; const f = this.touch.lead; this.gripAt = f ? [f.x / this.W * 400, f.y / this.H * 888] : [200, 480];
    this.feed.reveal(e, i); this.releaseFeed(); sc.locked = true; c.tear.style.opacity = '0'; setTimeout(() => c.clearTears(), 260); c.el.classList.add('busy'); c.next = 0;
    this.learnt(e); this.say('no', 1.2); const b = this.beat(e), len = this.stay.opts.time || cfg.reveal.time; sound.reveal(b.style || b.id, len); haptics.story(b.style || b.id, len, cfg.buzz.reveal); this.store(); if (b.key) save.find(b.id, e.mode);
  }
  // Beaten a trick once? Then nobody has to teach it to you again.
  learnt(e) { const names = this.stay.plan.flatMap(p => [].concat(p.distraction || [])); save.learn(['scroll', 'fight', ...names, ...(e.mode && e.mode !== 'easy' ? ['find'] : [])]); }
  onRevealed() {
    const c = this.cardFor(this.scroller.index); c.el.classList.add('true'); c.el.classList.remove('busy', 'tense'); c.write(1); this.scroller.locked = false; haptics.thud(cfg.buzz.reveal * 0.6, 60); this.idle = 0; this.note('revealed', this.entry.id);
    if (this.feed.story) { const b = this.beat(this.entry), n = this.feed.keys.filter(k => this.feed.found[k.id]).length; if (b.key) this.toast(`key post ${n} of ${this.feed.keys.length}`); }
  }
  onLost(how, v) {
    const e = this.entry, sc = this.scroller, i = sc.index, way = this.stay.way || 1, c = this.cardFor(i); this.note('lost:' + how, e.id); c.el.classList.remove('tense'); c.clearTears();
    this.say(this.stay.def ? 'again.' : how === 'swiped' ? 'good.' : way < 0 ? 'back!' : 'yum.', 1.8); if (this.stay.def) this.begs = (this.begs || 0);
    this.feed.lose(e, i); this.feed.ensure(i + 1); sc.grab = null; sc.mode = 'idle'; sound.lose(way); haptics.send([40, 60, 90], [.9, 0, .5]); if (e.mode === 'death' && this.feed.restartAct && !this.stay.def && !e.practice) { this.fall(); sc.locked = true; this.haul.t = -0.05; this.redraw(e); return; } sc.go(i + (i > 0 ? way : 1), Math.max(1.2, v) * way); this.redraw(e);
  }
  releaseFeed() { const sc = this.scroller; if (sc.mode === 'held') { sc.mode = 'idle'; if (Math.abs(sc.offset) > 0.0005) { sc.go(sc.index, 0); sc.landed = true; } else sc.pos = sc.index; } sc.regrab(this.touch.lead); this.peek.style.display = 'none'; const c = this.cardFor(sc.index); if (!this.stay.gripping) c.el.classList.remove('tense'); if (!c.entry.revealed) c.clearTears(); }

  // ── the last post ────────────────────────────────────
  onBeg(on) { this.begLine = -1; if (on) { this.begs = (this.begs || 0) + 1; this.say('...', 11); sound.begin(); haptics.stop(); } else { this.begEl.style.opacity = '0'; sound.begOff(); } }
  onOver() { this.note('let go', this.entry.id); this.feed.won = true; this.scroller.locked = true; this.overT = 0.001; this.name(''); this.said = 0; sound.letGo(); haptics.thud(0.5, 200); }
  shout(s, secs, you) { this.begEl.className = you ? 'you' : ''; text(this.begEl, s); this.begEl.style.opacity = '1'; this.shoutT = this.time + secs; }
  begging(dt) {
    const s = this.stay, F = this.level.finale; if (!s.def) return;
    if (s.state === 'beg') {
      const n = Math.min(F.beg.length - 1, Math.floor(s.beg * F.beg.length)), k = 1 - s.beg; if (n !== this.begLine) { this.begLine = n; this.shout(F.beg[n], 99); sound.plead(n, F.beg.length); haptics.send([40, 60, 40], [.7 * k + .1, 0, .5 * k + .08]); }
      this.begEl.style.transform = `scale(${(1.12 - 0.5 * s.beg + Math.sin(this.time * 9) * 0.015 * k).toFixed(3)}) rotate(${(Math.sin(this.time * 2) * 2 * k).toFixed(2)}deg)`;
    } else if (s.state === 'panic') { if (this.hintAt && s.t > this.hintAt) { this.hintAt = 0; this.shout('LET GO', 3.4, true); this.begEl.style.transform = ''; sound.chalk(); } if (this.shoutT && this.time > this.shoutT) { this.shoutT = 0; this.begEl.style.opacity = '0'; } }
    else if (s.state === 'over') { this.overT += dt; this.begEl.style.opacity = clamp01(1.6 - this.overT).toFixed(2); if (this.overT > 3.4) this.finish(); }
  }
  finish() { if (this.ended) return; this.note('end', ''); this.ended = true; this.calmDown(); this.unview(); haptics.stop(); this.hint(''); this.hooks.ended(this.feed.story ? this.feed.ending() : this.feed.practice ? 'practice' : 'tutorial'); }

  // ── every frame ──────────────────────────────────────
  frame(now) {
    if (this.paused) return; const real = this.last ? (now - this.last) / 1000 : 1 / 60; this.last = now;
    const dt = Math.min(0.05, Math.max(0, real)); this.time += dt; this.since += dt;
    if (!this.ended) {
      this.watchSpeed(real); if (this.slamT !== undefined) this.slamT += dt; const sc = this.scroller, st = this.stay, f = this.touch.lead;
      sc.update(Math.min(0.1, real)); this.updateHold(dt); this.updateHaul(dt); st.update(dt, { down: !!f, x: f ? f.x / this.W : 0, y: f ? f.y / this.H : 0 }, sc.moving);
      if (this.stay.gripping || this.stay.state === 'beg') { sc.pos = sc.index + st.fight.shown; st.fight.wasDanger = st.fight.held ? 0 : st.fight.danger; }
      if (!this.ended) { this.idle = f || !st.still && st.state !== 'revealed' ? 0 : this.idle + dt; this.feed.stats.time += dt; this.feel(dt); this.updateTeaser(dt); this.begging(dt); if (this.feed.frame) this.feed.frame(dt, this, sc.index); if (this.feed.tip) this.hint(sc.moving || this.haul ? '' : this.feed.tip(this.entry, this.since, st)); if (this.entry.last && this.since > 2.2 && !sc.moving) this.finish(); }
      if (!this.ended) { this.layout(); this.draw(dt); this.hud(dt, this.touch.lead); }
    }
    sound.frame(dt);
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
    if (sc.mode === 'idle' || (sc.grab && sc.mode !== 'snap')) { const i = sc.index; if (this.feed.ensure(i + 1)) this.place(i + 1); if (i > 0) this.place(i - 1); }
    const s = this.slamT, rattle = s !== undefined && s < 0.7 && !this.calm ? cfg.reveal.slam * Math.exp(-7 * s) * Math.sin(s * 48) : 0;
    for (const c of this.cards) { if (!c.entry) { c.move(this.H * 2); continue; } const y = (c.index - sc.pos) * this.H + rattle; c.move(Math.abs(y) > this.H * 1.5 ? this.H * 2 : y); }
    if (st.gripping && !st.def) this.cardFor(sc.index).rip(st.progress);
  }
  cardFor(i) { return this.place(i); }
  isGone(e) { return !!this.feed.gone && this.feed.gone(e); }
  wrongOf(e) { const a = this.feed.story ? this.level.acts[e.act || 0].wrong : 0, n = this.feed.stats.reveals; return Math.min(0.62, a + n * (this.feed.story ? 0.012 : 0.04)); }
  place(i) {
    const c = this.cards[((i % 4) + 4) % 4], e = this.feed.entries[i], gone = this.isGone(e); if (c.entry === e && c.index === i && (c.gone === gone || Math.abs(i - this.scroller.pos) < 0.98)) return c;   // (it never changes while you can see it)
    c.index = i; c.gone = gone; const p = this.post(e), o = { wrong: this.wrongOf(e), calm: this.calm };
    if (e.kind === 'card') { o.act = this.level.acts[e.act]; o.acts = this.level.acts.length; o.kicker = o.act.kicker; o.art = Object.assign({ date: stamp(e.day) }, o.act.art); }
    else if (e.beat !== undefined && this.beat(e).style) o.art = Object.assign({ style: this.beat(e).style }, p.art);
    if (!this.feed.story && e.kind !== 'ending') e.ago = Math.round(i * 1.7);
    c.bind(e, p, o); this.shown(c); return c;
  }
  // Don't show a sheet until it's been drawn.
  shown(c) { const s = c.stage, bg = !s.jobs.includes('bg'); c.bg.style.opacity = bg ? '1' : '0'; c.live.style.opacity = c.fg.style.opacity = s.ready ? '1' : '0'; }

  draw(dt) {
    const sc = this.scroller, st = this.stay, slow = 1 / (this.weak ? Math.min(11, cfg.look.sceneFps) : cfg.look.sceneFps); let best = null, late = -Infinity;
    // Still pictures first: whatever's on screen, then the neighbours.
    let job = this.cards.find(c => c.entry && c.stage.jobs.length && !c.stage.ready && Math.abs(c.y) < this.H - 0.5);
    if (!job && (sc.mode === 'idle' || st.locked) && !sc.grab) job = this.cards.find(c => c.entry && c.stage.jobs.length && (c.index === sc.index + 1)) || this.cards.find(c => c.entry && c.stage.jobs.length && Math.abs(c.index - sc.index) <= 1);
    if (job) { job.stage.work(); if (job.stage.ready) { job.stage.paint(job.t, this.look(job)); job.dirty = false; } this.shown(job); if (!(Math.abs(job.y) < this.H - 0.5) && st.state !== 'turn') return; }
    for (const c of this.cards) {
      if (!c.entry || !c.stage.ready) continue; const vis = Math.abs(c.y) < this.H - 0.5, cur = c.index === sc.index, T = cur && c.entry.live ? st.tension : 0;
      if (vis) { c.t += dt * (1 - 0.7 * T); c.next -= dt; if (cur && !sc.moving) { if (c.chat(dt, !(this.hintS && this.hintLow) && (st.still || st.state === 'settle' || st.state === 'tension'))) { sound.comment(); } c.slip(dt); } }
      const need = c.dirty ? (vis ? 1e6 : -Infinity) : vis && c.next <= 0 ? -c.next : -Infinity; if (need > late) { late = need; best = c; }
    }
    // While the feed is moving, moving it smoothly comes first.
    if (!best || (sc.moving && !best.dirty && (this.weak || best.index !== sc.index))) return;
    const every = st.state === 'turn' && best.index === sc.index ? 1 / (this.weak ? 14 : 24) : slow; best.next = Math.max(best.next + every, every * 0.4); best.paint(this.look(best));
  }
  // What the picture needs to know about right now.
  look(c) {
    const st = this.stay, e = c.entry, v = {}, cur = st.entry === e;
    if (cur && e.live) { v.wake = st.state === 'panic' || st.state === 'warn' ? 1 : st.tension; v.reach = st.gripping ? clamp01(0.4 + Math.abs(st.fight.y) * 2) : 0; }
    if (e.revealed) { v.word = this.beat(e).word; v.grip = this.gripAt; v.wake = 1; v.r = cur && st.state === 'turn' ? Math.max(0.0001, st.r) : 1; }
    if (e.kind === 'finale') { const help = (e.loop || 0) + (this.begs || 0); v.want = cur ? st.want : 0.35; v.small = cur ? st.small : 0; v.up = help > 0 ? 1 : 0; v.wave = help ? 0 : 0.6; v.mood = cur && st.state === 'beg' ? (st.beg > 0.62 ? 'cry' : st.beg > 0.1 ? 'sad' : 'happy') : cur && st.state === 'over' ? 'sad' : 'happy'; if (st.state === 'beg') v.want *= 0.4; const f = this.touch.lead; v.look = f ? [(f.x / this.W - 0.5) * 12, (f.y / this.H - 0.6) * 12] : [Math.sin(this.time) * 4, 0]; }
    if (e.kind === 'ending') { const t = this.teaser ? this.teaser.t : 0; v.wake = clamp01((t - 2.5) / 5); v.reach = clamp01((t - 6) / 2); }
    return v;
  }

  updateTeaser(dt) {
    const T = this.teaser; if (!T || this.entry.kind !== 'ending' || !this.scroller.landed) return;
    T.t += dt; const c = this.cardFor(this.scroller.index), n = Math.min(T.text.caption.length, Math.floor(Math.max(0, T.t - 0.9) * 26)); if (n > T.n) { T.n = n; c.cap.textContent = T.text.caption.slice(0, n); if (n % 2) sound.type(); }
    sound.tension = Math.max(sound.tension, clamp01((T.t - 3) / 6) * 0.8); if (T.t > 6.5 && this.markW !== 'no more.') this.name('no more.', true); if (T.t > 10.5 && !this.touch.lead) this.finish();
  }

  hud(dt, f) {
    const st = this.stay, H = this.H, grip = st.gripping; if (!st) return;
    const dark = (st.state === 'panic' ? 0.82 : st.state === 'warn' ? 1 : st.state === 'beg' ? 0.8 - 0.4 * st.beg : st.state === 'revealed' || st.state === 'turn' ? 0 : st.tension) * cfg.look.vignette; this.darkV = (this.darkV || 0) + (dark - (this.darkV || 0)) * Math.min(1, dt * 8);
    for (const c of this.cards) if (c.entry) c.dim(c.index === this.scroller.index ? this.darkV : c.darkO * Math.max(0, 1 - dt * 5));
    const fp = f ? { x: f.x, y: f.y, w: this.W } : null; for (const v of this.views) v.frame(dt, grip ? st.fight.shown : 0, H, fp);
    // Ring under the finger: squashes with the pull, turns red when slipping.
    const R = this.ringEl;
    if (grip) {
      const F = st.fight, p = Math.min(1.3, F.pull), d = F.dir, x = f ? f.x : this.W / 2, y = f ? f.y : H * 0.56, slip = f && F.pull > cfg.hold.gripLimit; R.style.opacity = '1'; R.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; R.classList.toggle('ask', !f); R.classList.toggle('slip', !!slip);
      const snap = 1 + 0.5 * Math.max(0, 1 - (this.time - (this.catchT || 0)) / 0.22); // claps shut around a fresh grab
      this.ringI.style.transform = f ? `translateY(${(-p * 15 * d).toFixed(1)}px) scale(${((1 - p * 0.1) * snap).toFixed(3)},${((1 + p * 0.2) * snap).toFixed(3)})` : ''; this.ringB.style.transform = `translateY(${(-p * 6 * d).toFixed(1)}px) scale(${(0.7 + 0.42 * (1 - Math.min(1, Math.max(0, F.y) / cfg.hold.loseAt))).toFixed(3)}) rotate(${(this.time * 40).toFixed(0)}deg)`;
      const has = n => (st.dis || []).find(q => q.name === n), hands = has('hands'), sleepy = has('sleepy'), push = f && F.y > 0.13; const drift = Math.abs(Math.sin(this.time * 6)) * 14;
      this.ringA.style.opacity = push ? '1' : '0'; if (push) this.ringA.style.transform = d > 0 ? `translateY(${drift.toFixed(1)}px)` : `translateY(${(-186 - drift).toFixed(1)}px) rotate(180deg)`;
      const wig = f && !push && sleepy && sleepy.lids > 0.42; this.ringS.style.opacity = wig ? '1' : '0'; if (wig) this.ringS.style.transform = `translateX(${(Math.sin(this.time * 9) * 13).toFixed(1)}px)`;
      const word = st.def ? (f ? '' : (this.entry.loop + (this.begs || 0) ? '' : 'hold on :)')) : f ? (hands && hands.grip > 0.72 && hands.shakes < 2 && !push ? 'lift off, grab again' : wig && sleepy.lids > 0.6 && sleepy.wigs < 1.5 ? 'wiggle!' : '') : 'hold'; this.ringT.style.top = wig ? '-116px' : ''; R.classList.toggle('now', !f && F.danger > 0.2); text(this.ringT, word); this.ringOn = true;
    } else if (this.hold && this.hold.t > cfg.search.ringAfter && (!this.hold.done || this.hold.right)) { // closing in on whatever you're holding
      const h = this.hold, k = Math.min(1, (h.t - cfg.search.ringAfter) / Math.max(0.05, cfg.search.holdTime - cfg.search.ringAfter)), T = h.right ? st.tension : 0; R.style.opacity = Math.min(1, k * 4).toFixed(2); R.style.transform = `translate3d(${(f ? f.x : h.x).toFixed(1)}px,${(f ? f.y : h.y).toFixed(1)}px,0)`; R.classList.remove('ask', 'now'); R.classList.toggle('slip', !!h.right);
      this.ringI.style.transform = `scale(${(h.right ? 1 + 0.07 * Math.sin(this.time * (8 + 10 * T)) * T : 1.9 - 0.9 * k).toFixed(3)})`; this.ringB.style.transform = 'scale(.8)'; this.ringA.style.opacity = this.ringS.style.opacity = '0'; text(this.ringT, ''); this.ringOn = true;
    } else if (this.ringOn) { this.ringOn = false; R.style.opacity = '0'; R.classList.remove('slip'); }
    // Ghost finger: shows a swipe, only when someone seems stuck.
    const n = this.feed.stats.posts, early = this.entry.kind === 'card' ? 6 : this.entry.mode && this.entry.mode !== 'easy' ? 75 : this.feed.story ? 22 : n < 1 ? 1.8 : n < 3 ? 6 : st.state === 'revealed' ? 5 : 16, show = this.entry.kind !== 'ending' && this.entry.kind !== 'finale' && !f && this.idle > early && (st.still || st.state === 'revealed');
    if (show) { const p = ((this.idle - early) % 1.7) / 1.7, k = p < 0.62 ? 1 - Math.pow(1 - p / 0.62, 2.4) : 1; this.ghost.style.opacity = (p < 0.1 ? p * 10 : p > 0.62 ? Math.max(0, 1 - (p - 0.62) * 5) : 1).toFixed(2); this.ghost.style.transform = `translate3d(${(this.W * 0.8).toFixed(1)}px,${(H * (0.62 - 0.3 * k)).toFixed(1)}px,0) rotate(${(-8 + k * 12).toFixed(1)}deg)`; this.ghostOn = true; } else if (this.ghostOn) { this.ghostOn = false; this.ghost.style.opacity = '0'; }
    if (this.said && this.time > this.said) { this.said = 0; this.name('more.'); }
    if (this.markT === undefined || this.time > this.markT) { this.markT = this.time + 0.1; const j = this.calm ? 0 : st.state === 'turn' ? 7 : grip ? 2.5 : 0; this.markEl.style.transform = j ? `translate(${((Math.random() - 0.5) * j).toFixed(1)}px,${((Math.random() - 0.5) * j).toFixed(1)}px)` : ''; }
  }

  // Phone struggling? Draw the pictures a little softer rather than stutter.
  watchSpeed(real) {
    if (real > 0.25) return; this.slow = this.slow * 0.97 + (real > 0.0215 ? 0.03 : 0);
    if (this.slow > 0.6 && !this.softer && (this.scale || cfg.look.renderScale) > 1) { this.scale = Math.max(1, Math.min(this.scale || cfg.look.renderScale, window.devicePixelRatio || 1) - 0.5); this.slow = 0; this.softer = true; this.weak = true; }
    // Only swap sizes in a quiet moment: doing it mid-swipe would be the hitch.
    if (this.softer && this.scroller.mode === 'idle' && !this.touch.lead && !this.stay.locked) { this.softer = false; this.applyScale(); }
  }
}
