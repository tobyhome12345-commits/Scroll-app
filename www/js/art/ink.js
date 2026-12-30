// The brush. Everything on screen is drawn with this: wobbly ink outlines that
// get heavier on the shadow side, flat colour, hard-edged light, paper grain.
export const W = 400, H = 888, TAU = Math.PI * 2;
export const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => { k = clamp01(k); return k * k * (3 - 2 * k); };
export const out = k => 1 - Math.pow(1 - clamp01(k), 3);
export const back = k => { k = clamp01(k); return !k ? 0 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); };
export const seg = (k, a, b) => clamp01((k - a) / (b - a));   // part of a timeline as 0..1
export const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ── the palette: nine colours, everywhere ────────────────
const BASE = { ink: '#201a20', cream: '#f8ecd3', red: '#e2552d', gold: '#f2ae3a', teal: '#2b8a80', navy: '#22384f', pink: '#f1a78b', brown: '#8a4a30', sage: '#a8cbb0' };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * k)); };
const DRAIN = '#8d8a80';
const pals = new Map();
// wrong: 0 = cheerful, 1 = the colours have drained out
export function palette(wrong = 0) {
  const key = Math.round(wrong * 20); if (pals.has(key)) return pals.get(key);
  const w = key / 20, p = {};
  for (const n in BASE) p[n] = n === 'ink' ? BASE.ink : mix(BASE[n], mix(DRAIN, BASE[n], 0.35), w * (n === 'red' ? 0.35 : n === 'cream' ? 0.45 : 0.72));
  p.white = mix(p.cream, '#ffffff', 0.55); p.skinJ = mix(p.brown, p.pink, 0.42); p.skinP = mix(p.pink, p.cream, 0.18); p.skinN = mix(p.pink, p.cream, 0.45); p.skinD = mix(p.brown, p.ink, 0.28); p.skinM = mix(p.brown, p.pink, 0.2);
  p.stone = mix(p.sage, p.navy, 0.35); p.wood = mix(p.brown, p.gold, 0.35); p.sky = mix(p.sage, p.cream, 0.45); p.dusk = mix(p.navy, p.teal, 0.25); p.night = mix(p.navy, p.ink, 0.45);
  p.t = (n, k) => k >= 0 ? mix(p[n] || n, p.cream, k) : mix(p[n] || n, p.ink, -k);
  pals.set(key, p); return p;
}

export const poly = (...n) => { const p = []; for (let i = 0; i < n.length; i += 2) p.push([n[i], n[i + 1], true]); return p; }; // straight-edged shape

// The same picture before anyone coloured it in: cream paper and ink lines.
export function sketch() { const p = {}, q = palette(0); for (const n in q) if (n !== 't') p[n] = n === 'ink' ? BASE.ink : mix('#efe3c8', '#8f897f', Math.max(0, 0.55 - lum(q[n])) * 0.8); p.t = (n, k) => k >= 0 ? mix(p[n] || '#efe3c8', '#efe3c8', k) : mix(p[n] || '#efe3c8', p.ink, -k * 0.45); return p; }
const lum = h => { const [r, g, b] = rgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };

// ── turning a few points into a hand-drawn line ──────────
// "10,20 40,60! 80,20" = smooth curve, ! marks a corner. Arrays [x,y,x,y] work too.
const parsed = new Map();
function points(d) {
  if (typeof d !== 'string') { if (Array.isArray(d[0])) return d; const p = []; for (let i = 0; i < d.length; i += 2) p.push([d[i], d[i + 1], false]); return p; }
  let p = parsed.get(d); if (p) return p;
  p = d.trim().split(/\s+/).map(s => { const c = s.endsWith('!'), [x, y] = (c ? s.slice(0, -1) : s).split(',').map(Number); return [x, y, c]; });
  parsed.set(d, p); return p;
}
function flatten(ps, closed, step) {
  const n = ps.length, out = [], end = closed ? n : n - 1;
  for (let i = 0; i < end; i++) {
    const a = ps[i], b = ps[(i + 1) % n], z = a[2] || (!closed && i === 0) ? a : ps[(i - 1 + n) % n], c = b[2] || (!closed && i === n - 2) ? b : ps[(i + 2) % n];
    const ab = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, za = Math.hypot(a[0] - z[0], a[1] - z[1]), bc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ka = ab / (ab + za), kb = ab / (ab + bc);
    const t1x = z === a ? (b[0] - a[0]) : (b[0] - z[0]) * ka, t1y = z === a ? (b[1] - a[1]) : (b[1] - z[1]) * ka;
    const t2x = c === b ? (b[0] - a[0]) : (c[0] - a[0]) * kb, t2y = c === b ? (b[1] - a[1]) : (c[1] - a[1]) * kb;
    const m = Math.max(1, Math.ceil(ab / step));
    for (let j = 0; j < m; j++) { const t = j / m, t2 = t * t, t3 = t2 * t, h1 = 2 * t3 - 3 * t2 + 1, h2 = t3 - 2 * t2 + t, h3 = -2 * t3 + 3 * t2, h4 = t3 - t2; out.push(h1 * a[0] + h2 * t1x + h3 * b[0] + h4 * t2x, h1 * a[1] + h2 * t1y + h3 * b[1] + h4 * t2y); }
  }
  if (!closed) out.push(ps[n - 1][0], ps[n - 1][1]);
  return out;
}

