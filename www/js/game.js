// Ties it all together: feed (what), scroller (where), stay (what happens
// when you stop), and the screen, sound and vibration that go with them.
import { cfg } from './config.js';
import { Feed } from './core/feed.js';
import { Scroller } from './core/scroller.js';
import { Stay } from './core/stay.js';
import { Touch, releaseVelocity } from './core/touch.js';
import { Rng } from './core/rng.js';
import { Card, HEART } from './ui/card.js';
import { makeView } from './ui/distractview.js';
import { sound } from './audio.js';
import { haptics } from './haptics.js';
import { save } from './save.js';
import { teaserText, showEnd } from './ui/ending.js';

const $ = s => document.querySelector(s);
const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;

export class Game {
  constructor(posts, level) {
    this.posts = posts; this.level = level;
    this.root = $('#feed'); this.ringEl = $('#ring'); this.ringI = $('#ring i'); this.ringB = $('#ring b'); this.ringA = $('#ring svg'); this.ringT = $('#ring span');
    this.ghost = $('#ghost'); this.markEl = $('#mark span'); this.peek = $('#peek'); this.endEl = $('#end');
    this.cards = [0, 1, 2, 3].map(() => new Card(this.root));
    this.rng = new Rng((Date.now() & 0xffff) + 1);
    this.time = 0; this.last = 0; this.paused = false; this.scale = null; this.slow = 0; this.log = [];
    this.scroller = new Scroller({
      canGo: i => i >= 0 && !this.ended && this.feed.ensure(i),
      target: (i, from) => this.onTarget(i, from),
      land: i => this.onLand(i),
      dragStart: () => { this.idle = 0; },
    });
    this.stay = new Stay({
      tension: () => { this.beatIn = 0.1; },
      warn: () => { sound.hush1(); haptics.stop(); },
      panic: () => this.onPanic(),
      distraction: list => this.onDistraction(list),
      survived: () => this.onSurvived(),
      revealed: () => this.onRevealed(),
      lost: (how, v) => this.onLost(how, v),
      reset: () => { this.releaseFeed(true); },
    });
    this.touch = new Touch($('#app'), {
      down: f => this.fingerDown(f), move: f => this.fingerMove(f), up: (f, c) => this.fingerUp(f, c),
      extra: f => this.fingerExtra(f),
      wants: f => !this.stay.gripping && this.scroller.wants(f), take: f => { this.idle = 0; this.downTarget = f.target; this.scroller.take(f); },
    });
    window.addEventListener('resize', () => this.resize());
    this.resize();
  }

  // ── starting and stopping ───────────────────────────
  start(feed, index = 0) {
    this.feed = feed; this.ended = false; this.endEl.className = ''; this.arrived = null; this.idle = 0; this.taps = null;
    this.stay.clear(); this.stay.word = 0; this.touch.clear(); this.unview(); this.teaser = null; this.markEl.textContent = 'more.'; this.markEl.className = ''; this.said = 0;
    for (const c of this.cards) { c.entry = null; c.index = -1; }
    feed.ensure(index); this.scroller.jump(index); this.scroller.locked = false; this.since = 0; this.wordSaid = 0;
    this.swipes = feed.stats.posts;
    this.layout(); this.onLand(index);
  }
  restart(kind) {
    const s = save.settings(); s.plays++; save.setSettings(s);
    const level = Object.assign({}, this.level, { seed: this.level.seed + s.plays * 97 });
    this.start(kind === 'missed' ? Feed.retryMissed(level, this.posts, this.feed) : new Feed(level, this.posts));
    this.store();
  }
  store() { if (!this.ended) save.setGame(this.feed.serialize(this.scroller.index)); }

