import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as loadCorm} from '@remotion/google-fonts/CormorantGaramond';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';
import {loadFont as loadPlay} from '@remotion/google-fonts/PlayfairDisplay';
import {loadFont as loadMono} from '@remotion/google-fonts/JetBrainsMono';
import tl from './timeline.json';

export const BEBAS = loadBebas('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
export const CORM = loadCorm('italic', {weights: ['600', '700'], subsets: ['latin']}).fontFamily;
export const SANS = loadInter('normal', {weights: ['500', '700', '800', '900'], subsets: ['latin']}).fontFamily;
export const SERIF = loadPlay('normal', {weights: ['900'], subsets: ['latin']}).fontFamily;
export const MONO = loadMono('normal', {weights: ['500', '700'], subsets: ['latin']}).fontFamily;

export const FPS = 30;
export const C = {
  green: '#1F5C3F', emerald: '#2FBF71', mint: '#8FF0B8', gold: '#F2C46D', amber: '#FF9F43', ink: '#050807', red: '#FF3B3B', white: '#F4F1EA',
};
export const F = (s: number) => Math.round(s * FPS);
export const scene = (n: string) => tl.scenes.find((s) => s.name === n)!;
export const sents = (n: string) => tl.sents.filter((s) => s.scene === n);
/** absolute frame of sentence i of scene n, at fraction p */
export const A = (n: string, i: number, p = 0) => {
  const s = sents(n)[i];
  return F(s.start + s.dur * p);
};
export const S0 = (n: string) => F(scene(n).start);
export const S1 = (n: string) => F(scene(n).end);

export const clamp = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
export const ease = (f: number, a: number, b: number, from = 0, to = 1, e = Easing.inOut(Easing.cubic)) => interpolate(f, [a, b], [from, to], {...clamp, easing: e});
export const out = (f: number, a: number, b: number, from = 0, to = 1) => ease(f, a, b, from, to, Easing.out(Easing.cubic));
export const pop = (f: number, start: number, damping = 14, stiffness = 160) => spring({frame: f - start, fps: FPS, config: {damping, stiffness, mass: 0.9}});

export const shakeAt = (f: number, hits: number[], amp = 16) => {
  let x = 0, y = 0;
  for (const h of hits) {
    const d = f - h;
    if (d >= 0 && d < 16) {
      const k = amp * Math.exp(-d / 3.2);
      x += Math.sin(d * 8.7 + h) * k;
      y += Math.cos(d * 6.9 + h * 1.3) * k;
    }
  }
  return `translate(${x}px, ${y}px)`;
};

/** film grain (pre-made textures, no filters) + vignette + cinema gradients */
export const FilmLook: React.FC<{grain?: number}> = ({grain = 0.13}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Img src={staticFile(`grain${f % 8}.png`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: grain * 0.45, pointerEvents: 'none'}} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 85% 70% at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.78) 100%)'}} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 80%, rgba(0,0,0,0.65) 100%)'}} />
    </>
  );
};

/** floating dust motes lit by a beam; depth = size + blur */
export const Dust: React.FC<{n?: number; seed?: string; color?: string; opacity?: number; area?: [number, number, number, number]}> = ({n = 70, seed = 'd', color = '255,226,170', opacity = 1, area = [0, 0, 1080, 1920]}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity}}>
      {new Array(n).fill(0).map((_, i) => {
        const z = random(`${seed}z${i}`);
        const size = 2 + z * 9;
        const x = area[0] + random(`${seed}x${i}`) * area[2] + Math.sin(f / (40 + z * 50) + i) * 30 * z;
        const y = area[1] + ((random(`${seed}y${i}`) * area[3] - f * (0.4 + z * 1.4)) % area[3] + area[3]) % area[3];
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / 18 + i * 1.7));
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: `rgba(${color},${0.75 * tw})`, filter: `blur(${z > 0.75 ? 3 : z * 1.2}px)`, boxShadow: `0 0 ${size * 2}px rgba(${color},0.6)`}} />;
      })}
    </AbsoluteFill>
  );
};

