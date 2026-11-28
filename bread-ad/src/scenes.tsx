import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame as useRealFrame} from 'remotion';
import {BEAT, BODY, C, HEAD, SPEED} from './theme';

// effective clock: real frames / SPEED (see theme.ts)
const useCurrentFrame = () => useRealFrame() / SPEED;
// a beat expressed on the effective clock
const EB = BEAT / SPEED;
import {expoIn, expoOut, Flash, Grid, Icon, inOut, io, Rings, shake, Shards, Slam, snap, SpeedLines, Ticks} from './fx';

// ---------- brand pieces (always the site's own SVG / pixels) ----------
const ICON_AR = 147 / 120; // app-icon-big.svg
const WORD_AR = 90 / 22; // app-logo.svg
const BreadIcon: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => (
  <Img src={staticFile('brand/app-icon-big.svg')} style={{width: w, height: w / ICON_AR, display: 'block', ...style}} />
);
const Wordmark: React.FC<{w: number; style?: React.CSSProperties}> = ({w, style}) => (
  <Img src={staticFile('brand/app-logo.svg')} style={{width: w, height: w / WORD_AR, display: 'block', ...style}} />
);
const Pair: React.FC<{name: string; w: number; style?: React.CSSProperties}> = ({name, w, style}) => (
  <Img src={staticFile(`brand/${name}.svg`)} style={{width: w, display: 'block', ...style}} />
);

const head = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em', color, ...extra,
});
const body = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: BODY, fontWeight: 400, fontSize: size, lineHeight: 1.3, color, ...extra,
});
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const centerAt = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'});

// soft brand glow blob
const Glow: React.FC<{x: number; y: number; r: number; color: string; o?: number}> = ({x, y, r, color, o = 0.55}) => (
  <div style={abs(x - r, y - r, {width: r * 2, height: r * 2, borderRadius: '50%', background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, opacity: o})} />
);

// line mask reveal
const Rise: React.FC<{f: number; at: number; children: React.ReactNode; h: number; style?: React.CSSProperties}> = ({f, at, children, h, style}) => {
  const s = snap(f, at, 420, 26);
  return (
    <div style={{overflow: 'hidden', height: h * 1.06, ...style}}>
      <div style={{transform: `translateY(${f < at ? h * 1.2 : (1 - s) * h * 1.1}px)`}}>{children}</div>
    </div>
  );
};

// bread "crumbs": small slices/squares bursting
const Crumbs: React.FC<{f: number; start: number; x: number; y: number; n?: number; seed?: string; spread?: number; life?: number; colors?: string[]}> = ({
  f, start, x, y, n = 18, seed = 'cr', spread = 520, life = 18, colors = [C.amber, C.mint, C.purple, C.white],
}) => <Shards f={f} start={start} x={x} y={y} colors={colors} count={n} seed={seed} spread={spread} life={life} />;

// ============ 01 | 0.0–1.5  WHAT ARE YOU SWAPPING? ============
export const Cut01: React.FC = () => {
  const f = useCurrentFrame();
  const words = ['WHAT', 'ARE', 'YOU', 'SWAPPING?'];
  const hits = [0, 1, 2, 3].map((b) => b * EB);
  const sizes = [250, 250, 250, 168];
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.22} step={54} offset={-f * 3} />
      <Glow x={540} y={900} r={700} color={C.purple} o={0.35 + 0.2 * io(f, 3 * EB, 3 * EB + 8)} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, hits, 24)}}>
        {words.map((w, i) => (
          <div key={w} style={{position: 'absolute', left: 90, top: 380 + i * 250, width: 900}}>
            <Slam f={f} at={hits[i]} from={2.6}>
              <div style={head(sizes[i], i === 3 ? C.amber : C.white, {transformOrigin: 'left'})}>{w}</div>
            </Slam>
          </div>
        ))}
        <div style={abs(90, 1390, {width: 900, height: 12, background: C.purple, transformOrigin: 'left', transform: `scaleX(${io(f, 3 * EB, 3 * EB + 10)})`})} />
      </div>
      {f >= 2 && <Ticks x={60} y={300} w={960} h={1240} color={C.purple} len={48} flicker={f < 3 * EB ? 0.5 : 0} f={f} />}
      <Flash f={f} at={3 * EB} len={3} color={C.purple} peak={0.6} />
    </AbsoluteFill>
  );
};

