import React from 'react';
import {AbsoluteFill, Img, interpolate, random, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import tl from './timeline.json';
import {
  A, BEBAS, Bookmark, C, Chip, clamp, CORM, Dust, ease, F, FilmLook, Flare, Fog, Glow, LeafLogo, MONO, out, Phone3D, pop, Rays, S0, SANS, SERIF, shakeAt, TitleIn,
} from './cine';

const useF = (o: number) => useCurrentFrame() + o;

/* ================= DOORS ================= */
const Door: React.FC<{side: 'L' | 'R'; open: number}> = ({side, open}) => {
  const rot = (side === 'L' ? -1 : 1) * open * 82;
  return (
    <div style={{position: 'absolute', top: 0, left: side === 'L' ? 0 : 470, width: 470, height: 1460, transformOrigin: side === 'L' ? '0% 50%' : '100% 50%', transform: `scaleX(${Math.max(0.06, Math.cos((rot * Math.PI) / 180))}) skewY(${(side === 'L' ? -1 : 1) * open * 7}deg)`, ...(open > 0 ? {filter: `brightness(${1 - open * 0.45})`} : {}), background: 'linear-gradient(180deg,#1c1f1e,#0d0f0e 60%,#151817)', boxShadow: 'inset 0 0 0 6px #2a2e2c, inset 0 0 80px rgba(0,0,0,0.9)'}}>
      {[0, 1, 2].map((r) => (
        <div key={r} style={{position: 'absolute', left: 50, right: 50, top: 70 + r * 460, height: 400, borderRadius: 6, background: 'linear-gradient(160deg,#232726,#101211)', boxShadow: 'inset 6px 6px 14px rgba(255,255,255,0.05), inset -8px -8px 18px rgba(0,0,0,0.85), 0 0 0 3px #1a1d1c'}} />
      ))}
      {new Array(24).fill(0).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: (i % 2 ? 440 : 18), top: 40 + Math.floor(i / 2) * 118, width: 14, height: 14, borderRadius: 7, background: 'radial-gradient(circle at 35% 35%, #6b6f6c, #1a1c1b)'}} />
      ))}
      <div style={{position: 'absolute', top: 690, [side === 'L' ? 'right' : 'left']: 40, width: 70, height: 70, borderRadius: 35, border: '10px solid #4b4f4c', boxShadow: '0 6px 12px rgba(0,0,0,.8)'} as React.CSSProperties} />
    </div>
  );
};
const Gate: React.FC<{open: number; f: number; dolly: number; children?: React.ReactNode; light?: number}> = ({open, f, dolly, children, light = 1}) => {
  const flick = 0.85 + 0.15 * Math.sin(f / 4) * Math.sin(f / 7.3);
  return (
    <AbsoluteFill style={{background: '#030504'}}>
      {/* light behind the gate */}
      <div style={{position: 'absolute', left: 70, top: 250, width: 940, height: 1460, background: `radial-gradient(ellipse 60% 70% at 50% 55%, rgba(255,236,190,${0.95 * light}), rgba(242,196,109,${0.7 * light}) 30%, rgba(47,191,113,${0.35 * light}) 60%, rgba(0,0,0,0) 85%)`, transform: `scale(${dolly})`}} />
      <AbsoluteFill style={{transform: `scale(${dolly})`}}>
        {/* stone frame */}
        <div style={{position: 'absolute', left: 30, top: 180, width: 1020, height: 1560, background: 'linear-gradient(180deg,#151716,#0a0b0b)', boxShadow: 'inset 0 0 60px rgba(0,0,0,0.9)'}} />
        <div style={{position: 'absolute', left: 70, top: 250, width: 940, height: 1460}}>
          <Door side="L" open={open} />
          <Door side="R" open={open} />
          {/* crack of light */}
          <div style={{position: 'absolute', left: 466 - open * 300, top: 0, width: 8 + open * 600, height: 1460, background: `linear-gradient(90deg, rgba(255,240,200,0), rgba(255,244,214,${0.9 * flick * light}), rgba(255,240,200,0))`}} />
          <div style={{position: 'absolute', left: -40, top: 1440, width: 1020, height: 40, background: `radial-gradient(ellipse at 50% 0%, rgba(255,226,160,${0.9 * flick * light}), rgba(255,226,160,0) 70%)`}} />
          {children}
        </div>
      </AbsoluteFill>
      {/* floor reflection */}
      <div style={{position: 'absolute', left: 0, top: 1740, width: 1080, height: 180, background: `radial-gradient(ellipse 50% 100% at 50% 0%, rgba(242,196,109,${0.35 * light}), rgba(0,0,0,0) 70%)`}} />
    </AbsoluteFill>
  );
};

