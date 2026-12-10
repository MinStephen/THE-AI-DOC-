// Food stickers drawn in code (no stock photos): each is a cut-out with a white sticker border.
// draw*(ctx, s) paints the item centred on the origin, about s px across.
import { springU, E, prog, wobble, clamp } from './motion.js';

const K = (ctx, path, fillStyle) => { ctx.fillStyle = fillStyle; ctx.fill(path); };

function apple(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(0, -r * 0.62);
  p.bezierCurveTo(r * 0.5, -r * 1.0, r * 1.1, -r * 0.6, r * 0.95, r * 0.05);
  p.bezierCurveTo(r * 0.85, r * 0.75, r * 0.4, r * 1.0, 0, r * 0.82);
  p.bezierCurveTo(-r * 0.4, r * 1.0, -r * 0.85, r * 0.75, -r * 0.95, r * 0.05);
  p.bezierCurveTo(-r * 1.1, -r * 0.6, -r * 0.5, -r * 1.0, 0, -r * 0.62);
  return [p, (c) => {
    const g = c.createRadialGradient(-r * 0.35, -r * 0.3, r * 0.1, 0, 0, r * 1.1);
    g.addColorStop(0, '#FF5A4E'); g.addColorStop(1, '#A3121A'); K(c, p, g);
    c.strokeStyle = '#5A3A1E'; c.lineWidth = s * 0.05; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -r * 0.6); c.quadraticCurveTo(r * 0.05, -r * 0.95, r * 0.15, -r * 1.1); c.stroke();
    const l = new Path2D(); l.ellipse(r * 0.38, -r * 0.92, r * 0.3, r * 0.14, -0.5, 0, Math.PI * 2); K(c, l, '#3E9B3A');
    const h = new Path2D(); h.ellipse(-r * 0.45, -r * 0.25, r * 0.12, r * 0.25, 0.4, 0, Math.PI * 2); K(c, h, 'rgba(255,255,255,0.45)');
  }];
}

function orange(ctx, s) {
  const r = s / 2, p = new Path2D(); p.arc(0, 0, r, 0, Math.PI * 2);
  return [p, (c) => {
    K(c, p, '#F08A12');
    const pith = new Path2D(); pith.arc(0, 0, r * 0.86, 0, Math.PI * 2); K(c, pith, '#FFE6B8');
    for (let i = 0; i < 9; i++) {
      const a0 = (i / 9) * Math.PI * 2 + 0.06, a1 = ((i + 1) / 9) * Math.PI * 2 - 0.06;
      const seg = new Path2D(); seg.moveTo(Math.cos((a0 + a1) / 2) * r * 0.08, Math.sin((a0 + a1) / 2) * r * 0.08);
      seg.arc(0, 0, r * 0.78, a0, a1); seg.closePath(); K(c, seg, i % 2 ? '#FFA22E' : '#FF9416');
    }
  }];
}

function strawberry(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(0, r);
  p.bezierCurveTo(-r * 0.9, r * 0.3, -r * 1.0, -r * 0.7, 0, -r * 0.62);
  p.bezierCurveTo(r * 1.0, -r * 0.7, r * 0.9, r * 0.3, 0, r);
  return [p, (c) => {
    const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#F2333B'); g.addColorStop(1, '#B3101D'); K(c, p, g);
    c.fillStyle = '#FFE28A';
    for (let i = 0; i < 14; i++) { const x = (((i * 37) % 13) / 13 - 0.5) * r * 1.1, y = (((i * 23) % 11) / 11 - 0.35) * r * 1.2; c.beginPath(); c.ellipse(x, y, r * 0.04, r * 0.07, 0, 0, 7); c.fill(); }
    c.fillStyle = '#2F8A2E';
    for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -r * 0.62); c.rotate(-1.2 + i * 0.6); c.beginPath(); c.ellipse(0, -r * 0.18, r * 0.1, r * 0.26, 0, 0, 7); c.fill(); c.restore(); }
  }];
}

function grapes(ctx, s) {
  const r = s / 2, p = new Path2D(), pts = [];
  const rows = [[-0.45, -0.1, 0.25, 0.6].map((x) => [x, -0.45]), [-0.28, 0.08, 0.44].map((x) => [x, -0.08]), [-0.12, 0.25].map((x) => [x, 0.28]), [[0.06, 0.62]]];
  rows.flat().forEach(([x, y]) => { pts.push([x * r, y * r]); p.moveTo(x * r + r * 0.23, y * r); p.arc(x * r, y * r, r * 0.23, 0, Math.PI * 2); });
  return [p, (c) => {
    pts.forEach(([x, y]) => {
      const g = c.createRadialGradient(x - r * 0.08, y - r * 0.08, 1, x, y, r * 0.24); g.addColorStop(0, '#9B6BD6'); g.addColorStop(1, '#4A1F7A');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 0.22, 0, 7); c.fill();
    });
    c.strokeStyle = '#5A3A1E'; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(0, -r * 0.65); c.lineTo(r * 0.12, -r * 0.95); c.stroke();
    c.fillStyle = '#3E9B3A'; c.beginPath(); c.ellipse(-r * 0.25, -r * 0.82, r * 0.28, r * 0.13, 0.3, 0, 7); c.fill();
  }];
}

