import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, INTER, LOGO_AR, POPPINS, SERIF} from './theme';
import {
  expoIn, expoOut, Feathers, Flash, Grid, Icon, inOut, io, Logo, Rings, shake, Shards, Slam, snap, SpeedLines, Ticks,
} from './fx';

const head = (size: number, color: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  fontFamily: POPPINS, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.02em', color, ...extra,
});
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const centerAt = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)'});

// Headline block: lines slam in one after another, left aligned inside the safe area.
const Headline: React.FC<{f: number; lines: string[]; at: number; step?: number; size: number; color: string; top: number; align?: 'left' | 'center'}> = ({
  f, lines, at, step = 3, size, color, top, align = 'left',
}) => (
  <div style={{position: 'absolute', top, left: 90, right: 120, textAlign: align}}>
    {lines.map((l, i) => {
      const s = snap(f, at + i * step, 420, 24);
      if (f < at + i * step) return <div key={i} style={{...head(size, color), opacity: 0}}>{l}</div>;
      return (
        <div key={i} style={{overflow: 'hidden', paddingBottom: 6}}>
          <div style={{...head(size, color), transform: `translateY(${(1 - s) * size * 1.1}px)`, transformOrigin: align === 'left' ? 'left' : 'center'}}>{l}</div>
        </div>
      );
    })}
  </div>
);

// ============ 01 | 0.00–1.00 ============
export const Cut01: React.FC = () => {
  const f = useCurrentFrame();
  const sq = snap(f, 0, 420, 18);
  const hits = [0, 9, 15, 21];
  const letters = ['M', 'F', 'B'];
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.1} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, hits, 26)}}>
        <div style={{position: 'absolute', left: 150, top: 540, width: 780, height: 780, background: C.green,
          transform: `scale(${2.6 - 1.6 * sq}) rotate(${(1 - sq) * -9}deg)`}}>
          <Grid color={C.cream} opacity={0.07} step={52} />
        </div>
        {/* gold bars */}
        <div style={abs(0, 470, {width: 1080, height: 30, background: C.gold, transformOrigin: 'left', transform: `scaleX(${io(f, 3, 10)})`})} />
        <div style={abs(0, 1360, {width: 1080, height: 30, background: C.gold, transformOrigin: 'right', transform: `scaleX(${io(f, 6, 13)})`})} />
        <div style={abs(0, 512, {width: 1080, height: 6, background: C.plum, transformOrigin: 'right', transform: `scaleX(${io(f, 5, 12)})`})} />
        <div style={abs(0, 1338, {width: 1080, height: 6, background: C.plum, transformOrigin: 'left', transform: `scaleX(${io(f, 8, 15)})`})} />
        {f >= 2 && <Ticks x={180} y={570} w={720} h={720} color={C.gold} flicker={f < 18 ? 0.45 : 0} f={f} />}
        {letters.map((L, i) => (
          <div key={L} style={centerAt(300 + i * 240, 930)}>
            <Slam f={f} at={9 + i * 6} from={3.2}>
              <div style={{fontFamily: POPPINS, fontWeight: 900, fontSize: 300, lineHeight: 1, color: L === 'B' ? C.gold : C.cream}}>{L}</div>
            </Slam>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ============ 02 | 1.00–2.00 ============
export const Cut02: React.FC = () => {
  const f = useCurrentFrame();
  const cx = 540, cy = 930, R = 300;
  const bx = io(f, 0, 7, 780, cx, inOut);
  const ring = io(f, 0, 7);
  const stampIn = f >= 8;
  const push = io(f, 8, 22, 1900, 2400, inOut);
  const split = f >= 19 && f < 23 ? 26 * (1 - (f - 19) / 4) : 0;
  const gone = f >= 22;
  const stamp = (color: string | null, dx: number) => (
    <div style={{position: 'absolute', left: cx - R + dx, top: cy - R, width: R * 2, height: R * 2, borderRadius: '50%', overflow: 'hidden',
      background: color ?? C.cream, transform: `scale(${stampIn ? 1 + 0.12 * (1 - snap(f, 8, 400, 18)) : 1})`, mixBlendMode: color ? 'multiply' : 'normal', opacity: color ? 0.9 : 1}}>
      {!color && (
        <div style={{position: 'absolute', left: R - push * 0.4, top: R - (push / LOGO_AR) * 0.5}}>
          <Logo width={push} />
        </div>
      )}
    </div>
  );
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <Grid color={C.cream} opacity={0.07} step={52} />
      <Rings cx={cx} cy={cy} radii={[380, 470, 600]} color={C.gold} width={2} progress={io(f, 2, 14)} opacity={gone ? 0 : 0.45} />
      {!gone && (
        <>
          {/* seal ticks */}
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, transform: `rotate(${f * 1.5}deg)`, transformOrigin: `${cx}px ${cy}px`}}>
            {Array.from({length: 72}).map((_, i) => {
              const a = (i / 72) * Math.PI * 2;
              const show = i / 72 < ring;
              const r1 = R + 26, r2 = R + (i % 6 === 0 ? 64 : 42);
              return show ? <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * r2} y2={cy + Math.sin(a) * r2} stroke={C.gold} strokeWidth={i % 6 === 0 ? 6 : 3} /> : null;
            })}
          </svg>
          {stampIn && split > 0 && stamp(C.plum, -split)}
          {stampIn && split > 0 && stamp(C.gold, split)}
          {stampIn && stamp(null, 0)}
          <Rings cx={cx} cy={cy} radii={[R]} color={C.gold} width={18} progress={ring} />
          <Rings cx={cx} cy={cy} radii={[R - 22]} color={C.gold} width={3} progress={ring} opacity={stampIn ? 1 : 0} />
          {!stampIn && (
            <div style={centerAt(bx, cy)}>
              <div style={{fontFamily: POPPINS, fontWeight: 900, fontSize: 300, lineHeight: 1, color: C.gold, transform: `scale(${io(f, 0, 7, 1, 1.25)})`}}>B</div>
            </div>
          )}
        </>
      )}
      <Shards f={f} start={22} x={cx} y={cy} colors={[C.gold, C.cream, '#0B6A66', C.gold]} count={46} spread={980} life={8} />
      <Feathers f={f} start={22} x={cx} y={cy} count={14} spread={700} life={8} seed="c2" />
      <Flash f={f} at={20} len={3} color={C.cream} peak={0.75} />
    </AbsoluteFill>
  );
};

