// The logo reveal (the three figures land on the bar's beats), the house credit card, and global transitions.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUE, HITS, SC, wt} from './theme';
import {Mark} from './mark';
import {BADGE, Glyph} from './social';
import {eio, eo, font, k01, spring, useT} from './ui';

export const Logo: React.FC = () => {
  const t = useT(); const [a] = SC.logo; if (t < a - 0.05) return null; // stays under the credit card; the client cut fades it to black
  const ring = eio(k01(t, a, a + 0.9)); const draw = eio(k01(t, a + 0.02, a + 0.6)); const fill = eo(k01(t, a + 0.3, a + 0.75));
  const figs = HITS.slice(0, 3).map((h) => (t < h - 0.04 ? 0 : spring(t - h + 0.04, 13, 0.42)));
  const rise = HITS.slice(0, 3).map((h) => (1 - eo(k01(t, h - 0.04, h + 0.35))) * 140);
  const sweep = -0.2 + 1.5 * eio(k01(t, HITS[3], HITS[3] + 0.8));
  const L = [wt('L20', 0), wt('L20', 1), wt('L20', 2)]; const name = 'TAKE LEAD AFRICA'; const n0 = wt('L19', 0);
  const markIn = eo(k01(t, a, a + 0.5));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 540px 700px, #17365a 0%, ${C.navyDeep} 55%, #050c17 100%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[380, 440, 520].map((r, i) => (
          <circle key={r} cx={540} cy={700} r={r} fill="none" stroke={i === 0 ? C.yellow : C.cream} strokeWidth={i === 0 ? 3 : 1.2} opacity={i === 0 ? 0.55 : 0.16}
            pathLength={1} strokeDasharray={i === 2 ? '0.004 0.012' : '1'} strokeDashoffset={i === 2 ? -t * 0.01 : 1 - ring} transform={`rotate(${-90 + i * 40} 540 700)`} />
        ))}
        {Array.from({length: 60}, (_, i) => { const an = (i / 60) * Math.PI * 2; const k = eo(k01(t, a + 0.2 + i * 0.006, a + 0.6 + i * 0.006)); const r0 = 556, r1 = r0 + (i % 5 ? 12 : 26);
          return <line key={i} x1={540 + Math.cos(an) * r0} y1={700 + Math.sin(an) * r0} x2={540 + Math.cos(an) * (r0 + (r1 - r0) * k)} y2={700 + Math.sin(an) * (r0 + (r1 - r0) * k)} stroke={C.cream} strokeWidth={2} opacity={0.3} />; })}
      </svg>
      <div style={{position: 'absolute', left: 230, top: 352, transform: `scale(${0.92 + 0.08 * markIn})`, opacity: Math.min(1, markIn * 2), filter: 'drop-shadow(0 30px 60px rgba(0,0,0,.45))'}}>
        <Mark width={620} fill={C.navy} mada={C.mada} rim={C.gold} rimW={5} draw={draw} fillK={fill} figs={figs} figRise={rise} sweep={sweep} />
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', ...font(88, 900, C.cream, {letterSpacing: '0.02em'})}}>
        {name.split('').map((ch, i) => { const k = eo(k01(t, n0 - 0.05 + i * 0.035, n0 + 0.35 + i * 0.035)); return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 60}px)`, whiteSpace: 'pre'}}>{ch}</span>; })}
      </div>
      <div style={{position: 'absolute', top: 1232, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26, ...font(44, 800, C.cream, {letterSpacing: '0.2em'})}}>
        {['DISCOVER', 'GROW', 'LEAD'].map((w, i) => { const k = eo(k01(t, L[i] - 0.05, L[i] + 0.35));
          return <React.Fragment key={w}>{i > 0 && <span style={{opacity: k, color: C.mute}}>·</span>}<span style={{color: [C.sky, C.orange, C.yellow][i], opacity: k, transform: `translateY(${(1 - k) * 24}px)`, display: 'inline-block'}}>{w}</span></React.Fragment>; })}
      </div>
      <Contacts t={t} at={L[2] + 0.4} />
    </AbsoluteFill>
  );
};

// website and social handles, each with its icon (same handle on Facebook, Instagram, X and TikTok)
const Badge: React.FC<{t: number; at: number; name: string; d?: number}> = ({t, at, name, d = 64}) => {
  const s = t < at ? 0 : spring(t - at, 13, 0.5);
  return (
    <div style={{width: d, height: d, borderRadius: d / 2, background: BADGE[name], display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
      boxShadow: '0 0 0 2px rgba(245,239,226,.22), 0 8px 20px rgba(0,0,0,.35)', transform: `scale(${s})`, opacity: Math.min(1, s * 1.5)}}>
      <Glyph name={name} size={name === 'facebook' ? d * 0.62 : d * 0.5} />
    </div>
  );
};
const Contacts: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k1 = eo(k01(t, at + 0.05, at + 0.4)), k2 = eo(k01(t, at + 0.45, at + 0.8));
  const txt = (k: number) => ({...font(38, 700, C.cream, {letterSpacing: '0.02em'}), opacity: k, transform: `translateX(${(1 - k) * 18}px)`, whiteSpace: 'nowrap' as const});
  return (
    <div style={{position: 'absolute', top: 1340, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
        <Badge t={t} at={at} name="web" />
        <span style={txt(k1)}>takeleadafrica.web.app</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        {['facebook', 'instagram', 'x', 'tiktok'].map((n, i) => <Badge key={n} t={t} at={at + 0.3 + i * 0.08} name={n} />)}
        <span style={{...txt(k2), marginLeft: 8, color: C.yellow}}>@takeleadafrica</span>
      </div>
    </div>
  );
};

// house credit card (as in the earlier films), in Take Lead Africa's navy and yellow
export const Credit: React.FC = () => {
  const T = useT(); const a = SC.credit[0]; if (T < a - 0.001) return null; const t = T - a;
  const ring = eio(k01(t, 0, 0.5)); const ph = spring(t - 0.05, 11, 0.55); const name = 'STEPHEN WISDOM';
  return (
    <AbsoluteFill style={{background: C.navyDeep}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 800px, rgba(238,194,28,.26) 0%, transparent 42%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={540} cy={800} r={226} fill="none" stroke={C.yellow} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 540 800)" />
        {[262, 318].map((r) => <circle key={r} cx={540} cy={800} r={r} fill="none" stroke={C.cream} strokeWidth={1.2} opacity={0.25} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 540 800)" />)}
      </svg>
      <div style={{position: 'absolute', left: 340, top: 600, width: 400, height: 400, borderRadius: '50%', overflow: 'hidden', transform: `scale(${(0.82 + 0.18 * ph) * 0.98})`, opacity: eo(k01(t, 0.05, 0.3)),
        boxShadow: '0 0 0 6px rgba(245,239,226,.95), 0 30px 90px rgba(238,194,28,.36)'}}>
        <Img src={staticFile('brand/stephen.jpg')} style={{width: 400, height: 400, display: 'block'}} />
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', ...font(84, 800, C.cream, {letterSpacing: '0.05em'})}}>
        {name.split('').map((ch, i) => { const k = eo(k01(t, 0.25 + i * 0.03, 0.6 + i * 0.03)); return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 50}px)`, whiteSpace: 'pre'}}>{ch}</span>; })}
      </div>
      <div style={{position: 'absolute', left: 390, top: 1228, width: 300, height: 4, background: C.yellow, transform: `scaleX(${eo(k01(t, 0.55, 0.9))})`}} />
      <div style={{position: 'absolute', top: 1262, left: 0, right: 0, textAlign: 'center', ...font(38, 600, 'rgba(245,239,226,.8)', {letterSpacing: '0.18em'}), opacity: eo(k01(t, 0.7, 1.0))}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: eio(k01(t, SC.credit[1] - a - 0.4, SC.credit[1] - a))}} />
    </AbsoluteFill>
  );
};

// camera flash into the board, gold burst on the drop, a soft flash into the logo; vignette over everything
export const FX: React.FC = () => {
  const t = useT();
  const flash = (at: number, len: number, col: string, peak = 0.95) => { const k = t < at ? k01(t, at - 0.06, at) : 1 - k01(t, at, at + len); return k > 0 ? <AbsoluteFill key={at} style={{background: `radial-gradient(circle at 50% 45%, rgba(${col},${peak * k}), rgba(${col},${0.4 * peak * k}) 65%)`}} /> : null; };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {flash(CUE.flash, 0.3, '255,250,240')}
      {flash(CUE.drop, 0.45, '242,193,78', 0.8)}
      {flash(SC.logo[0], 0.35, '255,236,190', 0.5)}
      <AbsoluteFill style={{background: 'radial-gradient(125% 80% at 50% 45%, transparent 58%, rgba(0,0,0,.5) 100%)'}} />
    </AbsoluteFill>
  );
};
