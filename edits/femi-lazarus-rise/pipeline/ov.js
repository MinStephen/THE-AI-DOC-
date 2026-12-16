// Vertical overlay (1080x1920) for the Femi Lazarus short. Program time t. Library helpers from motion.js ... motion5.js.
const VW = 1080, VH = 1920, PY = 340, PB = 1412, GOLD = '#F4B740';
const E = DATA.ev, inR = (t, a, b) => t >= a && t < b;
const END = DATA.caps[DATA.caps.length - 1][1] + .1;
const wash = (ctx, a, y0 = PY, y1 = PB) => { ctx.fillStyle = `rgba(5,5,7,${a})`; ctx.fillRect(0, y0, VW, y1 - y0); };
function ub(ctx, s, x, y, F, col, al = 'center') { ctx.font = UB(F); ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }

// --- hook + title: the hook words build big in the panel (over the blurred shot), then fly up and settle as the title (MG-01 build + glide)
const HW = ['NOBODY', 'IS', 'COMING', 'TO', 'HELP', 'YOU.'];
function layout(ctx, rows, F, ys) {   // rows: [[word idx...]] -> per word [x, y, F]
  const out = []; rows.forEach((li, r) => { const f = F[r]; ctx.font = UB(f); const sp = ctx.measureText(' ').width, ws = li.map(i => ctx.measureText(HW[i]).width), tot = ws.reduce((a, b) => a + b) + sp * (li.length - 1);
    let x = VW / 2 - tot / 2; li.forEach((i, j) => { out[i] = [x, ys[r], f]; x += ws[j] + sp; }); }); return out;
}
function title(ctx, t) {
  ctx.save(); ctx.font = IN(30, 700); ctx.textBaseline = 'middle'; ctx.fillStyle = GOLD; ctx.globalAlpha = clamp(t / .2);
  ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.fillText('APOSTLE FEMI LAZARUS', VW / 2, 86); ctx.restore();
  const C = DATA.caps, H = E.hook;
  ctx.font = UB(100); const fS = 100 * 960 / ctx.measureText('NOBODY IS COMING').width, fB = 100 * 900 / ctx.measureText('NOBODY').width, fM = Math.min(fB * .62, 100 * 900 / ctx.measureText('TO HELP YOU.').width);
  const S = layout(ctx, [[0, 1, 2], [3, 4, 5]], [fS, fS], [196, 292]), B = layout(ctx, [[0], [1, 2], [3, 4, 5]], [fB, fM, fM], [780, 780 + fM * 1.35, 780 + fM * 2.6]);
  const m = qio(at(t, H - .3, .45));
  if (m < 1) { ctx.save(); ctx.globalAlpha = .45 * (1 - m); ctx.fillStyle = '#000'; ctx.fillRect(0, PY, VW, PB - PY); ctx.restore(); }
  HW.forEach((w, i) => { const t0 = C[i][0] - .05, p = at(t, t0, .2), d = i * .025, mm = qio(at(t, H - .3 + d, .45));
    const x = lerp(B[i][0], S[i][0], mm), y = lerp(B[i][1], S[i][1], mm), f = lerp(B[i][2], S[i][2], mm);
    const k = 1 + .18 * (1 - spr(p));
    blurIn(ctx, p, 14, () => { ctx.font = UB(f); const ww = ctx.measureText(w).width; pop(ctx, x + ww / 2, y - f * .35, k, () => {
      ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24 * (1 - mm); ctx.fillStyle = i === 0 ? GOLD : '#f5f5f5'; ctx.fillText(w, x, y); }); }); });
  const u = eo(at(t, H + .2, .35)); if (u > 0) { ctx.fillStyle = GOLD; ctx.font = UB(fS); ctx.fillRect(S[0][0], S[0][1] + 14, ctx.measureText('NOBODY').width * u, 7); }
}
// thin progress bar on the panel's top edge
const progress = (ctx, t) => { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(0, PY - 6, VW, 6); ctx.fillStyle = GOLD; ctx.fillRect(0, PY - 6, VW * clamp(t / END), 6); };

