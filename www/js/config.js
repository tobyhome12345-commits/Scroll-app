// ───────────────────────────────────────────────────────────────
//  EVERY FEEL VALUE LIVES HERE.
//  Each entry: [value, min, max, step, "what it does"]
//  The debug panel (tap the "more." wordmark 5 times) builds its
//  sliders from this file, so adding a line here adds a slider.
//
//  Distances are in "screens" (1 = the full height of the phone),
//  so everything feels the same on short and tall screens.
// ───────────────────────────────────────────────────────────────
// One column per knob; one line per mode (see easy, medium, hard, death below).
const mode = (...v) => Object.fromEntries([
  ['strikes', 0, 9, 1,      'Mistakes before the feed drags you off (0 = as many as you like)'],
  ['pull',    0.5, 2, 0.01, 'How strong the feed pulls, compared with easy'],
  ['rough',   0, 1, 0.05,   'How hard the pull is to predict'],
  ['double',  0, 1, 1,      '1 = distractions come two at a time'],
  ['chain',   0, 1, 1,      '1 = beating a panic can start another'],
  ['decoys',  0, 2, 1,      'Odd but innocent things: 0 none, 1 some, 2 convincing ones too'],
  ['lies',    0, 1, 1,      '1 = the feed lies about the rules'],
  ['moment',  0.1, 2, 0.05, 'Rewind: seconds the wrong moment lasts'],
  ['run',     0.4, 2, 0.02, 'Chases and set pieces: how fast everything goes'],
  ['slack',   0.3, 5, 0.1,  'Chase: seconds you can lose sight of the shadow'],
  ['still',   2, 14, 0.5,   'Freeze: seconds the feed stares at you'],
  ['warn',    0.2, 3, 0.05, 'How much warning you get before the feed looks'],
  ['likes',   1, 6, 1,      'Steer: how many right moves bring the hidden post back'],
  ['covers',  1, 6, 1,      'Look behind: how many things can be moved'],
].map(([k, lo, hi, step, says], i) => [k, [v[i], lo, hi, step, says]]));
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
  //            strikes pull rough double chain decoys lies moment run  slack still warn likes covers
  easy:   mode(0,      1,    0,    0,     0,    0,     0,   1.25,  0.8,  2.8,  5,    1.3,  2,    2),
  medium: mode(5,      1.12, 0.2,  0,     0,    0,     0,   0.85,  1,    2,    6.5,  0.95, 3,    3),
  hard:   mode(3,      1.22, 0.6,  1,     0,    1,     0,   0.55,  1.16, 1.4,  8,    0.7,  3,    4),
  death:  mode(1,      1.45, 1,    1,     1,    2,     1,   0.4,   1.28, 1,    9.5,  0.55, 3,    4),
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
  // The other kinds of encounter.
  play: {
    hintOne:        [9,    3, 60, 1,     'Seconds of getting nowhere before a gentle hint (easy, and the first time on medium)'],
    hintTwo:        [18,   5, 90, 1,     'Seconds before a clear one'],
    tipRead:        [2.6,  1, 9, 0.1,    'Seconds a tip stays up, plus…'],
    tipLetter:      [0.055, 0.02, 0.2, 0.005, '…this much for every letter in it. Then it gets out of the way'],
    tipBack:        [5,    2, 20, 0.5,   'Seconds without touching anything before it comes back'],
    slop:           [9,    3, 30, 1,     'Pixels a finger moves before a drag starts'],
    fps:            [30,   10, 60, 1,    'How often the picture is redrawn while you are moving things in it'],
    help:           [0.16, 0, 0.5, 0.01, 'How much kinder an encounter gets each time you lose it'],
    // rewind
    tape:           [1.15, 0.4, 3, 0.05, 'Screen widths of dragging for the whole clip'],
    tapeSpeed:      [1,    0.3, 3, 0.05, 'How fast a clip plays by itself'],
    tapeFight:      [0.5,  0, 2, 0.05,   'Twist: how hard the feed pushes the tape on while you hold it'],
    // look behind
    peel:           [0.55, 0.2, 1, 0.05, 'How far (of its own size) something must be dragged to come off'],
    shuffle:        [0.62, 0.2, 2, 0.02, 'Seconds per swap in the cup trick'],
    // chase
    near:           [0.3,  0.1, 0.5, 0.01, 'Where on the screen the shadow likes to be (0 = top)'],
    runSpeed:       [0.36, 0.1, 1.5, 0.02, 'Screens per second the shadow runs at'],
    glide:          [2.4,  0.5, 8, 0.1,  'How quickly free scrolling slows down'],
    // freeze and set pieces
    beam:           [1,    0.3, 3, 0.05, 'Speed of the feed’s torch'],
    slap:           [1.5,  0.5, 5, 0.1,  'Mirror: seconds between the feed’s stickers'],
    beat:           [1.5,  0.6, 4, 0.05, 'Handshake: seconds to answer a hand'],
    gull:           [9,    2, 30, 0.5,   'Gull: how closely it follows your finger'],
    // steer
    linger:         [2.6,  0.5, 6, 0.1,  'Steer: seconds of looking that count as liking something'],
    skip:           [1.6,  0.3, 4, 0.1,  'Steer: leaving sooner than this counts as a skip'],
    boredOf:        [2,    1, 5, 1,      'Beat a trick this often and the feed stops using it for a while'],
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
    places:         [5,    2, 30, 0.5,  'Seconds between the little noises a place makes'],
  },
  look: {
    renderScale:    [2,    0.75, 3, 0.25, 'Sharpness of the drawings (lower = faster)'],
    sceneFps:       [15,   6, 60, 1,   'How often drawings animate'],
    bite:           [6,    1, 60, 1,   'Drawing new pictures: milliseconds a frame'],
    slideLook:      [1,    0, 2, 0.1,   'How deep the front of a post sits when you scroll'],
    vignette:       [0.85, 0, 1, 0.05,  'How dark the edges get with tension'],
  },
};

// The four stops on the slider, in order.
export const MODES = [
  { id: 'easy',   name: 'EASY',       line: 'Big clues, and as many tries as you like.' },
  { id: 'medium', name: 'MEDIUM',     line: 'Look closely. Five mistakes and it drags you off.' },
  { id: 'hard',   name: 'HARD',       line: 'Smaller clues, faster feed, three mistakes.' },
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
