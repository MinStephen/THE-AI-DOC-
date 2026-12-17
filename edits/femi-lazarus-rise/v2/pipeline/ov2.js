// v2 overlay (1080x1920, full frame). Program time t. Library helpers from motion.js ... motion5.js.
// Only text and the library graphics sit on the picture: no title band, no progress bar, no end card.
const VW = 1080, VH = 1920, GOLD = '#F4B740', PURPLE = '#6a2e9a', PURPLE2 = '#8d4fd6';
const E = DATA.ev, inR = (t, a, b) => t >= a && t < b, HK = E.hook;
const wash = (ctx, a) => { ctx.fillStyle = `rgba(5,5,7,${a})`; ctx.fillRect(0, 0, VW, VH); };
function ub(ctx, s, x, y, F, col, al = 'center') { ctx.font = UB(F); ctx.textAlign = al; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = col; ctx.fillText(s, x, y); ctx.textAlign = 'left'; }
// soft dark gradient behind the caption area so white text reads on any shot
function captionShade(ctx, a) { const g = ctx.createLinearGradient(0, 1250, 0, 1800); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.55, `rgba(0,0,0,${.42 * a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 1250, VW, 550); }

// --- hook: words build big over the B-roll (MG-01 / MG-39 build), then push past camera and blur away
const HW = ['NOBODY', 'IS', 'COMING', 'TO', 'HELP', 'YOU.'];
function hook(ctx, t) {
  const C = DATA.caps; wash(ctx, .22);
  ctx.font = UB(100); const fB = 100 * 920 / ctx.measureText('NOBODY').width, fM = 100 * 900 / ctx.measureText('TO HELP YOU.').width;
  const rows = [[0], [1, 2], [3, 4, 5]], F = [fB, fM, fM], ys = [820, 820 + fM * 1.3, 820 + fM * 2.55];
  const out = at(t, HK - .16, .22);
  ctx.save(); if (out > 0) { ctx.globalAlpha = 1 - out; ctx.filter = `blur(${(16 * out).toFixed(1)}px)`; zoomAt(ctx, 1 + .35 * out * out, VW / 2, 960); }
  rows.forEach((li, r) => { ctx.font = UB(F[r]); const sp = ctx.measureText(' ').width, ws = li.map(i => ctx.measureText(HW[i]).width), tot = ws.reduce((a, b) => a + b) + sp * (li.length - 1);
    let x = VW / 2 - tot / 2; li.forEach((i, j) => { const p = at(t, C[i][0] - .05, .2), xx = x, f = F[r];
      blurIn(ctx, p, 14, () => { ctx.font = UB(f); const ww = ctx.measureText(HW[i]).width; pop(ctx, xx + ww / 2, ys[r] - f * .35, 1 + .18 * (1 - spr(p)), () => {
        ctx.textBaseline = 'alphabetic'; ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 30; ctx.fillStyle = i === 0 ? GOLD : '#f5f5f5'; ctx.fillText(HW[i], xx, ys[r]); }); }, 0, 26);
      x += ws[j] + sp; }); });
  const u = eo(at(t, C[0][1], .3)); if (u > 0) { ctx.font = UB(fB); const w = ctx.measureText('NOBODY').width; ctx.fillStyle = GOLD; ctx.fillRect(VW / 2 - w / 2, ys[0] + 18, w * u, 10); }
  ctx.restore();
}

// --- captions: 1 to 4 words, chunk pops in, the word being said is gold, key words stay gold
function captions(ctx, t) {
  const C = DATA.chunks;
  for (let i = 0; i < C.length; i++) {
    const c = C[i], s = c[0][0] - .04, e = Math.min(c[c.length - 1][1] + .35, i + 1 < C.length ? C[i + 1][0][0] - .04 : 1e9);
    if (t < s || t >= e) continue;
    captionShade(ctx, 1);
    const words = c.map(w => w[2].toUpperCase());
    let F = 86; ctx.font = UB(F); const sp0 = ctx.measureText(' ').width, tot0 = words.reduce((a, w) => a + ctx.measureText(w).width, 0) + sp0 * (words.length - 1);
    if (tot0 > 940) F *= 940 / tot0; ctx.font = UB(F);
    const sp = ctx.measureText(' ').width, ws = words.map(w => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const k = 1 + .1 * (1 - spr(at(t, s, .16))), Y = 1520;
    ctx.save(); ctx.globalAlpha = clamp((t - s) / .06); ctx.translate(VW / 2, Y); ctx.scale(k, k); ctx.translate(-VW / 2, -Y);
    let x = VW / 2 - tot / 2; ctx.textBaseline = 'alphabetic';
    c.forEach((w, j) => { const on = t >= w[0] - .03, cur = on && t < w[1] + .03, em = DATA.ev.emph.includes(w[2].toLowerCase().replace(/[.,!?]/g, ''));
      ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeText(words[j], x, Y + F * .35);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16;
      ctx.fillStyle = cur ? GOLD : on ? (em ? GOLD : '#ffffff') : 'rgba(255,255,255,.45)'; ctx.fillText(words[j], x, Y + F * .35); ctx.shadowBlur = 0; x += ws[j] + sp; });
    ctx.restore();
  }
}

// --- RISE / PERISH over the climber: blur rise + RGB split slam (MG-38 + MG-32)
function gRise(ctx, t, tp, d) {
  const a = clamp(t / .12) * (1 - at(t, d - .12, .12)); ctx.save(); ctx.globalAlpha = a; wash(ctx, .42);
  const up = sft(at(t, tp, .3));
  blurIn(ctx, at(t, 0, .3), 22, () => { ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ub(ctx, 'RISE', VW / 2, 860 - 90 * up, 270, GOLD); }, 0, 140);
  if (t >= tp - .03) { say(ctx, 'OR', VW / 2, 915 - 60 * up, 42, 700, 'rgba(255,255,255,.8)', 'center', at(t, tp - .03, .1));
    const s = 1.25 - .25 * spr(at(t, tp, .2)), j = 22 * (1 - at(t, tp, .25));
    pop(ctx, VW / 2, 1090, s, () => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ub(ctx, 'PERISH', VW / 2 - j, 1130, 176, 'rgba(255,40,60,.75)'); ub(ctx, 'PERISH', VW / 2 + j, 1130, 176, 'rgba(0,200,255,.75)'); ctx.restore(); ub(ctx, 'PERISH', VW / 2, 1130, 176, '#e2e2e2'); }); }
  ctx.restore();
}
// --- MANIFEST typed in glowing mono with a block cursor (MG-33)
function gManifest(ctx, t, td, d) {
  const a = clamp(t / .12) * (1 - at(t, d - .12, .12)); ctx.save(); ctx.globalAlpha = a; wash(ctx, .62);
  const A = 'MANIFEST', B = 'or die unknown.';
  const n1 = Math.round(clamp((t - .05) / .35) * A.length), n2 = Math.round(clamp((t - td + .05) / .5) * B.length);
  glowType(ctx, A, n1, 110, 860, 150); glowType(ctx, B, n2, 116, 1000, 74);
  ctx.font = MN(74); const w2 = ctx.measureText(B.slice(0, n2)).width; ctx.font = MN(150); const w1 = ctx.measureText(A.slice(0, n1)).width;
  if (Math.floor(t * 4) % 2 === 0 || n1 < A.length || (n2 > 0 && n2 < B.length)) { ctx.fillStyle = GOLD; n2 > 0 ? ctx.fillRect(116 + w2 + 8, 965, 40, 72) : ctx.fillRect(110 + w1 + 10, 792, 72, 136); }
  ctx.restore();
}
// --- label stack top-left, clear of his eyes (MG-31)
function gLabels(ctx, t, ts, d) {
  const a = 1 - at(t, d - .15, .15); ctx.save(); ctx.globalAlpha = a;
  [['NO RECORD', ts[0]], ['NO ACCOMPLISHMENT', ts[1]], ['NO IMPACT', ts[2]]].forEach(([s, t0], i) => {
    const p = at(t, t0 - .04, .14); if (p <= 0) return; const y = 236 + 104 * i;
    pop(ctx, 260, y + 44, 1.22 - .22 * spr(p), () => { ctx.save(); ctx.globalAlpha *= clamp(p * 3); label(ctx, s, 56, y, 88, 48); ctx.restore(); });
  });
  ctx.restore();
}
// --- survival struck out, contribution highlighted on a paper strip (MG-30)
function strip(ctx, s, y, rot, hl, strike, a) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(VW / 2, y); ctx.rotate(rot); ctx.font = IN(90, 800);
  const w = ctx.measureText(s).width; ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; ctx.fillStyle = '#efede6'; ctx.fillRect(-w / 2 - 40, -70, w + 80, 140); ctx.shadowColor = 'transparent';
  if (hl > 0) { ctx.fillStyle = 'rgba(244,183,64,.88)'; ctx.fillRect(-w / 2 - 10, -52, (w + 20) * hl, 104); }
  ctx.fillStyle = '#141414'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(s, 0, 4);
  if (strike > 0) { ctx.strokeStyle = '#d3242f'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2 - 14, 10); ctx.lineTo(-w / 2 - 14 + (w + 28) * strike, -6); ctx.stroke(); }
  ctx.restore();
}
function gHonour(ctx, t, tc, d) {
  const sw = tc - .62;
  if (t < sw) { const a = clamp(t / .1) * (1 - at(t, sw - .12, .12)), i = sft(at(t, 0, .22)); strip(ctx, 'SURVIVAL', 1130 + 60 * (1 - i), -.03, 0, eo(at(t, .45, .25)), a); }
  else { const a = clamp((t - sw) / .1) * (1 - at(t, d - .12, .12)), i = sft(at(t, sw, .22)); strip(ctx, 'CONTRIBUTION', 1130 + 60 * (1 - i), .025, sft(at(t, tc - .02, .3)), 0, a); }
}
// --- scripture card slides up over the Bible shot
function gVerse(ctx, t, d) {
  const i = eo(at(t, 0, .3)), o = eio(at(t, d - .28, .28)), y = 1080 + 260 * (1 - i) + 120 * o;
  ctx.save(); ctx.globalAlpha = clamp(i * 2) * (1 - o); ctx.translate(VW / 2, y); ctx.rotate((-2.5 + 1.5 * at(t, 0, d)) * Math.PI / 180);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; ctx.fillStyle = '#f3efe6'; ctx.fillRect(-450, -140, 900, 280); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#d3242f'; ctx.fillRect(-450, -140, 12, 280);
  ctx.font = MN(30, 600); ctx.fillStyle = '#9a2a20'; ctx.textBaseline = 'alphabetic'; ctx.fillText('1 SAMUEL 30:6  (KJV)', -398, -70);
  ctx.font = 'italic 400 52px Georgia, serif'; ctx.fillStyle = '#1b1b1b';
  ctx.fillText('“…but David encouraged himself', -398, 8); ctx.fillText('in the LORD his God.”', -398, 76);
  ctx.restore();
}
// one copy of the text, centred on the visible part of the ribbon, drifting by `drift` px
function bandText(ctx, A, B, th, amp, txt, F, drift, col) {
  ctx.font = IN(F, 700); const w = ctx.measureText(txt).width * .72, L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const d0 = L / 2 - w / 2 + drift;
  ribbon(ctx, A, B, th, amp, txt + ' '.repeat(120), F, -d0, col, '#fff');
}
// --- credit: two purple ribbons wave across the frame and carry the name (MG-26 ribbons), in the room's purple
function gCredit(ctx, t, d) {
  const a = 1 - at(t, d - .35, .35), p1 = qio(at(t, 0, .45)), p2 = qio(at(t, .12, .45));
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, 860, 0, 1700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 860, VW, 840);
  ctx.save(); ctx.beginPath(); ctx.rect(VW * (1 - p2), 0, VW * p2 + 2, VH); ctx.clip();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30;
  bandText(ctx, [-180, 1300], [1260, 1440], 108, 14, 'FULL STACK DIGITAL CREATIVE', 58, -40 + 50 * t, PURPLE2); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, VW * p1 + 2, VH); ctx.clip();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 36;
  bandText(ctx, [-180, 1250], [1260, 1060], 210, 20, 'STEPHEN WISDOM', 128, 40 - 60 * t, PURPLE); ctx.restore();
  ctx.restore();
}

function OV(ctx, t) {
  const rise = [E.rise[0] - .2, E.rise[2]], man = [E.manifest[0] - .22, E.manifest[3]], cr = E.credit;
  if (t < HK + .08) hook(ctx, t);
  if (inR(t, ...rise)) gRise(ctx, t - rise[0], E.rise[1] - rise[0], rise[1] - rise[0]);
  if (inR(t, ...man)) gManifest(ctx, t - man[0], E.manifest[1] - man[0], man[1] - man[0]);
  if (inR(t, E.labels[0] - .05, E.labels[3])) { const t0 = E.labels[0] - .05; gLabels(ctx, t - t0, E.labels.slice(0, 3).map(x => x - t0), E.labels[3] - t0); }
  if (inR(t, E.honour[0] - .1, E.honour[2])) { const t0 = E.honour[0] - .1; gHonour(ctx, t - t0, E.honour[1] - t0, E.honour[2] - t0); }
  if (inR(t, E.verse[0] - .05, E.verse[1])) gVerse(ctx, t - E.verse[0] + .05, E.verse[1] - E.verse[0] + .05);
  if (t >= HK && !inR(t, ...rise) && !inR(t, ...man) && t < cr[0]) captions(ctx, t);
  if (t >= cr[0]) gCredit(ctx, t - cr[0], cr[1] - cr[0]);
}