export class Ink {
  constructor(g, wrong = 0) { this.g = g; this.wrong = wrong; this.C = palette(wrong); this.boil = 0; this.scale = 1; this.lw = 1; this.amp = 0.8; this.stack = []; }

  // Same brush, different canvas (for things drawn on the side first).
  sub(g) { const k = new Ink(g, this.wrong); k.C = this.C; k.boil = this.boil; k.amp = this.amp; return k; }

  // Local space for a character or prop: P.at(x, y, scale, angle, () => …)
  at(x, y, s, a, fn) {
    const g = this.g, sx = Array.isArray(s) ? s[0] : s, sy = Array.isArray(s) ? s[1] : s, was = this.scale; g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(sx, sy); this.scale = was * Math.abs(sy); this.flip = (this.flip || 1) * (sx < 0 ? -1 : 1);
    fn(); g.restore(); this.scale = was; if (sx < 0) this.flip *= -1;
  }
  // Somebody's prodding the picture (canvas pixels). Is this them? Middle x, y and
  // size r, in whatever space we're drawing in. Gives back how long ago, or -1.
  prodded(who, x, y, r) {
    const p = this.prod; if (!p || p.t > 0.8) return -1; const m = this.g.getTransform(), X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; if (Math.hypot(p.x - X, p.y - Y) > r * Math.hypot(m.a, m.b)) return -1;
    p.who = who; return p.t;
  }
  line(d, closed) {
    const ps = points(d), q = flatten(ps, closed, 6 / Math.min(1.5, this.scale)), a = this.amp / this.scale, s = this.boil * 2.4;
    for (let i = 0; i < q.length; i += 2) { const x = q[i], y = q[i + 1]; q[i] += a * (Math.sin(y * 0.083 + s) * 0.55 + Math.sin(y * 0.031 + x * 0.047 + s * 1.7) * 0.6); q[i + 1] += a * (Math.sin(x * 0.079 + s * 1.3 + 2) * 0.55 + Math.sin(x * 0.029 - y * 0.051 + s) * 0.6); }
    q.closed = !!closed; return q;
  }
  trace(q) { const g = this.g; g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); if (q.closed) g.closePath(); }

  // A line of varying weight. Open lines taper; closed ones are heavy at the bottom right.
  pen(q, w, color, o = {}) {
    const g = this.g, n = q.length / 2; if (n < 2) return; w = w * this.lw / this.scale;
    let area = 0; if (q.closed) for (let i = 0; i < n; i++) { const j = (i + 1) % n; area += q[i * 2] * q[j * 2 + 1] - q[j * 2] * q[i * 2 + 1]; }
    const sg = area > 0 ? 1 : -1, L = [], R = [], fl = this.flip || 1, th = (o.seed || 0) + q[0] * 0.13 + q[1] * 0.07;
    for (let i = 0; i < n; i++) {
      const a = q.closed ? (i - 1 + n) % n : Math.max(0, i - 1), b = q.closed ? (i + 1) % n : Math.min(n - 1, i + 1);
      let tx = q[b * 2] - q[a * 2], ty = q[b * 2 + 1] - q[a * 2 + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = ty, ny = -tx, u = i / (n - 1);
      let k = 0.86 + 0.16 * Math.sin(i * 0.55 + th) + 0.1 * Math.sin(i * 1.37 + th * 2);
      if (q.closed) k *= 0.62 + 0.72 * Math.max(0, (nx * fl * 0.62 + ny * 0.78) * sg);
      else if (!o.flat) k *= o.lead ? Math.pow(1 - u, 0.6) : Math.min(1, 0.22 + 1.05 * Math.pow(Math.sin(Math.PI * (0.04 + u * 0.92)), 0.7));
      const h = w * k / 2; L.push(q[i * 2] + nx * h, q[i * 2 + 1] + ny * h); R.push(q[i * 2] - nx * h, q[i * 2 + 1] - ny * h);
    }
    g.fillStyle = this.C[color] || color || this.C.ink; g.beginPath(); g.moveTo(L[0], L[1]); for (let i = 2; i < L.length; i += 2) g.lineTo(L[i], L[i + 1]);
    if (q.closed) { g.closePath(); g.moveTo(R[R.length - 2], R[R.length - 1]); } for (let i = R.length - 2; i >= 0; i -= 2) g.lineTo(R[i], R[i + 1]); g.closePath(); g.fill(q.closed ? 'evenodd' : 'nonzero');
  }

  // A closed shape: flat fill, a hard crescent of shade, ink around it.
  // o: ink (width, 0 = none), shade ([dx,dy] or number), dark (0..1), lit (number), hatch, alpha
  shape(d, fill, o = {}) {
    const g = this.g, q = this.line(d, true), C = this.C; if (o.alpha !== undefined) { g.save(); g.globalAlpha *= o.alpha; }
    if (fill) { g.fillStyle = C[fill] || fill; g.beginPath(); this.trace(q); g.fill(); }
    if (o.shade || o.lit || o.hatch || o.inside) {
      g.save(); g.beginPath(); this.trace(q); g.clip(); const fl = this.flip || 1, big = 1200;
      const crescent = (dx, dy, color, a) => { g.fillStyle = color; g.globalAlpha *= a; g.beginPath(); g.rect(-big, -big, big * 2, big * 2); g.save(); g.translate(dx * fl, dy); this.trace(q); g.restore(); g.fill('evenodd'); g.globalAlpha /= a; };
      if (o.inside) o.inside();
      if (o.lit) crescent(o.lit, o.lit * 1.1, C.white, 0.42);
      if (o.shade) { const s = Array.isArray(o.shade) ? o.shade : [o.shade, o.shade * 1.15]; const f = rgb(C[fill] || fill || '#888888'), warm = f[0] > f[2] + 40 && f[0] + f[1] < 440; crescent(-s[0], -s[1], o.tone || (warm ? C.t('brown', -0.45) : C.navy), (o.dark || 0.3) * (warm ? 1.12 : 1)); }
      g.restore(); if (o.hatch) this.hatch(d, o.hatch === true ? {} : o.hatch);
    }
    if (o.ink !== 0) this.pen(q, o.ink || 3.2, o.line);
    if (o.alpha !== undefined) g.restore();
    return q;
  }
  // A hand-drawn round thing: never a perfect circle.
  oval(x, y, rx, ry, fill, o = {}) { const p = [], n = rx + ry > 40 ? 12 : 8, k = rnd(x * 0.7 + y) * 6; for (let i = 0; i < n; i++) { const a = (i / n) * TAU - 0.4, j = 1 + 0.035 * Math.sin(a * 3 + k); p.push(x + Math.cos(a) * rx * j, y + Math.sin(a) * ry * j); } return this.shape(p, fill, o); }
  dot(x, y, r, color, ry) { const g = this.g; g.fillStyle = this.C[color] || color; g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, TAU); g.fill(); }
  stroke(d, w = 2.6, color, o) { this.pen(this.line(d, false), w, this.C[color] || color, o); }
  // Flat colour, no line. For light, cast shadows, patterns.
  flat(d, color, alpha = 1) { const g = this.g; g.save(); g.globalAlpha *= alpha; g.fillStyle = this.C[color] || color; g.beginPath(); this.trace(this.line(d, true)); g.fill(); g.restore(); }
  // (Not 'multiply'. Some phones' graphics chips quietly skip it, and one of them
  // left the shadow out of a post where the shadow WAS the answer. So everything
  // is painted the plain way, in a darker colour instead: see deep().)
  dark(d, a = 0.3) { this.flat(d, this.deep('navy'), a); }
  deep(color) { return this.C.t(color, -0.3); }
  light(d, a = 0.35, c = 'cream') { this.flat(d, c, a); }
  clip(d, fn) { const g = this.g; g.save(); g.beginPath(); this.trace(this.line(d, true)); g.clip(); fn(); g.restore(); }

  // A body part, tail, scarf or pipe: a line with thickness. ws = widths along it.
  // Built as a union of blobs, so elbows and knees never kink. cut = flat far end.
  limb(d, ws, fill, o = {}) {
    const g = this.g, C = this.C, amp = this.amp; this.amp = amp * 0.6; const q = this.line(d, false); this.amp = amp; const n = q.length / 2; if (!Array.isArray(ws)) ws = [ws, ws]; if (ws.length < 2) ws = [ws[0], ws[0]];
    const wAt = u => { const f = u * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); return lerp(ws[i], ws[i + 1], f - i) / 2 * (1 + 0.025 * Math.sin(u * 17 + q[0])); }, r = []; let len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(q[i * 2] - q[i * 2 - 2], q[i * 2 + 1] - q[i * 2 - 1])); const all = len[n - 1] || 1; for (let i = 0; i < n; i++) r.push(wAt(len[i] / all));
    const union = (e, dx, dy) => { g.beginPath(); for (let i = 0; i < n; i++) { const x = q[i * 2] + dx, y = q[i * 2 + 1] + dy, a = r[i] + e; if ((!o.cut || all - len[i] > r[i] * 0.98) && (o.cut !== 2 || len[i] > r[i] * 0.98)) { g.moveTo(x + a, y); g.arc(x, y, a, 0, TAU); }
      if (i < n - 1) { const X = q[i * 2 + 2] + dx, Y = q[i * 2 + 3] + dy, b = r[i + 1] + e, l = Math.hypot(X - x, Y - y) || 1, ux = (X - x) / l, uy = (Y - y) / l, k = o.cut && i === n - 2 ? e : 0, k0 = o.cut === 2 && i === 0 ? e : 0; g.moveTo(x - uy * a - ux * k0, y + ux * a - uy * k0); g.lineTo(x + uy * a - ux * k0, y - ux * a - uy * k0); g.lineTo(X + uy * b + ux * k, Y - ux * b + uy * k); g.lineTo(X - uy * b + ux * k, Y + ux * b + uy * k); g.closePath(); } } };
    if (o.alpha !== undefined) { g.save(); g.globalAlpha *= o.alpha; }
    const w = (o.ink === undefined ? 3 : o.ink) * this.lw / this.scale, fl = this.flip || 1; if (w) { g.fillStyle = C[o.line] || o.line || C.ink; union(w * 0.52, w * 0.16 * fl, w * 0.2); g.fill('nonzero'); }
    const base = C[fill] || fill; if (o.shade) { const f = rgb(base), warm = f[0] > f[2] + 40 && f[0] + f[1] < 440, s = Array.isArray(o.shade) ? o.shade : [o.shade, o.shade * 1.15]; g.fillStyle = mix(base, warm ? C.t('brown', -0.45) : C.navy, (o.dark || 0.3) * (warm ? 1.12 : 1)); union(0, 0, 0); g.fill('nonzero'); g.save(); union(0, 0, 0); g.clip('nonzero'); g.fillStyle = base; union(0, -s[0] * fl, -s[1]); g.fill('nonzero'); if (o.inside) o.inside(); g.restore(); }
    else { g.fillStyle = base; union(0, 0, 0); g.fill('nonzero'); if (o.inside) { g.save(); union(0, 0, 0); g.clip('nonzero'); o.inside(); g.restore(); } }
    if (o.alpha !== undefined) g.restore();
  }

  hatch(d, o = {}) {
    const g = this.g, q = this.line(d, true), a = o.a === undefined ? 0.9 : o.a, gap = o.gap || 7, w = o.w || 1.5; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < q.length; i += 2) { x0 = Math.min(x0, q[i]); x1 = Math.max(x1, q[i]); y0 = Math.min(y0, q[i + 1]); y1 = Math.max(y1, q[i + 1]); }
    const f = o.from === undefined ? 0.55 : o.from; g.save(); g.beginPath(); this.trace(q); g.clip(); const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, ca = Math.cos(a), sa = Math.sin(a);
    for (let s = -r; s < r; s += gap) { const j = rnd(s * 1.7 + cx); const u = lerp(-r, r, f + j * 0.12); const px = cx - sa * s, py = cy + ca * s; this.pen(this.line([px + ca * u, py + sa * u, px + ca * r, py + sa * r], false), w * (0.7 + j * 0.6), this.C[o.color] || o.color, { flat: true }); }
    g.restore();
  }
  // Loose dry-brush streaks inside a shape: gives skies, walls and floors some hand in them.
  brush(d, color, o = {}) {
    const g = this.g, n = o.n || 14, a = o.a || 0, len = o.len || 120, w = o.w || 7, box = o.box || [0, 0, W, H], paint = () => { g.save(); g.globalAlpha *= o.alpha || 0.25; for (let i = 0; i < n; i++) { const s = (o.seed || 1) * 31 + i, x = box[0] + rnd(s) * box[2], y = box[1] + rnd(s + 0.5) * box[3], l = len * (0.5 + rnd(s + 0.3)), dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (rnd(s + 0.8) - 0.5) * (o.bend || 6); this.pen(this.line([x - dx, y - dy, x - dy * 0.02, y + b, x + dx, y + dy], false), w * (0.5 + rnd(s + 0.7)), this.C[color] || color); } g.restore(); };
    d ? this.clip(d, paint) : paint();
  }

  // ── lettering ────────────────────────────────────────
  // write 0..1 = how much of it has been written. Every letter sits a little differently.
  letters(text, x, y, size, color = 'cream', o = {}) {
    // Big words never run off the sides.
    if (o.edge >= 8 && !o.align && x > 150 && x < 250) { const g = this.g; g.save(); g.font = `${o.weight || 400} ${size}px ${o.font || '"Londrina Solid"'}`; const m = Math.max(...text.split('\n').map(l => g.measureText(l).width + (o.track || 0) * l.length)), room = 2 * Math.min(x, 400 - x) - 34; g.restore(); if (m > room) size *= room / m; }
    const g = this.g, w = o.write === undefined ? 1 : o.write, lines = text.split('\n'), lh = size * (o.lead || 0.98), total = text.replace(/\n/g, '').length; let n = 0; const page = x > 50 && y > 50, T = this.top || 0, up = size * 0.74 + (o.edge || 0) / 2; if (o.by && page) y = Math.max(y, T + 107 + up);   // (room for the sticker that says who)
    if (T > 3 && page && o.edge >= 7) y = Math.max(T + 70 + up, Math.min(y, this.low - 196 - (lines.length - 1) * lh));   // short phones: clear of the top bar, and of the words underneath
    g.save(); g.textBaseline = 'alphabetic'; g.font = `${o.weight || 400} ${size}px ${o.font || '"Londrina Solid"'}`; g.fillStyle = this.C[color] || color; if (o.alpha !== undefined) g.globalAlpha *= o.alpha; if (this.flip < 0 !== !!o.mirror) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
    lines.forEach((l, i) => { const tw = g.measureText(l).width + (o.track || 0) * l.length; let cx = o.align === 'left' ? x : o.align === 'right' ? x - tw : x - tw / 2; for (const ch of l) { const cw = g.measureText(ch).width + (o.track || 0), a = clamp01(w * total * 1.0001 - n); n++; if (a > 0) { const j = o.neat ? 0 : rnd(n * 3.1 + this.boil * 5) - 0.5; g.save(); g.translate(cx + cw / 2, y + i * lh + (o.neat ? 0 : (rnd(n * 7.7) - 0.5) * size * 0.05)); g.rotate(j * 0.07 + (o.tilt || 0)); g.globalAlpha *= a; if (o.edge) { g.lineWidth = o.edge; g.strokeStyle = this.C[o.line] || this.C.ink; g.lineJoin = 'round'; g.strokeText(ch, -cw / 2 + (o.track || 0) / 2, 0); } g.fillText(ch, -cw / 2 + (o.track || 0) / 2, 0); g.restore(); } cx += cw; } });
    g.restore();
    // Who says so? (A sticker over the first line.)
    if (o.by && w > 0.04) { const [name, bg, fg] = { shadow: ['THE SHADOW', 'ink', 'cream'], me: ['ME', 'teal', 'cream'], juno: ['JUNO', 'gold', 'ink'] }[o.by]; g.save(); g.font = `${o.weight || 400} ${size}px "Londrina Solid"`; const tw = g.measureText(lines[0]).width; g.font = '900 25px "Londrina Solid"'; const bw = g.measureText(name).width + 24; g.restore(); const page = x > 50 && y > 50; this.at(page ? Math.max(86, Math.min(320, x - tw / 2 + bw * 0.4)) : x - tw / 2 + bw * 0.4, y - size * 0.74 - (o.edge || 0) / 2 - (size < 60 ? 24 : 19), clamp01(w * 9), -0.06, () => { this.dark([-bw / 2 + 3, -14, bw / 2 + 4, -14, bw / 2 + 4, 21, -bw / 2 + 3, 21].map((v, i, a) => v), 0.4); this.shape([[-bw / 2, -17, true], [bw / 2, -18, true], [bw / 2 + 2, 16, true], [-bw / 2 - 1, 17, true]], bg, { ink: 3, line: o.by === 'shadow' ? this.C.cream : undefined }); this.letters(name, 0, 9, 25, fg, { weight: 900 }); }); }
  }
  text(t, x, y, size, color, o = {}) { this.letters(t, x, y, size, color, Object.assign({ neat: true, font: '"Shantell Sans"', weight: 700 }, o)); }

  // ── paper ────────────────────────────────────────────
  grain(a = 1) {
    const g = this.g, t = grainTile(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(t, 'repeat'); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  }
  fill(color) { this.g.fillStyle = this.C[color] || color; this.g.fillRect(-60, -60, W + 120, H + 160); }
  // Tint everything drawn so far. Night, dawn, dread.
  wash(color, a) { if (color === 'white') return; const g = this.g; g.save(); g.globalAlpha = a; this.fill(this.deep(color)); g.restore(); }
}