function banana(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(-r, -r * 0.35);
  p.quadraticCurveTo(-r * 0.2, r * 0.85, r * 0.95, -r * 0.2);
  p.quadraticCurveTo(r * 0.85, r * 0.25, 0, r * 0.45);
  p.quadraticCurveTo(-r * 0.75, r * 0.4, -r, -r * 0.35);
  return [p, (c) => {
    const g = c.createLinearGradient(0, -r * 0.3, 0, r * 0.5); g.addColorStop(0, '#FFE14D'); g.addColorStop(1, '#E3B514'); K(c, p, g);
    c.fillStyle = '#4A3A1A'; c.beginPath(); c.arc(-r * 0.98, -r * 0.33, r * 0.06, 0, 7); c.arc(r * 0.94, -r * 0.18, r * 0.06, 0, 7); c.fill();
  }];
}

function watermelon(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(-r, -r * 0.35); p.arc(0, -r * 0.35, r, 0, Math.PI); p.closePath();
  return [p, (c) => {
    K(c, p, '#2E7D32');
    const w = new Path2D(); w.moveTo(-r * 0.92, -r * 0.35); w.arc(0, -r * 0.35, r * 0.92, 0, Math.PI); w.closePath(); K(c, w, '#E8F5C8');
    const f = new Path2D(); f.moveTo(-r * 0.84, -r * 0.35); f.arc(0, -r * 0.35, r * 0.84, 0, Math.PI); f.closePath(); K(c, f, '#F0435A');
    c.fillStyle = '#1A1A1A';
    [[-0.45, -0.1], [0, 0.05], [0.45, -0.1], [-0.2, 0.25], [0.22, 0.25], [0, 0.45]].forEach(([x, y]) => { c.beginPath(); c.ellipse(x * r, y * r, r * 0.04, r * 0.07, 0, 0, 7); c.fill(); });
  }];
}

function avocado(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(0, -r);
  p.bezierCurveTo(r * 0.5, -r, r * 0.45, -r * 0.3, r * 0.75, r * 0.3);
  p.bezierCurveTo(r * 0.95, r * 0.9, -r * 0.95, r * 0.9, -r * 0.75, r * 0.3);
  p.bezierCurveTo(-r * 0.45, -r * 0.3, -r * 0.5, -r, 0, -r);
  return [p, (c) => {
    K(c, p, '#2F5A1E');
    c.save(); c.scale(0.86, 0.88); c.translate(0, r * 0.06); K(c, p, '#D7E58A'); c.restore();
    const g = c.createRadialGradient(-r * 0.1, r * 0.2, 2, 0, r * 0.3, r * 0.32); g.addColorStop(0, '#B07A45'); g.addColorStop(1, '#6B3F1C');
    c.fillStyle = g; c.beginPath(); c.arc(0, r * 0.3, r * 0.3, 0, 7); c.fill();
  }];
}

function heart(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.moveTo(0, r * 0.85);
  p.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.6, -r * 1.05, 0, -r * 0.4);
  p.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.3, -r * 0.1, 0, r * 0.85);
  return [p, (c) => {
    const g = c.createRadialGradient(-r * 0.3, -r * 0.4, 2, 0, 0, r); g.addColorStop(0, '#FF4D5E'); g.addColorStop(1, '#9E0C1C'); K(c, p, g);
  }];
}

function syringe(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.rect(-r * 0.75, -r * 0.16, r * 1.2, r * 0.32); p.rect(r * 0.45, -r * 0.05, r * 0.55, r * 0.1); p.rect(-r * 1.0, -r * 0.08, r * 0.25, r * 0.16); p.rect(-r * 1.05, -r * 0.3, r * 0.08, r * 0.6);
  return [p, (c) => {
    c.fillStyle = '#E8EEF2'; c.fillRect(-r * 0.75, -r * 0.16, r * 1.2, r * 0.32);
    c.fillStyle = '#B3121F'; c.fillRect(-r * 0.3, -r * 0.12, r * 0.72, r * 0.24);
    c.fillStyle = '#333'; c.fillRect(r * 0.45, -r * 0.02, r * 0.55, r * 0.04); c.fillRect(-r * 1.0, -r * 0.06, r * 0.27, r * 0.12); c.fillRect(-r * 1.05, -r * 0.3, r * 0.08, r * 0.6);
    c.strokeStyle = '#333'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-r * 0.6 + i * r * 0.18, -r * 0.16); c.lineTo(-r * 0.6 + i * r * 0.18, -r * 0.04); c.stroke(); }
  }];
}

