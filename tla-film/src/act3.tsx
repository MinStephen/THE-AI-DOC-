// Act III: what Take Lead Africa is and what it has done. Cuts sit on the music's beat grid; words land on the voice.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUE, SANS, SC, wt} from './theme';
import {AFS, AF_C} from './board';
import {AF, NG} from './mark';
import {Grain, Kicker, NAT, Photo, Words, cl, eio, eis, eo, font, img, k01, lerp, rnd, spring, useT, win} from './ui';

const inScene = (t: number, k: keyof typeof SC, pre = 0.05, post = 0.05) => t >= SC[k][0] - pre && t <= SC[k][1] + post;
const shade = (a = 0.35, b = 0.92, from = 42, to = 66) => `linear-gradient(180deg, rgba(7,17,31,${a * 0.6}) 0%, transparent 22%, transparent ${from}%, rgba(7,17,31,${b * 0.8}) ${to}%, rgba(7,17,31,${b}) 100%)`;
// a photo drawn h px tall from the top, panning sideways; below h it fades into the night
const Pan: React.FC<{t: number; n: string; a: number; b: number; x0: number; x1: number; h?: number; style?: React.CSSProperties}> = ({t, n, a, b, x0, x1, h = 1920, style}) => {
  const [nw, nh] = NAT[n]; const w = (nw * h) / nh; const x = lerp(x0, x1, eis(k01(t, a, b)) * 0.3 + k01(t, a, b) * 0.7);
  return (
    <>
      <Img src={staticFile(img(n))} style={{position: 'absolute', top: 0, left: x, width: w, height: h, maxWidth: 'none', ...style}} />
      {h < 1920 && <div style={{position: 'absolute', left: 0, width: 1080, top: h - 420, height: 422, background: `linear-gradient(180deg, transparent, ${C.night})`}} />}
    </>
  );
};
const PhotoCard: React.FC<{t: number; at: number; n: string; x: number; y: number; w: number; h: number; r?: number; from?: [number, number]; fy?: number; out?: number}> = (
  {t, at, n, x, y, w, h, r = 0, from = [0, 80], fy, out = 999}) => {
  if (t < at) return null; const s = spring(t - at, 12, 0.55); const o = win(t, at, out, 0.2, 0.3);
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${(1 - s) * from[0]}px, ${(1 - s) * from[1]}px) rotate(${r * s}deg) scale(${0.9 + 0.1 * s})`,
      boxShadow: '0 30px 60px rgba(0,0,0,.55)', border: '10px solid #f5efe2', borderRadius: 6}}>
      <Photo src={img(n)} w={w} h={h} nat={NAT[n]} fy={fy} />
    </div>
  );
};

// ======================================================================= mission: the group photo opens out of Africa
export const Mission: React.FC = () => {
  const t = useT(); if (!inScene(t, 'mission', 0, 0.05)) return null;
  const e = 1 + 13 * eio(k01(t, CUE.drop, CUE.drop + 0.6)); const K = AFS.w / (AF.w + 48);
  const x = lerp(-40, -880, k01(t, SC.mission[0], SC.mission[1]));
  const head = [wt('L12', 6), wt('L12', 7), wt('L12', 8), wt('L12', 9), wt('L12', 10), wt('L12', 11), wt('L12', 12)];
  return (
    <AbsoluteFill style={{background: C.night}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="mfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.night} stopOpacity={0} /><stop offset="1" stopColor={C.night} /></linearGradient><clipPath id="afmask"><path d={AF.d} transform={`translate(${AF_C[0]} ${AF_C[1]}) scale(${e}) translate(${-AF_C[0]} ${-AF_C[1]}) translate(${AFS.x + 24 * K} ${AFS.y + 24 * K}) scale(${K})`} /></clipPath></defs>
        <g clipPath={e < 13.9 ? 'url(#afmask)' : undefined}>
          <image href={staticFile(img('p11'))} x={x} y={0} width={2000} height={1500} preserveAspectRatio="none" />
          <rect x={0} y={1080} width={1080} height={422} fill="url(#mfade)" />
          <rect x={0} y={1500} width={1080} height={420} fill={C.night} />
        </g>
      </svg>
      <AbsoluteFill style={{background: shade(0.4, 0.94, 36, 58)}} />
      <Words t={t} text={'TAKE LEAD\nAFRICA'} at={wt('L12', 0)} out={48.35} times={[wt('L12', 0), wt('L12', 1), wt('L12', 2)]} size={170} y={1150} emph={{AFRICA: C.yellow}} />
      <Kicker t={t} text="TAKE LEAD AFRICA · FOUNDED 2019" at={48.4} y={950} />
      <Words t={t} text={'EMPOWER\nTHE NEXT\nGENERATION\nOF AFRICAN\nLEADERS.'} at={head[0]} times={head} size={110} y={1020} emph={{LEADERS: C.yellow}} />
    </AbsoluteFill>
  );
};

// ======================================================================= break decades of ...: two rivers of photos, three words struck through and broken
const ROW = ['p02', 'p03', 'p06', 'q06', 'q07', 'p10', 'q10', 'p18'];
const PhotoRow: React.FC<{t: number; y: number; dir: number; set: string[]; r: number; o?: number}> = ({t, y, dir, set, r, o = 1}) => {
  const cw = 470, ch = 352, gap = 28, span = (cw + gap) * set.length; const off = ((t * 230 * dir) % span + span) % span;
  return (
    <div style={{position: 'absolute', left: -400, top: y, width: 1880, height: ch + 40, transform: `rotate(${r}deg)`, opacity: o}}>
      {[...set, ...set, ...set].map((n, i) => (
        <div key={i} style={{position: 'absolute', left: i * (cw + gap) - off, top: 0, border: '8px solid #f5efe2', borderRadius: 6, boxShadow: '0 20px 40px rgba(0,0,0,.5)'}}>
          <Photo src={img(n)} w={cw} h={ch} nat={NAT[n]} style={{filter: 'saturate(.9) brightness(.85)'}} />
        </div>
      ))}
    </div>
  );
};
const Struck: React.FC<{t: number; text: string[]; at: number; strike: number; y: number; col: string; size: number; idx: number}> = ({t, text, at, strike, y, col, size, idx}) => {
  if (t < at - 0.05) return null;
  const k = eo(k01(t, at - 0.04, at + 0.35)); const s = eio(k01(t, strike, strike + 0.3)); const brk = eio(k01(t, 56.08 + idx * 0.06, 56.5 + idx * 0.06));
  const half = (top: boolean) => (
    <div style={{position: 'absolute', inset: 0, clipPath: top ? 'inset(0 0 50% 0)' : 'inset(50% 0 0 0)', transform: `translate(${(top ? -1 : 1) * brk * 90}px, ${(top ? -1 : 1) * brk * 60}px) rotate(${(top ? -1 : 1) * brk * 4}deg)`}}>
      {text.map((ln, i) => <div key={i} style={{...font(size, 900, col), whiteSpace: 'nowrap', textAlign: 'center'}}>{ln}</div>)}
      <div style={{position: 'absolute', left: '6%', right: '6%', top: '50%', height: 12, marginTop: -6, background: C.cream, transformOrigin: 'left', transform: `scaleX(${s})`, boxShadow: '0 0 20px rgba(0,0,0,.4)'}} />
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 60, width: 960, top: y, height: size * text.length, opacity: k * (1 - brk), transform: `translateY(${(1 - k) * 60}px) scale(${1.12 - 0.12 * k})`, filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined}}>
      {half(true)}{half(false)}
    </div>
  );
};
export const Break: React.FC = () => {
  const t = useT(); if (!inScene(t, 'brk')) return null; const [a] = SC.brk; const B = CUE.brk as number[];
  const enter = eo(k01(t, a, a + 0.45));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${C.navy} 0%, ${C.night} 70%)`, overflow: 'hidden'}}>
      <div style={{transform: `translateX(${(1 - enter) * 600}px)`}}><PhotoRow t={t} y={120} dir={1} set={ROW} r={-7} /></div>
      <div style={{transform: `translateX(${(enter - 1) * 600}px)`}}><PhotoRow t={t} y={1390} dir={-1} set={[...ROW].reverse()} r={-7} /></div>
      <Words t={t} text="TO BREAK DECADES OF" at={wt('L13', 0)} times={[wt('L13', 0), B[0], B[1], B[2]]} size={58} weight={800} y={640} align="center" ls="0.06em" out={56.2} />
      <Struck t={t} idx={0} text={['DECADENCE']} at={B[3]} strike={B[4] - 0.2} y={730} col={C.orange} size={112} />
      <Struck t={t} idx={1} text={['UNDER-', 'DEVELOPMENT']} at={B[4]} strike={B[5] - 0.2} y={878} col={C.sky} size={112} />
      <Struck t={t} idx={2} text={['POVERTY']} at={B[5]} strike={B[5] + 0.45} y={1138} col={C.yellow} size={112} />
    </AbsoluteFill>
  );
};

