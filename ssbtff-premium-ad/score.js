// THE SCORE — S.S.B.T.F.F Premium Class ad, "Pause the Clock".
// Single source of truth for music AND picture. Every hit lives here once.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = U.pickFormat('9:16');
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const WIDE = W / H > 1.2;
  const clock = makeClock({ bpm: 112, offset: 0.3 }); // 1 beat = 0.536s, 1 bar = 2.143s
  const { T, BEAT } = clock;
  const DURATION = T(26) + 1.5; // ~57.6s

  // ---------- sections ----------
  const S = {
    hook: [0, T(2)],
    freeze: [T(2), T(4)],
    rewind: [T(4), T(5)],
    syllabus: [T(5), T(8)],
    subjects: [T(8), T(11)],
    monster: [T(11), T(14)],
    mock: [T(14), T(17)],
    ready: [T(17), T(20)],
    offer: [T(20), T(24)],
    cta: [T(24), DURATION],
  };

  // ---------- harmony (F major: I-V-vi-IV, Afrobeats) ----------
  const { chords, chordAt } = makeChords(clock, {
    Dm: { notes: ['A3', 'D4', 'F4'], bass: 'D2' },
    F: { notes: ['A3', 'C4', 'F4'], bass: 'F2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Bb: { notes: ['Bb3', 'D4', 'F4'], bass: 'Bb1' },
    Gm: { notes: ['Bb3', 'D4', 'G4'], bass: 'G1' },
    A: { notes: ['A3', 'C#4', 'E4'], bass: 'A1' },
    Fmaj9: { notes: ['A3', 'C4', 'E4', 'G4'], bass: 'F1' },
  }, (() => {
    const rows = [[0, 0, 4, 'Dm'], [1, 0, 4, 'Dm'], [2, 0, 4, 'Bb'], [3, 0, 4, 'A'], [4, 0, 4, 'Dm']];
    const loop = ['F', 'C', 'Dm', 'Bb'];
    for (let b = 5; b < 17; b++) rows.push([b, 0, 4, loop[(b - 5) % 4]]);
    rows.push([17, 0, 4, 'C']);
    for (let b = 18; b < 26; b++) rows.push([b, 0, 4, loop[(b - 18) % 4]]);
    rows.push([26, 0, 4, 'Fmaj9']);
    return rows;
  })());

  // ---------- the hook (8th-note grid: [note, start8th, dur8ths]) ----------
  const HOOK = {
    1: [['A4', 0, 1], ['C5', 1, 1], ['D5', 3, 1], ['C5', 4, 2], ['A4', 6, 2]],
    2: [['G4', 0, 1], ['A4', 1, 1], ['C5', 3, 1], ['D5', 4, 1], ['C5', 5, 1], ['A4', 6, 2]],
    3: [['D5', 0, 1], ['F5', 1, 1], ['D5', 3, 1], ['C5', 4, 2], ['A4', 6, 1], ['C5', 7, 1]],
    4: [['A4', 0, 3], ['G4', 3, 1], ['F4', 4, 4]],
  };
  const hookAt = (bar0, bars) => {
    const out = [];
    for (let i = 0; i < bars; i++) out.push(...placeBar(clock, HOOK[(i % 4) + 1], bar0 + i));
    return out;
  };

  // ---------- events ----------
  const ev = {
    ticks: [], // the exam clock, one tick per beat while time runs
    freeze: T(2), // time stops
    brainUp: T(2, 2), // the brain rises from the screen
    rewind: T(4), // VHS rewind, DAY 120 -> DAY 1
    day1: T(4, 3), // the counter lands on DAY 1
    groove: T(5), // 4 months earlier: the groove starts
    scroll: T(5, 2), // the syllabus scroll unrolls
    topic1: T(6, 2), // Topic 1 lights up
    doors: [T(8, 0), T(8, 2), T(9, 0), T(9, 2)], // Biology, Physics, Chemistry, English
    monster: T(11), // the topic monster appears
    chalk: T(12, 1), // chalk line
    shrink: T(12, 2), // monster shrinks to a cute blob
    weeks: [], // weekly mock tests: one stamp per beat
    full: T(16), // confidence full
    ff: T(17), // fast forward back to exam day
    breath: T(17, 3), // silence
    unfreeze: T(18), // time runs again
    click: T(19), // she clicks, confident
    logo: T(20),
    price1: T(21), price2: T(21, 2),
    checks: [T(22, 0), T(22, 1), T(22, 2), T(22, 3)],
    pills: T(23),
    cta: T(24),
    phone: T(24, 2),
    phone2: T(24, 3),
    tagline: T(25),
    end: T(26),
  };
  for (let b = 0; b < 2; b++) for (let k = 0; k < 4; k++) ev.ticks.push(T(b, k));
  for (let k = 0; k < 4; k++) ev.ticks.push(T(18, k), T(19, k)); // the clock runs again
  ev.ticks.sort((a, b) => a - b);
  for (let i = 0; i < 8; i++) ev.weeks.push(T(14, i));

  const SUBJECTS = [
    { name: 'BIOLOGY', icon: 'dna', color: '#2FB36A', midi: m('D3') },
    { name: 'PHYSICS', icon: 'rocket', color: '#E0703E', midi: m('F3') },
    { name: 'CHEMISTRY', icon: 'flask', color: '#3D8BFF', midi: m('A3') },
    { name: 'ENGLISH', icon: 'book', color: '#C9A227', midi: m('C4') },
  ];
  const weekNotes = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5'].map((n) => m(n));

  const lead = [...hookAt(9, 2), ...hookAt(15, 2)];
  const brass = [...hookAt(18, 8), { t: T(26), dur: 1.4, midi: m('F5') }];
  const brainBox = [...placeBar(clock, [['D5', 0, 2], ['F5', 2, 2], ['A5', 4, 4]], 2, 0), ...placeBar(clock, [['G5', 0, 2], ['E5', 2, 2], ['C#5', 4, 4]], 3, 0)];

  const markers = {
    freeze: { t: ev.freeze, sync: 'av' },
    rewind: ev.rewind,
    groove: { t: ev.groove, sync: 'av' },
    door1: { t: ev.doors[0], sync: 'av' },
    door4: { t: ev.doors[3], sync: 'av' },
    monster: ev.monster,
    shrink: { t: ev.shrink, sync: 'av' },
    week1: { t: ev.weeks[0], sync: 'a' },
    full: ev.full,
    unfreeze: { t: ev.unfreeze, sync: 'av' },
    click: ev.click,
    logo: { t: ev.logo, sync: 'av' },
    checks: ev.checks[0],
    cta: { t: ev.cta, sync: 'av' },
    end: ev.end,
  };

  // on-screen story text (no voiceover available: the words carry the story)
  const lines = [
    { t: 0.45, end: T(2) - 0.05, a: 'JAMB.', b: '4 minutes left.' },
    { t: T(2, 1), end: T(3, 2) - 0.05, a: 'What if you could', b: 'PAUSE JAMB...' },
    { t: T(3, 2), end: T(4) - 0.05, a: '...and go back', b: 'to DAY ONE?' },
    { t: T(5, 1), end: T(8) - 0.05, a: 'We start from TOPIC 1', b: 'of the JAMB syllabus.', c: 'Nothing skipped.' },
    { t: T(9, 3), end: T(11) - 0.05, a: 'All taught according to', b: 'the JAMB syllabus.' },
    { t: T(11, 0.5), end: T(12, 2) - 0.05, a: 'That topic wey dey', b: 'scatter your head?' },
    { t: T(12, 2), end: T(14) - 0.05, a: 'We go break am down', b: 'the SIMPLEST way!' },
    { t: T(14), end: T(16) - 0.05, a: 'Every week:', b: 'MOCK TEST.' },
    { t: T(16), end: T(17) - 0.05, a: 'So JAMB', b: 'no go shock you!' },
    { t: T(18, 0.5), end: T(19) - 0.05, a: 'So when the clock', b: 'is ticking...' },
    { t: T(19), end: T(20) - 0.05, a: "...you're", b: 'READY.' },
  ];

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, WIDE, DURATION, clock, T, BEAT, S, m, chords, chordAt, HOOK, ev, markers, SUBJECTS, weekNotes, lead, brass, brainBox, lines };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