// --- captions under the panel: 1 to 4 words, chunk pops in, the word being said is gold, key words stay gold
function captions(ctx, t) {
  const C = DATA.chunks;
  for (let i = 0; i < C.length; i++) {
    const c = C[i], s = c[0][0] - .04, e = Math.min(c[c.length - 1][1] + .35, i + 1 < C.length ? C[i + 1][0][0] - .04 : 1e9);
    if (t < s || t >= e) continue;
    const words = c.map(w => w[2].toUpperCase());
    let F = 84; ctx.font = UB(F); const sp0 = ctx.measureText(' ').width, tot0 = words.reduce((a, w) => a + ctx.measureText(w).width, 0) + sp0 * (words.length - 1);
    if (tot0 > 960) F *= 960 / tot0; ctx.font = UB(F);
    const sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const k = 1 + .1 * (1 - spr(at(t, s, .16))), Y = 1590;
    ctx.save(); ctx.globalAlpha = clamp((t - s) / .06); ctx.translate(VW / 2, Y); ctx.scale(k, k); ctx.translate(-VW / 2, -Y);
    let x = VW / 2 - tot / 2; ctx.textBaseline = 'alphabetic';
    c.forEach((w, j) => { const on = t >= w[0] - .03, cur = on && t < w[1] + .03, em = DATA.ev.emph.includes(w[2].toLowerCase().replace(/[.,!?]/g, ''));
      ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 18;
      ctx.fillStyle = cur ? GOLD : on ? (em ? GOLD : '#ffffff') : 'rgba(255,255,255,.4)'; ctx.fillText(words[j], x, Y + F * .35); x += ws[j] + sp; });
    ctx.restore();
  }
}

// --- 1. RISE / PERISH: big word rises out of blur, the second slams in with an RGB split (MG-38 blur rise + MG-32 glitch)
function gRise(ctx, t, tp, d) {
  const a = clamp(t / .12) * (1 - at(t, d - .12, .12)); ctx.save(); ctx.globalAlpha = a; wash(ctx, .62); ctx.restore();
  ctx.save(); ctx.globalAlpha = a;
  const up = sft(at(t, tp, .3));
  blurIn(ctx, at(t, 0, .3), 22, () => ub(ctx, 'RISE', VW / 2, 850 - 90 * up, 260, GOLD), 0, 140);
  if (t >= tp - .03) { say(ctx, 'OR', VW / 2, 905 - 60 * up, 40, 700, 'rgba(255,255,255,.7)', 'center', at(t, tp - .03, .1));
    const s = 1.25 - .25 * spr(at(t, tp, .2)), j = 22 * (1 - at(t, tp, .25));
    pop(ctx, VW / 2, 1080, s, () => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ub(ctx, 'PERISH', VW / 2 - j, 1120, 172, 'rgba(255,40,60,.75)'); ub(ctx, 'PERISH', VW / 2 + j, 1120, 172, 'rgba(0,200,255,.75)'); ctx.restore(); ub(ctx, 'PERISH', VW / 2, 1120, 172, '#d9d9d9'); }); }
  ctx.restore();
}
// --- 2. MANIFEST typed in glowing mono with a block cursor (MG-33)
function gManifest(ctx, t, td, d) {
  const a = clamp(t / .12) * (1 - at(t, d - .12, .12)); ctx.save(); ctx.globalAlpha = a; wash(ctx, .6);
  const A = 'MANIFEST', B = 'or die unknown.';
  const n1 = Math.round(clamp((t - .05) / .35) * A.length), n2 = Math.round(clamp((t - td + .05) / .5) * B.length);
  glowType(ctx, A, n1, 110, 820, 150); glowType(ctx, B, n2, 116, 960, 74);
  ctx.font = MN(150); const cx = n2 > 0 ? 116 + (ctx.font = MN(74), ctx.measureText(B.slice(0, n2)).width) + 8 : 110 + (ctx.font = MN(150), ctx.measureText(A.slice(0, n1)).width) + 10;
  if (Math.floor(t * 4) % 2 === 0 || (n1 < A.length) || (n2 > 0 && n2 < B.length)) { ctx.fillStyle = GOLD; n2 > 0 ? ctx.fillRect(cx, 925, 40, 72) : ctx.fillRect(cx, 752, 72, 136); }
  ctx.restore();
}
// --- 3. label stack: black labels snap on and stack (MG-31)
function gLabels(ctx, t, ts, d) {
  const a = 1 - at(t, d - .15, .15); ctx.save(); ctx.globalAlpha = a;
  [['NO RECORD', ts[0]], ['NO ACCOMPLISHMENT', ts[1]], ['NO IMPACT', ts[2]]].forEach(([s, t0], i) => {
    const p = at(t, t0 - .04, .14); if (p <= 0) return; const y = 1052 + 108 * i;
    pop(ctx, 300, y + 45, 1.22 - .22 * spr(p), () => { ctx.save(); ctx.globalAlpha *= clamp(p * 3); label(ctx, s, 64, y, 92, 50); ctx.restore(); });
  });
  ctx.restore();
}
// --- 4. survival struck out, contribution highlighted on a paper strip (MG-30 highlight sweep)
function strip(ctx, s, y, rot, hl, strike, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(VW / 2, y); ctx.rotate(rot); ctx.font = IN(86, 800);
  const w = ctx.measureText(s).width; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#efede6'; ctx.fillRect(-w / 2 - 40, -68, w + 80, 136); ctx.shadowColor = 'transparent';
  if (hl > 0) { ctx.fillStyle = 'rgba(244,183,64,.85)'; ctx.fillRect(-w / 2 - 10, -50, (w + 20) * hl, 100); }
  ctx.fillStyle = '#141414'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(s, 0, 4);
  if (strike > 0) { ctx.strokeStyle = '#d3242f'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 - 14, 10); ctx.lineTo(-w / 2 - 14 + (w + 28) * strike, -6); ctx.stroke(); }
  ctx.restore();
}
function gHonour(ctx, t, tc, d) {
  const sw = tc - .62;                     // "Honour comes..." starts here
  if (t < sw) { const a = clamp(t / .1) * (1 - at(t, sw - .12, .12)); const i = sft(at(t, 0, .22));
    strip(ctx, 'SURVIVAL', 1240 + 60 * (1 - i), -.03, 0, eo(at(t, .45, .25)), a); }
  else { const a = clamp((t - sw) / .1) * (1 - at(t, d - .12, .12)), i = sft(at(t, sw, .22));
    strip(ctx, 'CONTRIBUTION', 1240 + 60 * (1 - i), .025, sft(at(t, tc - .02, .3)), 0, a); }
}
// --- 5. scripture card slides up over the lower panel (photo card move from the test edit)
function gVerse(ctx, t, d) {
  const i = eo(at(t, 0, .3)), o = eio(at(t, d - .28, .28)), y = 1190 + 260 * (1 - i) + 120 * o;
  ctx.save(); ctx.globalAlpha = clamp(i * 2) * (1 - o); ctx.translate(VW / 2, y); ctx.rotate((-2.5 + 1.5 * at(t, 0, d)) * Math.PI / 180);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#f3efe6'; ctx.fillRect(-440, -130, 880, 260); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#d3242f'; ctx.fillRect(-440, -130, 12, 260);
  ctx.font = MN(28, 600); ctx.fillStyle = '#9a2a20'; ctx.textBaseline = 'alphabetic'; ctx.fillText('1 SAMUEL 30:6  (KJV)', -390, -66);
  ctx.font = 'italic 400 48px Georgia, serif'; ctx.fillStyle = '#1b1b1b';
  ctx.fillText('“…but David encouraged himself', -390, 6); ctx.fillText('in the LORD his God.”', -390, 70);
  ctx.restore();
}
// --- 6. end card: colour burst into a dot (MG-25), then MOTIVATE / YOURSELF rise and the dot lands as the full stop
function gEnd(ctx, t) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  if (t < .9) { ctx.save(); ctx.translate(540 - 960, 960 - 540); G.dotburst(ctx, t); ctx.restore(); return; }
  const F = 150; ctx.font = UB(F); const w1 = ctx.measureText('MOTIVATE').width, w2 = ctx.measureText('YOURSELF').width;
  const s = Math.min(1, 960 / Math.max(w1, w2)), FF = F * s; ctx.font = UB(FF); const a1 = ctx.measureText('MOTIVATE').width, a2 = ctx.measureText('YOURSELF').width;
  riseLetters(ctx, 'MOTIVATE', (VW - a1) / 2, 930, FF, a1, t, .92, .06, '#fff');
  riseLetters(ctx, 'YOURSELF', (VW - a2) / 2 - 22, 930 + FF * 1.12, FF, a2, t, 1.02, .06, GOLD);
  const ex = (VW + a2) / 2 - 22 + 30, ey = 930 + FF * 1.12 - 14, p = eio(at(t, .9, .45));
  const x = lerp(540, ex, p), y = lerp(960, ey, p) - 160 * Math.sin(Math.PI * p), r = lerp(52, 20, p);
  disc(ctx, x, y, r, RED);
}

