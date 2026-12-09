// Act I and the twist: the case file on the desk, the investigation board (one big world the camera flies over),
// and the threads that turn gold and pull themselves into the outline of Africa.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, CUE, HAND, SANS, SC, TYPE, wt} from './theme';
import {AF, Mark, NG} from './mark';
import {Grain, NAT, Photo, Words, cl, eio, eis, eo, img, k01, lerp, spring, useT} from './ui';

const BW = 3100, BH = 5400;

// ======================================================================= the board's contents (board pixels, centre positions)
type Item = {x: number; y: number; w: number; h: number; r: number; at: number; pin?: string};
const IT: Record<string, Item> = {
  P1: {x: 1500, y: 800, w: 620, h: 760, r: -2, at: CUE.pinP1},
  C0: {x: 1500, y: 1420, w: 800, h: 330, r: 1.5, at: CUE.pinC0},
  MAP: {x: 560, y: 1640, w: 640, h: 600, r: -4, at: 0, pin: '#2f7fc1'},
  CAL: {x: 2600, y: 1150, w: 440, h: 500, r: 4, at: 0, pin: '#eec21c'},
  E1: {x: 1270, y: 1990, w: 740, h: 330, r: -2, at: CUE.pinE1},
  E2: {x: 1750, y: 2490, w: 760, h: 420, r: 2, at: CUE.pinE2},
  E3: {x: 1270, y: 3000, w: 740, h: 330, r: 1.5, at: CUE.pinE3},
  E4: {x: 1770, y: 3430, w: 740, h: 330, r: -2, at: CUE.pinE4},
  E5: {x: 1200, y: 3850, w: 660, h: 360, r: 1, at: CUE.pinE5},
  P2: {x: 1900, y: 3930, w: 560, h: 540, r: 4, at: CUE.pinP2},
  CLIP: {x: 1420, y: 4380, w: 840, h: 460, r: -1.5, at: CUE.pinClip},
  WHY: {x: 1760, y: 4880, w: 360, h: 360, r: 5, at: CUE.why},
  S1: {x: 2620, y: 2250, w: 330, h: 330, r: -6, at: 0, pin: '#eec21c'},
  S2: {x: 520, y: 2700, w: 330, h: 330, r: 5, at: 0, pin: '#2f7fc1'},
  S3: {x: 2640, y: 3560, w: 330, h: 330, r: -3, at: 0, pin: '#eec21c'},
  S4: {x: 500, y: 3900, w: 330, h: 330, r: 4, at: 0, pin: '#2f7fc1'},
  IC1: {x: 2580, y: 4520, w: 520, h: 330, r: 3, at: 0, pin: '#2f7fc1'},
  IC2: {x: 560, y: 4800, w: 520, h: 330, r: -3, at: 0, pin: '#eec21c'},
  ENV: {x: 1550, y: 2760, w: 780, h: 520, r: -1, at: CUE.pinEnv},
};
const POLAROIDS = ['P1', 'P2'];
const pinOf = (id: string, bottom = false): [number, number] => {
  const it = IT[id]; const a = (it.r * Math.PI) / 180; const dy = bottom ? it.h / 2 - 24 : -it.h / 2 + 34;  // lower pin sits in the margin under the caption
  return [it.x - Math.sin(a) * dy, it.y + Math.cos(a) * dy];
};
// where a string attaches: polaroids use their lower pin for anything below them, so no thread crosses a face
const anchor = (id: string, other: string): [number, number] => {
  const bottom = POLAROIDS.includes(id) && IT[other].y > IT[id].y + IT[id].h / 2 - 60;
  return pinOf(id, bottom);
};
// red string, pin to pin, drawn on its cue
const CHAIN: [string, string, number][] = [
  ['P1', 'C0', CUE.strP1C0], ['C0', 'MAP', CUE.strMap], ['C0', 'E1', CUE.strE1], ['E1', 'E2', CUE.strE2], ['E2', 'E3', CUE.strE3], ['E3', 'E4', CUE.strE4],
  ['E4', 'E5', CUE.strE5], ['E5', 'P2', CUE.strP2], ['E5', 'CLIP', CUE.strClip], ['P2', 'CLIP', CUE.strClip + 0.12], ['CLIP', 'WHY', CUE.why + 0.35],
];
// "every thread led to one file": one thread from every item to the envelope. These sixteen become Africa.
const THREADS = ['P1', 'CAL', 'S1', 'E2', 'S3', 'E4', 'IC1', 'P2', 'WHY', 'CLIP', 'IC2', 'E5', 'S4', 'E3', 'S2', 'MAP'].map((id, i) => [id, CUE.reroute + 0.05 + i * 0.055] as [string, number]);