// ============ 03 | 2.00–3.10 ============
export const Cut03: React.FC = () => {
  const f = useCurrentFrame();
  const word = 'PHOENIX';
  const letterX = (i: number) => 540 + (i - 3) * 122; // approx letter centres
  const lx = interpolate(f, [5, 10, 26], [-360, 80, 760], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  const whip = io(f, 27, 33, 0, -1400, expoIn);
  const blur = io(f, 27, 31, 0, 22, expoIn);
  const lw = 250, lh = lw / LOGO_AR;
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${whip}px)`, filter: `blur(${blur}px)`}}>
        <Grid color={C.cream} opacity={0.07} step={60} offset={f * 2} />
        <Rings cx={540} cy={900} radii={[520, 640]} color={C.cream} width={1.5} opacity={0.12} progress={io(f, 0, 20)} />
        {/* PHOENIX */}
        <div style={{position: 'absolute', top: 760, left: 0, width: 1080, display: 'flex', justifyContent: 'center'}}>
          {word.split('').map((ch, i) => {
            const s = snap(f, i, 380, 22);
            return (
              <div key={i} style={{overflow: 'hidden', height: 215, marginTop: 25}}>
                <div style={{fontFamily: SERIF, fontWeight: 600, fontSize: 166, lineHeight: 1.1, color: C.cream, letterSpacing: '0.03em',
                  transform: `translateY(${(1 - s) * 240}px)`}}>{ch}</div>
              </div>
            );
          })}
        </div>
        {/* baseline */}
        <div style={abs(70, 1012, {width: 940, height: 4, background: C.gold, transformOrigin: 'left', transform: `scaleX(${io(f, 2, 12)})`})} />
        <div style={abs(70, 1024, {width: 940, height: 1.5, background: C.cream, opacity: 0.5, transformOrigin: 'right', transform: `scaleX(${io(f, 4, 14)})`})} />
        {/* gold trails */}
        {[5, 4, 3, 2, 1].map((k) => (
          <div key={k} style={abs(lx - k * 70, 1040, {opacity: 0.11 * (6 - k), filter: `blur(${k * 1.5}px)`})}>
            <Logo width={lw} />
          </div>
        ))}
        <div style={abs(lx, 1040, {height: lh})}><Logo width={lw} /></div>
        <div style={abs(-200, 1040 + lh * 0.55, {width: lx + 300, height: 3, background: `linear-gradient(90deg, transparent, ${C.gold})`})} />
        {/* letter shards as the logo passes */}
        {word.split('').map((_, i) => {
          const passAt = interpolate(letterX(i) - lw / 2, [80, 760], [10, 26], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return <Shards key={i} f={f} start={Math.round(passAt)} x={letterX(i) + 30} y={1040} colors={[C.gold, C.cream]} count={7} spread={120} life={9} seed={`l${i}`} />;
        })}
        <Feathers f={f} start={12} x={600} y={1080} count={10} spread={300} life={18} rise={260} size={34} seed="c3" angle={180} cone={70} />
      </div>
      {f >= 27 && <SpeedLines f={f} color={C.gold} opacity={0.7} dir={-1} />}
    </AbsoluteFill>
  );
};

// ============ 04 | 3.10–4.00 ============
export const Cut04: React.FC = () => {
  const f = useCurrentFrame();
  const scroll = interpolate(f, [0, 27], [260, -120]);
  const panels = [
    {bg: C.cream, stroke: C.green, icon: 'transfer', y: 300},
    {bg: C.green, stroke: C.gold, icon: 'receipt', y: 735},
    {bg: C.plum, stroke: C.cream, icon: 'chart', y: 1170},
  ];
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.08} step={40} />
      {/* giant vertical type, rising behind */}
      <div style={{position: 'absolute', left: 300, top: 960 + scroll, transformOrigin: '0 0', transform: 'rotate(-90deg) translate(-50%, -100%)', whiteSpace: 'nowrap',
        fontFamily: POPPINS, fontWeight: 900, fontSize: 150, lineHeight: 1, color: C.gold, letterSpacing: '-0.01em'}}>
        BANKING THAT RISES
      </div>
      {panels.map((p, i) => {
        const s = snap(f, i * 3, 320, 24);
        const draw = io(f, 4 + i * 3, 18 + i * 3, 0, 1, inOut);
        return (
          <div key={i} style={abs(280 + (1 - s) * 900, p.y, {width: 700, height: 405, background: p.bg, overflow: 'hidden'})}>
            <Grid color={p.stroke} opacity={0.08} step={34} />
            <div style={abs(56, 70)}><Icon name={p.icon} size={265} color={p.stroke} p={draw} width={4.5} /></div>
            {/* thin ui lines */}
            {[0, 1, 2].map((k) => (
              <div key={k} style={abs(390, 120 + k * 56, {height: 6, width: [220, 160, 190][k], background: p.stroke, opacity: k === 0 ? 0.9 : 0.35,
                transformOrigin: 'left', transform: `scaleX(${io(f, 8 + i * 3 + k * 2, 16 + i * 3 + k * 2)})`})} />
            ))}
            <div style={abs(390, 300, {width: 46, height: 46, borderRadius: 23, border: `4px solid ${C.gold}`, transform: `scale(${snap(f, 14 + i * 3)})`})} />
            <div style={abs(0, 0, {width: 14, height: 405, background: C.gold})} />
          </div>
        );
      })}
      <SpeedLines f={f} color={C.green} opacity={io(f, 0, 8, 0.25, 0)} dir={-1} count={18} />
    </AbsoluteFill>
  );
};

// ============ 05 | 4.00–5.10 ============
export const Cut05: React.FC = () => {
  const f = useCurrentFrame();
  const P0 = {x: 300, y: 1050}, P2 = {x: 790, y: 1050}, P1 = {x: 545, y: 690};
  const t = io(f, 6, 21, 0, 1, inOut);
  const bez = (tt: number) => ({
    x: (1 - tt) ** 2 * P0.x + 2 * (1 - tt) * tt * P1.x + tt ** 2 * P2.x,
    y: (1 - tt) ** 2 * P0.y + 2 * (1 - tt) * tt * P1.y + tt ** 2 * P2.y,
  });
  const dot = bez(t);
  const landed = f >= 21;
  const zoom = landed ? 1 + 0.28 * snap(f, 21, 420, 20) : 1;
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.08} step={45} />
      <Headline f={f} lines={['SEND AND', 'RECEIVE', 'WITH EASE']} at={0} size={132} color={C.plum} top={270} />
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${P2.x}px ${P2.y + 110}px`, transform: `scale(${zoom})`}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={`M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`} fill="none" stroke={C.green} strokeWidth={4} strokeDasharray="4 18" strokeLinecap="round"
            opacity={io(f, 2, 8)} />
          {Array.from({length: 8}).map((_, i) => {
            const p = bez(Math.max(0, t - i * 0.025));
            return <circle key={i} cx={p.x} cy={p.y} r={22 - i * 2.2} fill={C.gold} opacity={(f >= 6 && !landed ? 1 : 0) * (1 - i / 8) * 0.6} />;
          })}
          {f >= 6 && <circle cx={dot.x} cy={dot.y} r={24} fill={C.gold} />}
          {landed && (
            <circle cx={P2.x} cy={P2.y} r={30 + 180 * io(f, 21, 30)} fill="none" stroke={C.gold} strokeWidth={8 * (1 - io(f, 21, 30))} />
          )}
        </svg>
        <div style={centerAt(P0.x, P0.y + 150)}>
          <div style={{transform: `scale(${snap(f, 0, 300, 16)})`}}><Icon name="phone" size={230} color={C.green} p={io(f, 1, 12)} width={4.5} /></div>
        </div>
        <div style={centerAt(P2.x, P2.y + 150)}>
          <div style={{transform: `scale(${snap(f, 3, 300, 16)})`}}><Icon name="wallet" size={240} color={C.green} p={io(f, 3, 14)} width={4.5} /></div>
        </div>
        {landed && (
          <div style={centerAt(P2.x + 95, P2.y + 50)}>
            <div style={{width: 84, height: 84, borderRadius: 42, background: C.gold, display: 'grid', placeItems: 'center', transform: `scale(${snap(f, 22, 500, 14)})`}}>
              <Icon name="tick" size={58} color={C.white} p={io(f, 23, 28)} width={10} />
            </div>
          </div>
        )}
      </div>
      <Feathers f={f} start={21} x={P2.x} y={P2.y} count={12} spread={260} life={12} size={36} seed="c5" />
    </AbsoluteFill>
  );
};

