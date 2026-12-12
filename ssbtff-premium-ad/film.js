// THE FILM — S.S.B.T.F.F Premium Class, "Pause the Clock". Pure function of t.
// Three looks: cinematic exam hall (dark, letterboxed, grain) · paper cartoon journey · flat brand motion graphics.
(function () {
  const U = globalThis.U, G = globalThis.G, Ch = globalThis.Ch, S = globalThis.SCORE, Studio = globalThis.Studio, UI = globalThis.UI, Data = globalThis.Data;
  const { BEAT, ev, T, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SAFE = G.SAFE;
  const CX = SAFE.x + SAFE.w / 2; // centre of the safe column
  const NAVY = '#0B1230', NAVY2 = '#16224F', GOLD = '#F2B84B', GOLD2 = '#FFD978', BLUE = '#3DB8FF', WHITE = '#FFFFFF';

  // ---------- cast ----------
  const SCHOOL = { outfit: 'shirt', shirt: '#FFFFFF', collar: '#FFFFFF', sleeves: 'short', shorts: '#1F3A93', shoes: '#1B1B22' };
  const TOLU = { ...SCHOOL, skin: '#6B4226', hair: '#17100C', hairStyle: 'bun', bottoms: 'skirt', build: 'slim' };
  const TUNDE = { ...SCHOOL, skin: '#5A3720', hair: '#111111', hairStyle: 'buzz', glasses: 'square', glassesColor: '#222', bottoms: 'pants' };
  const ADA = { ...SCHOOL, skin: '#80502F', hair: '#17100C', hairStyle: 'curly', bottoms: 'skirt', build: 'slim' };
  const EMEKA = { ...SCHOOL, skin: '#4A2C19', hair: '#111111', hairStyle: 'short', bottoms: 'pants', build: 'broad' };
  const TUTOR = { skin: '#5E3A22', hair: '#111111', hairStyle: 'short', facialHair: 'trimmed', outfit: 'shirt', shirt: '#2F6FD6', collar: '#2F6FD6', sleeves: 'long', bottoms: 'pants', shorts: '#2B2B3A', shoes: '#1B1B22' };
  globalThis.CAST = { Tolu: TOLU, Tunde: TUNDE, Ada: ADA, Emeka: EMEKA, Tutor: TUTOR };

  let logo = null;
  const inS = (t, name) => t >= S.S[name][0] && t < S.S[name][1];
  const since = (t, t0) => t - t0;
  const pop = (t, t0, d = 0.3, s = 2.2) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), s));
  const fadeIn = (t, t0, d = 0.25) => clamp((t - t0) / d);

  // ---------- shared helpers ----------
  function gradBg(ctx, top, bottom) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function glow(ctx, x, y, r, color, a = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
  }
  function letterbox(ctx, k = 1) {
    const h = 120 * k;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
  }
  // story text: line a (white), b (big gold), c (small)
  function storyText(ctx, t) {
    for (const L of S.lines) {
      if (t < L.t || t >= L.end) continue;
      const out = clamp((L.end - t) / 0.15);
      const y0 = SAFE.y + 70;
      ctx.save();
      ctx.globalAlpha = out;
      const pa = pop(t, L.t, 0.3), pb = pop(t, L.t + 0.12, 0.32);
      const sa = 62, sb = 96;
      ctx.save(); ctx.translate(CX, y0); ctx.scale(pa, pa);
      G.text(ctx, L.a, 0, 0, { size: sa, fam: 'Inter', weight: 800, color: WHITE, align: 'center', stroke: 'rgba(5,8,25,0.85)', strokeW: 12, boil: 0 });
      ctx.restore();
      ctx.save(); ctx.translate(CX, y0 + sb + 10); ctx.scale(pb, pb);
      fitText(ctx, L.b, 0, 0, SAFE.w - 20, sb, { fam: 'Bungee', weight: 400, color: GOLD2, stroke: 'rgba(5,8,25,0.9)', strokeW: 14 });
      ctx.restore();
      if (L.c) {
        const pc = pop(t, L.t + 0.5, 0.3);
        ctx.save(); ctx.translate(CX, y0 + sb * 2 + 10); ctx.scale(pc, pc);
        G.text(ctx, L.c, 0, 0, { size: 52, fam: 'Inter', weight: 700, color: '#CFE8FF', align: 'center', stroke: 'rgba(5,8,25,0.85)', strokeW: 10, boil: 0 });
        ctx.restore();
      }
      ctx.restore();
    }
  }
  function fitText(ctx, str, x, y, maxW, size, o) {
    const w = G.measure(ctx, str, size, o.fam, o.weight);
    const s = Math.min(size, size * maxW / w);
    G.text(ctx, str, x, y, { size: s, align: 'center', boil: 0, ...o });
  }

  // the brain from the S.S.B.T.F.F emblem (cropped from the logo itself)
  function brain(ctx, x, y, r, t, a = 1) {
    if (!logo) return;
    glow(ctx, x - r * 0.4, y, r * 2.4, 'rgba(61,184,255,0.55)', a);
    glow(ctx, x + r * 0.4, y, r * 2.4, 'rgba(242,184,75,0.55)', a);
    G.rays(ctx, x, y, { n: 18, r0: r * 1.05, r1: r * 2.6, color: 'rgba(255,230,160,0.5)', lw: 6, alpha: 0.6 * a, spin: t * 0.4 });
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.1, r * 0.82, 0, 0, Math.PI * 2); ctx.clip();
    // brain sits at about x 230-410, y 72-215 in the 640px emblem
    ctx.drawImage(logo, 228, 70, 184, 148, x - r * 1.12, y - r * 0.9, r * 2.24, r * 1.8);
    ctx.restore();
  }

  // ---------- the exam hall (cinematic) ----------
  function timerValue(t) {
    const run1 = ev.ticks.filter((x) => x <= t && x < ev.freeze).length;
    const run2 = ev.ticks.filter((x) => x <= t && x >= ev.unfreeze).length;
    return 299 - Math.max(0, run1 - 1) - run2;
  }
  const mmss = (s) => `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  function examHall(ctx, t, mode) { // mode: 'tense' | 'frozen' | 'ready'
    const warm = mode === 'ready';
    gradBg(ctx, warm ? '#1B2147' : '#070B1C', warm ? '#3A2E4A' : '#141A38');
    // ceiling light strips
    for (let i = 0; i < 3; i++) {
      const y = 260 + i * 70;
      ctx.fillStyle = `rgba(200,220,255,${0.12 - i * 0.03})`;
      ctx.fillRect(W * 0.15 + i * 40, y, W * 0.7 - i * 80, 10);
    }
    // back rows of candidates at glowing monitors
    for (let row = 0; row < 2; row++) {
      const y = 760 + row * 150, s = 0.55 + row * 0.12, n = 5 - row;
      for (let i = 0; i < n; i++) {
        const x = W * (0.12 + (i + (row % 2) * 0.5) * (0.78 / (n - 0.5)));
        ctx.fillStyle = '#0E1430';
        ctx.beginPath(); ctx.ellipse(x, y, 46 * s * 1.6, 60 * s * 1.6, 0, Math.PI, 0); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y - 105 * s, 34 * s * 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = warm ? 'rgba(120,200,255,0.35)' : 'rgba(80,160,255,0.25)';
        ctx.fillRect(x - 60 * s, y - 20 * s, 120 * s, 70 * s);
        ctx.fillStyle = '#20284A'; ctx.fillRect(x - 130 * s, y + 50 * s, 260 * s, 30 * s);
      }
    }
    // Tolu at her desk
    const frozen = mode === 'frozen';
    const tense = mode === 'tense';
    const lookUp = frozen && t > ev.brainUp;
    const shake = tense ? U.noise1(t * 20, 4) * 2 : 0;
    const p = {
      x: 470 + shake, y: 1400, pose: 'sit', s: 1.75, style: TOLU,
      eyes: frozen ? (lookUp ? 'wide' : 'normal') : tense ? 'wide' : 'normal',
      brows: tense ? 'worried' : warm ? 'determined' : 'up',
      mouth: tense ? 'wavy' : frozen ? 'o' : (t >= ev.click ? 'grin' : 'smile'),
      look: lookUp ? 0.6 : 0.8, lookY: lookUp ? -0.8 : 0.2,
      sweat: tense ? 1 : 0, blink: 0,
      handR: [700, 1250], handL: [560, 1290],
    };
    if (frozen) p.sweat = 0;
    Ch.person(ctx, p);
    // desk
    G.rrect(ctx, 80, 1290, W - 160, 60, 12, { fill: '#3B2A22', lw: 0, seed: 2 });
    G.rrect(ctx, 120, 1350, W - 240, H - 1350 + 20, 8, { fill: '#2A1D17', lw: 0, seed: 3 });
    // monitor (her screen)
    monitor(ctx, t, mode);
    // mouse
    G.ellipse(ctx, 720, 1278, 30, 18, { fill: '#D9DDE8', lw: 0, seed: 5 });
    if (mode === 'ready' && t >= ev.click) UI.tap(ctx, 720, 1270, t, ev.click, { color: 'rgba(120,255,170,0.9)', size: 90 });
    // frozen props: a hanging sweat drop and a sheet stopped mid-fall
    if (frozen) {
      ctx.save(); ctx.fillStyle = 'rgba(160,220,255,0.95)';
      ctx.beginPath(); const dx = 345, dy = 1000; ctx.moveTo(dx, dy - 26); ctx.quadraticCurveTo(dx + 18, dy, dx, dy + 12); ctx.quadraticCurveTo(dx - 18, dy, dx, dy - 26); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(200, 1150); ctx.rotate(-0.5);
      G.rrect(ctx, -70, -50, 140, 100, 4, { fill: '#F4F1EA', lw: 0, seed: 6 });
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#9AA3B8'; ctx.fillRect(-55, -30 + i * 20, 110 - (i % 2) * 30, 5); }
      ctx.restore();
    }
    // the big HUD timer
    const v = timerValue(t);
    const hy = 640;
    const red = !warm;
    const blinkOn = frozen ? Math.floor(t * 4) % 2 === 0 : true;
    G.rrect(ctx, CX - 230, hy - 95, 460, 150, 28, { fill: 'rgba(0,0,0,0.6)', lw: 0, seed: 7 });
    ctx.save(); ctx.strokeStyle = red ? 'rgba(255,70,70,0.8)' : 'rgba(120,255,170,0.8)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(CX - 230, hy - 95, 460, 150, 28); ctx.stroke(); ctx.restore();
    G.text(ctx, mmss(v), CX, hy + 30, { size: 120, fam: 'Inter', weight: 800, color: red ? '#FF4B4B' : '#7DFFB0', align: 'center', boil: 0 });
    if (frozen && blinkOn) G.text(ctx, 'PAUSED', CX, hy + 100, { size: 40, fam: 'Bungee', weight: 400, color: BLUE, align: 'center', boil: 0 });
  }

  function monitor(ctx, t, mode) {
    const x = 640, y = 1000, w = 360, h = 250;
    G.rrect(ctx, x, y, w, h, 14, { fill: '#1A1E2C', lw: 0, seed: 8 });
    const sx = x + 14, sy = y + 14, sw = w - 28, sh = h - 28;
    ctx.fillStyle = mode === 'ready' ? '#E9F6FF' : '#DCE8FF'; ctx.fillRect(sx, sy, sw, sh);
    ctx.fillStyle = '#1F3A93'; ctx.fillRect(sx, sy, sw, 34);
    G.text(ctx, 'JAMB UTME  |  PHYSICS', sx + 12, sy + 25, { size: 20, fam: 'Inter', weight: 700, color: WHITE, boil: 0 });
    if (mode === 'ready' && t >= ev.click) {
      const k = pop(t, ev.click, 0.3);
      ctx.save(); ctx.translate(sx + sw / 2, sy + sh / 2 + 20); ctx.scale(k, k);
      UI.check(ctx, 0, -40, 34, clamp((t - ev.click) / 0.3));
      G.text(ctx, 'SUBMITTED', 0, 40, { size: 38, fam: 'Bungee', weight: 400, color: '#13A35A', align: 'center', boil: 0 });
      ctx.restore();
    } else {
      G.text(ctx, 'Q38. A body of mass 2 kg...', sx + 14, sy + 70, { size: 22, fam: 'Inter', weight: 700, color: '#1B2340', boil: 0 });
      ['A', 'B', 'C', 'D'].forEach((o, i) => {
        ctx.fillStyle = '#B9C6E6'; ctx.beginPath(); ctx.arc(sx + 28, sy + 104 + i * 32, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#8D9ABA'; ctx.fillRect(sx + 50, sy + 98 + i * 32, 150 + (i * 37) % 70, 10);
      });
    }
    // stand
    ctx.fillStyle = '#1A1E2C'; ctx.fillRect(x + w / 2 - 20, y + h, 40, 40);
    // the screen glows on her face
    glow(ctx, x + w / 2, y + h / 2, 320, mode === 'ready' ? 'rgba(140,220,255,0.18)' : 'rgba(110,160,255,0.16)');
  }

  function desaturate(ctx, k) {
    if (k <= 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = k; ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.25 * k; ctx.fillStyle = '#2A6CFF'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function sceneHook(ctx, t) {
    examHall(ctx, t, 'tense');
    // slow push-in feel: dark vignette pulse on each heartbeat
    const hb = pulse(t, T(0) + Math.floor((t - T(0)) / (BEAT * 2)) * BEAT * 2, 6);
    ctx.fillStyle = `rgba(120,0,0,${0.12 * hb})`; ctx.fillRect(0, 0, W, H);
    letterbox(ctx);
  }

  function sceneFreeze(ctx, t) {
    examHall(ctx, t, 'frozen');
    desaturate(ctx, 1);
    // floating dust, stopped in the air
    for (let i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(200,230,255,0.6)'; ctx.beginPath(); ctx.arc(U.hash(i, 1) * W, 300 + U.hash(i, 2) * 1300, 2 + U.hash(i, 3) * 3, 0, 7); ctx.fill(); }
    // the brain rises out of the monitor, in colour
    const u = ease.outCubic(clamp((t - ev.brainUp) / (BEAT * 3)));
    if (t >= ev.brainUp - 0.2) {
      const bx = lerp(820, CX + 260, u), by = lerp(1120, 860, u), r = lerp(40, 140, u);
      brain(ctx, bx, by, r, t, clamp((t - ev.brainUp + 0.2) / 0.4));
    }
    // freeze flash
    const f = 0.9 * Math.exp(-(t - ev.freeze) * 10);
    if (f > 0.01) { ctx.fillStyle = `rgba(200,235,255,${f})`; ctx.fillRect(0, 0, W, H); }
    letterbox(ctx);
  }

  function vhs(ctx, t, amt) {
    // horizontal tear bands + scanlines
    const cv = ctx.canvas, k = G.scale || 1;
    for (let i = 0; i < 6; i++) {
      const y = (U.hash(i, Math.floor(t * 15)) * H) | 0, h = 20 + U.hash(i, 9, Math.floor(t * 15)) * 70;
      const dx = (U.hash(i, 3, Math.floor(t * 15)) - 0.5) * 120 * amt;
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(cv, 0, y * k, cv.width, h * k, dx * k, y * k, cv.width, h * k);
      ctx.restore();
    }
    ctx.fillStyle = `rgba(0,0,0,${0.18 * amt})`;
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
  }

  function rewindIcon(ctx, x, y, s, dir = -1, label = 'REWIND') {
    ctx.fillStyle = WHITE;
    for (let i = 0; i < 2; i++) {
      const ox = x + i * 34 * s * -dir;
      ctx.beginPath(); ctx.moveTo(ox, y); ctx.lineTo(ox - 34 * s * dir, y - 22 * s); ctx.lineTo(ox - 34 * s * dir, y + 22 * s); ctx.closePath(); ctx.fill();
    }
    G.text(ctx, label, x + 90 * s, y + 15 * s, { size: 44 * s, fam: 'Inter', weight: 800, color: WHITE, boil: 0 });
  }

  function dayCounter(ctx, t, t0, t1, from, to, y) {
    const v = Math.round(lerp(from, to, ease.inOutCubic(clamp((t - t0) / (t1 - t0)))));
    G.text(ctx, 'DAY', CX, y - 250, { size: 70, fam: 'Bungee', weight: 400, color: '#CFE8FF', align: 'center', boil: 0 });
    const landed = t >= t1;
    const k = landed ? 1 + 0.25 * pulse(t, t1, 6) : 1;
    ctx.save(); ctx.translate(CX, y); ctx.scale(k, k);
    G.text(ctx, String(v), 0, 0, { size: 260, fam: 'Bungee', weight: 400, color: landed ? GOLD2 : WHITE, align: 'center', boil: 0, stroke: '#000', strokeW: 10 });
    ctx.restore();
  }

  function sceneRewind(ctx, t) {
    gradBg(ctx, '#05060F', '#151A3A');
    const spin = -(t - ev.rewind) * 6;
    ctx.save(); ctx.translate(CX, 600); ctx.rotate(spin * 0.15); ctx.translate(-CX, -600);
    brain(ctx, CX, 600, 120, -t * 4, 0.9);
    ctx.restore();
    // calendar pages flying backwards
    for (let i = 0; i < 10; i++) {
      const u = ((t - ev.rewind) * 1.6 + i / 10) % 1;
      const x = lerp(W + 150, -150, u), y = (i % 2 ? 820 : 1480) + Math.sin(i * 2.1) * 60, r = (1 - u) * 3 + i;
      ctx.save(); ctx.translate(x, y); ctx.rotate(r);
      G.rrect(ctx, -60, -70, 120, 140, 8, { fill: '#F4F1EA', lw: 0, seed: i });
      ctx.fillStyle = '#E0473E'; ctx.fillRect(-60, -70, 120, 30);
      ctx.restore();
    }
    dayCounter(ctx, t, ev.rewind + 0.1, ev.day1, 120, 1, 1180);
    if (t >= ev.day1) {
      const k = pop(t, ev.day1 + 0.05, 0.3);
      ctx.save(); ctx.translate(CX, 1330); ctx.scale(k, k);
      G.text(ctx, '4 MONTHS EARLIER', 0, 0, { size: 64, fam: 'Inter', weight: 800, color: WHITE, align: 'center', boil: 0 });
      ctx.restore();
    }
    rewindIcon(ctx, SAFE.x + 70, SAFE.y + 40, 1, -1, 'REWIND');
    vhs(ctx, t, 1);
  }

  // ---------- the journey (paper cartoon) ----------
  function room(ctx, wall, floor) {
    G.bg(ctx, wall);
    G.poly(ctx, [[-20, 1500], [W + 20, 1500], [W + 20, H + 20], [-20, H + 20]], { fill: floor, lw: 5, seed: 41, hatch: { color: 'rgba(80,40,10,0.15)', gap: 10 } });
  }

  function bookPile(ctx, x, y, t) {
    const cols = ['#E0703E', '#2F6FD6', '#2FB36A', '#C9A227', '#8E44AD', '#E0473E', '#1F3A93'];
    for (let i = 0; i < 7; i++) {
      const wob = Math.sin(t * 3 + i) * (i * 1.6);
      G.rrect(ctx, x - 110 + wob + (i % 2) * 14, y - (i + 1) * 46, 220 - (i % 3) * 16, 42, 6, { fill: cols[i], lw: 4, seed: 50 + i });
    }
  }

  function sceneSyllabus(ctx, t) {
    room(ctx, '#F6DDB0', '#C98B5A');
    // window with a night sky
    G.rrect(ctx, 640, 560, 300, 260, 10, { fill: '#22305E', lw: 6, seed: 42 });
    for (let i = 0; i < 9; i++) G.star(ctx, 660 + U.hash(i, 5) * 260, 580 + U.hash(i, 6) * 220, 6 + U.hash(i, 7) * 5, { fill: '#FFE9A8', seed: i });
    // desk + the scary pile
    G.rrect(ctx, 40, 1240, 360, 30, 6, { fill: '#8A5A3B', lw: 5, seed: 43 });
    G.rrect(ctx, 60, 1270, 30, 230, 4, { fill: '#7A4E33', lw: 5, seed: 44 });
    G.rrect(ctx, 350, 1270, 30, 230, 4, { fill: '#7A4E33', lw: 5, seed: 45 });
    bookPile(ctx, 210, 1240, t);
    // the syllabus scroll unrolls out of her phone
    const u = ease.outCubic(clamp((t - ev.scroll) / (BEAT * 2)));
    const sx = 470, sy = 880, sw = 520, sh = 620 * u;
    if (t >= ev.scroll) {
      glow(ctx, sx + sw / 2, sy + sh / 2, 500, 'rgba(255,210,110,0.35)');
      G.rrect(ctx, sx, sy, sw, Math.max(10, sh), 10, { fill: '#FFF2CC', lw: 5, seed: 46 });
      G.rrect(ctx, sx - 16, sy - 22, sw + 32, 34, 16, { fill: '#D9A441', lw: 5, seed: 47 });
      G.rrect(ctx, sx - 16, sy + sh - 12, sw + 32, 34, 16, { fill: '#D9A441', lw: 5, seed: 48 });
      ctx.save(); ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
      G.text(ctx, 'JAMB SYLLABUS', sx + sw / 2, sy + 72, { size: 46, fam: 'Bungee', weight: 400, color: '#7A4E12', align: 'center', boil: 0.4 });
      const items = ['Topic 1', 'Topic 2', 'Topic 3', 'Topic 4', 'Topic 5', 'Topic 6'];
      items.forEach((it, i) => {
        const yy = sy + 150 + i * 76;
        const hi = i === 0 && t >= ev.topic1;
        if (hi) { G.rrect(ctx, sx + 24, yy - 46, sw - 48, 64, 12, { fill: GOLD, lw: 4, seed: 49 }); }
        G.text(ctx, it, sx + 110, yy, { size: 42, fam: 'Inter', weight: hi ? 800 : 700, color: hi ? '#3B2A00' : '#9B7B4A', boil: 0 });
        if (hi) UI.check(ctx, sx + 64, yy - 14, 22, clamp((t - ev.topic1) / 0.3));
        else { ctx.strokeStyle = '#C9A76A'; ctx.lineWidth = 4; ctx.strokeRect(sx + 46, yy - 32, 34, 34); }
      });
      ctx.restore();
    }
    const excited = t >= ev.scroll;
    Ch.person(ctx, {
      x: 250, y: 1530, s: 1.15, pose: 'stand', style: TOLU, gesture: 'phone',
      eyes: excited ? (t >= ev.topic1 ? 'happy' : 'wide') : 'normal',
      brows: excited ? 'up' : 'worried', mouth: t >= ev.topic1 ? 'grin' : excited ? 'o' : 'flat', look: 0.8, lookY: -0.3,
    });
  }

  function icon(ctx, kind, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (kind === 'dna') {
      for (let i = 0; i <= 12; i++) {
        const yy = -60 + i * 10, a = i * 0.55 + t * 3;
        const x1 = Math.sin(a) * 26, x2 = -x1;
        ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, yy); ctx.lineTo(x2, yy); ctx.stroke();
        ctx.fillStyle = '#7CF2A8'; ctx.beginPath(); ctx.arc(x1, yy, 6, 0, 7); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(x2, yy, 6, 0, 7); ctx.fill();
      }
    } else if (kind === 'rocket') {
      ctx.rotate(-0.5);
      ctx.fillStyle = '#FFB04A'; ctx.beginPath(); ctx.moveTo(-12, 40); ctx.lineTo(0, 70 + Math.sin(t * 30) * 8); ctx.lineTo(12, 40); ctx.fill();
      ctx.fillStyle = '#F4F1EA'; ctx.beginPath(); ctx.ellipse(0, 0, 22, 50, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#E0473E'; ctx.beginPath(); ctx.moveTo(-22, 20); ctx.lineTo(-38, 46); ctx.lineTo(-18, 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(22, 20); ctx.lineTo(38, 46); ctx.lineTo(18, 40); ctx.fill();
      ctx.fillStyle = '#3DB8FF'; ctx.beginPath(); ctx.arc(0, -8, 9, 0, 7); ctx.fill();
    } else if (kind === 'flask') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.moveTo(-12, -55); ctx.lineTo(12, -55); ctx.lineTo(12, -15); ctx.lineTo(42, 45); ctx.lineTo(-42, 45); ctx.lineTo(-12, -15); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#3DB8FF'; ctx.beginPath(); ctx.moveTo(-26, 12); ctx.lineTo(26, 12); ctx.lineTo(42, 45); ctx.lineTo(-42, 45); ctx.closePath(); ctx.fill();
      for (let i = 0; i < 3; i++) { const by = 10 - ((t * 40 + i * 25) % 70); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(-6 + i * 8, by, 4, 0, 7); ctx.fill(); }
    } else if (kind === 'book') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(-30, -44, -60, -36); ctx.lineTo(-60, 36); ctx.quadraticCurveTo(-30, 28, 0, 42); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(30, -44, 60, -36); ctx.lineTo(60, 36); ctx.quadraticCurveTo(30, 28, 0, 42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#C9A227'; ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-50, -20 + i * 14); ctx.lineTo(-10, -16 + i * 14); ctx.stroke(); ctx.beginPath(); ctx.moveTo(10, -16 + i * 14); ctx.lineTo(50, -20 + i * 14); ctx.stroke(); }
    }
    ctx.restore();
  }

  function door(ctx, x, y, w, h, subj, t, t0, i) {
    const open = ease.outCubic(clamp((t - t0) / 0.18));
    const k = t >= t0 ? 1 + 0.08 * pulse(t, t0, 7) : 1;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(x + w / 2), -(y + h / 2));
    // frame + glowing inside
    G.rrect(ctx, x - 14, y - 14, w + 28, h + 28, 20, { fill: subj.color, lw: 5, seed: 60 + i });
    G.rrect(ctx, x, y, w, h, 12, { fill: '#0B1230', lw: 4, seed: 70 + i });
    if (open > 0) {
      glow(ctx, x + w / 2, y + h / 2, w * 0.9, subj.color, open);
      icon(ctx, subj.icon, x + w / 2, y + h * 0.42, 1.25 * open, t);
    }
    // the door panel swings open (perspective squash towards the hinge)
    const pw = w * (1 - 0.82 * open);
    G.rrect(ctx, x, y, pw, h, 10, { fill: G.tint(subj.color, -0.25), lw: 4, seed: 80 + i });
    if (pw > 40) { ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(x + pw - 26, y + h / 2, 10, 0, 7); ctx.fill(); }
    const fl = t >= t0 ? Math.exp(-(t - t0) * 10) : 0;
    if (fl > 0.02) { ctx.fillStyle = `rgba(255,255,255,${0.85 * fl})`; ctx.fillRect(x - 14, y - 14, w + 28, h + 28); }
    ctx.restore();
    const lk = pop(t, t0, 0.3);
    if (lk > 0) {
      ctx.save(); ctx.translate(x + w / 2, y + h + 64); ctx.scale(lk, lk);
      fitText(ctx, subj.name, 0, 0, w + 20, 44, { fam: 'Bungee', weight: 400, color: WHITE, stroke: '#0B1230', strokeW: 8 });
      ctx.restore();
    }
  }

  function sceneSubjects(ctx, t) {
    gradBg(ctx, '#0B1230', '#24306A');
    for (let i = 0; i < 60; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 3 + i); ctx.fillStyle = `rgba(255,240,200,${0.3 + 0.5 * tw})`; ctx.beginPath(); ctx.arc(U.hash(i, 11) * W, U.hash(i, 12) * H, 1.5 + U.hash(i, 13) * 2.5, 0, 7); ctx.fill(); }
    const w = 290, h = 300, gx = 90, top = 470;
    const left = CX - w - gx / 2;
    S.SUBJECTS.forEach((s, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      door(ctx, left + col * (w + gx), top + row * (h + 130), w, h, s, t, ev.doors[i], i);
    });
    // the four friends cheer each door open
    const cast = [[TOLU, 180], [ADA, 400], [TUNDE, 640], [EMEKA, 860]];
    cast.forEach(([st, x], i) => {
      const opened = t >= ev.doors[i];
      const hop = opened ? Math.abs(Math.sin(Math.PI * clock.phase(t))) * 20 : 0;
      Ch.person(ctx, { x, y: 1610 - hop, s: 0.6, pose: 'stand', style: st, gesture: opened ? 'cheer' : null, eyes: opened ? 'happy' : 'normal', mouth: opened ? 'grin' : 'smile', lookY: -1 });
    });
    if (t < T(9, 3)) {
      G.text(ctx, '4 SUBJECTS', CX, SAFE.y + 120, { size: 88, fam: 'Bungee', weight: 400, color: GOLD2, align: 'center', boil: 0, stroke: '#0B1230', strokeW: 12 });
    }
  }

  function monster(ctx, x, y, s, t, cute) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const wob = Math.sin(t * 6) * 0.04;
    ctx.rotate(wob);
    // body: a purple blob (yes, a purple monster)
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r = 170 + (cute ? 0 : Math.sin(a * 5 + t * 4) * 18);
      pts.push([Math.cos(a) * r * 1.05, Math.sin(a) * r * 0.95 - 170]);
    }
    G.shape(ctx, pts, { fill: cute ? '#B98CF0' : '#6C2BB8', lw: 6, seed: 90, hatch: cute ? null : { color: 'rgba(0,0,0,0.18)', gap: 12 } });
    // eyes
    for (const ex of [-60, 60]) {
      G.ellipse(ctx, ex, -240, cute ? 36 : 34, cute ? 40 : 30, { fill: WHITE, lw: 5, seed: 91 + ex });
      ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(ex + (cute ? 0 : -6), -236, cute ? 18 : 12, 0, 7); ctx.fill();
      if (cute) { ctx.fillStyle = WHITE; ctx.beginPath(); ctx.arc(ex + 6, -244, 6, 0, 7); ctx.fill(); }
      else { ctx.strokeStyle = '#111'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ex - 40 * Math.sign(ex) * -1, -290); ctx.lineTo(ex + 30 * Math.sign(ex) * -1, -268); ctx.stroke(); }
    }
    if (cute) {
      ctx.strokeStyle = '#3A1460'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, -170, 34, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,120,160,0.6)'; ctx.beginPath(); ctx.arc(-100, -180, 20, 0, 7); ctx.arc(100, -180, 20, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = '#2A0D4A'; ctx.beginPath(); ctx.ellipse(0, -150, 90, 46, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = WHITE; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-80 + i * 30, -150); ctx.lineTo(-65 + i * 30, -118); ctx.lineTo(-50 + i * 30, -150); ctx.fill(); }
      G.text(ctx, 'MOLE', 0, -50, { size: 58, fam: 'Bungee', weight: 400, color: GOLD2, align: 'center', boil: 0.5 });
      G.text(ctx, 'CONCEPT', 0, 4, { size: 44, fam: 'Bungee', weight: 400, color: GOLD2, align: 'center', boil: 0.5 });
      // formula tentacles
      ['n = m/M', 'PV = nRT', '6.02 x 10^23'].forEach((f, i) => G.text(ctx, f, -170 + i * 170, -380 - (i % 2) * 40 + Math.sin(t * 3 + i) * 10, { size: 32, fam: 'Permanent Marker', weight: 400, color: '#E8D4FF', align: 'center' }));
    }
    ctx.restore();
  }

  function sceneMonster(ctx, t) {
    room(ctx, '#E7D3A8', '#B5835C');
    // blackboard
    G.rrect(ctx, 60, 520, W - 120, 560, 14, { fill: '#2E4638', lw: 8, seed: 100, hatch: { color: 'rgba(255,255,255,0.04)', gap: 14 } });
    G.text(ctx, 'CHEMISTRY', 120, 610, { size: 44, fam: 'Permanent Marker', weight: 400, color: 'rgba(240,240,230,0.85)' });
    const cute = t >= ev.shrink;
    // the students, scared then laughing
    const scared = !cute;
    const kids = [[TOLU, 170, 1600, 0.85], [ADA, 330, 1640, 0.68], [EMEKA, 90, 1690, 0.62]];
    // the monster grows over the board
    if (!cute) {
      const g = ease.outBack(clamp((t - ev.monster) / (BEAT * 3)), 1.4);
      const big = 0.4 + 1.05 * g;
      monster(ctx, 580 + U.noise1(t * 8, 3) * 6, 1330, big, t, false);
      if (t >= ev.chalk) {
        const u = clamp((t - ev.chalk) / (ev.shrink - ev.chalk));
        G.line(ctx, [[900, 900], [lerp(900, 380, u), lerp(900, 1300, u)]], { color: '#FFFFFF', lw: 14, seed: 101 });
      }
    } else {
      // tiny and cute, sitting in Tolu's hand
      const k = pop(t, ev.shrink, 0.4, 3);
      monster(ctx, 330, 1300, 0.36 * k, t, true);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2, u = clamp((t - ev.shrink) / 0.5);
        ctx.fillStyle = `rgba(255,255,255,${0.9 * (1 - u)})`; ctx.beginPath(); ctx.arc(330 + Math.cos(a) * 160 * u, 1230 + Math.sin(a) * 160 * u, 18 * (1 - u) + 2, 0, 7); ctx.fill();
      }
    }
    kids.forEach(([st, x, y, s], i) => Ch.person(ctx, {
      x, y, s, pose: 'stand', style: st,
      eyes: scared ? 'wide' : 'happy', brows: scared ? 'worried' : 'up', mouth: scared ? 'o' : (i === 0 ? 'open' : 'grin'), sweat: scared ? 1 : 0,
      look: 0.8, lookY: -0.6, handR: i === 0 && cute ? [330, 1300] : undefined,
    }));
    // the tutor with the chalk
    const drawing = t >= ev.chalk;
    Ch.person(ctx, { x: 900, y: 1640, s: 0.95, pose: 'stand', style: TUTOR, gesture: drawing ? 'pointUp' : 'point', eyes: cute ? 'happy' : 'normal', brows: 'determined', mouth: cute ? 'grin' : 'smile', look: -0.8 });
    const f = cute ? 0.85 * Math.exp(-(t - ev.shrink) * 10) : 0;
    if (f > 0.01) { ctx.fillStyle = `rgba(255,255,255,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  function sceneMock(ctx, t) {
    room(ctx, '#DDEBFF', '#9FB4D6');
    // 8 week cards, stamped one per beat
    const cw = 190, ch = 120, gx = 24;
    const x0 = CX - (cw * 4 + gx * 3) / 2;
    ev.weeks.forEach((tw, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      const x = x0 + col * (cw + gx), y = 620 + row * (ch + 24);
      const k = pop(t, tw, 0.25, 3);
      G.rrect(ctx, x, y, cw, ch, 14, { fill: t >= tw ? WHITE : 'rgba(255,255,255,0.35)', lw: 4, seed: 110 + i });
      G.text(ctx, `WEEK ${i + 1}`, x + cw / 2, y + 46, { size: 34, fam: 'Bungee', weight: 400, color: t >= tw ? '#1F3A93' : '#8FA2C8', align: 'center', boil: 0 });
      if (k > 0) { ctx.save(); ctx.translate(x + cw / 2, y + 88); ctx.scale(k, k); UI.check(ctx, 0, 0, 20, 1); ctx.restore(); }
    });
    // confidence meter climbs with every test (and with the melody)
    const n = ev.weeks.filter((tw) => tw <= t).length;
    const target = n / 8;
    const prev = Math.max(0, n - 1) / 8;
    const last = n ? ev.weeks[n - 1] : 0;
    const prog = n ? lerp(prev, target, ease.outBack(clamp((t - last) / 0.25))) : 0;
    const my = 960;
    G.text(ctx, 'CONFIDENCE', x0, my - 20, { size: 40, fam: 'Bungee', weight: 400, color: '#1F3A93', boil: 0 });
    const mw = cw * 4 + gx * 3;
    G.rrect(ctx, x0, my, mw, 56, 28, { fill: '#FFFFFF', lw: 4, seed: 120 });
    if (prog > 0) G.rrect(ctx, x0 + 6, my + 6, Math.max(44, (mw - 12) * prog), 44, 22, { fill: t >= ev.full ? GOLD : '#2FB36A', lw: 0, seed: 121 });
    if (t >= ev.full) {
      const k = pop(t, ev.full, 0.3);
      ctx.save(); ctx.translate(x0 + mw - 10, my - 26); ctx.scale(k, k);
      G.text(ctx, 'FULL!', 0, 0, { size: 46, fam: 'Bungee', weight: 400, color: '#E0473E', align: 'right', boil: 0 });
      ctx.restore();
    }
    // Tolu grows more confident each week
    const c = n / 8;
    Ch.person(ctx, {
      x: CX, y: 1540, s: 0.9 + 0.08 * c, pose: 'stand', style: TOLU,
      gesture: t >= ev.full ? 'cheer' : c > 0.5 ? 'thumbsUp' : null,
      eyes: c > 0.6 ? 'happy' : 'normal', brows: c < 0.3 ? 'worried' : 'determined', mouth: c < 0.3 ? 'flat' : c < 0.7 ? 'smile' : 'grin',
      lookY: -0.2,
    });
  }

  function sceneReady(ctx, t) {
    if (t < ev.breath) {
      // fast forward: DAY 1 -> DAY 120
      gradBg(ctx, '#05060F', '#151A3A');
      brain(ctx, CX, 600, 120, t * 6, 0.9);
      dayCounter(ctx, t, ev.ff + 0.05, ev.breath - 0.15, 1, 120, 1180);
      G.text(ctx, 'EXAM DAY', CX, 1330, { size: 64, fam: 'Inter', weight: 800, color: WHITE, align: 'center', boil: 0, alpha: fadeIn(t, ev.breath - 0.6, 0.2) });
      rewindIcon(ctx, SAFE.x + 70, SAFE.y + 40, 1, 1, 'FAST FORWARD');
      vhs(ctx, t, 1);
      return;
    }
    if (t < ev.unfreeze) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; } // the held breath
    examHall(ctx, t, 'ready');
    const f = 0.8 * Math.exp(-(t - ev.unfreeze) * 9);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,240,210,${f})`; ctx.fillRect(0, 0, W, H); }
    letterbox(ctx, 1 - clamp((t - ev.click) / 1.2));
  }

  // ---------- brand motion graphics ----------
  function brandBg(ctx, t) {
    gradBg(ctx, NAVY, '#1C2A66');
    G.rays(ctx, CX, 470, { n: 24, r0: 120, r1: 1600, color: 'rgba(242,184,75,0.10)', lw: 60, alpha: 1, spin: t * 0.15 });
    for (let i = 0; i < 40; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); ctx.fillStyle = `rgba(150,210,255,${0.2 + 0.4 * tw})`; ctx.beginPath(); ctx.arc(U.hash(i, 21) * W, U.hash(i, 22) * H, 2 + U.hash(i, 23) * 2, 0, 7); ctx.fill(); }
  }
  function emblem(ctx, x, y, r, t, t0) {
    if (!logo) return;
    const k = pop(t, t0, 0.45, 2.4);
    if (k <= 0) return;
    glow(ctx, x, y, r * 2, 'rgba(242,184,75,0.45)', k);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(logo, -r * 1.06, -r * 1.06, r * 2.12, r * 2.12);
    ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); ctx.restore();
  }
  function priceCard(ctx, x, y, w, h, t, t0, big, small, ribbon) {
    const k = pop(t, t0, 0.35, 2.6);
    if (k <= 0) return;
    ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
    UI.card(ctx, 0, 0, w, h, 28, { fill: ribbon ? GOLD : WHITE, shadow: true });
    fitText(ctx, big, w / 2, h * 0.52, w - 40, 92, { fam: 'Inter', weight: 800, color: '#0B1230' });
    G.text(ctx, small, w / 2, h * 0.82, { size: 40, fam: 'Inter', weight: 700, color: ribbon ? '#3B2A00' : '#4A5680', align: 'center', boil: 0 });
    if (ribbon) {
      ctx.save(); ctx.translate(w - 30, -6); ctx.rotate(0.12);
      UI.card(ctx, -150, -28, 180, 56, 28, { fill: '#E0473E' });
      G.text(ctx, ribbon, -60, 12, { size: 30, fam: 'Inter', weight: 800, color: WHITE, align: 'center', boil: 0 });
      ctx.restore();
    }
    ctx.restore();
  }

  function sceneOffer(ctx, t) {
    brandBg(ctx, t);
    emblem(ctx, CX, 430, 175, t, ev.logo);
    const a = pop(t, ev.logo + 0.25, 0.35);
    if (a > 0) {
      ctx.save(); ctx.translate(CX, 700); ctx.scale(a, a);
      G.text(ctx, 'PREMIUM CLASS', 0, 0, { size: 84, fam: 'Bungee', weight: 400, color: GOLD2, align: 'center', boil: 0, stroke: '#050816', strokeW: 10 });
      G.text(ctx, 'JAMB PREPARATION', 0, 62, { size: 42, fam: 'Inter', weight: 800, color: BLUE, align: 'center', boil: 0 });
      ctx.restore();
    }
    const cw = (SAFE.w - 40) / 2;
    priceCard(ctx, SAFE.x, 820, cw, 230, t, ev.price1, '₦6,000', 'per month');
    priceCard(ctx, SAFE.x + cw + 40, 820, cw, 230, t, ev.price2, '₦10,000', 'for 2 months', 'SAVE ₦2,000');
    const items = ['Weekly mock tests', 'Explanations in the simplest way', 'Taught according to the JAMB syllabus', 'From the beginning of the syllabus'];
    items.forEach((it, i) => {
      const t0 = ev.checks[i];
      if (t < t0) return;
      const y = 1130 + i * 72;
      const k = fadeIn(t, t0, 0.2);
      ctx.save(); ctx.globalAlpha = k; ctx.translate((1 - k) * 40, 0);
      UI.check(ctx, SAFE.x + 30, y - 16, 24, clamp((t - t0) / 0.25));
      fitTextLeft(ctx, it, SAFE.x + 74, y, SAFE.w - 90, 42);
      ctx.restore();
    });
    if (t >= ev.pills) {
      const subs = ['Biology', 'Physics', 'Chemistry', 'English'];
      let x = SAFE.x; const y = 1440;
      subs.forEach((s, i) => {
        const k = pop(t, ev.pills + i * 0.08, 0.25);
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha = clamp(k);
        const w = UI.pill(ctx, x, y, s, { bg: S.SUBJECTS[i].color, fg: WHITE, size: 30, h: 56, weight: 800 });
        ctx.restore();
        x += (w || 200) + 14;
      });
    }
    const f = 0.7 * Math.exp(-(t - ev.logo) * 9);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,245,220,${f})`; ctx.fillRect(0, 0, W, H); }
  }
  function fitTextLeft(ctx, str, x, y, maxW, size) {
    const w = G.measure(ctx, str, size, 'Inter', 700);
    G.text(ctx, str, x, y, { size: Math.min(size, size * maxW / w), fam: 'Inter', weight: 700, color: WHITE, boil: 0 });
  }

  function sceneCTA(ctx, t) {
    brandBg(ctx, t);
    const a = pop(t, ev.cta, 0.35, 2.6);
    ctx.save(); ctx.translate(CX, 470); ctx.scale(a, a);
    G.text(ctx, 'JOIN NOW', 0, 0, { size: 140, fam: 'Bungee', weight: 400, color: GOLD2, align: 'center', boil: 0, stroke: '#050816', strokeW: 14 });
    ctx.restore();
    const b = fadeIn(t, ev.cta + 0.2, 0.25);
    G.text(ctx, 'Call / WhatsApp', CX, 620, { size: 60, fam: 'Inter', weight: 800, color: WHITE, align: 'center', boil: 0, alpha: b });
    const numberCard = (num, cy, t0) => {
      const k = pop(t, t0, 0.3, 3);
      if (k <= 0) return;
      ctx.save(); ctx.translate(CX, cy); ctx.scale(k, k);
      UI.card(ctx, -SAFE.w / 2, -90, SAFE.w, 170, 30, { fill: WHITE, shadow: true });
      ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-SAFE.w / 2, -90, SAFE.w, 170, 30); ctx.stroke(); ctx.restore();
      fitText(ctx, num, 0, 30, SAFE.w - 60, 104, { fam: 'Inter', weight: 800, color: '#0B1230' });
      ctx.restore();
    };
    numberCard('0808 321 2348', 760, ev.phone);
    numberCard('0915 582 8059', 960, ev.phone2);
    const c = fadeIn(t, ev.phone2 + 0.3, 0.3);
    G.text(ctx, '₦6,000 / month  •  ₦10,000 / 2 months', CX, 1125, { size: 44, fam: 'Inter', weight: 800, color: GOLD2, align: 'center', boil: 0, alpha: c });
    const d = fadeIn(t, ev.tagline, 0.3);
    fitText(ctx, 'THINK • LEARN • TEACH • GROW', CX, 1215, SAFE.w, 46, { fam: 'Bungee', weight: 400, color: BLUE, alpha: d });
    G.text(ctx, 'Knowledge today, excellence tomorrow.', CX, 1280, { size: 42, fam: 'Inter', weight: 700, color: '#CFE8FF', align: 'center', boil: 0, alpha: d });
    emblem(ctx, CX, 1400, 95, t, ev.tagline + 0.2);
    const f = 0.7 * Math.exp(-(t - ev.cta) * 9);
    if (f > 0.01) { ctx.fillStyle = `rgba(255,245,220,${f})`; ctx.fillRect(0, 0, W, H); }
  }

  // per-section look
  function lookFor(t) {
    if (inS(t, 'syllabus') || inS(t, 'monster') || inS(t, 'mock') || inS(t, 'subjects')) return 'paper';
    return 'flat';
  }

  Studio.film({
    async init() { logo = await Studio.loadImage('assets/logo.jpg'); },
    draw(ctx, t) {
      G.setStyle(lookFor(t));
      if (inS(t, 'hook')) sceneHook(ctx, t);
      else if (inS(t, 'freeze')) sceneFreeze(ctx, t);
      else if (inS(t, 'rewind')) sceneRewind(ctx, t);
      else if (inS(t, 'syllabus')) sceneSyllabus(ctx, t);
      else if (inS(t, 'subjects')) sceneSubjects(ctx, t);
      else if (inS(t, 'monster')) sceneMonster(ctx, t);
      else if (inS(t, 'mock')) sceneMock(ctx, t);
      else if (inS(t, 'ready')) sceneReady(ctx, t);
      else if (inS(t, 'offer')) sceneOffer(ctx, t);
      else sceneCTA(ctx, t);
      // groove-start flash (the journey begins)
      const g = 0.8 * Math.exp(-(t - ev.groove) * 9);
      if (t >= ev.groove && g > 0.01) { ctx.fillStyle = `rgba(255,236,190,${g})`; ctx.fillRect(0, 0, W, H); }
      storyText(ctx, t);
    },
    post: (t) => {
      if (inS(t, 'hook') || inS(t, 'freeze') || (inS(t, 'ready') && t >= ev.unfreeze)) return { paper: 0, grain: 0.09, vignette: 0.6 };
      if (inS(t, 'rewind') || inS(t, 'ready')) return { paper: 0, grain: 0.12, vignette: 0.5 };
      if (inS(t, 'offer') || inS(t, 'cta')) return { paper: 0, grain: 0.02, vignette: 0.2 };
      return { paper: 0.45, grain: 0.04, vignette: 0.25 };
    },
    fadeOut: 0.5,
  });
})();