function OV(ctx, t) {
  title(ctx, t); progress(ctx, t);
  const rise = [E.rise[0] - .2, E.rise[2]], man = [E.manifest[0] - .22, E.manifest[3]], endT = END + .05;
  if (inR(t, ...rise)) gRise(ctx, t - rise[0], E.rise[1] - rise[0], rise[1] - rise[0]);
  if (inR(t, ...man)) gManifest(ctx, t - man[0], E.manifest[1] - man[0], man[1] - man[0]);
  if (inR(t, E.labels[0] - .05, E.labels[3])) { const t0 = E.labels[0] - .05; gLabels(ctx, t - t0, E.labels.slice(0, 3).map(x => x - t0), E.labels[3] - t0); }
  if (inR(t, E.honour[0] - .1, E.honour[2])) { const t0 = E.honour[0] - .1; gHonour(ctx, t - t0, E.honour[1] - t0, E.honour[2] - t0); }
  if (inR(t, E.verse[0] - .05, E.verse[1])) gVerse(ctx, t - E.verse[0] + .05, E.verse[1] - E.verse[0] + .05);
  if (t >= E.hook && !inR(t, ...rise) && !inR(t, ...man) && t < endT) captions(ctx, t);
  if (t >= endT) gEnd(ctx, t - endT);
}
