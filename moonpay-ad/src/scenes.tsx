import React from 'react';
import {AbsoluteFill, getInputProps, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';

// render with --props='{"noCredit":true}' for the version that ends on the end card
const NO_CREDIT = Boolean((getInputProps() as {noCredit?: boolean}).noCredit);
import {MIAMI, US_H, US_PATH, US_W} from './usa';
import {C, FPS, SANS, SERIF, TYPE} from './theme';
import {expoIn, expoOut, Flash, Icon, inOut, io, Rings, Shards, snap} from './fx';
import {Bank, CardDrawing, CardSticker, Coin, CoinDrawing, CoinKind, EngravedMoon, Globe, MoonMark, MoonSticker, Rocket, stickerFilter} from './art';

const useT = () => useCurrentFrame() / FPS;
const sp = (t: number, at: number, k = 300, d = 20) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, e: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...e});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const serif = (s: number, c = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SERIF, fontWeight: 700, fontSize: s, lineHeight: 1.12, color: c, letterSpacing: '-0.01em', ...e});
const type = (s: number, c = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: TYPE, fontSize: s, lineHeight: 1.3, color: c, ...e});
const sans = (s: number, c = C.deep, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SANS, fontWeight: 800, fontSize: s, lineHeight: 1.0, color: c, letterSpacing: '-0.03em', ...e});

