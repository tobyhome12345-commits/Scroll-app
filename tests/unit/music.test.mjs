// The band turns up, and everybody has the right sheet music.
import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const J = f => JSON.parse(fs.readFileSync(new URL('../../www/' + f, import.meta.url))), STYLES = ['box', 'lofi', 'synth', 'chip'], MODES = ['easy', 'medium', 'hard', 'death'], REST = ['title', 'act', 'true', 'shadow', 'juno'];
const notes = q => { const o = []; for (let i = 0; i < q.e.length; i += 4) o.push(q.e.slice(i, i + 4)); return o; };
for (const s of STYLES) {
  const pack = J(`audio/${s}.json`), has = i => i === 'drums' ? pack.drums : (pack.inst || pack)[i];
  test(`${s}: every piece is there, with every state it needs`, () => {
    for (const m of [...MODES, ...REST]) {
      const d = J(`data/music/${s}-${m}.json`), secs = d.len * 60 / d.bpm, L = new Set(d.parts.map(q => q.l)); assert.ok(d.trim > 0, m);
      for (const c of d.ch) assert.ok(has(c.i), `${s}-${m} wants a ${c.i}`);
      if (MODES.includes(m)) { assert.ok(secs >= 90, `${s}-${m} is only ${secs.toFixed(0)} s`); for (const l of ['calm', 'sus', 'panic', 'reveal', 'beg']) assert.ok(L.has(l), `${s}-${m} has no ${l}`); }
    }
  });
  test(`${s}: every drum on the sheet is in the box`, () => {
    for (const m of [...MODES, ...REST]) { const d = J(`data/music/${s}-${m}.json`); for (const q of d.parts) if (d.ch[q.c].i === 'drums') for (const x of notes(q)) assert.ok(pack.drums[pack.names[x[1]]], `${s}-${m} wants drum ${x[1]}`); }
    assert.ok(!pack.names.includes('dust'), 'the record crackle is back, and nobody liked it');
  });
  test(`${s}: nobody's notes are cut off, and nobody plays after the end`, () => {
    for (const m of [...MODES, ...REST]) {
      const d = J(`data/music/${s}-${m}.json`); let n = 0, tiny = 0;
      for (const q of d.parts) { const N = notes(q); if (q.l === 'calm') assert.ok(N.every(x => x[0] < d.len + .05), `${s}-${m}: a note after the end`); if (d.ch[q.c].i === 'drums') continue; n += N.length; tiny += N.filter(x => x[2] <= .085).length; }
      assert.ok(tiny / n < .02, `${s}-${m}: ${(100 * tiny / n).toFixed(1)}% of the notes are cut short`);
    }
  });
  test(`${s}: act four doesn't sound like act one`, () => {
    for (const m of MODES) {
      const d = J(`data/music/${s}-${m}.json`), at = g => new Set(d.parts.filter(q => q.l === 'calm' && (!q.g || q.g[0] <= g && g <= q.g[1])).flatMap(q => notes(q).map(x => `${q.c} ${Math.round(x[0] * 4)} ${x[1]}`)));
      const a = at(2), b = at(8), both = [...a].filter(x => b.has(x)).length, all = a.size + b.size - both; assert.ok(1 - both / all > .3, `${s}-${m}: only ${(100 - 100 * both / all).toFixed(0)}% different`);
    }
  });
}
