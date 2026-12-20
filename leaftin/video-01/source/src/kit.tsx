import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadPlayfair} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadElite} from '@remotion/google-fonts/SpecialElite';
import {loadFont as loadMarker} from '@remotion/google-fonts/PermanentMarker';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import tl from './timeline.json';

export const SERIF = loadPlayfair('normal', {weights: ['700', '900'], subsets: ['latin']}).fontFamily;
export const TYPE = loadElite('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const MARKER = loadMarker('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const SANS = loadInter('normal', {weights: ['700', '800', '900'], subsets: ['latin']}).fontFamily;

export const FPS = 30;
export const C = {
  green: '#1F5C3F', green2: '#2E8B5E', mint: '#8FD6A8', paper: '#F3EADA', ink: '#16130F',
  red: '#D7262E', manila: '#D9B77A', cream: '#FFF8EA', hi: 'rgba(255,221,0,0.55)',
};
export const F = (s: number) => Math.round(s * FPS);
export const scene = (n: string) => tl.scenes.find((s) => s.name === n)!;
export const sents = (n: string) => tl.sents.filter((s) => s.scene === n);
/** frame (relative to scene start) where sentence i begins, plus fraction p of its length */
export const at = (n: string, i: number, p = 0) => {
  const sc = scene(n);
  const s = sents(n)[i];
  return F(s.start - sc.start + s.dur * p);
};
export const sceneLen = (n: string) => F(scene(n).end) - F(scene(n).start);

export const pop = (frame: number, start: number, damping = 12, stiffness = 170) =>
  spring({frame: frame - start, fps: FPS, config: {damping, stiffness, mass: 0.8}});

export const ease = (frame: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(frame, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});

export const shake = (frame: number, hits: number[], amp = 22) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const d = frame - h;
    if (d >= 0 && d < 14) {
      const k = amp * Math.exp(-d / 3.5);
      x += Math.sin(d * 9.1 + h) * k;
      y += Math.cos(d * 7.3 + h) * k;
    }
  }
  return `translate(${x}px, ${y}px)`;
};

/** shared SVG filters: rough ink edges + paper grain */
export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="5" />
      </filter>
      <filter id="inky">
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="8" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d" />
        <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="2" result="speck" />
        <feColorMatrix in="speck" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 1.6" result="mask" />
        <feComposite in="d" in2="mask" operator="in" />
      </filter>
    </defs>
  </svg>
);

export const Grain: React.FC<{opacity?: number}> = ({opacity = 0.16}) => (
  <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'multiply', opacity}}>
    <svg width="100%" height="100%">
      <filter id="grainf">
        <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grainf)" />
    </svg>
  </AbsoluteFill>
);

export const Vignette: React.FC<{strength?: number}> = ({strength = 0.75}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`, pointerEvents: 'none'}} />
);

export const DarkDesk: React.FC<{light: number}> = ({light}) => (
  <AbsoluteFill style={{background: '#0a0806'}}>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(176deg, #1a120c 0px, #22170f 26px, #1b130c 44px, #261a11 70px)', opacity: 0.9}} />
    <AbsoluteFill style={{opacity: light, background: 'radial-gradient(ellipse 75% 55% at 50% 38%, rgba(255,205,135,0.62) 0%, rgba(214,140,70,0.28) 38%, rgba(0,0,0,0) 72%)'}} />
    <Grain opacity={0.22} />
    <Vignette strength={0.85} />
  </AbsoluteFill>
);

export const Paper: React.FC<{tint?: string}> = ({tint = C.paper}) => (
  <AbsoluteFill style={{background: tint}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(31,92,63,0.07) 2px, transparent 2px), linear-gradient(90deg, rgba(31,92,63,0.07) 2px, transparent 2px)', backgroundSize: '60px 60px'}} />
    <Grain opacity={0.2} />
    <Vignette strength={0.28} />
  </AbsoluteFill>
);

export const Stamp: React.FC<{text: string; frame: number; start: number; color?: string; rotate?: number; size?: number; x: number; y: number; filled?: boolean}> = ({text, frame, start, color = C.red, rotate = -6, size = 96, x, y, filled = false}) => {
  if (frame < start) return null;
  const p = interpolate(frame - start, [0, 5], [0, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const sc = interpolate(p, [0, 1], [2.4, 1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${sc})`, opacity: p}}>
      <div style={{filter: 'url(#inky)', border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.18, padding: `${size * 0.08}px ${size * 0.32}px`, color: filled ? C.cream : color, background: filled ? color : 'transparent', fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: size * 0.06, whiteSpace: 'nowrap', lineHeight: 1.05}}>
        {text}
      </div>
    </div>
  );
};