// ================= documentary kit =================
const Paper: React.FC<{f: number}> = ({f}) => {
  const seed = Math.floor(f / 2) % 50;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <filter id="fib"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves={3} seed={3} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.25  0 0 0 0.22 0" /></filter>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={1} seed={seed} /><feColorMatrix values="0 0 0 0 0.1  0 0 0 0 0.08  0 0 0 0 0.05  0 0 0 0.16 0" /></filter>
        <rect width={1080} height={1920} filter="url(#fib)" />
        <rect width={1080} height={1920} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(60,40,15,0.28) 100%)'}} />
    </AbsoluteFill>
  );
};
const jag = (w: number, h: number, seed: string, amp = 7) => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += 22) pts.push(`${x}px ${random(seed + 't' + x) * amp}px`);
  for (let y = 0; y <= h; y += 22) pts.push(`${w - random(seed + 'r' + y) * amp}px ${y}px`);
  for (let x = w; x >= 0; x -= 22) pts.push(`${x}px ${h - random(seed + 'b' + x) * amp}px`);
  for (let y = h; y >= 0; y -= 22) pts.push(`${random(seed + 'l' + y) * amp}px ${y}px`);
  return `polygon(${pts.join(',')})`;
};
const Card: React.FC<{x: number; y: number; w: number; h: number; rot?: number; seed: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, h, rot = 0, seed, bg = '#F7F0DF', children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, filter: 'drop-shadow(0 10px 14px rgba(40,25,5,0.32))', ...style}}>
    <div style={{position: 'absolute', inset: 0, background: bg, clipPath: jag(w, h, seed)}} />
    <div style={{position: 'absolute', inset: 0}}>{children}</div>
  </div>
);
const Typed: React.FC<{t: number; at: number; text: string; cps?: number; style?: React.CSSProperties; caret?: boolean}> = ({t, at, text, cps = 30, style, caret = true}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((t - at) * cps)));
  const done = n >= text.length;
  return <div style={style}>{text.slice(0, n)}{caret && t >= at && (!done || Math.floor(t * 2) % 2 === 0) ? <span style={{opacity: 0.7}}>▌</span> : null}</div>;
};
const Hi: React.FC<{t: number; at: number; children: React.ReactNode; color?: string; style?: React.CSSProperties}> = ({t, at, children, color = C.hi, style}) => (
  <span style={{position: 'relative', display: 'inline-block', ...style}}>
    <span style={{position: 'absolute', left: -8, right: -8, top: '22%', bottom: '4%', background: color, opacity: 0.85, transformOrigin: 'left', transform: `scaleX(${io(t, at, at + 0.35, 0, 1, inOut)}) skewX(-6deg)`, borderRadius: 4}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>
);
const Ring: React.FC<{t: number; at: number; cx: number; cy: number; rx: number; ry: number; color?: string; w?: number}> = ({t, at, cx, cy, rx, ry, color = C.red, w = 7}) => {
  const p = io(t, at, at + 0.45, 0, 1, inOut);
  const d = `M ${cx + rx * 0.9} ${cy - ry * 0.35} C ${cx + rx * 1.1} ${cy + ry * 0.9}, ${cx - rx * 1.05} ${cy + ry * 1.1}, ${cx - rx} ${cy} S ${cx + rx * 0.3} ${cy - ry * 1.25}, ${cx + rx * 1.05} ${cy - ry * 0.15}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};
const Stamp: React.FC<{t: number; at: number; text: string; x: number; y: number; rot?: number; size?: number; color?: string}> = ({t, at, text, x, y, rot = -8, size = 64, color = C.red}) => {
  if (t < at) return null;
  const s = sp(t, at, 520, 18);
  return (
    <div style={center(x, y)}>
      <div style={{transform: `rotate(${rot}deg) scale(${2 - s})`, opacity: Math.min(1, (t - at) * 10) * 0.9, border: `6px solid ${color}`, padding: '8px 22px', borderRadius: 8, ...type(size, color, {letterSpacing: '0.06em', whiteSpace: 'nowrap'}), mixBlendMode: 'multiply'}}>{text}</div>
    </div>
  );
};
const Source: React.FC<{t: number; a: number; b: number; text: string}> = ({t, a, b, text}) => (
  <div style={{...abs(90, 1520, {width: 900}), opacity: io(t, a, a + 0.3) * (1 - io(t, b - 0.3, b)), ...type(26, C.ink, {opacity: 0.7})}}>{text}</div>
);
const UsMap: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={(w / US_W) * US_H} viewBox={`0 0 ${US_W} ${US_H}`} style={{overflow: 'visible'}}>
    <path d={US_PATH} fill="rgba(28,26,22,0.06)" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
  </svg>
);
const Strike: React.FC<{t: number; at: number; w: number}> = ({t, at, w}) => (
  <svg width={w} height={20} style={{position: 'absolute', left: -6, top: '42%', overflow: 'visible'}}>
    <path d={`M0 12 C ${w * 0.3} 4, ${w * 0.7} 18, ${w} 8`} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, at, at + 0.3, 0, 1, inOut)} />
  </svg>
);

// ================= 1 | THE DOCUMENTARY (0 – 38.9 s) =================
export const Vox: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const drift = 1 + t * 0.0012;
  const win = (a: number, b: number) => t >= a && t < b;
  const s1 = win(0, 6.5), s2 = win(6.35, 10.85), s3 = win(10.75, 14.3), s4 = win(14.15, 17.8), s5 = win(17.65, 21.6);
  const s6 = win(21.5, 25.0), s7 = win(24.85, 30.1), s8 = win(30.0, 34.9), s9 = t >= 34.75;
  const out = (a: number, b: number) => 1 - io(t, a, b, 0, 1, expoIn);
  const fade = (a: number, b: number) => io(t, a, a + 0.25) * out(b - 0.25, b);
  const slips = [
    {lang: 'GREETING', text: 'GM.', x: 110, y: 430, r: -5, at: 0.6},
    {lang: 'STRATEGY', text: 'HODL.', x: 520, y: 560, r: 4, at: 1.1},
    {lang: 'PROPHECY', text: 'WAGMI.', x: 140, y: 1150, r: 3, at: 1.6},
    {lang: 'QUESTION', text: 'Wen moon?', x: 480, y: 1290, r: -4, at: 2.1},
  ];
  const tear = io(t, 38.35, 38.9, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {(t >= 38.3 ? [0, 1] : [-1]).map((side) => (
        <div key={side} style={side < 0 ? {position: 'absolute', inset: 0} : {position: 'absolute', inset: 0, clipPath: jagTear(side === 0), transform: `translateX(${(side === 0 ? -1 : 1) * tear * 700}px) rotate(${(side === 0 ? -1 : 1) * tear * 4}deg)`}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${drift})`, transformOrigin: '50% 45%'}}>
            <Paper f={f} />
            {/* ---- V1: crypto has its own language */}
            {s1 && (
              <div style={{position: 'absolute', inset: 0, opacity: out(6.2, 6.5)}}>
                <Typed t={t} at={0.15} text="FIELD NOTES: CRYPTO" cps={24} caret={false} style={{...abs(90, 280), ...type(34, C.ink, {letterSpacing: '0.25em', opacity: 0.75})}} />
                <div style={{position: 'absolute', inset: 0, opacity: 1 - 0.55 * io(t, 4.9, 5.2)}}>
                  {slips.map((s, i) => t >= s.at - 0.1 && (
                    <Card key={i} x={s.x} y={s.y + (1 - sp(t, s.at - 0.1, 300, 22)) * 40} w={460} h={170} rot={s.r} seed={'slip' + i}>
                      <div style={{padding: '26px 34px'}}>
                        <div style={type(24, C.red, {letterSpacing: '0.2em'})}>{s.lang}</div>
                        <Typed t={t} at={s.at} text={s.text} cps={22} style={{...serif(56, C.ink, {whiteSpace: 'nowrap'}), marginTop: 6}} />
                      </div>
                    </Card>
                  ))}
                </div>
                {t < 5.05 && t >= 2.8 && (
                  <div style={{...center(540, 900), opacity: out(4.85, 5.05)}}>
                    <Typed t={t} at={2.85} text="...every dream ends the same way:" cps={22} caret={false} style={serif(50, C.ink, {fontStyle: 'italic', fontWeight: 400, whiteSpace: 'nowrap'})} />
                  </div>
                )}
                {t >= 5.05 && (
                  <div style={{...center(540, 900), opacity: io(t, 5.05, 5.25)}}>
                    <div style={serif(118, C.ink, {whiteSpace: 'nowrap', transform: `scale(${1.15 - 0.15 * sp(t, 5.05, 260, 22)})`})}>
                      <Hi t={t} at={5.35}>To the moon.</Hi>
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* ---- V2: the hard part wasn't the moon */}
            {s2 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(6.35, 10.85)}}>
                <div style={{...center(540, 640), transform: `translate(-50%,-50%) translateY(${(1 - sp(t, 6.45, 220, 22)) * -900}px) rotate(${-8 + 4 * io(t, 6.4, 10.8)}deg)`}}>
                  <EngravedMoon size={500} />
                </div>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                  <Ring t={t} at={8.3} cx={540} cy={640} rx={280} ry={270} w={8} />
                </svg>
                <div style={{...abs(560, 300), opacity: io(t, 8.6, 8.8), transform: 'rotate(6deg)'}}>
                  <div style={type(40, C.red, {letterSpacing: '0.12em'})}>NOT THE PROBLEM</div>
                </div>
                {t >= 9.2 && (
                  <Card x={90 + (1 - sp(t, 9.2, 240, 22)) * 1000} y={1000} w={900} h={360} rot={-2} seed="ticket" bg="#F4EEDD">
                    <div style={{position: 'absolute', left: 660, top: 24, bottom: 24, borderLeft: `4px dashed ${C.ink}`, opacity: 0.55}} />
                    <div style={{padding: '40px 46px', width: 620}}>
                      <div style={type(26, C.red, {letterSpacing: '0.22em'})}>BOARDING PASS · No. 0001</div>
                      <div style={{...serif(60, C.ink), marginTop: 18}}>Destination:<br />The Moon</div>
                      <div style={{...type(30, C.ink, {opacity: 0.8}), marginTop: 18}}>Price: ???  ·  Seat: any</div>
                    </div>
                    <div style={{position: 'absolute', left: 700, top: 0, bottom: 0, width: 180, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                      <div style={{transform: 'rotate(-90deg)', ...type(44, C.ink, {letterSpacing: '0.3em', whiteSpace: 'nowrap'})}}>ADMIT ONE</div>
                    </div>
                  </Card>
                )}
                {t >= 9.55 && (
                  <div style={{...abs(90, 1430), opacity: io(t, 9.55, 9.7)}}>
                    <div style={serif(70, C.ink, {fontStyle: 'italic', fontWeight: 400})}>It was <Hi t={t} at={9.9}>buying the ticket.</Hi></div>
                  </div>
                )}
              </div>
            )}
            {/* ---- V3: the old way */}
            {s3 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(10.75, 14.3)}}>
                <Card x={70} y={300 + (1 - sp(t, 10.8, 240, 22)) * 900} w={940} h={620} rot={1} seed="list" bg="#F6F1E2">
                  <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(transparent 0 58px, rgba(60,110,170,0.25) 58px 60px)', backgroundPosition: '0 120px', clipPath: jag(940, 620, 'list')}} />
                  <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 3, background: 'rgba(211,58,44,0.5)'}} />
                  <div style={{padding: '40px 50px 0 150px'}}>
                    <div style={type(30, C.red, {letterSpacing: '0.18em'})}>HOW TO BUY CRYPTO (THE OLD WAY)</div>
                    {[
                      {text: '1. Sign up to an exchange.', at: 10.88, w: 640},
                      {text: '2. Send a bank wire.', at: 11.99, w: 500},
                      {text: '3. Wait.', at: 13.14, w: 200},
                    ].map((it, i) => (
                      <div key={i} style={{position: 'relative', marginTop: i === 0 ? 46 : 34, display: 'table', minWidth: it.w}}>
                        <Typed t={t} at={it.at} text={it.text} cps={30} caret={false} style={type(46)} />
                        {i < 2 && <Strike t={t} at={13.55 + i * 0.12} w={it.w} />}
                      </div>
                    ))}
                  </div>
                </Card>
                {t >= 13.1 && (
                  <div style={{...center(540, 1170), transform: `translate(-50%,-50%) scale(${sp(t, 13.1, 400, 16)})`}}>
                    <svg width={260} height={260} viewBox="0 0 100 100">
                      <circle cx={50} cy={50} r={40} fill="none" stroke={C.ink} strokeWidth={4} />
                      <path d="M50 50 V22" stroke={C.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t - 13.1) * 520} 50 50)`} />
                      <path d="M50 50 L66 58" stroke={C.ink} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(t - 13.1) * 45} 50 50)`} />
                    </svg>
                  </div>
                )}
                <Stamp t={t} at={13.85} text="PENDING..." x={540} y={1380} rot={-8} size={74} />
              </div>
            )}
            {/* ---- V4: Miami, a simple bet */}
            {s4 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(14.15, 17.8)}}>
                {(() => {
                  const z = interpolate(t, [14.3, 15.5], [1, 1.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
                  const mw = 900, mx = 90, my = 760;
                  const lx = mx + (MIAMI[0] / US_W) * mw, ly = my + (MIAMI[1] / US_W) * mw;
                  return (
                    <div style={{position: 'absolute', inset: 0, transformOrigin: `${lx}px ${ly}px`, transform: `translate(${((560 - lx) * (z - 1)) / 0.5}px, ${((1260 - ly) * (z - 1)) / 0.5}px) scale(${z})`, opacity: io(t, 14.15, 14.4)}}>
                      <div style={{...abs(mx, my + (1 - sp(t, 14.15, 240, 22)) * 600)}}><UsMap w={mw} /></div>
                      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                        <circle cx={lx} cy={ly} r={10 * sp(t, 14.95, 500, 14)} fill={C.red} />
                        <Ring t={t} at={15.0} cx={lx} cy={ly} rx={40} ry={30} w={6 / z} />
                      </svg>
                      <div style={{...abs(lx - 210, ly - 74), ...type(34 / z * 1.4, C.red, {letterSpacing: '0.15em', opacity: io(t, 15.2, 15.4)})}}>MIAMI</div>
                    </div>
                  );
                })()}
                <div style={abs(90, 330, {width: 900})}>
                  <Typed t={t} at={14.45} text="MIAMI, FLORIDA" cps={24} caret={false} style={type(34, C.ink, {letterSpacing: '0.25em', opacity: 0.75})} />
                  <Typed t={t} at={15.9} text="...two founders made a simple bet." cps={24} style={{...serif(66, C.ink, {fontStyle: 'italic', fontWeight: 400}), marginTop: 30}} />
                </div>
              </div>
            )}
            {/* ---- V5: the founder file */}
            {s5 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(17.65, 21.6)}}>
                <Card x={70} y={300 + (1 - sp(t, 17.7, 240, 22)) * 900} w={940} h={700} rot={1} seed="file" bg="#F6F1E2">
                  <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(transparent 0 58px, rgba(60,110,170,0.25) 58px 60px)', backgroundPosition: '0 120px', clipPath: jag(940, 700, 'file')}} />
                  <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 3, background: 'rgba(211,58,44,0.5)'}} />
                  <div style={{padding: '40px 50px 0 150px'}}>
                    <div style={type(30, C.red, {letterSpacing: '0.2em'})}>FILE No. 2019-MIA · FOUNDERS</div>
                    <Typed t={t} at={17.85} text="Ivan Soto-Wright" cps={22} style={{...type(52), marginTop: 34}} />
                    <Typed t={t} at={19.25} text="Victor Faramond" cps={22} style={{...type(52), marginTop: 14}} />
                    <div style={{marginTop: 54, ...serif(124, C.ink), opacity: io(t, 20.7, 20.9)}}><Hi t={t} at={20.85}>MoonPay</Hi></div>
                  </div>
                </Card>
                <div style={{...abs(640, 1070), transform: `rotate(6deg) translateY(${(1 - sp(t, 18.3, 240, 20)) * 600}px)`}}>
                  <MoonMark size={280} bg="#8E8577" fg="#F4EEDD" style={{mixBlendMode: 'multiply', opacity: 0.92}} />
                </div>
                <Stamp t={t} at={20.4} text="LAUNCHED" x={330} y={1180} rot={-7} size={70} />
                {t > 21.1 && <div style={{...abs(110, 1290), ...serif(170, C.red), transform: `scale(${1.6 - 0.6 * sp(t, 21.1, 500, 18)})`, transformOrigin: 'left center'}}>2019</div>}
                <Source t={t} a={18.0} b={21.5} text="Sources: MoonPay Newsroom · CNBC Disruptor 50" />
              </div>
            )}
            {/* ---- V6: pay with a card, get crypto, done */}
            {s6 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(21.5, 25.0)}}>
                <div style={{...abs(80, 420 + (1 - sp(t, 21.72, 400, 16)) * -800), transform: 'rotate(-6deg)'}}><CardDrawing w={440} /></div>
                {t >= 22.6 && (
                  <svg width={1080} height={400} style={{position: 'absolute', left: 0, top: 480}}>
                    <path d="M540 120 C 580 60, 620 60, 660 110" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, 22.6, 22.9, 0, 1, inOut)} />
                    <path d="M640 84 L662 112 L628 116" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={io(t, 22.85, 22.9)} />
                  </svg>
                )}
                <div style={{...abs(660, 380 + (1 - sp(t, 22.89, 400, 16)) * -800), transform: 'rotate(5deg)'}}><CoinDrawing w={340} /></div>
                <div style={abs(90, 860)}><Typed t={t} at={21.75} text="Pay with a card." cps={26} caret={false} style={serif(84)} /></div>
                <div style={abs(90, 1010)}><Typed t={t} at={22.92} text="Get crypto." cps={26} caret={false} style={serif(84)} /></div>
                <Stamp t={t} at={24.0} text="DONE." x={540} y={1330} rot={-8} size={130} />
              </div>
            )}
            {/* ---- V7: the timeline */}
            {s7 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(24.85, 30.1)}}>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                  <path d="M180 360 L180 1360" stroke={C.ink} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, 24.9, 28.5, 0, 1, inOut)} />
                  {[{y: 400, at: 24.95}, {y: 760, at: 25.1}, {y: 1120, at: 28.34}].map((d, i) => <circle key={i} cx={180} cy={d.y} r={20 * sp(t, d.at, 500, 14)} fill={i === 0 ? C.ink : C.red} />)}
                </svg>
                <div style={{...abs(240, 360), opacity: io(t, 24.95, 25.15)}}><div style={type(34, C.ink, {letterSpacing: '0.15em', opacity: 0.7})}>2019</div><div style={serif(60)}>Launched in Miami</div></div>
                <div style={{...abs(240, 715), opacity: io(t, 25.1, 25.3)}}>
                  <div style={type(34, C.red, {letterSpacing: '0.15em'})}>NOV 2021</div>
                  <div style={serif(76)}><Hi t={t} at={25.35}>$555M raised</Hi></div>
                  <div style={type(34, C.ink, {opacity: 0.75})}>$3.4B valuation · Tiger Global, Coatue</div>
                </div>
                <Stamp t={t} at={27.7} text="UNICORN" x={850} y={690} rot={8} size={48} />
                <div style={{...abs(240, 1075), opacity: io(t, 28.34, 28.54)}}>
                  <div style={type(34, C.red, {letterSpacing: '0.15em'})}>JUN 2025</div>
                  <div style={serif(60)}>New York BitLicense</div>
                  <div style={type(34, C.ink, {opacity: 0.75})}>Direct service in all 50 US states</div>
                </div>
                <Stamp t={t} at={29.3} text="APPROVED" x={700} y={1330} rot={-6} size={56} />
                <Source t={t} a={25.2} b={30.0} text="Sources: CoinDesk, Nov 2021 · The Block, Jun 2025" />
              </div>
            )}
            {/* ---- V8: the numbers */}
            {s8 && (
              <div style={{position: 'absolute', inset: 0, opacity: fade(30.0, 34.9)}}>
                <div style={{...abs(90, 280), opacity: io(t, 30.15, 30.4)}}><Typed t={t} at={30.15} text="TODAY" cps={20} caret={false} style={type(34, C.ink, {letterSpacing: '0.25em', opacity: 0.75})} /></div>
                {[{n: '30M+', l: 'customers', at: 31.0}, {n: '180', l: 'countries', at: 33.2}, {n: '500+', l: 'businesses', at: 34.0}].map((r, i) => t >= r.at - 0.05 && (
                  <div key={i} style={{...abs(90, 360 + i * 300), display: 'flex', alignItems: 'baseline', gap: 26, transform: `translateX(${(1 - sp(t, r.at, 300, 20)) * -300}px)`, opacity: io(t, r.at - 0.05, r.at + 0.15)}}>
                    <div style={serif(150, i === 0 ? C.red : C.ink)}>{r.n}</div>
                    <div style={type(48, C.ink)}>{r.l}</div>
                  </div>
                ))}
                <div style={{...abs(590, 1150), opacity: io(t, 33.1, 33.4)}}>
                  <Globe size={400} dots={16} pop={(i) => sp(t, 33.25 + i * 0.05, 500, 14)} />
                </div>
                <Source t={t} a={30.4} b={34.8} text="Source: MoonPay Newsroom, 2026" />
              </div>
            )}
            {/* ---- V9: let me ask you again */}
            {s9 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 34.75, 35.0)}}>
                <Card x={110} y={700} w={860} h={340} rot={-2} seed="again">
                  <div style={{padding: '40px 50px'}}>
                    <Typed t={t} at={34.95} text="So... let me ask you again." cps={22} caret={false} style={type(34, C.red, {letterSpacing: '0.05em'})} />
                    <div style={{...serif(70, C.ink), marginTop: 26, opacity: io(t, 36.8, 37.0)}}>
                      How do you get<br /><Hi t={t} at={37.4}>to the moon?</Hi>
                    </div>
                  </div>
                </Card>
                {t > 37.85 && (
                  <div style={{...center(540, 1330), transform: `translate(-50%,-50%) scale(${sp(t, 37.9, 420, 14) * 0.85}) rotate(${(1 - sp(t, 37.9, 420, 14)) * 40}deg)`}}>
                    <MoonMark size={240} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
      <Shards f={f} start={Math.round(38.4 * FPS)} x={540} y={960} colors={[C.paper, '#D9CCAE', C.purple, C.pink]} count={40} spread={1000} life={14} />
    </AbsoluteFill>
  );
};
function jagTear(left: boolean) {
  const pts: string[] = [];
  for (let y = 0; y <= 1920; y += 40) pts.push(`${540 + (random('tear' + y) - 0.5) * 60}px ${y}px`);
  return left ? `polygon(0 0, ${pts.join(',')}, 0 1920px)` : `polygon(1080px 0, ${pts.join(',')}, 1080px 1920px)`;
}

