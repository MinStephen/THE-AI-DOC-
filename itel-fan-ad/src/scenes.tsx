import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, MARK, g} from './theme';
import {expoIn, expoOut, Flash, inOut, io, Rings, snap} from './fx';

const useT = (off: number) => useCurrentFrame() / FPS + off;
const sp = (t: number, at: number, k = 260, d = 22) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, e: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...e});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const mk = (s: number, c: string = C.white, w = 700, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: MARK, fontWeight: w, fontSize: s, lineHeight: 1.1, color: c, letterSpacing: '-0.02em', ...e});
const blurIn = (t: number, a: number, out?: number, dy = 24): React.CSSProperties => {
  const p = io(t, a, a + 0.42);
  const q = out === undefined ? 0 : io(t, out, out + 0.22, 0, 1, expoIn);
  return {opacity: p * (1 - q), filter: `blur(${(1 - p) * 14 + q * 12}px)`, transform: `translateY(${(1 - p) * dy}px)`};
};
// frosted glass surface
const glass = (r: number, tint = 'rgba(255,255,255,0.12)', edge: string = C.edge): React.CSSProperties => ({
  borderRadius: r, background: `linear-gradient(140deg, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 45%, rgba(255,255,255,0.08)), ${tint}`,
  backdropFilter: 'blur(26px) saturate(160%)', WebkitBackdropFilter: 'blur(26px) saturate(160%)',
  border: `1.5px solid ${edge}`, boxShadow: '0 30px 70px rgba(0,0,0,0.28), inset 0 1px 0 rgba(255,255,255,0.45)',
});
// a glass shape that morphs from a pill into a card (and back out)
const morph = (t: number, a: number, w0: number, h0: number, w1: number, h1: number, r1: number, out?: number) => {
  const p = sp(t, a, 200, 22);
  const q = out === undefined ? 0 : io(t, out - 0.35, out, 0, 1, expoIn);
  const k = p * (1 - q);
  return {w: w0 + (w1 - w0) * k, h: h0 + (h1 - h0) * k, r: Math.min(h0 / 2, 999) + (r1 - h0 / 2) * k, o: Math.min(1, (t - a) * 6) * (1 - io(t, (out ?? 999) - 0.1, out ?? 999))};
};
const Source: React.FC<{t: number; a: number; b: number; text: string; color?: string}> = ({t, a, b, text, color = 'rgba(255,255,255,0.62)'}) => (
  <div style={{...abs(90, 1580, {width: 900}), opacity: io(t, a, a + 0.3) * (1 - io(t, b - 0.3, b)), ...mk(24, color, 400, {letterSpacing: '0'})}}>{text}</div>
);
const Logo: React.FC<{w: number}> = ({w}) => <Img src={staticFile('brand/itel-logo.svg')} style={{width: w}} />;
// simple 3-blade fan glyph (the old fan in the blackout)
const OldFan: React.FC<{size: number; angle: number; color?: string}> = ({size, angle, color = 'rgba(255,255,255,0.75)'}) => (
  <svg width={size} height={size * 1.6} viewBox="0 0 100 160">
    <circle cx={50} cy={50} r={46} fill="none" stroke={color} strokeWidth={3} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={50} y1={50} x2={50 + 46 * Math.cos(i * Math.PI / 4)} y2={50 + 46 * Math.sin(i * Math.PI / 4)} stroke={color} strokeWidth={1} opacity={0.35} />)}
    <g transform={`rotate(${angle} 50 50)`}>
      {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a} 50 50)`} d="M50 50 C 44 30, 52 12, 62 10 C 70 20, 62 40, 50 50Z" fill={color} />)}
    </g>
    <circle cx={50} cy={50} r={6} fill={color} />
    <path d="M50 96 L50 150 M30 156 L70 156" stroke={color} strokeWidth={5} strokeLinecap="round" />
  </svg>
);
const Bulb: React.FC<{on: number; size: number}> = ({on, size}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 60 78" style={{overflow: 'visible'}}>
    <circle cx={30} cy={28} r={40} fill={`rgba(255,214,120,${0.35 * on})`} style={{filter: 'blur(10px)'}} />
    <path d="M30 4 C 16 4 8 14 8 26 C 8 36 16 42 18 50 L42 50 C44 42 52 36 52 26 C52 14 44 4 30 4Z" fill={on > 0.5 ? '#FFE7A3' : 'rgba(255,255,255,0.12)'} stroke="rgba(255,255,255,0.6)" strokeWidth={2} />
    <rect x={19} y={54} width={22} height={6} rx={2} fill="rgba(255,255,255,0.6)" /><rect x={21} y={63} width={18} height={6} rx={2} fill="rgba(255,255,255,0.5)" />
  </svg>
);

// ================= 1 | 2:14 AM — the blackout (0 – 9.0) =================
export const Night: React.FC = () => {
  const t = useT(0);
  const f = useCurrentFrame();
  const cut = 3.0;
  const fanSpeed = t < cut ? 1 : Math.max(0, 1 - (t - cut) / 1.6) ** 2;
  const angle = (() => { let a = 0; const n = Math.round(t * FPS); for (let i = 0; i < n; i++) { const tt = i / FPS; a += 26 * (tt < cut ? 1 : Math.max(0, 1 - (tt - cut) / 1.6) ** 2); } return a; })();
  const flick = t < cut ? 1 : t < cut + 0.25 ? (Math.floor(t * 30) % 2 ? 0.2 : 1) : 0;
  const temp = Math.round(interpolate(t, [4.6, 6.6], [31, 34], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const clock = morph(t, 0.35, 120, 120, 520, 170, 44);
  const chip = morph(t, 1.0, 90, 90, 260, 90, 45);
  const glow = io(t, 7.9, 9.0, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.night2}, ${C.night} 70%)`, overflow: 'hidden'}}>
      {/* room light dies at the cut */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, rgba(255,214,140,0.22), transparent 60%)', opacity: flick}} />
      {/* window + moon */}
      <div style={{...abs(640, 300, {width: 330, height: 420, borderRadius: 24, border: '3px solid rgba(255,255,255,0.18)', background: 'linear-gradient(180deg,#0F1B3D,#091126)', overflow: 'hidden'})}}>
        <div style={{position: 'absolute', left: 190, top: 60, width: 80, height: 80, borderRadius: 40, background: '#E9EEF9', boxShadow: '0 0 60px rgba(233,238,249,0.6)'}} />
        <div style={{position: 'absolute', left: 163, top: 0, width: 4, height: 420, background: 'rgba(255,255,255,0.18)'}} />
        {Array.from({length: 14}).map((_, i) => <div key={i} style={{position: 'absolute', left: random('sx' + i) * 330, top: random('sy' + i) * 260, width: 3, height: 3, borderRadius: 2, background: '#fff', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))}} />)}
      </div>
      <div style={{...abs(150, 380), opacity: 0.85}}><OldFan size={300} angle={angle} /></div>
      <div style={{...abs(470, 230)}}><Bulb on={flick} size={80} /></div>
      {/* glass clock */}
      <div style={{...center(540, 960), width: clock.w, height: clock.h, opacity: clock.o, ...glass(clock.r), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...mk(96, C.white, 700, {letterSpacing: '0.02em', fontVariantNumeric: 'tabular-nums'}), opacity: io(t, 0.6, 0.9)}}>02:14<span style={{fontSize: 44, marginLeft: 14, opacity: 0.7}}>AM</span></div>
      </div>
      <div style={{...center(540, 1130), width: chip.w, height: chip.h, opacity: chip.o, ...glass(chip.r, temp > 32 ? 'rgba(255,7,60,0.25)' : 'rgba(255,255,255,0.12)'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...mk(48, C.white, 700), opacity: io(t, 1.2, 1.5)}}>{temp}°C</div>
      </div>
      {/* captions */}
      <div style={{...abs(90, 1290, {width: 900}), ...mk(64, C.white), ...blurIn(t, 1.6, 2.85)}}>A hot night in Nigeria.</div>
      <div style={{...abs(90, 1290, {width: 900}), ...mk(64, C.white), ...blurIn(t, 3.3, 4.55)}}>Then the light goes.</div>
      <div style={{...abs(90, 1290, {width: 900}), ...mk(64, C.white), ...blurIn(t, 4.7, 6.35)}}>The fan stops.<br />The heat comes back.</div>
      <div style={{...abs(90, 1290, {width: 900}), ...mk(64, C.white), ...blurIn(t, 6.5, 7.75)}}>You know this feeling.</div>
      <div style={{...abs(90, 1290, {width: 900}), ...mk(84, C.red), ...blurIn(t, 7.9)}}>Not tonight.</div>
      {/* orb of light gathers for the reveal */}
      <div style={{...center(540, 960), width: 40 + glow * 1500, height: 40 + glow * 1500, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,255,255,0.95), rgba(255,7,60,0.35) 45%, transparent 70%)', opacity: glow}} />
      <AbsoluteFill style={{background: '#000', opacity: 1 - io(t, 0, 0.5)}} />
    </AbsoluteFill>
  );
};

