// Shared motion helpers and text primitives. Everything is driven by absolute film time t (seconds).
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, SANS} from './theme';

export const useT = () => useCurrentFrame() / FPS;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 4);
export const eo3 = (x: number) => 1 - Math.pow(1 - cl(x), 3);
export const eio = (x: number) => { x = cl(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
export const eis = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
export const spring = (t: number, k = 10, z = 0.45) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// 0..1 in, 1..0 out
export const win = (t: number, at: number, out: number, ein = 0.4, eout = 0.3) => eo(k01(t, at, at + ein)) * (1 - eio(k01(t, out, out + eout)));
// deterministic pseudo-random in [0,1)
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const font = (size: number, weight = 800, color: string = C.cream, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: SANS, fontSize: size, fontWeight: weight, color, lineHeight: 1.0, letterSpacing: size > 70 ? '-0.03em' : '-0.005em', ...extra,
});

// ---------------------------------------------------------------- kinetic words: each word rises out of a blur at its spoken time
export const Words: React.FC<{
  t: number; text: string; at: number; out?: number; size?: number; weight?: number; emph?: Record<string, string>; stagger?: number; x?: number; y: number;
  w?: number; align?: 'left' | 'center' | 'right'; color?: string; times?: number[]; lh?: number; shadow?: boolean; ls?: string;
}> = ({t, text, at, out = 999, size = 120, weight = 900, emph = {}, stagger = 0.1, x = 90, y, w = 900, align = 'left', color = C.cream, times, lh = 1.0, shadow = true, ls}) => {
  const lines = text.split('\n'); let wi = 0;
  const ex = eio(k01(t, out, out + 0.32));
  if (t < at - 0.05 || ex >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, ...font(size, weight, color, {lineHeight: lh, ...(ls ? {letterSpacing: ls} : {})}), opacity: 1 - ex,
      transform: `translateY(${-30 * ex}px)`, filter: ex > 0 ? `blur(${10 * ex}px)` : undefined, textShadow: shadow ? '0 6px 40px rgba(0,0,0,.55)' : undefined}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((word, i) => {
            const st = times ? (times[wi] ?? at) : at + wi * stagger; wi++;
            const k = eo(k01(t, st - 0.04, st + 0.4)); const key = word.replace(/[.,?!]/g, '').toUpperCase();
            return (
              <span key={i} style={{display: 'inline-block', marginRight: i < ln.split(' ').length - 1 ? '0.24em' : 0, opacity: k,
                transform: `translateY(${(1 - k) * 0.5 * size}px) scale(${0.92 + 0.08 * k})`, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined,
                color: emph[key] ?? undefined}}>{word}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Kicker: React.FC<{t: number; text: string; at: number; out?: number; x?: number; y: number; color?: string; align?: 'left' | 'center'; w?: number; size?: number}> = (
  {t, text, at, out = 999, x = 90, y, color = C.yellow, align = 'left', w = 900, size = 34}) => {
  const k = win(t, at, out, 0.35, 0.25); if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, ...font(size, 700, 'rgba(245,239,226,.92)', {letterSpacing: '0.16em', textShadow: '0 2px 18px rgba(0,0,0,.6)'}), opacity: k,
      transform: `translateX(${(1 - k) * -24}px)`, display: 'flex', alignItems: 'center', gap: 16, justifyContent: align === 'center' ? 'center' : 'flex-start'}}>
      <div style={{width: 40, height: 5, background: color, flex: 'none', transform: `scaleX(${k})`, transformOrigin: 'left'}} />{text}
    </div>
  );
};

// film grain (8 pre-made frames, cycled) and vignette
export const Grain: React.FC<{t: number; o: number}> = ({t, o}) => {
  const i = Math.floor(t * 24) % 8;
  return <Img src={staticFile(`tex/grain${i}.png`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, opacity: o, mixBlendMode: 'overlay', pointerEvents: 'none'}} />;
};
export const Vignette: React.FC<{o?: number}> = ({o = 0.6}) => (
  <AbsoluteFill style={{background: `radial-gradient(130% 85% at 50% 45%, transparent 50%, rgba(0,0,0,${o}) 100%)`, pointerEvents: 'none'}} />
);

// an image shown at or below its native size (never upscaled); cover-crops a box
export const Photo: React.FC<{src: string; w: number; h: number; nat: [number, number]; fx?: number; fy?: number; style?: React.CSSProperties; zoom?: number}> = (
  {src, w, h, nat, fx = 0.5, fy = 0.5, style, zoom = 1}) => {
  const s = Math.max(w / nat[0], h / nat[1]) * zoom; const iw = nat[0] * s, ih = nat[1] * s;
  return (
    <div style={{width: w, height: h, overflow: 'hidden', position: 'relative', ...style}}>
      <Img src={staticFile(src)} style={{position: 'absolute', width: iw, height: ih, left: -(iw - w) * fx, top: -(ih - h) * fy, maxWidth: 'none'}} />
    </div>
  );
};
export const NAT: Record<string, [number, number]> = {
  '1': [720, 720],  // founder studio portrait (kept)
  // round-2 photos (p02..p18) and team crops (t1..t5), made by scripts/prep_photos.py
  'p02': [1280, 720], 'p03': [1280, 720], 'p04': [960, 1280], 'p05': [828, 1280], 'p06': [1280, 960], 'p07': [1280, 960],
  'p08': [1280, 960], 'p09': [1008, 756], 'p10': [1280, 820], 'p11': [1280, 960], 'p12': [960, 1280], 'p13': [1280, 960],
  'p14': [960, 1280], 'p15': [1080, 674], 'p16': [720, 1280], 'p17': [960, 1280], 'p18': [1280, 960], 't1': [480, 480],
  't2': [480, 480], 't3': [480, 480], 't4': [480, 480], 't5': [480, 480],
  // round 4
  'q01': [972, 1280], 'q02': [1080, 708], 'q04s': [580, 441], 'q06': [1280, 710], 'q07': [1008, 756], 'q10': [1280, 806],
};
export const img = (n: string) => `img/${n}.jpg`;