// ================= colour kit =================
const Sticker: React.FC<{children: React.ReactNode; rot?: number}> = ({children, rot = 0}) => (
  <div style={{transform: `rotate(${rot}deg)`, filter: stickerFilter, lineHeight: 0}}>{children}</div>
);
const Stars: React.FC<{t: number; count?: number; seed?: string; color?: string}> = ({t, count = 40, seed = 'st', color = '#fff'}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: count}).map((_, i) => {
      const x = random(seed + 'x' + i) * 1080, y = random(seed + 'y' + i) * 1920, r = 1.5 + random(seed + 'r' + i) * 3.5;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.5 + random(seed + 'w' + i) * 3) + i));
      return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={tw} />;
    })}
  </svg>
);
const StickerArt: React.FC<{k: string; w: number}> = ({k, w}) => {
  if (k === 'btc' || k === 'eth' || k === 'sol') return <Coin kind={k as CoinKind} size={w} />;
  if (k === 'rocket') return <Rocket size={w} />;
  if (k === 'moon') return <MoonSticker size={w} />;
  return <CardSticker size={w} />;
};

// ================= 2 | WEN MOON? RIGHT NOW. (38.75 – 41.0) =================
export const Burst: React.FC = () => {
  const t = useT() + 38.3;
  const f = useCurrentFrame();
  const stickers = [
    {k: 'btc', x: 50, y: 320, w: 250, r: -10, at: 39.0},
    {k: 'eth', x: 830, y: 290, w: 180, r: 12, at: 39.09},
    {k: 'sol', x: 770, y: 1300, w: 230, r: 8, at: 39.18},
    {k: 'rocket', x: 80, y: 1280, w: 190, r: -14, at: 39.27},
    {k: 'moon', x: 870, y: 720, w: 160, r: 14, at: 39.36},
    {k: 'card', x: 30, y: 790, w: 220, r: -8, at: 39.45},
  ];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 540px 900px, ${C.magenta} 0%, ${C.purple} 45%, #4A0BB0 100%)`, overflow: 'hidden'}}>
      <Stars t={t} />
      <Rings cx={540} cy={900} radii={[260 + 500 * io(t, 38.85, 39.8), 420 + 600 * io(t, 38.9, 40.0)]} color={C.white} width={14} opacity={(1 - io(t, 39.5, 40.1)) * 0.6} />
      <div style={{...center(540, 900), transform: `translate(-50%,-50%) scale(${sp(t, 38.9, 420, 13)})`}}>
        <MoonMark size={560} square={false} style={{opacity: 0.16}} />
      </div>
      {stickers.map((s, i) => t >= s.at && (
        <div key={i} style={{...abs(s.x, s.y), transform: `scale(${sp(t, s.at, 520, 13)})`}}><Sticker rot={s.r}><StickerArt k={s.k} w={s.w} /></Sticker></div>
      ))}
      <div style={{...center(540, 880), textAlign: 'center'}}>
        <div style={{transform: `scale(${2.2 - 1.2 * sp(t, 39.0, 520, 16)})`}}>
          <div style={sans(200, C.white)}>WEN</div>
          <div style={sans(200, C.lilac2)}>MOON?</div>
        </div>
      </div>
      {t >= 39.85 && (
        <div style={center(540, 1170)}>
          <div style={{transform: `rotate(-4deg) scale(${2 - sp(t, 39.85, 520, 15)})`, padding: '20px 46px', borderRadius: 22, background: C.white, boxShadow: '0 18px 40px rgba(20,0,60,0.35)', ...sans(96, C.purple, {whiteSpace: 'nowrap'})}}>RIGHT NOW.</div>
        </div>
      )}
      <Flash f={f} at={Math.round((39.0 - 38.3) * FPS)} len={3} color={C.white} peak={0.45} />
      <Flash f={f} at={Math.round((39.85 - 38.3) * FPS)} len={3} color={C.pink} peak={0.35} />
    </AbsoluteFill>
  );
};