// ======================================================================= pillars: training, collaboration, innovation -> leadership, economy, technology
const PIL: [string, string, string][] = [['LEADERSHIP', C.yellow, 'p13'], ['ECONOMY', C.orange, 'p10'], ['TECHNOLOGY', C.sky, 'p18']];
export const Pillars: React.FC = () => {
  const t = useT(); if (!inScene(t, 'pillars')) return null; const P = CUE.pil as number[]; const [a, b] = SC.pillars;
  const up = eio(k01(t, P[3] - 0.3, P[3] + 0.35)); const bgO = 1 - 0.7 * up;
  const colScroll = (t - a) * 110;
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {/* two slow columns of photos behind the list */}
      {[0, 1].map((ci) => (
        <div key={ci} style={{position: 'absolute', left: ci ? 556 : 24, top: -colScroll * (ci ? 0.8 : 1) - (ci ? 300 : 0), opacity: 0.45 * bgO}}>
          {['p09', 'p15', 'p04', 'p11', 'p12', 'p05', 'p14', 'p16'].slice(ci * 2).concat(['p09', 'p15']).map((n, i) => (
            <div key={i} style={{marginBottom: 28}}><Photo src={img(n)} w={500} h={375} nat={NAT[n]} fy={0.3} /></div>
          ))}
        </div>
      ))}
      <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, rgba(7,17,31,.55), rgba(7,17,31,.9))'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, transform: `translateY(${-up * 560}px)`}}>
        <Kicker t={t} text="THROUGH" at={wt('L14', 0)} y={640} />
        {['TRAINING', 'COLLABORATION', 'INNOVATION'].map((w, i) => {
          const k = eo(k01(t, P[i] - 0.05, P[i] + 0.4));
          return (
            <div key={w} style={{position: 'absolute', left: 90, top: 712 + i * 108, display: 'flex', alignItems: 'baseline', gap: 26, opacity: k, transform: `translateX(${(1 - k) * -80}px)`}}>
              <span style={{...font(40, 800, C.yellow), letterSpacing: '0.04em'}}>0{i + 1}</span>
              <span style={font(88, 900)}>{w}</span>
            </div>
          );
        })}
      </div>
      <Kicker t={t} text="UNLOCKING AFRICA'S POTENTIAL IN" at={P[3]} y={590} size={32} w={960} />
      {PIL.map(([w, col, n], i) => {
        const at = P[4 + i]; const k = eio(k01(t, at - 0.12, at + 0.4)); if (k <= 0) return null;
        const y = 660 + i * 305;
        return (
          <div key={w} style={{position: 'absolute', left: 0, top: y, width: 1080, height: 290, clipPath: `inset(0 ${100 - k * 100}% 0 0)`}}>
            <Photo src={img(n)} w={1080} h={290} nat={NAT[n]} fy={lerp(0.25, 0.55, k01(t, at, b))} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(7,17,31,.88) 0%, rgba(7,17,31,.55) 55%, rgba(7,17,31,.1) 100%)'}} />
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 14, background: col}} />
            <div style={{position: 'absolute', left: 90, top: 92, ...font(104, 900, col), transform: `translateX(${(1 - eo(k01(t, at, at + 0.5))) * -60}px)`}}>{w}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ======================================================================= impact: since 2019, across Nigeria
const NGP = (() => { const n = (NG.d.match(/-?\d+(\.\d+)?/g) || []).map(Number); const p: [number, number][] = []; for (let i = 0; i + 1 < n.length; i += 2) p.push([n[i], n[i + 1]]); return p; })();
const inside = (x: number, y: number) => { let c = false; for (let i = 0, j = NGP.length - 1; i < NGP.length; j = i++) { const [xi, yi] = NGP[i], [xj, yj] = NGP[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const DOTS = (() => { const d: [number, number][] = []; for (let i = 0; d.length < 22 && i < 2000; i++) { const x = rnd(i * 3 + 1) * NG.w, y = rnd(i * 7 + 2) * NG.h; if (inside(x, y)) d.push([x, y]); } return d; })();
export const Impact: React.FC = () => {
  const t = useT(); if (!inScene(t, 'impact')) return null; const I = CUE.imp as number[]; const [a] = SC.impact;
  const up = eio(k01(t, 66.75, 67.35)); const draw = eio(k01(t, 66.95, 68.0)); const mw = 820, ms = mw / NG.w, mx = 130, my = 400;
  const [cx, cy] = [mx + NG.calabar[0] * ms, my + NG.calabar[1] * ms];
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, ${C.navy} 0%, ${C.night} 72%)`, overflow: 'hidden'}}>
      {/* SINCE 2019: big, then it becomes the header */}
      <div style={{position: 'absolute', left: 0, width: 1080, top: lerp(560, 120, up), textAlign: 'center', transform: `scale(${lerp(1, 0.46, up)})`, transformOrigin: '50% 0'}}>
        <div style={{...font(56, 800, C.cream), letterSpacing: '0.3em', opacity: eo(k01(t, I[0] - 0.05, I[0] + 0.35)), marginBottom: 6, paddingLeft: '0.3em'}}>SINCE</div>
        <div style={{...font(330, 900, C.yellow), letterSpacing: '-0.04em', opacity: eo(k01(t, I[1] - 0.05, I[1] + 0.3)), transform: `scale(${1.25 - 0.25 * eo(k01(t, I[1] - 0.05, I[1] + 0.4))})`,
          textShadow: '0 20px 80px rgba(238,194,28,.35)'}}>2019</div>
      </div>
      {draw > 0 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${mx} ${my}) scale(${ms})`}>
            <path d={NG.d} fill={C.africaLit} fillOpacity={0.55 * eis(k01(t, 67.6, 68.3))} stroke={C.gold} strokeWidth={4 / ms} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
            {DOTS.map(([x, y], i) => { const at = I[6] + 0.1 + (i % 11) * 0.05; const k = spring(t - at, 14, 0.5); if (t < at) return null;
              return <circle key={i} cx={x} cy={y} r={(9 + 4 * Math.sin((t - at) * 5 + i)) / ms * Math.min(1, k)} fill={C.yellow} opacity={0.9} />; })}
          </g>
          {t > 67.7 && [0, 1, 2].map((i) => { const ph = ((t - 67.7) * 0.8 + i / 3) % 1; return <circle key={i} cx={cx} cy={cy} r={12 + ph * 70} fill="none" stroke={C.yellow} strokeWidth={4} opacity={(1 - ph) * 0.9} />; })}
          {t > 67.7 && <circle cx={cx} cy={cy} r={13} fill={C.yellow} />}
        </svg>
      )}
      <div style={{position: 'absolute', left: cx + 32, top: cy - 70, ...font(34, 800, C.yellow), letterSpacing: '0.14em', opacity: eo(k01(t, 67.9, 68.3))}}>CALABAR</div>
      <PhotoCard t={t} at={I[3] + 0.6} n="q02" x={60} y={330} w={300} h={225} r={-6} from={[-160, 0]} out={72.1} />
      <PhotoCard t={t} at={I[3] + 0.72} n="p11" x={700} y={320} w={300} h={225} r={5} from={[160, 0]} out={72.1} />
      <PhotoCard t={t} at={I[3] + 0.84} n="p03" x={70} y={880} w={300} h={225} r={4} from={[-160, 0]} out={72.1} />
      <PhotoCard t={t} at={I[3] + 0.96} n="q01" x={712} y={870} w={300} h={225} fy={0.62} r={-5} from={[160, 0]} out={72.1} />
      <Kicker t={t} text="TLA HAS RECORDED" at={I[2]} out={69.75} y={1150} />
      <Words t={t} text={'MILESTONE\nACHIEVEMENTS'} at={I[3]} times={[I[3], wt('L15', 6)]} out={69.75} size={110} y={1215} emph={{ACHIEVEMENTS: C.yellow}} />
      <Words t={t} text={'SCHOOL STUDENTS\n& YOUNG PEOPLE\nACROSS NIGERIA.'} at={I[4]} times={[I[4], wt('L15', 9), wt('L15', 10), I[5], wt('L15', 12), I[6], wt('L15', 14)]} size={88} y={1180} emph={{NIGERIA: C.yellow}} />
    </AbsoluteFill>
  );
};

