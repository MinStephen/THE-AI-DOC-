// Sibi ("spoon" in Yoruba): the cookbook's mascot, a wooden-spoon chef drawn entirely in code.
// Pure function of time: SIBI_RUN.seek(t) paints frame t; no state is carried between frames.
// Palette is the carousel's own: forest, cream, gold. Outline in deep forest, soft card shadow.
(function () {
  const P = { gold: '#D6B05C', goldL: '#EDD392', goldD: '#8A6A1E', goldM: '#BE9946', dish: '#D9B262', dishD: '#B08A3A',
    cream: '#F6F0E2', creamD: '#E2D6BC', ink: '#132820', forest: '#1E3A2E' };
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const bump = (t, a, b) => Math.sin(Math.PI * seg(t, a, b));
  const wob = (u, f = 16, d = 6) => (u <= 0 ? 0 : Math.exp(-d * u) * Math.sin(f * u));
  const E = {
    lin: (p) => p,
    io: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    sine: (p) => 0.5 - 0.5 * Math.cos(Math.PI * p),
    out: (p) => 1 - Math.pow(1 - p, 3),
    in: (p) => p * p * p,
    back: (p) => { const c = 1.9, c3 = c + 1; return 1 + c3 * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); },
    spr: (p) => (p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(p * 3.5 * Math.PI)),
    step: (p) => (p < 1 ? 0 : 1),
  };
  function mixv(a, b, p) {
    if (a === undefined) return b; if (b === undefined) return a;
    if (typeof a === 'number') return a + (b - a) * p;
    if (typeof a === 'string' || typeof a === 'boolean' || a === null || b === null) return p < 0.5 ? a : b;
    if (Array.isArray(a)) return a.map((v, i) => v + (b[i] - v) * p);
    const o = {}; for (const k in a) o[k] = mixv(a[k], b[k], p); for (const k in b) if (!(k in a)) o[k] = b[k]; return o;
  }
  function seg2(t, keys) {
    if (t <= keys[0][0]) return [keys[0][1], keys[0][1], 0];
    for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
      const [t0, v0] = keys[i - 1], [t1, v1, e = 'io'] = keys[i];
      return [v0, v1, (typeof e === 'function' ? e : E[e])((t - t0) / Math.max(1e-6, t1 - t0))];
    }
    const l = keys[keys.length - 1][1]; return [l, l, 0];
  }
  const K = (t, keys) => { const [a, b, p] = seg2(t, keys); return mixv(a, b, p); };

  const DEF = { x: 540, y: 700, sc: 0.55, lean: 0, sq: 1, yaw: 0, tilt: 0, hop: 0, aL: null, aR: null, fL: [-27, 0], fR: [27, 0],
    eyes: 'norm', blink: 0, look: [0, 0], lookAt: null, brow: 0, browT: 0, lid: 0, lidT: 0, mouth: { open: 0, smile: 0.6, o: 0, w: 1 },
    hat: 1, hatLift: 0, hatTilt: 0, cheeks: 1, walk: true, breathe: 1, legs: 'stand', ghost: 1 };

  // ---------------------------------------------------------------- geometry
  const NECK = -250, BCY = -100, RX = 86, RY = 104, RZ = 30, SH_Y = -214, HIP_Y = -66;
  function frame(S) {
    const L = S.lean + (S.spin || 0), sx = S.sc / Math.sqrt(S.sq), sy = S.sc * S.sq, c = Math.cos(L), s = Math.sin(L);
    let ox = S.x, oy = S.y - S.hop + (S.legs === 'sit' ? 38 * S.sc : 0);
    if (S.spin) { const pv = 260 * sy, Pv = [ox + pv * Math.sin(S.lean), oy - pv * Math.cos(S.lean)]; ox = Pv[0] - pv * s; oy = Pv[1] + pv * c; }
    const W = (lx, ly) => [ox + lx * sx * c - ly * sy * s, oy + lx * sx * s + ly * sy * c];
    const hc = Math.cos(L + S.tilt), hs = Math.sin(L + S.tilt), N = W(0, NECK);
    const H = (hx, hy) => [N[0] + hx * sx * hc - hy * sy * hs, N[1] + hx * sx * hs + hy * sy * hc];
    return { W, H, sx, sy, ox, oy, N, L };
  }
  const by = (S) => clamp(S.yaw, -1.3, 1.3) * 0.55;
  function shoulder(S, F, side) { const b = by(S); return F.W(side * 17 * Math.cos(b) + Math.sin(b) * 5, SH_Y); }
  function restHand(S, F, side) { const b = by(S); return F.W(side * (44 * Math.cos(b)) + Math.sin(b) * 10, SH_Y + 96); }
  function resolveArm(S, F, side, a) {
    if (!a) return { p: restHand(S, F, side), pose: 'open', len: 1, bend: 1, rot: null };
    let p;
    if (a.rel === 'head') { const h = F.H(0, BCY); p = [h[0] + (a.dx || 0) * S.sc, h[1] + (a.dy || 0) * S.sc]; }
    else if (a.rel === 'sh') { const s = shoulder(S, F, side); p = [s[0] + (a.dx || 0) * S.sc, s[1] + (a.dy || 0) * S.sc]; }
    else if (a.rel === 'rest') { const r = restHand(S, F, side); p = [r[0] + (a.dx || 0) * S.sc, r[1] + (a.dy || 0) * S.sc]; }
    else p = [a.x, a.y];
    return { p, pose: a.pose || 'open', len: a.len || 1, bend: a.bend === undefined ? 1 : a.bend, rot: a.rot === undefined ? null : a.rot,
      behind: a.behind, prop: a.prop };
  }

  // ---------------------------------------------------------------- drawing primitives
  function capsule(ctx, x0, y0, x1, y1, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  function hose(ctx, A, B, Cc, w, sc) {
    for (const [col, ww] of [[P.ink, (w + 9) * sc], [P.gold, w * sc]]) {
      ctx.strokeStyle = col; ctx.lineWidth = ww; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(Cc[0], Cc[1], B[0], B[1]); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,240,200,.45)'; ctx.lineWidth = w * sc * 0.28; ctx.beginPath();
    const o = w * sc * 0.18; ctx.moveTo(A[0] - o, A[1] - o); ctx.quadraticCurveTo(Cc[0] - o, Cc[1] - o, B[0] - o, B[1] - o); ctx.stroke();
  }
  function ik(A, B, L, bend, side = 0) {
    const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1e-3, ux = dx / d, uy = dy / d;
    const a = d / 2, h = d < 2 * L ? Math.sqrt(Math.max(0, L * L - a * a)) : Math.min(12, d * 0.04);
    // elbow/knee goes the way that is more downward + outward (gravity), bend = -1 flips it
    const px = -uy, py = ux, pref = py + px * side * 0.7, sg = (pref >= 0 ? 1 : -1) * bend;
    const E = [(A[0] + B[0]) / 2 + px * h * sg, (A[1] + B[1]) / 2 + py * h * sg];
    return { E, C: [2 * E[0] - (A[0] + B[0]) / 2, 2 * E[1] - (A[1] + B[1]) / 2] };
  }
  const POSES = {
    open: { f: [[-0.95, 19], [-0.32, 22], [0.3, 22], [0.92, 19]], th: [-1.75, 15] },
    wave: { f: [[-0.6, 21], [-0.2, 23], [0.2, 23], [0.6, 21]], th: [-1.5, 15] },
    point: { f: [[0, 31], [0.7, 6], [1.15, 5]], th: [-1.1, 12] },
    fist: { f: [[-0.55, 6], [0, 7], [0.55, 6]], th: [-1.2, 9] },
    grab: { f: [[-0.55, 15], [-0.1, 16], [0.38, 15]], th: [-1.45, 13] },
    thumb: { f: [[-0.4, 6], [0.1, 7], [0.6, 6]], th: [-1.57, 23] },
    one: { f: [[-0.15, 28], [0.65, 6], [1.1, 5]], th: [-1.0, 9] },
    two: { f: [[-0.32, 27], [0.08, 28], [0.75, 6]], th: [-1.0, 9] },
    three: { f: [[-0.45, 25], [-0.05, 28], [0.35, 26], [1.0, 6]], th: [-1.0, 9] },
    four: { f: [[-0.75, 24], [-0.25, 27], [0.22, 27], [0.7, 24]], th: [-1.2, 8] },
  };
  function hand(ctx, H, a, pose, sc, prop) {
    const ts = Math.cos(a) >= 0 ? 1 : -1, P0 = POSES[pose] || POSES.open;
    const parts = P0.f.map(([o, l]) => [a + o * ts, l]); parts.push([a + P0.th[0] * ts, P0.th[1]]);
    const cx = H[0] - Math.cos(a) * 12 * sc, cy = H[1] - Math.sin(a) * 12 * sc;
    // cuff
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
    ctx.beginPath(); ctx.ellipse(0, 0, 7 * sc, 14 * sc, 0, 0, TAU); ctx.fillStyle = P.cream; ctx.fill(); ctx.lineWidth = 4.5 * sc; ctx.strokeStyle = P.ink; ctx.stroke(); ctx.restore();
    if (prop) prop(ctx, H, a, sc);
    for (const pass of [0, 1]) {
      const col = pass ? P.cream : P.ink, add = pass ? 0 : 9;
      for (const [ang, l] of parts) capsule(ctx, H[0] + Math.cos(ang) * 5 * sc, H[1] + Math.sin(ang) * 5 * sc, H[0] + Math.cos(ang) * (5 + l) * sc, H[1] + Math.sin(ang) * (5 + l) * sc, (11 + add) * sc, col);
      ctx.beginPath(); ctx.arc(H[0], H[1], (16 + add / 2) * sc, 0, TAU); ctx.fillStyle = col; ctx.fill();
    }
    ctx.strokeStyle = 'rgba(19,40,32,.35)'; ctx.lineWidth = 2.5 * sc; ctx.beginPath(); ctx.arc(H[0], H[1], 8 * sc, a + 0.6, a + 2.2); ctx.stroke();
  }
  function arm(ctx, S, F, side, A) {
    const Sh = shoulder(S, F, side), L = 64 * S.sc * A.len;
    let Hp = A.p; const d = Math.hypot(Hp[0] - Sh[0], Hp[1] - Sh[1]), mx = 2 * L * 1.9;
    if (d > mx) Hp = [Sh[0] + (Hp[0] - Sh[0]) * mx / d, Sh[1] + (Hp[1] - Sh[1]) * mx / d];
    const { C } = ik(Sh, Hp, L, A.bend, side);
    hose(ctx, Sh, Hp, C, 12, S.sc);
    const a = A.rot !== null ? A.rot : Math.atan2(Hp[1] - C[1], Hp[0] - C[0]);
    hand(ctx, Hp, a, A.pose, S.sc, A.prop);
    return { x: Hp[0], y: Hp[1], a };
  }
  function legs(ctx, S, F) {
    const b = by(S), toe = Math.abs(S.yaw) > 0.3 ? Math.sign(S.yaw) : 0, out = {};
    for (const side of [-1, 1]) {
      const f = side < 0 ? S.fL : S.fR, Hp = F.W(side * 10 * Math.cos(b), HIP_Y);
      let Ft;
      if (S.legs === 'sit') Ft = [S.x + (side * 17 + f[0]) * S.sc, S.y + (58 + f[1]) * S.sc];
      else if (S.legs === 'body' || S.spin) Ft = F.W(f[0], f[1]);
      else Ft = [S.x + f[0] * S.sc, S.y - S.hop + f[1] * S.sc];
      const { C } = ik(Hp, Ft, 34 * S.sc * 1.05, 1, side * 0.3);
      hose(ctx, Hp, Ft, C, 12, S.sc);
      const tx = toe || side * 0.45, ang = S.legs === 'stand' && !S.spin ? 0 : F.L;
      ctx.save(); ctx.translate(Ft[0], Ft[1]); ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(tx * 9 * S.sc, -7 * S.sc, 22 * S.sc, 12.5 * S.sc, 0, 0, TAU);
      ctx.fillStyle = P.cream; ctx.fill(); ctx.lineWidth = 4.5 * S.sc; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.strokeStyle = P.goldD; ctx.lineWidth = 3 * S.sc; ctx.beginPath(); ctx.moveTo((tx * 9 - 17) * S.sc, 0); ctx.lineTo((tx * 9 + 17) * S.sc, 0); ctx.stroke();
      ctx.restore(); out[side] = Ft;
    }
    return out;
  }
  function handle(ctx) {
    const yb = -56, yt = -262, wb = 19, wt = 12.5;
    ctx.beginPath(); ctx.moveTo(-wt, yt); ctx.lineTo(-wb, yb); ctx.arc(0, yb, wb, Math.PI, 0, true); ctx.lineTo(wt, yt); ctx.closePath();
    const g = ctx.createLinearGradient(-wb, 0, wb, 0); g.addColorStop(0, P.goldM); g.addColorStop(0.32, P.goldL); g.addColorStop(0.62, P.gold); g.addColorStop(1, P.goldM);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(138,106,30,.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-5, -70); ctx.bezierCurveTo(-9, -120, -1, -170, -6, -250); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -60); ctx.bezierCurveTo(2, -110, 10, -150, 4, -205); ctx.stroke();
    ctx.restore();
  }
  function star4(ctx, x, y, r, rot = 0) {
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, rr = i % 2 ? r * 0.32 : r; ctx.lineTo(x + Math.cos(a - Math.PI / 2) * rr, y + Math.sin(a - Math.PI / 2) * rr); } ctx.closePath();
  }
  function eye(ctx, S, x, y, rx, ry, side, look) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (S.eyes === 'happy' || S.eyes === 'closed' || S.eyes === 'squeeze') {
      ctx.strokeStyle = P.ink; ctx.lineWidth = 6.5; ctx.beginPath();
      if (S.eyes === 'happy') ctx.arc(x, y + ry * 0.45, rx * 0.95, Math.PI * 1.12, Math.PI * 1.88);
      else if (S.eyes === 'closed') ctx.arc(x, y - ry * 0.25, rx * 0.9, Math.PI * 0.12, Math.PI * 0.88);
      else { ctx.moveTo(x - side * rx * 0.9, y - ry * 0.45); ctx.lineTo(x + side * rx * 0.55, y); ctx.lineTo(x - side * rx * 0.9, y + ry * 0.45); }
      ctx.stroke(); return;
    }
    const wide = S.eyes === 'wide' ? 1.16 : 1, open = 1 - clamp(S.blink), ery = ry * wide * Math.max(0.07, open), erx = rx * wide;
    ctx.beginPath(); ctx.ellipse(x, y, erx, ery, 0, 0, TAU); ctx.fillStyle = P.cream; ctx.fill();
    if (open > 0.2) {
      ctx.save(); ctx.clip();
      const pr = S.eyes === 'wide' ? 0.42 : 0.6, px = x + look[0] * erx * 0.42, py = y + look[1] * ery * 0.38;
      if (S.eyes === 'star') { star4(ctx, px, py, erx * 0.95); ctx.fillStyle = P.gold; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = P.ink; ctx.stroke(); }
      else {
        ctx.beginPath(); ctx.ellipse(px, py, erx * pr, ry * wide * pr * 1.05, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill();
        ctx.beginPath(); ctx.arc(px - erx * pr * 0.35, py - ry * pr * 0.45, erx * 0.21, 0, TAU); ctx.fillStyle = P.cream; ctx.fill();
        ctx.beginPath(); ctx.arc(px + erx * pr * 0.35, py + ry * pr * 0.35, erx * 0.09, 0, TAU); ctx.fill();
      }
      if (S.lid > 0.01) {
        const yl = y - ery + 2 * ery * S.lid, tl = S.lidT * ery * 0.45 * -side;
        ctx.beginPath(); ctx.moveTo(x - erx - 2, y - ery - 30); ctx.lineTo(x + erx + 2, y - ery - 30); ctx.lineTo(x + erx + 2, yl - tl); ctx.lineTo(x - erx - 2, yl + tl); ctx.closePath();
        ctx.fillStyle = P.dish; ctx.fill(); ctx.strokeStyle = P.ink; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(x - erx, yl + tl); ctx.lineTo(x + erx, yl - tl); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.ellipse(x, y, erx, ery, 0, 0, TAU); ctx.strokeStyle = P.ink; ctx.lineWidth = 4.5; ctx.stroke();
  }
  function headDraw(ctx, S, look) {
    const c = Math.cos(S.yaw), s = Math.sin(S.yaw), cy = BCY;
    let xmin = -RX * Math.abs(c), xmax = -xmin;
    for (let i = 0; i <= 48; i++) { const th = Math.PI + Math.PI * i / 48, xp = RX * c * Math.cos(th) + RZ * s * Math.sin(th); xmin = Math.min(xmin, xp); xmax = Math.max(xmax, xp); }
    const cx = (xmin + xmax) / 2, hw = (xmax - xmin) / 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, hw, RY, 0, 0, TAU);
    const g = ctx.createRadialGradient(cx - hw * 0.35, cy - RY * 0.4, 4, cx, cy, RY * 1.25);
    g.addColorStop(0, P.goldL); g.addColorStop(0.55, P.gold); g.addColorStop(1, P.goldM);
    ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 5.5; ctx.strokeStyle = P.ink; ctx.stroke();
    if (c > 0.03) {
      const a = RX * c - 7;
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, Math.max(1, a), RY - 7, 0, 0, TAU);
      const g2 = ctx.createRadialGradient(-a * 0.1, cy + RY * 0.3, 6, 0, cy + RY * 0.05, RY * 1.15);
      g2.addColorStop(0, '#EBCD86'); g2.addColorStop(0.55, P.dish); g2.addColorStop(1, P.dishD);
      ctx.fillStyle = g2; ctx.fill(); ctx.strokeStyle = 'rgba(255,236,190,.8)'; ctx.lineWidth = 3; ctx.stroke(); ctx.clip();
      // spoon glint
      ctx.fillStyle = 'rgba(255,250,235,.38)'; ctx.beginPath(); ctx.ellipse(-a * 0.48, cy - RY * 0.6, 16 * c + 3, 9, -0.5, 0, TAU); ctx.fill();
      const al = clamp((c - 0.12) / 0.25);
      if (al > 0) {
        ctx.globalAlpha = al; const X = (x) => x * c + 9 * s, ew = 0.45 + 0.55 * c, near = (sd) => 1 + 0.1 * Math.sign(s) * -sd * Math.abs(s);
        if (S.cheeks) for (const sd of [-1, 1]) { ctx.fillStyle = 'rgba(176,120,40,.30)'; ctx.beginPath(); ctx.ellipse(X(sd * 52), cy + 22, 13 * ew, 9, 0, 0, TAU); ctx.fill(); }
        for (const sd of [-1, 1]) eye(ctx, S, X(sd * 30), cy - 14, 19 * ew * near(sd), 25 * near(sd), sd, look);
        // brows
        ctx.strokeStyle = P.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
        for (const sd of [-1, 1]) {
          const bx = X(sd * 31), byy = cy - 52 - S.brow * 9 - (S.eyes === 'wide' ? 6 : 0), o = 14 * ew;
          ctx.beginPath(); ctx.moveTo(bx + sd * o, byy + S.browT * 6); ctx.quadraticCurveTo(bx, byy - 4, bx - sd * o, byy - S.browT * 6); ctx.stroke();
        }
        mouthDraw(ctx, S, X(0), cy + 40, ew);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    } else {
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, hw, RY, 0, 0, TAU); ctx.clip();
      ctx.strokeStyle = 'rgba(138,106,30,.5)'; ctx.lineWidth = 2.4;
      for (const k of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.ellipse(cx + hw * k * 0.5, cy + 10, hw * (0.6 - Math.abs(k) * 0.4), RY * 0.8, 0, -1.2, 1.2); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,250,235,.35)'; ctx.beginPath(); ctx.ellipse(cx - hw * 0.4, cy - RY * 0.25, hw * 0.16, RY * 0.5, 0.1, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  function mouthDraw(ctx, S, mx, my, ew) {
    const m = S.mouth, w = 21 * (m.w || 1) * ew, sm = m.smile || 0;
    ctx.strokeStyle = P.ink; ctx.fillStyle = P.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if ((m.o || 0) > 0.02) {
      ctx.beginPath(); ctx.ellipse(mx, my + 4, (8 + m.o * 5) * ew, 5 + m.o * 13, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = P.goldD; ctx.beginPath(); ctx.ellipse(mx, my + 4 + (5 + m.o * 13) * 0.8, 9 * ew, 6 + m.o * 4, 0, 0, TAU); ctx.fill(); ctx.restore();
    } else if ((m.open || 0) < 0.04) {
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(mx - w, my - sm * 5); ctx.quadraticCurveTo(mx, my + sm * 18, mx + w, my - sm * 5); ctx.stroke();
    } else {
      const top = my - sm * 5, h = 8 + m.open * 30;
      ctx.beginPath(); ctx.moveTo(mx - w, top); ctx.quadraticCurveTo(mx, top + sm * 10, mx + w, top); ctx.quadraticCurveTo(mx, top + h + sm * 14, mx - w, top); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = P.goldD; ctx.beginPath(); ctx.ellipse(mx, top + h + sm * 6, w * 0.62, h * 0.42, 0, 0, TAU); ctx.fill();
      if (sm > 0.2) { ctx.fillStyle = P.cream; ctx.fillRect(mx - w, top - 4, 2 * w, 4 + 5 + sm * 3); }
      ctx.restore();
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(mx - w, top); ctx.quadraticCurveTo(mx, top + sm * 10, mx + w, top); ctx.quadraticCurveTo(mx, top + h + sm * 14, mx - w, top); ctx.stroke();
    }
  }
  function hatShape(ctx, s = 0) {
    // local: band bottom at 0, centred; s = yaw sin for pleat shift
    const parts = [(c) => { c.beginPath(); c.moveTo(-46, 0); c.quadraticCurveTo(0, 8, 46, 0); c.lineTo(44, -32); c.lineTo(-44, -32); c.closePath(); },
      (c) => { c.beginPath(); c.arc(-31, -58, 30, 0, TAU); }, (c) => { c.beginPath(); c.arc(31, -58, 30, 0, TAU); }, (c) => { c.beginPath(); c.arc(0, -76, 37, 0, TAU); },
      (c) => { c.beginPath(); c.rect(-40, -62, 80, 34); }];
    for (const p of parts) { p(ctx); ctx.lineWidth = 11; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke(); }
    for (const p of parts) { p(ctx); const g = ctx.createLinearGradient(0, -110, 0, 6); g.addColorStop(0, '#FFFBF0'); g.addColorStop(0.7, P.cream); g.addColorStop(1, P.creamD); ctx.fillStyle = g; ctx.fill(); }
    ctx.strokeStyle = 'rgba(19,40,32,.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const k of [-24, 0, 24]) { const x = k + s * 10; ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x * 0.95, -28); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(-14 + s * 8, -70, 14, Math.PI * 0.95, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.arc(20 + s * 8, -64, 12, Math.PI * 1.5, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = P.goldD; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-44, -10); ctx.quadraticCurveTo(0, -4, 44, -10); ctx.stroke();
  }
  function drawHat(ctx, x, y, sc, rot = 0, s = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); hatShape(ctx, s); ctx.restore(); }

  // ---------------------------------------------------------------- whole character
  function draw(ctx, S) {
    const F = frame(S);
    let look = S.look;
    if (S.lookAt) { const h = F.H(0, BCY), dx = S.lookAt[0] - h[0], dy = S.lookAt[1] - h[1], d = Math.hypot(dx, dy) || 1, m = clamp(d / 160); look = [dx / d * m, dy / d * m]; }
    const A = { [-1]: resolveArm(S, F, -1, S.aL), [1]: resolveArm(S, F, 1, S.aR) }, hands = {};
    const behind = (side) => (A[side].behind !== undefined ? A[side].behind : (S.yaw * side > 0.35 || Math.cos(S.yaw) < 0));
    for (const sd of [-1, 1]) if (behind(sd)) hands[sd] = arm(ctx, S, F, sd, A[sd]);
    const feet = legs(ctx, S, F);
    ctx.save(); ctx.translate(F.ox, F.oy); ctx.rotate(F.L); ctx.scale(F.sx, F.sy); handle(ctx);
    ctx.translate(0, NECK); ctx.rotate(S.tilt); headDraw(ctx, S, look);
    if (S.hat > 0.5) { ctx.save(); ctx.translate(0, BCY - RY + 16 - S.hatLift); ctx.rotate(S.hatTilt); hatShape(ctx, Math.sin(S.yaw)); ctx.restore(); }
    ctx.restore();
    for (const sd of [-1, 1]) if (!behind(sd)) hands[sd] = arm(ctx, S, F, sd, A[sd]);
    return { L: hands[-1], R: hands[1], head: F.H(0, BCY), top: F.H(0, BCY - RY - 110), feet, F };
  }

  // ---------------------------------------------------------------- effects (world coordinates)
  const fx = {
    ripple(ctx, x, y, p, r = 64) {
      if (p <= 0 || p >= 1) return;
      for (const k of [0, 0.22]) { const q = clamp((p - k) / (1 - k)); if (q <= 0) continue;
        ctx.globalAlpha = (1 - q) * 0.95; ctx.strokeStyle = P.gold; ctx.lineWidth = 7 * (1 - q) + 1.5; ctx.beginPath(); ctx.arc(x, y, 8 + q * r, 0, TAU); ctx.stroke(); }
      ctx.globalAlpha = clamp(1 - p * 3); ctx.fillStyle = P.cream; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    },
    burst(ctx, x, y, p, r0 = 40, r1 = 90, n = 7, rot = 0) {
      if (p <= 0 || p >= 1) return; const a = E.out(p);
      ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) { const an = rot + i * TAU / n, ra = r0 + (r1 - r0) * a * 0.6, rb = r0 + (r1 - r0) * a;
        for (const [c, w] of [[P.ink, 11], [P.gold, 6]]) { ctx.globalAlpha = 1 - p; ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * ra, y + Math.sin(an) * ra); ctx.lineTo(x + Math.cos(an) * rb, y + Math.sin(an) * rb); ctx.stroke(); } }
      ctx.globalAlpha = 1;
    },
    spark(ctx, x, y, r, rot = 0, alpha = 1) {
      if (alpha <= 0 || r <= 0) return; ctx.globalAlpha = alpha; star4(ctx, x, y, r, rot); ctx.fillStyle = P.gold; ctx.fill(); ctx.lineWidth = Math.max(2, r * 0.13); ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, r * 0.16, 0, TAU); ctx.fillStyle = P.cream; ctx.fill(); ctx.globalAlpha = 1;
    },
    sparks(ctx, x, y, p, spread = 110, n = 5, seed = 1) {
      if (p <= 0 || p >= 1) return;
      for (let i = 0; i < n; i++) { const an = seed * 2.4 + i * TAU / n, d = spread * (0.45 + 0.55 * ((i * 37 + seed * 11) % 10) / 10) * E.out(p), q = clamp(p * 1.4 - i * 0.06);
        fx.spark(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d, (14 + (i % 3) * 6) * Math.sin(Math.PI * q), p * 3 + i, 1); }
    },
    bang(ctx, x, y, p, s = 1, txt = '!') {
      if (p <= 0 || p >= 1) return; const k = E.spr(clamp(p * 3)) * (1 - seg(p, 0.75, 1)), sz = 96 * s * k;
      if (sz < 2) return; ctx.font = `900 ${sz}px PF`; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 * Math.sin(p * 20) * (1 - p)); ctx.lineWidth = 12 * s * k; ctx.strokeStyle = P.ink; ctx.strokeText(txt, 0, 0); ctx.fillStyle = P.gold; ctx.fillText(txt, 0, 0); ctx.restore();
    },
    drop(ctx, x, y, s = 1, alpha = 1) {
      if (alpha <= 0) return; ctx.globalAlpha = alpha; ctx.beginPath(); ctx.moveTo(x, y - 22 * s); ctx.bezierCurveTo(x + 4 * s, y - 10 * s, x + 13 * s, y - 2 * s, x + 13 * s, y + 8 * s);
      ctx.arc(x, y + 8 * s, 13 * s, 0, Math.PI); ctx.bezierCurveTo(x - 13 * s, y - 2 * s, x - 4 * s, y - 10 * s, x, y - 22 * s); ctx.closePath();
      ctx.fillStyle = P.cream; ctx.fill(); ctx.lineWidth = 4 * s; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 4 * s, y + 6 * s, 3 * s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    },
    heart(ctx, x, y, s = 1, alpha = 1, rot = 0) {
      if (alpha <= 0 || s <= 0) return; ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
      ctx.beginPath(); ctx.moveTo(0, 14); ctx.bezierCurveTo(-30, -6, -18, -30, 0, -16); ctx.bezierCurveTo(18, -30, 30, -6, 0, 14); ctx.closePath();
      ctx.fillStyle = P.gold; ctx.fill(); ctx.lineWidth = 4.5; ctx.strokeStyle = P.ink; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,250,235,.7)'; ctx.beginPath(); ctx.ellipse(-9, -12, 5, 3, -0.6, 0, TAU); ctx.fill(); ctx.restore();
    },
    check(ctx, x, y, s, p) {
      if (p <= 0) return; const pts = [[-22, 0], [-6, 16], [26, -20]], L1 = Math.hypot(16, 16), L2 = Math.hypot(32, 36), d = p * (L1 + L2);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [c, w] of [[P.ink, 17], [P.gold, 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(x + pts[0][0] * s, y + pts[0][1] * s);
        if (d < L1) { const q = d / L1; ctx.lineTo(x + lerp(pts[0][0], pts[1][0], q) * s, y + lerp(pts[0][1], pts[1][1], q) * s); }
        else { const q = (d - L1) / L2; ctx.lineTo(x + pts[1][0] * s, y + pts[1][1] * s); ctx.lineTo(x + lerp(pts[1][0], pts[2][0], q) * s, y + lerp(pts[1][1], pts[2][1], q) * s); }
        ctx.stroke(); }
    },
    speed(ctx, x, y, dir, p, len = 60, n = 3) {
      if (p <= 0 || p >= 1) return; ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) { const oy = (i - (n - 1) / 2) * 22, a = 1 - p, l = len * (0.6 + 0.4 * ((i + 1) % 2));
        ctx.globalAlpha = a; ctx.strokeStyle = P.cream; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - dir * (10 + p * 30), y + oy); ctx.lineTo(x - dir * (10 + p * 30 + l), y + oy); ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    coin(ctx, x, y, r, spin) {
      const w = Math.max(2, r * Math.abs(Math.cos(spin))), face = Math.cos(spin) > 0;
      ctx.beginPath(); ctx.ellipse(x, y, w, r, 0, 0, TAU); ctx.fillStyle = face ? P.gold : P.goldM; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
      if (w > r * 0.35) { ctx.beginPath(); ctx.ellipse(x, y, w * 0.72, r * 0.72, 0, 0, TAU); ctx.lineWidth = 3; ctx.strokeStyle = P.goldD; ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.scale(w / r, 1); star4(ctx, 0, 0, r * 0.45, 0); ctx.restore(); ctx.fillStyle = P.goldL; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = P.goldD; ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,250,235,.6)'; ctx.beginPath(); ctx.ellipse(x - w * 0.4, y - r * 0.45, w * 0.18, r * 0.14, -0.5, 0, TAU); ctx.fill();
    },
    glass(ctx, x, y, r, a, sc = 1) {
      // lens centre at x,y; handle goes along angle a (towards the hand)
      const hx = x + Math.cos(a) * r, hy = y + Math.sin(a) * r;
      for (const [c, w] of [[P.ink, 26], [P.goldD, 16]]) capsule(ctx, hx, hy, hx + Math.cos(a) * 70 * sc, hy + Math.sin(a) * 70 * sc, w * sc, c);
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = 'rgba(246,240,226,.22)'; ctx.fill();
      for (const [c, w] of [[P.ink, 20], [P.gold, 11]]) { ctx.lineWidth = w * sc; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 6 * sc; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r * 0.7, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    },
    shaker(ctx, x, y, a, s) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
      ctx.beginPath(); ctx.roundRect(-22, -30, 44, 64, 10); ctx.fillStyle = P.cream; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-22, -30); ctx.quadraticCurveTo(0, -62, 22, -30); ctx.closePath(); ctx.fillStyle = P.gold; ctx.fill(); ctx.stroke();
      ctx.fillStyle = P.ink; for (const [hx, hy] of [[-7, -40], [0, -46], [7, -40]]) { ctx.beginPath(); ctx.arc(hx, hy, 2.6, 0, TAU); ctx.fill(); }
      ctx.font = '800 20px IN'; ctx.textAlign = 'center'; ctx.fillStyle = P.goldD; ctx.fillText('S', 0, 12);
      ctx.restore();
    },
    grain(ctx, x, y, r = 5) { ctx.beginPath(); ctx.rect(x - r, y - r, 2 * r, 2 * r); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = P.ink; ctx.stroke(); },
    pencil(ctx, x, y, a, s) {
      // tip at x,y, body along angle a
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, -12); ctx.lineTo(150, -12); ctx.lineTo(150, 12); ctx.lineTo(34, 12); ctx.closePath(); ctx.fillStyle = P.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, -12); ctx.lineTo(34, 12); ctx.closePath(); ctx.fillStyle = P.cream; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(11, -4); ctx.lineTo(11, 4); ctx.closePath(); ctx.fillStyle = P.ink; ctx.fill();
      ctx.fillStyle = P.cream; ctx.beginPath(); ctx.roundRect(150, -12, 26, 24, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = P.goldD; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(146, 0); ctx.stroke(); ctx.restore();
    },
    basket(ctx, x, y, s, rot = 0) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
      ctx.lineWidth = 9; ctx.strokeStyle = P.ink; ctx.beginPath(); ctx.arc(0, -40, 46, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = P.goldD; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-62, -40); ctx.lineTo(62, -40); ctx.lineTo(48, 26); ctx.lineTo(-48, 26); ctx.closePath(); ctx.fillStyle = P.gold; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = P.ink; ctx.stroke();
      ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(138,106,30,.7)'; ctx.lineWidth = 3; for (let i = -70; i < 70; i += 14) { ctx.beginPath(); ctx.moveTo(i, -40); ctx.lineTo(i + 30, 26); ctx.stroke(); ctx.beginPath(); ctx.moveTo(i + 30, -40); ctx.lineTo(i, 26); ctx.stroke(); } ctx.restore();
      ctx.fillStyle = P.cream; ctx.fillRect(-64, -48, 128, 12); ctx.strokeRect(-64, -48, 128, 12); ctx.restore();
    },
    pot(ctx, x, y, s, part) {
      // part 'back' = rim interior, 'front' = body
      ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
      if (part === 'back') { ctx.beginPath(); ctx.ellipse(0, -110, 112, 26, 0, 0, TAU); ctx.fillStyle = P.ink; ctx.fill(); }
      else {
        ctx.beginPath(); ctx.moveTo(-112, -110); ctx.bezierCurveTo(-112, -110, -108, 0, -60, 0); ctx.lineTo(60, 0); ctx.bezierCurveTo(108, 0, 112, -110, 112, -110); ctx.ellipse(0, -110, 112, 26, 0, 0, Math.PI, false); ctx.closePath();
        const g = ctx.createLinearGradient(-112, 0, 112, 0); g.addColorStop(0, P.creamD); g.addColorStop(0.35, '#FFFBF0'); g.addColorStop(1, P.creamD);
        ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = P.ink; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -110, 112, 26, 0, 0, TAU); ctx.lineWidth = 6; ctx.stroke();
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 124, -82, 18, 10, 0, 0, TAU); ctx.fillStyle = P.gold; ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle = P.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-100, -56); ctx.quadraticCurveTo(0, -46, 100, -56); ctx.stroke();
      }
      ctx.restore();
    },
    steam(ctx, x, y, t, h = 120, alpha = 0.8, seed = 0) {
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const ph = (t * 0.5 + i / 3 + seed) % 1, yy = y - ph * h, a = Math.sin(Math.PI * ph) * alpha, ox = (i - 1) * 26;
        ctx.globalAlpha = a; ctx.strokeStyle = P.cream; ctx.lineWidth = 7; ctx.beginPath();
        for (let k = 0; k <= 10; k++) { const q = k / 10, px = x + ox + Math.sin(q * 5 + t * Math.PI + i) * 9, py = yy + 40 - q * 50; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
      ctx.globalAlpha = 1;
    },
    star4, drawHat,
  };

  // ---------------------------------------------------------------- engine
  const RUN = { scene: null, T: 6, ctx: null, oc: null, octx: null, dom: [] };
  function txt(sel, idx = 0) { const el = document.querySelectorAll(sel)[idx]; if (!el) return null; const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }
  function word(sel, w, idx = 0) {
    const el = document.querySelectorAll(sel)[idx]; if (!el) return null; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n; while ((n = tw.nextNode())) { const i = n.textContent.indexOf(w); if (i >= 0) { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + w.length); const b = r.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; } }
    return null;
  }
  function rect(sel, idx = 0) { const el = document.querySelectorAll(sel)[idx]; if (!el) return null; const b = el.getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; }
  RUN.setup = function (name, dpr = 1) {
    const host = document.querySelector('.s');
    const cv = document.createElement('canvas'); cv.width = 1080 * dpr; cv.height = 1350 * dpr;
    Object.assign(cv.style, { position: 'absolute', left: 0, top: 0, width: '1080px', height: '1350px', zIndex: 40, pointerEvents: 'none' });
    host.appendChild(cv); RUN.ctx = cv.getContext('2d'); RUN.ctx.scale(dpr, dpr);
    RUN.oc = document.createElement('canvas'); RUN.oc.width = cv.width; RUN.oc.height = cv.height; RUN.octx = RUN.oc.getContext('2d'); RUN.octx.scale(dpr, dpr); RUN.dpr = dpr;
    const R = { rect, txt, word, G: (window.GLYPHS || {})[name] || {} };
    RUN.scene = window.SIBI_SCENES[name](R); RUN.T = RUN.scene.T || 6;
    RUN.dom = Object.entries(RUN.scene.dom || {}).map(([k, f]) => {
      const [sel, idx = 0] = k.split('@'); const el = document.querySelectorAll(sel)[+idx];
      const ct = el ? getComputedStyle(el).transform : 'none';
      return { el, base: ct && ct !== 'none' ? ct : '', f };
    });
    for (const d of RUN.dom) if (d.el && d.f.origin) d.el.style.transformOrigin = d.f.origin;
  };
  function stateAt(t) {
    const sc = RUN.scene, S = Object.assign({}, DEF, sc.base || {});
    for (const [k, v] of Object.entries(sc.k || {})) {
      if (k === 'aL' || k === 'aR' || k === 'fn' || k === 'arms') continue;
      S[k] = typeof v === 'function' ? v(t) : (Array.isArray(v) && Array.isArray(v[0]) ? K(t, v) : v);
    }
    return S;
  }
  function armAt(t, S, keys, side) {
    if (!keys) return null;
    if (typeof keys === 'function') { const a = keys(t, S); if (!a) return null; if (a.x !== undefined && !a.rel) return a;
      const A = resolveArm(S, frame(S), side, a); return { x: A.p[0], y: A.p[1], pose: A.pose, len: A.len, bend: A.bend, rot: A.rot === null ? undefined : A.rot, behind: A.behind, prop: A.prop }; }
    const [a, b, p] = seg2(t, keys);
    if (!a && !b) return null;
    const F = frame(S), A = resolveArm(S, F, side, a), B = resolveArm(S, F, side, b);
    return { x: lerp(A.p[0], B.p[0], p), y: lerp(A.p[1], B.p[1], p), pose: p < 0.45 ? A.pose : B.pose, len: lerp(A.len, B.len, p), bend: lerp(A.bend, B.bend, p),
      rot: A.rot !== null && B.rot !== null ? lerp(A.rot, B.rot, p) : (p < 0.5 ? A.rot : B.rot) ?? undefined, behind: p < 0.5 ? A.behind : B.behind, prop: p < 0.5 ? A.prop : B.prop };
  }
  function full(t) {
    const T = RUN.T, sc = RUN.scene, dt = 1 / 30, w = (u) => ((u % T) + T) % T;
    const S = stateAt(t), S1 = stateAt(w(t - dt)), S2 = stateAt(w(t - 2 * dt));
    // secondary: hat drag from head acceleration
    const top = (Z) => [Z.x - Math.sin(Z.lean) * 420 * Z.sc - Math.sin(Z.lean + Z.tilt) * 200 * Z.sc, Z.y - Z.hop];
    const a0 = top(S), a1 = top(S1), a2 = top(S2), ax = (a0[0] - 2 * a1[0] + a2[0]) / (dt * dt), ay = (a0[1] - 2 * a1[1] + a2[1]) / (dt * dt), vy = (a0[1] - a1[1]) / dt;
    S.hatTilt += clamp(-ax * 0.00011, -0.32, 0.32); S.hatLift += clamp(ay * 0.0016, -4, 14) * (S.hat > 0.5 ? 1 : 0);
    if (S.breathe) S.sq *= 1 + 0.014 * Math.sin(TAU * t / 1.5);
    S.sq *= 1 + clamp(Math.abs(vy) * 0.00007, 0, 0.1);
    // blinks
    if (['norm', 'wide', 'star'].includes(S.eyes)) for (const b of sc.blinks || [1.6, 4.4]) S.blink = Math.max(S.blink, bump(t, b, b + 0.17));
    // walking: feet step with horizontal travel
    if (S.walk && S.legs === 'stand') {
      const vx = (S.x - S1.x) / dt, sp = clamp(Math.abs(vx) / 140);
      if (sp > 0.02 && S.hop < 2) { const ph = S.x / (30 * S.sc) * 0.9;
        S.fL = [S.fL[0] + Math.sin(ph) * 15 * sp, S.fL[1] - Math.max(0, Math.cos(ph)) * 14 * sp];
        S.fR = [S.fR[0] - Math.sin(ph) * 15 * sp, S.fR[1] - Math.max(0, -Math.cos(ph)) * 14 * sp];
        S.y -= Math.abs(Math.cos(ph)) * 5 * sp; S.lean += Math.sign(vx) * 0.06 * sp; }
      if (S.hop > 3) { const k = clamp(S.hop / 40); S.fL = [S.fL[0] * (1 - 0.3 * k), S.fL[1] - 16 * k]; S.fR = [S.fR[0] * (1 - 0.3 * k), S.fR[1] - 12 * k]; }
    }
    if (sc.k && sc.k.fn) sc.k.fn(t, S);
    S.aL = armAt(t, S, sc.k && sc.k.aL, -1); S.aR = armAt(t, S, sc.k && sc.k.aR, 1);
    if (sc.k && sc.k.arms) sc.k.arms(t, S);
    return S;
  }
  RUN.state = full;
  RUN.seek = function (t0) {
    const T = RUN.T, t = ((t0 % T) + T) % T, sc = RUN.scene, ctx = RUN.ctx, oc = RUN.octx; RUN.t = t;
    for (const d of RUN.dom) if (d.el) { const o = Object.assign({ tx: 0, ty: 0, r: 0, s: 1, sx: 1, sy: 1 }, (typeof d.f === 'function' ? d.f : d.f.f)(t) || {});
      d.el.style.transform = `${d.base} translate(${o.tx}px,${o.ty}px) rotate(${o.r}deg) scale(${o.s * o.sx},${o.s * o.sy})`; }
    ctx.clearRect(0, 0, 1080, 1350); oc.clearRect(0, 0, 1080, 1350);
    const S = full(t);
    if (sc.pre) sc.pre(ctx, t, S);
    // contact shadow on the floor
    if (S.ghost > 0 && sc.shadow !== false && S.legs === 'stand') {
      const k = clamp(1 - S.hop / 260); ctx.fillStyle = `rgba(10,20,15,${0.3 * k * S.ghost})`; ctx.beginPath(); ctx.ellipse(S.x, S.y + 2, 74 * S.sc * (0.6 + 0.4 * k), 13 * S.sc * k + 2, 0, 0, TAU); ctx.fill();
    }
    const info = draw(oc, S);
    if (sc.inner) sc.inner(oc, t, S, info);
    ctx.save(); if (sc.clip) { ctx.beginPath(); sc.clip(ctx, t, S); ctx.clip('evenodd'); }
    ctx.globalAlpha = S.ghost; ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    ctx.drawImage(RUN.oc, 0, 0, 1080, 1350); ctx.restore();
    if (sc.post) sc.post(ctx, t, S, info);
    for (const ev of sc.ev || []) for (const off of [0, -T, T]) {
      const p = (t - ev.t - off) / (ev.d || 0.6); if (p <= 0 || p >= 1) continue;
      const x = typeof ev.x === 'function' ? ev.x(info, S) : ev.x, y = typeof ev.y === 'function' ? ev.y(info, S) : ev.y;
      if (ev.type === 'ripple') fx.ripple(ctx, x, y, p, ev.r); else if (ev.type === 'burst') fx.burst(ctx, x, y, p, ev.r0, ev.r1, ev.n, ev.rot);
      else if (ev.type === 'bang') fx.bang(ctx, x, y, p, ev.s, ev.txt); else if (ev.type === 'sparks') fx.sparks(ctx, x, y, p, ev.spread, ev.n, ev.seed);
      else if (ev.type === 'heart') fx.heart(ctx, x + Math.sin(p * 9) * 10, y - p * 120, (ev.s || 1) * E.back(clamp(p * 4)), 1 - seg(p, 0.7, 1), Math.sin(p * 7) * 0.2);
      else if (ev.type === 'drop') fx.drop(ctx, x, y + p * 40, ev.s || 1, 1 - seg(p, 0.75, 1));
      else if (ev.type === 'speed') fx.speed(ctx, x, y, ev.dir || 1, p, ev.len, ev.n);
    }
    return S;
  };
  window.SIBI = { P, E, K, seg2, clamp, lerp, seg, bump, wob, fx, draw, DEF, frame, shoulder, restHand, drawHat, TAU, resolveArm };
  window.SIBI_RUN = RUN;
  window.SIBI_SCENES = window.SIBI_SCENES || {};
})();
