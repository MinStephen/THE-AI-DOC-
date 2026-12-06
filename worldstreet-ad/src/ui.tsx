// 2D layer primitives: kinetic words, glass panels, icons, chips. All driven by absolute film time t (seconds).
import React from 'react';
import {continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS} from './theme';
import {ICONS} from './engine';

export const useT = () => useCurrentFrame() / FPS;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 4);
export const eio = (x: number) => { x = cl(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
export const spring = (t: number, k = 10, z = 0.45) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t));
// visible window helper: 0..1 in, 1..0 out
export const win = (t: number, at: number, out: number, ein = 0.4, eout = 0.3) => eo(k01(t, at, at + ein)) * (1 - eio(k01(t, out, out + eout)));

// preload icon files so CSS masks are ready before the first screenshot
if (typeof document !== 'undefined') {
  const h = delayRender('icons');
  Promise.all(ICONS.map((n) => { const i = new Image(); i.src = staticFile(`icons/${n}.svg`); return i.decode().catch(() => undefined); })).then(() => continueRender(h));
}

export const Icon: React.FC<{n: string; size: number; color?: string; style?: React.CSSProperties}> = ({n, size, color = C.cream, style}) => {
  const u = `url(${staticFile(`icons/${n}.svg`)})`;
  return <div style={{width: size, height: size, background: color, WebkitMaskImage: u, maskImage: u, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', flex: 'none', ...style}} />;
};

export const font = (size: number, weight = 800, color: string = C.cream, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.04, letterSpacing: size > 70 ? '-0.035em' : '-0.01em', ...extra,
});
export const goldText: React.CSSProperties = {background: 'linear-gradient(100deg,#FFE9A8,#FFC21F 45%,#F0A30F)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', textShadow: 'none'};

// ---------------------------------------------------------------- kinetic words: each word rises out of a blur
export const Words: React.FC<{
  t: number; text: string; at: number; out?: number; size?: number; weight?: number; emph?: string[]; stagger?: number; x?: number; y: number;
  w?: number; align?: 'left' | 'center' | 'right'; color?: string; times?: number[]; lh?: number; shadow?: boolean;
}> = ({t, text, at, out = 999, size = 120, weight = 800, emph = [], stagger = 0.12, x = 90, y, w = 900, align = 'left', color = C.cream, times, lh = 1.04, shadow = true}) => {
  const lines = text.split('\n'); let wi = 0;
  const o = 1 - eio(k01(t, out, out + 0.32));
  if (t < at - 0.05 || o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, ...font(size, weight, color, {lineHeight: lh}), opacity: o,
      transform: `translateY(${-30 * eio(k01(t, out, out + 0.32))}px)`, filter: `blur(${10 * eio(k01(t, out, out + 0.32))}px)`,
      textShadow: shadow ? '0 6px 40px rgba(0,0,0,.45)' : undefined}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((word, i) => {
            const st = times ? (times[wi] ?? at) : at + wi * stagger; wi++;
            const k = eo(k01(t, st, st + 0.45)); const isE = emph.some((e) => word.replace(/[.,?!]/g, '').toLowerCase() === e.toLowerCase());
            return (
              <span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: k, transform: `translateY(${(1 - k) * 0.55 * size}px) scale(${0.92 + 0.08 * k})`,
                filter: `blur(${(1 - k) * 14}px)`, ...(isE ? goldText : {})}}>{word}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Kicker: React.FC<{t: number; text: string; at: number; out?: number; x?: number; y: number; color?: string; align?: 'left' | 'center'; w?: number; dot?: boolean}> = ({t, text, at, out = 999, x = 90, y, color = C.gold, align = 'left', w = 900, dot = true}) => {
  const ink = 'rgba(246,243,236,.9)';
  const k = win(t, at, out, 0.35, 0.25); if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, ...font(32, 700, ink, {letterSpacing: '0.16em', textTransform: 'uppercase', textShadow: '0 2px 18px rgba(0,0,0,.5)'}), opacity: k,
      transform: `translateX(${(1 - k) * -24}px)`, display: 'flex', alignItems: 'center', gap: 16, justifyContent: align === 'center' ? 'center' : 'flex-start'}}>
      {dot && <div style={{width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 18px ${color}`}} />}{text}
    </div>
  );
};

// ---------------------------------------------------------------- glass panel that pops in (spring + blur) and sweeps a highlight
export const Glass: React.FC<{
  t: number; at: number; out?: number; x: number; y: number; w: number; h?: number; r?: number; children?: React.ReactNode; tint?: string; origin?: string; pad?: number; style?: React.CSSProperties;
}> = ({t, at, out = 999, x, y, w, h, r = 44, children, tint = 'rgba(12,10,9,0.34)', origin = '50% 50%', pad = 40, style}) => {
  if (t < at || t > out + 0.35) return null;
  const s = spring(t - at, 11, 0.5); const k = eo(k01(t, at, at + 0.3)); const ex = eio(k01(t, out, out + 0.32));
  const sweep = k01(t, at + 0.1, at + 0.9);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, padding: pad, boxSizing: 'border-box', overflow: 'hidden',
      background: `linear-gradient(160deg, rgba(255,255,255,.16), rgba(255,255,255,.03) 55%), ${tint}`,
      border: '1.5px solid rgba(255,255,255,.28)', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.42), inset 0 -1px 0 rgba(255,255,255,.08), 0 40px 90px rgba(0,0,0,.45)',
      backdropFilter: 'blur(30px) saturate(1.35)', WebkitBackdropFilter: 'blur(30px) saturate(1.35)',
      opacity: k * (1 - ex), transform: `translateY(${(1 - s) * 70 - ex * 40}px) scale(${(0.86 + 0.14 * s) * (1 - 0.06 * ex)})`, transformOrigin: origin,
      filter: `blur(${(1 - k) * 16 + ex * 12}px)`, ...style}}>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(115deg, transparent ${-30 + sweep * 130}%, rgba(255,255,255,.22) ${-18 + sweep * 130}%, transparent ${-6 + sweep * 130}%)`}} />
      {children}
    </div>
  );
};

export const Chip: React.FC<{t: number; at: number; text: string; icon?: string; acc?: string; size?: number; solid?: boolean}> = ({t, at, text, icon, acc = C.gold, size = 34, solid}) => {
  const s = spring(t - at, 12, 0.45); const k = eo(k01(t, at, at + 0.25)); if (t < at) return <div style={{opacity: 0, height: size * 2}} />;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.42}px ${size * 0.75}px`, borderRadius: 999,
      background: solid ? acc : 'rgba(255,255,255,.10)', border: solid ? 'none' : '1.5px solid rgba(255,255,255,.24)',
      ...font(size, 700, solid ? '#1A1206' : C.cream, {letterSpacing: 0}), opacity: k, transform: `scale(${0.7 + 0.3 * s})`, whiteSpace: 'nowrap'}}>
      {icon && <Icon n={icon} size={size * 1.05} color={solid ? '#1A1206' : acc} />}{text}
    </div>
  );
};

export const Avatar: React.FC<{name: string; size: number; hue: number; ring?: string}> = ({name, size, hue, ring}) => (
  <div style={{width: size, height: size, borderRadius: '50%', flex: 'none', background: `radial-gradient(circle at 30% 25%, hsl(${hue},85%,72%), hsl(${hue + 30},70%,42%))`,
    display: 'flex', alignItems: 'center', justifyContent: 'center', ...font(size * 0.38, 800, '#fff', {letterSpacing: 0}), boxShadow: ring ? `0 0 0 4px ${ring}` : undefined}}>
    {name.split(' ').map((p) => p[0]).join('').slice(0, 2)}
  </div>
);

// header used on every platform card: icon disc, exit number, name, the platform's own line
export const CardHead: React.FC<{t: number; at: number; exit: number; name: string; line: string; acc: string; icon: string}> = ({t, at, exit, name, line, acc, icon}) => {
  const k = (d: number) => eo(k01(t, at + d, at + d + 0.4));
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
      <div style={{width: 118, height: 118, borderRadius: 36, background: acc, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
        boxShadow: `0 14px 40px ${acc}66, inset 0 2px 0 rgba(255,255,255,.5)`, transform: `scale(${0.6 + 0.4 * spring(t - at - 0.05, 12, 0.4)}) rotate(${(1 - k(0.05)) * -20}deg)`}}>
        <Icon n={icon} size={66} color="#1A1206" />
      </div>
      <div style={{minWidth: 0}}>
        <div style={{display: 'inline-block', ...font(26, 800, '#1A1206', {letterSpacing: '0.12em', textTransform: 'uppercase'}), background: acc, borderRadius: 999, padding: '6px 16px', opacity: k(0.08)}}>Exit {exit}</div>
        <div style={{...font(78, 800), marginTop: 6, opacity: k(0.12), transform: `translateY(${(1 - k(0.12)) * 26}px)`, whiteSpace: 'nowrap'}}>{name}</div>
        <div style={{...font(38, 600, C.mute, {letterSpacing: '-0.005em'}), marginTop: 8, opacity: k(0.2), whiteSpace: 'nowrap'}}>{line}</div>
      </div>
    </div>
  );
};
