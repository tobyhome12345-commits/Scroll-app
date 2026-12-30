// One piece of music, being played live from its sheet.
//
// A piece is a list of parts. Each part belongs to a layer (calm, sus, panic, reveal, beg),
// and every layer counts the same beats, so nothing can drift apart. Changes wait for a beat.
// The same code plays in the game and makes the test recordings, so what's checked is what you hear.
//
//   deck.tick(until)  lays down every note up to that moment. Call it often, a little ahead of time.

const N2 = Math.log(2) / 1200, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const LAYERS = ['calm', 'sus', 'panic', 'reveal', 'beg'];
const EASE = { calm: 0.5, sus: 0.9, panic: 0.05, reveal: 0.08, beg: 0.2 };          // seconds a layer takes to arrive

// Where the band plugs in: a little glue so nothing pokes out. (The test recordings go through it too.)
export function bus(ctx, out) {
  const glue = ctx.createDynamicsCompressor(), g = ctx.createGain(); glue.threshold.value = -20; glue.knee.value = 14; glue.ratio.value = 2.6; glue.attack.value = 0.004; glue.release.value = 0.17; g.gain.value = 0.72; glue.connect(g); g.connect(out); return { in: glue, out: g };
}
// The very last thing before the speaker. It only wakes up if music and effects shout at the same moment.
export function safety(ctx) { const s = ctx.createDynamicsCompressor(); s.threshold.value = -3; s.knee.value = 0; s.ratio.value = 20; s.attack.value = 0.001; s.release.value = 0.09; const g = ctx.createGain(); g.gain.value = 0.82; s.connect(g); g.connect(ctx.destination); return s; }
export class Deck {
  // piece: from data/music. pack: { buf, idx, room } from audio/. out: where it goes.
  constructor(ctx, out, piece, pack, { act = 0, grow = 0, flags = {}, level = 1, from = 0, seed = 1 } = {}) {
    this.c = ctx; this.p = piece; this.pack = pack; this.grow = grow; this.next = null; this.flags = flags; this.voices = []; this.jobs = []; this.kind = 'tug'; this.live = {}; this.rand = seed; this.stopped = false; this.count = 0;
    const g = (v, to) => { const n = ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }; this.mk = g;
    this.out = g(0, out); this.low = ctx.createBiquadFilter(); this.low.type = 'lowpass'; this.low.frequency.value = 18000; this.low.Q.value = 0.4; this.trim = g((piece.trim || 1) * level, this.low); this.low.connect(this.out);
    this.wet = ctx.createConvolver(); this.wet.normalize = false; this.wet.buffer = pack.room; this.wetG = g((pack.idx.room || 1) * (piece.wet === undefined ? 0.5 : piece.wet), this.trim); this.wet.connect(this.wetG);
    // One knob that bends every note there is.
    this.bend = ctx.createConstantSource(); this.bend.offset.value = 0; this.bend.start(); if (piece.wow) { const o = this.wow = ctx.createOscillator(), a = this.wowG = g(piece.wow[0]); o.frequency.value = piece.wow[1]; o.connect(a); o.start(); }
    if (piece.echo) { const [time, back, amt] = piece.echo, d = this.dl = ctx.createDelay(2), f = ctx.createBiquadFilter(), fb = g(back, d); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.5; d.delayTime.value = time * 60 / piece.bpm; d.connect(f); f.connect(fb); this.echo = g(1, d); f.connect(g(amt, this.trim)); }
    this.lay = {}; for (const l of LAYERS) this.lay[l] = { dry: g(0, this.trim), wet: g(0, this.wet), on: 0 }; this.ch = {};
    this.parts = piece.parts.map(q => Object.assign({ i: 0 }, q)); this.pos = { calm: from }; this.beat = 0; this.t = 0; this.rate = 1; this.rateTo = null; this.state = 'off';
  }
  // [note it's in, 1 if it's a sad one]
  key() { let k = this.p.keys[0]; for (const q of this.p.keys) if (q[0] <= (this.pos.calm || 0) + 1e-3) k = q; return [k[1], k[2]]; }
  // ── time ──
  get spb() { return 60 / (this.p.bpm * this.rate); }
  start(at, fade = 0.02, state = 'calm') { this.t = at; this.began = at; this.out.gain.setValueAtTime(0.0001, at); this.out.gain.linearRampToValueAtTime(1, at + fade); this.go(state); return this; }
  // Seconds until the next beat (or bar) from now, as laid down so far.
  bars() { return this.p.bars; }
  toBar() { const p = this.pos.calm; if (p === undefined) return Math.ceil(this.beat) - this.beat; const L = this.p.len, x = p % L, B = this.p.bars; for (const b of B) if (b > x - 1e-6) return b - x < 1e-6 ? 0 : b - x; return L - x; }
  toBeat() { const u = this.p.pulse || (this.spb > 0.62 ? 0.5 : 1), p = this.pos[this.lead()], x = p === undefined ? this.beat : p, n = Math.ceil(x / u - 1e-6) * u - x; return n < 1e-6 ? 0 : n; }
  lead() { return this.live.panic ? 'panic' : this.live.reveal ? 'reveal' : this.live.beg ? 'beg' : 'calm'; }
  // Do something exactly on a beat ('beat', 'bar', or a number of beats from now).
  on(when, fn, tag) { if (tag) this.jobs = this.jobs.filter(j => j.tag !== tag); const w = when === 'bar' ? this.toBar() : when === 'beat' ? this.toBeat() : when; this.jobs.push({ at: this.beat + w, fn, tag }); this.jobs.sort((a, b) => a.at - b.at); }

