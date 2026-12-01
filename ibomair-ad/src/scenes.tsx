import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {NG_CITIES, NG_H, NG_PATH, NG_W} from './nigeria';
import {B, C, FPS, MONO, SANS, SERIF, UYO, beat} from './theme';
import {expoIn, expoOut, Flash, inOut, io, Rings, snap} from './fx';

const useT = (off: number) => useCurrentFrame() / FPS + off;
const sp = (t: number, at: number, k = 300, d = 20) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, e: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...e});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const sans = (s: number, c: string = C.white, w = 700, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SANS, fontWeight: w, fontSize: s, lineHeight: 1.08, color: c, letterSpacing: '-0.02em', ...e});
const mono = (s: number, c: string = C.white, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: MONO, fontWeight: 600, fontSize: s, color: c, letterSpacing: '0.04em', ...e});
const serif = (s: number, c: string = C.white, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SERIF, fontWeight: 400, fontSize: s, lineHeight: 1.3, color: c, ...e});
// blur-in, then hold; optional blur-out
const blurIn = (t: number, a: number, out?: number, dy = 24): React.CSSProperties => {
  const p = io(t, a, a + 0.4);
  const q = out === undefined ? 0 : io(t, out, out + 0.22, 0, 1, expoIn);
  return {opacity: p * (1 - q), filter: `blur(${(1 - p) * 16 + q * 14}px)`, transform: `translateY(${(1 - p) * dy}px)`};
};
const Source: React.FC<{t: number; a: number; b: number; text: string; color?: string}> = ({t, a, b, text, color = 'rgba(255,255,255,0.55)'}) => (
  <div style={{...abs(90, 1560, {width: 900}), opacity: io(t, a, a + 0.3) * (1 - io(t, b - 0.25, b)), ...mono(22, color, {fontWeight: 500, letterSpacing: '0.02em'})}}>{text}</div>
);
const Grain: React.FC<{f: number; o?: number}> = ({f, o = 0.12}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: o, mixBlendMode: 'overlay'}}>
    <filter id={`g${f % 3}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={f % 40} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" /></filter>
    <rect width={1080} height={1920} filter={`url(#g${f % 3})`} />
  </svg>
);
const PLANE = 'M50 4 C54 4 55.5 11 55.5 19 L55.5 37 L94 56 L94 64 L55.5 54 L55.5 77 L67 86 L67 92 L50 88 L33 92 L33 86 L44.5 77 L44.5 54 L6 64 L6 56 L44.5 37 L44.5 19 C44.5 11 46 4 50 4Z';
const Plane: React.FC<{size: number; color: string; rot?: number}> = ({size, color, rot = 0}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`}}><path d={PLANE} fill={color} /></svg>
);

// ================= split-flap departures board =================
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:';
const Flap: React.FC<{t: number; at: number; text: string; size?: number; bg?: string; fg?: string; cellW?: number; gap?: number}> = ({t, at, text, size = 46, bg = C.flap, fg = '#F2F2F2', cellW, gap = 4}) => {
  const f = Math.floor(t * FPS);
  const cw = cellW ?? Math.round(size * 0.72);
  const ch = Math.round(size * 1.32);
  return (
    <div style={{display: 'flex', gap}}>
      {text.split('').map((c, i) => {
        const settle = at + 0.28 + i * 0.035;
        const shown = t < at ? ' ' : t >= settle || c === ' ' ? c : CHARS[Math.floor(random(`${text}${i}${f}`) * CHARS.length)];
        const flipping = t >= at && t < settle && c !== ' ';
        return (
          <div key={i} style={{width: cw, height: ch, background: bg, borderRadius: 5, position: 'relative', overflow: 'hidden', boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.45)'}}>
            <div style={{...mono(size, fg), position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: 0, transform: flipping ? `scaleY(${0.55 + 0.45 * random(`s${i}${f}`)})` : undefined}}>{shown}</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: ch / 2 - 1, height: 2, background: 'rgba(0,0,0,0.75)'}} />
          </div>
        );
      })}
    </div>
  );
};

// ================= 1 | THE BOARD (0 – 10.6) =================
export const Board: React.FC = () => {
  const t = useT(0);
  const f = useCurrentFrame();
  const rows = [
    ['08:15', 'LAGOS     ', 'DELAYED  '], ['09:40', 'ABUJA     ', 'DELAYED  '], ['10:05', 'KANO      ', 'DELAYED  '],
    ['11:30', 'P/HARCOURT', 'DELAYED  '], ['12:10', 'ENUGU     ', 'CANCELLED'], ['13:45', 'OWERRI    ', 'DELAYED  '],
  ];
  const dim = 1 - 0.75 * io(t, 5.5, 6.0);
  const pulse = t > 4.2 && t < 5.6 ? 0.5 + 0.5 * Math.sin((t - 4.2) * 9) : 0;
  return (
    <AbsoluteFill style={{background: C.board, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,176,0,0.07), transparent 60%)'}} />
      <div style={{transform: `scale(${1 + t * 0.004})`, transformOrigin: '50% 40%', position: 'absolute', inset: 0}}>
        <div style={{...abs(60, 250, {width: 960}), display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: io(t, 0.1, 0.4) * dim}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Plane size={46} color={C.amber} rot={45} /><div style={mono(40, C.amber, {letterSpacing: '0.2em'})}>DEPARTURES</div></div>
          <div style={mono(34, '#9A9A9A')}>{`08:${String(Math.floor(t * 4)).padStart(2, '0')}`}</div>
        </div>
        <div style={{...abs(60, 330, {width: 960, height: 3}), background: C.amber, opacity: 0.6 * dim}} />
        <div style={{...abs(60, 360, {width: 960}), display: 'flex', ...mono(20, '#7A7A7A'), opacity: io(t, 0.2, 0.5) * dim}}><span style={{width: 205}}>TIME</span><span style={{width: 470}}>DESTINATION</span><span>STATUS</span></div>
        {rows.map((r, i) => {
          const at = 0.45 + i * 0.22;
          return (
            <div key={i} style={{...abs(60, 410 + i * 96), display: 'flex', gap: 22, opacity: dim}}>
              <Flap t={t} at={at} text={r[0]} size={38} />
              <Flap t={t} at={at + 0.05} text={r[1]} size={38} />
              <div style={{boxShadow: `0 0 0 ${4 * pulse}px ${C.amber}`, borderRadius: 6}}>
                <Flap t={t} at={at + 0.1} text={r[2]} size={38} fg={r[2].startsWith('CANC') ? '#FF5A4A' : C.amber} cellW={24} gap={2} />
              </div>
            </div>
          );
        })}
      </div>
      {/* documentary captions */}
      <div style={{...abs(90, 1070, {width: 900}), ...serif(50), ...blurIn(t, 2.5, 5.4)}}>For years, flying in Nigeria<br />came with one word on the board.</div>
      <div style={{...abs(90, 1250), ...sans(120, C.amber, 800, {letterSpacing: '0.02em'}), ...blurIn(t, 4.15, 5.4)}}>DELAYED.</div>
      {/* the new row */}
      {t > 5.6 && (
        <div style={{...abs(60, 1000), opacity: io(t, 5.6, 5.8), transform: `scale(${0.96 + 0.04 * sp(t, 5.7, 200, 22)})`, transformOrigin: 'left center'}}>
          <div style={{...mono(24, C.orange, {letterSpacing: '0.2em', marginBottom: 12})}}>IBOM AIR · FLIGHT 1</div>
          <div style={{display: 'flex', gap: 14}}>
            <Flap t={t} at={5.75} text="07 JUN 2019" size={44} bg={C.orange} fg="#fff" cellW={30} gap={3} />
          </div>
          <div style={{display: 'flex', gap: 14, marginTop: 14, alignItems: 'center'}}>
            <Flap t={t} at={6.05} text="UYO > LAGOS" size={44} bg={C.orange} fg="#fff" cellW={30} gap={3} />
            <Flap t={t} at={6.4} text="ON TIME" size={44} bg={C.green} fg="#fff" cellW={30} gap={3} />
          </div>
        </div>
      )}
      <div style={{...abs(90, 1290, {width: 900}), ...serif(54), ...blurIn(t, 7.1, 10.2)}}>Then Akwa Ibom built<br />its own airline.</div>
      <div style={{...abs(90, 1450, {width: 900}), ...serif(36, '#CFCFCF', {fontStyle: 'italic'}), ...blurIn(t, 8.6, 10.2)}}>The first state in Nigeria to own one.</div>
      <Source t={t} a={7.2} b={10.3} text="Source: Ibom Air; Wikipedia (Ibom Air)" />
      <Grain f={f} o={0.08} />
      <AbsoluteFill style={{background: '#000', opacity: io(t, 10.25, 10.6, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};

// ================= 2 | THE FIRST FLIGHT (10.5 – 18.92) =================
export const Flight: React.FC = () => {
  const t = useT(10.5);
  const f = useCurrentFrame();
  const end = beat(0);
  const px = interpolate(t, [10.5, end], [0, -1480], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
  const lines: [number, number, string, number, string][] = [[11.1, 12.75, 'Two CRJ900s.', 84, C.white], [12.9, 14.55, 'One promise:', 84, C.white], [14.7, end - 0.15, 'On time.', 170, C.orange]];
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <div style={{...abs(0, 536, {width: 1080, height: 848, overflow: 'hidden'}), opacity: io(t, 10.55, 11.1)}}>
        <Img src={staticFile('img/fleet.jpg')} style={{position: 'absolute', left: px, top: 0, width: 2560, height: 848, filter: 'contrast(1.06) saturate(1.08) sepia(0.08)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35), transparent 25%, transparent 75%, rgba(0,0,0,0.45))'}} />
      </div>
      <div style={{...abs(90, 400), ...mono(32, C.orange, {letterSpacing: '0.22em'}), ...blurIn(t, 10.8)}}>UYO · 07.06.2019</div>
      {lines.map(([a, b, s, size, col], i) => (
        <div key={i} style={{...abs(90, 1440, {width: 940}), ...sans(size, col, 800), ...blurIn(t, a, b)}}>{s}</div>
      ))}
      <Source t={t} a={11.2} b={end - 0.2} text="Ibom Air began flying with two Bombardier CRJ900s" />
      {/* light leak + white-out into the proof */}
      <AbsoluteFill style={{background: `linear-gradient(100deg, transparent ${100 - io(t, end - 1.0, end, 0, 140, expoIn)}%, rgba(255,214,170,0.85) ${130 - io(t, end - 1.0, end, 0, 140, expoIn)}%, transparent ${160 - io(t, end - 1.0, end, 0, 140, expoIn)}%)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{background: '#FFF6EC', opacity: io(t, end - 0.25, end, 0, 1, expoIn)}} />
      <Grain f={f} o={0.1} />
    </AbsoluteFill>
  );
};

