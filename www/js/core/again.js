// You've gone back to a suspicious post that got away. If it still looks
// suspicious it has to do something: a shadow that just stands there is a bug.
// So it wakes up again, and any copy of it further down goes quiet.
export function again(feed, e, here) {
  const st = feed.beats[e.beat]; feed.redecideAfter(here);
  if (st.result === 'revealed') { e.practice = true; e.live = true; e.lost = false; return true; }   // solved in another disguise: this one's just for fun
  for (const o of feed.entries) if (o !== e && o.live && o.beat === e.beat && !o.practice) { o.live = false; o.lost = o.walked = true; }
  if (e.walked) { st.tries = Math.max(0, st.tries - 1); feed.stats.slips = Math.max(0, feed.stats.slips - 1); }   // walking past and turning round isn't a miss
  e.live = true; e.lost = e.walked = false; return true;
}
