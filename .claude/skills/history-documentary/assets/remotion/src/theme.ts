// Design tokens for the history-documentary grammar (see references/visual-grammar.md).
export type PaletteName = 'rosso' | 'aidoc';

export type Palette = {
  black: string;
  cream: string;
  sepiaShadow: string;
  amber: string;
  accent: string;
  accent2: string;
  caption: string;
  /** CSS filter applied to archival plates. */
  archivalGrade: string;
};

export const PALETTES: Record<PaletteName, Palette> = {
  // Reference look: sepia archival + Ferrari red accent.
  rosso: {
    black: '#0B0B0C',
    cream: '#E8DCC4',
    sepiaShadow: '#2A221A',
    amber: '#E9A54B',
    accent: '#D8323C',
    accent2: '#E9A54B',
    caption: '#F4F1EA',
    archivalGrade: 'sepia(0.55) saturate(0.7) contrast(1.08) brightness(0.92)',
  },
  // THE AIDOC series: night slate + cyan, violet for the rival.
  aidoc: {
    black: '#0E131A',
    cream: '#F4F7FA',
    sepiaShadow: '#161D27',
    amber: '#E9A54B',
    accent: '#4FE8E2',
    accent2: '#A78BFA',
    caption: '#F4F7FA',
    archivalGrade: 'sepia(0.35) saturate(0.55) contrast(1.1) brightness(0.9)',
  },
};

// Install Bebas Neue + Courier Prime (e.g. @remotion/google-fonts) for the exact look;
// these stacks fall back to system condensed/mono faces.
export const FONTS = {
  caption: '"Bebas Neue", "Oswald", "League Gothic", "Arial Narrow", Impact, sans-serif',
  mono: '"Courier Prime", "IBM Plex Mono", "Courier New", monospace',
  numbers: '"Bebas Neue", "Oswald", "Arial Narrow", Impact, sans-serif',
};

export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;