// ================= 3 | THE PROOF — boarding passes (18.92 – 27.65) =================
const Pass: React.FC<{no: string; year: string; title: string; by: string; stamp: string; t: number; at: number}> = ({no, year, title, by, stamp, t, at}) => {
  const st = at + 0.6;
  return (
    <div style={{width: 920, height: 600, background: C.cream, borderRadius: 30, position: 'relative', overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.35)'}}>
      <div style={{position: 'absolute', left: 0, top: 0, right: 0, height: 120, background: C.orange, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 44px'}}>
        <Img src={staticFile('brand/logo-on-orange.svg')} style={{height: 62}} />
        <div style={mono(26, '#fff', {letterSpacing: '0.18em'})}>BOARDING PASS</div>
      </div>
      <div style={{position: 'absolute', left: 44, top: 156, display: 'flex', gap: 60}}>
        <div><div style={mono(20, '#8A7F74')}>PROOF</div><div style={mono(40, C.ink)}>{no}</div></div>
        <div><div style={mono(20, '#8A7F74')}>FROM</div><div style={mono(40, C.ink)}>UYO</div></div>
        <div><div style={mono(20, '#8A7F74')}>YEAR</div><div style={mono(40, C.orange)}>{year}</div></div>
      </div>
      <div style={{position: 'absolute', left: 44, top: 270, width: 620, ...sans(54, C.green, 700, {lineHeight: 1.12})}}>{title}</div>
      <div style={{position: 'absolute', left: 44, bottom: 40, width: 620, ...mono(22, '#6F655B', {fontWeight: 500, letterSpacing: '0.02em'})}}>{by}</div>
      {/* stub */}
      <div style={{position: 'absolute', left: 700, top: 140, bottom: 20, borderLeft: '4px dashed rgba(0,83,55,0.25)'}} />
      <div style={{position: 'absolute', left: 740, top: 170, width: 140, display: 'flex', flexDirection: 'column', gap: 5}}>
        {Array.from({length: 34}).map((_, i) => <div key={i} style={{height: 3 + Math.floor(random(no + i) * 6), background: C.ink, width: `${60 + random(no + 'w' + i) * 40}%`}} />)}
      </div>
      {t >= st && (
        <div style={{...center(805, 420)}}>
          <div style={{transform: `rotate(-12deg) scale(${1.8 - 0.8 * sp(t, st, 520, 18)})`, opacity: Math.min(1, (t - st) * 12) * 0.95, width: 200, height: 200, background: 'rgba(255,246,236,0.82)', borderRadius: '50%', border: `7px solid ${C.orange}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `inset 0 0 0 10px ${C.cream}, inset 0 0 0 13px ${C.orange}`}}>
            <div style={sans(stamp.length > 5 ? 34 : 40, C.orange, 800, {letterSpacing: '0.04em', textAlign: 'center'})}>{stamp}</div>
          </div>
        </div>
      )}
    </div>
  );
};
export const Proof: React.FC = () => {
  const t = useT(beat(0));
  const f = useCurrentFrame();
  const passes = [
    {no: '01', year: '2021', title: "Nigeria's first domestic codeshare", by: 'Signed May 2021 · a first for Nigerian domestic airlines', stamp: 'FIRST', at: beat(0)},
    {no: '02', year: '2021–22', title: 'Best On-Time Performance Airline in Nigeria', by: 'ATQ Travellers Awards · 2021 and 2022', stamp: 'ON TIME', at: beat(4)},
    {no: '03', year: '2022', title: 'Best Airline in Nigeria', by: 'ATQ Travellers Awards', stamp: 'BEST', at: beat(8)},
    {no: '04', year: '2023', title: 'IATA safety audit passed. IATA member.', by: 'IOSA certificate Apr 2023 · joined IATA Aug 2023', stamp: 'SAFE', at: beat(12)},
  ];
  const idx = passes.filter((p) => t >= p.at).length - 1;
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(135deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 46px)'}} />
      <Img src={staticFile('brand/mark-white.svg')} style={{position: 'absolute', right: -120, bottom: -60, width: 620, opacity: 0.06}} />
      <div style={{...abs(80, 250), ...sans(110, C.cream, 800), ...blurIn(t, beat(0) + 0.05)}}>The proof.</div>
      {passes.map((p, i) => {
        if (i > idx || i < idx - 2) return null;
        const depth = idx - i;
        const enter = sp(t, p.at, 240, 22);
        const x = 80 + (1 - enter) * 1100;
        const y = 560 - depth * 46;
        return (
          <div key={i} style={{...abs(x, y), transform: `rotate(${(1 - enter) * 8 + (i % 2 ? 1.2 : -1.2)}deg) scale(${1 - depth * 0.05})`, transformOrigin: '50% 0%', filter: `brightness(${1 - depth * 0.18})`, zIndex: 10 - depth}}>
            <Pass {...p} t={t} />
          </div>
        );
      })}
      <div style={{...abs(80, 1260, {width: 920}), display: 'flex', gap: 12}}>
        {passes.map((p, i) => <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: i <= idx ? C.orange : 'rgba(255,255,255,0.18)'}} />)}
      </div>
      <Source t={t} a={beat(0) + 0.3} b={beat(16)} text="Sources: Wikipedia · ibomair.com/awards · ATQ Travellers Awards · IATA" />
      <Flash f={f} at={0} len={5} color="#FFF6EC" peak={1} />
    </AbsoluteFill>
  );
};

// ================= 4 | THE SCALE — night glow (27.65 – 44.01) =================
const Glow: React.FC<{t: number}> = ({t}) => {
  const y = 112 - 4 * Math.sin(t * 0.6);
  return (
    <>
      <AbsoluteFill style={{background: C.night}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 140% 42% at 50% ${y}%, #FFE3C2 0%, ${C.orange} 22%, rgba(150,60,5,0.55) 42%, rgba(3,20,14,0) 70%)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 30% at 50% -8%, rgba(0,83,55,0.8), transparent 70%)`}} />
    </>
  );
};
const Counter: React.FC<{t: number; a: number; to: number; dur?: number; prefix?: string; suffix?: string}> = ({t, a, to, dur = 1.2, prefix = '', suffix = ''}) => {
  const v = Math.round(to * io(t, a, a + dur, 0, 1, expoOut));
  return <span style={{fontVariantNumeric: 'tabular-nums'}}>{prefix}{v.toLocaleString('en-US')}{suffix}</span>;
};
export const Scale: React.FC = () => {
  const t = useT(beat(16));
  const seg = (a: number, b: number) => t >= a - 0.05 && t < b + 0.05;
  const mapW = 820, mx = 130, my = 720;
  const P = (p: [number, number]): [number, number] => [mx + (p[0] / NG_W) * mapW, my + (p[1] / NG_W) * mapW];
  const uyo = P(UYO);
  const dests: [string, [number, number]][] = [['LAGOS', P(NG_CITIES['Lagos'])], ['ABUJA', P(NG_CITIES['Abuja'])], ['ENUGU', P(NG_CITIES['Enugu'])], ['P/HARCOURT', P(NG_CITIES['Port Harcourt'])], ['CALABAR', P(NG_CITIES['Calabar'])], ['ACCRA', [40, 1290]]];
  const next: [string, [number, number]][] = [['DOUALA', [1030, 1360]], ['MALABO', [960, 1440]], ['LIBREVILLE', [1020, 1515]]];
  const right = new Set(['ABUJA', 'ENUGU', 'CALABAR']);
  const arc = (a: [number, number], b: [number, number], bend = 0.25) => {
    const mxp = (a[0] + b[0]) / 2, myp = (a[1] + b[1]) / 2;
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return `M${a[0]} ${a[1]} Q ${mxp - dy * bend} ${myp + dx * bend} ${b[0]} ${b[1]}`;
  };
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <Glow t={t} />
      {/* a: passengers */}
      {seg(beat(16), beat(20)) && (
        <div style={{...abs(80, 640, {width: 920}), textAlign: 'center'}}>
          <div style={{...mono(30, C.orange, {letterSpacing: '0.25em'}), ...blurIn(t, beat(16), beat(20) - 0.25)}}>PASSENGERS FLOWN</div>
          <div style={{...sans(150, C.white, 800, {marginTop: 20}), ...blurIn(t, beat(16) + 0.05, beat(20) - 0.25)}}><Counter t={t} a={beat(16)} to={5000000} />+</div>
          <div style={{...serif(44, '#E8DCCB', {fontStyle: 'italic', marginTop: 16}), ...blurIn(t, beat(17), beat(20) - 0.25)}}>and counting.</div>
        </div>
      )}
      {/* b: flights */}
      {seg(beat(20), beat(24)) && (
        <div style={{...abs(80, 640, {width: 920}), textAlign: 'center'}}>
          <div style={{...mono(30, C.orange, {letterSpacing: '0.25em'}), ...blurIn(t, beat(20), beat(24) - 0.25)}}>SCHEDULED FLIGHTS</div>
          <div style={{...sans(170, C.white, 800, {marginTop: 20}), ...blurIn(t, beat(20) + 0.05, beat(24) - 0.25)}}><Counter t={t} a={beat(20)} to={65152} /></div>
          <div style={{...serif(44, '#E8DCCB', {fontStyle: 'italic', marginTop: 16}), ...blurIn(t, beat(21), beat(24) - 0.25)}}>since June 2019.</div>
        </div>
      )}
      {/* c: fleet */}
      {seg(beat(24), beat(30)) && (
        <div style={{...abs(80, 440, {width: 920}), textAlign: 'center'}}>
          <div style={{...sans(150, C.white, 800), ...blurIn(t, beat(24), beat(30) - 0.25)}}>10 aircraft.</div>
          <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 26, marginTop: 70, padding: '0 40px'}}>
            {Array.from({length: 7}).map((_, i) => (
              <div key={i} style={{transform: `scale(${sp(t, beat(25) + i * 0.08, 500, 15)})`}}><Plane size={150} color={C.orange} /></div>
            ))}
          </div>
          <div style={{...mono(32, C.orange, {marginTop: 10}), ...blurIn(t, beat(25.5), beat(30) - 0.25)}}>7 × BOMBARDIER CRJ900</div>
          <div style={{display: 'flex', justifyContent: 'center', gap: 40, marginTop: 50}}>
            {Array.from({length: 3}).map((_, i) => (
              <div key={i} style={{transform: `scale(${sp(t, beat(27) + i * 0.1, 500, 15)})`}}><Plane size={200} color={C.white} /></div>
            ))}
          </div>
          <div style={{...mono(32, C.white, {marginTop: 10}), ...blurIn(t, beat(27.5), beat(30) - 0.25)}}>3 × AIRBUS A220-300</div>
        </div>
      )}
      {/* d: revenue + profit */}
      {seg(beat(30), beat(34)) && (
        <div style={{...abs(80, 560, {width: 920}), textAlign: 'center'}}>
          <div style={{...mono(30, C.orange, {letterSpacing: '0.25em'}), ...blurIn(t, beat(30), beat(34) - 0.25)}}>2025 REVENUE</div>
          <div style={{...sans(156, C.white, 800, {marginTop: 20}), ...blurIn(t, beat(30) + 0.05, beat(34) - 0.25)}}>₦<Counter t={t} a={beat(30)} to={147} dur={0.9} />bn</div>
          <div style={{display: 'inline-block', marginTop: 24, padding: '12px 30px', borderRadius: 999, background: C.green, ...sans(44, '#7CF0B8', 700), ...blurIn(t, beat(31), beat(34) - 0.25)}}>▲ 52% in a year</div>
          <div style={{...sans(120, C.orange, 800, {marginTop: 60}), ...blurIn(t, beat(32), beat(34) - 0.25)}}>Profitable.</div>
        </div>
      )}
      {/* e: map */}
      {seg(beat(34), beat(42)) && (
        <div style={{position: 'absolute', inset: 0, opacity: io(t, beat(34), beat(34) + 0.3) * (1 - io(t, beat(42) - 0.25, beat(42)))}}>
          <div style={{...abs(80, 270, {width: 920}), ...sans(92, C.white, 800), ...blurIn(t, beat(34))}}>From Uyo<br />to Accra.</div>
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <g transform={`translate(${mx} ${my}) scale(${mapW / NG_W})`}><path d={NG_PATH} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.45)" strokeWidth={4} strokeLinejoin="round" /></g>
            {dests.map(([n, p], i) => {
              const a = beat(34.5) + i * 0.16;
              return (
                <g key={n}>
                  <path d={arc(uyo, p)} fill="none" stroke={C.orange} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, a, a + 0.5, 0, 1, inOut)} />
                  <circle cx={p[0]} cy={p[1]} r={11 * sp(t, a + 0.45, 500, 14)} fill={C.white} />
                  <text x={p[0] + (right.has(n) || n === 'ACCRA' ? 20 : -20)} y={p[1] + (n === 'CALABAR' ? 34 : n === 'P/HARCOURT' ? 40 : -16)} textAnchor={right.has(n) || n === 'ACCRA' ? 'start' : 'end'} fill="#fff" fontFamily={MONO} fontWeight={600} fontSize={26} opacity={io(t, a + 0.45, a + 0.65)}>{n}</text>
                </g>
              );
            })}
            {next.map(([n, p], i) => {
              const a = beat(38) + i * 0.16;
              return (
                <g key={n}>
                  <path d={arc(uyo, p, -0.2)} fill="none" stroke="#FFD2A8" strokeWidth={4} strokeLinecap="round" strokeDasharray="10 14" opacity={io(t, a, a + 0.4)} />
                  <text x={p[0] - 14} y={p[1] + 8} fill="#FFD2A8" fontFamily={MONO} fontWeight={600} fontSize={26} textAnchor="end" opacity={io(t, a + 0.2, a + 0.5)}>{n}</text>
                </g>
              );
            })}
            <circle cx={uyo[0]} cy={uyo[1]} r={24 + 10 * Math.sin(t * 6)} fill="none" stroke={C.orange} strokeWidth={3} opacity={0.7} />
            <circle cx={uyo[0]} cy={uyo[1]} r={16} fill={C.orange} />
            <text x={uyo[0] - 26} y={uyo[1] - 14} fill={C.orange} fontFamily={MONO} fontWeight={600} fontSize={30} textAnchor="end">UYO</text>
          </svg>
          <div style={{...abs(80, 520, {width: 920}), display: 'flex', alignItems: 'center', gap: 18, ...blurIn(t, beat(38.5))}}>
            <div style={{padding: '8px 20px', borderRadius: 999, background: '#FFD2A8', ...mono(26, C.night)}}>NEXT</div>
            <div style={sans(44, '#FFD2A8', 600)}>Douala · Malabo · Libreville</div>
          </div>
        </div>
      )}
      {/* f: Etihad */}
      {seg(beat(42), beat(46)) && (
        <div style={{...abs(80, 600, {width: 920}), textAlign: 'center'}}>
          <div style={{...mono(30, C.orange, {letterSpacing: '0.25em'}), ...blurIn(t, beat(42), beat(46) - 0.25)}}>FROM MARCH 2027</div>
          <div style={{...sans(96, C.white, 800, {marginTop: 26}), ...blurIn(t, beat(42) + 0.05, beat(46) - 0.25)}}>Abu Dhabi to Uyo<br />on one ticket.</div>
          <div style={{...serif(40, '#E8DCCB', {fontStyle: 'italic', marginTop: 30}), ...blurIn(t, beat(43), beat(46) - 0.25)}}>Interline partner of Etihad Airways.</div>
        </div>
      )}
      <Source t={t} a={beat(16) + 0.3} b={beat(46)} text={t < beat(30) ? 'Sources: Akwa Ibom State Govt via Tribune, Sept 2026 · Ibom Air' : t < beat(34) ? 'Source: Ibom Air AGM, 20 Nov 2026 (profit ₦5.485bn)' : t < beat(42) ? 'Sources: ibomair.com · Vanguard, Sept 2026 (planned routes)' : 'Source: Etihad Airways & Ibom Air, 5 Oct 2026'} />
    </AbsoluteFill>
  );
};