  pause() {
    if (this.paused) return;
    this.paused = true; this.touch.clear(); this.scroller.grab = null;
    if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index);
    this.stay.interrupt(); haptics.stop(); sound.sleep(); this.store();
  }
  resume() { if (!this.paused) return; this.paused = false; this.last = 0; sound.wake(); }
  // Settings open: the feed keeps moving, but panics take a breather.
  breathe() { this.touch.clear(); this.scroller.grab = null; if (this.scroller.mode === 'drag') this.scroller.go(this.scroller.index); this.stay.interrupt(); haptics.stop(); }

  resize() {
    this.W = $('#app').clientWidth || 400; this.H = $('#app').clientHeight || 800;
    this.scroller.height = this.H; this.applyScale(); for (const c of this.cards) c.y = null; this.measure();
  }
  // Where the logo ends, in drawing units. Camera cutouts push it down.
  measure() { this.clear = ($('#hud').offsetTop + 48) * 400 / this.W; }
  applyScale() {
    const s = Math.min(this.scale || cfg.look.renderScale, window.devicePixelRatio || 1, 3);
    for (const c of this.cards) c.size(this.W, this.H, Math.max(0.6, s));
  }

  // ── fingers ──────────────────────────────────────────
  fingerDown(f) {
    sound.unlock(); this.idle = 0; this.downTarget = f.target;
    const s = this.stay;
    if (s.gripping) {
      if (this.pokeAt(f)) f.poke = true;
      s.press(f.y / this.H); const deep = Math.min(1, s.fight.caught / 0.25); sound.grab(deep); if (s.fight.wasDanger > 0.35) { this.say('hey!', 1.1); sound.save(); haptics.send([30, 40, 60], [1, 0, .8]); } haptics.thud(0.4 + 0.5 * deep, 20 + 30 * deep); this.catchT = this.time;
      return;
    }
    this.scroller.down(f);
  }
  fingerExtra(f) { if (this.stay.gripping) this.pokeAt(f); }
  pokeAt(f) { const t = f.target && f.target.closest && f.target.closest('[data-poke]'); if (t && this.stay.poke(t.dataset.poke)) { haptics.send([20, 30, 20, 30, 40], [.7, 0, .7, 0, .9]); return true; } return false; }
  fingerMove(f) { if (!this.stay.gripping) this.scroller.move(f); }
  fingerUp(f, cancelled) {
    const s = this.stay, moved = Math.abs(f.y - f.y0) > cfg.scroll.touchSlop || Math.abs(f.x - f.x0) > 14, quick = (f.tUp || 0) - f.t0 < 380;
    if (s.gripping) { s.lift(cancelled ? 0 : -releaseVelocity(f) / this.H, (f.y0 - f.y) / this.H); if (s.gripping) sound.slip(); return; }
    const g = this.scroller.grab, wasDrag = g && g.moved, speed = -releaseVelocity(f) / this.H;
    const dir = this.scroller.up(f, cancelled);
    if (dir) sound.swipe(Math.abs(speed), dir);
    else if (wasDrag && this.entry.kind === 'ending' && speed > 0.2) this.finish();
    if (!moved && quick && !cancelled && !f.handover) this.tap(f);
  }
  tap(f) {
    const hit = f.target && f.target.closest ? f.target.closest('[data-tap]') : null, what = hit && hit.dataset.tap, now = this.time;
    if (what === 'menu') return this.hooks.menu();
    if (what === 'mark') { this.marks = (this.marks || []).filter(t => now - t < 2.2); this.marks.push(now); if (this.marks.length >= 5) { this.marks = []; this.hooks.debug(); } return; }
    if (this.entry.kind === 'ending') return;
    if (what === 'like') return this.like(!this.entry.liked);
    if (this.taps && now - this.taps.t < 0.34 && Math.hypot(this.taps.x - f.x, this.taps.y - f.y) < 60) { this.taps = null; this.burst(f.x, f.y); this.like(true); }
    else this.taps = { t: now, x: f.x, y: f.y };
  }
  like(on) {
    const e = this.entry, c = this.cardFor(this.scroller.index); if (e.liked === on) return;
    e.liked = on; const tags = this.feed.post(e).tags; on ? this.feed.algo.liked(tags) : this.feed.algo.unliked(tags); this.feed.stats.likes += on ? 1 : -1;
    c.el.classList.toggle('liked', on); c.count(); sound.like(on); haptics.tick(on ? 0.5 : 0.25);
    this.feed.redecideAfter(this.scroller.index);
  }
  burst(x, y) { const b = document.createElement('div'); b.className = 'burst'; b.style.left = x + 'px'; b.style.top = y + 'px'; b.innerHTML = HEART; $('#app').insertBefore(b, $('#hud')); setTimeout(() => b.remove(), 800); }

  // ── moving between posts ────────────────────────────
  get entry() { return this.feed.entries[this.scroller.index]; }
  onTarget(i, from) {
    const old = this.feed.entries[from];
    if (old && this.arrived !== null) { this.feed.algo.left(this.feed.post(old).tags, old.revealed ? 1.5 : this.since, old.liked); }
    this.stay.clear(); this.unview(); this.darkV = 0; this.arrived = i; this.since = 0; this.idle = 0; this.wordSaid = 0; this.swipes++; this.feed.stats.posts++;
    this.feed.ensure(i);
    // Walked properly away from a secret without solving it? It's gone.
    this.feed.entries.forEach((e, k) => { if (e.live && !e.practice && Math.abs(k - i) >= 2) { this.note('missed', e.id); this.feed.lose(e, i); this.redraw(e); } });
    sound.play(this.feed.post(this.entry).tune);
  }
  onLand(i) {
    this.measure();
    if (this.arrived !== i || this.arrived === null) { this.arrived = i; this.since = 0; }
    sound.play(this.feed.post(this.entry).tune); sound.land(); haptics.tick(cfg.buzz.snapTick);
    if (this.stay.entry !== this.entry) this.arrive();
    this.store();
  }
  arrive() {
    const e = this.entry; let plan = null, opts = null;
    if (e.live) { const b = this.level.beats[e.beat]; plan = b.panic; opts = { ease: b.ease || 1, rng: this.rng, tries: e.practice ? 0 : this.feed.beats[e.beat].tries, first: e.beat === 0 && this.feed.beats[0].tries === 0 }; }
    this.stay.arrive(e, plan, opts);
    if (e.kind === 'ending' && !this.teaser) { const c = this.cardFor(this.scroller.index); this.teaser = { t: 0, n: 0, text: teaserText(this.feed) }; c.user.textContent = this.teaser.text.user; c.cap.textContent = ''; }
  }
  // The feed's own logo reacts. It's the closest thing it has to a face.
  say(word, secs = 1.6) { this.said = this.time + secs; this.markEl.textContent = word; this.markEl.className = 'say'; }
  redraw(e) { for (const c of this.cards) if (c.entry === e) c.dirty = true; }
  note(what, id) { this.log.push({ what, id, t: +this.time.toFixed(2) }); }

  // ── tension → panic → reveal ────────────────────────
  onPanic() {
    const sc = this.scroller; sc.grab = null; sc.mode = 'held'; sc.snap = null; sc.pos = sc.index; this.note('panic', this.entry.id);
    this.waves = -1; this.say('swipe.', 1.2); sound.yank(1); haptics.thud(0.9, 60);
  }
  onDistraction(list) {
    this.unview();
    for (const d of list) {
      if (d.name === 'cute') this.bait();
      this.note('distraction:' + d.name, this.entry.id);
      this.views.push(makeView(d, this.cardFor(this.scroller.index), this.peek));
    }
  }
  unview() { for (const v of this.views || []) v.end(); this.views = []; }
  // The post peeking up is a real one: lose, and that's where you land.
  bait() {
    const i = this.scroller.index + 1, n = this.feed.entries[i], ids = this.level.baits;
    if (n && n.kind === 'normal') this.feed.entries[i] = Object.assign({}, n, { id: ids[Math.floor(this.rng.next() * ids.length)], why: null, bait: true });
  }
  onSurvived() {
    const sc = this.scroller, i = sc.index, n = this.feed.entries[i + 1];
    if (n) n.glimpsed = false;            // nobody will believe you saw it
    this.note('survived', this.entry.id); this.slamT = 0;
    this.feed.reveal(this.entry, i); this.releaseFeed(true); sc.locked = true;
    this.say('no', 1.2); sound.glitch(); haptics.reveal(cfg.buzz.reveal); this.store();
  }
  onRevealed() {
    const c = this.cardFor(this.scroller.index); c.el.classList.add('true'); c.why.style.display = 'none'; c.write(1);
    this.scroller.locked = false; sound.reveal(); haptics.thud(cfg.buzz.reveal, 120); this.idle = 0; this.note('revealed', this.entry.id);
  }
  onLost(how, v) {
    const e = this.entry, sc = this.scroller, i = sc.index; this.note('lost:' + how, e.id);
    this.say(how === 'swiped' ? 'good.' : 'yum.', 1.8);
    this.feed.lose(e, i); this.feed.ensure(i + 1); sc.grab = null; sc.mode = 'idle';
    sound.lose(); haptics.send([40, 60, 90], [.9, 0, .5]); sc.go(i + 1, Math.max(1.2, v)); this.redraw(e);
  }
  releaseFeed() { const sc = this.scroller; if (sc.mode === 'held') { sc.mode = 'idle'; if (Math.abs(sc.offset) > 0.0005) { sc.go(sc.index, 0); sc.landed = true; } else sc.pos = sc.index; } sc.regrab(this.touch.lead); this.peek.style.display = 'none'; }
  finish() {
    if (this.ended) return; this.ended = true; this.stay.clear(); this.note('end', ''); sound.hush(0.4); sound.end(); haptics.thud(0.6, 160);
    showEnd(this.endEl, this.feed, k => this.restart(k)); save.setGame(null);
  }

  // ── every frame ──────────────────────────────────────
  frame(now) {
    if (this.paused) return;
    const real = this.last ? (now - this.last) / 1000 : 1 / 60; this.last = now;
    const dt = Math.min(0.05, Math.max(0, real)); this.time += dt; this.since += dt;
    this.watchSpeed(real); if (this.slamT !== undefined) this.slamT += dt;
    const sc = this.scroller, st = this.stay, f = this.touch.lead;
    if (!this.ended) {
      const fy = f ? f.y / this.H : 0; sc.update(Math.min(0.1, real)); st.update(dt, { down: !!f, y: fy }, sc.moving);
      if (st.gripping) { sc.pos = sc.index + st.fight.shown; st.fight.wasDanger = st.fight.held ? 0 : st.fight.danger; }
      this.idle = f || st.state !== 'calm' && st.state !== 'revealed' ? 0 : this.idle + dt; this.feed.stats.time += dt;
      this.feel(dt, now / 1000); this.updateTeaser(dt);
    }
    this.layout(); this.draw(dt); this.hud(dt, f); sound.frame(dt);
  }

  // Sound and vibration that follow what's going on.
  feel(dt) {
    const st = this.stay, T = st.state === 'panic' || st.state === 'warn' ? 1 : st.tension;
    sound.tension += ((st.state === 'warn' ? 0.55 : T) - sound.tension) * Math.min(1, dt * 7);
    const pull = st.gripping ? st.fight.pull : 0; sound.pull += (Math.min(1.3, pull * (st.fight && st.fight.held ? 1 : 0.7)) - sound.pull) * Math.min(1, dt * 16);
    if (st.state === 'tension') { this.beatIn -= dt; if (this.beatIn <= 0) { this.beatIn = 0.98 - 0.46 * T; sound.heart(0.35 + 0.65 * T); haptics.beat(cfg.buzz.heartbeat * (0.3 + 0.7 * T)); } }
    if (st.gripping) { haptics.rumble(this.time, cfg.buzz.pull * Math.max(0, pull - 0.2) * 1.15 * (st.fight.held ? 1 : 0.45)); if (st.fight.waves !== this.waves) { this.waves = st.fight.waves; this.yanked = false; } if (!this.yanked && st.fight.waveT / st.fight.waveLen > 0.42) { this.yanked = true; sound.yank(Math.min(1, pull + 0.35)); } }
    if (st.state === 'revealed') { const w = this.level.beats[st.entry.beat].word.replace('\n', ''), n = Math.floor(st.word * w.length); if (n > this.wordSaid) { this.wordSaid = n; sound.chalk(); haptics.tick(0.35); } }
  }

  layout() {
    const sc = this.scroller, lo = Math.floor(sc.pos + 0.0004), hi = Math.ceil(sc.pos - 0.0004);
    for (let i = Math.max(0, lo); i <= hi; i++) { if (!this.feed.ensure(i)) continue; this.place(i); this.feed.entries[i].glimpsed = true; }
    // Get the neighbours ready while nothing is moving, so swipes never stutter.
    if (sc.mode === 'idle' || (sc.grab && sc.mode !== 'snap')) { const i = sc.index; if (this.feed.ensure(i + 1)) this.place(i + 1); if (i > 0) this.place(i - 1); }
    const st = this.slamT; const rattle = st !== undefined && st < 0.7 ? cfg.reveal.slam * Math.exp(-7 * st) * Math.sin(st * 48) : 0;
    for (const c of this.cards) { if (!c.entry) { c.move(this.H * 2); continue; } const y = (c.index - sc.pos) * this.H + rattle; c.move(Math.abs(y) > this.H * 1.5 ? this.H * 2 : y); }
  }
  cardFor(i) { return this.place(i); }
  place(i) {
    const c = this.cards[((i % 4) + 4) % 4], e = this.feed.entries[i];
    if (c.entry !== e || c.index !== i) { c.index = i; c.bind(e, this.feed.post(e)); }
    return c;
  }

  draw(dt) {
    const sc = this.scroller, st = this.stay, every = 1 / (this.weak ? Math.min(20, cfg.look.sceneFps) : cfg.look.sceneFps);
    let best = null, late = -Infinity;
    for (const c of this.cards) {
      if (!c.entry) continue; const vis = Math.abs(c.y) < this.H - 0.5, cur = c.index === sc.index;
      const T = cur && c.entry.live ? st.tension : 0;
      if (vis) { c.t += dt * (1 - 0.8 * T); c.st += dt; c.next -= dt; }
      const need = c.dirty ? (vis ? 1e6 : 1e3) : vis && c.next <= 0 ? -c.next : -Infinity;
      if (need > late) { late = need; best = c; }
    }
    // On a phone that's struggling, a moving feed gets every bit of power.
    if (!best || (this.weak && sc.moving && !best.dirty)) return;
    best.next = Math.max(best.next + every, every * 0.4); this.paint(best);
  }
  paint(c) {
    const st = this.stay, v = { clear: this.clear }, cur = st.entry === c.entry && c.entry;
    if (cur && c.entry.live) { v.wake = st.state === 'panic' || st.state === 'warn' ? 1 : st.tension; v.reach = st.gripping ? clamp01(0.4 + st.fight.y * 2) : 0; if (st.gripping) this.crack(v, st); else if (st.state === 'warn') v.glitch = 0.12; }
    if (cur && c.entry.revealed) {
      v.word = this.level.beats[c.entry.beat].word; v.wake = 1;
      if (st.state === 'glitch') { const k = st.t / cfg.reveal.glitchTime, f = Math.floor(st.t * 9); v.glitch = 0.35 + 0.65 * Math.sin(k * Math.PI); v.truth = clamp01((k - 0.25) / 0.5 + (Math.sin(f * 5.1) * 0.22)); v.step = clamp01((k - 0.45) / 0.5); v.write = 0; c.write(k, f); }
      else { v.truth = 1; v.step = 1; v.write = st.word; v.glitch = Math.max(0, 0.3 - st.t) ; }
    } else if (c.entry.revealed) v.word = this.level.beats[c.entry.beat].word;
    if (c.entry.kind === 'ending') { const t = this.teaser ? this.teaser.t : 0; v.wake = clamp01((t - 2.5) / 5); v.reach = clamp01((t - 6) / 2); v.glitch = t > 8 ? Math.min(0.7, (t - 8) * 0.4) : 0; }
    c.paint(v);
  }

  // Holding on is working: once per tug the post cracks and shows what's
  // underneath, longer and darker the closer you are. (Never faster than the
  // tugs themselves, so it can't strobe.)
  crack(v, st) {
    const F = st.fight, k = st.progress, p = F.waveT / F.waveLen, len = 0.05 + 0.17 * k;
    v.glitch = Math.max(0, F.pull - 0.55) * (0.22 + 0.5 * k);
    if (F.held && k > 0.12 && p > 0.5 && p < 0.5 + len) { const e = Math.sin((p - 0.5) / len * Math.PI); v.truth = Math.min(1, e * (0.45 + 0.75 * k)); v.glitch += 0.25 * e; if (!this.cracked) { this.cracked = true; sound.crack(k); haptics.thud(0.35 + 0.6 * k, 26); } }
    else this.cracked = false;
  }

  updateTeaser(dt) {
    const T = this.teaser; if (!T || this.entry.kind !== 'ending' || !this.scroller.landed) return;
    T.t += dt; const c = this.cardFor(this.scroller.index), n = Math.min(T.text.caption.length, Math.floor(Math.max(0, T.t - 0.9) * 27));
    if (n > T.n) { T.n = n; c.cap.textContent = T.text.caption.slice(0, n); if (n % 2) sound.type(); }
    sound.tension = Math.max(sound.tension, clamp01((T.t - 3) / 6) * 0.8);
    if (T.t > 6.5) this.markEl.textContent = 'no more.';
    if (T.t > 10.5 && !this.touch.lead) this.finish();
  }

  hud(dt, f) {
    const st = this.stay, H = this.H, grip = st.gripping;
    const dark = (st.state === 'panic' ? 0.82 : st.state === 'warn' ? 1 : st.state === 'revealed' ? 0 : st.tension) * cfg.look.vignette;
    this.darkV = (this.darkV || 0) + (dark - (this.darkV || 0)) * Math.min(1, dt * 8);
    for (const c of this.cards) if (c.entry) c.dim(c.index === this.scroller.index ? this.darkV : c.darkO * Math.max(0, 1 - dt * 5));
    for (const v of this.views) v.frame(dt, grip ? st.fight.y : 0, H);
    // Ring under the finger: squashes with the pull, turns red when slipping.
    const R = this.ringEl;
    if (grip) {
      const F = st.fight, p = Math.min(1.3, F.pull), x = f ? f.x : this.W / 2, y = f ? f.y : H * 0.56, slip = f && F.pull > cfg.hold.gripLimit;
      R.style.opacity = '1'; R.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      R.classList.toggle('ask', !f); R.classList.toggle('slip', !!slip);
      const snap = 1 + 0.5 * Math.max(0, 1 - (this.time - (this.catchT || 0)) / 0.22); // ring claps shut around a fresh grab
      this.ringI.style.transform = f ? `translateY(${(-p * 15).toFixed(1)}px) scale(${((1 - p * 0.1) * snap).toFixed(3)},${((1 + p * 0.2) * snap).toFixed(3)})` : '';
      this.ringB.style.transform = `translateY(${(-p * 6).toFixed(1)}px) scale(${(0.7 + 0.42 * (1 - Math.min(1, F.y / cfg.hold.loseAt))).toFixed(3)})`;
      const needPush = f && F.y > 0.13; this.ringA.style.opacity = needPush ? '1' : '0'; if (needPush) this.ringA.style.transform = `translateY(${(Math.abs(Math.sin(this.time * 6)) * 14).toFixed(1)}px)`;
      const word = f ? '' : 'hold'; R.classList.toggle('now', !f && F.danger > 0.2); if (this.ringT.textContent !== word) this.ringT.textContent = word;
      this.ringOn = true;
    } else if (this.ringOn) { this.ringOn = false; R.style.opacity = '0'; }
    // Ghost finger: shows a swipe, only when someone seems stuck early on.
    const early = this.feed.stats.posts < 1 ? 1.8 : this.feed.stats.posts < 3 ? 6 : st.state === 'revealed' ? 4.5 : 14;
    const show = !this.ended && this.entry.kind !== 'ending' && !f && this.idle > early && (st.state === 'calm' || st.state === 'revealed');
    if (show) { const p = ((this.idle - early) % 1.7) / 1.7, k = p < 0.62 ? 1 - Math.pow(1 - p / 0.62, 2.4) : 1; this.ghost.style.opacity = (p < 0.1 ? p * 10 : p > 0.62 ? Math.max(0, 1 - (p - 0.62) * 5) : 1).toFixed(2); this.ghost.style.transform = `translate3d(${this.W / 2}px,${(H * (0.72 - 0.36 * k)).toFixed(1)}px,0)`; this.ghostOn = true; }
    else if (this.ghostOn) { this.ghostOn = false; this.ghost.style.opacity = '0'; }
    if (this.said && this.time > this.said) { this.said = 0; this.markEl.className = ''; this.markEl.textContent = 'more.'; }
    if (this.markT === undefined || this.time > this.markT) { this.markT = this.time + 0.09; const j = st.state === 'glitch' ? 9 : grip ? 2.5 : 0; this.markEl.style.transform = j ? `translate(${((Math.random() - 0.5) * j).toFixed(1)}px,${((Math.random() - 0.5) * j).toFixed(1)}px)` : ''; }
  }

  // Phone struggling? Draw the pictures a little softer rather than stutter.
  watchSpeed(real) {
    if (real > 0.25) return;
    this.slow = this.slow * 0.97 + (real > 0.0215 ? 0.03 : 0);
    if (this.slow > 0.6 && !this.softer && (this.scale || cfg.look.renderScale) > 1) { this.scale = Math.max(1, Math.min(this.scale || cfg.look.renderScale, window.devicePixelRatio || 1) - 0.5); this.slow = 0; this.softer = true; this.weak = true; }
    // Only swap sizes in a quiet moment: doing it mid-swipe would be the hitch.
    if (this.softer && this.scroller.mode === 'idle' && !this.touch.lead && !this.stay.locked) { this.softer = false; this.applyScale(); }
  }
}
