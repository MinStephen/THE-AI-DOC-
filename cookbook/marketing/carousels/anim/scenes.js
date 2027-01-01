// One 6-second seamless loop per slide. Every scene touches a real part of its slide (measured at load),
// reacts, and plays with something. Times are seconds; loops start and end on the same pose.
(function () {
  const { E, K, seg, bump, wob, clamp, lerp, fx, P, TAU } = SIBI;
  const SC = window.SIBI_SCENES;
  const M = (open = 0, smile = 0.5, o = 0) => ({ open, smile, o, w: 1 });
  const at = (x, y, pose = 'open', o = {}) => Object.assign({ x, y, pose }, o);
  const sh = (dx, dy, pose = 'open', o = {}) => Object.assign({ rel: 'sh', dx, dy, pose }, o);
  const hd = (dx, dy, pose = 'open', o = {}) => Object.assign({ rel: 'head', dx, dy, pose }, o);
  const rs = (dx, dy, pose = 'open', o = {}) => Object.assign({ rel: 'rest', dx, dy, pose }, o);
  const land = (u) => (u <= 0 || u > 1.2 ? 0 : Math.exp(-6 * u) * Math.cos(14 * u));
  const now = () => SIBI_RUN.t;
  function blend(S, side, a, b, p) {
    const F = SIBI.frame(S), A = SIBI.resolveArm(S, F, side, a), B = SIBI.resolveArm(S, F, side, b);
    return { x: lerp(A.p[0], B.p[0], p), y: lerp(A.p[1], B.p[1], p), pose: p < 0.5 ? A.pose : B.pose, len: lerp(A.len, B.len, p), bend: lerp(A.bend, B.bend, p),
      rot: A.rot !== null && B.rot !== null ? lerp(A.rot, B.rot, p) : (p < 0.5 ? A.rot : B.rot) ?? undefined, behind: p < 0.5 ? A.behind : B.behind, prop: p < 0.5 ? A.prop : B.prop };
  }
  const hopArc = (t, t0, t1, x0, x1, h) => { const p = seg(t, t0, t1); return { x: lerp(x0, x1, p), hop: t > t0 && t < t1 ? 4 * h * p * (1 - p) : 0, p, on: t > t0 && t < t1 }; };
  const hopSq = (t, t0, t1) => 1 - 0.15 * bump(t, t0 - 0.16, t0) + 0.1 * bump(t, t0, t0 + 0.2) - 0.2 * land(t - t1);
  const arrowAt = (R) => { const a = R.rect('.foot .a'); return [a[0] + a[2] - 24, a[1] + a[3] * 0.5]; };
  const floorOf = (R) => R.G.rules[R.G.rules.length - 1] - 3;

  // ===================================================================== A01  cover: the hidden receipt
  SC.A01 = (R) => {
    const tot = R.txt('.rc .t span', 1), TP = [tot[0] + tot[2] * 0.42, tot[1] + tot[3] * 0.55], AP = arrowAt(R);
    const X = 952, Y = 640, CH = hd(16, 96, 'fist', { rot: -1.75 });
    return {
      T: 6, base: { x: X, y: Y, sc: 0.6 }, blinks: [2.95, 5.7], still: 1.95,
      k: {
        hop: [[0, 0], [0.48, 0], [0.82, 92, 'out'], [1.12, 0, 'in'], [6, 0]],
        sq: (t) => 1 - 0.15 * bump(t, 0.3, 0.5) + 0.1 * bump(t, 0.5, 0.8) - 0.22 * land(t - 1.12) - 0.08 * bump(t, 3.55, 3.75),
        yaw: [[0, -0.55], [0.55, -0.55], [0.95, 0, 'out'], [1.3, -0.45], [2.45, -0.45], [2.75, 0.05], [3.45, 0.05], [3.65, 0.55], [4.6, 0.55], [5.15, -0.55], [6, -0.55]],
        lean: [[0, 0], [1.3, 0], [1.55, -0.14], [2.35, -0.14], [2.6, 0], [3.6, 0], [3.8, 0.12], [4.6, 0.12], [5.0, 0], [6, 0]],
        tilt: (t) => K(t, [[0, 0.07], [0.5, 0.07], [0.8, 0], [5.3, 0], [5.7, 0.07], [6, 0.07]]) + 0.09 * Math.sin((t - 2.75) * 14) * bump(t, 2.75, 3.4),
        eyes: [[0, 'norm'], [0.5, 'norm'], [0.52, 'wide'], [2.5, 'wide'], [2.54, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, -0.1)], [0.5, M(0, -0.1)], [0.6, M(0, 0, 0.95)], [1.3, M(0, 0, 0.95)], [1.45, M(0, 0, 0.5)], [2.5, M(0, 0, 0.5)], [2.7, M(0.5, -0.2)], [3.4, M(0.5, -0.2)], [3.6, M(0.45, 0.85)], [4.6, M(0.45, 0.85)], [5.2, M(0, -0.1)], [6, M(0, -0.1)]],
        brow: [[0, 0.2], [0.5, 0.2], [0.6, 1], [1.4, 1], [1.6, 0.5], [3.4, 0.7], [3.6, 0.3], [5.2, 0.3], [5.6, 0.2], [6, 0.2]],
        browT: [[0, 0.5], [0.5, 0.5], [0.6, 0], [5.2, 0], [5.6, 0.5], [6, 0.5]],
        lookAt: [[0, TP], [0.5, TP], [0.52, null], [1.28, null], [1.3, TP], [2.5, TP], [2.52, null], [3.5, null], [3.52, AP], [4.6, AP], [4.62, null], [5.2, null], [5.22, TP], [6, TP]],
        aR: [[0, CH], [0.45, CH], [0.62, sh(78, -98), 'out'], [1.2, sh(78, -98)], [1.45, null], [2.6, null], [2.85, sh(88, -32, 'open', { rot: -0.9 })], [3.45, sh(88, -32, 'open', { rot: -0.9 })],
          [3.7, sh(72, 76, 'point', { len: 1.3, behind: false })], [4.6, sh(72, 76, 'point', { len: 1.3, behind: false })], [4.9, null], [5.25, null], [5.6, CH], [6, CH]],
        aL: [[0, null], [0.45, null], [0.62, sh(-78, -98), 'out'], [1.2, sh(-78, -98)], [1.55, at(TP[0], TP[1], 'point', { len: 4.8, behind: false })], [2.25, at(TP[0], TP[1], 'point', { len: 4.8, behind: false })],
          [2.5, null, 'back'], [2.6, null], [2.85, sh(-88, -32, 'open', { rot: -2.25 })], [3.45, sh(-88, -32, 'open', { rot: -2.25 })], [3.65, null], [6, null]],
        arms: (t, S) => { if (S.aL) S.aL.y += 7 * bump(t, 1.78, 1.92); const j = bump(t, 3.85, 4.0) + bump(t, 4.18, 4.33); if (S.aR) { S.aR.x += 10 * j; S.aR.y += 6 * j; } },
      },
      ev: [{ t: 0.55, type: 'bang', x: (i) => i.top[0] + 70, y: (i) => i.top[1] + 50, d: 0.95 }, { t: 0.55, type: 'burst', x: (i) => i.head[0], y: (i) => i.head[1], d: 0.5, r0: 80, r1: 140, n: 8 },
        { t: 1.85, type: 'ripple', x: TP[0], y: TP[1], d: 0.6, r: 80 }, { t: 1.9, type: 'sparks', x: TP[0], y: TP[1], d: 0.8, spread: 110, n: 5 },
        { t: 3.92, type: 'ripple', x: AP[0], y: AP[1], d: 0.5, r: 50 }, { t: 4.25, type: 'ripple', x: AP[0], y: AP[1], d: 0.5, r: 50 }],
      dom: {
        '.vis': (t) => ({ ty: 7 * wob(t - 1.12, 14, 5) }),
        '.rc': (t) => ({ r: 1.8 * wob(t - 1.14, 12, 4.5) }),
        '.rc .t span@1': { origin: '50% 50%', f: (t) => ({ s: 1 + 0.16 * wob(t - 1.85, 16, 4.5) }) },
        '.foot .a': (t) => ({ tx: 16 * (bump(t, 3.9, 4.1) + bump(t, 4.22, 4.42)) }),
      },
    };
  };

  // ===================================================================== A02  55%: tap tap, shock
  SC.A02 = (R) => {
    const b = R.G.big, FL = floorOf(R), X = 893, T1 = [b[2] - 20, b[1] + 64], T2 = [b[2] - 58, b[3] - 74];
    const p1 = at(T1[0], T1[1], 'point', { len: 1.9, behind: false }), p2 = at(T2[0], T2[1], 'point', { len: 1.9, behind: false });
    const cheekL = hd(-64, 30, 'open', { rot: -0.6 }), cheekR = hd(64, 30, 'open', { rot: -2.55 });
    return {
      T: 6, base: { x: X, y: FL, sc: 0.5 }, blinks: [3.3, 5.5], still: 1.6,
      k: {
        yaw: [[0, -0.35], [1.3, -0.35], [1.5, 0], [2.75, 0], [2.95, 0.12], [4.6, 0.12], [5.2, -0.35], [6, -0.35]],
        lean: [[0, 0], [0.32, 0], [0.7, -0.15], [1.25, -0.15], [1.45, 0], [6, 0]],
        hop: [[0, 0], [1.36, 0], [1.5, 26, 'out'], [1.66, 0, 'in'], [6, 0]],
        sq: (t) => 1 - 0.1 * bump(t, 1.24, 1.36) - 0.14 * land(t - 1.66),
        tilt: (t) => 0.13 * Math.sin((t - 1.9) * 26) * bump(t, 1.9, 2.6),
        eyes: [[0, 'norm'], [1.33, 'norm'], [1.36, 'wide'], [2.7, 'wide'], [2.73, 'norm'], [6, 'norm']],
        lid: [[0, 0], [2.8, 0], [3.0, 0.38], [4.55, 0.38], [4.8, 0], [6, 0]],
        mouth: [[0, M(0, 0.4)], [0.3, M(0, 0.4)], [0.5, M(0, 0)], [1.3, M(0, 0)], [1.42, M(0, 0, 0.9)], [2.6, M(0, 0, 0.9)], [2.75, M(0, 0, 0.3)], [2.9, M(0, -0.5)], [4.6, M(0, -0.5)], [5.2, M(0, 0.4)], [6, M(0, 0.4)]],
        brow: [[0, 0], [0.4, 0.3], [1.3, 0.3], [1.42, 1], [2.6, 1], [2.9, 0], [6, 0]],
        browT: [[0, 0], [1.3, 0], [1.42, 0.7], [2.6, 0.7], [2.9, -0.7], [4.6, -0.7], [5.0, 0], [6, 0]],
        lookAt: [[0, null], [0.3, null], [0.32, T1], [0.98, T1], [1.0, T2], [1.3, T2], [1.32, null], [6, null]],
        aL: [[0, null], [0.32, null], [0.72, p1], [0.95, p1], [1.08, p2], [1.26, p2], [1.48, cheekL], [2.65, cheekL], [2.95, sh(42, 22, 'fist')], [4.55, sh(42, 22, 'fist')], [4.95, null], [6, null]],
        aR: [[0, null], [1.3, null], [1.48, cheekR], [2.65, cheekR], [2.95, sh(-42, 30, 'fist', { behind: false })], [4.55, sh(-42, 30, 'fist', { behind: false })], [4.95, null], [6, null]],
        arms: (t, S) => { if (S.aL) S.aL.x -= 8 * (bump(t, 0.74, 0.86) + bump(t, 1.1, 1.22)); },
        fn: (t, S) => { if (t > 3.1 && t < 4.5) S.fR = [27, -Math.max(0, Math.sin((t - 3.1) * 20)) * 12]; },
      },
      ev: [{ t: 0.8, type: 'ripple', x: T1[0], y: T1[1], r: 55 }, { t: 1.16, type: 'ripple', x: T2[0], y: T2[1], r: 55 },
        { t: 1.36, type: 'bang', x: (i) => i.top[0] + 60, y: (i) => i.top[1] + 40, d: 0.9, s: 0.8 },
        { t: 1.36, type: 'burst', x: (i) => i.head[0], y: (i) => i.head[1], r0: 70, r1: 120, n: 8, d: 0.45 },
        { t: 1.65, type: 'drop', x: (i) => i.head[0] + 52, y: (i) => i.head[1] - 40, d: 1.1, s: 0.9 }],
      dom: { '.big': { origin: '50% 100%', f: (t) => { const w = wob(t - 0.8, 18, 6) + wob(t - 1.16, 18, 6); return { sx: 1 + 0.035 * w, sy: 1 - 0.05 * w }; } } },
    };
  };

  // ===================================================================== A03  +500: poke it and it grows
  SC.A03 = (R) => {
    const b = R.G.big, FL = floorOf(R), bx = R.rect('.big'), OX = bx[0] + bx[2] * 0.89, OY = bx[1] + bx[3] * 0.62;
    const sN = (t) => K(t, [[0, 1], [0.88, 1], [1.25, 1.035, 'spr'], [1.62, 1.035], [2.0, 1.07, 'spr'], [3.15, 1.07], [3.9, 1, 'io'], [6, 1]]) + 0.012 * wob(t - 3.9, 16, 5);
    const Lx = (t) => OX - sN(t) * (OX - b[0]);
    const PL = (t) => [Lx(t) + 30, OY + (430 - OY) * sN(t)];
    const xf = (t) => (t < 2.95 ? Math.min(150, Lx(t) - 50) : t < 4.15 ? Lx(t) - 48 : K(t, [[4.15, Lx(4.15) - 48], [4.6, Lx(4.6) - 48], [5.4, 150], [6, 150]]));
    return {
      T: 6, base: { y: FL, sc: 0.48 }, blinks: [0.3, 5.6], still: 2.15,
      k: {
        x: xf,
        yaw: [[0, 0.55], [2.9, 0.55], [3.05, 0.3], [4.15, 0.3], [4.45, 0], [4.6, -0.45], [5.3, -0.45], [5.6, 0.55], [6, 0.55]],
        lean: [[0, 0], [1.95, 0], [2.08, -0.24, 'out'], [2.6, 0, 'spr'], [2.95, 0], [3.12, 0.3], [3.92, 0.3], [4.2, 0], [6, 0]],
        sq: (t) => 1 - 0.05 * bump(t, 3.15, 3.9) * (0.5 + 0.5 * Math.sin(t * 40)),
        fL: [[0, [-27, 0]], [3.0, [-27, 0]], [3.15, [-52, 0]], [3.92, [-52, 0]], [4.1, [-27, 0]], [6, [-27, 0]]],
        eyes: [[0, 'norm'], [1.1, 'norm'], [1.12, 'happy'], [1.42, 'happy'], [1.44, 'norm'], [1.98, 'norm'], [2.0, 'wide'], [2.85, 'wide'], [2.9, 'norm'], [3.08, 'norm'], [3.1, 'squeeze'], [3.92, 'squeeze'], [3.95, 'closed'], [4.5, 'closed'], [4.55, 'norm'], [6, 'norm']],
        lid: [[0, 0.25], [1.0, 0.25], [1.1, 0], [1.45, 0], [1.55, 0.25], [1.98, 0.25], [2.0, 0], [4.55, 0], [5.4, 0.25], [6, 0.25]],
        mouth: [[0, M(0, 0.6)], [1.0, M(0, 0.6)], [1.12, M(0.4, 1)], [1.42, M(0.4, 1)], [1.55, M(0, 0.6)], [1.98, M(0, 0.6)], [2.02, M(0, 0, 0.8)], [2.6, M(0, 0, 0.8)], [2.75, M(0.25, -0.4)], [3.05, M(0.25, -0.4)],
          [3.12, M(0.35, -0.3)], [3.92, M(0.35, -0.3)], [4.0, M(0, 0.7)], [6, M(0, 0.6)]],
        brow: [[0, 0.3], [1.98, 0.3], [2.02, 1], [2.8, 1], [3.1, -0.2], [3.92, -0.2], [4.0, 0.2], [6, 0.3]],
        browT: [[0, -0.3], [1.98, -0.3], [2.02, 0.6], [2.8, 0.6], [3.1, -0.8], [3.92, -0.8], [4.0, 0], [5.4, 0], [6, -0.3]],
        lookAt: (t) => ((t > 1.08 && t < 1.5) || (t > 2.3 && t < 2.95) || (t > 3.95 && t < 4.6) ? null : PL(t)),
        arms: (t, S) => {
          const F = SIBI.frame(S), rR = SIBI.restHand(S, F, 1), rL = SIBI.restHand(S, F, -1), L = Lx(t), pk = PL(t);
          const w1 = K(t, [[0, 0], [0.45, 0], [0.82, 1], [1.08, 1], [1.3, 0], [1.38, 0], [1.58, 1], [1.78, 1], [2.0, 0], [6, 0]]);
          const press = 7 * (bump(t, 0.82, 0.95) + bump(t, 1.58, 1.7)), w2 = K(t, [[0, 0], [2.95, 0], [3.15, 1], [3.92, 1], [4.15, 0], [6, 0]]);
          if (w2 > 0.001) {
            S.aR = { x: lerp(rR[0], L + 8, w2), y: lerp(rR[1], OY - 40, w2), pose: 'open', rot: 0, len: 1.5, behind: false };
            S.aL = { x: lerp(rL[0], L + 6, w2), y: lerp(rL[1], OY + 30, w2), pose: 'open', rot: 0, len: 1.5, behind: false };
          } else if (w1 > 0.001) S.aR = { x: lerp(rR[0], pk[0] - 4 + press, w1), y: lerp(rR[1], pk[1], w1), pose: 'point', len: 1 + 0.7 * w1, behind: false };
        },
      },
      ev: [{ t: 0.86, type: 'ripple', x: PL(0.86)[0], y: PL(0.86)[1], r: 48 }, { t: 1.62, type: 'ripple', x: PL(1.62)[0], y: PL(1.62)[1], r: 48 },
        { t: 0.9, type: 'sparks', x: 540, y: 330, spread: 260, n: 5, d: 0.7, seed: 2 }, { t: 1.66, type: 'sparks', x: 560, y: 330, spread: 300, n: 6, d: 0.7, seed: 5 },
        { t: 2.0, type: 'bang', x: (i) => i.top[0] + 55, y: (i) => i.top[1] + 40, d: 0.9, s: 0.75 }, { t: 2.3, type: 'drop', x: (i) => i.head[0] - 46, y: (i) => i.head[1] - 40, d: 1, s: 0.85 },
        { t: 3.2, type: 'burst', x: Lx(3.4) + 10, y: OY - 4, r0: 40, r1: 80, n: 6, d: 0.4, rot: 0.3 }, { t: 3.55, type: 'burst', x: Lx(3.6) + 10, y: OY - 4, r0: 40, r1: 80, n: 6, d: 0.4 },
        { t: 3.95, type: 'sparks', x: (i) => i.head[0], y: (i) => i.head[1] - 40, spread: 90, n: 4, d: 0.7, seed: 9 }],
      dom: { '.big': { origin: '89% 62%', f: (t) => ({ s: sN(t) + 0.0035 * Math.sin(t * 70) * bump(t, 3.15, 3.9) }) } },
    };
  };

  // ===================================================================== A04  32: sits on the number and runs out of fingers
  SC.A04 = (R) => {
    const X = 600, Y = 381, GL = at(X - 44, 371, 'grab', { rot: 1.75 }), GR = at(X + 44, 371, 'grab', { rot: 1.4 });
    const cnt = [0.55, 0.95, 1.3, 1.65, 2.0, 2.3, 2.6, 2.9], poses = ['one', 'two', 'three', 'four'];
    const up = (side, pose) => sh(side * 62, -112, pose), flop = (side) => sh(side * 118, 18, 'open');
    const armFn = (side) => (t, S) => {
      const c0 = side < 0 ? 0 : 4, mine = cnt.slice(c0, c0 + 4), k = mine.filter((c) => t >= c).length, G0 = side < 0 ? GL : GR;
      const u = up(side, poses[Math.max(0, k - 1)]), tUp = mine[0] - 0.2, bounce = mine.reduce((a, c) => a + 12 * bump(t, c, c + 0.15), 0);
      if (t < tUp || t >= 5.25) return G0;
      if (t < mine[0]) return blend(S, side, G0, up(side, 'one'), E.out(seg(t, tUp, mine[0])));
      if (t < 3.62) return Object.assign({}, u, { dy: u.dy - bounce });
      if (t < 3.9) return blend(S, side, up(side, 'four'), flop(side), E.out(seg(t, 3.62, 3.9)));
      if (t < 4.6) return flop(side);
      return blend(S, side, flop(side), G0, E.io(seg(t, 4.6, 5.25)));
    };
    return {
      T: 6, base: { x: X, y: Y, sc: 0.5, legs: 'sit', walk: false }, blinks: [0.2, 5.65], still: 3.2,
      k: {
        lean: [[0, 0], [3.45, 0], [3.85, -0.42, 'out'], [4.35, -0.42], [4.75, 0, 'back'], [6, 0]],
        sq: (t) => 1 - 0.08 * land(t - 3.85),
        yaw: [[0, 0.15], [1.9, 0.15], [2.0, -0.15], [3.1, -0.15], [3.2, 0], [5.4, 0], [5.8, 0.15], [6, 0.15]],
        tilt: (t) => 0.12 * Math.sin((t - 4.8) * 24) * bump(t, 4.8, 5.4),
        eyes: [[0, 'norm'], [3.12, 'norm'], [3.15, 'wide'], [3.6, 'wide'], [3.65, 'closed'], [4.5, 'closed'], [4.55, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.6)], [0.5, M(0, 0.3)], [3.1, M(0, 0.3)], [3.16, M(0, 0, 0.85)], [3.6, M(0, 0, 0.85)], [3.7, M(0.25, -0.4)], [4.5, M(0.25, -0.4)], [4.7, M(0, -0.2)], [5.4, M(0, -0.2)], [5.8, M(0, 0.6)], [6, M(0, 0.6)]],
        brow: [[0, 0.1], [0.5, 0.4], [3.1, 0.4], [3.16, 1], [3.6, 1], [3.7, -0.2], [5.4, -0.2], [6, 0.1]],
        browT: [[0, 0], [3.1, 0], [3.16, 0.6], [5.4, 0.6], [6, 0]],
        hatLift: (t) => 70 * Math.sin(Math.PI * seg(t, 3.8, 4.3)),
        hatTilt: (t) => -0.55 * bump(t, 3.8, 4.3),
        lookAt: (t) => (t > 0.4 && t < 1.85 ? [X - 40, 225] : t >= 1.85 && t < 3.1 ? [X + 40, 225] : null),
        fn: (t, S) => { const a = 9 + 8 * bump(t, 4.75, 5.6), ph = t * TAU / 1.5; S.fL = [-2, a * Math.sin(ph)]; S.fR = [2, a * Math.sin(ph + Math.PI)]; },
        aL: armFn(-1), aR: armFn(1),
      },
      ev: [...cnt.map((c, i) => ({ t: c, type: 'sparks', x: (inf) => (i < 4 ? inf.L : inf.R).x, y: (inf) => (i < 4 ? inf.L : inf.R).y - 34, spread: 46, n: 3, d: 0.5, seed: i * 3 + 1 })),
        { t: 3.15, type: 'bang', x: (i) => i.top[0] + 78, y: (i) => i.top[1] + 46, txt: '?!', s: 0.7, d: 1 },
        { t: 3.9, type: 'drop', x: (i) => i.head[0] + 50, y: (i) => i.head[1] - 40, d: 1, s: 0.85 }],
      dom: { '.big': { origin: '50% 100%', f: (t) => ({ sy: 1 - 0.035 * wob(t - 3.85, 16, 6), sx: 1 + 0.02 * wob(t - 3.85, 16, 6) }) } },
    };
  };

  // ===================================================================== A05  10.8 g: salts the "g", hides the shaker, blows it away
  SC.A05 = (R) => {
    const FL = floorOf(R), X = 935, HX = 812, GT = 370, HY = 262;
    const rot = (t) => K(t, [[0, 0], [0.45, 0], [0.85, Math.PI], [2.25, Math.PI], [2.55, 0.25], [3.55, 0.25], [3.75, 0], [6, 0]]) + 0.28 * Math.sin((t - 0.9) * 31) * bump(t, 0.9, 2.2);
    const shake = (t) => 12 * Math.sin((t - 0.9) * 32) * (t > 0.9 && t < 2.2 ? 1 : 0);
    const prop = (c, H, a, s) => fx.shaker(c, H[0], H[1] - 4, rot(now()), 0.9);
    const grains = []; for (let i = 0; i < 24; i++) { const te = 0.92 + i * 0.054, x0 = HX + (((i * 37) % 11) - 5) * 2.2, y0 = HY + shake(te) + 41; grains.push({ te, x0, y0, tl: te + Math.sqrt(2 * (GT - 6 - y0) / 2000) }); }
    const heapN = (t) => grains.filter((g) => g.tl <= t).length;
    const hold = rs(0, -6, 'grab', { prop });
    return {
      T: 6, base: { x: X, y: FL, sc: 0.48 }, blinks: [4.9], still: 2.0,
      k: {
        yaw: [[0, -0.5], [2.3, -0.5], [2.45, 0], [3.5, 0], [3.65, -0.55], [4.5, -0.55], [4.8, -0.5], [6, -0.5]],
        lean: [[0, 0], [3.6, 0], [3.8, -0.14], [4.4, -0.14], [4.6, 0], [6, 0]],
        eyes: [[0, 'norm'], [2.28, 'norm'], [2.3, 'wide'], [2.75, 'wide'], [2.8, 'norm'], [6, 'norm']],
        lid: [[0, 0.25], [2.2, 0.25], [2.3, 0], [2.8, 0], [2.85, 0.2], [3.5, 0.2], [3.6, 0], [5, 0], [5.6, 0.25], [6, 0.25]],
        look: [[0, [0, 0]], [2.75, [0, 0]], [2.85, [0.65, -0.75]], [3.5, [0.65, -0.75]], [3.6, [0, 0]], [6, [0, 0]]],
        lookAt: (t) => (t > 0.4 && t < 2.3 ? [HX, 330] : t > 3.6 && t < 4.5 ? [HX, GT] : null),
        mouth: [[0, M(0, 0.75)], [0.9, M(0.3, 0.9)], [2.2, M(0.3, 0.9)], [2.32, M(0, 0, 0.85)], [2.7, M(0, 0, 0.85)], [2.85, M(0, 0, 0.25)], [3.5, M(0, 0, 0.25)], [3.7, M(0, 0, 1)], [4.4, M(0, 0, 1)], [4.6, M(0, 0.75)], [6, M(0, 0.75)]],
        brow: [[0, 0], [2.28, 0], [2.32, 1], [2.75, 1], [2.85, 0.6], [3.5, 0.6], [3.6, 0], [6, 0]],
        tilt: (t) => 0.08 * Math.sin((t - 2.85) * 9) * bump(t, 2.85, 3.5),
        hop: [[0, 0], [2.28, 0], [2.4, 22, 'out'], [2.55, 0, 'in'], [6, 0]],
        aL: [[0, hold], [0.45, hold], [0.85, at(HX, HY, 'grab', { len: 2.6, behind: false, prop })], [2.25, at(HX, HY, 'grab', { len: 2.6, behind: false, prop })],
          [2.6, sh(26, 70, 'grab', { behind: true, prop })], [3.55, sh(26, 70, 'grab', { behind: true, prop })], [3.75, hold], [6, hold]],
        aR: [[0, null], [3.6, null], [3.8, sh(40, -30, 'open', { rot: -1.2 })], [4.4, sh(40, -30, 'open', { rot: -1.2 })], [4.6, null], [6, null]],
        arms: (t, S) => { if (S.aL) S.aL.y += shake(t); },
      },
      post: (ctx, t) => {
        for (const g of grains) if (t > g.te && t < g.tl) { const u = t - g.te; fx.grain(ctx, g.x0 + Math.sin(g.te * 50) * 6 * u, g.y0 + 1000 * u * u, 4); }
        const n = heapN(Math.min(t, 3.82));
        if (n > 0 && t < 3.86) {
          const w = 18 + n * 2.1, h = 3 + n * 1.15;
          ctx.beginPath(); ctx.moveTo(HX - w, GT + 2); ctx.quadraticCurveTo(HX - w * 0.35, GT - h * 1.5, HX, GT - h); ctx.quadraticCurveTo(HX + w * 0.35, GT - h * 1.5, HX + w, GT + 2); ctx.closePath();
          ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke();
          for (let i = 0; i < Math.min(n, 9); i++) fx.grain(ctx, HX - w * 0.7 + ((i * 53) % 100) / 100 * w * 1.4, GT - 2 - ((i * 29) % 7) / 7 * h * 0.6, 2.5);
        }
        if (t >= 3.82 && t < 4.7) { const u = t - 3.82, nn = heapN(3.82);
          for (let i = 0; i < nn; i++) { const vx = -(260 + ((i * 71) % 100) * 3.4), vy = -60 - ((i * 43) % 100) * 1.8; ctx.globalAlpha = clamp(1 - u / 0.85);
            fx.grain(ctx, HX + ((i * 31) % 40) - 20 + vx * u, GT - 6 + vy * u + 500 * u * u, 4); } ctx.globalAlpha = 1; }
      },
      ev: [{ t: 2.3, type: 'bang', x: (i) => i.top[0] + 60, y: (i) => i.top[1] + 40, d: 0.9, s: 0.8 }, { t: 2.3, type: 'burst', x: (i) => i.head[0], y: (i) => i.head[1], r0: 60, r1: 110, n: 8, d: 0.45 },
        { t: 3.78, type: 'speed', x: HX + 70, y: GT - 30, dir: -1, d: 0.5, len: 70 }, { t: 4.05, type: 'speed', x: HX + 60, y: GT - 20, dir: -1, d: 0.5, len: 70 }],
    };
  };

  // ===================================================================== A06  1.89M: hat off, then good news on the next slide
  SC.A06 = (R) => {
    const FL = floorOf(R), X = 937, AP = arrowAt(R), NUM = [560, 460];
    const hatProp = (c, H, a, s) => { const t = now(); if (t > 0.86 && t < 3.16) SIBI.drawHat(c, H[0] + 4 * s, H[1] + 22 * s, s * 0.95, 0, 0); };
    const grabHat = hd(4, -158, 'grab', { rot: -1.4 }), grabHatP = hd(4, -158, 'grab', { rot: -1.4, prop: hatProp }), chest = sh(-18, 74, 'grab', { rot: 1.25, prop: hatProp, behind: false });
    const point = sh(100, -26, 'point', { len: 1.25, behind: false, rot: 0 });
    return {
      T: 6, base: { x: X, y: FL, sc: 0.48 }, blinks: [0.35, 4.9], still: 4.0,
      k: {
        hat: [[0, 1], [0.85, 1], [0.87, 0], [3.15, 0], [3.17, 1], [6, 1]],
        yaw: [[0, -0.35], [2.45, -0.35], [2.7, 0], [3.4, 0], [3.55, 0.25], [4.6, 0.25], [5.3, -0.35], [6, -0.35]],
        tilt: [[0, 0], [0.9, 0], [1.3, -0.2], [2.4, -0.2], [2.6, 0], [6, 0]],
        eyes: [[0, 'norm'], [1.05, 'norm'], [1.1, 'closed'], [2.45, 'closed'], [2.5, 'wide'], [2.85, 'wide'], [2.9, 'norm'], [6, 'norm']],
        lid: [[0, 0.32], [1.05, 0.32], [1.1, 0], [5.4, 0], [5.8, 0.32], [6, 0.32]],
        lidT: [[0, 0.7], [2.5, 0.7], [2.55, 0], [5.4, 0], [5.8, 0.7], [6, 0.7]],
        browT: [[0, 0.9], [2.45, 0.9], [2.55, 0], [5.4, 0], [5.8, 0.9], [6, 0.9]],
        brow: [[0, 0], [2.45, 0], [2.55, 0.8], [3.2, 0.5], [5.4, 0.3], [5.8, 0], [6, 0]],
        mouth: [[0, M(0, -0.35)], [2.45, M(0, -0.35)], [2.6, M(0.55, 1)], [3.4, M(0.4, 0.9)], [4.6, M(0.45, 0.9)], [5.3, M(0, -0.35)], [6, M(0, -0.35)]],
        lookAt: [[0, NUM], [2.45, NUM], [2.5, null], [3.5, null], [3.55, AP], [4.6, AP], [4.65, null], [5.3, null], [5.35, NUM], [6, NUM]],
        hop: [[0, 0], [2.5, 0], [2.65, 26, 'out'], [2.8, 0, 'in'], [6, 0]],
        aR: [[0, null], [0.4, null], [0.78, grabHat], [0.9, grabHatP], [1.35, chest], [2.6, chest], [2.95, grabHatP], [3.12, grabHatP], [3.35, null], [3.45, null],
          [3.78, point], [4.45, point], [4.78, null, 'back'], [6, null]],
        arms: (t, S) => { if (S.aR) S.aR.x += 12 * (bump(t, 3.92, 4.05) + bump(t, 4.2, 4.33)); },
      },
      ev: [{ t: 3.95, type: 'speed', x: (i) => i.R.x + 40, y: (i) => i.R.y - 4, dir: 1, d: 0.45, len: 50 }, { t: 2.55, type: 'sparks', x: (i) => i.head[0], y: (i) => i.head[1] - 30, spread: 120, n: 6, d: 0.8, seed: 4 },
        { t: 3.98, type: 'ripple', x: AP[0], y: AP[1], r: 50, d: 0.5 }, { t: 4.27, type: 'ripple', x: AP[0], y: AP[1], r: 50, d: 0.5 }],
      dom: { '.foot .a': (t) => ({ tx: 15 * (bump(t, 3.98, 4.18) + bump(t, 4.27, 4.47)) }) },
    };
  };

  // ===================================================================== A07  the fix: sniffs both dishes, taps them, thumbs up
  SC.A07 = (R) => {
    const X = 540, Y = 752;
    return {
      T: 6, base: { x: X, y: Y, sc: 0.62 }, blinks: [0.25, 5.5], still: 3.7,
      pre: (ctx, t) => { fx.steam(ctx, 300, 470, t, 150, 0.7, 0); fx.steam(ctx, 790, 470, t, 150, 0.7, 0.45); },
      k: {
        yaw: [[0, 0], [0.35, 0], [0.6, -0.7], [1.55, -0.7], [1.8, 0.7], [2.95, 0.7], [3.2, 0], [6, 0]],
        lean: [[0, 0], [0.35, 0], [0.65, -0.2], [1.3, -0.2], [1.55, 0], [1.8, 0.2], [2.6, 0.2], [2.95, 0], [6, 0]],
        hop: [[0, 0], [0.6, 0], [0.85, 22, 'sine'], [1.2, 22], [1.4, 0, 'sine'], [2.0, 0], [2.2, 22, 'sine'], [2.55, 22], [2.75, 0, 'sine'], [3.25, 0], [3.42, 36, 'out'], [3.6, 0, 'in'], [6, 0]],
        sq: (t) => 1 - 0.16 * land(t - 3.6),
        eyes: [[0, 'norm'], [0.6, 'norm'], [0.65, 'closed'], [1.35, 'closed'], [1.4, 'norm'], [2.0, 'norm'], [2.05, 'closed'], [2.7, 'closed'], [2.75, 'norm'], [3.2, 'norm'], [3.25, 'happy'], [4.6, 'happy'], [4.65, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.6)], [0.6, M(0, 0.9)], [1.4, M(0, 0.9)], [1.5, M(0, 0.6)], [2.0, M(0, 0.9)], [2.75, M(0, 0.9)], [3.2, M(0.7, 1)], [4.6, M(0.7, 1)], [4.9, M(0, 0.6)], [6, M(0, 0.6)]],
        brow: [[0, 0.2], [0.6, 0.6], [2.75, 0.6], [3.2, 0.5], [6, 0.2]],
        lookAt: [[0, null], [1.38, null], [1.4, [400, 600]], [1.65, [400, 600]], [1.68, null], [2.8, null], [2.82, [680, 600]], [3.1, [680, 600]], [3.12, null], [6, null]],
        aL: [[0, null], [1.2, null], [1.45, at(400, 600, 'point', { len: 1.6, behind: false })], [1.6, at(400, 600, 'point', { len: 1.6, behind: false })], [1.75, null], [3.2, null], [3.4, sh(-75, -70, 'thumb')], [4.5, sh(-75, -70, 'thumb')], [4.8, null], [6, null]],
        aR: [[0, null], [2.6, null], [2.85, at(680, 600, 'point', { len: 1.6, behind: false })], [3.0, at(680, 600, 'point', { len: 1.6, behind: false })], [3.15, null], [3.2, null], [3.4, sh(75, -70, 'thumb')], [4.5, sh(75, -70, 'thumb')], [4.8, null], [6, null]],
      },
      ev: [{ t: 0.85, type: 'heart', x: (i) => i.head[0] - 40, y: (i) => i.head[1] - 60, d: 1.2 }, { t: 1.1, type: 'heart', x: (i) => i.head[0] - 70, y: (i) => i.head[1] - 30, d: 1.2, s: 0.8 },
        { t: 2.2, type: 'heart', x: (i) => i.head[0] + 40, y: (i) => i.head[1] - 60, d: 1.2 }, { t: 2.45, type: 'heart', x: (i) => i.head[0] + 70, y: (i) => i.head[1] - 30, d: 1.2, s: 0.8 },
        { t: 1.5, type: 'ripple', x: 400, y: 600, r: 60 }, { t: 2.9, type: 'ripple', x: 680, y: 600, r: 60 },
        { t: 3.38, type: 'sparks', x: X, y: 520, spread: 170, n: 7, d: 0.9, seed: 6 }],
      dom: { '.ph@0': { origin: '50% 50%', f: (t) => ({ s: 1 + 0.03 * wob(t - 1.5, 16, 5) }) }, '.ph@1': { origin: '50% 50%', f: (t) => ({ s: 1 + 0.03 * wob(t - 2.9, 16, 5) }) } },
    };
  };

  // ===================================================================== A08  the book: knock knock, ta-da, hug
  SC.A08 = (R) => {
    const bk = R.rect('.book'), KN = at(bk[0] + bk[2] - 8, bk[1] + 270, 'fist', { len: 1.4, behind: false }), C = [bk[0] + bk[2] / 2, bk[1] + bk[3] / 2];
    const present = sh(-96, -30, 'open', { rot: -2.95 }), hugH = at(bk[0] + bk[2] - 2, bk[1] + 228, 'open', { rot: -2.2, behind: false });
    return {
      T: 6, base: { y: 745, sc: 0.55 }, blinks: [0.2, 5.6], still: 2.2,
      k: {
        x: [[0, 790], [3.1, 790], [3.5, 742], [4.6, 742], [5.1, 790], [6, 790]],
        yaw: [[0, -0.3], [0.4, -0.5], [1.4, -0.5], [1.6, 0.05], [3.0, 0.05], [3.15, -0.5], [4.7, -0.5], [5.3, -0.3], [6, -0.3]],
        lean: [[0, 0], [3.1, 0], [3.5, -0.16], [4.6, -0.16], [4.9, 0], [6, 0]],
        tilt: [[0, 0], [3.4, 0], [3.6, -0.15], [4.6, -0.15], [4.9, 0], [6, 0]],
        hop: [[0, 0], [1.45, 0], [1.6, 32, 'out'], [1.78, 0, 'in'], [6, 0]],
        sq: (t) => 1 - 0.16 * land(t - 1.78),
        eyes: [[0, 'norm'], [1.48, 'norm'], [1.5, 'star'], [2.9, 'star'], [2.95, 'norm'], [3.45, 'norm'], [3.5, 'closed'], [4.6, 'closed'], [4.65, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.5)], [1.4, M(0, 0.5)], [1.55, M(0.65, 1)], [2.9, M(0.65, 1)], [3.2, M(0, 0.7)], [3.5, M(0, 0.95)], [4.6, M(0, 0.95)], [5.0, M(0, 0.5)], [6, M(0, 0.5)]],
        brow: [[0, 0.1], [0.5, 0.3], [1.5, 0.8], [2.9, 0.8], [3.2, 0.2], [6, 0.1]],
        lookAt: [[0, null], [0.4, null], [0.42, [KN.x, KN.y]], [1.3, [KN.x, KN.y]], [1.32, null], [6, null]],
        aL: [[0, null], [0.45, null], [0.7, KN], [1.2, KN], [1.4, null], [1.6, present], [2.9, present], [3.1, null], [3.5, hugH], [4.6, hugH], [4.9, null], [6, null]],
        aR: [[0, null], [1.45, null], [1.62, sh(60, -40, 'open', { rot: -0.6 })], [2.9, sh(60, -40, 'open', { rot: -0.6 })], [3.1, null], [6, null]],
        arms: (t, S) => { if (S.aL) S.aL.x -= 12 * (bump(t, 0.78, 0.9) + bump(t, 0.98, 1.1)); if (S.aR && t > 1.6 && t < 2.9) S.aR.rot = -0.6 + 0.35 * Math.sin((t - 1.6) * 18); },
      },
      ev: [{ t: 0.84, type: 'ripple', x: KN.x - 6, y: KN.y, r: 42, d: 0.45 }, { t: 1.04, type: 'ripple', x: KN.x - 6, y: KN.y, r: 42, d: 0.45 },
        { t: 1.4, type: 'sparks', x: C[0], y: C[1], spread: 250, n: 8, d: 1.0, seed: 3 },
        { t: 3.7, type: 'heart', x: (i) => i.head[0] - 30, y: (i) => i.head[1] - 70, d: 1.2 }, { t: 4.0, type: 'heart', x: (i) => i.head[0] + 10, y: (i) => i.head[1] - 80, d: 1.2, s: 0.8 }],
      dom: { '.book': { origin: '50% 100%', f: (t) => ({ r: 0.9 * (wob(t - 0.84, 18, 6) + wob(t - 1.04, 18, 6)), s: 1 + 0.03 * wob(t - 1.45, 14, 5) }) } },
    };
  };

  // ===================================================================== A09  save: pulls the bookmark, taps SAVE, waves
  SC.A09 = (R) => {
    const mk = R.rect('.mark'), TT = [mk[0] + mk[2] - 7, mk[1] + mk[3] - 7], SV = [mk[0] + mk[2] / 2, mk[1] + 120];
    const grip = at(TT[0], TT[1], 'grab', { rot: 1.57, len: 1.2, behind: false }), pulled = at(TT[0] + 14, TT[1] + 62, 'grab', { rot: 1.57, len: 1.2, behind: false });
    const pull = (t) => K(t, [[0, 0], [0.35, 0], [0.85, 1], [0.95, 1], [0.96, 0, 'lin'], [5.75, 0], [6, 0]]);
    return {
      T: 6, base: { y: 750, sc: 0.55 }, blinks: [1.9, 5.3], still: 3.2,
      k: {
        x: [[0, 762], [0.9, 762], [1.08, 795, 'out'], [1.5, 795], [1.9, 762], [6, 762]],
        yaw: [[0, -0.45], [1.5, -0.45], [1.7, -0.2], [2.3, -0.2], [2.6, 0], [5.5, 0], [5.8, -0.45], [6, -0.45]],
        lean: [[0, 0], [0.35, 0], [0.85, 0.22], [0.95, 0.22], [1.06, 0.34, 'out'], [1.5, 0, 'spr'], [6, 0]],
        eyes: [[0, 'norm'], [0.35, 'norm'], [0.38, 'squeeze'], [0.95, 'squeeze'], [0.98, 'wide'], [1.5, 'wide'], [1.55, 'norm'], [2.75, 'norm'], [2.8, 'star'], [3.9, 'star'], [4.15, 'happy'], [5.4, 'happy'], [5.45, 'norm'], [6, 'norm']],
        lid: [[0, 0.2], [0.3, 0.2], [0.35, 0], [5.6, 0], [6, 0.2]],
        mouth: [[0, M(0, 0.7)], [0.35, M(0.3, -0.3)], [0.95, M(0.3, -0.3)], [1.0, M(0, 0, 0.8)], [1.5, M(0, 0, 0.8)], [1.6, M(0, 0.7)], [2.8, M(0.6, 1)], [5.4, M(0.6, 1)], [5.7, M(0, 0.7)], [6, M(0, 0.7)]],
        brow: [[0, 0.2], [0.35, -0.3], [0.95, -0.3], [1.0, 1], [1.5, 1], [1.7, 0.3], [6, 0.2]],
        lookAt: [[0, null], [1.6, null], [1.62, SV], [2.2, SV], [2.22, null], [6, null]],
        aL: [[0, grip], [0.35, grip], [0.85, pulled], [0.95, pulled], [1.05, null, 'out'], [1.6, null], [1.85, at(SV[0], SV[1], 'point', { len: 2.1, behind: false })], [2.1, at(SV[0], SV[1], 'point', { len: 2.1, behind: false })], [2.3, null],
          [2.6, null], [2.8, sh(-40, -125, 'point')], [3.9, sh(-40, -125, 'point')], [4.1, null], [5.6, null], [5.9, grip], [6, grip]],
        aR: [[0, null], [3.95, null], [4.2, sh(72, -110, 'wave')], [5.3, sh(72, -110, 'wave')], [5.5, null], [6, null]],
        arms: (t, S) => { if (S.aL && t > 2.8 && t < 3.9) S.aL.y += 16 * (bump(t, 3.0, 3.18) + bump(t, 3.38, 3.56)); if (S.aR && t > 4.2 && t < 5.3) S.aR.rot = -1.25 + 0.5 * Math.sin((t - 4.2) * 14); },
      },
      ev: [{ t: 1.0, type: 'sparks', x: SV[0], y: SV[1] + 40, spread: 170, n: 6, d: 0.9, seed: 7 }, { t: 2.0, type: 'ripple', x: SV[0], y: SV[1], r: 70 },
        { t: 3.12, type: 'ripple', x: (i) => i.L.x, y: (i) => i.L.y - 22, r: 46, d: 0.5 }, { t: 3.5, type: 'ripple', x: (i) => i.L.x, y: (i) => i.L.y - 22, r: 46, d: 0.5 },
        { t: 4.2, type: 'sparks', x: (i) => i.head[0], y: (i) => i.head[1] - 60, spread: 120, n: 5, d: 0.8, seed: 2 }],
      dom: { '.mark': { origin: '50% 0%', f: (t) => { const p = pull(t), sp = t > 0.95 ? 26 * wob(t - 0.95, 15, 4.5) : 0;
        return { ty: p * 34 - sp, sy: 1 + p * 0.08 - sp * 0.002, s: 1 + 0.07 * wob(t - 2.0, 16, 5) + 0.04 * wob(t - 3.12, 16, 6) + 0.04 * wob(t - 3.5, 16, 6) }; } } },
    };
  };

  // ===================================================================== B01  cover: peeks from behind the book
  SC.B01 = (R) => {
    const bk = R.rect('.book'), edge = bk[0] + bk[2], GRIP = at(edge + 3, bk[1] + 265, 'grab', { rot: Math.PI, behind: false }), PG = [edge + 80, bk[1] + 230];
    return {
      T: 6, base: { y: 1192, sc: 0.56 }, blinks: [2.0, 4.7], still: 0.9,
      clip: (ctx) => { ctx.rect(0, 0, 1080, 1350); ctx.rect(bk[0], bk[1], bk[2], bk[3]); },
      k: {
        x: [[0, 690], [1.4, 690], [2.2, 850], [4.4, 850], [5.3, 690], [6, 690]],
        lean: [[0, 0.36], [1.3, 0.36], [1.6, 0], [4.6, 0], [5.3, 0.36], [6, 0.36]],
        yaw: [[0, 0.25], [1.35, 0.25], [1.5, 0.55], [2.2, 0.55], [2.45, -0.1], [3.45, -0.1], [3.6, -0.5], [4.35, -0.5], [4.5, -0.65], [5.25, -0.65], [5.5, 0.25], [6, 0.25]],
        tilt: [[0, 0.15], [1.3, 0.15], [1.6, 0], [5.2, 0], [5.6, 0.15], [6, 0.15]],
        eyes: [[0, 'norm'], [0.48, 'norm'], [0.5, 'happy'], [1.25, 'happy'], [1.3, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.7)], [0.5, M(0.6, 1)], [1.25, M(0.6, 1)], [1.4, M(0, 0.7)], [2.45, M(0.4, 0.85)], [3.4, M(0.4, 0.85)], [3.6, M(0, 0.6)], [6, M(0, 0.7)]],
        brow: [[0, 0.3], [2.4, 0.3], [2.6, 0.8], [3.4, 0.8], [3.6, 0.3], [6, 0.3]],
        lookAt: [[0, null], [2.45, null], [2.47, [600, 380]], [3.4, [600, 380]], [3.42, PG], [4.3, PG], [4.32, null], [6, null]],
        aR: [[0, GRIP], [0.3, GRIP], [0.5, sh(75, -110, 'wave')], [1.2, sh(75, -110, 'wave')], [1.4, null], [3.45, null], [3.65, at(PG[0], PG[1], 'fist', { len: 1.5, behind: false })], [4.25, at(PG[0], PG[1], 'fist', { len: 1.5, behind: false })],
          [4.45, null], [5.25, null], [5.6, GRIP], [6, GRIP]],
        aL: [[0, null], [2.4, null], [2.6, sh(-70, -140, 'point')], [3.4, sh(-70, -140, 'point')], [3.6, null], [6, null]],
        arms: (t, S) => { if (S.aR && t > 0.5 && t < 1.2) S.aR.rot = -1.35 + 0.5 * Math.sin((t - 0.5) * 15); if (S.aR) S.aR.x -= 12 * (bump(t, 3.8, 3.92) + bump(t, 4.0, 4.12)); },
      },
      ev: [{ t: 2.65, type: 'sparks', x: 860, y: 390, spread: 120, n: 6, d: 0.9, seed: 5 }, { t: 3.86, type: 'ripple', x: PG[0] - 8, y: PG[1], r: 40, d: 0.45 }, { t: 4.06, type: 'ripple', x: PG[0] - 8, y: PG[1], r: 40, d: 0.45 }],
      dom: { '.pg@1': { origin: '50% 100%', f: (t) => ({ r: 1.1 * (wob(t - 3.86, 18, 6) + wob(t - 4.06, 18, 6)) }) } },
    };
  };

  // ===================================================================== B02  two kitchens: hops tile to tile (with a flip)
  SC.B02 = (R) => {
    const Y = 438, hops = [[0.3, 0.9, 225, 540, 110, 0], [1.2, 1.85, 540, 855, 150, 1], [3.2, 3.8, 855, 540, 110, 0], [4.2, 4.8, 540, 225, 110, 0]];
    const tile = (i) => (t) => { const lands = hops.map((h) => h[1]).filter((_, k) => [4, 5, 4, 3][k] === i); const w = lands.reduce((a, l) => a + wob(t - l, 18, 6), 0); return { sy: 1 - 0.03 * w, sx: 1 + 0.015 * w }; };
    const hopNow = (t) => { for (const h of hops) if (t > h[0] - 0.2 && t < h[1] + 0.05) return h; return null; };
    return {
      T: 6, base: { y: Y, sc: 0.5 }, blinks: [2.4, 5.6], still: 2.5,
      k: {
        x: (t) => { let x = 225; for (const h of hops) { if (t >= h[1]) x = h[3]; else if (t > h[0]) return lerp(h[2], h[3], seg(t, h[0], h[1])); } return x; },
        hop: (t) => { for (const h of hops) if (t > h[0] && t < h[1]) { const p = seg(t, h[0], h[1]); return 4 * h[4] * p * (1 - p); } return 0; },
        sq: (t) => hops.reduce((a, h) => a * hopSq(t, h[0], h[1]), 1),
        spin: (t) => { const h = hops[1]; return t > h[0] && t < h[1] ? TAU * E.io(seg(t, h[0] + 0.05, h[1] - 0.08)) : 0; },
        yaw: [[0, 0.7], [1.85, 0.7], [2.05, 0], [3.0, 0], [3.15, -0.7], [4.85, -0.7], [5.2, 0.7], [6, 0.7]],
        eyes: [[0, 'norm'], [1.95, 'norm'], [2.0, 'happy'], [3.05, 'happy'], [3.1, 'norm'], [6, 'norm']],
        mouth: (t) => (hopNow(t) ? M(0.55, 1) : t > 2.0 && t < 3.05 ? M(0.7, 1) : M(0, 0.7)),
        brow: (t) => (hopNow(t) ? 0.8 : 0.2),
        aL: (t, S) => (hopNow(t) ? sh(-62, -70, 'open') : t > 2.05 && t < 3.0 ? sh(-30, 40, 'fist') : null),
        aR: (t, S) => (hopNow(t) ? sh(62, -70, 'open') : t > 2.05 && t < 3.0 ? sh(72, -78, 'thumb') : null),
      },
      ev: [...hops.map((h, k) => ({ t: h[1], type: 'sparks', x: h[3], y: Y - 10, spread: 70, n: 4, d: 0.6, seed: k + 1 })),
        { t: 2.15, type: 'sparks', x: (i) => i.R.x, y: (i) => i.R.y - 30, spread: 70, n: 4, d: 0.7, seed: 8 },
        { t: 1.3, type: 'speed', x: (i) => i.head[0], y: (i) => i.head[1], dir: 1, d: 0.45, len: 80 }],
      dom: { '.ph@3': { origin: '50% 0%', f: tile(3) }, '.ph@4': { origin: '50% 0%', f: tile(4) }, '.ph@5': { origin: '50% 0%', f: tile(5) } },
    };
  };

  // ===================================================================== B03  every step: taps the word, dives into a pot and stirs
  SC.B03 = (R) => {
    const em = R.word('h2', 'step'), TAP = [em[0] + em[2] * 0.45, em[1] + em[3] * 0.72], PX = 650, PY = 1250, PS = 0.85, IN = 1236, X0 = 880, Y0 = 1245;
    const aIn = [1.0, 1.6], aOut = [3.5, 4.1];
    const pos = (t) => {
      if (t < aIn[0]) return { x: X0, y: Y0, hop: K(t, [[0, 0], [0.35, 0], [0.62, 125, 'out'], [0.88, 0, 'in'], [6, 0]]) };
      if (t < aIn[1]) { const p = seg(t, aIn[0], aIn[1]); return { x: lerp(X0, PX, p), y: lerp(Y0, IN, p), hop: 4 * 170 * p * (1 - p) }; }
      if (t < aOut[0]) return { x: PX + 26 * Math.sin((t - 1.7) * 5.5) * bump(t, 1.6, 3.5), y: IN, hop: 0 };
      if (t < aOut[1]) { const p = seg(t, aOut[0], aOut[1]); return { x: lerp(PX, X0, p), y: lerp(IN, Y0, p), hop: 4 * 170 * p * (1 - p) }; }
      return { x: X0, y: Y0, hop: 0 };
    };
    return {
      T: 6, base: { sc: 0.45 }, blinks: [4.6], still: 2.4,
      pre: (ctx, t) => { fx.pot(ctx, PX, PY, PS, 'back'); fx.steam(ctx, PX, PY - 120, t, 130, 0.45 + 0.4 * bump(t, 1.6, 3.9), 0.2); },
      post: (ctx) => fx.pot(ctx, PX, PY, PS, 'front'),
      k: {
        x: (t) => pos(t).x, y: (t) => pos(t).y, hop: (t) => pos(t).hop,
        sq: (t) => hopSq(t, 0.35, 0.88) * hopSq(t, aIn[0], aIn[1]) * hopSq(t, aOut[0], aOut[1]),
        yaw: (t) => (t > 1.7 && t < 3.4 ? 0.2 + TAU * 2 * E.io(seg(t, 1.7, 3.4)) : K(t, [[0, -0.3], [0.95, -0.3], [1.1, -0.6], [1.65, -0.6], [1.7, 0.2], [3.4, 0.2], [3.55, 0.6], [4.1, 0.6], [4.4, -0.2], [5.4, -0.2], [6, -0.3]])),
        lean: (t) => 0.12 * Math.sin((t - 1.7) * 11) * bump(t, 1.7, 3.4),
        shadowOff: 0,
        eyes: [[0, 'norm'], [1.65, 'norm'], [1.7, 'happy'], [3.4, 'happy'], [3.45, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.6)], [0.4, M(0.4, 0.9)], [0.9, M(0, 0.6)], [1.7, M(0.7, 1)], [3.4, M(0.7, 1)], [3.6, M(0.4, 0.9)], [4.3, M(0, 0.7)], [6, M(0, 0.6)]],
        brow: [[0, 0.2], [0.4, 0.7], [0.95, 0.2], [6, 0.2]],
        lookAt: [[0, TAP], [0.9, TAP], [0.92, null], [4.3, null], [4.32, [540, 430]], [5.2, [540, 430]], [5.22, null], [5.8, null], [5.82, TAP], [6, TAP]],
        aR: [[0, null], [0.35, null], [0.6, at(TAP[0], TAP[1], 'point', { len: 1.8, behind: false })], [0.72, at(TAP[0], TAP[1], 'point', { len: 1.8, behind: false })], [0.9, null], [1.0, null],
          [1.2, sh(60, -80, 'open')], [3.6, sh(60, -80, 'open')], [4.1, null], [4.3, sh(25, -150, 'point')], [5.2, sh(25, -150, 'point')], [5.5, null], [6, null]],
        aL: [[0, null], [1.0, null], [1.2, sh(-60, -80, 'open')], [3.6, sh(-60, -80, 'open')], [4.1, null], [4.3, sh(-70, -60, 'thumb')], [5.2, sh(-70, -60, 'thumb')], [5.5, null], [6, null]],
      },
      shadow: true,
      ev: [{ t: 0.62, type: 'ripple', x: TAP[0], y: TAP[1], r: 60 }, { t: 0.64, type: 'sparks', x: TAP[0], y: TAP[1] - 20, spread: 110, n: 5, d: 0.8, seed: 3 },
        { t: 1.6, type: 'sparks', x: PX, y: PY - 120, spread: 140, n: 6, d: 0.8, seed: 6 }, { t: 4.1, type: 'sparks', x: X0, y: Y0 - 10, spread: 70, n: 4, d: 0.6, seed: 2 },
        { t: 4.45, type: 'sparks', x: 540, y: 430, spread: 300, n: 7, d: 0.9, seed: 9 }],
      dom: { '.vis img': { origin: '50% 50%', f: (t) => ({ s: 1 + 0.012 * wob(t - 4.45, 14, 5) }) } },
    };
  };

  // ===================================================================== B04  nutrition: a magnifying glass that really magnifies
  SC.B04 = (R) => {
    const img = document.querySelector('.vis img'), ir = R.rect('.vis img'), r = 66;
    const lens = (c, H, a, s) => {
      const kk = r + 40 * s, lx = H[0] + Math.cos(a) * kk, ly = H[1] + Math.sin(a) * kk;
      c.save(); c.beginPath(); c.arc(lx, ly, r - 5, 0, TAU); c.clip(); c.fillStyle = P.cream; c.fillRect(lx - r, ly - r, 2 * r, 2 * r);
      const z = 1.85, nw = img.naturalWidth, nh = img.naturalHeight, sw = (2 * r / z) * nw / ir[2], shh = (2 * r / z) * nh / ir[3];
      c.drawImage(img, (lx - ir[0]) / ir[2] * nw - sw / 2, (ly - ir[1]) / ir[3] * nh - shh / 2, sw, shh, lx - r, ly - r, 2 * r, 2 * r); c.restore();
      fx.glass(c, lx, ly, r, a + Math.PI, s / 0.55);
    };
    const L = (x, y, len) => at(x, y + r + 40 * 0.55, 'grab', { rot: -1.57, len, behind: false, prop: lens });
    const P1 = L(420, 300, 4.3), P2 = L(565, 430, 3.4), P3 = L(470, 612, 4), REST = rs(-30, -6, 'grab', { rot: -2.55, prop: lens });
    return {
      T: 6, base: { x: 905, y: 745, sc: 0.55 }, blinks: [0.2, 5.7], still: 2.0,
      k: {
        yaw: [[0, -0.45], [3.7, -0.45], [3.9, 0], [4.9, 0], [5.3, -0.45], [6, -0.45]],
        lean: [[0, 0], [0.4, 0], [0.9, -0.12], [3.3, -0.12], [3.7, 0], [6, 0]],
        tilt: (t) => 0.1 * Math.sin((t - 3.95) * 16) * bump(t, 3.95, 4.7),
        eyes: [[0, 'norm'], [0.95, 'norm'], [1.0, 'wide'], [3.3, 'wide'], [3.4, 'norm'], [3.85, 'norm'], [3.9, 'happy'], [4.8, 'happy'], [4.85, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.5)], [0.9, M(0, 0.5)], [1.0, M(0, 0, 0.55)], [3.3, M(0, 0, 0.55)], [3.5, M(0, 0.6)], [3.9, M(0.6, 1)], [4.8, M(0.6, 1)], [5.2, M(0, 0.5)], [6, M(0, 0.5)]],
        brow: [[0, 0.2], [0.9, 0.2], [1.0, 0.9], [3.3, 0.9], [3.5, 0.3], [6, 0.2]],
        lookAt: [[0, null], [0.4, null], [0.42, [420, 300]], [1.45, [420, 300]], [1.6, [565, 430]], [2.45, [565, 430]], [2.6, [470, 612]], [3.3, [470, 612]], [3.32, null], [6, null]],
        aL: [[0, REST], [0.4, REST], [0.9, P1], [1.4, P1], [1.8, P2], [2.4, P2], [2.8, P3], [3.3, P3], [3.75, REST], [6, REST]],
        aR: [[0, null], [3.75, null], [3.95, sh(70, -70, 'thumb')], [4.8, sh(70, -70, 'thumb')], [5.1, null], [6, null]],
      },
      ev: [{ t: 1.0, type: 'sparks', x: 420, y: 300, spread: 100, n: 5, d: 0.8, seed: 1 }, { t: 1.95, type: 'sparks', x: 565, y: 430, spread: 100, n: 5, d: 0.8, seed: 4 },
        { t: 2.9, type: 'sparks', x: 470, y: 612, spread: 100, n: 5, d: 0.8, seed: 7 }, { t: 3.98, type: 'sparks', x: (i) => i.R.x, y: (i) => i.R.y - 30, spread: 80, n: 4, d: 0.7, seed: 2 }],
    };
  };

  // ===================================================================== B05  budget: flips a coin, taps the swap, coin bonks the hat
  SC.B05 = (R) => {
    const X = 922, Y = 745, sc = 0.52, HAND = [X + 30, Y - 214 * sc - 30 * sc], TOPH = [X - 4, Y - 545 * sc], SWAP = [742, 600];
    const coinAt = (t) => {
      if (t > 0.5 && t < 1.5) { const u = t - 0.5; return [HAND[0] - 8 * u, HAND[1] - 1200 * u + 1200 * u * u]; }
      if (t > 3.6 && t < 4.6) { const u = t - 3.6, T1 = 1.0; const p = u / T1; return [lerp(HAND[0], TOPH[0], p), lerp(HAND[1], TOPH[1], p) - 4 * 330 * p * (1 - p) * 1.0 - (HAND[1] - TOPH[1]) * 0]; }
      if (t >= 4.6 && t < 5.1) { const u = (t - 4.6) / 0.5; return [lerp(TOPH[0], HAND[0], u), lerp(TOPH[1], HAND[1], u) - 4 * 90 * u * (1 - u)]; }
      return null;
    };
    const coinProp = (c, H, a, s) => { const t = now(); if (!coinAt(t)) fx.coin(c, H[0], H[1] - 20 * s, 21, 0.2); };
    const hold = sh(34, -30, 'fist', { prop: coinProp }), show = sh(55, -95, 'fist', { prop: coinProp }), tap = at(SWAP[0], SWAP[1], 'fist', { len: 2, behind: false, prop: coinProp });
    return {
      T: 6, base: { x: X, y: Y, sc }, blinks: [2.2, 5.6], still: 1.0,
      post: (ctx, t) => { const p = coinAt(t); if (p) fx.coin(ctx, p[0], p[1], 23, t * 24); },
      k: {
        yaw: [[0, -0.3], [2.3, -0.3], [2.45, -0.55], [3.3, -0.55], [3.5, -0.2], [6, -0.3]],
        lookAt: (t) => coinAt(t) || (t > 2.4 && t < 3.3 ? SWAP : null),
        hatLift: (t) => -14 * bump(t, 4.6, 4.75),
        sq: (t) => 1 - 0.1 * land(t - 4.6),
        eyes: [[0, 'norm'], [4.58, 'norm'], [4.6, 'squeeze'], [4.9, 'squeeze'], [4.92, 'wide'], [5.15, 'wide'], [5.2, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.6)], [0.5, M(0.35, 0.9)], [1.5, M(0.35, 0.9)], [1.6, M(0.6, 1)], [2.3, M(0.6, 1)], [2.5, M(0, 0.6)], [4.6, M(0.3, -0.3)], [4.9, M(0, 0, 0.6)], [5.3, M(0, 0.6)], [6, M(0, 0.6)]],
        brow: [[0, 0.2], [0.5, 0.7], [1.5, 0.7], [1.6, 0.3], [4.6, -0.3], [4.9, 1], [5.3, 0.2], [6, 0.2]],
        hop: [[0, 0], [1.45, 0], [1.58, 18, 'out'], [1.72, 0, 'in'], [6, 0]],
        aR: [[0, hold], [0.42, hold], [0.5, sh(34, -60, 'open')], [0.62, hold], [1.4, hold], [1.6, show], [2.3, show], [2.55, tap], [2.95, tap], [3.3, hold], [3.52, hold], [3.6, sh(34, -60, 'open')], [3.7, hold], [6, hold]],
        aL: [[0, null], [1.6, null], [1.75, sh(-50, 20, 'fist')], [2.3, sh(-50, 20, 'fist')], [2.45, null], [6, null]],
        arms: (t, S) => { if (S.aR) S.aR.x -= 10 * bump(t, 2.72, 2.84); },
      },
      ev: [{ t: 1.62, type: 'sparks', x: (i) => i.R.x, y: (i) => i.R.y - 30, spread: 70, n: 4, d: 0.7, seed: 3 }, { t: 2.78, type: 'ripple', x: SWAP[0] - 12, y: SWAP[1] - 10, r: 60 },
        { t: 2.8, type: 'sparks', x: SWAP[0] - 100, y: SWAP[1] - 30, spread: 130, n: 5, d: 0.8, seed: 6 }, { t: 4.6, type: 'sparks', x: TOPH[0], y: TOPH[1] - 10, spread: 70, n: 5, d: 0.7, seed: 1 }],
      dom: { '.vis img': { origin: '50% 75%', f: (t) => ({ s: 1 + 0.018 * wob(t - 2.78, 16, 5) }) } },
    };
  };

  // ===================================================================== B06  shopping: picks food off the guide pages into a basket
  const ITEMS = {
    egg: (c, x, y, s) => { c.beginPath(); c.ellipse(x, y, 13 * s, 17 * s, 0, 0, TAU); c.fillStyle = '#FFFBF0'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = P.ink; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(x - 4 * s, y - 6 * s, 3.5 * s, 5 * s, -0.4, 0, TAU); c.fill(); },
    loaf: (c, x, y, s) => { c.beginPath(); c.roundRect(x - 24 * s, y - 14 * s, 48 * s, 28 * s, 13 * s); c.fillStyle = P.gold; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = P.ink; c.stroke();
      c.strokeStyle = P.goldD; c.lineWidth = 3 * s; for (const k of [-10, 2, 14]) { c.beginPath(); c.moveTo(x + (k - 5) * s, y - 8 * s); c.lineTo(x + (k + 3) * s, y + 4 * s); c.stroke(); } },
    leaf: (c, x, y, s) => { c.beginPath(); c.moveTo(x - 20 * s, y + 12 * s); c.quadraticCurveTo(x - 18 * s, y - 18 * s, x + 20 * s, y - 14 * s); c.quadraticCurveTo(x + 14 * s, y + 16 * s, x - 20 * s, y + 12 * s); c.closePath();
      c.fillStyle = '#B9C8A8'; c.fill(); c.lineWidth = 4 * s; c.strokeStyle = P.ink; c.stroke(); c.beginPath(); c.moveTo(x - 18 * s, y + 10 * s); c.quadraticCurveTo(x, y - 2 * s, x + 16 * s, y - 12 * s); c.lineWidth = 2.5 * s; c.stroke(); },
  };
  SC.B06 = (R) => {
    const X = 540, Y = 752, sc = 0.5, picks = [{ k: 'egg', p: [330, 430], tp: 0.9, td: 1.45 }, { k: 'loaf', p: [770, 400], tp: 2.15, td: 2.7 }, { k: 'leaf', p: [300, 600], tp: 3.35, td: 3.9 }];
    let BK = [480, 700];
    const bs = 0.72;
    const basketProp = (c, H, a, s) => { BK = [H[0], H[1] + 86 * bs]; const t = now();
      picks.forEach((it, i) => { if (t > it.td && t < 5.25) ITEMS[it.k](c, H[0] - 22 + i * 22, H[1] + 86 * bs - 44 * bs, 0.85); });
      fx.basket(c, H[0], H[1] + 86 * bs, bs, 0); };
    const carry = (k) => (c, H, a, s) => ITEMS[k](c, H[0] + Math.cos(a) * 14, H[1] + Math.sin(a) * 14, 1);
    const holdB = at(X - 62, 690, 'grab', { rot: 1.57, prop: basketProp }), liftB = sh(-46, -60, 'grab', { rot: 1.57, prop: basketProp });
    const reach = (it) => at(it.p[0], it.p[1], 'grab', { len: 2.9, behind: false }), back = (it) => at(X - 70, 640, 'grab', { len: 1.2, behind: false, prop: carry(it.k) });
    const aR = []; aR.push([0, null]);
    for (const it of picks) { aR.push([it.tp - 0.5, null], [it.tp - 0.05, reach(it)], [it.tp + 0.05, Object.assign({}, reach(it), { prop: carry(it.k) })], [it.td - 0.05, back(it)], [it.td + 0.2, null]); }
    aR.push([6, null]);
    return {
      T: 6, base: { x: X, y: Y, sc }, blinks: [1.8, 4.6], still: 2.3,
      pre: (ctx, t, S) => { const bk = S.aL ? [S.aL.x, S.aL.y + 86 * bs] : BK;
        for (const it of picks) { const ph = t * TAU / 1.5 + it.tp, home = [it.p[0], it.p[1] - 4 * Math.sin(ph)], sz = 0.9 + 0.06 * Math.sin(ph * 2);
          if (t < it.tp - 0.05 || t >= 5.85) ITEMS[it.k](ctx, home[0], home[1], sz);
          if (t > 5.25 && t < 5.85) { const u = seg(t, 5.25, 5.85); ITEMS[it.k](ctx, lerp(bk[0], home[0], u), lerp(bk[1] - 40, home[1], u) - 140 * Math.sin(Math.PI * u), 0.9); } } },
      k: {
        yaw: [[0, 0], [0.4, -0.3], [1.5, -0.3], [1.7, 0.35], [2.8, 0.35], [3.0, -0.35], [4.0, -0.35], [4.2, 0], [6, 0]],
        lookAt: (t) => { for (const it of picks) if (t > it.tp - 0.5 && t < it.tp + 0.15) return it.p; return t > 4.2 && t < 5.2 ? null : null; },
        eyes: [[0, 'norm'], [4.15, 'norm'], [4.2, 'happy'], [5.2, 'happy'], [5.25, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.7)], [0.5, M(0.3, 0.9)], [4.2, M(0.7, 1)], [5.2, M(0.7, 1)], [5.5, M(0, 0.7)], [6, M(0, 0.7)]],
        brow: [[0, 0.2], [0.5, 0.5], [4.0, 0.5], [6, 0.2]],
        hop: [[0, 0], [4.2, 0], [4.35, 30, 'out'], [4.5, 0, 'in'], [4.65, 24, 'out'], [4.8, 0, 'in'], [5.25, 0], [5.32, 16, 'out'], [5.45, 0, 'in'], [6, 0]],
        sq: (t) => 1 - 0.12 * land(t - 4.5) - 0.12 * land(t - 4.8),
        aL: [[0, holdB], [4.1, holdB], [4.3, liftB], [5.2, liftB], [5.35, sh(-46, -90, 'grab', { rot: 1.57, prop: basketProp })], [5.6, holdB], [6, holdB]],
        aR,
      },
      ev: [...picks.map((it, i) => ({ t: it.tp, type: 'ripple', x: it.p[0], y: it.p[1], r: 50, d: 0.5 })), ...picks.map((it, i) => ({ t: it.td, type: 'sparks', x: (inf) => inf.L.x, y: (inf) => inf.L.y + 86 * bs - 40, spread: 60, n: 3, d: 0.5, seed: i + 2 })),
        { t: 4.3, type: 'sparks', x: (i) => i.L.x, y: (i) => i.L.y + 20, spread: 120, n: 6, d: 0.9, seed: 5 }, ...picks.map((it, i) => ({ t: 5.83, type: 'sparks', x: it.p[0], y: it.p[1], spread: 50, n: 3, d: 0.5, seed: i + 7 }))],
      dom: { '.pg@0': { origin: '50% 50%', f: (t) => ({ r: 0.8 * (wob(t - 0.9, 16, 6) + wob(t - 3.35, 16, 6)) }) }, '.pg@1': { origin: '50% 50%', f: (t) => ({ r: 0.8 * wob(t - 2.15, 16, 6) }) } },
    };
  };

  // ===================================================================== B07  meal plans: ticks the week off, then erases it
  SC.B07 = (R) => {
    const X = 968, Y = 758, sc = 0.48, CK = [[905, 300], [905, 385], [905, 470]], s = 1.0, d0 = [0.95, 1.45, 1.95], dur = 0.35, er = [4.0, 4.4, 4.8];
    const pts = [[-22, 0], [-6, 16], [26, -20]], L1 = Math.hypot(16, 16), L2 = Math.hypot(32, 36);
    const tipOn = (c, p) => { const d = p * (L1 + L2); if (d < L1) { const q = d / L1; return [c[0] + lerp(-22, -6, q) * s, c[1] + lerp(0, 16, q) * s]; } const q = (d - L1) / L2; return [c[0] + lerp(-6, 26, q) * s, c[1] + lerp(16, -20, q) * s]; };
    const ROT = Math.atan2(-30, -40), OFF = [40, 30];
    const pencil = (c, H, a, s2) => { const t = now(), u = [Math.cos(a), Math.sin(a)];
      if (t > 3.9 && t < 5.3) { const Ep = [H[0] + u[0] * 45, H[1] + u[1] * 45]; fx.pencil(c, Ep[0] - u[0] * 176 * 0.8, Ep[1] - u[1] * 176 * 0.8, a, 0.8); }
      else fx.pencil(c, H[0] + u[0] * 50, H[1] + u[1] * 50, a + Math.PI, 0.8); };
    const rest = sh(-36, 30, 'grab', { rot: ROT, prop: pencil });
    const aLf = (t, S) => {
      for (let i = 0; i < 3; i++) { if (t >= d0[i] && t <= d0[i] + dur) { const tp = tipOn(CK[i], seg(t, d0[i], d0[i] + dur)); return { x: tp[0] + OFF[0], y: tp[1] + OFF[1], pose: 'grab', rot: ROT, len: 3.4, behind: false, prop: pencil }; } }
      const startOf = (i) => { const tp = tipOn(CK[i], 0); return at(tp[0] + OFF[0], tp[1] + OFF[1], 'grab', { rot: ROT, len: 3.4, behind: false, prop: pencil }); };
      const endOf = (i) => { const tp = tipOn(CK[i], 1); return at(tp[0] + OFF[0], tp[1] + OFF[1], 'grab', { rot: ROT, len: 3.4, behind: false, prop: pencil }); };
      const scrub = (i) => at(CK[i][0] + OFF[0] + 14 * Math.sin(t * 40), CK[i][1] + OFF[1] - 6, 'grab', { rot: Math.PI + ROT, len: 3.4, behind: false, prop: pencil });
      if (t < 0.45) return rest; if (t < d0[0]) return blend(S, -1, rest, startOf(0), E.io(seg(t, 0.45, d0[0])));
      if (t < d0[1]) return blend(S, -1, endOf(0), startOf(1), E.io(seg(t, d0[0] + dur, d0[1])));
      if (t < d0[2]) return blend(S, -1, endOf(1), startOf(2), E.io(seg(t, d0[1] + dur, d0[2])));
      if (t < 2.75) return blend(S, -1, endOf(2), rest, E.io(seg(t, d0[2] + dur, 2.75)));
      if (t < 3.7) return blend(S, -1, rest, sh(-60, -120, 'grab', { rot: -1.9, prop: pencil }), E.out(seg(t, 2.75, 3.0)));
      if (t < 4.0) return blend(S, -1, sh(-60, -120, 'grab', { rot: -1.9, prop: pencil }), scrub(0), E.io(seg(t, 3.7, 4.0)));
      for (let i = 0; i < 3; i++) if (t < er[i] + 0.4) return i === 0 || t > er[i] ? scrub(i) : scrub(i);
      return blend(S, -1, scrub(2), rest, E.io(seg(t, 5.2, 5.6)));
    };
    return {
      T: 6, base: { x: X, y: Y, sc, legs: 'sit', walk: false }, blinks: [0.3, 5.7], still: 1.6,
      pre: (ctx, t) => { for (let i = 0; i < 3; i++) { const p = seg(t, d0[i], d0[i] + dur), a = 1 - seg(t, er[i], er[i] + 0.4); if (p > 0 && a > 0) { ctx.globalAlpha = a; fx.check(ctx, CK[i][0], CK[i][1], s, p); ctx.globalAlpha = 1; } } },
      k: {
        yaw: [[0, -0.3], [2.75, -0.3], [2.9, 0], [3.7, 0], [3.85, -0.35], [5.3, -0.35], [5.6, -0.3], [6, -0.3]],
        lookAt: (t) => { for (let i = 0; i < 3; i++) if (t > d0[i] - 0.3 && t < d0[i] + dur + 0.1) return CK[i]; for (let i = 0; i < 3; i++) if (t > er[i] - 0.1 && t < er[i] + 0.4) return CK[i]; return null; },
        eyes: [[0, 'norm'], [2.85, 'norm'], [2.9, 'happy'], [3.7, 'happy'], [3.75, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.6)], [0.9, M(0, 0.3)], [2.4, M(0, 0.3)], [2.9, M(0.7, 1)], [3.7, M(0.7, 1)], [3.9, M(0, 0.4)], [5.3, M(0, 0.4)], [5.6, M(0, 0.6)], [6, M(0, 0.6)]],
        brow: [[0, 0.2], [0.9, 0.5], [2.5, 0.5], [2.9, 0.9], [3.7, 0.9], [3.9, 0.3], [6, 0.2]],
        lean: [[0, 0], [0.5, -0.08], [2.4, -0.08], [2.75, 0], [6, 0]],
        fn: (t, S) => { const fast = bump(t, 2.8, 3.75), per = 1.5, a = 8 + 8 * fast, ph = t * TAU / per + fast * Math.sin(t * TAU / 0.375) * 2; S.fL = [-2, a * Math.sin(ph)]; S.fR = [2, a * Math.sin(ph + Math.PI)]; },
        aL: aLf,
        aR: [[0, null], [2.75, null], [2.95, sh(60, -120, 'open')], [3.7, sh(60, -120, 'open')], [3.9, null], [6, null]],
      },
      ev: [{ t: 2.9, type: 'sparks', x: 905, y: 385, spread: 140, n: 7, d: 0.9, seed: 4 }, ...er.map((e, i) => ({ t: e + 0.35, type: 'sparks', x: CK[i][0], y: CK[i][1], spread: 40, n: 3, d: 0.5, seed: i + 1 }))],
    };
  };

  // ===================================================================== B08  the book: a full spin, ta-da, hug
  SC.B08 = (R) => {
    const bk = R.rect('.book'), C = [bk[0] + bk[2] / 2, bk[1] + bk[3] / 2], X = 300, Y = 745;
    const onBook = at(bk[0] + 18, bk[1] + 250, 'open', { rot: -0.3, behind: false }), hugH = at(bk[0] + 20, bk[1] + 220, 'open', { rot: -0.4, behind: false });
    const tada = (side) => sh(side * 100, -62, 'open', { rot: side < 0 ? -2.6 : -0.5 });
    return {
      T: 6, base: { y: Y, sc: 0.55 }, blinks: [0.25, 5.6], still: 2.0,
      k: {
        x: [[0, X], [3.0, X], [3.4, 334], [4.6, 334], [5.0, X], [6, X]],
        lean: [[0, 0.14], [0.45, 0.14], [0.6, 0], [3.0, 0], [3.4, 0.2], [4.6, 0.2], [5.0, 0.14], [6, 0.14]],
        tilt: [[0, 0.08], [0.5, 0.08], [0.6, 0], [3.3, 0], [3.5, 0.16], [4.6, 0.16], [5.0, 0.08], [6, 0.08]],
        hop: [[0, 0], [0.62, 0], [1.0, 105, 'out'], [1.42, 0, 'in'], [6, 0]],
        sq: (t) => hopSq(t, 0.62, 1.42),
        yaw: (t) => (t > 0.62 && t < 1.42 ? 0.3 + TAU * E.io(seg(t, 0.64, 1.38)) : K(t, [[0, 0.3], [0.62, 0.3], [1.42, 0.3], [1.6, 0], [3.0, 0], [3.2, 0.45], [4.6, 0.45], [5.0, 0.3], [6, 0.3]])),
        eyes: [[0, 'norm'], [1.4, 'norm'], [1.45, 'star'], [2.9, 'star'], [2.95, 'norm'], [3.45, 'norm'], [3.5, 'closed'], [4.6, 'closed'], [4.65, 'norm'], [6, 'norm']],
        mouth: [[0, M(0, 0.7)], [0.6, M(0.5, 1)], [1.45, M(0.7, 1)], [2.9, M(0.7, 1)], [3.2, M(0, 0.7)], [3.5, M(0, 0.95)], [4.6, M(0, 0.95)], [5.0, M(0, 0.7)], [6, M(0, 0.7)]],
        brow: [[0, 0.2], [0.6, 0.8], [2.9, 0.8], [3.2, 0.2], [6, 0.2]],
        aR: [[0, onBook], [0.45, onBook], [0.7, sh(60, -70, 'open')], [1.4, sh(60, -70, 'open')], [1.55, tada(1)], [2.9, tada(1)], [3.15, null], [3.45, hugH], [4.6, hugH], [4.9, onBook], [6, onBook]],
        aL: [[0, null], [0.45, null], [0.7, sh(-60, -70, 'open')], [1.4, sh(-60, -70, 'open')], [1.55, tada(-1)], [2.9, tada(-1)], [3.15, null], [6, null]],
        arms: (t, S) => { if (t > 1.6 && t < 2.9) { const w = 0.35 * Math.sin((t - 1.6) * 20); if (S.aL) S.aL.rot += w; if (S.aR) S.aR.rot -= w; } },
      },
      ev: [{ t: 1.45, type: 'sparks', x: C[0], y: C[1], spread: 260, n: 8, d: 1.0, seed: 3 }, { t: 1.42, type: 'burst', x: (i) => i.head[0], y: (i) => i.head[1], r0: 80, r1: 130, n: 8, d: 0.5 },
        { t: 3.65, type: 'heart', x: (i) => i.head[0] + 20, y: (i) => i.head[1] - 70, d: 1.2 }, { t: 3.95, type: 'heart', x: (i) => i.head[0] - 20, y: (i) => i.head[1] - 80, d: 1.2, s: 0.8 },
        { t: 0.9, type: 'speed', x: (i) => i.head[0], y: (i) => i.head[1] + 60, dir: -1, d: 0.4, len: 50 }],
      dom: { '.book': { origin: '50% 100%', f: (t) => ({ s: 1 + 0.03 * wob(t - 1.45, 14, 5), sx: 1 - 0.015 * wob(t - 3.45, 14, 5) }) } },
    };
  };

  // ===================================================================== B09  save: swings off the bookmark's edge, lands, taps SAVE
  SC.B09 = (R) => {
    const mk = R.rect('.mark'), PV = [mk[0] + 3, mk[1] + 168], sc = 0.44, Lp = 600 * sc, HX = 100 * sc, SV = [mk[0] + mk[2] / 2, mk[1] + 120], ST = [640, 752];
    const th = (t) => (t < 1.5 ? 0.32 * Math.sin(TAU * t / 1.5) : t >= 5.5 ? 0.32 * Math.sin(TAU * (t - 6) / 1.5) : 0);
    const hangPos = (a) => [PV[0] - HX * Math.cos(a) + Lp * Math.sin(a), PV[1] + HX * Math.sin(a) + Lp * Math.cos(a)];
    const st = (t) => {
      if (t < 1.5 || t >= 5.5) { const a = th(t), p = hangPos(a); return { x: p[0], y: p[1], lean: -a, hop: 0, legs: 'body', hang: true }; }
      if (t < 2.05) { const p = seg(t, 1.5, 2.05), a = hangPos(0); return { x: lerp(a[0], ST[0], p), y: lerp(a[1], ST[1], E.in(p)), hop: 120 * Math.sin(Math.PI * p) * (1 - p * 0.3), lean: 0.3 * Math.sin(Math.PI * p), legs: p < 0.4 ? 'body' : 'stand', hang: false }; }
      if (t < 4.75) return { x: ST[0], y: ST[1], lean: 0, hop: 0, legs: 'stand', hang: false };
      const p = seg(t, 4.75, 5.5), b = hangPos(th(5.5));
      return { x: lerp(ST[0], b[0], p), y: lerp(ST[1], b[1], p), hop: 150 * Math.sin(Math.PI * p), lean: lerp(0, -th(5.5), p) - 0.2 * Math.sin(Math.PI * p), legs: p > 0.7 ? 'body' : 'stand', hang: p > 0.92 };
    };
    const grabPV = at(PV[0], PV[1], 'grab', { rot: -1.57, len: 3.3, behind: false });
    return {
      T: 6, base: { sc }, blinks: [2.4, 4.4], still: 0.4,
      k: {
        x: (t) => st(t).x, y: (t) => st(t).y, hop: (t) => st(t).hop, lean: (t) => st(t).lean, legs: (t) => st(t).legs,
        fL: (t) => (st(t).legs === 'body' ? [-18, 6 + 8 * Math.sin(t * 9)] : [-27, 0]), fR: (t) => (st(t).legs === 'body' ? [18, 6 + 8 * Math.sin(t * 9 + 2)] : [27, 0]),
        sq: (t) => 1 - 0.2 * land(t - 2.05) - 0.12 * bump(t, 4.55, 4.75),
        yaw: [[0, 0.2], [1.5, 0.2], [1.8, 0.4], [2.2, 0.2], [2.6, 0], [4.6, 0], [4.8, -0.3], [5.5, 0.2], [6, 0.2]],
        eyes: [[0, 'happy'], [1.45, 'happy'], [1.5, 'wide'], [2.05, 'wide'], [2.1, 'norm'], [3.1, 'norm'], [3.15, 'star'], [4.3, 'star'], [4.35, 'norm'], [5.45, 'norm'], [5.5, 'happy'], [6, 'happy']],
        mouth: [[0, M(0.6, 1)], [1.45, M(0.6, 1)], [1.55, M(0, 0, 0.7)], [2.05, M(0, 0, 0.7)], [2.2, M(0, 0.7)], [3.1, M(0, 0.7)], [3.2, M(0.6, 1)], [4.3, M(0.6, 1)], [4.6, M(0, 0.7)], [5.5, M(0.6, 1)], [6, M(0.6, 1)]],
        brow: [[0, 0.6], [1.5, 1], [2.1, 0.3], [6, 0.6]],
        lookAt: [[0, null], [2.3, null], [2.32, SV], [2.9, SV], [2.92, null], [6, null]],
        aR: (t, S) => (st(t).hang ? grabPV : t < 1.62 ? grabPV : t < 4.55 ? (t > 3.3 && t < 4.3 ? sh(70, -70, 'thumb') : null) : t < 5.3 ? sh(40, -150, 'grab', { rot: -1.57 }) : grabPV),
        aL: [[0, sh(-60, 20, 'open')], [1.5, sh(-60, 20, 'open')], [1.7, sh(-80, -60, 'open')], [2.1, sh(-80, -60, 'open')], [2.3, null], [2.45, at(SV[0], SV[1], 'point', { len: 3.2, behind: false })], [2.75, at(SV[0], SV[1], 'point', { len: 3.2, behind: false })],
          [2.95, null], [3.1, sh(-32, -130, 'point')], [4.2, sh(-32, -130, 'point')], [4.45, null], [5.5, null], [5.6, sh(-60, 20, 'open')], [6, sh(-60, 20, 'open')]],
        arms: (t, S) => { if (S.aL && t > 3.1 && t < 4.2) S.aL.y += 16 * (bump(t, 3.3, 3.48) + bump(t, 3.7, 3.88)); },
      },
      ev: [{ t: 2.6, type: 'ripple', x: SV[0], y: SV[1], r: 70 }, { t: 2.62, type: 'sparks', x: SV[0], y: SV[1], spread: 150, n: 6, d: 0.9, seed: 2 },
        { t: 3.42, type: 'ripple', x: (i) => i.L.x, y: (i) => i.L.y - 22, r: 46, d: 0.5 }, { t: 3.82, type: 'ripple', x: (i) => i.L.x, y: (i) => i.L.y - 22, r: 46, d: 0.5 },
        { t: 2.05, type: 'sparks', x: ST[0], y: ST[1] - 6, spread: 70, n: 4, d: 0.6, seed: 8 }],
      dom: { '.mark': { origin: '50% 0%', f: (t) => ({ r: 4.5 * th(t) * (st(t).hang ? 1 : 0) + 2.5 * wob(t - 1.55, 12, 4), s: 1 + 0.07 * wob(t - 2.6, 16, 5) }) } },
    };
  };
})();