// ============ 02 | 1.5–2.5  Cash | Airtime | Crypto ============
export const Cut02: React.FC = () => {
  const f = useCurrentFrame();
  const tabs = ['Cash', 'Airtime', 'Crypto'];
  const sel = interpolate(f, [EB - 3, EB + 2, 2 * EB - 3, 2 * EB + 2], [0, 1, 1, 2], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  const box = snap(f, 0, 360, 20);
  const pairs = ['st-fiat-fiat', 'st-crypto-airtime', 'st-crypto-cyypto'];
  const cur = Math.round(sel);
  return (
    <AbsoluteFill style={{background: C.purple, overflow: 'hidden'}}>
      <Grid color={C.white} opacity={0.08} step={54} />
      <Rings cx={540} cy={1080} radii={[300, 420, 560]} color={C.white} width={2} opacity={0.18} progress={io(f, 0, 14)} />
      <div style={centerAt(540, 620)}>
        <div style={{transform: `scale(${0.6 + 0.4 * box})`, width: 870, height: 170, borderRadius: 85, background: C.white, position: 'relative',
          boxShadow: '0 30px 80px rgba(29,0,54,0.35)'}}>
          <div style={abs(14 + sel * 280.6, 14, {width: 276, height: 142, borderRadius: 71, background: C.deep})} />
          {tabs.map((t, i) => (
            <div key={t} style={abs(14 + i * 280.6, 14, {width: 276, height: 142, display: 'grid', placeItems: 'center',
              ...head(62, Math.abs(sel - i) < 0.5 ? C.white : C.deep, {fontWeight: 600, letterSpacing: '-0.02em'})})}>{t}</div>
          ))}
        </div>
      </div>
      <div style={centerAt(540, 1110)}>
        <div key={cur} style={{transform: `scale(${snap(f, [0, EB, 2 * EB][cur], 480, 16)}) rotate(${(1 - snap(f, [0, EB, 2 * EB][cur], 480, 16)) * -25}deg)`}}>
          <Pair name={pairs[cur]} w={560} />
        </div>
      </div>
      <Crumbs f={f} start={EB} x={540} y={1110} n={12} seed="c2a" spread={480} life={10} />
      <Crumbs f={f} start={2 * EB} x={540} y={1110} n={14} seed="c2b" spread={560} life={10} />
    </AbsoluteFill>
  );
};

// ============ 03 | 2.5–5.0  The founder ============
export const Cut03: React.FC = () => {
  const f = useCurrentFrame();
  const quote = ['Bread', 'is', 'an', 'off-ramp', 'solution', 'that', 'enables', 'seamless', 'swapping', 'of', 'crypto', 'to', 'fiat.'];
  const key = new Set(['off-ramp', 'seamless', 'crypto', 'fiat.']);
  const ring = io(f, 0, 14, 0, 1, inOut);
  const av = snap(f, 2, 300, 18);
  const pan = interpolate(f, [0, 8 * EB], [0, -50]);
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.14} step={54} />
      <Glow x={300} y={560} r={520} color={C.purple} o={0.5} />
      <div style={{position: 'absolute', inset: 0, transform: `translateY(${pan}px)`}}>
        {/* avatar in an orbit ring */}
        <div style={centerAt(300, 560)}>
          <div style={{width: 300, height: 300, borderRadius: '50%', overflow: 'hidden', transform: `scale(${av})`, border: `8px solid ${C.white}`}}>
            <Img src={staticFile('brand/avatar_sirmapy.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          </div>
        </div>
        <Rings cx={300} cy={560} radii={[178]} color={C.amber} width={6} progress={ring} />
        <Rings cx={300} cy={560} radii={[205]} color={C.purple} width={2} progress={ring} opacity={0.8} />
        <div style={abs(500, 445)}>
          <Rise f={f} at={8} h={80}><div style={head(84, C.white)}>Sir Mapy</div></Rise>
          <Rise f={f} at={11} h={44}><div style={{...body(38, C.amber), fontWeight: 500}}>Founder, SMC DAO</div></Rise>
          <Rise f={f} at={13} h={40}><div style={body(32, C.lilac, {opacity: 0.7})}>@sirmapy</div></Rise>
        </div>
        {/* big quote mark */}
        <div style={abs(80, 760, {...head(260, C.purple), opacity: io(f, 10, 16), transform: `translateY(${io(f, 10, 18, 40, 0)}px)`})}>“</div>
        {/* kinetic quote: each word pops on in reading order */}
        <div style={{position: 'absolute', left: 90, top: 930, width: 900, display: 'flex', flexWrap: 'wrap', columnGap: 22, rowGap: 4}}>
          {quote.map((w, i) => {
            const at = 16 + i * 2.6;
            const s = snap(f, at, 420, 24);
            const hot = key.has(w);
            return (
              <div key={i} style={{overflow: 'hidden', height: 98}}>
                <div style={{...head(86, hot ? C.amber : C.white, {fontWeight: hot ? 800 : 600}), transform: `translateY(${f < at ? 110 : (1 - s) * 100}px)`}}>{w}</div>
              </div>
            );
          })}
        </div>
        <div style={abs(90, 1500, {width: 120, height: 8, background: C.amber, transformOrigin: 'left', transform: `scaleX(${io(f, 52, 60)})`})} />
      </div>
    </AbsoluteFill>
  );
};

// ============ 04 | 5.0–6.5  A new chapter: Bread Africa -> Swap with Bread ============
export const Cut04: React.FC = () => {
  const f = useCurrentFrame();
  const strike = io(f, 8, 14, 0, 1, expoOut);
  const oldOut = io(f, 16, 21, 0, 1, expoIn);
  const neu = snap(f, 20, 360, 18);
  return (
    <AbsoluteFill style={{background: C.lilac, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.1} step={54} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, [14, 20], 16)}}>
        <div style={abs(90, 330)}>
          <Rise f={f} at={0} h={60}><div style={{...body(50, C.purple), fontWeight: 500}}>As part of this new chapter</div></Rise>
        </div>
        {/* old name */}
        <div style={{...centerAt(540, 820), opacity: 1 - oldOut}}>
          <div style={{transform: `translateY(${-oldOut * 160}px) scale(${1 - oldOut * 0.3})`, position: 'relative', whiteSpace: 'nowrap'}}>
            <div style={head(150, C.deep, {opacity: 0.85})}>Bread Africa</div>
            <div style={abs(-20, 70, {width: 'calc(100% + 40px)', height: 16, background: C.amber, transformOrigin: 'left', transform: `scaleX(${strike}) rotate(-4deg)`})} />
          </div>
        </div>
        {/* new name */}
        {f >= 20 && (
          <div style={centerAt(540, 1010)}>
            <div style={{transform: `scale(${2 - neu}) translateY(${(1 - neu) * 80}px)`, textAlign: 'center'}}>
              <div style={head(140, C.purple, {whiteSpace: 'nowrap'})}>Swap with</div>
              <div style={{display: 'flex', justifyContent: 'center', marginTop: 26}}><Wordmark w={640} /></div>
            </div>
          </div>
        )}
      </div>
      <Crumbs f={f} start={20} x={540} y={1010} n={22} seed="c4" spread={700} life={14} />
      {f >= 20 && <Rings cx={540} cy={1010} radii={[260 + 520 * io(f, 20, 34)]} color={C.purple} width={12 * (1 - io(f, 20, 34))} />}
    </AbsoluteFill>
  );
};

