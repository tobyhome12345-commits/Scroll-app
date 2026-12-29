// ───────────────────────────────────────────────────────────────
//  EVERY FEEL VALUE LIVES HERE.
//  Each entry: [value, min, max, step, "what it does"]
//  The debug panel (tap the "more." wordmark 5 times) builds its
//  sliders from this file, so adding a line here adds a slider.
//
//  Distances are in "screens" (1 = the full height of the phone),
//  so everything feels the same on short and tall screens.
// ───────────────────────────────────────────────────────────────
// strikes, pull, rough, double, chain, decoys, lies
const mode = (a, b, c, d, e, f, g) => ({
  strikes: [a, 0, 9, 1,      'Wrong guesses before the feed drags you off (0 = no searching)'],
  pull:    [b, 0.5, 2, 0.01, 'How strong the feed pulls, compared with easy'],
  rough:   [c, 0, 1, 0.05,   'How hard the pull is to predict'],
  double:  [d, 0, 1, 1,      '1 = distractions come two at a time'],
  chain:   [e, 0, 1, 1,      '1 = beating a panic can start another'],
  decoys:  [f, 0, 2, 1,      'Odd but innocent things: 0 none, 1 some, 2 convincing ones too'],
  lies:    [g, 0, 1, 1,      '1 = the feed lies about the rules'],
});
const SPEC = {
  scroll: {
    snapSpeed:      [21,   8, 40, 0.5,  'How hard a post snaps into place'],
    flickVelocity:  [0.42, 0.1, 1.5, 0.01, 'Finger speed (screens/s) that counts as a flick'],
    flickMinTravel: [0.018, 0, 0.1, 0.001, 'Shortest finger travel that can be a flick'],
    dragCommit:     [0.30, 0.1, 0.6, 0.01, 'How far a slow drag must go to change post'],
    touchSlop:      [7,    0, 20, 1,    'Pixels a finger can wobble before the feed moves'],
    edgeRubber:     [0.32, 0, 1, 0.01,  'Give at the very top/bottom of the feed'],
  },
  stay: {
    settleTime:     [0.45, 0, 2, 0.05,  'Quiet beat after landing before tension starts'],
    tensionTime:    [3.0,  0.3, 8, 0.1, 'Seconds for tension to fill'],
    tensionEase:    [1.6,  1, 4, 0.1,   'Higher = tension creeps in slower, then rushes'],
    firstPostBonus: [0.9,  0, 4, 0.1,   'Extra tension seconds on the very first shadow'],
    warnTime:       [0.55, 0, 2, 0.05,  'Held breath between full tension and the first tug'],
  },
  // ── difficulty ─────────────────────────────────────
  // The four modes all have the same knobs. "easy" is the game as it first
  // was: stop on a strange post and it opens by itself.
  easy:   mode(0, 1,    0,    0, 0, 0, 0),
  medium: mode(5, 1.12, 0.2,  0, 0, 0, 0),
  hard:   mode(3, 1.22, 0.6,  1, 0, 1, 0),
  death:  mode(1, 1.45, 1,    1, 1, 2, 1),
  // Finding the wrong detail (every mode except easy).
  search: {
    ringAfter:      [0.24, 0.1, 1, 0.02, 'Seconds a finger rests before the ring starts to close'],
    holdTime:       [1.0,  0.4, 2, 0.05, 'Seconds of holding still before it counts as a guess'],
    wobble:         [16,   6, 40, 1,     'Pixels a holding finger may wander'],
    reach:          [24,   0, 60, 1,     'Extra room around every wrong detail (400 = width of the phone)'],
    least:          [46,   20, 80, 1,    'No target is ever smaller than this'],
    tension:        [1.7,  0.4, 5, 0.1,  'Seconds from a right guess to the panic'],
    drift:          [3,    1, 6, 1,      'Posts the feed drags you past when the strikes run out'],
    fewer:          [1,    0, 3, 1,      'Strikes you don’t get back each time that happens (until the next act)'],
    twist:          [0.3,  0, 1, 0.05,   'How much of a mode’s extra pull counts during going-back and pop-ups (already the hardest two)'],
    hintOne:        [15,   4, 60, 1,     'Tutorial: seconds before a gentle hint'],
    hintTwo:        [26,   6, 90, 1,     'Tutorial: seconds before a clear one'],
  },
  hold: {
    pullStrength:   [1.0,  0.2, 3, 0.05, 'Master strength of the feed’s pull'],
    leanIn:         [1.6,  0, 5, 0.1,   'Seconds for a panic to reach full strength'],
    waveMin:        [1.25, 0.4, 4, 0.05, 'Shortest pull wave (s)'],
    waveMax:        [2.1,  0.4, 5, 0.05, 'Longest pull wave (s)'],
    waveRest:       [0.28, 0, 1, 0.01,  'Pull left between waves (0 = lets go completely)'],
    lastTug:        [1.7,  0.5, 4, 0.1,  'Length of the final, biggest tug'],
    lastPeak:       [1.45, 0.5, 3, 0.05, 'Strength of the final tug'],
    strain:         [0.062, 0, 0.2, 0.002, 'How far a held post stretches at full pull'],
    gripStiffness:  [17,   5, 60, 1,    'How tightly the post follows your finger'],
    gripDamping:    [0.62, 0.2, 1.5, 0.02, 'Low = wobbly, high = stiff'],
    gripLimit:      [0.92, 0.2, 3, 0.02, 'Pull stronger than this starts to slip'],
    slipSpeed:      [0.34, 0, 1.5, 0.01, 'How fast it slips past the limit'],
    slipCap:        [0.3,  0.05, 2, 0.05, 'Slipping never gets faster than this (keeps it fair)'],
    freeFall:       [1.25, 0.1, 4, 0.05, 'How fast the post leaves when nobody holds it'],
    untouched:      [0.75, 0.1, 1, 0.05, 'Gentler escape until you first touch the post'],
    catchBack:      [0.035, 0, 0.2, 0.005, 'How far a fresh grab hauls the post back'],
    loseAt:         [0.40, 0.2, 0.8, 0.01, 'How far off screen counts as gone'],
    mercy:          [0.28, 0, 0.9, 0.05, 'Slow-down near the edge, so there’s time for a last-second save'],
    pushRubber:     [0.30, 0, 1, 0.01,  'Give when pushing the post below its home'],
    helpAfterFail:  [0.13, 0, 0.4, 0.01, 'Pull removed for each failed try at a secret'],
  },
  distract: {
    loadingCalm:    [0.12, 0, 1, 0.01,  'Pull while the fake loader lulls you'],
    loadingSurge:   [1.18, 0.5, 2.5, 0.01, 'Pull when the loader surges'],
    noticePull:     [0.62, 0.1, 2, 0.01, 'Pull behind the “nothing to see” prompt'],
    noticeHop:      [0.5,  0, 2, 0.05, 'Extra tug every time the prompt’s arrow hops'],
    noticeTouched:  [1.75, 0.5, 3, 0.05, 'Pull if you poke the prompt'],
    noticeHelp:     [1.9,  1, 4, 0.1,   'How much the prompt exaggerates an upward finger'],
    cutePull:       [1.34, 0.5, 3, 0.01, 'Pull while the cute post is peeking'],
    cuteSlip:       [5.5,  1, 12, 0.1, 'How much slippier the post gets with the cute one below'],
    cutePeek:       [0.17, 0.05, 0.4, 0.01, 'How far the cute post pokes up'],
    handsTime:      [2.4,  0.6, 6, 0.1, 'Seconds for the helping hands to get a proper grip'],
    handsPull:      [1.5,  0.5, 3, 0.05, 'Pull once the hands have you'],
    handsSlip:      [4.5,  1, 12, 0.1,  'How slippery it gets once the hands have you'],
    rewindPull:     [1.36, 0.5, 3, 0.01, 'Pull while the feed drags you BACK (downwards)'],
    rewindSlip:     [6,    1, 12, 0.1,  'How slippery it gets while going back'],
    sleepyTime:     [3.4,  1, 8, 0.1,   'Seconds for the eyelids to close'],
    sleepyWake:     [2.6,  0.5, 8, 0.1, 'How well a wiggle wakes you up'],
    sleepyPull:     [1.5,  0.5, 3, 0.05, 'Pull once the eyes are shut'],
  },
  reveal: {
    time:           [3.6,  1, 9, 0.1,   'Length of a reveal (some posts set their own)'],
    slam:           [16,   0, 60, 1,    'Pixels the post rattles when it breaks free'],
  },
  finale: {
    letGo:          [1.1,  0.3, 3, 0.1, 'Seconds without a finger before the last post starts to beg'],
    hang:           [0.34, 0.1, 0.39, 0.01, 'How far the last post slides when you let go (it never leaves)'],
    grow:           [0.055, 0, 0.3, 0.005, 'How much stronger its grip gets per second you hold on'],
  },
  watch: {
    fastSwipe:      [1.3,  0.3, 4, 0.1, 'Leaving sooner than this counts as “not interested”'],
    lingerStart:    [3.0,  0.5, 10, 0.1, 'Staying past this starts raising a tag'],
    lingerRate:     [0.35, 0, 2, 0.05,  'Score per second of lingering'],
    lingerCap:      [1.4,  0, 4, 0.1,   'Most one stay can add'],
    likeScore:      [1.6,  0, 5, 0.1,   'Score for a like'],
    revealScore:    [2.4,  0, 6, 0.1,   'Score for a reveal'],
    skipScore:      [-0.8, -4, 0, 0.1,  'Score for swiping away fast'],
    pickBias:       [0.95, 0, 3, 0.05,  'How strongly scores steer the next post'],
  },
  buzz: {
    strength:       [1.0,  0, 1.5, 0.05, 'Master vibration strength'],
    snapTick:       [0.22, 0, 1, 0.02,  'Tick when a post lands'],
    heartbeat:      [0.42, 0, 1, 0.02,  'Heartbeat while tension builds'],
    pull:           [0.62, 0, 1, 0.02,  'Rumble while the feed pulls'],
    reveal:         [0.95, 0, 1, 0.02,  'Thump when a secret comes out'],
  },
  sound: {
    master:         [0.8,  0, 1, 0.02,  'Everything'],
    music:          [0.6,  0, 1, 0.02,  'The music'],
    tension:        [0.75, 0, 1, 0.02,  'Tension drone and heartbeat'],
    effects:        [0.8,  0, 1, 0.02,  'Swipes, strain, reveals'],
  },
  look: {
    renderScale:    [2,    0.75, 3, 0.25, 'Sharpness of the drawings (lower = faster)'],
    sceneFps:       [15,   6, 60, 1,   'How often drawings animate'],
    slideLook:      [1,    0, 2, 0.1,   'How deep the front of a post sits when you scroll'],
    vignette:       [0.85, 0, 1, 0.05,  'How dark the edges get with tension'],
  },
};