// ======================================================================= camera
type Cam = [number, number, number, number]; // cx, cy, zoom, rotation (deg)
const START: Cam = [1500, 1000, 1.22, -1.5];
const MOVES: [number, number, Cam, (x: number) => number][] = [
  [SC.subject[0], 5.2, [1500, 1150, 0.98, 0], eis],
  [10.75, 0.75, [1310, 1960, 1.06, -1], eio],
  [11.5, 3.0, [1305, 1975, 1.01, -0.6], eis],
  [14.55, 0.6, [1720, 2480, 1.04, 1], eio],
  [15.15, 4.45, [1725, 2495, 0.99, 0.5], eis],
  [CUE.whipE3, 0.45, [1300, 3000, 1.06, -1.5], eio],
  [CUE.whipE3 + 0.45, 2.2, [1310, 3010, 1.0, -1], eis],
  [CUE.whipE4, 0.42, [1690, 3430, 1.06, 1.5], eio],
  [CUE.whipE4 + 0.42, 2.25, [1690, 3440, 1.0, 1], eis],
  [CUE.whipE5, 0.42, [1540, 3930, 0.8, 0], eio],
  [CUE.pinP2 - 0.15, 0.6, [1740, 3925, 0.96, 0.5], eio],  // lean in on the session photo as it is pinned
  [CUE.wideRoles, 0.9, [1530, 3200, 0.55, 0], eio],
  [CUE.wideRoles + 0.9, CUE.toClip - CUE.wideRoles - 0.9, [1520, 3260, 0.53, 0], eis],
  [CUE.toClip, 0.7, [1500, 4440, 1.0, -1], eio],
  [CUE.toClip + 0.7, CUE.pullBack - CUE.toClip - 0.7, [1515, 4470, 1.04, -0.4], eis],
  [CUE.pullBack, 1.3, [1550, 2700, 0.36, 0], eio],
  [CUE.pushEnv, 0.9, [1550, 2780, 0.95, 0], eio],
  [CUE.pushEnv + 0.9, CUE.pullOut - CUE.pushEnv - 0.9, [1550, 2770, 1.0, 0], eis],
  [CUE.pullOut, 1.35, [1550, 2700, 0.36, 0], eio],
];
const SLAPS = [CUE.pinP1, CUE.pinC0, CUE.pinE1, CUE.pinE2, CUE.pinE3, CUE.pinE4, CUE.pinE5, CUE.pinP2, CUE.why, CUE.pinEnv, CUE.stamp2019];
export const cam = (t: number): Cam => {
  const c = [...START] as Cam;
  for (const [at, d, to, ease] of MOVES) {
    if (t <= at) break;
    const k = ease(k01(t, at, at + d)); const from = [...c];
    for (let i = 0; i < 4; i++) c[i] = lerp(from[i], to[i], k);
  }
  // a little hand-held life, plus a knock when something is slapped onto the board
  let sx = Math.sin(t * 0.9) * 6 + Math.sin(t * 2.3 + 1) * 3, sy = Math.cos(t * 0.7) * 6 + Math.sin(t * 1.9) * 3;
  for (const s of SLAPS) { const d = t - s; if (d > 0 && d < 0.4) { const a = Math.exp(-d * 14) * 9; sx += Math.sin(d * 70) * a; sy += Math.cos(d * 63) * a; } }
  return [c[0] + sx / c[2], c[1] + sy / c[2], c[2], c[3]];
};
const toScreen = (p: [number, number], c: Cam): [number, number] => {
  const a = (c[3] * Math.PI) / 180, dx = p[0] - c[0], dy = p[1] - c[1];
  return [540 + c[2] * (Math.cos(a) * dx - Math.sin(a) * dy), 960 + c[2] * (Math.sin(a) * dx + Math.cos(a) * dy)];
};