function soda(ctx, s) {
  const r = s / 2, p = new Path2D(); p.roundRect(-r * 0.45, -r, r * 0.9, r * 2, r * 0.12);
  return [p, (c) => {
    const g = c.createLinearGradient(-r * 0.45, 0, r * 0.45, 0); g.addColorStop(0, '#8E0E16'); g.addColorStop(0.35, '#E8222E'); g.addColorStop(1, '#7A0A12'); K(c, p, g);
    c.fillStyle = '#C9CDD2'; c.fillRect(-r * 0.45, -r, r * 0.9, r * 0.14); c.fillRect(-r * 0.45, r * 0.86, r * 0.9, r * 0.14);
    c.save(); c.translate(0, 0); c.rotate(-Math.PI / 2); c.fillStyle = '#FFF'; c.font = `900 ${r * 0.42}px UI`; c.textAlign = 'center'; c.fillText('RED 40', 0, r * 0.14); c.restore();
  }];
}

function candy(ctx, s) {
  const r = s / 2, p = new Path2D();
  p.ellipse(0, 0, r * 0.5, r * 0.38, 0, 0, Math.PI * 2);
  p.moveTo(-r * 0.45, 0); p.lineTo(-r, -r * 0.4); p.lineTo(-r, r * 0.4); p.closePath();
  p.moveTo(r * 0.45, 0); p.lineTo(r, -r * 0.4); p.lineTo(r, r * 0.4); p.closePath();
  return [p, (c) => {
    K(c, p, '#E8222E');
    c.strokeStyle = '#FFF'; c.lineWidth = s * 0.05;
    for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-r * 0.3 + i * r * 0.25, -r * 0.34); c.lineTo(r * 0.0 + i * r * 0.25, r * 0.34); c.stroke(); }
  }];
}

function donut(ctx, s) {
  const r = s / 2, p = new Path2D(); p.arc(0, 0, r, 0, Math.PI * 2); p.moveTo(r * 0.3, 0); p.arc(0, 0, r * 0.3, 0, Math.PI * 2, true);
  return [p, (c) => {
    K(c, p, '#D69A52');
    const ic = new Path2D(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = r * (0.88 + 0.06 * Math.sin(i * 1.7)); i ? ic.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : ic.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ic.closePath(); ic.moveTo(r * 0.38, 0); ic.arc(0, 0, r * 0.38, 0, Math.PI * 2, true); c.fillStyle = '#FF5FA2'; c.fill(ic, 'evenodd');
    const cols = ['#FFE14D', '#4FC3F7', '#FFF', '#7CFC6A', '#E8222E'];
    for (let i = 0; i < 16; i++) { const a = i * 2.4, rr = r * (0.5 + 0.3 * ((i * 7) % 5) / 5); c.save(); c.translate(Math.cos(a) * rr, Math.sin(a) * rr); c.rotate(i); c.fillStyle = cols[i % 5]; c.fillRect(-r * 0.08, -r * 0.025, r * 0.16, r * 0.05); c.restore(); }
  }];
}

export const FOODS = { apple, orange, strawberry, grapes, banana, watermelon, avocado, heart, syringe, soda, candy, donut };

// A sticker: white border, soft shadow, then the art.
export function sticker(ctx, kind, x, y, s, rot = 0, sc = 1) {
  if (sc <= 0.001) return;
  const [p, art] = FOODS[kind](ctx, s);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = s * 0.12; ctx.shadowOffsetY = s * 0.06;
  ctx.strokeStyle = '#FFFFFF'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.12; ctx.stroke(p);
  ctx.restore();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.12; ctx.stroke(p);
  ctx.fillStyle = '#FFFFFF'; ctx.fill(p);
  art(ctx);
  ctx.restore();
}

// Pops in on beat u0 with a bouncy overshoot, bobs gently, and shrinks out at u1.
export function pop(ctx, u, kind, x, y, s, u0, u1 = 1e9, rot = 0, seed = 1) {
  const k = springU(u, u0, { stiffness: 300, damping: 11 });
  if (k <= 0) return;
  const out = u1 < 1e8 ? E.inBack(prog(u, u1, u1 + 0.5), 1.6) : 0;
  const sc = k * (1 - out);
  if (sc <= 0.001) return;
  const bob = Math.sin((u - u0) * 1.7 + seed) * s * 0.03;
  const r = rot + wobble(u - u0, 1.4, 3) * 0.25 + Math.sin((u - u0) * 1.1 + seed * 2) * 0.04;
  sticker(ctx, kind, x, y + bob, s, r, sc);
}