// ================= 5 | THE EXPERIENCE — orange (44.01 – 52.74) =================
export const Exp: React.FC = () => {
  const t = useT(beat(46));
  const cards = [
    {src: 'img/cabin.jpg', w: 900, h: 600, line: 'Seats designed for complete comfort.', at: beat(46)},
    {src: 'img/window.jpg', w: 900, h: 681, line: 'Pick your seat when you book.', at: beat(50)},
    {src: 'img/flyer.png', w: 836, h: 462, line: 'Ibom Flyer rewards: Green, Orange, Top.', at: beat(54)},
  ];
  const tag = beat(58);
  return (
    <AbsoluteFill style={{background: C.orange, overflow: 'hidden'}}>
      <Img src={staticFile('brand/mark-white.svg')} style={{position: 'absolute', left: -160, top: 1100, width: 900, opacity: 0.1, transform: `rotate(${-8 + t * 0.6}deg)`}} />
      {cards.map((c, i) => {
        const next = i < 2 ? cards[i + 1].at : tag;
        if (t < c.at - 0.05 || t > next + 0.05) return null;
        const e = sp(t, c.at, 240, 22);
        const out = io(t, next - 0.22, next, 0, 1, expoIn);
        const isImg = c.src.endsWith('.jpg');
        return (
          <div key={i} style={{position: 'absolute', inset: 0, opacity: 1 - out}}>
            <div style={{...abs((1080 - c.w) / 2, 420 + (1 - e) * 260), width: c.w, height: c.h, borderRadius: isImg ? 36 : 0, overflow: isImg ? 'hidden' : 'visible', boxShadow: isImg ? '0 40px 80px rgba(120,40,0,0.45)' : undefined, transform: `scale(${0.94 + 0.06 * e}) rotate(${(1 - e) * (i % 2 ? 4 : -4)}deg)`, opacity: io(t, c.at, c.at + 0.25)}}>
              <Img src={staticFile(c.src)} style={{width: c.w, height: c.h, objectFit: 'cover', filter: isImg ? undefined : 'drop-shadow(0 30px 40px rgba(120,40,0,0.45))'}} />
            </div>
            <div style={{...abs(90, 1200, {width: 900}), ...sans(76, C.white, 800), ...blurIn(t, c.at + 0.15)}}>{c.line}</div>
          </div>
        );
      })}
      {t >= tag - 0.05 && (
        <AbsoluteFill style={{background: C.green, clipPath: `circle(${io(t, tag, tag + 0.45, 0, 1500)}px at 540px 960px)`}}>
          <div style={{...center(540, 900), width: 960, textAlign: 'center'}}>
            <Img src={staticFile('brand/mark.svg')} style={{width: 180, ...blurIn(t, tag + 0.1)}} />
            <div style={{...sans(104, C.white, 800, {marginTop: 40}), ...blurIn(t, tag + 0.2)}}>Experience service</div>
            <div style={{...sans(104, C.orange, 800), ...blurIn(t, tag + 0.4)}}>at a new altitude.</div>
          </div>
        </AbsoluteFill>
      )}
      <Source t={t} a={beat(46) + 0.3} b={tag} text="ibomair.com · on board & Ibom Flyer" color="rgba(255,255,255,0.8)" />
    </AbsoluteFill>
  );
};