/* ================= HOOK ================= */
const Hook: React.FC<{o: number}> = ({o}) => {
  const f = useF(o);
  const a0 = A('hook', 0), a1 = A('hook', 1);
  const beam = interpolate(f, [0, 4, 7, 10, 16], [0, 0.9, 0.2, 0.7, 1], clamp);
  const recede = ease(f, a1, a1 + 14);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 20%, #102017, #030504 65%)'}}>
      <Rays x={540} y={-160} intensity={beam * 0.9} spread={36} count={11} />
      <Dust n={80} seed="hook" opacity={beam} area={[200, 0, 680, 1920]} />
      <AbsoluteFill style={{transform: `${shakeAt(f, [a0], 10)} scale(${1 + f / 900})`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${1 - 0.18 * recede}) translateY(${-200 * recede}px)`, opacity: 1 - 0.55 * recede, filter: `blur(${recede * 4}px)`}}>
          <TitleIn text="NOBODY" f={f} start={a0} size={250} tracking={0.02} />
          <TitleIn text="IS COMING" f={f} start={A('hook', 0, 0.22)} size={190} />
          <TitleIn text="to publish your book." f={f} start={A('hook', 0, 0.45)} size={118} font={CORM} color={C.gold} tracking={0} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <TitleIn text="AND THAT MIGHT BE" f={f} start={a1 + 4} size={64} font={SANS} tracking={0.18} style={{fontWeight: 800}} />
          <TitleIn text="THE BEST NEWS" f={f} start={A('hook', 1, 0.42)} size={165} color={C.mint} glow="rgba(47,191,113,0.65)" />
          <TitleIn text="YOU HEAR TODAY" f={f} start={A('hook', 1, 0.72)} size={64} font={SANS} tracking={0.18} style={{fontWeight: 800}} />
        </div>
      </AbsoluteFill>
      <Flare x={540} y={1180} k={interpolate(f, [A('hook', 1, 0.42), A('hook', 1, 0.42) + 4, A('hook', 1, 0.42) + 26], [0, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};

/* ================= GATE ================= */
const WORDS = ['AGENT', 'PUBLISHER', 'PRINTER', 'BOOKSHOP'];
const Chain: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number}> = ({x1, y1, x2, y2, p}) => {
  const n = 22;
  const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return (
    <>
      {new Array(n).fill(0).map((_, i) => {
        if (i / n > p) return null;
        const t = i / (n - 1);
        return <div key={i} style={{position: 'absolute', left: x1 + (x2 - x1) * t - 34, top: y1 + (y2 - y1) * t - 16, width: 68, height: 32, borderRadius: 18, border: '9px solid #8c8f8a', boxShadow: '0 6px 10px rgba(0,0,0,.7), inset 0 0 6px rgba(0,0,0,.6)', transform: `rotate(${ang + (i % 2 ? 90 : 0)}deg) scale(${i % 2 ? 0.7 : 1})`, background: 'transparent'}} />;
      })}
    </>
  );
};
const Letters: React.FC<{f: number; start: number}> = ({f, start}) => {
  if (f < start) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(26).fill(0).map((_, i) => {
        const d = f - start - random(`ld${i}`) * 30;
        if (d < 0) return null;
        const z = random(`lz${i}`);
        const x = random(`lx${i}`) * 1080;
        const y = -200 + d * (9 + z * 14);
        const r = d * (3 + z * 5) + i * 40;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 140 + z * 140, height: (140 + z * 140) * 1.3, background: 'linear-gradient(160deg,#f3ecdd,#cfc4ad)', transform: `rotate(${r * 0.4}deg) scaleY(${0.35 + 0.65 * Math.abs(Math.cos((r * Math.PI) / 180))})`, filter: `brightness(${0.55 + z * 0.4})`, boxShadow: '0 20px 40px rgba(0,0,0,0.5)', padding: 18, boxSizing: 'border-box'}}>
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 22 + z * 18, color: '#b3261e'}}>REJECTED</div>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{height: 6, background: '#aaa', marginTop: 12, width: k === 3 ? '50%' : '100%'}} />)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const GateScene: React.FC<{o: number}> = ({o}) => {
  const f = useF(o);
  const w = [1, 2, 3, 4].map((i) => A('gate', i));
  const s5 = A('gate', 5);
  const chain = ease(f, s5, s5 + 22);
  const noAt = A('gate', 5, 1) + 3;
  const dolly = interpolate(f, [S0('gate'), A('trail', 0) - 12], [1.0, 1.14], clamp);
  const darken = ease(f, noAt - 4, noAt + 2);
  return (
    <AbsoluteFill style={{transform: shakeAt(f, [...w, noAt], 14)}}>
      <Gate open={0} f={f} dolly={dolly} light={1 - darken * 0.7}>
        {WORDS.map((t, i) => {
          if (f < w[i]) return null;
          const heat = 1 - ease(f, w[i] + 2, w[i] + 40);
          const p = out(f, w[i], w[i] + 6);
          return (
            <div key={t} style={{position: 'absolute', left: 0, width: 940, top: 230 + i * 260, textAlign: 'center', fontFamily: BEBAS, fontSize: 210, letterSpacing: '0.06em', color: `rgb(${70 + 185 * heat},${74 + 90 * heat},${72 + 10 * heat})`, textShadow: `0 0 ${40 * heat}px rgba(255,140,40,${heat}), 0 0 ${110 * heat}px rgba(255,100,20,${0.8 * heat}), 2px 3px 0 #000, -1px -1px 0 rgba(255,255,255,0.12)`, transform: `scale(${1.4 - 0.4 * p})`, opacity: p}}>{t}</div>
          );
        })}
        {f >= s5 && (
          <>
            <Chain x1={20} y1={160} x2={920} y2={1300} p={chain} />
            <Chain x1={920} y1={160} x2={20} y2={1300} p={chain} />
            <div style={{position: 'absolute', left: 470 - 110, top: 730 - 90, width: 220, height: 200, transform: `scale(${pop(f, s5 + 18, 10, 200)})`}}>
              <div style={{position: 'absolute', left: 45, top: -70, width: 130, height: 130, borderRadius: '65px 65px 0 0', border: '22px solid #9a9d98', borderBottom: 'none'}} />
              <div style={{position: 'absolute', left: 0, top: 40, width: 220, height: 170, borderRadius: 24, background: 'linear-gradient(160deg,#c9a85a,#6d5422)', boxShadow: '0 20px 40px rgba(0,0,0,.8)'}} />
            </div>
          </>
        )}
        {f >= noAt && (
          <div style={{position: 'absolute', left: 0, width: 940, top: 600, textAlign: 'center', fontFamily: BEBAS, fontSize: 520, color: C.red, lineHeight: 1, opacity: out(f, noAt, noAt + 3), transform: `scale(${1.6 - 0.6 * out(f, noAt, noAt + 5)})`, textShadow: '0 0 60px rgba(255,40,40,0.9), 0 0 160px rgba(255,0,0,0.6)'}}>NO.</div>
        )}
      </Gate>
      <Fog y={1350} opacity={0.55} />
      <Fog y={1550} opacity={0.4} speed={-0.7} color="150,170,160" />
      <Letters f={f} start={s5 - 10} />
      <Dust n={40} seed="gate" opacity={0.7} />
    </AbsoluteFill>
  );
};