// ======================================================================= community: the people, the classroom, the conference, the team
const TEAM: [string, string, string][] = [
  ['t1', 'PATRICK ABUA', 'Head of Governments & International Relations'],
  ['t3', 'MARY-MAGDALENE ISIKA', 'Brand Strategist'],
  ['t4', 'PEACE ARCHIBONG', 'Human Resource Manager (HRM)'],
  ['t5', 'FAITH ODIDA ABANUNG', 'Chief Liaison Officer'],
  ['t2', 'ELE BASSEY', 'Chief Data Analyst'],
];
const Chip: React.FC<{t: number; at: number; text: string; col: string}> = ({t, at, text, col}) => {
  const s = spring(t - at, 12, 0.5); const k = eo(k01(t, at - 0.03, at + 0.25)); if (t < at - 0.03) return null;
  return <div style={{display: 'inline-block', padding: '18px 40px', borderRadius: 999, background: col, ...font(50, 900, C.night), letterSpacing: '0.04em', opacity: k, transform: `scale(${0.6 + 0.4 * s})`}}>{text}</div>;
};
export const Community: React.FC = () => {
  const t = useT(); if (!inScene(t, 'community')) return null; const M = CUE.com as number[]; const [a, b] = SC.community;
  const c3 = CUE.team as number; const dim = eio(k01(t, c3 - 0.2, c3 + 0.4)); const classO = win(t, wt('L16', 7) - 0.15, c3 - 0.3, 0.3, 0.3);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <Pan t={t} n="p06" a={a} b={b} x0={-40} x1={-700} h={1350} />
      <AbsoluteFill style={{background: shade(0.35, 0.94, 34, 56)}} />
      <AbsoluteFill style={{background: `rgba(7,17,31,${0.55 * classO + 0.8 * dim})`}} />
      {/* (a) community */}
      <Kicker t={t} text="A COMMUNITY OF" at={M[0]} out={76.3} y={1080} size={40} />
      <Words t={t} text={'YOUNG MEN\n& WOMEN'} at={M[1]} times={[M[1], wt('L16', 4), wt('L16', 5), wt('L16', 6)]} out={76.3} size={150} y={1150} />
      {/* (b) from the classroom to the conference */}
      <PhotoCard t={t} at={wt('L16', 7) - 0.1} n="p09" x={70} y={260} w={620} h={465} r={-4} from={[-500, 0]} out={c3 - 0.3} />
      {t > M[3] - 0.2 && (() => { const s = spring(t - (M[3] - 0.15), 11, 0.55); const o = win(t, M[3] - 0.15, c3 - 0.3, 0.2, 0.3);
        return <div style={{position: 'absolute', left: 470, top: 470, opacity: o, transform: `translate(${(1 - s) * 500}px, 0) rotate(${5 * s}deg)`, border: '10px solid #f5efe2', borderRadius: 6, boxShadow: '0 30px 60px rgba(0,0,0,.6)'}}>
          <Photo src={img('p15')} w={520} h={488} nat={NAT['p15']} fx={0.5} fy={0} />
        </div>; })()}
      <Words t={t} text={'FROM THE\nCLASSROOM'} at={wt('L16', 7)} times={[wt('L16', 7), wt('L16', 8), M[2]]} out={M[3] - 0.25} size={130} y={1170} />
      <Words t={t} text={'TO THE LET\nCONFERENCE'} at={wt('L16', 10)} times={[wt('L16', 10), wt('L16', 11), M[3], wt('L16', 13)]} out={c3 - 0.3} size={130} y={1170} emph={{LET: C.yellow}} />
      {/* (c) the team, and what they drive */}
      {TEAM.map(([n, name, role], i) => {
        const at = c3 + 0.05 + i * 0.16; const k = eo(k01(t, at, at + 0.45)); if (t < at) return null; const y = 150 + i * 186;
        return (
          <div key={n} style={{position: 'absolute', left: 80, top: y, display: 'flex', alignItems: 'center', gap: 34, opacity: k, transform: `translateX(${(1 - k) * -70}px)`}}>
            <div style={{width: 160, height: 160, borderRadius: 80, overflow: 'hidden', border: `5px solid ${[C.sky, C.orange, C.yellow, C.sky, C.orange][i]}`, flex: 'none', boxSizing: 'border-box'}}>
              <Photo src={img(n)} w={150} h={150} nat={NAT[n]} />
            </div>
            <div style={{width: 780}}>
              <div style={{...font(42, 900), letterSpacing: '0.01em', whiteSpace: 'nowrap'}}>{name}</div>
              <div style={{...font(30, 600, C.mute), marginTop: 8, lineHeight: 1.2}}>{role}</div>
            </div>
          </div>
        );
      })}
      <Kicker t={t} text="DRIVING CHANGE IN" at={M[4]} y={1150} />
      <div style={{position: 'absolute', left: 90, top: 1220, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 22}}>
        <Chip t={t} at={M[5]} text="LEADERSHIP" col={C.yellow} />
        <Chip t={t} at={M[6]} text="BUSINESS" col={C.orange} />
        <Chip t={t} at={M[7]} text="TECHNOLOGY" col={C.sky} />
      </div>
    </AbsoluteFill>
  );
};