  tick(until) {
    if (this.stopped) return; let guard = 0;
    while (this.t < until && guard++ < 4000) {
      while (this.jobs.length && this.jobs[0].at <= this.beat + 1e-6) this.jobs.shift().fn(this.t);
      if (this.rateTo) { const r = this.rateTo, k = clamp((this.t - r.t0) / (r.t1 - r.t0), 0, 1); this.rate = r.a + (r.b - r.a) * k; if (k >= 1) this.rateTo = null; }
      let db = Math.min((until - this.t) / this.spb, this.rateTo ? 0.0625 : 0.5); if (this.jobs.length) db = Math.min(db, Math.max(1e-4, this.jobs[0].at - this.beat));
      for (const l of LAYERS) if (this.live[l]) db = Math.min(db, this.room(l)); this.lay2(db); const spb = this.spb; this.t += db * spb; this.beat += db; for (const l in this.pos) if (this.live[l] || l === 'calm') this.pos[l] += db; if (!this.live.calm && this.pos.calm >= this.p.len) this.pos.calm -= this.p.len;
      for (const l of LAYERS) if (this.live[l]) this.wrap(l);
    }
    if (this.voices.length > 40) { const now = this.c.currentTime; this.voices = this.voices.filter(v => v.end > now); }
  }
  size(l) { return l === 'calm' || l === 'sus' ? this.p.len : (this.p.size || {})[l === 'reveal' ? 'reveal:' + this.which : l] || 16; }
  room(l) { const L = this.size(l), p = this.pos[l === 'sus' ? 'calm' : l] % L; return Math.max(1e-4, L - p); }   // (never lay notes across the join in one go)
  wrap(l) {
    if (l === 'sus') return; const L = this.size(l); if (this.pos[l] < L - 1e-6) { if (l === 'calm') this.turn(); return; }
    this.pos[l] -= L; if (this.pos[l] < 1e-6) this.pos[l] = 0; if (l === 'reveal' || l === 'calm' && this.p.once) { this.live[l] = 0; if (this.done) this.done(this.t); return; } if (l === 'calm') { this.loops = (this.loops || 0) + 1; this.turn(true); }
  }
  // New players join when a new section starts, never in the middle of a line.
  turn(top) { if (this.next === null) return; const x = this.pos.calm; if (top || this.p.sections.some(s => Math.abs(s - x) < 1e-3)) { this.grow = this.next; this.next = null; } }
  setGrow(v, now) { if (now || this.state !== 'calm') { this.grow = v; this.next = null; } else if (v !== this.grow) this.next = v; }