/* ================= TRAIL (HUD map) ================= */
const BLOCKS = new Array(70).fill(0).map((_, i) => ({x: (i % 7) * 160 + 20 + random(`bx${i}`) * 30, y: Math.floor(i / 7) * 200 + 20 + random(`by${i}`) * 30, w: 90 + random(`bw${i}`) * 40, h: 120 + random(`bh${i}`) * 50}));
const ROUTE = [[100, 1900], [100, 1620], [420, 1620], [420, 1220], [740, 1220], [740, 820], [580, 820], [580, 420]];
const Trail: React.FC<{o: number; end: number}> = ({o, end}) => {
  const f = useF(o);
  const s0 = A('trail', 0), s1 = A('trail', 1), s2 = A('trail', 2);
  const draw = ease(f, s0 + 4, s2 + 10, 0, 1, Easing.inOut(Easing.quad));
  const dive = ease(f, s2 + 6, end, 0, 1, Easing.in(Easing.cubic));
  const pts = ROUTE.map((p) => p.join(',')).join(' ');
  const typed = 'TRACE // WRITERS OUTSIDE THE GATE';
  const n = Math.max(0, Math.min(typed.length, Math.floor((f - o) / 1.2)));
  const pulse = ((f - o) % 40) / 40;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #0b1f15, #020403 70%)'}}>
      <AbsoluteFill style={{perspective: 1400}}>
        <div style={{position: 'absolute', left: -60, top: 120, width: 1200, height: 2100, transformOrigin: '50% 60%', transform: `rotateX(${48 - dive * 30}deg) scale(${1 + dive * 4}) translateY(${dive * 380}px)`}}>
          <svg width={1200} height={2100} viewBox="0 0 1200 2100">
            <defs>
              <pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0 H0 V40" fill="none" stroke="rgba(47,191,113,0.12)" strokeWidth={2} /></pattern>
              <filter id="gl"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            </defs>
            <rect width={1200} height={2100} fill="url(#g)" />
            {BLOCKS.map((b, i) => <rect key={i} x={b.x} y={b.y} width={b.w} height={b.h} rx={6} fill={`rgba(47,191,113,${0.05 + random(`bo${i}`) * 0.08})`} stroke="rgba(143,240,184,0.18)" strokeWidth={2} />)}
            <polyline points={pts} fill="none" stroke={C.emerald} strokeWidth={14} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} filter="url(#gl)" />
            {/* publishing house */}
            <g transform="translate(260 760)" opacity={f >= s1 ? 1 : 0.35}>
              <rect x={-90} y={-80} width={180} height={160} rx={10} fill="rgba(255,59,59,0.12)" stroke={f >= s1 ? C.red : 'rgba(255,255,255,0.3)'} strokeWidth={5} />
              <path d="M-60 40 V-30 M-20 40 V-30 M20 40 V-30 M60 40 V-30 M-80 -40 L0 -70 L80 -40" stroke={f >= s1 ? C.red : '#888'} strokeWidth={6} fill="none" />
            </g>
            {/* end pin */}
            <circle cx={580} cy={420} r={30 + pulse * 120} fill="none" stroke={C.mint} strokeWidth={4} opacity={(1 - pulse) * (draw > 0.95 ? 1 : 0)} />
            <circle cx={580} cy={420} r={22} fill={C.mint} opacity={draw > 0.95 ? 1 : 0} filter="url(#gl)" />
          </svg>
          {f >= s1 + 6 && (
            <div style={{position: 'absolute', left: 260 - 210, top: 560, width: 420, textAlign: 'center', fontFamily: MONO, fontWeight: 700, fontSize: 46, color: C.red, letterSpacing: 2, opacity: out(f, s1 + 6, s1 + 12), textShadow: '0 0 20px rgba(255,59,59,.7)'}}>PUBLISHING HOUSE<br />✕ NOT HERE</div>
          )}
        </div>
      </AbsoluteFill>
      {/* HUD */}
      <div style={{position: 'absolute', left: 60, top: 140, fontFamily: MONO, fontWeight: 700, fontSize: 34, color: C.mint, letterSpacing: 2, opacity: 1 - dive}}>
        <div>{typed.slice(0, n)}<span style={{opacity: Math.floor(f / 8) % 2}}>█</span></div>
        <div style={{fontSize: 26, color: 'rgba(143,240,184,0.6)', marginTop: 14}}>LAT 6.{String(4500 + ((f * 37) % 499)).padStart(4, '0')} · LON 3.{String(3790 + ((f * 53) % 199)).padStart(4, '0')} · SIGNAL {Math.min(100, Math.round(draw * 100))}%</div>
      </div>
      <div style={{position: 'absolute', inset: 40, border: '2px solid rgba(143,240,184,0.25)', borderRadius: 30, opacity: 1 - dive}} />
      <AbsoluteFill style={{background: '#eafff2', opacity: interpolate(f, [end - 5, end], [0, 1], clamp)}} />
    </AbsoluteFill>
  );
};