// ======================================================================= paper props
const Pin: React.FC<{t: number; at: number; col?: string; x: number; y: number}> = ({t, at, col = C.red, x, y}) => {
  const s = at <= 0 ? 1 : spring(t - at - 0.1, 16, 0.5); if (s <= 0) return null;
  return (
    <div style={{position: 'absolute', left: x - 20, top: y - 20, width: 40, height: 40, borderRadius: 20, zIndex: 5,
      background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,.85) 0 12%, ${col} 32%, rgba(0,0,0,.55) 100%)`,
      boxShadow: '5px 9px 7px rgba(0,0,0,.45)', transform: `scale(${1.6 - 0.6 * s})`, opacity: cl(s * 3)}} />
  );
};
const HL: React.FC<{t: number; at: number; children: React.ReactNode; col?: string}> = ({t, at, children, col = 'rgba(255,214,40,.62)'}) => {
  const k = eo(k01(t, at, at + 0.45));
  return <span style={{backgroundImage: `linear-gradient(${col}, ${col})`, backgroundSize: `${k * 100}% 72%`, backgroundPosition: '0 70%', backgroundRepeat: 'no-repeat', padding: '0 4px', margin: '0 -4px'}}>{children}</span>;
};
const typed = (size: number, extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: TYPE, fontSize: size, color: C.ink, lineHeight: 1.22, ...extra});
const tag = (col = C.red): React.CSSProperties => ({fontFamily: SANS, fontWeight: 800, fontSize: 25, letterSpacing: '0.16em', color: col, marginBottom: 16});
const Card: React.FC<{w: number; h: number; label: string; children: React.ReactNode}> = ({w, h, label, children}) => (
  <div style={{width: w, height: h, boxSizing: 'border-box', padding: '34px 42px 0 46px', position: 'relative', overflow: 'hidden',
    background: `repeating-linear-gradient(180deg, transparent 0 54px, rgba(70,110,170,.22) 54px 56px) 0 92px / 100% calc(100% - 92px) no-repeat, url(${staticFile('tex/paper.jpg')}) 0 0 / 512px`,
    boxShadow: '0 22px 38px rgba(0,0,0,.5), 0 2px 4px rgba(0,0,0,.3)'}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 80, height: 3, background: 'rgba(200,40,50,.45)'}} />
    <div style={{...tag(), marginBottom: 34}}>{label}</div>
    {children}
  </div>
);
const Polaroid: React.FC<{w: number; h: number; src: string; nat: [number, number]; caption: string; fy?: number}> = ({w, h, src, nat, caption, fy}) => (
  <div style={{width: w, height: h, boxSizing: 'border-box', padding: 30, background: `#f2eee4 url(${staticFile('tex/paper.jpg')}) 0 0 / 512px`, boxShadow: '0 26px 44px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.3)'}}>
    <Photo src={src} w={w - 60} h={h - 160} nat={nat} fy={fy} style={{filter: 'sepia(.18) contrast(1.04)'}} />
    <div style={{fontFamily: HAND, fontSize: 46, color: '#22252e', textAlign: 'center', marginTop: 24, whiteSpace: 'nowrap'}}>{caption}</div>
  </div>
);
const Sticky: React.FC<{w: number; text: string; size?: number; col?: string; children?: React.ReactNode}> = ({w, text, size = 64, col = '#f3d34a', children}) => (
  <div style={{width: w, height: w, background: `linear-gradient(160deg, rgba(255,255,255,.22), transparent 40%), ${col}`, boxShadow: '0 18px 28px rgba(0,0,0,.45)', position: 'relative',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: HAND, fontSize: size, color: '#26231d', textAlign: 'center', lineHeight: 1.05}}>{text}{children}</div>
);

// the envelope: back, the card inside (slides out), front pocket, flap
const Envelope: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => {
  const flap = eio(k01(t, CUE.flap, CUE.flap + 0.55)); const out = eo(k01(t, CUE.cardOut, CUE.cardOut + 0.8));
  const st = spring(t - CUE.stamp2019, 18, 0.55); const glow = eo(k01(t, CUE.flap + 0.2, CUE.cardOut + 0.6));
  const manila = `url(${staticFile('tex/manila.jpg')}) 0 0 / 512px`;
  return (
    <div style={{width: w, height: h, position: 'relative'}}>
      <div style={{position: 'absolute', inset: 0, background: manila, filter: 'brightness(.78)', boxShadow: '0 30px 50px rgba(0,0,0,.6)'}} />
      <div style={{position: 'absolute', left: w * 0.5 - 220, top: h * 0.5 - 300, width: 440, height: 440, borderRadius: 220, background: 'radial-gradient(circle, rgba(255,220,120,.55), transparent 65%)', opacity: glow}} />
      {/* the card that slides out */}
      <div style={{position: 'absolute', left: 50, width: w - 100, top: 40 - out * 330, height: h - 70, background: '#fbf8f1', boxShadow: '0 10px 30px rgba(0,0,0,.35)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 34, boxSizing: 'border-box'}}>
        <Mark width={170} figs={[1, 1, 1]} />
        <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.navy, letterSpacing: '0.01em', marginTop: 14}}>TAKE LEAD AFRICA</div>
      </div>
      <div style={{position: 'absolute', inset: 0, background: manila, clipPath: 'polygon(0 0, 50% 52%, 100% 0, 100% 100%, 0 100%)', boxShadow: '0 -2px 0 rgba(0,0,0,.2)'}}>
        <div style={{position: 'absolute', left: 50, bottom: 46, ...typed(44)}}>CASE FILE: 2019</div>
        <div style={{position: 'absolute', right: 50, bottom: 40, width: 220, height: 110, border: '7px solid rgba(178,30,38,.88)', borderRadius: 10, color: 'rgba(178,30,38,.88)',
          fontFamily: SANS, fontWeight: 900, fontSize: 72, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.04em',
          transform: `rotate(-9deg) scale(${2.2 - 1.2 * st})`, opacity: t >= CUE.stamp2019 ? cl(st * 4) : 0, mixBlendMode: 'multiply'}}>2019</div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h * 0.56, background: manila, filter: `brightness(${flap > 0.5 ? 0.72 : 0.95})`,
        clipPath: 'polygon(0 0, 100% 0, 50% 100%)', transformOrigin: '50% 0', transform: `scaleY(${Math.cos(flap * Math.PI)})`,
        boxShadow: '0 4px 8px rgba(0,0,0,.3)', zIndex: out > 0 ? -1 : 2}} />
    </div>
  );
};

