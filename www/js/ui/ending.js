// The teaser post from next week, and the end screen.
const SAY = { shadow: 'shadows', cute: 'anything cute', animals: 'animals', food: 'food', satisfying: 'something satisfying', outside: 'the outdoors', cosy: 'cosy things', making: 'watching people make things', space: 'space', party: 'a party', music: 'a song' };
const two = n => String(n).padStart(2, '0');

export function teaserText(feed, now = new Date()) {
  const d = new Date(now.getTime() + 7 * 864e5);
  const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const fav = feed.algo.top(5).map(e => e[0]).find(t => t !== feed.level.watchTag && t !== 'you');
  const n = feed.beats.filter(b => b.result === 'revealed').length;
  const start = n ? `they stopped scrolling ${n} time${n > 1 ? 's' : ''} last week. they think that was the end.` : 'they never stopped scrolling. not once.';
  return { user: `posted ${day}, ${two(d.getHours())}:${two(d.getMinutes())}`, caption: `${start} ${fav ? `they still can't resist ${SAY[fav] || fav}.` : ''}`.trim() };
}

export function showEnd(el, feed, again) {
  const beats = feed.level.beats, got = feed.beats.map(b => b.result === 'revealed'), n = got.filter(Boolean).length, missed = beats.length - n;
  const tags = feed.algo.top(3).map(e => SAY[e[0]] || e[0]);
  const m = Math.floor(feed.stats.time / 60), s = Math.round(feed.stats.time % 60);
  el.innerHTML = `<div class="words"></div><div class="sum"></div><div class="btnrow"></div>`;
  const W = el.querySelector('.words');
  beats.forEach((b, i) => { if (i === beats.length - 1) W.append(document.createElement('br')); b.word.split('\n').forEach(w => { const x = document.createElement('span'); x.textContent = w + (i === beats.length - 1 && w.includes("'") ? '.' : ''); if (!got[i]) x.className = 'gone'; W.append(x, ' '); }); });
  const S = el.querySelector('.sum');
  S.innerHTML = `${missed ? (n ? `You uncovered <b>${n}</b>. The feed kept <b>${missed}</b>.` : 'The feed kept <b>everything</b>.') : 'You uncovered <b>all of it</b>.'}<br>${m ? m + ' min ' : ''}${s} sec, ${feed.stats.posts} swipe${feed.stats.posts === 1 ? '' : 's'}.${tags.length ? `<br>It thinks you like <b class="t"></b>.` : ''}`;
  if (tags.length) S.querySelector('.t').textContent = tags.join(', ');
  const R = el.querySelector('.btnrow');
  const add = (t, k, q) => { const b = document.createElement('button'); b.textContent = t; if (q) b.className = 'quiet'; b.onclick = () => again(k); R.append(b); };
  if (missed && n) add(missed > 1 ? `Go back for the ${missed} you missed` : 'Go back for the one you missed', 'missed');
  add('Play again', 'all', missed && n);
  el.classList.add('native', 'on');
}