/* ================= REVEAL ================= */
const Reveal: React.FC<{o: number; end: number}> = ({o, end}) => {
  const f = useF(o);
  const a = A('reveal', 0);
  const flash = interpolate(f, [o, o + 8], [1, 0], clamp);
  const logo = pop(f, o + 3, 12, 120);
  const fl = interpolate(f, [o + 2, o + 6, o + 34], [0, 1, 0.15], clamp);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, #1d6b45 0%, #0d3122 45%, #020604 80%)`}}>
      <Rays x={540} y={760} color="143,240,184" intensity={0.8 * logo} spread={360} count={18} rot={f * 0.25} />
      <Dust n={70} seed="rev" color="143,240,184" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50, transform: `scale(${0.7 + 0.3 * logo + (f - a) * 0.0015})`, opacity: Math.min(1, logo * 1.5)}}>
        <div style={{filter: `drop-shadow(0 0 60px rgba(143,240,184,0.7))`}}><LeafLogo size={380} /></div>
        <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 250, color: '#fff', letterSpacing: -6, lineHeight: 1, textShadow: '0 0 60px rgba(143,240,184,0.6)'}}>leaftin</div>
        <TitleIn text="Stories are better together." f={f} start={a + 18} size={70} font={CORM} color={C.mint} tracking={0} />
      </div>
      <Flare x={540} y={760} k={fl} />
      <AbsoluteFill style={{background: '#eafff2', opacity: flash}} />
    </AbsoluteFill>
  );
};