// ======================================================================= the invitation
export const Invite: React.FC = () => {
  const t = useT(); if (!inScene(t, 'invite')) return null; const V = CUE.inv as number[]; const [a, b] = SC.invite;
  const you = wt('L18', 6); const ys = spring(t - you, 11, 0.42);
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      <Pan t={t} n="p17" a={a} b={b + 0.3} x0={-330} x1={-60} />
      <AbsoluteFill style={{background: shade(0.35, 0.95, 32, 54)}} />
      <Kicker t={t} text="THE MOVEMENT IS STILL GROWING" at={V[0]} y={1070} size={36} />
      <Words t={t} text={'THE NEXT LEADER\nCOULD BE'} at={wt('L18', 1)} times={[wt('L18', 1), V[1], wt('L18', 3), V[2], wt('L18', 5)]} size={90} y={1140} />
      {t > you - 0.05 && <div style={{position: 'absolute', left: 84, top: 1310, ...font(240, 900, C.yellow), letterSpacing: '-0.04em', opacity: cl((t - you + 0.05) / 0.12),
        transform: `scale(${0.7 + 0.3 * ys})`, transformOrigin: 'left center', textShadow: '0 20px 80px rgba(238,194,28,.35)'}}>YOU.</div>}
    </AbsoluteFill>
  );
};

export const Act3Grain: React.FC = () => { const t = useT(); return t >= CUE.drop && t < SC.logo[0] ? <Grain t={t} o={0.16} /> : null; };