// ============ 06 | 5.10–6.00 ============
export const Cut06: React.FC = () => {
  const f = useCurrentFrame();
  const card = snap(f, 0, 360, 20);
  const squash = f < 10 ? 0 : f < 14 ? io(f, 10, 14, 0, 1, expoIn) : 0;
  const rebound = f >= 14 ? 1 - snap(f, 14, 300, 7) : 0; // overshoots past 0 -> stretch
  const k = f < 14 ? squash : rebound;
  const sy = 1 - 0.5 * k, sx = 1 + 0.22 * k;
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <SpeedLines f={f} color={C.gold} vertical opacity={0.18} count={16} />
      <div style={{position: 'absolute', left: 100, top: 420, width: 880, height: 1080, background: C.cream, overflow: 'hidden',
        transform: `scale(${0.55 + 0.45 * card}) rotate(${(1 - card) * 7}deg)`}}>
        <Grid color={C.green} opacity={0.08} step={44} />
        <div style={abs(-200, 470, {width: 1300, height: 120, background: C.gold, transformOrigin: 'left', transform: `rotate(-24deg) scaleX(${io(f, 3, 8)})`})} />
        <div style={abs(-200, 640, {width: 1300, height: 10, background: C.plum, transformOrigin: 'right', transform: `rotate(-24deg) scaleX(${io(f, 5, 10)})`})} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, height: 400, display: 'flex', justifyContent: 'center', alignItems: 'flex-end'}}>
          <div style={{fontFamily: POPPINS, fontWeight: 900, fontSize: 400, lineHeight: 1, letterSpacing: '-0.04em', color: C.plum,
            transformOrigin: '50% 90%', transform: `scale(${sx}, ${sy})`}}>
            PAY
          </div>
        </div>
        <Ticks x={60} y={60} w={760} h={960} color={C.green} len={40} />
      </div>
      {f >= 14 && f < 22 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {[-1, 1].map((d) => [0, 1, 2].map((i) => (
            <line key={`${d}${i}`} x1={540 + d * (380 + i * 30)} y1={830 + (i - 1) * 90} x2={540 + d * (430 + i * 30 + 60 * io(f, 14, 20))} y2={830 + (i - 1) * 110}
              stroke={C.gold} strokeWidth={8} strokeLinecap="round" opacity={1 - io(f, 17, 22)} />
          )))}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// ============ 07 | 6.00–7.00 ============
export const Cut07: React.FC = () => {
  const f = useCurrentFrame();
  const pts = [
    {x: 200, y: 1420, icon: 'airtime'},
    {x: 405, y: 1215, icon: 'data'},
    {x: 610, y: 1010, icon: 'power'},
    {x: 815, y: 805, icon: 'tv'},
  ];
  const hits = [4, 10, 16, 22];
  // staircase path through badges
  const path = pts.map((p, i) => (i === 0 ? `M${p.x} ${p.y}` : `H${p.x} V${p.y}`)).join(' ');
  const lineP = interpolate(f, [4, 10, 16, 22], [0, 0.333, 0.666, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: C.mint, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.1} step={50} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, hits, 10, 5)}}>
        <Headline f={f} lines={['PAY YOUR BILLS', 'IN EASY STEPS']} at={0} step={3} size={106} color={C.plum} top={290} />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d={path} fill="none" stroke={C.gold} strokeWidth={10} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineP} />
        </svg>
        {pts.map((p, i) => {
          if (f < hits[i]) return null;
          const s = snap(f, hits[i], 520, 18);
          const ripple = io(f, hits[i], hits[i] + 10);
          return (
            <React.Fragment key={i}>
              <div style={centerAt(p.x, p.y)}>
                <div style={{width: 260 * (0.7 + ripple), height: 260 * (0.7 + ripple), borderRadius: '50%', border: `6px solid ${C.gold}`, opacity: 1 - ripple,
                  position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)'}} />
                <div style={{width: 184, height: 184, borderRadius: 92, background: C.green, display: 'grid', placeItems: 'center',
                  transform: `scale(${1.9 - 0.9 * s}) rotate(${(1 - s) * -20}deg)`, boxShadow: `0 0 0 8px ${C.mint}, 0 0 0 12px ${C.gold}`}}>
                  <Icon name={p.icon} size={112} color={C.cream} p={io(f, hits[i] + 1, hits[i] + 7)} width={6} />
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ============ 08 | 7.00–8.00 ============
export const Cut08: React.FC = () => {
  const f = useCurrentFrame();
  const words = [
    {t: 'AIRTIME', at: 0, bg: C.gold, fg: C.green, size: 178},
    {t: 'DATA', at: 8, bg: C.green, fg: C.cream, size: 330},
    {t: 'POWER', at: 15, bg: C.plum, fg: C.gold, size: 205},
    {t: 'TV', at: 23, bg: C.cream, fg: C.green, size: 500},
  ];
  const cur = [...words].reverse().find((w) => f >= w.at)!;
  const lx = interpolate(f, [12, 27], [-500, 1400], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  const lw = 300;
  return (
    <AbsoluteFill style={{background: cur.bg, overflow: 'hidden'}}>
      <Grid color={cur.fg} opacity={0.08} step={60} />
      <SpeedLines f={f} color={cur.fg} opacity={0.14} count={20} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, words.map((w) => w.at), 30, 6)}}>
        <div style={centerAt(540, 880)}>
          <Slam f={f} at={cur.at} from={1.9} key={cur.t}>
            <div style={{fontFamily: POPPINS, fontWeight: 900, fontSize: cur.size, lineHeight: 1, letterSpacing: '-0.03em', color: cur.fg, whiteSpace: 'nowrap'}}>{cur.t}</div>
          </Slam>
        </div>
        <div style={abs(90, 1130, {width: 900, height: 8, background: cur.fg, opacity: 0.9, transformOrigin: 'left', transform: `scaleX(${io(f, cur.at, cur.at + 5)})`})} />
      </div>
      {/* logo streaks across the foreground (below the words) */}
      {f >= 12 && f <= 27 && (
        <>
          {[4, 3, 2, 1].map((k) => (
            <div key={k} style={abs(lx - k * 110, 1260, {opacity: 0.12 * (5 - k), filter: `blur(${k * 2}px)`})}><Logo width={lw} /></div>
          ))}
          <div style={abs(-300, 1260 + lw / LOGO_AR * 0.5, {width: lx + 300 + 60, height: 6, background: `linear-gradient(90deg, transparent, ${C.white})`, opacity: 0.8})} />
          <div style={abs(lx, 1260)}><Logo width={lw} /></div>
        </>
      )}
      <Flash f={f} at={0} len={3} peak={0.85} />
      <Flash f={f} at={15} len={3} peak={0.85} />
      <Flash f={f} at={23} len={3} peak={0.7} color={C.gold} />
    </AbsoluteFill>
  );
};

// ============ 09 | 8.00–9.00 ============
const ISO = {cx: 540, cy: 1290, kx: 72, ky: 40};
const proj = (u: number, v: number, z = 0) => [ISO.cx + (u - v) * ISO.kx, ISO.cy + (u + v) * ISO.ky - z] as const;
const poly = (pts: (readonly [number, number])[]) => pts.map((p) => p.join(',')).join(' ');

export const Cut09: React.FC = () => {
  const f = useCurrentFrame();
  const plane = io(f, 0, 8);
  const bars = [1.4, 2.2, 1.9, 3.1, 4.6];
  const pos = bars.map((_, i) => {
    const d = 4 - i * 2; // walk along the row (constant depth)
    return {u: -d / 2 - 0.0, v: d / 2};
  });
  const hgt = (i: number) => bars[i] * 80 * snap(f, 3 + i * 2, 260, 15);
  const tops = pos.map((p, i) => proj(p.u, p.v, hgt(i) + 0));
  const lineP = io(f, 9, 20, 0, 1, inOut);
  const peak = tops[4];
  const ring = io(f, 14, 23, 0, 1, inOut);
  const locked = f >= 23;
  const s = 0.42;
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <Headline f={f} lines={['SAVE, AND SEE', 'WHERE IT GOES']} at={0} size={110} color={C.cream} top={280} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="fade" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff" stopOpacity={1} />
            <stop offset="100%" stopColor="#fff" stopOpacity={0} />
          </radialGradient>
          <mask id="m"><ellipse cx={ISO.cx} cy={ISO.cy} rx={620} ry={360} fill="url(#fade)" /></mask>
        </defs>
        <g mask="url(#m)" opacity={plane} transform={`translate(0 ${(1 - plane) * 120})`}>
          {Array.from({length: 17}).map((_, i) => {
            const k = -8 + i;
            const a = proj(k / 2 * 2, -8), b = proj(k, 8);
            const c = proj(-8, k), d = proj(8, k);
            return (
              <g key={i}>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.mint} strokeWidth={1.4} opacity={0.35} />
                <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={C.mint} strokeWidth={1.4} opacity={0.35} />
              </g>
            );
          })}
        </g>
        {pos.map((p, i) => {
          const h = hgt(i);
          if (h <= 0.5) return null;
          const {u, v} = p;
          const top = [proj(u - s, v - s, h), proj(u + s, v - s, h), proj(u + s, v + s, h), proj(u - s, v + s, h)];
          const fr = [proj(u - s, v + s, 0), proj(u + s, v + s, 0), proj(u + s, v + s, h), proj(u - s, v + s, h)];
          const rt = [proj(u + s, v - s, 0), proj(u + s, v + s, 0), proj(u + s, v + s, h), proj(u + s, v - s, h)];
          const hot = i === 4;
          return (
            <g key={i}>
              <polygon points={poly(fr)} fill={hot ? '#B88D22' : '#BFD8D3'} />
              <polygon points={poly(rt)} fill={hot ? '#9C7716' : '#8FB5AE'} />
              <polygon points={poly(top)} fill={hot ? C.gold : C.mint} />
            </g>
          );
        })}
        <polyline points={poly(tops.map((t) => [t[0], t[1] - 40] as const))} fill="none" stroke={C.gold} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lineP} />
        {tops.map((t, i) => (lineP > i / 4 - 0.01 ? <circle key={i} cx={t[0]} cy={t[1] - 40} r={11} fill={C.cream} stroke={C.gold} strokeWidth={5} /> : null))}
        <circle cx={peak[0]} cy={peak[1] - 150} r={78} fill="none" stroke={C.mint} strokeOpacity={0.25} strokeWidth={12} />
        <circle cx={peak[0]} cy={peak[1] - 150} r={78} fill="none" stroke={C.gold} strokeWidth={12} strokeLinecap="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform={`rotate(-90 ${peak[0]} ${peak[1] - 150})`} />
        <line x1={peak[0]} y1={peak[1] - 72} x2={peak[0]} y2={peak[1] - 44} stroke={C.gold} strokeWidth={4} opacity={ring} />
        {locked && (
          <circle cx={peak[0]} cy={peak[1] - 150} r={78 + 120 * io(f, 23, 30)} fill="none" stroke={C.gold} strokeWidth={6 * (1 - io(f, 23, 30))} />
        )}
      </svg>
      {locked && (
        <div style={centerAt(peak[0], peak[1] - 150)}>
          <div style={{transform: `scale(${snap(f, 23, 520, 14)})`}}><Icon name="tick" size={84} color={C.gold} p={io(f, 23, 27)} width={11} /></div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ============ 10 | 9.00–10.10 ============
export const Cut10: React.FC = () => {
  const f = useCurrentFrame();
  const cx = 540, cy = 1060;
  const draw = io(f, 0, 10, 0, 1, inOut);
  const fill = io(f, 9, 14);
  const items = [
    {icon: 'face', x: 200, y: 1010, at: 10, from: [-500, 0]},
    {icon: 'pin', x: 540, y: 1440, at: 15, from: [0, 500]},
    {icon: 'fingerprint', x: 880, y: 1010, at: 20, from: [500, 0]},
  ];
  const tick = io(f, 25, 30, 0, 1, inOut);
  return (
    <AbsoluteFill style={{background: C.white, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.08} step={45} />
      <Rings cx={cx} cy={cy} radii={[300, 360]} color={C.green} width={1.5} opacity={0.25} progress={io(f, 0, 16)} />
      <div style={{position: 'absolute', inset: 0, transform: shake(f, [10, 15, 20, 27], 12, 5)}}>
        <Headline f={f} lines={['SAFE BY', 'DESIGN']} at={0} size={150} color={C.plum} top={270} align="center" />
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          {items.map((it, i) => (
            <line key={i} x1={it.x} y1={it.y} x2={cx} y2={cy} stroke={C.gold} strokeWidth={4} strokeDasharray="2 12" strokeLinecap="round"
              opacity={f >= it.at + 2 ? 1 : 0} />
          ))}
        </svg>
        <div style={centerAt(cx, cy)}>
          <svg width={420} height={420} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
            <path d="M50 8 L84 20 V46 C84 70 68 84 50 92 C32 84 16 70 16 46 V20 Z" fill={C.green} fillOpacity={fill}
              stroke={C.green} strokeWidth={2.6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
            <path d="M50 16 L77 26 V46 C77 65 64 77 50 84 C36 77 23 65 23 46 V26 Z" fill="none" stroke={C.gold} strokeWidth={1} opacity={fill} />
            <path d="M32 50 L45 63 L69 36" fill="none" stroke={C.gold} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tick} />
          </svg>
        </div>
        {items.map((it, i) => {
          if (f < it.at) return null;
          const s = snap(f, it.at, 480, 22);
          const lockFlash = io(f, it.at + 3, it.at + 9);
          return (
            <div key={i} style={centerAt(it.x + it.from[0] * (1 - s), it.y + it.from[1] * (1 - s))}>
              <div style={{width: 170, height: 170, borderRadius: 34, background: C.cream, border: `5px solid ${C.green}`, display: 'grid', placeItems: 'center',
                boxShadow: `0 0 0 ${12 * (1 - lockFlash)}px ${C.gold}`}}>
                <Icon name={it.icon} size={110} color={C.green} p={io(f, it.at + 1, it.at + 8)} width={6} />
              </div>
            </div>
          );
        })}
      </div>
      {f >= 27 && <Rings cx={cx} cy={cy} radii={[240 + 260 * io(f, 27, 33)]} color={C.gold} width={10 * (1 - io(f, 27, 33))} />}
      <Feathers f={f} start={27} x={cx} y={cy} count={14} spread={420} life={8} size={40} seed="c10" />
    </AbsoluteFill>
  );
};

// ============ 11 | 10.10–11.10 ============
export const Cut11: React.FC = () => {
  const f = useCurrentFrame();
  const starts = [0, 8, 15, 23];
  const idx = starts.filter((s) => f >= s).length - 1;
  const lf = f - starts[idx];
  const drift = io(lf, 0, 8, 1, 0);
  const outline = (color: string): React.CSSProperties => ({color: 'transparent', WebkitTextStroke: `5px ${color}`});
  if (idx === 0)
    return (
      <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
        <Grid color={C.cream} opacity={0.07} />
        <div style={abs(90, 250, {...head(330, C.gold), fontWeight: 900, ...outline(C.gold), transform: `translateX(${-60 * drift}px)`})}>01</div>
        <div style={abs(90, 1110, {...head(330, C.cream), fontWeight: 900, letterSpacing: '-0.05em', transform: `translateX(${80 * drift}px)`})}>SEND</div>
        <div style={abs(560, 520, {transform: `rotate(45deg) translateY(${40 * drift}px)`})}><Icon name="arrowUp" size={380} color={C.gold} width={9} /></div>
        <div style={abs(90, 1460, {width: 870, height: 10, background: C.gold})} />
      </AbsoluteFill>
    );
  if (idx === 1)
    return (
      <AbsoluteFill style={{background: C.gold, overflow: 'hidden'}}>
        {Array.from({length: 14}).map((_, i) => (
          <div key={i} style={abs(-200, 200 + i * 120, {width: 1500, height: 6, background: C.plum, opacity: 0.18, transform: 'rotate(-8deg)'})} />
        ))}
        <div style={centerAt(540, 880)}>
          <div style={{...head(440, C.plum), fontWeight: 900, letterSpacing: '-0.05em', transform: `rotate(-8deg) scale(${1 + 0.08 * drift})`}}>PAY</div>
        </div>
        <div style={abs(700, 1290, {...head(220, C.green), fontWeight: 900})}>02</div>
        <div style={abs(90, 1340, {width: 140, height: 140, borderRadius: 70, background: C.green, transform: `scale(${1 - 0.4 * drift})`})} />
      </AbsoluteFill>
    );
  if (idx === 2)
    return (
      <AbsoluteFill style={{background: C.plum, overflow: 'hidden'}}>
        <Grid color={C.cream} opacity={0.06} />
        <div style={{position: 'absolute', left: 120, top: 1520 - 40 * drift, transformOrigin: '0 0', transform: 'rotate(-90deg)', ...head(360, C.cream), fontWeight: 900, letterSpacing: '-0.04em'}}>SAVE</div>
        <div style={abs(560, 260, {...head(300, C.gold), fontWeight: 900, ...outline(C.gold)})}>03</div>
        {[0.45, 0.65, 0.55, 0.85, 1].map((h, i) => (
          <div key={i} style={abs(560 + i * 78, 1520 - 640 * h * (1 - drift * 0.3), {width: 54, height: 640 * h * (1 - drift * 0.3), background: i === 4 ? C.gold : C.cream, opacity: i === 4 ? 1 : 0.85})} />
        ))}
      </AbsoluteFill>
    );
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.08} />
      <div style={abs(0, 250, {width: 1080, textAlign: 'center', ...head(170, C.plum), fontWeight: 900})}>04</div>
      <div style={centerAt(540, 1010)}>
        <div style={{width: 720, height: 720, borderRadius: 360, background: C.green, display: 'grid', placeItems: 'center', transform: `scale(${1 - 0.12 * drift})`,
          boxShadow: `0 0 0 14px ${C.cream}, 0 0 0 22px ${C.gold}`}}>
          <div style={{...head(220, C.cream), fontWeight: 900, letterSpacing: '-0.03em'}}>SAFE</div>
        </div>
      </div>
      <Ticks x={130} y={560} w={820} h={900} color={C.gold} len={56} />
    </AbsoluteFill>
  );
};

// ============ 12 | 11.10–13.00 ============
const CircleText: React.FC<{text: string; r: number; size: number; color: string; rot: number; opacity: number; id: string}> = ({text, r, size, color, rot, opacity, id}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity, overflow: 'visible'}}>
    <defs>
      <path id={id} d={`M ${540 - r} 900 a ${r} ${r} 0 1 1 ${2 * r} 0 a ${r} ${r} 0 1 1 ${-2 * r} 0`} />
    </defs>
    <g transform={`rotate(${rot} 540 900)`}>
      <text fontFamily={POPPINS} fontWeight={800} fontSize={size} fill={color} letterSpacing={size * 0.12}>
        <textPath href={`#${id}`}>{text.repeat(8)}</textPath>
      </text>
    </g>
  </svg>
);

export const Cut12: React.FC = () => {
  const raw = useCurrentFrame();
  const FREEZE = 38;
  const f = Math.min(raw, FREEZE); // brief iconic freeze from frame 38
  // speed ramp: fast entry, then slow-motion glide
  const rise = interpolate(f, [0, 6, 38], [460, 120, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (t) => t});
  const riseE = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp', easing: expoOut});
  const y = f < 6 ? 460 - 340 * riseE : rise;
  const scale = interpolate(f, [0, 6, 38], [0.7, 0.93, 1.02], {extrapolateRight: 'clamp'});
  const spread = io(f, 0, 14, 50, 0, expoOut); // wings spread: reveal from centre outwards
  const blast = io(f, 4, 38, 0, 1, expoOut);
  const lw = 760;
  const frozen = raw >= FREEZE;
  const white = io(raw, 49, 56, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <Grid color={C.green} opacity={0.06} step={60} />
      <AbsoluteFill style={{background: `radial-gradient(circle at 540px 900px, ${C.gold}55 0px, ${C.gold}00 ${200 + 500 * blast}px)`}} />
      {/* concentric rings blasting outward */}
      {Array.from({length: 7}).map((_, i) => {
        const r = 150 + i * 95 + blast * (220 + i * 120);
        const w = i % 2 ? 3 : 10 - i;
        return <Rings key={i} cx={540} cy={900} radii={[r]} color={i % 2 ? C.green : C.gold} width={Math.max(2, w)} opacity={(1 - blast * 0.55) * (i % 2 ? 0.45 : 0.9)} progress={io(f, i, i + 10)} />;
      })}
      <CircleText id="ct1" text="BANKING THAT RISES  •  " r={430 + 160 * blast} size={40} color={C.plum} rot={-40 + f * 0.9} opacity={io(f, 6, 12)} />
      <CircleText id="ct2" text="PHOENIX  •  " r={600 + 260 * blast} size={52} color={C.green} rot={20 - f * 0.6} opacity={io(f, 9, 15) * 0.7} />
      <Feathers f={f} start={6} x={540} y={980} count={30} spread={760} life={34} rise={240} size={52} seed="c12" />
      <div style={{position: 'absolute', left: 540 - lw / 2, top: 900 - lw / LOGO_AR / 2 + y, transform: `scale(${scale})`,
        clipPath: `inset(0 ${spread}% 0 ${spread}%)`}}>
        <Logo width={lw} />
      </div>
      {frozen && <Ticks x={70} y={290} w={940} h={1240} color={C.green} len={60} />}
      {frozen && <div style={abs(0, 0, {width: 1080, height: 1920, boxShadow: `inset 0 0 0 18px ${C.gold}`})} />}
      <AbsoluteFill style={{background: C.white, opacity: white}} />
    </AbsoluteFill>
  );
};

// ============ 13 | 13.00–15.00 (end card; still from 13.77 s) ============
export const Cut13: React.FC = () => {
  const f = useCurrentFrame();
  const bg = io(f, 0, 6);
  const enter = (a: number, b: number, dy = 40): React.CSSProperties => ({opacity: io(f, a, b), transform: `translateY(${io(f, a, b, dy, 0)}px)`});
  const pulse = io(f, 14, 23, 0, 1, inOut);
  const pulseOn = f >= 14 && f < 23;
  const lw = 380;
  return (
    <AbsoluteFill style={{background: f < 6 ? C.white : C.cream, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: C.white, opacity: 1 - bg}} />
      <Grid color={C.green} opacity={0.05 * bg} step={60} />
      <Rings cx={540} cy={640} radii={[250, 310]} color={C.green} width={1.5} opacity={0.2 * bg} />
      <div style={{position: 'absolute', left: 540 - lw / 2, top: 640 - lw / LOGO_AR / 2, transform: `scale(${io(f, 0, 10, 1.25, 1)})`, opacity: io(f, 0, 4)}}>
        <Logo width={lw} />
      </div>
      <div style={{position: 'absolute', top: 870, width: 1080, textAlign: 'center', ...enter(2, 11)}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 94, letterSpacing: '0.07em', color: C.green, lineHeight: 1}}>PHOENIX MFB</div>
      </div>
      <div style={{position: 'absolute', top: 1022, width: 1080, textAlign: 'center', ...enter(4, 12)}}>
        <div style={{fontFamily: INTER, fontWeight: 500, fontSize: 46, color: C.plum}}>Banking that rises with you.</div>
      </div>
      <div style={{position: 'absolute', top: 1140, left: 140, width: 800, height: 128, borderRadius: 30, background: C.green, display: 'grid', placeItems: 'center',
        overflow: 'hidden', ...enter(6, 13)}}>
        <div style={{fontFamily: POPPINS, fontWeight: 600, fontSize: 44, color: C.white}}>Open your Phoenix account</div>
        {pulseOn && <div style={abs(-300 + 1400 * pulse, 0, {width: 160, height: 128, background: `linear-gradient(90deg, transparent, ${C.gold}aa, transparent)`, transform: 'skewX(-20deg)'})} />}
      </div>
      <div style={{position: 'absolute', top: 1316, width: 1080, textAlign: 'center', ...enter(7, 14, 20)}}>
        <div style={{fontFamily: INTER, fontWeight: 500, fontSize: 32, color: C.green, opacity: 0.75}}>Phoenix Microfinance Bank</div>
      </div>
      <div style={{position: 'absolute', top: 1505, width: 1080, textAlign: 'center', ...enter(7, 14, 0)}}>
        <div style={{fontFamily: INTER, fontWeight: 400, fontSize: 25, color: C.green, opacity: 0.6}}>Made by Stephen Wisdom - Full Stack Digital Creative</div>
      </div>
      {/* one gold pulse sweeps through */}
      {pulseOn && (
        <>
          <AbsoluteFill style={{background: `linear-gradient(115deg, transparent ${pulse * 140 - 30}%, ${C.gold}40 ${pulse * 140 - 15}%, transparent ${pulse * 140}%)`}} />
          <Rings cx={540} cy={640} radii={[200 + 520 * pulse]} color={C.gold} width={10 * (1 - pulse)} />
        </>
      )}
    </AbsoluteFill>
  );
};