/* ================= PROOF ================= */
const Cover3D: React.FC<{src: string; f: number; start: number; x: number; rot: number; price: string; label: string}> = ({src, f, start, x, rot, price, label}) => {
  const p = pop(f, start, 15, 110);
  const sway = Math.sin(f / 30 + x) * 7;
  return (
    <div style={{position: 'absolute', left: x, top: 1100, opacity: Math.min(1, p * 1.3)}}>
      <div style={{position: 'relative', transform: `translate(-50%,-50%) translateY(${(1 - p) * 260}px) skewY(${(rot + sway) * -0.18}deg) scaleX(${Math.cos(((rot + sway) * Math.PI) / 180)})`}}>
        <Img src={staticFile(src)} style={{width: 390, height: 551, display: 'block', borderRadius: 8, boxShadow: '0 60px 90px rgba(0,0,0,0.8), 0 0 80px rgba(47,191,113,0.25)'}} />
        <div style={{position: 'relative', width: 390, height: 551, marginTop: 14, overflow: 'hidden', borderRadius: 8}}>
          <Img src={staticFile(src)} style={{width: 390, height: 551, display: 'block', transform: 'scaleY(-1)', opacity: 0.22}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(3,8,6,0.2) 0%, rgba(3,8,6,1) 45%)'}} />
        </div>
        <div style={{position: 'absolute', left: 20, top: 20, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#0c2d1d', background: C.mint, padding: '8px 16px', borderRadius: 999, opacity: out(f, start + 12, start + 20)}}>{label}</div>
      </div>
    </div>
  );
};
const Proof: React.FC<{o: number}> = ({o}) => {
  const f = useF(o);
  const s0 = A('proof', 0), s1 = A('proof', 1);
  const strikeA = A('proof', 1, 0.05), strikeB = A('proof', 1, 0.32), live = A('proof', 1, 0.62);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 50% at 50% 60%, #12422c, #040a07 75%)'}}>
      <Rays x={540} y={-200} color="242,196,109" intensity={0.45} spread={30} count={7} />
      <Dust n={50} seed="proof" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center'}}>
        <TitleIn text="EXHIBIT  //  THE PROOF" f={f} start={o + 2} size={40} font={MONO} color={C.mint} tracking={0.2} />
        <div style={{height: 20}} />
        <TitleIn text="2 BOOKS · 1 AUTHOR" f={f} start={A('proof', 0, 0.45)} size={112} />
      </div>
      <Cover3D src="cover_cook.png" f={f} start={A('proof', 0, 0.4)} x={300} rot={18} price="$1.00" label="PUBLISHED" />
      <Cover3D src="cover_health.png" f={f} start={A('proof', 0, 0.6)} x={780} rot={-18} price="₦2,500" label="PUBLISHED" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', gap: 70}}>
        {[['AGENT', strikeA], ['PRINTER', strikeB]].map(([t, s]) => (
          <div key={t as string} style={{position: 'relative', opacity: f >= (s as number) ? 1 : 0}}>
            <div style={{fontFamily: BEBAS, fontSize: 110, color: 'rgba(244,241,234,0.75)', letterSpacing: '0.05em'}}>{t}</div>
            <div style={{position: 'absolute', left: -10, top: 52, height: 12, width: `${out(f, (s as number) + 2, (s as number) + 8) * 110}%`, background: C.red, boxShadow: '0 0 20px rgba(255,59,59,.8)', transform: 'rotate(-4deg)'}} />
          </div>
        ))}
      </div>
      <Chip text={`● LIVE  ·  ON SALE`} f={f} start={live} x={540} y={1430} size={58} />
      <Chip text="$1.00" f={f} start={live + 8} x={300} y={500} size={54} color={C.gold} />
      <Chip text="₦2,500" f={f} start={live + 12} x={780} y={500} size={54} color={C.gold} />
    </AbsoluteFill>
  );
};

/* ================= PLAYBOOK ================= */
const STEPS = [
  {title: 'OPEN AUTHORS STUDIO', src: 'authors-studio.png', glow: [72, 842, 576, 100] as number[], cam: {s: 0.6, cy: 806}, zoom: {s: 0.82, cy: 860}, chips: [] as [string, number, number, number][]},
  {title: 'PICK YOUR FORMAT', src: 'authors-studio.png', glow: [66, 672, 568, 100], cam: {s: 0.62, cy: 806}, zoom: {s: 0.82, cy: 720}, chips: [['PDF', 0.4, 210, 1430], ['EPUB', 0.55, 540, 1470], ['MP3 AUDIOBOOK', 0.72, 820, 1410]]},
  {title: 'SET YOUR PRICE', src: 'publications.png', glow: [230, 1104, 204, 54], glow2: [230, 704, 148, 54], cam: {s: 0.62, cy: 880}, zoom: {s: 0.8, cy: 920}, chips: [['₦  HOME', 0.4, 230, 1430], ['$  THE WORLD', 0.75, 830, 1430]]},
  {title: 'PUBLISH → GET A ROOM', src: 'rooms-meet-inside-story.png', glow: [24, 476, 650, 78], cam: {s: 0.62, cy: 806}, zoom: {s: 0.82, cy: 640}, chips: [['NOTES', 0.62, 220, 1430], ['QUESTIONS', 0.82, 820, 1430]]},
  {title: 'GO LIVE', src: 'rooms-live-conversations.png', glow: [22, 318, 490, 140], cam: {s: 0.62, cy: 806}, zoom: {s: 0.82, cy: 620}, chips: [['● LIVE SPACE', 0.45, 540, 1430]]},
] as any[];
const Bokeh: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {new Array(16).fill(0).map((_, i) => {
        const s = 80 + random(`bk${i}`) * 220;
        return <div key={i} style={{position: 'absolute', left: random(`bkx${i}`) * 1080 - s / 2 + Math.sin(f / 70 + i) * 40, top: random(`bky${i}`) * 1920 - s / 2 + Math.cos(f / 90 + i) * 40, width: s, height: s, borderRadius: '50%', background: `radial-gradient(circle, rgba(${i % 3 ? '47,191,113' : '242,196,109'},0.22), rgba(0,0,0,0) 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};
const Playbook: React.FC<{o: number}> = ({o}) => {
  const f = useF(o);
  const s0 = A('play', 0);
  const st = [1, 2, 3, 4, 5].map((i) => A('play', i));
  const cur = st.filter((x) => f >= x).length - 1; // -1 before step 1
  const intro = cur < 0;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 50%, #0f3a27, #030806 80%)'}}>
      <Bokeh />
      {intro && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
          <TitleIn text="THE PLAYBOOK" f={f} start={s0 + 2} size={210} glow="rgba(47,191,113,0.5)" />
          <div style={{display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${pop(f, A('play', 0, 0.6), 10, 180)})`}}>
            <Bookmark size={80} />
            <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 86, color: C.gold, letterSpacing: 4}}>SAVE THIS</div>
          </div>
          <div style={{fontFamily: MONO, fontSize: 36, color: 'rgba(143,240,184,0.8)', marginTop: 20, opacity: out(f, s0 + 10, s0 + 20)}}>5 STEPS · FROM DRAFT TO LIVE</div>
        </div>
      )}
      {!intro && (
        <>
          {/* progress bar */}
          <div style={{position: 'absolute', left: 90, right: 90, top: 150, display: 'flex', gap: 14}}>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} style={{flex: 1, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.15)', overflow: 'hidden'}}>
                <div style={{height: '100%', width: `${i < cur ? 100 : i === cur ? out(f, st[i], st[i] + 14) * 100 : 0}%`, background: C.mint, boxShadow: `0 0 14px ${C.mint}`}} />
              </div>
            ))}
          </div>
          {STEPS.map((S, i) => {
            if (i !== cur) return null;
            const a = st[i], b = i < 4 ? st[i + 1] : F(tl.scenes.find((x) => x.name === 'finale')!.start);
            const p = (x: number) => a + (b - a) * x;
            return (
              <React.Fragment key={i}>
                <div style={{position: 'absolute', left: -30, top: 280, fontFamily: BEBAS, fontSize: 620, lineHeight: 1, color: 'transparent', WebkitTextStroke: '3px rgba(143,240,184,0.28)', opacity: out(f, a, a + 10), transform: `translateX(${(1 - out(f, a, a + 14)) * -120}px)`} as React.CSSProperties}>{String(i + 1).padStart(2, '0')}</div>
                <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center'}}>
                  <TitleIn text={`STEP ${i + 1}`} f={f} start={a} size={44} font={MONO} color={C.mint} tracking={0.25} dur={8} />
                  <div style={{height: 6}} />
                  <TitleIn text={S.title} f={f} start={a + 3} size={112} dur={10} />
                </div>
                <Phone3D src={S.src} f={f} enter={a} centerY={1080} keys={[{f: a, s: S.cam.s, cx: 360, cy: S.cam.cy, ry: i % 2 ? 12 : -12}, {f: p(0.35), s: S.cam.s, cx: 360, cy: S.cam.cy, ry: i % 2 ? 8 : -8}, {f: p(0.55), s: S.zoom.s, cx: 360, cy: S.zoom.cy, ry: i % 2 ? 4 : -4, rx: 2}]}>
                  <Glow f={f} start={p(0.4)} x={S.glow[0]} y={S.glow[1]} w={S.glow[2]} h={S.glow[3]} />
                  {S.glow2 && <Glow f={f} start={p(0.72)} x={S.glow2[0]} y={S.glow2[1]} w={S.glow2[2]} h={S.glow2[3]} color={C.gold} />}
                  {i === 4 && f > p(0.3) && [0, 1, 2].map((k) => {
                    const t = (((f - p(0.3)) / 40 + k / 3) % 1);
                    return <div key={k} style={{position: 'absolute', left: 360, top: 1110, width: 60 + t * 700, height: 60 + t * 700, borderRadius: '50%', border: `8px solid ${C.emerald}`, transform: 'translate(-50%,-50%)', opacity: (1 - t) * 0.7}} />;
                  })}
                </Phone3D>
                {S.chips.map(([t, at, x, y]: [string, number, number, number]) => <Chip key={t} text={t} f={f} start={p(at)} x={x} y={y} color={t.includes('$') || t.includes('₦') ? C.gold : C.mint} />)}
              </React.Fragment>
            );
          })}
        </>
      )}
      <AbsoluteFill style={{background: '#000', opacity: interpolate(f, st.flatMap((x) => [x - 3, x, x + 4]), st.flatMap(() => [0, 0.55, 0]), clamp)}} />
    </AbsoluteFill>
  );
};

