import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {NG_CITIES, NG_PATH, NG_W} from './nigeria';
import {bb, C, DROP, ERAS, FPS, ILORIN, SANS, SERIF, TYPE} from './theme';
import {expoIn, expoOut, Flash, inOut, io, Rings, Shards, snap} from './fx';

const useT = (off: number) => useCurrentFrame() / FPS + off;
const sp = (t: number, at: number, k = 300, d = 20) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, e: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...e});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const serif = (s: number, c: string = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SERIF, fontWeight: 700, fontSize: s, lineHeight: 1.14, color: c, letterSpacing: '-0.01em', ...e});
const type = (s: number, c: string = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: TYPE, fontSize: s, lineHeight: 1.3, color: c, ...e});
const eras = (s: number, c: string = C.white, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: ERAS, fontSize: s, lineHeight: 1.0, color: c, letterSpacing: '-0.01em', ...e});
const sans = (s: number, c: string = C.white, w = 600, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SANS, fontWeight: w, fontSize: s, lineHeight: 1.25, color: c, ...e});
const archival: React.CSSProperties = {filter: 'grayscale(1) contrast(1.15) sepia(0.28)', mixBlendMode: 'multiply'};
const blurIn = (t: number, a: number, out?: number, dy = 26): React.CSSProperties => {
  const p = io(t, a, a + 0.38);
  const q = out === undefined ? 0 : io(t, out, out + 0.2, 0, 1, expoIn);
  return {opacity: p * (1 - q), filter: `blur(${(1 - p) * 14 + q * 12}px)`, transform: `translateY(${(1 - p) * dy}px)`};
};

