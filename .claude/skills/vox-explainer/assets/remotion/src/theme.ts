// Design tokens for the paper-world grammar (see references/visual-grammar-vox.md).
export type PaletteName = 'paper' | 'aidoc';

export type Palette = {
  paper: string; // world background
  paperDark: string; // second paper tone, vignette
  ink: string; // body type and numerals
  title: string; // title ink
  subject: string; // the subject's color field (sea, map water)
  highlight: string; // highlighter box
  red: string; // marker, stamps, pins
  yarn: string; // string between pins
  tape: string; // masking tape
  tint: string; // translucent scale numbers
  sheet: string; // paper-sheet wipe
};

export const PALETTES: Record<PaletteName, Palette> = {
  // Reference look: grey paper, blue title, mustard highlighter, evidence red.
  paper: {
    paper: '#D6D5D1',
    paperDark: '#A9A8A4',
    ink: '#1E1E1E',
    title: '#4E72D6',
    subject: '#1F5F8F',
    highlight: '#D6CC34',
    red: '#C9161D',
    yarn: '#B03A4A',
    tape: '#E9DFC7',
    tint: '#9CC3E6',
    sheet: '#E4E3DF',
  },
  // THE AI DOC: the same paper world, cyan title ink, violet subject field.
  aidoc: {
    paper: '#D3D6DA',
    paperDark: '#9EA6B0',
    ink: '#161D27',
    title: '#1FB8B2', // cyan, darkened enough to read on paper; use #4FE8E2 on dark plates
    subject: '#2E3C50',
    highlight: '#4FE8E2',
    red: '#C9161D',
    yarn: '#A78BFA',
    tape: '#E9E4D6',
    tint: '#A78BFA',
    sheet: '#E6E8EB',
  },
};

// Install the Google fonts for the exact look (see README); these stacks fall back to system faces.
export const FONTS = {
  title: '"Playfair Display", "Bodoni Moda", "Didot", Georgia, serif',
  numerals: '"Playfair Display", "Bodoni Moda", "Didot", Georgia, serif',
  body: '"Libre Baskerville", Georgia, serif',
  typewriter: '"Special Elite", "Courier Prime", "Courier New", monospace',
  label: '"Archivo Black", "Arial Black", Impact, sans-serif',
};

export type Aspect = '16:9' | '9:16';
export const SIZES: Record<Aspect, {width: number; height: number}> = {
  '16:9': {width: 1920, height: 1080},
  '9:16': {width: 1080, height: 1920},
};
export const FPS = 30;
