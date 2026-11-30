import React from 'react';
import {AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {NG_CITIES, NG_H, NG_PATH, NG_W} from './nigeria';
import {C, FPS, SANS, SERIF, TYPE} from './theme';
import {expoIn, expoOut, Flash, inOut, io, Rings, Shards, snap} from './fx';

const useT = () => useCurrentFrame() / FPS;
const sp = (t: number, at: number, k = 300, d = 20) => snap(t * FPS, at * FPS, k, d);
const abs = (x: number, y: number, e: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...e});
const center = (x: number, y: number): React.CSSProperties => ({position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)'});
const serif = (s: number, c = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SERIF, fontWeight: 700, fontSize: s, lineHeight: 1.12, color: c, letterSpacing: '-0.01em', ...e});
const type = (s: number, c = C.ink, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: TYPE, fontSize: s, lineHeight: 1.3, color: c, ...e});
const sans = (s: number, c = C.green, e: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: SANS, fontWeight: 800, fontSize: s, lineHeight: 1.0, color: c, letterSpacing: '-0.03em', ...e});
const archival: React.CSSProperties = {filter: 'grayscale(1) contrast(1.15) sepia(0.28) brightness(0.98)', mixBlendMode: 'multiply'};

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
// torn-paper card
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
  // slightly open, hand-drawn loop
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
const Bike: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.62} viewBox="0 0 100 62" style={{overflow: 'visible'}}>
    <g fill="none" stroke={C.ink} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx={20} cy={44} r={14} /><circle cx={80} cy={44} r={14} />
      <path d="M20 44 L38 20 H62 L80 44 M38 20 L50 44 L62 20 M62 20 L58 10 H68 M34 14 H44" />
      <rect x={64} y={4} width={22} height={16} rx={2} fill={C.paper} />
    </g>
  </svg>
);
const NgMap: React.FC<{w: number; stroke?: string; fill?: string; dots?: number; t?: number; dotsAt?: number}> = ({w, stroke = C.ink, fill = 'rgba(28,26,22,0.06)', dots = 0, t = 0, dotsAt = 0}) => {
  const h = (w / NG_W) * NG_H;
  const names = Object.keys(NG_CITIES);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${NG_W} ${NG_H}`} style={{overflow: 'visible'}}>
      <path d={NG_PATH} fill={fill} stroke={stroke} strokeWidth={5} strokeLinejoin="round" />
      {names.slice(0, dots).map((n, i) => {
        const [x, y] = NG_CITIES[n];
        const s = sp(t, dotsAt + i * 0.12, 500, 14);
        return <circle key={n} cx={x} cy={y} r={16 * s} fill={C.red} />;
      })}
    </svg>
  );
};

// ================= 1 | THE DOCUMENTARY (0 – 35.8 s) =================
export const Vox: React.FC = () => {
  const t = useT();
  const f = useCurrentFrame();
  const drift = 1 + t * 0.0012;
  // scene windows
  const s1 = t < 5.05, s2 = t >= 4.9 && t < 11.1, s3 = t >= 10.9 && t < 13.75, s4 = t >= 13.55 && t < 21.4;
  const s5 = t >= 21.2 && t < 23.3, s6 = t >= 23.1 && t < 28.1, s7 = t >= 27.95 && t < 33.5, s8 = t >= 33.35;
  const out = (a: number, b: number) => 1 - io(t, a, b, 0, 1, expoIn);
  const slips = [
    {lang: 'PIDGIN', text: 'You don chow?', x: 110, y: 430, r: -5, at: 0.7},
    {lang: 'YORUBA', text: 'Se o ti jeun?', x: 500, y: 560, r: 4, at: 1.3},
    {lang: 'IGBO', text: 'I riela nri?', x: 140, y: 1150, r: 3, at: 1.9},
    {lang: 'HAUSA', text: 'Kun ci abinci?', x: 480, y: 1290, r: -4, at: 2.5},
  ];
  // the tear into colour
  const tear = io(t, 35.25, 35.8, 0, 1, expoIn);
  const lagosPx = NG_CITIES['Lagos'];
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* left and right halves of the paper world (they rip apart at the end) */}
      {[0, 1].map((side) => (
        <div key={side} style={{position: 'absolute', inset: 0, clipPath: side === 0 ? jagTear(true) : jagTear(false), transform: `translateX(${(side === 0 ? -1 : 1) * tear * 700}px) rotate(${(side === 0 ? -1 : 1) * tear * 4}deg)`}}>
          <div style={{position: 'absolute', inset: 0, transform: `scale(${drift})`, transformOrigin: '50% 45%'}}>
            <Paper f={f} />
            {/* ---- V1: have you eaten? */}
            {s1 && (
              <div style={{position: 'absolute', inset: 0, opacity: out(4.75, 5.05)}}>
                <Typed t={t} at={0.15} text="LAGOS, NIGERIA" cps={24} caret={false} style={{...abs(90, 280), ...type(34, C.ink, {letterSpacing: '0.25em', opacity: 0.75})}} />
                {slips.map((s, i) => t >= s.at - 0.1 && (
                  <Card key={i} x={s.x} y={s.y + (1 - sp(t, s.at - 0.1, 300, 22)) * 40} w={500} h={170} rot={s.r} seed={'slip' + i}>
                    <div style={{padding: '26px 34px'}}>
                      <div style={type(24, C.red, {letterSpacing: '0.2em'})}>{s.lang}</div>
                      <Typed t={t} at={s.at} text={s.text} cps={30} style={{...serif(50, C.ink, {whiteSpace: 'nowrap'}), marginTop: 6}} />
                    </div>
                  </Card>
                ))}
                {t >= 3.55 && (
                  <div style={{...center(540, 900), opacity: io(t, 3.55, 3.8)}}>
                    <div style={serif(104, C.ink, {whiteSpace: 'nowrap', transform: `scale(${1.15 - 0.15 * sp(t, 3.55, 260, 22)})`})}>
                      <Hi t={t} at={3.95}>Have you eaten?</Hi>
                    </div>
                  </div>
                )}
              </div>
            )}
            {/* ---- V2: Jumia shuts food delivery */}
            {s2 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 4.9, 5.15) * out(10.85, 11.1)}}>
                <Card x={70 + (1 - sp(t, 5.0, 220, 22)) * 900} y={330} w={940} h={470} rot={-1.5} seed="clip" bg="#F4EEDD">
                  <div style={{padding: '46px 54px'}}>
                    <div style={type(28, C.ink, {letterSpacing: '0.2em', opacity: 0.75})}>TECHCRUNCH · DEC 14, 2023</div>
                    <div style={{height: 3, background: C.ink, opacity: 0.6, margin: '18px 0 26px'}} />
                    <div style={serif(66, C.ink, {lineHeight: 1.18})}>
                      Jumia discontinues<br /><span style={{position: 'relative', display: 'inline-block'}}>food delivery
                        <svg width={460} height={30} style={{position: 'absolute', left: -6, bottom: -14, overflow: 'visible'}}><path d="M4 16 C 120 6, 260 24, 450 10" fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, 7.3, 7.75, 0, 1, inOut)} /></svg>
                      </span><br />across seven markets
                    </div>
                  </div>
                </Card>
                <div style={{...abs(240, 930 + (1 - sp(t, 8.1, 240, 22)) * 700)}}><NgMap w={600} /></div>
                <Stamp t={t} at={9.3} text="JUMIA FOOD · CLOSED" x={540} y={1160} rot={-9} size={62} />
                <Source t={t} a={5.2} b={11.0} text="Source: Jumia press release, 13 Dec 2023 · TechCrunch" />
              </div>
            )}
            {/* ---- V3: a Lagos startup made the opposite bet */}
            {s3 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 10.9, 11.1) * out(13.5, 13.75)}}>
                {(() => {
                  const z = interpolate(t, [10.9, 12.0], [1, 1.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: inOut});
                  const mw = 600, mx = 240, my = 930;
                  const lx = mx + (lagosPx[0] / NG_W) * mw, ly = my + (lagosPx[1] / NG_W) * mw;
                  return (
                    <div style={{position: 'absolute', inset: 0, transformOrigin: `${lx}px ${ly}px`, transform: `translate(${(540 - lx) * (z - 1) / 0.6}px, ${(1100 - ly) * (z - 1) / 0.6}px) scale(${z})`}}>
                      <div style={abs(mx, my)}><NgMap w={mw} /></div>
                      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
                        <Ring t={t} at={11.0} cx={lx} cy={ly} rx={46} ry={34} w={6 / z} />
                      </svg>
                      <div style={{...abs(lx + 40, ly - 70), ...type(34 / z * 1.4, C.red, {letterSpacing: '0.15em', opacity: io(t, 11.2, 11.4)})}}>LAGOS</div>
                    </div>
                  );
                })()}
                <div style={abs(90, 330, {width: 900})}>
                  <Typed t={t} at={12.4} text="...made the opposite bet." cps={26} style={serif(70, C.ink, {fontStyle: 'italic', fontWeight: 400})} />
                </div>
              </div>
            )}
            {/* ---- V4: the founder file */}
            {s4 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 13.55, 13.8) * out(21.15, 21.4)}}>
                <Card x={70} y={300 + (1 - sp(t, 13.6, 240, 22)) * 900} w={940} h={700} rot={1} seed="file" bg="#F6F1E2">
                  <div style={{position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(transparent 0 58px, rgba(60,110,170,0.25) 58px 60px)', backgroundPosition: '0 120px', clipPath: jag(940, 700, 'file')}} />
                  <div style={{position: 'absolute', left: 120, top: 0, bottom: 0, width: 3, background: 'rgba(211,58,44,0.5)'}} />
                  <div style={{padding: '40px 50px 0 150px'}}>
                    <div style={type(30, C.red, {letterSpacing: '0.2em'})}>FILE No. 2021-10</div>
                    <Typed t={t} at={13.7} text="Founder: Femi Aluko" cps={28} style={{...type(46), marginTop: 30}} />
                    <Typed t={t} at={18.8} text="Co-founders: Olumide Ojo, Lanre Yusuf" cps={34} style={{...type(33), marginTop: 18}} />
                    <div style={{marginTop: 40, ...serif(120, C.ink), opacity: io(t, 20.2, 20.4)}}><Hi t={t} at={20.3}>Chowdeck</Hi></div>
                  </div>
                </Card>
                <div style={{...abs(620, 1060), width: 330, transform: `rotate(6deg) translateY(${(1 - sp(t, 14.4, 240, 20)) * 500}px)`}}>
                  <Img src={staticFile('art/Pack.svg')} style={{width: 330, ...archival}} />
                </div>
                <Stamp t={t} at={16.34} text="LOCKDOWN" x={330} y={1180} rot={-7} size={74} />
                {t > 17.45 && <div style={{...abs(110, 1290), ...serif(170, C.red), transform: `scale(${1.6 - 0.6 * sp(t, 17.5, 500, 18)})`, transformOrigin: 'left center'}}>2021</div>}
                <Source t={t} a={14.0} b={21.2} text="Sources: Dealroom · TechCrunch (2024) · CNN (2024)" />
              </div>
            )}
            {/* ---- V5: two restaurants, a few bikes */}
            {s5 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 21.2, 21.4) * out(23.05, 23.3)}}>
                {[{src: 'african-meals', at: 21.62, x: 90, r: -6}, {src: 'Pasta', at: 21.85, x: 560, r: 5}].map((p, i) => (
                  <div key={i} style={{...abs(p.x, 420 + (1 - sp(t, p.at, 400, 16)) * -700), transform: `rotate(${p.r}deg)`}}>
                    <Img src={staticFile(`art/${p.src}.svg`)} style={{width: 430, ...archival}} />
                  </div>
                ))}
                <div style={abs(90, 860)}><Typed t={t} at={21.7} text="2 restaurants." cps={24} caret={false} style={serif(80)} /></div>
                {[22.3, 22.45, 22.6].map((at, i) => t >= at && (
                  <div key={i} style={{...abs(110 + i * 300, 1080), transform: `scale(${sp(t, at, 500, 16)})`}}><Bike w={260} /></div>
                ))}
                <div style={abs(90, 1300)}><Typed t={t} at={22.4} text="A few bikes." cps={24} caret={false} style={serif(80)} /></div>
                <Source t={t} a={21.4} b={23.2} text="Source: Technext" />
              </div>
            )}
            {/* ---- V6: the timeline */}
            {s6 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 23.1, 23.3) * out(27.85, 28.1)}}>
                <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
                  <path d="M180 360 L180 1360" stroke={C.ink} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - io(t, 23.2, 24.9, 0, 1, inOut)} />
                  {[400, 760, 1120].map((y, i) => <circle key={i} cx={180} cy={y} r={20 * sp(t, 23.25 + i * 0.7, 500, 14)} fill={i === 0 ? C.ink : C.red} />)}
                </svg>
                <div style={abs(240, 360)}><div style={type(34, C.ink, {letterSpacing: '0.15em', opacity: 0.7})}>OCT 2021</div><div style={serif(60)}>Founded in Lagos</div></div>
                <div style={{...abs(240, 715), opacity: io(t, 23.4, 23.6)}}><div style={type(34, C.red, {letterSpacing: '0.15em'})}>APR 2024</div><div style={serif(60)}>Y Combinator</div><div style={type(34, C.ink, {opacity: 0.75})}>$2.5M seed</div></div>
                <Stamp t={t} at={23.46} text="BACKED" x={860} y={770} rot={8} size={48} />
                <div style={{...abs(240, 1075), opacity: io(t, 24.75, 24.95)}}><div style={type(34, C.red, {letterSpacing: '0.15em'})}>AUG 2025</div><div style={serif(60)}>$9M Series A</div><div style={type(34, C.ink, {opacity: 0.75})}>led by Novastar Ventures</div></div>
                {t > 26.8 && <div style={{...abs(110, 1390), ...serif(92), opacity: io(t, 26.8, 27.0)}}><Hi t={t} at={26.94}>Still profitable.</Hi></div>}
                <Source t={t} a={23.4} b={28.0} text="Sources: TechCrunch, Apr 2024 & Aug 2025" />
              </div>
            )}
            {/* ---- V7: the numbers */}
            {s7 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 27.95, 28.15) * out(33.25, 33.5)}}>
                {[{n: '1.5M', l: 'customers', at: 28.06}, {n: '11', l: 'cities', at: 29.98}, {n: '20,000+', l: 'riders', at: 31.22}].map((r, i) => t >= r.at - 0.05 && (
                  <div key={i} style={{...abs(90, 330 + i * 330), display: 'flex', alignItems: 'baseline', gap: 26, transform: `translateX(${(1 - sp(t, r.at, 300, 20)) * -300}px)`, opacity: io(t, r.at - 0.05, r.at + 0.15)}}>
                    <div style={serif(150, i === 0 ? C.red : C.ink)}>{r.n}</div>
                    <div style={type(48, C.ink)}>{r.l}</div>
                  </div>
                ))}
                <div style={{...abs(560, 1180), opacity: io(t, 29.9, 30.2)}}><NgMap w={420} dots={11} t={t} dotsAt={30.0} /></div>
                <Source t={t} a={28.2} b={33.4} text="Source: TechCrunch, Aug 2025 · cities across Nigeria and Ghana" />
              </div>
            )}
            {/* ---- V8: let me ask you again */}
            {s8 && (
              <div style={{position: 'absolute', inset: 0, opacity: io(t, 33.35, 33.6)}}>
                <Card x={150} y={770} w={780} h={260} rot={-2} seed="again">
                  <div style={{...center(390, 130)}}>
                    <div style={serif(78, C.ink, {whiteSpace: 'nowrap'})}><Hi t={t} at={34.25}>Have you eaten?</Hi></div>
                  </div>
                </Card>
                {/* the yellow C pokes through the paper */}
                {t > 34.7 && (
                  <div style={{...center(540, 1330), transform: `translate(-50%,-50%) scale(${sp(t, 34.75, 420, 14) * 0.8}) rotate(${(1 - sp(t, 34.75, 420, 14)) * 40}deg)`}}>
                    <Img src={staticFile('brand/logo-mark.svg')} style={{width: 220}} />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ))}
      <Shards f={f} start={Math.round(35.3 * FPS)} x={540} y={960} colors={[C.paper, '#D9CCAE', C.yellow, C.mint]} count={40} spread={1000} life={14} />
    </AbsoluteFill>
  );
};
// vertical torn edge down the middle
function jagTear(left: boolean) {
  const pts: string[] = [];
  for (let y = 0; y <= 1920; y += 40) pts.push(`${540 + (random('tear' + y) - 0.5) * 60}px ${y}px`);
  return left ? `polygon(0 0, ${pts.join(',')}, 0 1920px)` : `polygon(1080px 0, ${pts.join(',')}, 1080px 1920px)`;
}

// ================= colour kit =================
const Sticker: React.FC<{src: string; w: number; rot?: number; style?: React.CSSProperties}> = ({src, w, rot = 0, style}) => (
  <Img src={staticFile(src)} style={{width: w, transform: `rotate(${rot}deg)`,
    filter: 'drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 14px 18px rgba(0,0,0,0.3))', ...style}} />
);
const Awning: React.FC<{y: number; color?: string; flip?: boolean}> = ({y, color = C.green2, flip}) => (
  <svg width={1080} height={90} viewBox="0 0 1080 90" style={{position: 'absolute', left: 0, top: y, transform: flip ? 'scaleY(-1)' : undefined}}>
    <path d={`M0 0 H1080 V40 ${Array.from({length: 12}, (_, i) => `Q ${1080 - i * 90 - 45} 100 ${1080 - (i + 1) * 90} 40`).join(' ')} Z`} fill={color} />
  </svg>
);

// ================= 2 | YOU DON CHOW? (35.6 – 37.4) =================
export const Burst: React.FC = () => {
  const t = useT() + 35.2;
  const f = useCurrentFrame();
  const greet = ['Se o ti jeun?', 'I riela nri?', 'Kun ci abinci?', 'You don chow?'];
  const g = greet[Math.min(3, Math.floor(Math.max(0, t - 36.5) / 0.22))];
  const stickers = [
    {src: 'art/Fastfoodxsnacks.svg', x: 60, y: 330, w: 330, r: -10, at: 36.05},
    {src: 'art/drink.svg', x: 820, y: 300, w: 180, r: 12, at: 36.14},
    {src: 'art/Pastry.svg', x: 720, y: 1240, w: 300, r: 8, at: 36.23},
    {src: 'art/Promo-code.svg', x: 80, y: 1290, w: 230, r: -12, at: 36.32},
    {src: 'art/Pack.svg', x: 860, y: 700, w: 170, r: 14, at: 36.41},
    {src: 'art/Pasta.svg', x: 40, y: 760, w: 220, r: -6, at: 36.5},
  ];
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <Rings cx={540} cy={900} radii={[260 + 500 * io(t, 35.7, 36.6), 420 + 600 * io(t, 35.75, 36.8)]} color={C.mint} width={14} opacity={1 - io(t, 36.3, 36.9)} />
      <div style={{...center(540, 900), transform: `translate(-50%,-50%) scale(${sp(t, 35.75, 420, 13) * 1.0})`}}>
        <Img src={staticFile('brand/logo-mark.svg')} style={{width: 520, opacity: 0.18}} />
      </div>
      {stickers.map((s, i) => t >= s.at && (
        <div key={i} style={{...abs(s.x, s.y), transform: `scale(${sp(t, s.at, 520, 13)})`}}><Sticker src={s.src} w={s.w} rot={s.r} /></div>
      ))}
      <div style={{...center(540, 880), textAlign: 'center'}}>
        <div style={{transform: `scale(${2.2 - 1.2 * sp(t, 35.95, 520, 16)})`}}>
          <div style={sans(178, C.yellow)}>YOU DON</div>
          <div style={sans(196, C.cream)}>CHOW?</div>
        </div>
      </div>
      <div style={{...center(540, 1290), opacity: io(t, 36.45, 36.6)}}>
        <div style={{padding: '18px 40px', borderRadius: 999, background: C.cream, ...sans(52, C.green, {fontWeight: 800, letterSpacing: '-0.01em', whiteSpace: 'nowrap'})}}>{g}</div>
      </div>
      <Flash f={f} at={Math.round(0.55 * FPS)} len={3} color={C.yellow} peak={0.5} />
    </AbsoluteFill>
  );
};

// ================= 3 | WHAT'S ON DECK (37.4 – 43.3) =================
export const Cats: React.FC = () => {
  const t = useT() + 37.4;
  const cats = [
    {word: 'Food', tag: 'Restaurants', art: 'art/Fastfoodxsnacks.svg', bg: C.cream, at: 37.52},
    {word: 'Groceries', tag: 'Shops', art: 'art/shops.svg', bg: '#FFE07A', at: 38.40},
    {word: 'Medicine', tag: 'Pharmacies', art: 'art/pharmacy.svg', bg: C.sky, at: 39.44},
    {word: 'Local markets', tag: 'Local Markets', art: 'art/markets.svg', bg: C.mintLight, at: 40.32},
    {word: 'Events', tag: 'Events', art: 'art/events.svg', bg: C.pink, at: 41.44},
    {word: 'Bills', tag: 'Bills', art: 'art/bills.svg', bg: C.lavender, at: 42.48},
  ];
  const idx = Math.max(0, cats.filter((c) => t >= c.at).length - 1);
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <div style={{...abs(90, 270), ...sans(60, C.cream), opacity: 1 - io(t, 37.5, 37.7)}}>What's on Deck?</div>
      {cats.map((c, i) => {
        if (i > idx || i < idx - 1) return null;
        const r = io(t, c.at, c.at + 0.32, 0, 1, expoOut) * 1500;
        return (
          <div key={i} style={{position: 'absolute', inset: 0, background: c.bg, clipPath: `circle(${r}px at 540px 1000px)`}}>
            <div style={abs(90, 280)}>
              <div style={{display: 'inline-block', padding: '12px 26px', borderRadius: 999, background: C.green, ...sans(34, C.cream, {letterSpacing: '0.02em'})}}>{c.tag}</div>
            </div>
            <div style={{...abs(90, 380, {width: 900}), transform: `translateY(${(1 - sp(t, c.at, 420, 20)) * 80}px)`}}>
              <div style={sans(c.word.length > 9 ? 136 : 170, C.green)}>{c.word}</div>
            </div>
            <div style={{...center(540, 1100), transform: `translate(-50%,-50%) scale(${0.6 + 0.4 * sp(t, c.at + 0.05, 300, 14)}) rotate(${(1 - sp(t, c.at + 0.05, 300, 14)) * -12}deg)`}}>
              <Img src={staticFile(c.art)} style={{width: 720, maxHeight: 680, objectFit: 'contain'}} />
            </div>
            <div style={{...abs(90, 1460, {width: 900}), display: 'flex', gap: 10}}>
              {cats.map((_, k) => <div key={k} style={{flex: 1, height: 10, borderRadius: 5, background: k <= i ? C.green : 'rgba(12,80,60,0.18)'}} />)}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ================= 4 | THE EVERYTHING APP (43.3 – 45.0) =================
export const App: React.FC = () => {
  const t = useT() + 43.3;
  const icons = ['art/Fastfoodxsnacks.svg', 'art/shops.svg', 'art/pharmacy.svg', 'art/markets.svg', 'art/events.svg', 'art/bills.svg'];
  const pull = io(t, 43.9, 44.5, 0, 1, expoIn);
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <Awning y={0} color={C.green2} />
      <div style={{...abs(90, 270, {width: 900}), textAlign: 'center'}}>
        {['Try', 'the', 'everything', 'app.'].map((w, i) => {
          const at = [43.36, 43.6, 43.72, 44.4][i];
          return <span key={i} style={{display: 'inline-block', marginRight: 22, ...sans(96, i === 2 ? C.yellow : C.cream), opacity: io(t, at, at + 0.12), transform: `translateY(${(1 - sp(t, at, 420, 22)) * 40}px)`}}>{w}</span>;
        })}
      </div>
      {icons.map((src, i) => {
        const a = (i / 6) * Math.PI * 2 + t * 1.2;
        const R = 420 * (1 - pull);
        return (
          <div key={i} style={{...center(540 + Math.cos(a) * R, 1050 + Math.sin(a) * R * 0.75), opacity: 1 - io(t, 44.4, 44.55), transform: `translate(-50%,-50%) scale(${sp(t, 43.32 + i * 0.05, 420, 15) * (1 - pull * 0.7)})`}}>
            <Sticker src={src} w={170} />
          </div>
        );
      })}
      <div style={{...center(540, 1060), transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * sp(t, 43.4, 260, 20)})`}}>
        <Img src={staticFile('app/app.png')} style={{width: 380, filter: 'drop-shadow(0 30px 60px rgba(0,0,0,0.45))'}} />
      </div>
      {t > 44.5 && <Rings cx={540} cy={1060} radii={[220 + 380 * io(t, 44.5, 45.0)]} color={C.yellow} width={12 * (1 - io(t, 44.5, 45.0))} />}
    </AbsoluteFill>
  );
};