const ItemBody: React.FC<{id: string; t: number}> = ({id, t}) => {
  const it = IT[id];
  switch (id) {
    case 'P1': return <Polaroid w={it.w} h={it.h} src={img('1')} nat={NAT['1']} caption="WISDOM ESEH ARONG" fy={0.3} />;
    case 'P2': return <Polaroid w={it.w} h={it.h} src={img('q04s')} nat={NAT['q04s']} caption="TLA SESSION" />;
    case 'C0': return (
      <Card w={it.w} h={it.h} label="SUBJECT">
        <div style={typed(44)}>NAME: WISDOM ESEH ARONG<br />OCCUPATION: <HL t={t} at={wt('L02', 3) - 0.05}>ECONOMIST</HL><br />BASE: <HL t={t} at={wt('L02', 4)}>CALABAR, NIGERIA</HL></div>
      </Card>
    );
    case 'E1': return <Card w={it.w} h={it.h} label="EVIDENCE 01 · EDUCATION"><div style={typed(46)}>DEGREE IN <HL t={t} at={wt('L03', 3)}>ECONOMICS</HL><br /><HL t={t} at={CUE.hlE1}>UNIVERSITY OF CALABAR</HL></div></Card>;
    case 'E2': return (
      <Card w={it.w} h={it.h} label="EVIDENCE 02 · LEADERSHIP">
        <div style={typed(46)}><HL t={t} at={CUE.pinE2 + 0.2}>PRESIDENT</HL><br /><HL t={t} at={CUE.hlE2}>NIGERIAN ECONOMICS</HL><br /><HL t={t} at={CUE.hlE2 + 0.6}>STUDENTS' ASSOCIATION</HL><br /><span style={{fontSize: 36}}>UNIVERSITY OF CALABAR CHAPTER</span></div>
      </Card>
    );
    case 'E3': return <Card w={it.w} h={it.h} label="EVIDENCE 03 · FIELD"><div style={typed(46)}><HL t={t} at={CUE.pinE3 + 0.2}>KPO SUPERVISOR,</HL><br /><HL t={t} at={CUE.hlE3 - 0.25}>CROSS RIVER STATE</HL> REGION</div></Card>;
    case 'E4': return <Card w={it.w} h={it.h} label="EVIDENCE 04 · TECHNOLOGY"><div style={typed(46)}><HL t={t} at={CUE.pinE4 + 0.1}>TECH LEAD</HL><br />AT A <HL t={t} at={wt('L05', 11)}>MILITARY BASE</HL>, NIGERIA</div></Card>;
    case 'E5': return <Card w={it.w} h={it.h} label="EVIDENCE 05 · VOICE"><div style={typed(50)}><HL t={t} at={CUE.pinE5 + 0.1}>AUTHOR.</HL><br /><HL t={t} at={(CUE.pinE5 + CUE.pinP2) / 2 + 0.05}>THOUGHT LEADER.</HL><br /><HL t={t} at={CUE.pinP2 + 0.05}>PUBLIC SPEAKER.</HL></div></Card>;
    case 'CLIP': return (
      <div style={{width: it.w, height: it.h, boxSizing: 'border-box', padding: '40px 50px', background: `linear-gradient(rgba(235,228,212,.55), rgba(235,228,212,.55)), url(${staticFile('tex/paper.jpg')}) 0 0 / 512px`,
        clipPath: 'polygon(0 2%, 6% 0, 14% 2%, 22% 0, 31% 1.5%, 40% 0, 50% 2%, 60% 0, 70% 1.6%, 80% 0, 90% 2%, 100% 0, 99% 50%, 100% 100%, 90% 98%, 80% 100%, 70% 98.4%, 60% 100%, 50% 98%, 40% 100%, 30% 98.5%, 20% 100%, 10% 98%, 0 100%, 1% 50%)',
        filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.5))'}}>
        <div style={tag()}>MOTIVE · FOUNDER'S PROFILE</div>
        <div style={typed(45, {lineHeight: 1.3})}>“…initiated to demystify the myths behind Africa's <HL t={t} at={CUE.hlGap}>economic gap</HL> and <HL t={t} at={CUE.hlTussle}>leadership tussle</HL>, proposing viable solutions.”</div>
      </div>
    );
    case 'WHY': {
      const k = eio(k01(t, CUE.whyCircle, CUE.whyCircle + 0.5));
      return (
        <Sticky w={it.w} text="WHY?" size={130}>
          <svg width={it.w + 80} height={it.w + 80} style={{position: 'absolute', left: -40, top: -40, overflow: 'visible'}}>
            <path d={`M ${it.w * 0.86} ${it.w * 0.2} C ${it.w * 1.25} ${it.w * 0.55}, ${it.w * 0.9} ${it.w * 1.05}, ${it.w * 0.45} ${it.w * 0.98} C 0 ${it.w * 0.9}, ${it.w * 0.05} ${it.w * 0.25}, ${it.w * 0.55} ${it.w * 0.18} C ${it.w * 0.75} ${it.w * 0.16}, ${it.w * 0.95} ${it.w * 0.3}, ${it.w * 1.0} ${it.w * 0.45}`}
              fill="none" stroke="rgba(190,24,34,.92)" strokeWidth={11} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
          </svg>
        </Sticky>
      );
    }
    case 'MAP': {
      const s = 520 / NG.w;
      return (
        <div style={{width: it.w, height: it.h, boxSizing: 'border-box', padding: '30px 40px', background: `url(${staticFile('tex/paper.jpg')}) 0 0 / 512px`, boxShadow: '0 22px 38px rgba(0,0,0,.5)'}}>
          <div style={tag('#2b4f7d')}>NIGERIA</div>
          <svg width={560} height={NG.h * s + 10} style={{overflow: 'visible'}}>
            <g transform={`translate(10 6) scale(${s})`}>
              <path d={NG.d} fill="rgba(43,79,125,.12)" stroke="#2b4f7d" strokeWidth={4 / s} strokeLinejoin="round" />
              <circle cx={NG.calabar[0]} cy={NG.calabar[1]} r={10 / s} fill={C.red} />
              <circle cx={NG.calabar[0]} cy={NG.calabar[1]} r={34 / s} fill="none" stroke={C.red} strokeWidth={5 / s} />
            </g>
          </svg>
          <div style={{position: 'absolute', left: 40 + NG.calabar[0] * s + 50, top: 30 + 41 + NG.calabar[1] * s - 40, fontFamily: HAND, fontSize: 40, color: C.red}}>CALABAR</div>
        </div>
      );
    }
    case 'CAL': return (
      <div style={{width: it.w, height: it.h, background: `url(${staticFile('tex/paper.jpg')}) 0 0 / 512px`, boxShadow: '0 22px 38px rgba(0,0,0,.5)', overflow: 'hidden'}}>
        <div style={{height: 120, background: '#b8222a', color: '#fff', fontFamily: SANS, fontWeight: 900, fontSize: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', letterSpacing: '0.04em'}}>2019</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, padding: 24}}>
          {Array.from({length: 35}, (_, i) => <div key={i} style={{height: 44, border: '2px solid rgba(40,40,40,.25)'}} />)}
        </div>
      </div>
    );
    case 'S1': return <Sticky w={it.w} text="UNICAL" />;
    case 'S2': return <Sticky w={it.w} text="ECONO-MIST" col="#9fd3e0" />;
    case 'S3': return <Sticky w={it.w} text="CROSS RIVER" col="#f6a96b" />;
    case 'S4': return <Sticky w={it.w} text="LEADER?" />;
    case 'IC1': case 'IC2': return (
      <Card w={it.w} h={it.h} label={id === 'IC1' ? 'NOTE' : 'LEADS'}>
        {[0, 1, 2].map((i) => <div key={i} style={{height: 6, width: `${78 - i * 17}%`, background: 'rgba(40,40,60,.55)', borderRadius: 3, margin: '22px 0 30px'}} />)}
      </Card>
    );
    case 'ENV': return <Envelope t={t} w={it.w} h={it.h} />;
  }
  return null;
};

const BoardItem: React.FC<{id: string; t: number}> = ({id, t}) => {
  const it = IT[id]; if (it.at > 0 && t < it.at - 0.02) return null;
  const s = it.at > 0 ? spring(t - it.at, 15, 0.55) : 1; const o = it.at > 0 ? cl((t - it.at) / 0.06) : 1;
  const [px, py] = pinOf(id);
  const fromTop = id === 'ENV' ? (1 - eo(k01(t, it.at, it.at + 0.25))) * -500 : 0;
  return (
    <>
      <div style={{position: 'absolute', left: it.x - it.w / 2, top: it.y - it.h / 2 + fromTop, width: it.w, height: it.h, opacity: o,
        transform: `rotate(${it.r + (1 - s) * 4}deg) scale(${1.16 - 0.16 * s})`}}>
        <ItemBody id={id} t={t} />
      </div>
      {id !== 'ENV' ? <Pin t={t} at={it.at} col={it.pin} x={px} y={py} /> : <Pin t={t} at={CUE.reroute - 0.15} x={it.x} y={it.y + 70} />}
      {POLAROIDS.includes(id) && (() => { const [bx, by] = pinOf(id, true); return <Pin t={t} at={it.at > 0 ? it.at + 0.1 : 0} col={it.pin} x={bx} y={by} />; })()}
    </>
  );
};

// ======================================================================= the threads, drawn in screen space so they can become Africa
const K = 40;
// Africa as it sits on screen in the twist (and in the mask that opens Act III)
export const AFS = {w: 760, x: 160, y: 470}; const AFK = AFS.w / (AF.w + 48);
export const afScreen = (p: number[]): [number, number] => [AFS.x + (p[0] + 24) * AFK, AFS.y + (p[1] + 24) * AFK];
export const AF_C: [number, number] = [540, AFS.y + ((AF.h + 48) * AFK) / 2];
const ARCS = (() => {
  const P = AF.pts; const n = P.length; const out: [number, number][][] = [];
  for (let j = 0; j < 16; j++) {
    const a = (j * n) / 16, b = ((j + 1) * n) / 16; const arc: [number, number][] = [];
    for (let i = 0; i < K; i++) { const f = a + ((b - a) * i) / (K - 1); const i0 = Math.floor(f) % n, i1 = (i0 + 1) % n, u = f - Math.floor(f); arc.push(afScreen([lerp(P[i0][0], P[i1][0], u), lerp(P[i0][1], P[i1][1], u)])); }
    out.push(arc);
  }
  return out;
})();
const bez = (A: [number, number], B: [number, number], s: number, sag: number): [number, number] => {
  const M: [number, number] = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + sag];
  return [(1 - s) ** 2 * A[0] + 2 * (1 - s) * s * M[0] + s * s * B[0], (1 - s) ** 2 * A[1] + 2 * (1 - s) * s * M[1] + s * s * B[1]];
};
const strPts = (A: [number, number], B: [number, number], draw: number, c: Cam) => {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]); const sag = Math.min(110, L * 0.08); const pts: [number, number][] = [];
  for (let i = 0; i < K; i++) pts.push(toScreen(bez(A, B, (i / (K - 1)) * draw, sag), c));
  return pts;
};
const poly = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
const mixCol = (k: number) => { const a = [184, 34, 42], b = [242, 193, 78]; return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], k))).join(',')})`; };

const Threads: React.FC<{t: number; c: Cam}> = ({t, c}) => {
  const gold = eio(k01(t, CUE.glow, CUE.glow + 0.8)); const col = mixCol(gold);
  const chainO = 1 - eio(k01(t, CUE.lampOff, CUE.lampOff + 0.5));
  const morphO = 1 - eio(k01(t, CUE.morphEnd - 0.1, CUE.morphEnd + 0.4));
  const wPx = Math.max(3.4, 4.2 * c[2]);
  // the thread i goes to the arc whose direction (from Africa's centre) is closest to the thread's own direction
  const envPin: [number, number] = [IT.ENV.x, IT.ENV.y + 70];
  const order = THREADS.map(([id], i) => { const p = toScreen(pinOf(id), [1550, 2700, 0.36, 0]); return {i, a: Math.atan2(p[1] - 900, p[0] - 540)}; }).sort((x, y) => x.a - y.a);
  const arcOrder = ARCS.map((arc, j) => { const m = arc[K >> 1]; return {j, a: Math.atan2(m[1] - AF_C[1], m[0] - AF_C[0])}; }).sort((x, y) => x.a - y.a);
  const map: Record<number, number> = {}; order.forEach((o, n) => (map[o.i] = arcOrder[n].j));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {chainO > 0 && CHAIN.map(([a, b, at], i) => {
        const d = eo(k01(t, at, at + 0.55)); if (d <= 0 || t < IT[b].at) return null;
        const pts = strPts(anchor(a, b), anchor(b, a), d, c);
        return <g key={'c' + i} opacity={chainO}><polyline points={poly(pts.map(([x, y]) => [x + 4, y + 7]))} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth={wPx} />
          <polyline points={poly(pts)} fill="none" stroke={C.red} strokeWidth={wPx} strokeLinecap="round" /></g>;
      })}
      {morphO > 0 && THREADS.map(([id, at], i) => {
        const d = eo(k01(t, at, at + 0.6)); if (d <= 0) return null;
        let pts = strPts(anchor(id, 'ENV'), envPin, d, c);
        const m = eio(k01(t, CUE.morph + (i % 8) * 0.06, CUE.morph + 1.5 + (i % 8) * 0.06));
        if (m > 0) { const arc = ARCS[map[i]]; pts = pts.map((p, n) => [lerp(p[0], arc[n][0], m), lerp(p[1], arc[n][1], m)]); }
        return <g key={'t' + i} opacity={morphO}>
          {gold > 0 && <polyline points={poly(pts)} fill="none" stroke={col} strokeWidth={wPx * 4} strokeOpacity={0.22 * gold} strokeLinecap="round" />}
          <polyline points={poly(pts)} fill="none" stroke={col} strokeWidth={lerp(wPx, 5, m)} strokeLinecap="round" strokeLinejoin="round" />
        </g>;
      })}
    </svg>
  );
};

// ======================================================================= cold open: the case file on the desk
const TypeLines: React.FC<{t: number}> = ({t}) => {
  const L = CUE.type as unknown as [number, string][]; const cps = CUE.typeCps;
  const rows: [string, string][] = [];
  L.forEach(([at, s], i) => { const n = Math.floor(cl((t - at) * cps, 0, s.length)); if (i === 2) rows[1][1] = s.slice(0, n); else rows.push([s.slice(0, n), '']); });
  const cur = Math.floor(t * 2.6) % 2 === 0;
  return (
    <div style={{...typed(50), lineHeight: 1.55}}>
      {rows.map(([a, b], i) => <div key={i} style={{whiteSpace: 'pre'}}>{a}{b ? ' ' : ''}{b && <span style={{fontSize: 54}}>{b}</span>}</div>)}
      <span style={{opacity: cur && t < CUE.stamp ? 0.8 : 0}}>▌</span>
    </div>
  );
};
export const ColdOpen: React.FC = () => {
  const t = useT(); if (t > SC.cold[1] + 0.05) return null;
  const on = t < CUE.lampOn ? 0 : t < 0.31 ? 0.5 : t < 0.38 ? 0.3 : t < 0.47 ? 0.75 : t < 0.53 ? 0.6 : lerp(0.6, 1, eo(k01(t, 0.53, 0.9)));
  const z = 1.04 + 0.07 * eis(k01(t, 0, 5.4)); const st = spring(t - CUE.stamp, 18, 0.55);
  let sx = 0, sy = 0; { const d = t - CUE.stamp; if (d > 0 && d < 0.45) { const a = Math.exp(-d * 12) * 14; sx = Math.sin(d * 80) * a; sy = Math.cos(d * 71) * a; } }
  return (
    <AbsoluteFill style={{background: '#0a0705', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${z}) rotate(-1.5deg)`, opacity: on}}>
        <AbsoluteFill style={{background: `url(${staticFile('tex/cork.jpg')}) 0 0 / 600px`, filter: 'brightness(.32) saturate(.6) sepia(.4)'}} />
        <div style={{position: 'absolute', left: 95, top: 400, width: 890, height: 1180, background: `url(${staticFile('tex/manila.jpg')}) 0 0 / 512px`, boxShadow: '0 40px 80px rgba(0,0,0,.75)', transform: 'rotate(-2deg)'}}>
          <div style={{position: 'absolute', left: 0, top: -58, width: 330, height: 64, background: `url(${staticFile('tex/manila.jpg')}) 0 0 / 512px`, borderRadius: '14px 14px 0 0', filter: 'brightness(.93)'}} />
          <div style={{position: 'absolute', left: 64, right: 50, top: 80, borderBottom: '3px solid rgba(40,30,20,.5)', paddingBottom: 18, ...tag('#6b2a1f'), fontSize: 30}}>CONFIDENTIAL · INVESTIGATION</div>
          <div style={{position: 'absolute', left: 64, top: 190, right: 40}}><TypeLines t={t} /></div>
          <div style={{position: 'absolute', left: 64, right: 60, bottom: 90, height: 260, border: '3px dashed rgba(40,30,20,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...typed(36, {color: 'rgba(40,30,20,.5)'})}}>PHOTO ATTACHED</div>
          {t >= CUE.stamp && <div style={{position: 'absolute', left: 100, top: 600, padding: '12px 30px', border: '10px solid rgba(178,30,38,.9)', borderRadius: 14, color: 'rgba(178,30,38,.9)',
            fontFamily: SANS, fontWeight: 900, fontSize: 96, letterSpacing: '0.08em', transform: `rotate(-12deg) scale(${2.3 - 1.3 * st})`, opacity: cl(st * 4), mixBlendMode: 'multiply',
            WebkitMaskImage: `url(${staticFile('tex/grain3.png')})`, WebkitMaskSize: '540px 960px'}}>CLASSIFIED</div>}
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 50% at 52% 46%, rgba(255,200,130,${0.16 * on}) 0%, transparent 55%), radial-gradient(130% 80% at 50% 46%, transparent 35%, rgba(0,0,0,.82) 100%)`}} />
    </AbsoluteFill>
  );
};

// ======================================================================= the board world + twist
export const Board: React.FC = () => {
  const t = useT(); if (t < SC.subject[0] - 0.05 || t > CUE.drop + 0.8) return null;
  const c = cam(t);
  const boardO = 1 - eis(k01(t, CUE.morph + 0.2, CUE.morph + 1.8));
  const dark = t < CUE.lampOff ? 0 : 0.84 * eo(k01(t, CUE.lampOff, CUE.lampOff + 0.12));
  const ids = ['MAP', 'CAL', 'S1', 'S2', 'S3', 'S4', 'IC1', 'IC2', 'P1', 'C0', 'E1', 'E2', 'E3', 'E4', 'E5', 'P2', 'CLIP', 'WHY', 'ENV'];
  return (
    <AbsoluteFill style={{background: C.night, overflow: 'hidden'}}>
      {boardO > 0 && (
        <AbsoluteFill style={{opacity: boardO}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: BW, height: BH, transformOrigin: '0 0',
            transform: `translate(540px, 960px) rotate(${c[3]}deg) scale(${c[2]}) translate(${-c[0]}px, ${-c[1]}px)`,
            background: `url(${staticFile('tex/cork.jpg')}) 0 0 / 1024px`, boxShadow: 'inset 0 0 0 60px #3b2a1a, inset 0 0 0 72px #24180d'}}>
            {ids.map((id) => <BoardItem key={id} id={id} t={t} />)}
          </div>
          {dark > 0 && <AbsoluteFill style={{background: `rgba(4,8,16,${dark})`}} />}
        </AbsoluteFill>
      )}
      {t > CUE.lampOff && <AbsoluteFill style={{background: C.night, opacity: 1 - boardO}} />}
      <Threads t={t} c={c} />
      {/* desk-lamp light for Act I: warm centre, dark corners */}
      {t < CUE.lampOff && <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% 44%, rgba(255,190,110,.10) 0%, transparent 50%), radial-gradient(135% 85% at 50% 45%, transparent 42%, rgba(10,5,0,.7) 100%)'}} />}
    </AbsoluteFill>
  );
};

// the outline the threads become, the two lines, and the light that builds before the drop
export const Twist: React.FC = () => {
  const t = useT(); if (t < CUE.morph || t > CUE.drop + 0.05) return null;
  const k = eo(k01(t, CUE.morphEnd - 0.2, CUE.morphEnd + 0.5)); const fill = eis(k01(t, CUE.morphEnd, CUE.morphEnd + 1.2));
  const build = eis(k01(t, CUE.drop - 1.2, CUE.drop)); const s = 1 + 0.07 * build;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 540px ${AF_C[1]}px, rgba(242,193,78,${0.16 * fill + 0.4 * build}) 0%, transparent ${38 + 20 * build}%)`}} />
      {k > 0 && <div style={{position: 'absolute', left: AFS.x, top: AFS.y, opacity: k, transform: `scale(${s})`, transformOrigin: `${540 - AFS.x}px ${AF_C[1] - AFS.y}px`,
        filter: `drop-shadow(0 0 ${18 + 40 * build}px rgba(242,193,78,${0.45 + 0.4 * build}))`}}>
        <Mark width={AFS.w} fill={C.africaLit} mada={C.mada} rim={C.gold} rimW={6} fillK={fill} figs={[0, 0, 0]} />
      </div>}
      <Words t={t} text={'THIS WAS NEVER\nABOUT ONE MAN.'} at={wt('L10', 1)} out={CUE.morphEnd + 0.05} times={[wt('L10', 1), wt('L10', 2), wt('L10', 3), wt('L10', 6), wt('L10', 7), wt('L10', 8)]}
        size={96} y={1340} x={90} w={900} align="center" />
      <Words t={t} text={"IT'S ABOUT\nA CONTINENT."} at={wt('L11', 0)} out={CUE.drop - 0.35} times={[wt('L11', 0), wt('L11', 3), wt('L11', 4), wt('L11', 5)]}
        size={112} y={1330} x={90} w={900} align="center" emph={{CONTINENT: C.yellow}} />
    </AbsoluteFill>
  );
};

export const BoardGrain: React.FC = () => { const t = useT(); return t < CUE.drop ? <Grain t={t} o={t < CUE.lampOff ? 0.5 : 0.3} /> : null; };