/* ================= FINALE ================= */
const Finale: React.FC<{o: number; end: number}> = ({o, end}) => {
  const f = useF(o);
  const s = [0, 1, 2, 3].map((i) => A('finale', i));
  const openAt = A('finale', 0, 1) + 8;
  const open = ease(f, openAt, openAt + 40, 0, 1, Easing.inOut(Easing.cubic));
  const dolly = interpolate(f, [o, end], [1, 1.28], clamp);
  const burst = ease(f, openAt + 8, openAt + 40);
  const fade = ease(f, end - 18, end - 2);
  return (
    <AbsoluteFill style={{transform: shakeAt(f, [openAt + 2], 12)}}>
      <Gate open={open} f={f} dolly={dolly} light={0.6 + open * 0.8} />
      <Rays x={540} y={700} color="255,230,180" intensity={burst} spread={360} count={20} rot={f * 0.2} />
      <Fog y={1350} opacity={0.5} />
      <Dust n={70} seed="fin" opacity={0.4 + burst * 0.6} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, rgba(255,248,230,${burst * 0.85}), rgba(242,196,109,${burst * 0.4}) 40%, rgba(0,0,0,0) 75%)`}} />
      {f < s[2] && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <TitleIn text="THE GATE IS" f={f} start={s[0]} size={150} />
          <TitleIn text="STILL THERE." f={f} start={A('finale', 0, 0.4)} size={150} />
        </div>
      )}
      {f >= s[1] && f < s[2] && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <TitleIn text="you just don't need it" f={f} start={s[1]} size={120} font={CORM} color="#fff" tracking={0} />
          <TitleIn text="ANYMORE." f={f} start={A('finale', 1, 0.6)} size={170} color={C.ink} style={{textShadow: '0 0 40px rgba(255,255,255,0.8)'}} />
        </div>
      )}
      {f >= s[2] && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, transform: `scale(${pop(f, s[2] - 4, 13, 130)})`}}>
          <div style={{filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.4))'}}><LeafLogo size={300} /></div>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 200, color: C.ink, letterSpacing: -5, lineHeight: 1}}>leaftin</div>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 80, color: '#fff', background: C.green, padding: '22px 60px', borderRadius: 999, boxShadow: '0 20px 50px rgba(0,0,0,0.45)'}}>leaftin.com</div>
        </div>
      )}
      {f >= s[3] && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, transform: `scale(${pop(f, s[3], 12, 160)})`}}>
          <div style={{transform: `scale(${1 + 0.08 * Math.sin((f - s[3]) / 5)})`}}><Bookmark size={110} color={C.green} /></div>
          <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.ink, textAlign: 'center', lineHeight: 1.15, width: 900}}>SAVE THIS FOR THE DAY<br />YOUR BOOK IS READY</div>
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};

/* ================= CAPTIONS ================= */
const SHOW = new Set(['gate-0', 'gate-5', 'trail-0', 'trail-1', 'trail-2', 'proof-0', 'proof-1', 'play-1', 'play-2', 'play-3', 'play-4', 'play-5']);
const KEY = /^(leaftin|room,?|live|space|pdf,?|epub|mp3|gate\.?|phone\.|price\.|publish\.|naira|dollars|authors|studio,?|format\.?)$/i;
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const s = tl.sents.find((x) => t >= x.start && t < x.start + x.dur + 0.15);
  if (!s || !SHOW.has(`${s.scene}-${s.i}`)) return null;
  const words = s.cap.split(' ');
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; ) {
    const n = words.length - i <= 4 ? words.length - i : 3;
    chunks.push(words.slice(i, i + n));
    i += n;
  }
  const total = s.cap.length;
  const p = (t - s.start) / s.dur;
  let acc = 0, ci = 0, cs = 0;
  for (let i = 0; i < chunks.length; i++) {
    if (p >= acc / total) { ci = i; cs = acc; }
    acc += chunks[i].join(' ').length + 1;
  }
  const startT = s.start + (cs / total) * s.dur;
  const k = interpolate(t - startT, [0, 0.14], [0, 1], clamp);
  return (
    <>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1440, height: 320, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,0.55) 40%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0))', opacity: k}} />
    <div style={{position: 'absolute', left: 50, right: 50, top: 1540, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 18px', opacity: k, transform: `translateY(${(1 - k) * 18}px)`, filter: `blur(${(1 - k) * 6}px)`}}>
      {chunks[ci].map((w, i) => (
        <span key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: 70, lineHeight: 1.12, color: KEY.test(w) ? C.mint : '#fff', textShadow: '0 4px 18px rgba(0,0,0,0.95), 0 0 2px #000'}}>{w}</span>
      ))}
    </div>
    </>
  );
};

/* ================= MAIN ================= */
export const Video: React.FC = () => {
  const T = F(tl.total);
  const tEnd = A('reveal', 0) - 14;
  const gEnd = A('trail', 0) - 12;
  const rEnd = A('proof', 0) - 4;
  const seg: [string, number, number][] = [
    ['hook', 0, S0('gate')], ['gate', S0('gate'), gEnd], ['trail', gEnd, tEnd], ['reveal', tEnd, rEnd], ['proof', rEnd, S0('play')], ['play', S0('play'), S0('finale')], ['finale', S0('finale'), T],
  ];
  const comp = (n: string, o: number, e: number) => {
    switch (n) {
      case 'hook': return <Hook o={o} />;
      case 'gate': return <GateScene o={o} />;
      case 'trail': return <Trail o={o} end={e} />;
      case 'reveal': return <Reveal o={o} end={e} />;
      case 'proof': return <Proof o={o} />;
      case 'play': return <Playbook o={o} />;
      default: return <Finale o={o} end={e} />;
    }
  };
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {seg.map(([n, a, b]) => (
        <Sequence key={n} from={a} durationInFrames={b - a}>{comp(n, a, b)}</Sequence>
      ))}
      <Captions />
      {['authors-studio.png','publications.png','rooms-meet-inside-story.png','rooms-live-conversations.png'].map((x) => <Img key={x} src={staticFile(x)} style={{position: 'absolute', left: 0, top: 0, width: 4, height: 9, opacity: 0.01}} />)}
      <FilmLook />
    </AbsoluteFill>
  );
};