// ============ 05/06/07  swap types ============
const SwapType: React.FC<{title: string[]; sub: string; pair: string; bg: string; fg: string; accent: string; len: number; flip?: boolean}> = ({
  title, sub, pair, bg, fg, accent, len, flip,
}) => {
  const f = useCurrentFrame();
  const p = snap(f, 3, 420, 15);
  const orbit = io(f, 4, len, 0, 1, inOut);
  const cy = 1180;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <Grid color={fg} opacity={0.08} step={54} />
      <Glow x={540} y={cy} r={560} color={accent} o={0.35} />
      <div style={abs(90, 270, {width: 900})}>
        {title.map((t, i) => (
          <Rise key={i} f={f} at={i * 3} h={150}><div style={head(158, i === title.length - 1 ? accent : fg)}>{t}</div></Rise>
        ))}
        <div style={{marginTop: 30, maxWidth: 860, ...body(50, fg, {opacity: io(f, 8, 14) * 0.9, transform: `translateY(${io(f, 8, 14, 20, 0)}px)`})}}>{sub}</div>
      </div>
      {/* swap arrows orbiting the coin pair */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[0, 180].map((a0) => {
          const a = ((a0 + orbit * 200 * (flip ? -1 : 1)) * Math.PI) / 180;
          const r = 340;
          const x = 540 + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.55;
          return (
            <g key={a0} opacity={io(f, 4, 8)}>
              <path d={`M ${540 + Math.cos(a - 0.9) * r} ${cy + Math.sin(a - 0.9) * r * 0.55} A ${r} ${r * 0.55} 0 0 1 ${x} ${y}`} fill="none" stroke={accent} strokeWidth={10} strokeLinecap="round" />
              <circle cx={x} cy={y} r={16} fill={accent} />
            </g>
          );
        })}
      </svg>
      <div style={centerAt(540, cy)}>
        <div style={{transform: `scale(${p}) rotate(${(1 - p) * 30}deg)`}}><Pair name={pair} w={600} /></div>
      </div>
      <Crumbs f={f} start={4} x={540} y={cy} n={14} seed={pair} spread={520} life={12} />
    </AbsoluteFill>
  );
};
export const Cut05: React.FC = () => (
  <SwapType title={['CRYPTO', 'TO CASH']} sub="Transfer your crypto and get cash in your bank account" pair="st-crypto-fiat" bg={C.white} fg={C.deep} accent={C.purple} len={5 * EB} />
);
export const Cut06: React.FC = () => (
  <SwapType title={['CRYPTO', 'TO AIRTIME']} sub="Top up airtime with the crypto in your wallet" pair="st-crypto-airtime" bg={C.purple} fg={C.white} accent={C.amber} len={5 * EB} flip />
);
export const Cut07: React.FC = () => (
  <SwapType title={['CRYPTO', 'TO CRYPTO']} sub="Swap tokens across chains in a few seconds" pair="st-crypto-cyypto" bg={C.deep} fg={C.white} accent={C.mint} len={5 * EB} />
);

