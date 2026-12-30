// Phones are tall. Tablets, foldables and old squat phones aren't, and filling
// them would chop the top and bottom off every picture. So there the whole
// game is played in a tall column down the middle instead, scaled to fit.
export const TALL = 2.05, SQUAT = 1.95;   // the column's shape · anything squatter than this gets one
export const frame = { x: 0, y: 0, k: 1, on: false };
export function measure(w, h) {
  if (h / w >= SQUAT) return { x: 0, y: 0, k: 1, on: false, w, h };
  const col = h / TALL, W = Math.max(360, Math.min(412, col)), k = col / W; return { x: (w - col) / 2, y: 0, k, on: true, w: W, h: h / k };
}
export function fitFrame(el) {
  const f = Object.assign(frame, measure(innerWidth, innerHeight)), s = el.style; document.documentElement.style.setProperty('--zoom', f.k); document.body.classList.toggle('column', f.on);
  if (f.on) Object.assign(s, { width: f.w + 'px', height: f.h + 'px', right: 'auto', bottom: 'auto', left: f.x + 'px', transformOrigin: '0 0', transform: `scale(${f.k})` }); else Object.assign(s, { width: '', height: '', right: '', bottom: '', left: '', transform: '' });
}
// Glass → the game's own pixels.
export const fx = x => (x - frame.x) / frame.k, fy = y => (y - frame.y) / frame.k;