// ── drawing in bites ─────────────────────────────────────
// A whole picture is too much for one frame on a slow phone. With P.cut set, the
// brush stops when its time's up. Next time round the same picture is drawn
// again, but everything that's already on the paper is skipped over.
const PAINT = ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'fillText', 'strokeText', 'drawImage', 'putImageData'], nothing = () => {}, NONE = [];
const mute = (g, off) => { for (const m of PAINT) if (off) g[m] = nothing; else delete g[m]; };
// Draws up to `ms` worth of fn(P), having already done `done` strokes. Returns how many are done now, or -1 when it's finished.
export function bite(P, fn, done, ms) {
  if (ms === Infinity && !done) { fn(P); return -1; }
  const c = P.cut = { done, n: 0, last: done, until: performance.now() + ms, stop: false, on: !done }; if (done) mute(P.g, true);
  try { fn(P); } finally { mute(P.g, false); P.cut = null; } return c.stop ? c.last : -1;
}
// Something slow that isn't painting on this sheet, like cutting out a cardboard Juno: counts as one stroke.
Ink.prototype.step = function (fn) { if (!this.cut || this.deep || this.go()) fn(); };
Ink.prototype.go = function () {
  const c = this.cut; c.n++; if (c.n > c.done + 1 && !c.stop && performance.now() > c.until) c.stop = true; const on = c.n > c.done && !c.stop; if (on) c.last = c.n; if (on !== c.on) { c.on = on; mute(this.g, !on); } return on;
};
for (const m of ['shape', 'oval', 'dot', 'stroke', 'pen', 'flat', 'limb', 'hatch', 'brush', 'letters', 'text', 'grain', 'fill', 'wash']) {
  const f = Ink.prototype[m]; Ink.prototype[m] = function (a, b, c, d, e, g) { if (!this.cut || this.deep) return f.call(this, a, b, c, d, e, g); if (!this.go()) return NONE; this.deep = true; try { return f.call(this, a, b, c, d, e, g); } finally { this.deep = false; } };
}

let tile = null;
function grainTile() {
  if (tile) return tile; const s = 256; tile = document.createElement('canvas'); tile.width = tile.height = s; const c = tile.getContext('2d'), d = c.createImageData(s, s), a = d.data;
  for (let i = 0; i < s * s; i++) { const r = Math.random(), v = r < 0.5 ? 20 : 255; a[i * 4] = v; a[i * 4 + 1] = v * 0.97; a[i * 4 + 2] = v * 0.9; a[i * 4 + 3] = Math.pow(Math.abs(r - 0.5) * 2, 2.2) * 26; }
  c.putImageData(d, 0, 0); c.lineCap = 'round';
  for (let i = 0; i < 90; i++) { c.strokeStyle = i % 2 ? 'rgba(255,250,235,.10)' : 'rgba(40,25,25,.075)'; c.lineWidth = 0.7; const x = Math.random() * s, y = Math.random() * s, t = Math.random() * 6.3, l = 5 + Math.random() * 13; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + 3, y + Math.sin(t) * l * 0.5, x + Math.cos(t) * l, y + Math.sin(t) * l); c.stroke(); }
  return tile;
}