  // ── notes ──
  lay2(db) {
    const spb = this.spb; for (const q of this.parts) {
      if (!this.live[q.l] || q.k && !this.fits(q.k, q.l === 'reveal' ? this.which : this.kind)) continue; const g = q.g; if (g && (this.grow < g[0] || this.grow > g[1])) continue; if (q.f && !this.may(q.f)) continue; if (q.l === 'beg' && this.peel >= q.o) continue;
      const a = this.pos[q.l === 'sus' ? 'calm' : q.l] % this.size(q.l), b = a + db, E = q.e, n = E.length / 4; let i = q.i; if (i >= n || E[i * 4] < a - 1e-6 || i > 0 && E[(i - 1) * 4] >= a - 1e-6) { let lo = 0, hi = n; while (lo < hi) { const m = (lo + hi) >> 1; if (E[m * 4] < a - 1e-6) lo = m + 1; else hi = m; } i = lo; }
      for (; i < n && E[i * 4] < b - 1e-6; i++) this.note(q, E[i * 4 + 1], this.t + (E[i * 4] - a) * spb, E[i * 4 + 2] * spb, E[i * 4 + 3], i); q.i = i;
    }
  }
  fits(k, now) { return k[0] === '!' ? !k.includes(now) : k === now; }
  may(f) { return f.split(' ').every(x => x[0] === '!' ? !this.flags[x.slice(1)] : !!this.flags[x]); }
  chan(q) {
    const k = q.l + q.c, had = this.ch[k]; if (had) return had; const d = this.p.ch[q.c], L = this.lay[q.l], c = this.c, pan = c.createStereoPanner ? c.createStereoPanner() : this.mk(1); if (pan.pan) pan.pan.value = d.pan || 0; pan.connect(L.dry); if (d.rev) pan.connect(this.mk(d.rev, L.wet)); if (d.echo && this.echo) pan.connect(this.mk(d.echo, this.echo));
    let into = pan; if (d.hp || d.lp) { for (const [ty, f] of [['highpass', d.hp], ['lowpass', d.lp]]) if (f) { const b = c.createBiquadFilter(); b.type = ty; b.frequency.value = f; b.Q.value = 0.5; b.connect(into); into = b; } }
    const hard = this.mk(d.g, into), b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = d.soft || 2600; b.Q.value = 0.3; b.connect(hard); return this.ch[k] = { hard, soft: b, d, I: d.i === 'drums' ? null : this.pack.idx[d.i] };
  }
  note(q, m, at, len, vel, n) {
    const C = this.chan(q), P = this.pack, c = this.c; if (at < c.currentTime - 0.05) return; let z, g, rate = 1;
    if (!C.I) { const D = P.idx.drums[P.names[m]]; z = D.z[(n + this.count++) % D.z.length]; g = D.g; const s = c.createBufferSource(); s.buffer = P.buf; const e = this.mk(vel * g, vel < 0.42 ? C.soft : C.hard); s.connect(e); this.tie(s); s.start(at, z[0], z[1]); this.keep(s, at + z[1]); return; }
    const Z = C.I.z; let best = 0; for (let i = 1; i < Z.length; i++) if (Math.abs(Z[i][0] - m) < Math.abs(Z[best][0] - m)) best = i;
    // The same note twice in a row is never quite the same: now and then it's played on the string next door.
    if (Z.length > 1 && (this.count++ % 3) === 1) { const o = m > Z[best][0] ? best + 1 : best - 1; if (Z[o] && Math.abs(Z[o][0] - m) <= 3) best = o; }
    z = Z[best]; g = C.I.g; rate = Math.pow(2, (m - z[0]) / 12); const s = c.createBufferSource(), e = c.createGain(), rel = C.I.rel, v = vel * g; s.buffer = P.buf; s.playbackRate.value = rate; s.connect(e); e.connect(vel < 0.42 ? C.soft : C.hard); this.tie(s);
    const natural = z[2] / rate, loop = z.length > 3; if (loop) { s.loop = true; s.loopStart = z[3]; s.loopEnd = z[4]; const a = C.d.att === undefined ? 0.03 : C.d.att; e.gain.setValueAtTime(0.0001, at); e.gain.linearRampToValueAtTime(v, at + a); if (len > 0.9 && !C.d.flat) e.gain.linearRampToValueAtTime(v * 1.12, at + len * 0.45), e.gain.linearRampToValueAtTime(v * 0.86, at + len); else e.gain.setValueAtTime(v, at + Math.max(a, len)); } else e.gain.setValueAtTime(v, at);
    if (!loop && len + rel > natural) { s.start(at, z[1], z[2]); this.keep(s, at + natural); return; }
    const off = at + Math.max(len, 0.03); if (!loop) e.gain.setValueAtTime(v, off); e.gain.setTargetAtTime(0, off, rel / 4); if (loop) s.start(at, z[1]); else s.start(at, z[1], z[2]); s.stop(off + rel * 1.6); this.keep(s, off + rel * 1.6);
  }
  tie(s) { if (s.detune) { this.bend.connect(s.detune); if (this.wowG) this.wowG.connect(s.detune); } }
  keep(s, end) { this.voices.push({ s, end }); this.most = Math.max(this.most || 0, this.voices.length); }