// ================= 3 | MAKE YOUR MOVE (41.0 – 45.6) =================
const CatArt: React.FC<{k: string; t: number; at: number}> = ({k, t, at}) => {
  const bob = Math.sin((t - at) * 4) * 8;
  if (k === 'buy') return (
    <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
      <Sticker rot={-8}><CardSticker size={300} /></Sticker>
      <div style={sans(120, C.purple)}>→</div>
      <div style={{transform: `translateY(${bob}px)`}}><Sticker rot={10}><Coin kind="btc" size={230} /></Sticker></div>
    </div>
  );
  if (k === 'sell') return (
    <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
      <div style={{transform: `translateY(${bob}px)`}}><Sticker rot={-10}><Coin kind="eth" size={230} /></Sticker></div>
      <div style={sans(120, C.purple)}>→</div>
      <Bank size={280} color={C.deep} />
    </div>
  );
  if (k === 'swap') return (
    <div style={{position: 'relative', width: 620, height: 520}}>
      <svg width={620} height={520} style={{position: 'absolute', inset: 0}} viewBox="0 0 620 520">
        <g transform={`rotate(${(t - at) * 140} 310 260)`} fill="none" stroke={C.purple} strokeWidth={18} strokeLinecap="round">
          <path d="M150 180 A190 190 0 0 1 470 180" /><path d="M470 340 A190 190 0 0 1 150 340" />
          <path d="M440 130 L472 182 L412 190" strokeLinejoin="round" /><path d="M180 390 L148 338 L208 330" strokeLinejoin="round" />
        </g>
      </svg>
      <div style={abs(50, 150)}><Sticker rot={-8}><Coin kind="sol" size={220} /></Sticker></div>
      <div style={abs(350, 150)}><Sticker rot={8}><Coin kind="eth" size={220} /></Sticker></div>
    </div>
  );
  return <div style={{transform: `translateY(${bob}px)`}}><Sticker rot={(1 - io(t, at, at + 0.5)) * -20}><Coin kind={k as CoinKind} size={520} /></Sticker></div>;
};
export const Cats: React.FC = () => {
  const t = useT() + 41.0;
  const cats = [
    {word: 'Buy', tag: 'Card · Apple Pay · Bank', art: 'buy', bg: C.lilac, at: 41.08},
    {word: 'Sell', tag: 'Crypto to cash', art: 'sell', bg: '#FFE0F8', at: 41.72},
    {word: 'Swap', tag: 'Crypto to crypto', art: 'swap', bg: '#DDF1FF', at: 42.38},
    {word: 'Bitcoin', tag: 'BTC', art: 'btc', bg: '#FFE8CC', at: 43.08},
    {word: 'Ethereum', tag: 'ETH', art: 'eth', bg: '#E2E6FF', at: 43.83},
    {word: 'Solana', tag: 'SOL', art: 'sol', bg: '#DAFBEC', at: 44.63},
  ];
  const idx = Math.max(0, cats.filter((c) => t >= c.at).length - 1);
  return (
    <AbsoluteFill style={{background: C.purple, overflow: 'hidden'}}>
      <div style={{...abs(90, 270), ...sans(64, C.white), opacity: 1 - io(t, 41.0, 41.1)}}>Make your move.</div>
      {cats.map((c, i) => {
        if (i > idx || i < idx - 1) return null;
        const r = io(t, c.at, c.at + 0.32, 0, 1, expoOut) * 1500;
        return (
          <div key={i} style={{position: 'absolute', inset: 0, background: c.bg, clipPath: `circle(${r}px at 540px 1000px)`}}>
            <div style={abs(90, 280)}>
              <div style={{display: 'inline-block', padding: '12px 26px', borderRadius: 999, background: C.purple, ...sans(34, C.white, {letterSpacing: '0.02em'})}}>{c.tag}</div>
            </div>
            <div style={{...abs(90, 380, {width: 900}), transform: `translateY(${(1 - sp(t, c.at, 420, 20)) * 80}px)`}}>
              <div style={sans(c.word.length > 7 ? 160 : 180, C.deep)}>{c.word}</div>
            </div>
            <div style={{...center(540, 1080), transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * sp(t, c.at + 0.05, 300, 14)}) rotate(${(1 - sp(t, c.at + 0.05, 300, 14)) * -12}deg)`}}>
              <CatArt k={c.art} t={t} at={c.at} />
            </div>
            <div style={{...abs(90, 1460, {width: 900}), display: 'flex', gap: 10}}>
              {cats.map((_, k) => <div key={k} style={{flex: 1, height: 10, borderRadius: 5, background: k <= i ? C.purple : 'rgba(119,21,244,0.18)'}} />)}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ================= 4 | PAY YOUR WAY (45.6 – 48.2) =================
const Phone: React.FC<{w: number; children: React.ReactNode; style?: React.CSSProperties}> = ({w, children, style}) => (
  <div style={{width: w, height: w * 2.05, borderRadius: w * 0.14, background: '#111', padding: w * 0.03, boxShadow: '0 30px 70px rgba(10,0,40,0.5)', ...style}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.115, background: C.white, overflow: 'hidden', position: 'relative'}}>{children}</div>
  </div>
);
const Field: React.FC<{label: string; value: React.ReactNode; s?: number}> = ({label, value, s = 1}) => (
  <div style={{margin: `${12 * s}px ${22 * s}px`, padding: `${14 * s}px ${18 * s}px`, borderRadius: 18 * s, background: '#F3EEFB'}}>
    <div style={sans(18 * s, '#7A6E91', {fontWeight: 600, letterSpacing: '0'})}>{label}</div>
    <div style={{...sans(40 * s, C.deep), marginTop: 6 * s, display: 'flex', alignItems: 'center', gap: 10 * s}}>{value}</div>
  </div>
);
const WidgetTop: React.FC<{s?: number; title: string}> = ({s = 1, title}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12 * s, padding: `${44 * s}px ${22 * s}px ${10 * s}px`}}>
    <MoonMark size={44 * s} />
    <div style={sans(30 * s, C.deep, {letterSpacing: '-0.01em'})}>{title}</div>
  </div>
);
export const App: React.FC = () => {
  const t = useT() + 45.6;
  const chips = [
    {n: 'Apple Pay', at: 45.7}, {n: 'Card', at: 0}, {n: 'PayPal', at: 46.45},
    {n: 'Bank transfer', at: 0}, {n: 'Venmo', at: 47.12}, {n: 'Google Pay', at: 0},
  ];
  const spoken = chips.filter((c) => c.at > 0 && t >= c.at).pop();
  const pull = io(t, 47.75, 48.15, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 540px 1060px, ${C.magenta} 0%, ${C.purple} 50%, #4A0BB0 100%)`, overflow: 'hidden'}}>
      <Stars t={t} count={30} seed="ap" />
      <div style={{...abs(60, 250, {width: 960}), textAlign: 'center'}}>
        {['Pay', 'your', 'way.'].map((w, i) => {
          const at = [45.62, 45.78, 45.94][i];
          return <span key={i} style={{display: 'inline-block', marginRight: 26, ...sans(116, i === 2 ? C.lilac2 : C.white), opacity: io(t, at, at + 0.12), transform: `translateY(${(1 - sp(t, at, 420, 22)) * 40}px)`}}>{w}</span>;
        })}
      </div>
      {chips.map((c, i) => {
        const a = (i / chips.length) * Math.PI * 2 + t * 0.9 - 0.6;
        const R = 1 - pull;
        const on = spoken && spoken.n === c.n;
        const pop = c.at > 0 && t >= c.at ? 1 + 0.25 * (1 - io(t, c.at, c.at + 0.35)) : 1;
        return (
          <div key={i} style={{...center(540 + Math.cos(a) * 390 * R, 1080 + Math.sin(a) * 600 * R), opacity: 1 - io(t, 47.95, 48.1), transform: `translate(-50%,-50%) scale(${sp(t, 45.65 + i * 0.05, 420, 15) * pop * (1 - pull * 0.7)})`}}>
            <div style={{padding: '18px 32px', borderRadius: 999, whiteSpace: 'nowrap', background: on ? C.white : 'rgba(255,255,255,0.16)', border: '3px solid rgba(255,255,255,0.7)', ...sans(34, on ? C.purple : C.white, {letterSpacing: '-0.01em'})}}>{c.n}</div>
          </div>
        );
      })}
      <div style={{...center(540, 1080), transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * sp(t, 45.7, 260, 20)})`}}>
        <Phone w={340}>
          <WidgetTop s={0.9} title="Buy crypto" />
          <Field label="You pay" value={<>$100 <span style={sans(26, '#7A6E91', {fontWeight: 600})}>USD</span></>} />
          <Field label="You get" value={<><Coin kind="btc" size={40} /> BTC</>} />
          <Field label="Pay with" value={<span style={{fontSize: 34}}>{spoken ? spoken.n : 'Apple Pay'}</span>} />
          <div style={{margin: '26px 22px', padding: '22px 0', borderRadius: 20, background: C.purple, textAlign: 'center', ...sans(32, C.white, {letterSpacing: '0'})}}>Continue</div>
        </Phone>
      </div>
      <div style={{...abs(0, 1810, {width: 1080}), textAlign: 'center', ...sans(30, C.lilac, {fontWeight: 600, letterSpacing: '0.02em'}), opacity: 0.85 * io(t, 46.0, 46.3)}}>Payment methods vary by region.</div>
      {t > 47.95 && <Rings cx={540} cy={1080} radii={[300 + 380 * io(t, 47.95, 48.2)]} color={C.white} width={12 * (1 - io(t, 47.95, 48.2))} />}
    </AbsoluteFill>
  );
};

// ================= 5 | CRYPTO IN A FEW TAPS (48.2 – 51.0) =================
export const Steps: React.FC = () => {
  const t = useT() + 48.2;
  const s = 0.62;
  const screens = [
    {at: 48.45, label: 'Enter amount', r: -6, x: 50, body: (
      <>
        <WidgetTop s={s} title="Buy" />
        <div style={{textAlign: 'center', marginTop: 40, ...sans(84, C.deep)}}>$100</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, padding: '40px 30px'}}>
          {Array.from({length: 9}).map((_, i) => <div key={i} style={{height: 44, borderRadius: 12, background: '#F3EEFB', ...sans(26, C.deep, {display: 'flex', alignItems: 'center', justifyContent: 'center'})}}>{i + 1}</div>)}
        </div>
      </>
    )},
    {at: 48.95, label: 'Pay your way', r: 0, x: 390, body: (
      <>
        <WidgetTop s={s} title="Pay with" />
        {['Apple Pay', 'Card', 'Bank'].map((m, i) => (
          <div key={m} style={{margin: '16px 18px', padding: '18px 20px', borderRadius: 14, background: i === 0 ? C.purple : '#F3EEFB', ...sans(26, i === 0 ? C.white : C.deep, {letterSpacing: '0', display: 'flex', justifyContent: 'space-between'})}}>
            <span>{m}</span><span>{i === 0 ? '✓' : ''}</span>
          </div>
        ))}
      </>
    )},
    {at: 49.45, label: 'In your wallet', r: 6, x: 730, body: (
      <>
        <WidgetTop s={s} title="Done" />
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 50}}>
          <div style={{width: 150, height: 150, borderRadius: '50%', background: C.purple, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="tick" size={96} color={C.white} width={9} p={io(t, 49.6, 50.0)} />
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: 30, ...sans(28, C.deep, {letterSpacing: '0'})}}>BTC sent to<br />your wallet</div>
        <div style={{display: 'flex', justifyContent: 'center', marginTop: 24}}><Coin kind="btc" size={70} /></div>
      </>
    )},
  ];
  return (
    <AbsoluteFill style={{background: C.lilac, overflow: 'hidden'}}>
      <div style={{...abs(90, 260, {width: 900}), opacity: io(t, 48.2, 48.45), transform: `translateY(${(1 - sp(t, 48.2, 300, 22)) * 50}px)`}}>
        <div style={sans(106, C.deep)}>Crypto in a few <span style={{color: C.purple}}>taps.</span></div>
      </div>
      {screens.map((sc, i) => t >= sc.at - 0.05 && (
        <div key={i} style={{...abs(sc.x, 610 + (1 - sp(t, sc.at, 260, 20)) * 900), transform: `rotate(${sc.r}deg)`}}>
          <Phone w={300}>{sc.body}</Phone>
          <div style={{...sans(34, C.deep, {textAlign: 'center', marginTop: 18, letterSpacing: '-0.01em'})}}>{sc.label}</div>
        </div>
      ))}
      {[['180 countries', 49.95, 290, 0], ['170 crypto assets', 50.2, 780, 0], ['Licensed in New York', 50.45, 540, 110]].map(([txt, at, x, dy], i) => t >= (at as number) && (
        <div key={i} style={{...center(x as number, 1420 + (dy as number))}}>
          <div style={{transform: `scale(${sp(t, at as number, 480, 15)})`, padding: '16px 30px', borderRadius: 999, background: C.purple, ...sans(36, C.white, {letterSpacing: '-0.01em', whiteSpace: 'nowrap'})}}>{txt as string}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ================= 6 | END CARD (51.0 – 54.8) =================
export const End: React.FC = () => {
  const t = useT() + 51.0;
  const enter = (a: number, b: number, dy = 40): React.CSSProperties => ({opacity: io(t, a, b), transform: `translateY(${io(t, a, b, dy, 0)}px)`});
  const stickers = [
    {k: 'btc', x: 50, y: 1380, w: 220, r: -12, at: 51.6},
    {k: 'sol', x: 840, y: 1360, w: 180, r: 12, at: 51.7},
    {k: 'rocket', x: 860, y: 250, w: 150, r: 14, at: 51.8},
    {k: 'eth', x: 70, y: 290, w: 160, r: -10, at: 51.9},
  ];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 540px 700px, ${C.magenta} 0%, ${C.purple} 48%, #4A0BB0 100%)`, overflow: 'hidden'}}>
      <Stars t={t} count={36} seed="en" />
      {stickers.map((s, i) => t >= s.at && <div key={i} style={{...abs(s.x, s.y), transform: `scale(${sp(t, s.at, 520, 14)})`}}><Sticker rot={s.r}><StickerArt k={s.k} w={s.w} /></Sticker></div>)}
      <div style={{...center(540, 600), transform: `translate(-50%,-50%) scale(${1.4 - 0.4 * sp(t, 51.2, 420, 15)})`, opacity: io(t, 51.1, 51.25)}}>
        <div style={{filter: stickerFilter, lineHeight: 0}}><MoonMark size={260} /></div>
      </div>
      <div style={{position: 'absolute', top: 820, width: 1080, textAlign: 'center', ...enter(51.3, 51.7)}}>
        <div style={sans(168, C.white, {letterSpacing: '-0.04em'})}>MoonPay</div>
      </div>
      <div style={{position: 'absolute', top: 1015, width: 1080, textAlign: 'center', ...enter(51.5, 51.9)}}>
        <div style={sans(58, C.lilac, {fontWeight: 600, letterSpacing: '-0.01em'})}>Buy, sell &amp; swap crypto.</div>
      </div>
      <div style={{position: 'absolute', top: 1120, width: 1080, display: 'flex', justifyContent: 'center', ...enter(51.6, 52.0, 20)}}>
        <div style={{padding: '18px 44px', borderRadius: 20, background: C.white, transform: 'rotate(-3deg)', ...sans(64, C.purple, {letterSpacing: '-0.01em', whiteSpace: 'nowrap'}), boxShadow: '0 16px 30px rgba(20,0,60,0.35)'}}>Just MoonPay it.</div>
      </div>
      <div style={{position: 'absolute', top: 1300, width: 1080, textAlign: 'center', ...enter(51.8, 52.2, 0)}}>
        <div style={sans(46, C.white, {fontWeight: 600, letterSpacing: '0'})}>moonpay.com · @moonpay</div>
      </div>
      <div style={{position: 'absolute', top: 1660, width: 1080, textAlign: 'center', ...enter(52.0, 52.4, 0)}}>
        <div style={{...sans(28, C.lilac, {fontWeight: 500, letterSpacing: '0.01em', lineHeight: 1.45}), opacity: 0.8}}>Fan-made entry for the @moonpay prompt competition.<br />Crypto is volatile. Not financial advice.</div>
      </div>
      {NO_CREDIT && <AbsoluteFill style={{background: '#000', opacity: io(t, 54.4, 54.8, 0, 1, expoIn)}} />}
    </AbsoluteFill>
  );
};

// ================= 7 | CREDIT (54.8 – 57.0) =================
export const Credit: React.FC = () => {
  const t = useT();
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 820px, rgba(119,21,244,0.45) 0%, transparent 45%)'}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.pink} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25), boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(119,21,244,0.55)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...sans(84, C.white, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5)}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1258, width: 300, height: 4, background: C.pink, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1292, width: 1080, textAlign: 'center', ...sans(38, C.lilac2, {fontWeight: 600, letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <div style={{position: 'absolute', top: 1380, width: 1080, textAlign: 'center', ...sans(28, C.lilac, {fontWeight: 500, letterSpacing: '0.04em'}), opacity: 0.7 * io(t, 0.55, 0.85)}}>Made with AI · Claude × Remotion × Kokoro</div>
      <AbsoluteFill style={{background: '#000', opacity: io(t, 1.95, 2.2, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};