// ============ 08 | 10.0–12.5  the real flow, in a phone ============
export const Cut08: React.FC = () => {
  const f = useCurrentFrame();
  const steps = [
    {img: 's1', t: "Choose What You're Sending"},
    {img: 's3', t: 'Review Your Quote'},
    {img: 's4', t: 'Make Your Payment'},
    {img: 's5', t: 'Transaction Processing'},
  ];
  const starts = [0, 3, 6, 9].map((b) => b * EB);
  const idx = starts.filter((s) => f >= s).length - 1;
  const lf = f - starts[idx];
  const ph = snap(f, 0, 300, 22);
  const sw = 560, sh = sw * (1360 / 712);
  const px = 540 - sw / 2, py = 470;
  return (
    <AbsoluteFill style={{background: C.purple, overflow: 'hidden'}}>
      <Grid color={C.white} opacity={0.08} step={54} />
      <Glow x={540} y={1000} r={620} color={C.white} o={0.18} />
      {/* step header */}
      <div style={abs(90, 270, {width: 900, display: 'flex', alignItems: 'baseline', gap: 22})}>
        <div key={`n${idx}`} style={head(110, C.amber, {transform: `translateY(${(1 - snap(f, starts[idx], 420, 22)) * 60}px)`})}>{`0${idx + 1}`}</div>
        <div style={{overflow: 'hidden', height: 130, display: 'flex', alignItems: 'flex-end'}}>
          <div key={`t${idx}`} style={head(56, C.white, {fontWeight: 600, lineHeight: 1.05, maxWidth: 620, transform: `translateY(${(1 - snap(f, starts[idx] + 1, 420, 24)) * 130}px)`})}>{steps[idx].t}</div>
        </div>
      </div>
      {/* progress dots like the site's tour */}
      <div style={abs(90, 420, {display: 'flex', gap: 12})}>
        {steps.map((_, i) => <div key={i} style={{width: i === idx ? 56 : 16, height: 16, borderRadius: 8, background: i <= idx ? C.white : 'rgba(255,255,255,0.35)'}} />)}
      </div>
      {/* phone */}
      <div style={{position: 'absolute', left: px - 18, top: py - 18 + (1 - ph) * 900, width: sw + 36, height: sh + 36, borderRadius: 74, background: C.deep,
        boxShadow: '0 50px 120px rgba(29,0,54,0.55)', transform: `rotate(${(1 - ph) * 8}deg)`}}>
        <div style={{position: 'absolute', left: 18, top: 18, width: sw, height: sh, borderRadius: 58, overflow: 'hidden', background: C.white}}>
          {steps.map((s, i) => {
            if (i !== idx && i !== idx - 1) return null;
            const slide = i === idx ? (idx === 0 ? 0 : io(lf, 0, 7, 1, 0, expoOut)) : io(lf, 0, 7, 0, -0.35, expoOut);
            return <Img key={s.img} src={staticFile(`screens/${s.img}.png`)} style={{position: 'absolute', left: slide * sw, top: 0, width: sw, height: sh}} />;
          })}
        </div>
      </div>
      {/* tap ripple on the primary button at each step change */}
      {idx > 0 && lf < 10 && (
        <div style={centerAt(540, py + sh * 0.43)}>
          <div style={{width: 60 + lf * 22, height: 60 + lf * 22, borderRadius: '50%', border: `6px solid ${C.amber}`, opacity: 1 - lf / 10}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============ 09 | 12.5–14.0  no sign-ups barrage ============
export const Cut09: React.FC = () => {
  const f = useCurrentFrame();
  const words = [
    {t: ['NO', 'SIGN-UPS.'], at: 0, bg: C.deep, fg: C.white, acc: C.amber},
    {t: ['NO', 'KYC.'], at: 2 * EB, bg: C.purple, fg: C.white, acc: C.amber},
    {t: ['NO WALLET', 'CONNECTIONS.'], at: 4 * EB, bg: C.amber, fg: C.deep, acc: C.purple},
    {t: ['WEB', '-BASED.'], at: 6 * EB, bg: C.white, fg: C.deep, acc: C.purple},
  ];
  const cur = [...words].reverse().find((w) => f >= w.at)!;
  const lf = f - cur.at;
  return (
    <AbsoluteFill style={{background: cur.bg, overflow: 'hidden'}}>
      <Grid color={cur.fg} opacity={0.07} step={54} />
      <SpeedLines f={f} color={cur.acc} opacity={0.2} count={16} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, words.map((w) => w.at), 26, 6)}}>
        <div style={{position: 'absolute', left: 90, top: 640, width: 900}}>
          {cur.t.map((line, i) => (
            <Slam key={cur.at + i} f={lf} at={i * 3} from={1.8}>
              <div style={head(cur.t[1].length > 9 ? 120 : cur.t[1] === 'KYC.' ? 300 : 190, i === 1 ? cur.acc : cur.fg, {transformOrigin: 'left', whiteSpace: 'nowrap'})}>{line}</div>
            </Slam>
          ))}
        </div>
        <div style={abs(90, cur.t[1] === 'KYC.' ? 1205 : 1130, {width: 900, height: 10, background: cur.acc, transformOrigin: 'left', transform: `scaleX(${io(lf, 2, 9)})`})} />
      </div>
      <Flash f={f} at={2 * EB} len={3} color={C.white} peak={0.7} />
      <Flash f={f} at={6 * EB} len={3} color={C.white} peak={0.6} />
    </AbsoluteFill>
  );
};

// ============ 10 | 14.0–15.0  Payment Received ============
export const Cut10: React.FC = () => {
  const f = useCurrentFrame();
  const disc = snap(f, 0, 420, 16);
  const tick = io(f, 5, 12, 0, 1, inOut);
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.08} step={54} />
      <Rings cx={540} cy={960} radii={[300, 380, 470]} color={C.purple} width={2} opacity={0.2} progress={io(f, 0, 12)} />
      <div style={centerAt(540, 960)}>
        <div style={{width: 400, height: 400, borderRadius: '50%', background: C.mint, display: 'grid', placeItems: 'center', transform: `scale(${disc})`,
          boxShadow: `0 0 0 22px ${C.white}, 0 0 0 30px ${C.mint}33`}}>
          <Icon name="tick" size={240} color={C.white} p={tick} width={12} />
        </div>
      </div>
      <div style={centerAt(540, 1330)}>
        <div style={{opacity: io(f, 6, 11), transform: `translateY(${io(f, 6, 12, 30, 0)}px)`, padding: '22px 44px', borderRadius: 60, background: C.lilac,
          display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap'}}>
          <div style={{width: 22, height: 22, borderRadius: 11, background: C.purple}} />
          <div style={head(58, C.purple, {fontWeight: 600, letterSpacing: '-0.02em'})}>Payment Received</div>
        </div>
      </div>
      {f >= 8 && <Rings cx={540} cy={960} radii={[200 + 400 * io(f, 8, 22)]} color={C.mint} width={14 * (1 - io(f, 8, 22))} />}
      <Crumbs f={f} start={8} x={540} y={960} n={18} seed="c10" spread={560} life={14} colors={[C.mint, C.purple, C.amber]} />
    </AbsoluteFill>
  );
};

// ============ 11 | 15.0–17.0  Hero: the stack rises ============
export const Cut11: React.FC = () => {
  const f = useCurrentFrame();
  const iw = 520, ih = iw / ICON_AR;
  const cx = 540, cy = 860;
  // three slices drop in one per beat (bands of the real icon)
  const bands = [[0.62, 1], [0.31, 0.69], [0, 0.38]]; // bottom, middle, top (overlapping so edges never gap)
  const drops = [0, 1, 2].map((b) => b * EB);
  const blast = io(f, 2 * EB, 2 * EB + 36, 0, 1, expoOut);
  const lines = ['SWAP', 'WITH', 'BREAD'];
  return (
    <AbsoluteFill style={{background: C.deep, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.16} step={54} />
      <Glow x={cx} y={cy} r={300 + 500 * blast} color={C.purple} o={0.7} />
      {Array.from({length: 6}).map((_, i) => (
        <Rings key={i} cx={cx} cy={cy} radii={[240 + i * 90 + blast * (200 + i * 110)]} color={i % 2 ? C.white : C.amber}
          width={i % 2 ? 2 : 6} opacity={(1 - blast * 0.6) * (i % 2 ? 0.3 : 0.8)} progress={io(f, 12 + i, 22 + i)} />
      ))}
      <div style={{position: 'absolute', left: cx - iw / 2, top: cy - ih / 2, width: iw, height: ih, transform: shake(f, drops, 14, 5)}}>
        {bands.map(([a, b], i) => {
          const s = snap(f, drops[i], 360, 15);
          return (
            <div key={i} style={{position: 'absolute', inset: 0, clipPath: `inset(${a * 100}% 0 ${(1 - b) * 100}% 0)`,
              transform: `translateY(${f < drops[i] ? -2000 : (1 - s) * -700}px)`}}>
              <BreadIcon w={iw} />
            </div>
          );
        })}
      </div>
      <div style={abs(0, 1200, {width: 1080, textAlign: 'center'})}>
        {lines.map((l, i) => (
          <Rise key={l} f={f} at={2 * EB + 4 + i * 4} h={120} style={{display: 'flex', justifyContent: 'center'}}>
            <div style={head(132, i === 2 ? C.amber : C.white, {letterSpacing: '0.02em'})}>{l}</div>
          </Rise>
        ))}
      </div>
      <Crumbs f={f} start={2 * EB} x={cx} y={cy} n={30} seed="c11" spread={800} life={24} />
      <SpeedLines f={f} color={C.purple} vertical opacity={io(f, 0, 14, 0.5, 0)} count={18} dir={1} />
    </AbsoluteFill>
  );
};

// ============ 12 | 17.0–20.0  End card (still from 18.1 s) ============
export const Cut12: React.FC = () => {
  const f = useCurrentFrame();
  const enter = (a: number, b: number, dy = 40): React.CSSProperties => ({opacity: io(f, a, b), transform: `translateY(${io(f, a, b, dy, 0)}px)`});
  const pulse = io(f, 16, 26, 0, 1, inOut);
  const pulseOn = f >= 16 && f < 26;
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.06} step={54} />
      <Glow x={540} y={560} r={520} color={C.lilac} o={1} />
      <div style={{...centerAt(540, 560)}}>
        <div style={{opacity: io(f, 0, 5), transform: `scale(${io(f, 0, 12, 1.3, 1)})`}}><BreadIcon w={300} /></div>
      </div>
      <div style={{position: 'absolute', top: 790, width: 1080, display: 'flex', justifyContent: 'center', ...enter(3, 12)}}>
        <Wordmark w={560} />
      </div>
      <div style={{position: 'absolute', top: 975, left: 120, width: 840, textAlign: 'center', ...enter(5, 13)}}>
        <div style={head(64, C.deep, {fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em'})}>Transfer any Crypto to your bank account in seconds.</div>
      </div>
      <div style={{position: 'absolute', top: 1205, left: 190, width: 700, height: 132, borderRadius: 66, background: C.purple, display: 'grid', placeItems: 'center',
        overflow: 'hidden', boxShadow: '0 24px 60px rgba(115,54,255,0.35)', ...enter(7, 14)}}>
        <div style={head(52, C.white, {fontWeight: 600, letterSpacing: '-0.01em'})}>Start Swapping</div>
        {pulseOn && <div style={abs(-260 + 1200 * pulse, 0, {width: 160, height: 132, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)', transform: 'skewX(-20deg)'})} />}
      </div>
      <div style={{position: 'absolute', top: 1380, width: 1080, textAlign: 'center', ...enter(9, 15, 20)}}>
        <div style={{...body(42, C.purple), fontWeight: 500}}>swapwithbread.com</div>
      </div>
      <div style={{position: 'absolute', top: 1448, width: 1080, textAlign: 'center', ...enter(9, 15, 0)}}>
        <div style={body(30, C.grey)}>@SwapwithBread</div>
      </div>
      {pulseOn && <Rings cx={540} cy={560} radii={[180 + 480 * pulse]} color={C.purple} width={10 * (1 - pulse)} />}
    </AbsoluteFill>
  );
};

// ============ 13 | 20.93–23.0  Credit: Stephen Wisdom ============
export const Cut13: React.FC = () => {
  const f = useCurrentFrame();
  const ring = io(f, 0, 14, 0, 1, inOut);
  const ph = snap(f, 2, 300, 20);
  const fade = io(f, 5 * EB - 10, 5 * EB - 1, 0, 1, expoIn); // ends on black
  const nameLetters = 'STEPHEN WISDOM'.split('');
  return (
    <AbsoluteFill style={{background: '#0B0716', overflow: 'hidden'}}>
      <Grid color={C.purple} opacity={0.1} step={54} />
      <Glow x={540} y={820} r={560} color={C.purple} o={0.45} />
      <Glow x={540} y={820} r={300} color="#22E3D8" o={0.12} />
      <Rings cx={540} cy={820} radii={[222]} color={C.purple} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={centerAt(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(f, 2, 7),
          boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(115,54,255,0.5)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400, display: 'block'}} />
        </div>
      </div>
      <div style={abs(0, 1135, {width: 1080, display: 'flex', justifyContent: 'center'})}>
        {nameLetters.map((ch, i) => {
          const at = 8 + i * 0.9;
          const s = snap(f, at, 420, 26);
          return (
            <div key={i} style={{overflow: 'hidden', height: 100}}>
              <div style={head(88, C.white, {letterSpacing: '0.06em', whiteSpace: 'pre', transform: `translateY(${f < at ? 110 : (1 - s) * 100}px)`})}>{ch}</div>
            </div>
          );
        })}
      </div>
      <div style={abs(390, 1262, {width: 300, height: 4, background: C.purple, transformOrigin: 'center', transform: `scaleX(${io(f, 16, 26)})`})} />
      <div style={{position: 'absolute', top: 1295, width: 1080, textAlign: 'center', opacity: io(f, 20, 28), transform: `translateY(${io(f, 20, 28, 20, 0)}px)`}}>
        <div style={{...body(40, '#CFC6E6'), fontWeight: 500, letterSpacing: '0.16em'}}>FULL STACK DIGITAL CREATIVE</div>
      </div>
      <AbsoluteFill style={{background: '#000', opacity: fade}} />
    </AbsoluteFill>
  );
};