// ================= 2 | REVEAL (9.0 – 14.2) =================
export const Reveal: React.FC = () => {
  const t = useT(g(0));
  const f = useCurrentFrame();
  const card = morph(t, g(0), 120, 120, 610, 890, 48);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 70% at 50% 35%, #FBEFE2, ${C.warm} 45%, ${C.warm2})`, overflow: 'hidden'}}>
      <div style={{...center(540, 300 + 445), width: card.w, height: card.h, borderRadius: card.r, overflow: 'hidden', opacity: card.o, boxShadow: '0 40px 90px rgba(120,70,30,0.35)'}}>
        <Img src={staticFile('img/hero.jpg')} style={{position: 'absolute', left: '50%', top: '50%', width: 610, height: 890, transform: 'translate(-50%,-50%)'}} />
      </div>
      <div style={{...abs(80, 1240, {width: 920}), ...glass(40, 'rgba(255,255,255,0.45)', 'rgba(255,255,255,0.8)'), padding: '38px 44px', ...blurIn(t, g(1))}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}><Logo w={120} /><div style={mk(30, '#6A5A4C', 400, {letterSpacing: '0.02em'})}>Rechargeable Standing Fan</div></div>
        <div style={{...mk(76, C.ink, 700, {marginTop: 14})}}>16 inch · AC/DC</div>
        <div style={{...mk(40, C.red, 700, {marginTop: 12}), ...blurIn(t, g(3))}}>Power Anywhere, Comfort Anytime.</div>
      </div>
      <Flash f={f} at={0} len={8} color="#ffffff" peak={1} />
    </AbsoluteFill>
  );
};

