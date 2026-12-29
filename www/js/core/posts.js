// A post can start from another one: {"from": "bakery", "caption": …}
// Anything it doesn't say itself, it borrows (chains are fine).
export function inherit(posts) {
  const get = (id, seen = []) => { const p = posts[id]; if (!p) throw new Error('no post called ' + id); if (!p.from) return p; if (seen.includes(id)) throw new Error('posts go round in circles: ' + id); const b = get(p.from, seen.concat(id)), q = Object.assign({}, b, p, { art: Object.assign({}, b.art, p.art) }); delete q.from; return posts[id] = q; };
  for (const id in posts) get(id); return posts;
}