/** god rays from pre-blurred textures (no CSS filters / blend modes) */
export const Rays: React.FC<{x: number; y: number; color?: string; intensity?: number; spread?: number; count?: number; rot?: number}> = ({x, y, color = '255,214,150', intensity = 1, spread = 70, rot = 0}) => {
  const f = useCurrentFrame();
  if (intensity <= 0.001) return null;
  const green = color.startsWith('143') || color.startsWith('47');
  if (spread >= 300) {
    const S = 2000;
    return <Img src={staticFile(green ? 'rays_green.png' : 'rays_warm.png')} style={{position: 'absolute', left: x - S / 2, top: y - S / 2, width: S, height: S, opacity: Math.min(1, intensity), transform: `rotate(${rot}deg)`, pointerEvents: 'none'}} />;
  }
  const w = 1080 * (spread / 36) * 1.1;
  return <Img src={staticFile('beam.png')} style={{position: 'absolute', left: x - w / 2, top: Math.max(-200, y), width: w, height: 2200, opacity: Math.min(1, intensity * (0.92 + 0.08 * Math.sin(f / 9))), pointerEvents: 'none'}} />;
};

/** drifting fog band (pre-blurred texture) */
export const Fog: React.FC<{y: number; h?: number; opacity?: number; color?: string; speed?: number}> = ({y, h = 700, opacity = 0.5, speed = 1}) => {
  const f = useCurrentFrame();
  const tx = ((Math.sin(f / 90) * 120 * speed + f * 0.6 * speed) % 600) - 600;
  return <Img src={staticFile('fog.png')} style={{position: 'absolute', left: tx, top: y, width: 2200, height: h, opacity, pointerEvents: 'none'}} />;
};

/** anamorphic horizontal flare */
export const Flare: React.FC<{x: number; y: number; k: number; color?: string}> = ({x, y, k, color = '143,240,184'}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, pointerEvents: 'none', opacity: k}}>
    <div style={{position: 'absolute', left: x - 900, top: y - 6, width: 1800, height: 12, background: `linear-gradient(90deg, rgba(${color},0), rgba(${color},0.9) 45%, #fff 50%, rgba(${color},0.9) 55%, rgba(${color},0))`}} />
    <div style={{position: 'absolute', left: x - 260, top: y - 260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, rgba(255,255,255,0.9), rgba(${color},0.35) 30%, rgba(${color},0) 70%)`}} />
  </div>
);

/** big cinematic word reveal: blur-in, slight scale, tracking */
export const TitleIn: React.FC<{text: string; f: number; start: number; size: number; font?: string; color?: string; tracking?: number; glow?: string; style?: React.CSSProperties; dur?: number}> = ({text, f, start, size, font = BEBAS, color = C.white, tracking = 0.04, glow, style, dur = 14}) => {
  if (f < start) return null;
  const p = out(f, start, start + dur);
  return (
    <div style={{fontFamily: font, fontSize: size, color, lineHeight: 0.95, letterSpacing: `${tracking + (1 - p) * 0.25}em`, opacity: p, filter: `blur(${(1 - p) * 16}px)`, transform: `scale(${1.12 - 0.12 * p})`, textShadow: glow ? `0 0 40px ${glow}, 0 0 90px ${glow}` : '0 10px 40px rgba(0,0,0,0.6)', whiteSpace: 'nowrap', ...style}}>{text}</div>
  );
};

export type Key = {f: number; s: number; cx: number; cy: number; ry?: number; rx?: number};
/** 3D phone with screenshot (720x1612), camera keys in screenshot px, glass sheen */
export const Phone3D: React.FC<{src: string; f: number; keys: Key[]; centerY?: number; children?: React.ReactNode; enter?: number; sheen?: number}> = ({src, f, keys, centerY = 930, children, enter = 0, sheen}) => {
  const fs = keys.map((k) => k.f);
  const pick = (k: keyof Key, d = 0) => (keys.length === 1 ? (keys[0][k] ?? d) : interpolate(f, fs, keys.map((x) => (x[k] ?? d) as number), {...clamp, easing: Easing.inOut(Easing.cubic)}));
  const s = pick('s'), cx = pick('cx'), cy = pick('cy'), ry = pick('ry', -10), rx = pick('rx', 5);
  const e = pop(f, enter, 16, 120);
  const S = s * interpolate(e, [0, 1], [0.75, 1]);
  const sh = sheen ?? f;
  const sp = ((sh * 0.9) % 180) - 40;
  return (
    <div style={{position: 'absolute', inset: 0, perspective: 2400, opacity: Math.min(1, e * 1.4)}}>
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${540 - cx}px, ${centerY - cy}px) scale(${S}) rotateY(${ry * (1.4 - 0.4 * e)}deg) rotateX(${rx}deg) translateY(${(1 - e) * 300}px)`}}>
        <div style={{position: 'absolute', left: -30, top: -30, width: 780, height: 1672, borderRadius: 100, background: 'linear-gradient(135deg,#3a3f3d,#0b0d0c 40%,#1d211f)', boxShadow: '0 80px 160px rgba(0,0,0,0.75), 0 0 0 2px rgba(255,255,255,0.08), 0 0 120px rgba(47,191,113,0.25)'}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1612}}>
          <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1612, display: 'block', borderRadius: 72, background: '#fff'}} />
          {children}
          <div style={{position: 'absolute', left: 0, top: 0, width: 720, height: 1612, borderRadius: 72, background: `linear-gradient(114deg, rgba(255,255,255,0) ${sp - 12}%, rgba(255,255,255,0.2) ${sp}%, rgba(255,255,255,0) ${sp + 12}%)`}} />
        </div>
      </div>
    </div>
  );
};