// ================= 6 | END CARD (52.74 – 57.65, still from ~54) =================
export const End: React.FC = () => {
  const t = useT(beat(62));
  const a = beat(62);
  const enter = (s: number, d = 30): React.CSSProperties => ({opacity: io(t, s, s + 0.4), transform: `translateY(${io(t, s, s + 0.4, d, 0)}px)`});
  const cities = ['UYO', 'ABUJA', 'ACCRA', 'CALABAR', 'ENUGU', 'LAGOS', 'P/HARCOURT'];
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 120% 40% at 50% 112%, rgba(241,112,18,0.35), transparent 70%)`}} />
      <div style={{position: 'absolute', top: 640, width: 1080, display: 'flex', justifyContent: 'center', ...enter(a + 0.05, 40)}}>
        <Img src={staticFile('brand/logo.svg')} style={{width: 760}} />
      </div>
      <div style={{position: 'absolute', top: 960, width: 1080, textAlign: 'center', ...sans(56, C.green, 700), ...enter(a + 0.35)}}>Experience service at a new altitude.</div>
      <div style={{position: 'absolute', top: 1080, width: 1080, display: 'flex', justifyContent: 'center', ...enter(a + 0.6, 20)}}>
        <div style={{padding: '22px 54px', borderRadius: 999, background: C.orange, ...sans(46, C.white, 700, {letterSpacing: '0'})}}>Book at ibomair.com</div>
      </div>
      <div style={{position: 'absolute', top: 1230, width: 1080, textAlign: 'center', ...mono(34, C.green), ...enter(a + 0.8, 0)}}>@ibomairlines</div>
      <div style={{...abs(0, 1440, {width: 1080}), display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '14px 26px', padding: '0 70px', ...enter(a + 1.0, 0)}}>
        {cities.map((c) => <div key={c} style={mono(26, '#8C7A69')}>{c}</div>)}
      </div>
    </AbsoluteFill>
  );
};

// ================= 7 | CREDIT (57.65 – 60) =================
export const Credit: React.FC = () => {
  const t = useT(0);
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  return (
    <AbsoluteFill style={{background: '#04140E', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 820px, rgba(241,112,18,0.32) 0%, transparent 45%)'}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.orange} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25), boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(241,112,18,0.4)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...sans(84, C.white, 700, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5)}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1258, width: 300, height: 4, background: C.orange, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1292, width: 1080, textAlign: 'center', ...sans(38, '#F3DCC8', 600, {letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: io(t, 2.05, 2.35, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};
export const _unused = {B, NG_H};