// ================= 3 | FEATURES (14.2 – 45.4), 6 beats each =================
type Feat = {at: number; img?: string; imgs?: string[]; tint: string; stat?: string; unit?: string; count?: number; label: string; sub: string; src: string};
const FEATS: Feat[] = [
  {at: g(8), img: 'runtime', tint: 'rgba(255,255,255,0.14)', stat: '50', unit: 'hrs', count: 50, label: 'Up to 50 hours of airflow', sub: '66.6Wh Li-ion battery', src: 'itel-life.com: up to 50 hrs run time'},
  {at: g(14), tint: 'rgba(255,255,255,0.14)', stat: '4', unit: 'hrs', count: 4, label: 'Full charge in 4 hours', sub: 'Fast charging', src: 'itel-life.com: 4 hrs fast charging'},
  {at: g(20), imgs: ['plug', 'solar'], tint: 'rgba(255,255,255,0.14)', label: 'Charge it your way', sub: '110–240V AC · 15V DC · solar panel included', src: 'itel-life.com: AC/DC dual charging + solar'},
  {at: g(26), img: 'motor', tint: 'rgba(30,110,255,0.16)', stat: '3.8', unit: 'm/s', label: 'BLDC motor. Strong, quiet, built to last.', sub: '3.3–3.8 m/s wind force', src: 'itel-life.com: brushless DC motor'},
  {at: g(32), img: 'sleep', tint: 'rgba(30,40,90,0.3)', stat: '26', unit: 'dB', count: 26, label: 'Whisper-quiet sleep', sub: 'Minimum working noise', src: 'itel-life.com: 26 dB minimum working noise'},
  {at: g(38), img: 'remote', tint: 'rgba(255,255,255,0.14)', stat: '120', unit: '°', count: 120, label: '5 speeds · 120° oscillation', sub: 'Remote control · timer · 90° vertical tilt', src: 'itel-life.com: personalised cooling'},
  {at: g(44), img: 'camp', tint: 'rgba(255,255,255,0.14)', stat: '2×', unit: 'USB', label: 'Charge your phone from your fan', sub: 'Dual 5V USB output', src: 'itel-life.com: dual USB device charging'},
  {at: g(50), img: 'night', tint: 'rgba(255,170,90,0.16)', label: 'More than a fan', sub: 'Night light · aromatherapy box · 2 USB bulbs', src: 'itel-life.com: night light & aromatherapy'},
];
export const Features: React.FC = () => {
  const t = useT(g(8));
  const idx = Math.max(0, FEATS.filter((x) => t >= x.at - 0.05).length - 1);
  const F = FEATS[idx];
  const end = idx < FEATS.length - 1 ? FEATS[idx + 1].at : g(56);
  const bgImg = F.img ?? (F.imgs ? F.imgs[1] : 'runtime');
  const CW = 920, CH = 680;
  const m = morph(t, F.at, 140, 140, CW, CH, 46, end);
  const panel = morph(t, F.at + 0.12, 300, 110, 920, 420, 40, end);
  const stat = F.count !== undefined ? Math.round(F.count * io(t, F.at + 0.2, F.at + 1.2, 0, 1, expoOut)) : F.stat;
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {/* soft blurred room light behind the glass */}
      <Img src={staticFile(`img/${bgImg}.jpg`)} style={{position: 'absolute', left: -200, top: 0, width: 1480, height: 1920, objectFit: 'cover', filter: 'blur(60px) saturate(1.3) brightness(0.75)', transform: `scale(${1.05 + 0.03 * Math.sin(t * 0.4)})`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(6,10,24,0.15), rgba(6,10,24,0.55))'}} />
      {/* counter of features */}
      <div style={{...abs(80, 205, {width: 920}), display: 'flex', gap: 10}}>
        {FEATS.map((_, i) => <div key={i} style={{flex: 1, height: 6, borderRadius: 3, background: i <= idx ? C.red : 'rgba(255,255,255,0.22)'}} />)}
      </div>
      {/* the photo glass card morphs in from a pill */}
      <div style={{...center(540, 280 + CH / 2), width: m.w, height: m.h, borderRadius: m.r, overflow: 'hidden', opacity: m.o, ...glass(m.r, 'rgba(255,255,255,0.06)'), padding: 0}}>
        {F.img && <Img src={staticFile(`img/${F.img}.jpg`)} style={{position: 'absolute', left: '50%', top: '50%', width: CW, height: CH, objectFit: 'cover', transform: `translate(-50%,-50%) scale(${1 - 0.03 * io(t, F.at, end)})`}} />}
        {!F.img && !F.imgs && (
          <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, rgba(43,227,139,0.25), rgba(6,10,24,0.2) 60%)'}}>
            <div style={{...center(460, 340), width: 520, height: 250, borderRadius: 50, border: '10px solid rgba(255,255,255,0.9)', boxShadow: '0 0 60px rgba(43,227,139,0.35)'}}>
              <div style={{position: 'absolute', left: 16, top: 16, bottom: 16, width: `calc(${io(t, F.at + 0.3, F.at + 2.4, 4, 100, inOut)}% - 32px)`, borderRadius: 30, background: 'linear-gradient(90deg,#1FD47E,#9BFFC6)'}} />
              <div style={{...center(244, 109), ...mk(96, C.white, 700, {fontVariantNumeric: 'tabular-nums'})}}>{Math.round(io(t, F.at + 0.3, F.at + 2.4, 4, 100, inOut))}%</div>
            </div>
            <div style={{...center(750, 340), width: 26, height: 90, borderRadius: 10, background: 'rgba(255,255,255,0.9)'}} />
          </AbsoluteFill>
        )}
        {F.imgs && F.imgs.map((s, i) => (
          <Img key={s} src={staticFile(`img/${s}.jpg`)} style={{position: 'absolute', left: i === 0 ? 'calc(50% - 455px)' : 'calc(50% + 5px)', top: '50%', width: 450, height: CH, objectFit: 'cover', transform: 'translateY(-50%)'}} />
        ))}
      </div>
      {/* glass info panel */}
      <div style={{...center(540, 1015 + 210), width: panel.w, height: panel.h, borderRadius: panel.r, opacity: panel.o, ...glass(panel.r, F.tint), overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 50, top: 44, right: 50}}>
          {stat !== undefined && (
            <div style={{display: 'flex', alignItems: 'baseline', gap: 14, ...blurIn(t, F.at + 0.2, end - 0.3)}}>
              <div style={{...mk(150, C.white, 700, {fontVariantNumeric: 'tabular-nums', lineHeight: 1})}}>{stat}</div>
              <div style={mk(54, C.red, 700)}>{F.unit}</div>
            </div>
          )}
          {F.imgs && (
            <div style={{display: 'flex', gap: 16, marginTop: 8, ...blurIn(t, F.at + 0.2, end - 0.3)}}>
              {['AC', 'DC', 'SOLAR'].map((c, i) => {
                const on = io(t, F.at + 0.4 + i * 0.45, F.at + 0.6 + i * 0.45);
                return <div key={c} style={{padding: '18px 34px', ...glass(999, `rgba(255,7,60,${0.15 + 0.55 * on})`), ...mk(56, C.white, 700), transform: `scale(${0.9 + 0.1 * on})`}}>{c}</div>;
              })}
            </div>
          )}
          {idx === 7 && (
            <div style={{display: 'flex', justifyContent: 'center', ...blurIn(t, F.at + 0.2, end - 0.3)}}>
              <div style={{borderRadius: 24, overflow: 'hidden', width: 745, height: 150}}><Img src={staticFile('img/accessories.jpg')} style={{width: 745, height: 299, marginTop: -60}} /></div>
            </div>
          )}
          <div style={{...mk(54, C.white, 700, {marginTop: 22, maxWidth: [4, 5, 6].includes(idx) ? 560 : 820}), ...blurIn(t, F.at + 0.4, end - 0.3)}}>{F.label}</div>
          <div style={{...mk(34, 'rgba(255,255,255,0.78)', 400, {marginTop: 12, letterSpacing: '0'}), ...blurIn(t, F.at + 0.6, end - 0.3)}}>{F.sub}</div>
        </div>
        {/* little live widgets */}
        {false && (
          <div style={{position: 'absolute', right: 50, top: 60, width: 230, height: 110, borderRadius: 22, border: '4px solid rgba(255,255,255,0.8)'}}>
            <div style={{position: 'absolute', left: 8, top: 8, bottom: 8, width: `calc(${io(t, F.at + 0.3, F.at + 2.2, 0, 100, inOut)}% - 16px)`, borderRadius: 14, background: 'linear-gradient(90deg,#2BE38B,#8BFFB9)'}} />
            <div style={{position: 'absolute', right: -16, top: 34, width: 10, height: 34, borderRadius: 4, background: 'rgba(255,255,255,0.8)'}} />
          </div>
        )}
        {idx === 4 && (
          <svg width={300} height={140} style={{position: 'absolute', right: 40, top: 50}}>
            <path d={Array.from({length: 61}).map((_, i) => `${i ? 'L' : 'M'} ${i * 5} ${70 + Math.sin(i * 0.6 + t * 8) * 55 * (1 - io(t, F.at + 0.3, F.at + 2.0)) * Math.sin(i / 60 * Math.PI)}`).join(' ')} stroke="#9FB4FF" strokeWidth={5} fill="none" strokeLinecap="round" />
          </svg>
        )}
        {idx === 5 && (
          <svg width={280} height={160} style={{position: 'absolute', right: 40, top: 40, overflow: 'visible'}}>
            <path d="M 20 150 A 120 120 0 0 1 260 150" stroke="rgba(255,255,255,0.25)" strokeWidth={14} fill="none" strokeLinecap="round" />
            <path d="M 20 150 A 120 120 0 0 1 260 150" stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, F.at + 0.3, F.at + 1.6, 0, 1, inOut)} />
          </svg>
        )}
        {idx === 6 && (
          <div style={{position: 'absolute', right: 70, top: 40, width: 120, height: 220, borderRadius: 26, border: '4px solid rgba(255,255,255,0.85)'}}>
            <div style={{position: 'absolute', left: 10, right: 10, bottom: 10, height: `${io(t, F.at + 0.3, F.at + 2.2, 18, 100, inOut) * 1.88}px`, borderRadius: 16, background: 'linear-gradient(0deg,#2BE38B,#8BFFB9)'}} />
            <div style={{...center(56, 106), ...mk(30, C.white, 700)}}>⚡</div>
          </div>
        )}
      </div>
      <Source t={t} a={F.at + 0.3} b={end} text={`Source: ${F.src}`} />
    </AbsoluteFill>
  );
};