// ================= 5 | ORDER IN SECONDS (45.0 – 49.0) =================
export const Steps: React.FC = () => {
  const t = useT() + 45.0;
  const steps = [{src: 'app/accept-order.png', at: 45.3, label: 'Order accepted', r: -6, x: 60}, {src: 'app/order-transit.png', at: 46.2, label: 'On the way', r: 0, x: 390}, {src: 'app/order-arrived.png', at: 47.1, label: 'Order arrived', r: 6, x: 720}];
  return (
    <AbsoluteFill style={{background: C.cream, overflow: 'hidden'}}>
      <div style={{...abs(90, 270, {width: 900}), opacity: io(t, 45.0, 45.25), transform: `translateY(${(1 - sp(t, 45.0, 300, 22)) * 50}px)`}}>
        <div style={sans(104, C.green)}>Place your order in seconds.</div>
      </div>
      {steps.map((s, i) => t >= s.at - 0.05 && (
        <div key={i} style={{...abs(s.x, 640 + (1 - sp(t, s.at, 260, 20)) * 900), transform: `rotate(${s.r}deg)`}}>
          <Img src={staticFile(s.src)} style={{width: 300, filter: 'drop-shadow(0 24px 40px rgba(12,80,60,0.35))'}} />
          <div style={{...sans(34, C.green, {textAlign: 'center', marginTop: 14, letterSpacing: '-0.01em'})}}>{s.label}</div>
        </div>
      ))}
      {[['Live updates on orders', 47.7, 300], ['Highly rated riders', 48.05, 780], ['24/7 support', 48.4, 540]].map(([txt, at, x], i) => t >= (at as number) && (
        <div key={i} style={{...center(x as number, 1370 + (i === 2 ? 110 : 0))}}>
          <div style={{transform: `scale(${sp(t, at as number, 480, 15)})`, padding: '16px 30px', borderRadius: 999, background: C.green, ...sans(36, C.cream, {letterSpacing: '-0.01em', whiteSpace: 'nowrap'})}}>{txt as string}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ================= 6 | END CARD (49.0 – 53.0, still from 50.3) =================
export const End: React.FC = () => {
  const t = useT() + 49.0;
  const enter = (a: number, b: number, dy = 40): React.CSSProperties => ({opacity: io(t, a, b), transform: `translateY(${io(t, a, b, dy, 0)}px)`});
  const stickers = [
    {src: 'art/Fastfoodxsnacks.svg', x: 40, y: 1340, w: 250, r: -12, at: 49.6},
    {src: 'art/drink.svg', x: 880, y: 1300, w: 130, r: 12, at: 49.7},
    {src: 'art/Pastry.svg', x: 820, y: 300, w: 200, r: 10, at: 49.8},
    {src: 'art/Promo-code.svg', x: 60, y: 300, w: 160, r: -10, at: 49.9},
  ];
  return (
    <AbsoluteFill style={{background: C.green, overflow: 'hidden'}}>
      <Awning y={0} color={C.green2} />
      <Awning y={1830} color={C.green2} flip />
      {stickers.map((s, i) => t >= s.at && <div key={i} style={{...abs(s.x, s.y), transform: `scale(${sp(t, s.at, 520, 14)})`}}><Sticker src={s.src} w={s.w} rot={s.r} /></div>)}
      <div style={{...center(540, 620), transform: `translate(-50%,-50%) scale(${1.4 - 0.4 * sp(t, 49.3, 420, 15)})`, opacity: io(t, 49.2, 49.35)}}>
        <Img src={staticFile('brand/logo-mark.svg')} style={{width: 280}} />
      </div>
      <div style={{position: 'absolute', top: 830, width: 1080, display: 'flex', justifyContent: 'center', ...enter(49.4, 49.8)}}>
        <Img src={staticFile('brand/logo-wordmark.svg')} style={{width: 640}} />
      </div>
      <div style={{position: 'absolute', top: 1010, width: 1080, textAlign: 'center', ...enter(49.6, 50.0)}}>
        <div style={sans(70, C.cream)}>Try the everything app.</div>
      </div>
      <div style={{position: 'absolute', top: 1120, width: 1080, display: 'flex', justifyContent: 'center', ...enter(49.8, 50.2, 20)}}>
        <div style={{padding: '18px 40px', borderRadius: 18, background: C.yellow, transform: 'rotate(-3deg)', ...sans(56, C.green, {letterSpacing: '-0.01em', whiteSpace: 'nowrap'}), boxShadow: '0 0 0 6px #fff, 0 16px 30px rgba(0,0,0,0.3)'}}>#JustUseChowdeck</div>
      </div>
      <div style={{position: 'absolute', top: 1290, width: 1080, textAlign: 'center', ...enter(49.9, 50.3, 0)}}>
        <div style={sans(46, C.cream, {fontWeight: 600, letterSpacing: '0'})}>chowdeck.com · @chowdeck</div>
        <div style={{...sans(32, C.mintLight, {fontWeight: 500, letterSpacing: '0', marginTop: 12}), opacity: 0.85}}>Google Play · App Store</div>
      </div>
    </AbsoluteFill>
  );
};

// ================= 7 | CREDIT (53.0 – 55.0) =================
export const Credit: React.FC = () => {
  const t = useT();
  const ring = io(t, 0, 0.45, 0, 1, inOut);
  const ph = sp(t, 0.05, 300, 20);
  return (
    <AbsoluteFill style={{background: '#06120D', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 820px, rgba(2,194,127,0.35) 0%, transparent 45%)'}} />
      <Rings cx={540} cy={820} radii={[222]} color={C.yellow} width={5} progress={ring} />
      <Rings cx={540} cy={820} radii={[256, 310]} color={C.white} width={1.2} progress={ring} opacity={0.25} />
      <div style={center(540, 820)}>
        <div style={{width: 392, height: 392, borderRadius: '50%', overflow: 'hidden', position: 'relative', transform: `scale(${0.82 + 0.18 * ph})`, opacity: io(t, 0.05, 0.25), boxShadow: '0 0 0 6px rgba(255,255,255,0.95), 0 30px 90px rgba(2,194,127,0.45)'}}>
          <Img src={staticFile('brand/stephen.jpg')} style={{position: 'absolute', left: -4, top: -4, width: 400, height: 400}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1140, width: 1080, textAlign: 'center', ...sans(84, C.white, {letterSpacing: '0.06em'}), opacity: io(t, 0.2, 0.5)}}>STEPHEN WISDOM</div>
      <div style={{position: 'absolute', left: 390, top: 1258, width: 300, height: 4, background: C.yellow, transform: `scaleX(${io(t, 0.35, 0.65)})`}} />
      <div style={{position: 'absolute', top: 1292, width: 1080, textAlign: 'center', ...sans(38, '#CFE9DE', {fontWeight: 600, letterSpacing: '0.16em'}), opacity: io(t, 0.4, 0.7)}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: io(t, 1.75, 2.0, 0, 1, expoIn)}} />
    </AbsoluteFill>
  );
};
