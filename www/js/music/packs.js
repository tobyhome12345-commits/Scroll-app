// The instruments. One sound file a style, plus an index saying which bit is which note.
const idx = {}, bufs = new WeakMap(), get = async (u, how) => { const r = await fetch(u); if (!r.ok && r.status !== 0) throw new Error(u + ' ' + r.status); return r[how](); };
const decode = (c, b) => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); });
export async function loadPack(ctx, style, base = '') {
  let m = bufs.get(ctx); if (!m) bufs.set(ctx, m = {}); if (m[style]) return m[style];
  const job = m[style] = (async () => { const u = base || new URL('../../audio/', import.meta.url).href; const [i, a, r] = await Promise.all([idx[style] || get(`${u}${style}.json`, 'json'), get(`${u}${style}.ogg`, 'arrayBuffer'), get(`${u}${style}-room.ogg`, 'arrayBuffer')]); idx[style] = i; const [buf, room] = await Promise.all([decode(ctx, a), decode(ctx, r)]); return { style, idx: i, names: i.names, buf, room }; })();
  try { return await job; } catch (e) { delete m[style]; throw e; }
}
export const dropPack = (ctx, style) => { const m = bufs.get(ctx); if (m) delete m[style]; };
export const havePack = (ctx, style) => { const m = bufs.get(ctx); return !!(m && m[style]); };