// ================= documentary kit =================
const Paper: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C.paper}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={3} seed={7} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.22 0" /></filter>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={Math.floor(f / 2) % 50} /><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0.16 0" /></filter>
      <rect width={1080} height={1920} filter="url(#fib)" />
      <rect width={1080} height={1920} filter="url(#grain)" />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(60,40,15,0.3) 100%)'}} />
  </AbsoluteFill>
);
const jag = (w: number, h: number, seed: string, amp = 7) => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 22) pts.push(`${x}px ${random(seed + 't' + x) * amp}px`);
  for (let y = 0; y <= h; y += 22) pts.push(`${w - random(seed + 'r' + y) * amp}px ${y}px`);
  for (let x = w; x >= 0; x -= 22) pts.push(`${x}px ${h - random(seed + 'b' + x) * amp}px`);
  for (let y = h; y >= 0; y -= 22) pts.push(`${random(seed + 'l' + y) * amp}px ${y}px`);
  return `polygon(${pts.join(',')})`;
};
const Card: React.FC<{x: number; y: number; w: number; h: number; rot?: number; seed: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, rot = 0, seed, bg = '#F7F0DF', children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 12px 16px rgba(40,25,5,0.32))', ...style}}>
    <div style={{position: 'absolute', inset: 0, background: bg, clipPath: jag(w, h, seed)}} />
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);
const Typed: React.FC<{t: number; at: number; text: string; cps?: number; style?: React.CSSProperties; caret?: boolean}> = ({t, at, text, cps = 30, style, caret = true}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((t - at) * cps)));
  const done = n >= text.length;
  return <div style={style}>{text.slice(0, n)}{caret && t >= at && (!done || Math.floor(t * 2) % 2 === 0) ? <span style={{opacity: 0.7}}>▌</span> : null}</div>;
};
const Hi: React.FC<{t: number; at: number; children: React.ReactNode; color?: string}> = ({t, at, children, color = C.hi}) => (
  <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -8, right: -8, top: '22%', bottom: '4%', background: color, opacity: 0.85, transformOrigin: 'left', transform: `scaleX(${io(t, at, at + 0.35, 0, 1, inOut)}) skewX(-6deg)`, borderRadius: 4}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string}> = ({t, at, text, x, y, rot = -8, size = 64, color = C.marker}) => {
  if (t < at) return null;
  const s = sp(t, at, 520, 18);
  return (
    <div style={center(x, y)}>
      <div style={{transform: `rotate(${rot}deg) scale(${2 - s})`, opacity: Math.min(1, (t - at) * 10) * 0.92, border: `6px solid ${color}`, padding: '8px 24px', borderRadius: 8, ...type(size, color, {letterSpacing: '0.06em', whiteSpace: 'nowrap'}), mixBlendMode: 'multiply'}}>{text}</div>
    </div>
  );
};
const Source: React.FC<{t: number; a: number; b: number; text: string; dark?: boolean}> = ({t, a, b, text, dark}) => (
  <div style={{...abs(90, 1560, {width: 900}), opacity: io(t, a, a + 0.3) * (1 - io(t, b - 0.3, b)), ...type(26, dark ? 'rgba(255,255,255,0.6)' : C.ink, {opacity: dark ? 1 : 0.7})}}>{text}</div>
);
const Slash: React.FC<{t: number; at: number; w: number}> = ({t, at, w}) => (
  <svg width={w} height={120} style={{position: 'absolute', left: -10, top: 10, overflow: 'visible'}}>
    <path d={`M 10 100 L ${w} 15`} stroke={C.marker} strokeWidth={12} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, at, at + 0.22, 0, 1, inOut)} />
  </svg>
);
const NgMap: React.FC<{w: number; t: number; pins: {k: [number, number]; at: number; label: string; big?: boolean}[]; trail?: number}> = ({w, t, pins, trail}) => {
  const s = w / NG_W;
  return (
    <svg width={w} height={w * 0.81} viewBox={`0 0 ${NG_W} 810`} style={{overflow: 'visible'}}>
      <path d={NG_PATH} fill="rgba(28,26,22,0.06)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {pins.map((p, i) => i > 0 && trail !== undefined ? (
        <path key={'l' + i} d={`M ${pins[0].k[0]} ${pins[0].k[1]} Q ${(pins[0].k[0] + p.k[0]) / 2 + 60} ${(pins[0].k[1] + p.k[1]) / 2 - 80} ${p.k[0]} ${p.k[1]}`} fill="none" stroke={C.marker} strokeWidth={6} strokeDasharray="14 12" opacity={io(t, p.at - 0.3, p.at)} />
      ) : null)}
      {pins.map((p, i) => {
        const k = sp(t, p.at, 500, 14);
        return (
          <g key={i} opacity={t >= p.at ? 1 : 0}>
            <circle cx={p.k[0]} cy={p.k[1]} r={(p.big ? 26 : 17) * k} fill={C.marker} />
            {p.big && <circle cx={p.k[0]} cy={p.k[1]} r={46 + 14 * Math.sin(t * 5)} fill="none" stroke={C.marker} strokeWidth={5} opacity={0.6} />}
            <text x={p.k[0] + (p.big ? 40 : 28)} y={p.k[1] + 14} fontFamily={TYPE} fontSize={(p.big ? 54 : 40) / (s * 1.6)} fill={C.ink} opacity={io(t, p.at + 0.1, p.at + 0.3)}>{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
};
function jagTear(left: boolean) {
  const pts: string[] = [];
  for (let y = 0; y <= 1920; y += 40) pts.push(`${540 + (random('tear' + y) - 0.5) * 70}px ${y}px`);
  return left ? `polygon(0 0, ${pts.join(',')}, 0 1920px)` : `polygon(1080px 0, ${pts.join(',')}, 1080px 1920px)`;
}

// ================= 1 | THE DOCUMENTARY (0 – 31.85) =================
export const Vox: React.FC = () => {
  const t = useT(0);
  const f = useCurrentFrame();
  const win = (a: number, b: number) => t >= a - 0.05 && t < b + 0.05;
  const fade = (a: number, b: number) => io(t, a, a + 0.25) * (1 - io(t, b - 0.25, b, 0, 1, expoIn));
  const tear = io(t, 31.25, 31.85, 0, 1, expoIn);
  const drift = 1 + t * 0.0012;
  const notes = [
    {txt: 'Chinese-owned?', x: 90, y: 560, r: -6, at: 8.0, cut: 14.9},
    {txt: 'Indian roots?', x: 520, y: 760, r: 5, at: 9.2, cut: 15.3},
    {txt: 'A foreign chain?', x: 150, y: 990, r: 3, at: 10.4, cut: 15.7},
  ];
  const mapPins = [
    {k: ILORIN, at: DROP + 0.25, label: 'ILORIN', big: true},
  ];
  const spread = [
    {k: ILORIN, at: 28.2, label: 'ILORIN', big: true},
    {k: NG_CITIES['Ibadan'], at: 28.55, label: 'IBADAN'},
    {k: NG_CITIES['Lagos'], at: 28.9, label: 'LAGOS'},
    {k: NG_CITIES['Abuja'], at: 29.25, label: 'ABUJA'},
  ];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {[0, 1].map((side) => (
        <div key={side} style={{position: 'absolute', inset: 0, clipPath: jagTear(side === 0), transform: `translateX(${(side === 0 ? -1 : 1) * tear * 760}px) rotate(${(side === 0 ? -1 : 1) * tear * 5}deg)`}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${drift})`, transformOrigin: '50% 45%'}}>
            <Paper f={f} />
            {/* V1 — the crowd in Ibadan */}
            {win(0, 6.4) && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(0, 6.4)}}>
                <Typed t={t} at={0.2} text="MAY 2024 · RING ROAD, IBADAN" cps={26} caret={false} style={{...abs(90, 290), ...type(34, C.ink, {letterSpacing: '0.18em', opacity: 0.8})}} />
                <Card x={70 + (1 - sp(t, 0.7, 220, 22)) * 980} y={400} w={940} h={520} rot={-1.5} seed="clip" bg="#F4EEDD">
                  <div style={{padding: '44px 54px'}}>
                    <div style={type(28, C.ink, {letterSpacing: '0.2em', opacity: 0.75})}>NIGERIAN TRIBUNE · JULY 2025</div>
                    <div style={{height: 3, background: C.ink, opacity: 0.6, margin: '18px 0 26px'}} />
                    <div style={serif(66, C.ink)}>Item7go: The game changer in QSR, feeding the nation</div>
                  </div>
                </Card>
                <div style={{...abs(90, 1040, {width: 900}), ...serif(64, C.ink, {fontWeight: 400, fontStyle: 'italic'}), ...blurIn(t, 2.6)}}>
                  “It felt as if a <Hi t={t} at={3.4}>festival</Hi> was in full swing.”
                </div>
                <div style={{...abs(90, 1260, {width: 900}), ...type(40, C.ink), ...blurIn(t, 4.1)}}>A new restaurant opened. The crowd came in droves.</div>
                <Source t={t} a={1.0} b={6.4} text="Source: Nigerian Tribune, 6 July 2025" />
              </div>
            )}
            {/* V2 — the rumours */}
            {win(6.4, 17.6) && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(6.4, 17.6)}}>
                <div style={{...abs(90, 300, {width: 900}), ...serif(70), ...blurIn(t, 6.5)}}>Then the rumours started.</div>
                {notes.map((n, i) => t >= n.at - 0.1 && (
                  <div key={i} style={{...abs(n.x, n.y + (1 - sp(t, n.at, 320, 18)) * 50), width: 470, height: 200, background: '#FFE97A', transform: `rotate(${n.r}deg)`, boxShadow: '0 14px 24px rgba(60,40,0,0.3)', opacity: io(t, n.at - 0.1, n.at + 0.1)}}>
                    <div style={{position: 'absolute', left: 175, top: -18, width: 120, height: 36, background: 'rgba(255,255,255,0.55)', transform: 'rotate(-3deg)'}} />
                    <div style={{padding: '58px 30px 0', ...serif(54, C.ink, {fontWeight: 400})}}>{n.txt}</div>
                    <Slash t={t} at={n.cut} w={470} />
                  </div>
                ))}
                <Card x={90} y={1250} w={900} h={210} rot={1} seed="quote">
                  <div style={{padding: '30px 40px'}}>
                    <Typed t={t} at={11.8} text="“Most agreed the brand seemed far from being local.”" cps={34} style={type(40)} />
                    <div style={{...type(24, C.marker, {marginTop: 10, letterSpacing: '0.12em'}), opacity: io(t, 13.4, 13.6)}}>— NIGERIAN TRIBUNE</div>
                  </div>
                </Card>
                <Stamp t={t} at={16.2} text="WRONG." x={540} y={860} rot={-10} size={120} />
              </div>
            )}
            {/* V3 — the silence */}
            {win(17.6, DROP) && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(17.6, DROP + 0.05)}}>
                <Typed t={t} at={17.75} text="The truth?" cps={16} style={{...center(540, 900), ...type(84), whiteSpace: 'nowrap'}} />
              </div>
            )}
            {/* V4 — 2012, Ilorin */}
            {win(DROP, 25.0) && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(DROP, 25.0)}}>
                <div style={{...abs(80, 230), ...serif(250, C.marker), transform: `scale(${1.5 - 0.5 * sp(t, DROP, 520, 16)})`, transformOrigin: 'left top'}}>2012</div>
                <div style={{...abs(90, 530, {width: 900}), ...serif(56), ...blurIn(t, DROP + 0.4)}}>Ilorin, Kwara State.</div>
                <div style={abs(170, 650)}><NgMap w={740} t={t} pins={mapPins} /></div>
                <Card x={70} y={1200} w={940} h={330} rot={-1} seed="file" bg="#F6F1E2">
                  <div style={{padding: '34px 46px'}}>
                    <div style={type(28, C.marker, {letterSpacing: '0.2em'})}>A SMALL FOOD STALL NEAR UNILORIN</div>
                    <Typed t={t} at={20.9} text="Founder: Ibigbemi Oloruntobi" cps={30} style={{...type(46), marginTop: 22}} />
                    <Typed t={t} at={22.3} text="Physics graduate. Feeding students quick, affordable meals." cps={38} style={{...type(34), marginTop: 14}} />
                  </div>
                </Card>
                <Source t={t} a={DROP + 0.5} b={25.0} text="Source: BusinessDay — founders behind Nigeria's fast-food brands" />
              </div>
            )}
            {/* V5 — the name */}
            {win(25.0, 28.0) && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(25.0, 28.0)}}>
                <Card x={90} y={560} w={900} h={560} rot={1.5} seed="dict" bg="#FBF6E8">
                  <div style={{padding: '60px 60px'}}>
                    <div style={serif(120)}>item 7</div>
                    <div style={{...type(34, C.ink, {opacity: 0.7, marginTop: 6})}}>/ˈaɪtəm ˈsɛvən/ · noun · Nigerian slang</div>
                    <div style={{height: 3, background: C.ink, opacity: 0.3, margin: '30px 0'}} />
                    <div style={{...serif(78, C.ink, {fontWeight: 400})}}>1. <Hi t={t} at={26.0}>Food.</Hi></div>
                  </div>
                </Card>
                <div style={{...abs(90, 1240, {width: 900}), ...type(44), ...blurIn(t, 26.6)}}>Party jollof. Shawarma. Affordable.</div>
                <Source t={t} a={25.2} b={28.0} text="Source: BusinessDay" />
              </div>
            )}
            {/* V6 — the spread + the promise */}
            {win(28.0, 31.85) && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 28.0, 28.25)}}>
                <div style={abs(130, 300)}><NgMap w={820} t={t} pins={spread} trail={1} /></div>
                <Card x={70} y={1060} w={940} h={300} rot={-1} seed="cust">
                  <div style={{padding: '32px 44px'}}>
                    <div style={type(38)}>“How they maintain the same quality and portions at Bodija and Ring Road baffles me.”</div>
                    <div style={{...type(24, C.marker, {marginTop: 14, letterSpacing: '0.12em'})}}>— MOROSAYO, CUSTOMER · NIGERIAN TRIBUNE</div>
                  </div>
                </Card>
                <div style={{...abs(90, 1420, {width: 900}), ...serif(64), ...blurIn(t, 30.2)}}>One mission: <Hi t={t} at={30.6} color="#FF6B6B">feed the nation.</Hi></div>
              </div>
            )}
          </div>
        </div>
      ))}
      <Shards f={f} start={Math.round(31.3 * FPS)} x={540} y={960} colors={[C.paper, '#D9CCAE', C.red, C.yellow]} count={44} spread={1050} life={14} />
    </AbsoluteFill>
  );
};

// ================= brand kit =================
const Swoosh: React.FC<{side: 'l' | 'r'; size: number; color?: string}> = ({side, size, color = C.red}) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 34 48" style={{overflow: 'visible', transform: side === 'r' ? 'scale(-1,-1)' : undefined}}>
    <path d="M33.68 0C12.08 10.39 5.98 20.7 4.97 44.89C-4.62 13.91-1.19 2.72 33.68 0Z" fill={color} />
  </svg>
);
const BlackStage: React.FC<{t: number; children?: React.ReactNode; glow?: string}> = ({t, children, glow = 'rgba(255,1,26,0.28)'}) => (
  <AbsoluteFill style={{background: C.black, overflow: 'hidden'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 90% 55% at 50% ${42 + 3 * Math.sin(t * 0.8)}%, ${glow}, transparent 70%)`}} />
    {children}
  </AbsoluteFill>
);
// jollof pack illustration
const Jollof: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.8} viewBox="0 0 500 400">
    <ellipse cx={250} cy={350} rx={220} ry={30} fill="rgba(0,0,0,0.35)" />
    <path d="M40 170 L460 170 L420 340 Q250 380 80 340 Z" fill="#111" stroke="#2A2A2A" strokeWidth={4} />
    <path d="M40 170 L460 170 L452 205 Q250 230 48 205 Z" fill={C.red} />
    <ellipse cx={250} cy={170} rx={210} ry={52} fill="#C8401A" />
    {Array.from({length: 230}).map((_, i) => {
      const a = random('ja' + i) * Math.PI * 2, r = Math.sqrt(random('jr' + i));
      const x = 250 + Math.cos(a) * r * 195, y = 165 + Math.sin(a) * r * 44 - (1 - r) * 30;
      return <ellipse key={i} cx={x} cy={y} rx={7} ry={3.2} transform={`rotate(${random('jt' + i) * 180} ${x} ${y})`} fill={['#E8582A', '#F07A2D', '#D94A1F', '#F5934A'][i % 4]} />;
    })}
    {[[150, 150], [190, 138], [320, 150]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={34} ry={20} fill="#E0901C" /><ellipse cx={x} cy={y} rx={24} ry={12} fill="#F7C04A" /></g>)}
    <path d="M300 120 q 60 -30 90 10 q 10 25 -25 40 q -50 10 -70 -20 Z" fill="#8A3B12" />
    <path d="M300 120 q 60 -30 90 10 q -40 -18 -90 -10 Z" fill="#B35A1F" />
    {[[230, 118], [265, 112], [212, 128]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#3FA34D" />)}
  </svg>
);
const Shawarma: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 1.3} viewBox="0 0 300 390">
    <ellipse cx={150} cy={372} rx={110} ry={16} fill="rgba(0,0,0,0.35)" />
    <path d="M60 80 Q150 40 240 80 L200 360 Q150 380 100 360 Z" fill="#F2D9A8" />
    <path d="M70 70 Q120 20 150 60 Q180 10 230 70 Q205 95 150 92 Q95 95 70 70Z" fill="#7A3E1C" />
    {[[100, 60], [140, 50], [185, 58], [120, 74], [168, 72]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={i % 2 ? '#4CAF50' : '#E8D27A'} />)}
    <path d="M78 150 L222 150 L205 360 Q150 380 95 360 Z" fill="#E9E9E9" />
    <path d="M78 150 L222 150 L218 190 L82 190 Z" fill={C.red} />
    <text x={150} y={180} textAnchor="middle" fontFamily={ERAS} fontSize={30} fill="#fff">item7go</text>
    {[220, 260, 300, 340].map((y) => <path key={y} d={`M${92 + (y - 150) * 0.03} ${y} L${208 - (y - 150) * 0.03} ${y}`} stroke="#CFCFCF" strokeWidth={3} />)}
  </svg>
);

// ================= 2 | FEED THE NATION (31.6 – 33.48) =================
export const Feed: React.FC = () => {
  const t = useT(31.6);
  const f = useCurrentFrame();
  return (
    <BlackStage t={t}>
      <Rings cx={540} cy={900} radii={[200 + 700 * io(t, 31.65, 32.6), 380 + 800 * io(t, 31.7, 32.9)]} color={C.red} width={16} opacity={1 - io(t, 32.3, 32.9)} />
      <div style={{...center(540, 900), textAlign: 'center'}}>
        {['FEED', 'THE', 'NATION.'].map((w, i) => {
          const at = 31.7 + i * 0.22;
          return <div key={i} style={{...eras(i === 2 ? 210 : 190, i === 2 ? C.red : C.white), opacity: io(t, at, at + 0.06), transform: `scale(${1.8 - 0.8 * sp(t, at, 520, 16)})`}}>{w}</div>;
        })}
      </div>
      <div style={{...abs(120, 520), transform: `rotate(-14deg) scale(${sp(t, 32.4, 500, 14)})`}}><Swoosh side="l" size={150} /></div>
      <div style={{...abs(820, 1130), transform: `rotate(-14deg) scale(${sp(t, 32.5, 500, 14)})`}}><Swoosh side="r" size={150} /></div>
      <Flash f={f} at={1} len={4} color={C.white} peak={0.8} />
    </BlackStage>
  );
};

// ================= 3 | READY · SET · GO (33.48 – 36.26) — voice: 33.56 / 34.52 / 35.24 =================
export const RSG: React.FC = () => {
  const t = useT(bb(4));
  const f = useCurrentFrame();
  const words = [{src: 'brand/ready.svg', w: 149, at: 33.56, bg: C.black}, {src: 'brand/set.svg', w: 88, at: 34.52, bg: C.red2}, {src: 'brand/go.svg', w: 79, at: 35.24, bg: C.black}];
  const idx = words.filter((w) => t >= w.at - 0.06).length - 1;
  const cur = words[Math.max(0, idx)];
  return (
    <AbsoluteFill style={{background: cur.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.08), transparent 65%)'}} />
      {idx >= 0 && (
        <div key={idx} style={{...center(540, 900)}}>
          <Img src={staticFile(cur.src)} style={{width: cur.w * 6, transform: `scale(${(1.35 - 0.35 * sp(t, cur.at, 520, 16)) / 1})`, filter: idx === 1 ? 'brightness(0) invert(1)' : undefined}} />
        </div>
      )}
      <div style={{...abs(0, 1300, {width: 1080}), textAlign: 'center', ...sans(46, 'rgba(255,255,255,0.85)', 600), opacity: io(t, 33.6, 33.8)}}>
        {['Download the app', 'Make your order', 'Pick it up'][Math.max(0, idx)]}
      </div>
      {words.map((w, i) => <Flash key={i} f={f} at={Math.round((w.at - bb(4)) * FPS)} len={3} color={C.white} peak={0.35} />)}
    </AbsoluteFill>
  );
};

// ================= 4 | HOW IT WORKS (36.26 – 43.23) =================
export const How: React.FC = () => {
  const t = useT(bb(10));
  const steps = [
    {n: '01', word: 'ready', title: 'Download the app.', body: 'App Store · Play Store · Web App', at: bb(10)},
    {n: '02', word: 'set', title: 'Make your order.', body: 'Pick your favourite item 7, customise it, choose the closest pick-up point.', at: bb(15)},
    {n: '03', word: 'go', title: 'Pick it up.', body: "When it's ready, you get notified. Walk in, walk out.", at: bb(20)},
  ];
  const idx = steps.filter((s) => t >= s.at).length - 1;
  const phoneIn = sp(t, bb(10) + 0.1, 200, 22);
  return (
    <BlackStage t={t}>
      <div style={{...abs(80, 250), ...sans(30, C.yellow, 700, {letterSpacing: '0.24em'}), ...blurIn(t, bb(10))}}>HOW IT WORKS</div>
      {/* phone at native size (296 x 675), gently floating */}
      <div style={{...abs(700, 560 + (1 - phoneIn) * 900 + 10 * Math.sin(t * 1.6)), transform: `rotate(${6 - 2 * Math.sin(t * 0.9)}deg)`}}>
        <Img src={staticFile('img/phone_app.png')} style={{width: 296, filter: 'drop-shadow(0 40px 60px rgba(255,1,26,0.35))'}} />
      </div>
      {steps.map((s, i) => {
        if (i !== idx) return null;
        return (
          <div key={i} style={{position: 'absolute', inset: 0}}>
            <div style={{...abs(80, 350), ...eras(240, 'rgba(255,255,255,0.08)'), ...blurIn(t, s.at, undefined, 40)}}>{s.n}</div>
            <div style={{...abs(80, 600, {width: 600}), ...blurIn(t, s.at + 0.05)}}>
              <Img src={staticFile(`brand/${s.word}.svg`)} style={{height: 150, filter: s.word === 'set' ? undefined : undefined}} />
            </div>
            <div style={{...abs(80, 820, {width: 590}), ...eras(92, C.white), ...blurIn(t, s.at + 0.15)}}>{s.title}</div>
            <div style={{...abs(80, 1050, {width: 580}), ...sans(40, 'rgba(255,255,255,0.78)', 500), ...blurIn(t, s.at + 0.3)}}>{s.body}</div>
          </div>
        );
      })}
      <div style={{...abs(80, 1440, {width: 920}), display: 'flex', gap: 14}}>
        {steps.map((s, i) => <div key={i} style={{flex: 1, height: 10, borderRadius: 5, background: i <= idx ? C.red : 'rgba(255,255,255,0.15)'}} />)}
      </div>
      <Source t={t} a={bb(10) + 0.3} b={bb(25)} text="item7go.com — How it works" dark />
    </BlackStage>
  );
};

// ================= 5 | READY ON ARRIVAL (43.23 – 46.95) =================
export const Ready: React.FC = () => {
  const t = useT(bb(25));
  const a = bb(25);
  return (
    <AbsoluteFill style={{background: C.red, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.18), transparent 60%)'}} />
      <div style={{...abs(-200, 1100), opacity: 0.18, transform: `rotate(${-20 + t * 2}deg)`}}><Swoosh side="l" size={700} color={C.black} /></div>
      <div style={{...abs(80, 380, {width: 940})}}>
        <div style={{...eras(150, C.white), ...blurIn(t, a)}}>Your food,</div>
        <div style={{...eras(150, C.yellow), ...blurIn(t, a + 0.25)}}>ready on</div>
        <div style={{...eras(150, C.yellow), ...blurIn(t, a + 0.45)}}>arrival.</div>
      </div>
      {[['No queues.', bb(28)], ['Order for someone else too.', bb(29.5)], ['Open 8AM – 11PM.', bb(31)]].map(([s, at], i) => (
        <div key={i} style={{...abs(80, 1000 + i * 120), display: 'flex', alignItems: 'center', gap: 22, ...blurIn(t, at as number)}}>
          <div style={{width: 54, height: 54, borderRadius: 27, background: C.black, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={30} height={30} viewBox="0 0 24 24"><path d="M4 12.5 L10 18 L20 6" stroke={C.yellow} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div style={sans(50, C.white, 700)}>{s as string}</div>
        </div>
      ))}
      <Source t={t} a={a + 0.3} b={bb(33)} text="item7go.com FAQ · standard pick-up hours, may vary by outlet" dark />
    </AbsoluteFill>
  );
};

// ================= 6 | MENU (46.95 – 51.12) =================
export const Menu: React.FC = () => {
  const t = useT(bb(33));
  const a = bb(33);
  return (
    <BlackStage t={t} glow="rgba(255,213,0,0.18)">
      <div style={{...abs(80, 260, {width: 920}), textAlign: 'center'}}>
        <div style={{...eras(96, C.white), ...blurIn(t, a)}}>Affordability.</div>
        <div style={{...eras(96, C.white), ...blurIn(t, a + 0.46)}}>Quality.</div>
        <div style={{...eras(96, C.yellow), ...blurIn(t, a + 0.93)}}>And now EASE.</div>
      </div>
      <div style={{...abs(60, 860), transform: `translateY(${(1 - sp(t, a + 1.3, 260, 18)) * 600}px) rotate(-4deg)`}}><Jollof w={600} /></div>
      <div style={{...abs(680, 800), transform: `translateY(${(1 - sp(t, a + 1.5, 260, 18)) * 700}px) rotate(8deg)`}}><Shawarma w={300} /></div>
      {[['PARTY JOLLOF', 120, 1360, a + 1.9, -4], ['SHAWARMA', 690, 1290, a + 2.1, 6]].map(([s, x, y, at, r], i) => (
        <div key={i} style={{...abs(x as number, y as number), transform: `rotate(${r}deg) scale(${sp(t, at as number, 520, 14)})`, padding: '12px 26px', borderRadius: 14, background: C.yellow, ...eras(44, C.black), boxShadow: '0 0 0 5px #fff, 0 14px 30px rgba(0,0,0,0.4)'}}>{s as string}</div>
      ))}
      <Source t={t} a={a + 0.3} b={bb(42)} text="Item7go app · “Affordability, quality, and now EASE”" dark />
    </BlackStage>
  );
};

// ================= 7 | END (51.12 – 55.77), voice “Item seven go. Feed the nation!” at 51.5 =================
export const End: React.FC = () => {
  const t = useT(bb(42));
  const a = bb(42);
  const enter = (s: number, d = 30): React.CSSProperties => ({opacity: io(t, s, s + 0.4), transform: `translateY(${io(t, s, s + 0.4, d, 0)}px)`});
  return (
    <BlackStage t={t}>
      <div style={{position: 'absolute', top: 600, width: 1080, display: 'flex', justifyContent: 'center', ...enter(a + 0.05, 40)}}>
        <Img src={staticFile('brand/logo.svg')} style={{width: 860, transform: `scale(${1.08 - 0.08 * sp(t, a + 0.05, 260, 20)})`}} />
      </div>
      <div style={{position: 'absolute', top: 900, width: 1080, textAlign: 'center', ...eras(66, C.white), ...enter(a + 0.4)}}>Ready on arrival.</div>
      <div style={{position: 'absolute', top: 1020, width: 1080, display: 'flex', justifyContent: 'center', gap: 18, ...enter(a + 0.65, 20)}}>
        {['App Store', 'Play Store', 'Web App'].map((s) => <div key={s} style={{padding: '18px 34px', borderRadius: 999, background: C.white, ...sans(36, C.black, 700)}}>{s}</div>)}
      </div>
      <div style={{position: 'absolute', top: 1170, width: 1080, textAlign: 'center', ...sans(40, 'rgba(255,255,255,0.85)', 600), ...enter(a + 0.85, 0)}}>item7go.com · TikTok @item7go</div>
      <div style={{position: 'absolute', top: 1290, width: 1080, display: 'flex', justifyContent: 'center', ...enter(a + 1.05, 10)}}>
        <div style={{padding: '14px 34px', borderRadius: 14, background: C.red, transform: 'rotate(-3deg)', ...eras(52, C.white), boxShadow: '0 0 0 5px #fff'}}>#FeedTheNation</div>
      </div>
    </BlackStage>
  );
};

// ================= 8 | CREDIT (55.77 – 58.5) =================
export const Credit: React.FC = () => {
  const t = useT(0);
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  return (
    <AbsoluteFill style={{background: '#0B0606', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 820px, rgba(255,1,26,0.3) 0%, transparent 45%)'}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.yellow} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25), boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(255,1,26,0.4)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...sans(84, C.white, 700, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5)}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1258, width: 300, height: 4, background: C.yellow, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1292, width: 1080, textAlign: 'center', ...sans(38, '#F4D9D9', 600, {letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: io(t, 2.4, 2.73, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};
export const _keep = {interpolate, archival, expoOut};