// The four stops on the slider, in order.
export const MODES = [
  { id: 'easy',   name: 'EASY',       line: 'Stop on a strange post and it opens by itself.' },
  { id: 'medium', name: 'MEDIUM',     line: 'Find what’s wrong in the picture. Press and hold it.' },
  { id: 'hard',   name: 'HARD',       line: 'Quiet little lies, and odd things that mean nothing.' },
  { id: 'death',  name: 'DEATH WISH', line: 'One mistake and the act starts again. It lies to you.' },
];
export const rank = id => Math.max(0, MODES.findIndex(m => m.id === id));

const KEY = 'dontscroll.tweaks';
export const spec = SPEC;
export const cfg = {};
for (const g in SPEC) { cfg[g] = {}; for (const k in SPEC[g]) cfg[g][k] = SPEC[g][k][0]; }

function store() { try { return globalThis.localStorage || null; } catch { return null; } }

export function tweaks() {
  const out = {};
  for (const g in SPEC) for (const k in SPEC[g]) if (cfg[g][k] !== SPEC[g][k][0]) (out[g] = out[g] || {})[k] = cfg[g][k];
  return out;
}
export function setValue(g, k, v) {
  if (!SPEC[g] || !SPEC[g][k] || !Number.isFinite(v)) return;
  cfg[g][k] = Math.min(SPEC[g][k][2], Math.max(SPEC[g][k][1], v));
  const s = store(); if (s) try { s.setItem(KEY, JSON.stringify(tweaks())); } catch {}
}
export function resetValues() {
  for (const g in SPEC) for (const k in SPEC[g]) cfg[g][k] = SPEC[g][k][0];
  const s = store(); if (s) try { s.removeItem(KEY); } catch {}
}
export function loadTweaks() {
  const s = store(); if (!s) return;
  try {
    const t = JSON.parse(s.getItem(KEY) || '{}');
    for (const g in t) for (const k in t[g]) if (SPEC[g] && SPEC[g][k] && Number.isFinite(t[g][k])) cfg[g][k] = t[g][k];
  } catch {}
}