// ================= 4 | 06:30 AM — morning (45.4 – 49.3) =================
export const Morning: React.FC = () => {
  const t = useT(g(56));
  const a = g(56);
  const clock = morph(t, a, 120, 120, 520, 170, 44);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #FFE6C8, ${C.warm} 55%, #F7D9B8)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 80% 10%, rgba(255,200,120,0.7), transparent 45%)'}} />
      <div style={{...center(540, 330), width: clock.w, height: clock.h, opacity: clock.o, ...glass(clock.r, 'rgba(255,255,255,0.35)', 'rgba(255,255,255,0.8)'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...mk(96, C.ink, 700, {fontVariantNumeric: 'tabular-nums'}), opacity: io(t, a + 0.2, a + 0.5)}}>06:30<span style={{fontSize: 44, marginLeft: 14, opacity: 0.6}}>AM</span></div>
      </div>
      <div style={{...abs(235, 470), width: 610, height: 890, borderRadius: 48, overflow: 'hidden', boxShadow: '0 40px 90px rgba(120,70,30,0.35)', ...blurIn(t, a + 0.15, undefined, 60)}}>
        <Img src={staticFile('img/hero.jpg')} style={{width: 610, height: 890}} />
      </div>
      <div style={{...abs(90, 1400, {width: 900}), ...mk(64, C.ink), ...blurIn(t, a + 0.6)}}>Morning. Light is back.</div>
      <div style={{...abs(90, 1490, {width: 900}), ...mk(48, C.red, 700), ...blurIn(t, a + 1.4)}}>You slept right through it.</div>
    </AbsoluteFill>
  );
};