export const Glow: React.FC<{f: number; start: number; x: number; y: number; w: number; h: number; color?: string}> = ({f, start, x, y, w, h, color = C.emerald}) => {
  if (f < start) return null;
  const p = out(f, start, start + 10);
  const pulse = 0.75 + 0.25 * Math.sin((f - start) / 5);
  return <div style={{position: 'absolute', left: x - 10, top: y - 8, width: w + 20, height: h + 16, borderRadius: 18, border: `5px solid ${color}`, opacity: p, transform: `scale(${1.2 - 0.2 * p})`, boxShadow: `0 0 ${30 * pulse}px ${color}, inset 0 0 ${20 * pulse}px rgba(47,191,113,0.35)`}} />;
};

export const Chip: React.FC<{text: string; f: number; start: number; x: number; y: number; color?: string; size?: number; icon?: string}> = ({text, f, start, x, y, color = C.mint, size = 54}) => {
  if (f < start) return null;
  const p = pop(f, start, 13, 190);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, opacity: Math.min(1, p * 1.3)}}>
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: size, color: '#fff', padding: '18px 34px', borderRadius: 999, background: 'rgba(10,22,16,0.55)', border: `2px solid ${color}`, boxShadow: `0 0 40px rgba(47,191,113,0.35), 0 20px 40px rgba(0,0,0,0.5)`, whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

export const LeafLogo: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="-120 -120 240 240">
    <defs><radialGradient id="lg" cx="40%" cy="35%"><stop offset="0%" stopColor="#2f8a5c" /><stop offset="100%" stopColor="#123d29" /></radialGradient></defs>
    <circle r={116} fill="#f4f1ea" />
    <circle r={98} fill="url(#lg)" />
    <path d="M -46 46 C -52 -10 -8 -52 54 -54 C 56 6 14 52 -46 46 Z" fill="none" stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
    <path d="M -46 46 C -16 14 8 -6 30 -28" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    <path d="M -10 14 L -12 -14 M 8 -2 L 22 2" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

export const Bookmark: React.FC<{size: number; color?: string}> = ({size, color = C.gold}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 80 100"><path d="M10 6 H70 V94 L40 72 L10 94 Z" fill={color} /></svg>
);
