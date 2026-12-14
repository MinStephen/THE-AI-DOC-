// 2D layer primitives: kinetic words, kickers, glass panels, chips, X post cards. All driven by absolute film time t (seconds).
import React from 'react';
import {Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS} from './theme';
import {ICONS} from './engine';

export const useT = () => useCurrentFrame() / FPS;
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const k01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (x: number) => 1 - Math.pow(1 - cl(x), 4);
export const eio = (x: number) => { x = cl(x); return x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2; };
export const spring = (t: number, k = 10, z = 0.45) => (t <= 0 ? 0 : 1 - Math.exp(-z * k * t) * Math.cos(k * Math.sqrt(1 - z * z) * t));
export const win = (t: number, at: number, out: number, ein = 0.4, eout = 0.3) => eo(k01(t, at, at + ein)) * (1 - eio(k01(t, out, out + eout)));

if (typeof document !== 'undefined') {
  const h = delayRender('icons');
  Promise.all(ICONS.map((n) => { const i = new Image(); i.src = staticFile(`icons/${n}.svg`); return i.decode().catch(() => undefined); })).then(() => continueRender(h));
}

export const Icon: React.FC<{n: string; size: number; color?: string; style?: React.CSSProperties}> = ({n, size, color = '#fff', style}) => {
  const u = `url(${staticFile(`icons/${n}.svg`)})`;
  return <div style={{width: size, height: size, background: color, WebkitMaskImage: u, maskImage: u, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', flex: 'none', ...style}} />;
};

export const font = (size: number, weight = 700, color: string = '#fff', extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.04, letterSpacing: size > 70 ? '-0.035em' : '-0.01em', ...extra,
});
// emphasis: lilac-to-white shimmer (InterLink), gold for ITLG
export const violetText: React.CSSProperties = {background: 'linear-gradient(100deg,#FFFFFF 0%,#D6B8F8 35%,#A9A3FF 65%,#8B85FF 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', textShadow: 'none'};
export const goldText: React.CSSProperties = {background: 'linear-gradient(100deg,#FFF1C2,#FFC94A 45%,#F0A30F)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', textShadow: 'none'};

// ---------------------------------------------------------------- kinetic words: each word rises out of a blur
export const Words: React.FC<{
  t: number; text: string; at: number; out?: number; size?: number; weight?: number; emph?: string[]; gold?: string[]; stagger?: number; x?: number; y: number;
  w?: number; align?: 'left' | 'center' | 'right'; color?: string; times?: number[]; lh?: number; shadow?: boolean;
}> = ({t, text, at, out = 999, size = 120, weight = 700, emph = [], gold = [], stagger = 0.12, x = 80, y, w = 920, align = 'left', color = '#fff', times, lh = 1.04, shadow = true}) => {
  const lines = text.split('\n'); let wi = 0;
  const o = 1 - eio(k01(t, out, out + 0.32));
  if (t < at - 0.05 || o <= 0) return null;
  const clean = (s: string) => s.replace(/[.,?!]/g, '').toLowerCase();
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align, ...font(size, weight, color, {lineHeight: lh}), opacity: o,
      transform: `translateY(${-30 * eio(k01(t, out, out + 0.32))}px)`, filter: `blur(${10 * eio(k01(t, out, out + 0.32))}px)`,
      textShadow: shadow ? '0 6px 40px rgba(10,6,40,.55)' : undefined}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split(' ').map((word, i) => {
            const st = times ? (times[wi] ?? at) : at + wi * stagger; wi++;
            const k = eo(k01(t, st, st + 0.45));
            const isG = gold.some((e) => clean(word) === clean(e)); const isE = !isG && emph.some((e) => clean(word) === clean(e));
            return (
              <span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: k, transform: `translateY(${(1 - k) * 0.55 * size}px) scale(${0.92 + 0.08 * k})`,
                ...(isG ? goldText : isE ? violetText : {}), filter: `blur(${(1 - k) * 14}px)${isG || isE ? ' drop-shadow(0 4px 14px rgba(16,8,48,.5))' : ''}`}}>{word}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Kicker: React.FC<{t: number; text: string; at: number; out?: number; x?: number; y: number; color?: string; align?: 'left' | 'center'; w?: number}> = ({t, text, at, out = 999, x = 80, y, color = C.lilac, align = 'left', w = 920}) => {
  const k = win(t, at, out, 0.35, 0.25); if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', opacity: k, transform: `translateX(${(1 - k) * -24}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 26px 12px 18px', borderRadius: 999, background: 'rgba(255,255,255,.10)', border: '1.5px solid rgba(255,255,255,.22)',
        backdropFilter: 'blur(18px)', ...font(28, 600, 'rgba(255,255,255,.95)', {letterSpacing: '0.14em', textTransform: 'uppercase'})}}>
        <div style={{width: 14, height: 14, borderRadius: 7, background: color, boxShadow: `0 0 18px ${color}`}} />{text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- glass panel that pops in (spring + blur) and sweeps a highlight
export const Glass: React.FC<{
  t: number; at: number; out?: number; x: number; y: number; w: number; h?: number; r?: number; children?: React.ReactNode; tint?: string; origin?: string; pad?: number; style?: React.CSSProperties; rot?: number;
}> = ({t, at, out = 999, x, y, w, h, r = 44, children, tint = 'rgba(20,14,60,0.30)', origin = '50% 50%', pad = 40, style, rot = 0}) => {
  if (t < at || t > out + 0.35) return null;
  const s = spring(t - at, 11, 0.5); const k = eo(k01(t, at, at + 0.3)); const ex = eio(k01(t, out, out + 0.32));
  const sweep = k01(t, at + 0.1, at + 0.9);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, padding: pad, boxSizing: 'border-box', overflow: 'hidden',
      background: `linear-gradient(160deg, rgba(255,255,255,.18), rgba(255,255,255,.04) 55%), ${tint}`,
      border: '1.5px solid rgba(255,255,255,.30)', boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.45), inset 0 -1px 0 rgba(255,255,255,.08), 0 40px 90px rgba(8,4,40,.45)',
      backdropFilter: 'blur(30px) saturate(1.4)', WebkitBackdropFilter: 'blur(30px) saturate(1.4)',
      opacity: k * (1 - ex), transform: `translateY(${(1 - s) * 70 - ex * 40}px) scale(${(0.86 + 0.14 * s) * (1 - 0.06 * ex)}) rotate(${rot * (1 - 0.6 * s)}deg)`, transformOrigin: origin,
      filter: `blur(${(1 - k) * 16 + ex * 12}px)`, ...style}}>
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(115deg, transparent ${-30 + sweep * 130}%, rgba(255,255,255,.22) ${-18 + sweep * 130}%, transparent ${-6 + sweep * 130}%)`}} />
      {children}
    </div>
  );
};

export const Chip: React.FC<{t: number; at: number; out?: number; text: string; icon?: string; acc?: string; size?: number; solid?: boolean; ink?: string}> = ({t, at, out = 999, text, icon, acc = C.lilac, size = 34, solid, ink = '#140F3A'}) => {
  const s = spring(t - at, 12, 0.45); const k = eo(k01(t, at, at + 0.25)) * (1 - eio(k01(t, out, out + 0.25))); if (t < at) return <div style={{opacity: 0, height: size * 2}} />;
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: `${size * 0.42}px ${size * 0.75}px`, borderRadius: 999,
      background: solid ? acc : 'rgba(255,255,255,.12)', border: solid ? 'none' : '1.5px solid rgba(255,255,255,.26)', backdropFilter: solid ? undefined : 'blur(16px)',
      boxShadow: solid ? `0 12px 40px ${acc}55` : undefined,
      ...font(size, 600, solid ? ink : '#fff', {letterSpacing: 0}), opacity: k, transform: `scale(${0.7 + 0.3 * s})`, whiteSpace: 'nowrap'}}>
      {icon && <Icon n={icon} size={size * 1.05} color={solid ? ink : acc} />}{text}
    </div>
  );
};

// ---------------------------------------------------------------- X verified badge (scalloped) as SVG
export const XBadge: React.FC<{size: number; kind: 'gold' | 'blue'}> = ({size, kind}) => {
  const pts = Array.from({length: 16}, (_, i) => { const a = (i / 16) * Math.PI * 2, r = i % 2 ? 0.82 : 1; return `${(Math.cos(a) * r * 10 + 12).toFixed(2)},${(Math.sin(a) * r * 10 + 12).toFixed(2)}`; }).join(' ');
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{flex: 'none'}}>
      <polygon points={pts} fill={kind === 'gold' ? C.xgold : C.xblue} strokeLinejoin="round" stroke={kind === 'gold' ? C.xgold : C.xblue} strokeWidth={1.5} />
      <path d="M8 12.2 L10.9 15 L16.4 9.2" fill="none" stroke={kind === 'gold' ? '#000' : '#fff'} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- a big X post card in dark glass (the real post, real counts)
export type PostCardData = {name: string; handle: string; av: string; badge: 'gold' | 'blue'; date: string; text: string; more?: boolean; media?: string; video?: boolean; c: [string, string, string, string]};
export const XCard: React.FC<{t: number; at: number; out: number; p: PostCardData; y?: number; rot?: number; hl?: RegExp; mediaH?: number}> = ({t, at, out, p, y = 190, rot = -2, hl, mediaH = 330}) => {
  const body = p.text.split('\n').filter(Boolean);
  const paint = (s: string) => (hl ? s.split(new RegExp(hl.source, 'g')).map((part, i) => (i % 2 ? <span key={i} style={{color: C.xblue}}>{part}</span> : <React.Fragment key={i}>{part}</React.Fragment>)) : s);
  const acts: [string, string][] = [['message-circle', p.c[0]], ['repeat-2', p.c[1]], ['heart', p.c[2]], ['chart-no-axes-column', p.c[3]]];
  return (
    <Glass t={t} at={at} out={out} x={56} y={y} w={968} pad={42} r={48} tint="rgba(0,0,0,.66)" rot={rot} origin="50% 100%">
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <Img src={staticFile(p.av)} style={{width: 92, height: 92, borderRadius: 46, flex: 'none'}} />
        <div style={{minWidth: 0}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, ...font(38, 700, C.xtext, {letterSpacing: '-0.01em'}), whiteSpace: 'nowrap'}}>{p.name}<XBadge size={38} kind={p.badge} /></div>
          <div style={{...font(30, 400, C.xmute, {letterSpacing: 0}), marginTop: 6}}>@{p.handle} · {p.date}</div>
        </div>
        <div style={{marginLeft: 'auto', alignSelf: 'flex-start', ...font(46, 700, C.xtext)}}>𝕏</div>
      </div>
      <div style={{marginTop: 24, ...font(34, 400, C.xtext, {lineHeight: 1.3, letterSpacing: '-0.003em'})}}>
        {body.map((l, i) => <div key={i} style={{marginTop: i ? 14 : 0}}>{paint(l)}</div>)}
        {p.more && <div style={{marginTop: 8, color: C.xblue}}>Show more</div>}
      </div>
      {p.media && (
        <div style={{position: 'relative', marginTop: 24, borderRadius: 28, overflow: 'hidden', border: `1.5px solid ${C.xline}`}}>
          <Img src={staticFile(p.media)} style={{width: '100%', height: mediaH, objectFit: 'cover', display: 'block'}} />
          {p.video && <div style={{position: 'absolute', left: '50%', top: '50%', width: 104, height: 104, marginLeft: -52, marginTop: -52, borderRadius: 52, background: 'rgba(29,155,240,.95)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', borderLeft: '36px solid #fff', marginLeft: 8}} /></div>}
        </div>
      )}
      <div style={{display: 'flex', alignItems: 'center', gap: 60, marginTop: 24}}>
        {acts.map(([n, v], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, opacity: eo(k01(t, at + 0.25 + i * 0.06, at + 0.55 + i * 0.06))}}>
            <Icon n={n} size={38} color={C.xmute} /><span style={font(30, 500, C.xmute, {letterSpacing: 0})}>{v}</span>
          </div>
        ))}
      </div>
    </Glass>
  );
};
