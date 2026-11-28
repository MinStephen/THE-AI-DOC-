// Shared look for Stephen Wisdom's X profile: deep emerald-black, engraved gold "banknote" line work.
const GOLD = ['#8A6A2B', '#E9CF86', '#F7E7B4', '#C79A3E', '#8A6A2B'];

// Guilloche: interlaced sine bands, like the security engraving on a banknote.
function guilloche(w, h, {bands = 7, lines = 9, amp = 26, period = 340, o = 0.07, color = '#E9CF86', seed = 0} = {}) {
  let paths = '';
  for (let b = 0; b < bands; b++) {
    const cy = (h / (bands - 1)) * b;
    for (let l = 0; l < lines; l++) {
      const ph = (l / lines) * Math.PI * 2 + seed + b;
      let d = '';
      for (let x = -20; x <= w + 20; x += 6) {
        const y = cy + Math.sin((x / period) * Math.PI * 2 + ph) * amp + Math.sin((x / (period * 0.37)) * Math.PI * 2 - ph) * amp * 0.25;
        d += (x === -20 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
      }
      paths += `<path d="${d}" fill="none" stroke="${color}" stroke-width="0.7" opacity="${o}"/>`;
    }
  }
  return paths;
}

// Rosette: concentric epicycloid rings (another banknote motif).
function rosette(cx, cy, r, {rings = 14, petals = 18, o = 0.08, color = '#E9CF86'} = {}) {
  let p = '';
  for (let k = 0; k < rings; k++) {
    const rr = r * (0.35 + (0.65 * k) / rings);
    let d = '';
    for (let t = 0; t <= 360; t += 2) {
      const a = (t * Math.PI) / 180;
      const rad = rr + Math.sin(a * petals + k * 0.45) * (r * 0.06);
      d += (t === 0 ? 'M' : 'L') + (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1) + ' ';
    }
    p += `<path d="${d}Z" fill="none" stroke="${color}" stroke-width="0.6" opacity="${o}"/>`;
  }
  return p;
}

module.exports = {GOLD, guilloche, rosette};