export const Sticker: React.FC<{text: string; frame: number; start: number; x: number; y: number; rotate?: number; bg?: string; color?: string; size?: number; font?: string}> = ({text, frame, start, x, y, rotate = -4, bg = C.cream, color = C.ink, size = 64, font}) => {
  const s = pop(frame, start, 10, 200);
  if (frame < start) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rotate}deg) scale(${s})`}}>
      <div style={{background: bg, color, fontFamily: font ?? MARKER, fontSize: size, padding: '18px 34px', borderRadius: 14, boxShadow: '0 14px 30px rgba(0,0,0,0.35), 0 0 0 8px #fff', whiteSpace: 'nowrap', lineHeight: 1.1}}>
        {text}
      </div>
    </div>
  );
};

export const EvidenceTag: React.FC<{label: string; frame: number; start: number}> = ({label, frame, start}) => {
  const s = pop(frame, start, 7, 120);
  if (frame < start) return null;
  const rot = interpolate(s, [0, 1], [-70, -9]);
  return (
    <div style={{position: 'absolute', left: 70, top: 70, transformOrigin: '30px 30px', transform: `rotate(${rot}deg)`, zIndex: 20}}>
      <div style={{width: 470, height: 170, background: C.manila, clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)', boxShadow: '0 10px 24px rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: 60}}>
        <div style={{fontFamily: TYPE, fontSize: 70, color: C.ink, letterSpacing: 4}}>{label}</div>
      </div>
      <div style={{position: 'absolute', left: 34, top: 66, width: 34, height: 34, borderRadius: 17, background: '#5a4630', boxShadow: 'inset 0 3px 6px rgba(0,0,0,.6)'}} />
    </div>
  );
};

export type Key = {f: number; s: number; cx: number; cy: number};
/** A phone showing a 720x1612 screenshot, with a camera that zooms on screenshot coordinates. */
export const Phone: React.FC<{src: string; frame: number; keys: Key[]; centerY?: number; children?: React.ReactNode; enter?: number}> = ({src, frame, keys, centerY = 900, children, enter = 0}) => {
  const fs = keys.map((k) => k.f);
  const opts = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.inOut(Easing.cubic)};
  const pick = (k: keyof Key) => (keys.length === 1 ? keys[0][k] : interpolate(frame, fs, keys.map((x) => x[k]), opts));
  const s = pick('s'), cx = pick('cx'), cy = pick('cy');
  const e = pop(frame, enter, 13, 150);
  const S = s * interpolate(e, [0, 1], [0.6, 1]);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${540 - cx * S}px, ${centerY - cy * S}px) scale(${S})`, opacity: Math.min(1, e * 1.5)}}>
      <div style={{position: 'absolute', left: -28, top: -28, width: 776, height: 1668, borderRadius: 96, background: 'linear-gradient(145deg,#2a2a2a,#050505)', boxShadow: '0 40px 90px rgba(0,0,0,0.45)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1612, borderRadius: 70, overflow: 'hidden', background: '#fff'}}>
        <Img src={staticFile(src)} style={{width: 720, height: 1612, display: 'block'}} />
        {children}
      </div>
    </div>
  );
};

export const Highlight: React.FC<{frame: number; start: number; x: number; y: number; w: number; h: number; len?: number; dark?: boolean}> = ({frame, start, x, y, w, h, len = 16, dark}) => {
  const p = ease(frame, start, start + len);
  if (dark) return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: 'rgba(255,214,0,0.42)', mixBlendMode: 'screen', borderRadius: 8, borderBottom: '5px solid #FFD84A'}} />;
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: h, background: C.hi, mixBlendMode: 'multiply', borderRadius: 8}} />;
};

export const MarkerCircle: React.FC<{frame: number; start: number; x: number; y: number; w: number; h: number; color?: string}> = ({frame, start, x, y, w, h, color = C.red}) => {
  const p = ease(frame, start, start + 14);
  const L = 2000;
  return (
    <svg style={{position: 'absolute', left: x - 30, top: y - 30, overflow: 'visible'}} width={w + 60} height={h + 60}>
      <ellipse cx={(w + 60) / 2} cy={(h + 60) / 2} rx={(w + 40) / 2} ry={(h + 36) / 2} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={L} strokeDasharray={L} strokeDashoffset={L * (1 - p)} transform={`rotate(-4 ${(w + 60) / 2} ${(h + 60) / 2})`} filter="url(#rough)" />
    </svg>
  );
};

export const LeafLogo: React.FC<{size: number; ring?: string}> = ({size, ring = '#fff'}) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240">
    <circle r={116} fill={ring} />
    <circle r={96} fill={C.green} />
    <path d="M -46 46 C -52 -10 -8 -52 54 -54 C 56 6 14 52 -46 46 Z" fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
    <path d="M -46 46 C -16 14 8 -6 30 -28" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <path d="M -10 14 L -12 -14 M 8 -2 L 22 2" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const Wordmark: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: size, color, letterSpacing: -size * 0.03, lineHeight: 1}}>leaftin</div>
);

export const Cover: React.FC<{src: string; w: number}> = ({src, w}) => (
  <div style={{background: '#f7f1e3', padding: 16, paddingBottom: 46, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', borderRadius: 4}}>
    <Img src={staticFile(src)} style={{width: w, height: w * (209 / 148), display: 'block', borderRadius: 6}} />
  </div>
);
