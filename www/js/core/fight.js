// What happens in a fight: which tricks the feed uses, in what rhythm, and how
// it ends. Pure logic. It learns: a trick you keep beating gets dropped.
import { cfg } from '../config.js';

// Which distraction to stack on which, and what it says. (Two at once is a lot,
// so it never lasts longer than 7.5 seconds.)
const PARTNER = {
  loading: ['cute', null], cute: ['hands', null], notice: ['hands', ['this way!', 'come on!', 'hey!']],
  hands: ['loading', ['let me!', 'nearly got you', 'let go']], rewind: ['loading', ['going back', 'nearly there', 'let go']], sleepy: ['loading', ['shhh', 'shhh', 'shhh']],
};
const LULLS = ['ok. you win.', 'fine. all done.', 'that’s it. well done.'];
export const LIES = ['LET GO TO WIN', 'NEW RULE: SWIPE', 'WRONG POST', 'THIS ONE’S FINE', 'YOU MISSED IT', 'FINGERS OFF'];
// What it says when it gives up on one of its own tricks.
export const BORED = {
  loading: 'you don’t believe my loading wheel any more. fine! NEW TRICK.', notice: 'my signs don’t work on you. i’ll try something else.', cute: 'you didn’t even LOOK at me being cute. ok. plan b.',
  hands: 'you keep shaking my hands off. rude! something else, then.', rewind: 'you won’t go back with me? then i’ll think of something new.', sleepy: 'you never get sleepy, do you. i’ll stop singing.',
};
const TEXT = {
  loading: ['loading something better', 'nearly there', 'all done! let go'], notice: ['NOTHING TO SEE HERE', 'swipe up', 'REALLY. NOTHING', 'YES! SCROLL!'], hands: ['let me help!', 'i’ve got you', 'hey! hold my hands!'],
  rewind: ['did you miss this one?', 'go back! go back!', 'it was SO good'], sleepy: ['you look tired', 'close your eyes', 'i’ll do the scrolling'], cute: null,
};
// Which tricks make sense in a sideways fight.
const SIDE = ['loading', 'hands'];

// f: {phases:[{time, pull, trick, dir}], tricks:[…], says:{trick:[…]}, axis}
//   trick: true = the feed picks one.   n = how often this one's been tried
// memory: {trick:{won, lost, rest}}.   Returns [plan, the trick it's just got bored of]
export function choose(tricks, memory, used, n) {
  const T = t => memory[t] || { won: 0, lost: 0, rest: 0 }, dull = t => T(t).won >= cfg.play.boredOf || T(t).rest > 0;
  const order = tricks.map((t, i) => [t, (dull(t) ? 100 : 0) + (used.includes(t) ? 1000 : 0) - T(t).lost * 1.5 + ((i - n % tricks.length + tricks.length) % tricks.length)]).sort((a, b) => a[1] - b[1]); return order[0][0];
}
export function buildFight(f, rules, memory = {}, n = 0) {
  const used = [], say = t => (f.says && f.says[t]) || TEXT[t], tricks = f.axis === 'x' ? f.tricks.filter(t => SIDE.includes(t)) : f.tricks; let bored = null;
  const first = tricks[n % Math.max(1, tricks.length)]; if (first && memory[first] && memory[first].won >= cfg.play.boredOf && !memory[first].rest) { bored = first; memory[first].rest = 2; } else for (const t in memory) if (memory[t].rest > 0 && --memory[t].rest === 0) memory[t].won = 0;
  let plan = f.phases.map((p, i) => {
    const q = { time: p.time, pull: p.pull, dir: p.dir }; if (!p.trick) return q; const t = typeof p.trick === 'string' ? p.trick : choose(tricks, memory, used, n + i); used.push(t); if (t === 'rewind') q.dir = 1; Object.assign(q, { distraction: t, text: say(t) });
    if (rules && rules.double && i === f.phases.length - 1 && f.axis !== 'x') { const [two, says] = PARTNER[t]; Object.assign(q, { time: Math.min(q.time, t === 'cute' ? 5 : 7.5), distraction: [t, two], texts: [say(t), says] }); delete q.text; }
    return q;
  });
  // Death Wish: it says you've won. You haven't.
  if (rules && rules.chain && f.axis !== 'x') { const t = tricks.length && choose(tricks, memory, used, n + 1); plan = plan.concat([{ time: 1.7, pull: 0.3, lull: LULLS[n % LULLS.length] }, t ? { time: 6.5, pull: 1, distraction: t, text: say(t) } : { time: 3.2, pull: 1.05 }]); }
  return [plan, bored];
}
export const tricksIn = plan => [...new Set(plan.flatMap(p => [].concat(p.distraction || [])))];