// ================= 5 | END (49.3 – 54.5) =================
export const End: React.FC = () => {
  const t = useT(g(62));
  const a = g(62);
  const enter = (s: number, d = 30): React.CSSProperties => ({opacity: io(t, s, s + 0.4), transform: `translateY(${io(t, s, s + 0.4, d, 0)}px)`, filter: `blur(${(1 - io(t, s, s + 0.4)) * 10}px)`});
  const pill = morph(t, a + 0.9, 120, 110, 760, 110, 55);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 70% at 50% 30%, #FFF6EE, ${C.warm} 60%, ${C.warm2})`, overflow: 'hidden'}}>
      <div style={{...center(540, 520), ...enter(a + 0.05, 40)}}><div style={{transform: `scale(${1.1 - 0.1 * sp(t, a + 0.05)})`}}><Logo w={520} /></div></div>
      <div style={{position: 'absolute', top: 820, width: 1080, textAlign: 'center', ...mk(62, C.ink), ...enter(a + 0.3)}}>Rechargeable Standing Fan 16"</div>
      <div style={{position: 'absolute', top: 905, width: 1080, textAlign: 'center', ...mk(44, C.red, 700), ...enter(a + 0.5)}}>Power Anywhere, Comfort Anytime.</div>
      <div style={{position: 'absolute', top: 1010, width: 1080, display: 'flex', justifyContent: 'center', gap: 14, ...enter(a + 0.7, 20)}}>
        {['50 hrs', 'AC/DC + Solar', '26 dB', 'Dual USB'].map((s) => <div key={s} style={{padding: '14px 24px', ...glass(999, 'rgba(255,255,255,0.4)', 'rgba(255,255,255,0.85)'), ...mk(30, C.ink, 700, {letterSpacing: '0'})}}>{s}</div>)}
      </div>
      <div style={{...center(540, 1200), width: pill.w, height: pill.h, borderRadius: pill.r, opacity: pill.o, background: C.red, boxShadow: '0 20px 50px rgba(255,7,60,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{...mk(42, C.white, 700), opacity: io(t, a + 1.15, a + 1.4), whiteSpace: 'nowrap'}}>Shop at ng.itelhome.shop</div>
      </div>
      <div style={{position: 'absolute', top: 1310, width: 1080, textAlign: 'center', ...mk(34, '#5B4B3E', 400, {letterSpacing: '0'}), ...enter(a + 1.3, 0)}}>itel-life.com · @itelnigeria</div>
    </AbsoluteFill>
  );
};

// ================= 6 | CREDIT (54.5 – 57) =================
export const Credit: React.FC = () => {
  const t = useT(0);
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 820px, rgba(255,7,60,0.3) 0%, transparent 45%)'}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.red} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25), boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(255,7,60,0.4)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...mk(84, C.white, 700, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5)}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1258, width: 300, height: 4, background: C.red, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1292, width: 1080, textAlign: 'center', ...mk(38, '#D8DCEA', 400, {letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: io(t, 2.15, 2.49, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};
