// The paper world: one big canvas, one continuous camera, window light, sheet wipes.
import React from 'react';
import {AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {Palette} from './theme';

export type CamKey = {
  /** Seconds. The camera arrives here at t. */
  t: number;
  /** World point at the center of the frame. */
  x: number;
  y: number;
  /** 1 = world pixels at frame pixels. */
  zoom: number;
  rot?: number; // degrees
  /** How the camera travels from the previous key to this one. */
  ease?: 'smooth' | 'whip' | 'linear' | 'cut';
};

const EASES = {
  smooth: Easing.bezier(0.65, 0, 0.35, 1),
  whip: Easing.bezier(0.8, 0, 0.2, 1),
  linear: Easing.linear,
};

type Cam = {x: number; y: number; zoom: number; rot: number};

/** Camera position at time t (seconds). Holds before the first key and after the last one. */
export const cameraAt = (keys: CamKey[], t: number): Cam => {
  const k = [...keys].sort((a, b) => a.t - b.t);
  const pack = (c: CamKey): Cam => ({x: c.x, y: c.y, zoom: c.zoom, rot: c.rot ?? 0});
  if (t <= k[0].t) return pack(k[0]);
  for (let i = 1; i < k.length; i++) {
    const a = k[i - 1];
    const b = k[i];
    if (t <= b.t) {
      const mode = b.ease ?? 'smooth';
      if (mode === 'cut') return pack(a);
      const p = EASES[mode]((t - a.t) / Math.max(1e-6, b.t - a.t));
      // Zoom interpolates in log space so pushes feel even.
      const zoom = Math.exp(Math.log(a.zoom) + (Math.log(b.zoom) - Math.log(a.zoom)) * p);
      return {
        x: a.x + (b.x - a.x) * p,
        y: a.y + (b.y - a.y) * p,
        zoom,
        rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * p,
      };
    }
  }
  return pack(k[k.length - 1]);
};

/** Holds a camera key and adds a slow drift so no frame is ever static. */
export const World: React.FC<{
  keys: CamKey[];
  worldW: number;
  worldH: number;
  palette: Palette;
  drift?: number; // world px of idle drift
  motionBlur?: boolean;
  children: React.ReactNode;
}> = ({keys, worldW, worldH, palette, drift = 10, motionBlur = true, children}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = frame / fps;
  const c = cameraAt(keys, t);
  const prev = cameraAt(keys, t - 1 / fps);
  // Idle drift: slow sine wander, scaled down while the camera is travelling.
  const dx = Math.sin(t * 0.37) * drift;
  const dy = Math.cos(t * 0.29) * drift * 0.6;
  // Screen-space speed (px/frame) -> blur. Approximates the motion blur of a real whip pan.
  // Slow moves stay sharp; only whips (tens of px per frame) smear.
  const speed = Math.hypot((c.x - prev.x) * c.zoom, (c.y - prev.y) * c.zoom) + Math.abs(Math.log(c.zoom / prev.zoom)) * 400;
  const blur = motionBlur ? Math.min(10, Math.max(0, (speed - 30) * 0.08)) : 0;
  const transform = [
    `translate(${width / 2}px, ${height / 2}px)`,
    `rotate(${c.rot}deg)`,
    `scale(${c.zoom})`,
    `translate(${-(c.x + dx)}px, ${-(c.y + dy)}px)`,
  ].join(' ');
  return (
    <AbsoluteFill style={{backgroundColor: palette.paperDark, overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: worldW,
          height: worldH,
          transformOrigin: '0 0',
          transform,
          filter: blur > 0.3 ? `blur(${blur.toFixed(2)}px)` : undefined,
        }}
      >
        <PaperGround w={worldW} h={worldH} palette={palette} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

// Fibrous paper: a tiled SVG turbulence texture (rendered once by the browser, then repeated).
const fiber = (opacity: number) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;
// Large soft stains, placed once over the whole world (no tiling, so no seams).
const stains = (w: number, h: number) =>
  Array.from({length: 18})
    .map((_, i) => {
      const x = Math.round(random(`stx${i}`) * w);
      const y = Math.round(random(`sty${i}`) * h);
      const r = Math.round((0.12 + random(`str${i}`) * 0.22) * Math.max(w, h));
      const dark = random(`std${i}`) > 0.45;
      const a = (0.03 + random(`sta${i}`) * 0.05).toFixed(3);
      const c = dark ? `rgba(60,50,40,${a})` : `rgba(255,255,250,${a})`;
      return `radial-gradient(circle ${r}px at ${x}px ${y}px, ${c}, rgba(0,0,0,0))`;
    })
    .join(', ');

export const PaperGround: React.FC<{w: number; h: number; palette: Palette}> = ({w, h, palette}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, backgroundColor: palette.paper}}>
    <div style={{position: 'absolute', inset: 0, backgroundImage: stains(w, h), backgroundRepeat: 'no-repeat'}} />
    <div style={{position: 'absolute', inset: 0, backgroundImage: fiber(0.2)}} />
  </div>
);

/** Paper texture for any piece (prints, sheets, strips). */
export const paperTexture = (base: string) => ({backgroundColor: base, backgroundImage: fiber(0.18)});

/**
 * Soft diagonal window light that drifts, plus a vignette. Screen space, over everything.
 * Built from plain gradients with normal blending: full-frame blend modes and big blur filters
 * make headless Chromium drop tiles when rendering with concurrency > 1.
 */
export const WindowLight: React.FC<{strength?: number; angle?: number}> = ({strength = 1, angle = -32}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shift = Math.sin(frame / 260) * 60 + frame * 0.15;
  const dark = `rgba(20, 18, 14, ${(0.12 * strength).toFixed(3)})`;
  const bars: [number, number, number][] = [
    [24, 7, 0.16],
    [44, 11, 0.2],
    [68, 6, 0.14],
  ]; // center %, width %, light alpha
  const soft = 7;
  const stops: string[] = [`${dark} 0%`];
  for (const [c, w, a] of bars) {
    const lit = `rgba(255, 250, 235, ${(a * strength).toFixed(3)})`;
    stops.push(`${dark} ${c - w / 2 - soft}%`, `${lit} ${c - w / 2}%`, `${lit} ${c + w / 2}%`, `${dark} ${c + w / 2 + soft}%`);
  }
  stops.push(`${dark} 100%`);
  const L = Math.hypot(width, height) * 1.6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: width / 2 - L / 2,
          top: height / 2 - L / 2,
          width: L,
          height: L,
          background: `linear-gradient(90deg, ${stops.join(', ')})`,
          transform: `rotate(${angle}deg) translateX(${shift}px)`,
        }}
      />
      <AbsoluteFill
        style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,${0.32 * strength}) 100%)`}}
      />
    </AbsoluteFill>
  );
};

/** Fine moving grain, so flat paper doesn't look like a vector render. */
export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.06}) => {
  const frame = useCurrentFrame();
  const ox = Math.floor(random(`gx${frame}`) * 600);
  const oy = Math.floor(random(`gy${frame}`) * 600);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundImage: fiber(1),
        backgroundPosition: `${ox}px ${oy}px`,
        opacity,
      }}
    />
  );
};

export type Wipe = {
  /** Second the sheet starts moving. */
  at: number;
  /** Seconds for the whole pass (in, hold, out). */
  dur?: number;
  from?: 'left' | 'right' | 'top' | 'bottom';
};

/**
 * A blank sheet slides across the frame and off the far side. While it covers the frame the camera
 * can jump (a CamKey with ease 'cut' at the cover time): the cut is hidden under paper.
 * coverTime(w) tells you when the frame is fully covered.
 */
export const coverTime = (w: Wipe) => w.at + (w.dur ?? 0.9) * 0.45;

export const SheetWipe: React.FC<{wipe: Wipe; palette: Palette}> = ({wipe, palette}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const dur = wipe.dur ?? 0.9;
  const t = frame / fps - wipe.at;
  if (t < 0 || t > dur) return null;
  const p = t / dur;
  // 0 -> 0.45: slide in to cover; 0.45 -> 0.55: hold; 0.55 -> 1: slide out the far side.
  const ease = Easing.bezier(0.6, 0, 0.3, 1);
  const pos =
    p < 0.45 ? -1 + ease(p / 0.45) : p < 0.55 ? 0 : ease((p - 0.55) / 0.45);
  const dir = wipe.from ?? 'right';
  const sign = dir === 'left' || dir === 'top' ? 1 : -1;
  const horizontal = dir === 'left' || dir === 'right';
  const tx = horizontal ? -sign * pos * width * 1.15 : 0;
  const ty = horizontal ? 0 : -sign * pos * height * 1.15;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        style={{
          position: 'absolute',
          left: -width * 0.05,
          top: -height * 0.05,
          width: width * 1.1,
          height: height * 1.1,
          ...paperTexture(palette.sheet),
          transform: `translate(${tx}px, ${ty}px) rotate(${(horizontal ? 1.2 : -1.2) * (1 - Math.abs(pos))}deg)`,
          boxShadow: '0 0 60px 10px rgba(0,0,0,0.35)',
        }}
      />
    </AbsoluteFill>
  );
};

/** 0..1 progress of an element that appears at `at` over `dur` seconds. */
export const useAppear = (at: number, dur = 0.5) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return interpolate(frame / fps, [at, at + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
};