  // ── what's going on ──
  fade(l, v, at, secs) { const L = this.lay[l]; L.on = v; const V = this.p.lev || {}; v *= V[l === 'reveal' ? 'r-' + this.which : l] || V[l] || 1; for (const p of [L.dry.gain, L.wet.gain]) { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(at); else p.cancelScheduledValues(at); p.setTargetAtTime(v, at, Math.max(0.004, secs / 3)); } }
  // calm, sus, panic (kind), reveal (which), beg, rest (nothing at all)
  go(state, { kind = this.kind, which = 'shadow', at = 'now', from, then } = {}) {
    const f = t => {
      const was = this.state; this.state = state; const S = { calm: ['calm'], sus: ['calm', 'sus'], panic: ['panic'], reveal: ['reveal'], beg: ['beg'], rest: [], off: [] }[state] || []; if (state === 'panic') { this.kind = kind; } if (state === 'reveal') this.which = which;
      for (const l of LAYERS) { const want = S.includes(l), is = !!this.live[l]; if (want && (!is || l === 'panic' && was !== 'panic' || l === 'reveal')) { if (l !== 'sus') this.pos[l] = l === 'calm' ? (from !== undefined ? from : this.pos.calm || 0) : 0; this.live[l] = 1; this.fade(l, 1, t, was === 'off' ? 0.01 : EASE[l]); } else if (!want && is) { const secs = state === 'panic' ? 0.12 : state === 'reveal' ? 0.3 : l === 'sus' ? 1.6 : 0.8; this.fade(l, 0, t, secs); this.live[l] = 0; if (l === 'sus' && state === 'calm') { this.live.sus = 0; } } }
      this.done = then || null;
    }; if (at === 'now') f(this.t); else this.on(at, f, 'state');
  }
  setKind(k) { if (k === this.kind) return; this.on('beat', () => { this.kind = k; }, 'kind'); }

  // ── the feed messing about ──
  // Speed and pitch, together or not. secs: how long it takes to get there.
  tempo(r, secs, at = this.t) { this.rateTo = { a: this.rate, b: r, t0: at, t1: at + Math.max(0.01, secs) }; }
  pitch(cents, secs, at = this.t) { const p = this.bend.offset; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(at); else p.cancelScheduledValues(at); p.linearRampToValueAtTime(cents, at + Math.max(0.01, secs)); }
  // Like a thumb on a record: down it goes, then it thinks better of it.
  sag(depth = 0.3, secs = 1.1) { this.on('beat', t => { this.tempo(1 - depth, secs * 0.6, t); this.pitch(1200 * Math.log2(1 - depth), secs * 0.6, t); this.on(Math.max(1, Math.round(secs / this.spb)), u => { this.tempo(1, 0.35, u); this.pitch(0, 0.35, u); }, 'sag2'); }, 'sag'); }
  // Say that bar again. And again.
  again(times = 1, beats) { const airy = () => this.state === 'calm' || this.state === 'sus'; if (!airy()) return; this.on('bar', () => { const x = this.pos.calm, B = this.p.bars, i = B.findIndex(b => b > x + 1e-6), end = i < 0 ? this.p.len : B[i], L = beats || end - x; let n = 0; const back = () => { if (!airy() || n++ >= times) return; this.pos.calm = x; for (const q of this.parts) q.i = 0; this.on(L, back, 'again'); }; this.on(L, back, 'again'); }, 'again0'); }
  // From the top! (When somebody tries to leave.)
  restart(at = 'beat') { this.on(at, () => { this.pos.calm = 0; for (const q of this.parts) q.i = 0; }, 'top'); }
  setPeel(k) { this.peel = k; }
  under(k, t = this.c.currentTime) { this.low.frequency.setTargetAtTime(18000 * Math.pow(0.03, k), t, 0.09); }     // everything goes under water

  stop(at, fade = 0.5) { if (this.stopping) return; this.stopping = true; const p = this.out.gain; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(at); else p.cancelScheduledValues(at); p.setTargetAtTime(0, at, fade / 3); this.endAt = at + fade * 1.6; }
  // Hand everything back.
  free() { if (this.stopped) return; this.stopped = true; for (const v of this.voices) try { v.s.stop(); } catch {} this.voices = []; try { this.bend.stop(); this.wow && this.wow.stop(); } catch {} this.out.disconnect(); this.wet.disconnect(); }
}
