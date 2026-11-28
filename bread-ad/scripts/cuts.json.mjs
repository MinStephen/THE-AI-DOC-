// same cut table as src/theme.ts (kept in sync by hand: CUT_BEATS + 104 BPM)
const BEAT = 30 * 60 / 104;
const CUT_BEATS = [6, 4, 8, 5, 5, 5, 5, 12, 8, 3, 5, 6, 5];
const e = CUT_BEATS.reduce((a, b) => [...a, a[a.length - 1] + b], [0]).map((b) => Math.round(b * BEAT));
export const CUTS = CUT_BEATS.map((_, i) => [e[i], e[i + 1]]);
