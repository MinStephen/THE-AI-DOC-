// The 2D layer over the 3D worlds: kinetic voiceover lines, district titles, the 15 platform cards, wallet, Vivid Q&A, end card, credit.
// Every time comes from the voiceover table (timeline.json + vo_segments.json), so text lands on the spoken words.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, SC, VO} from './theme';
import SEG from './vo_segments.json';
import {Avatar, CardHead, Chip, Glass, Icon, Kicker, Words, cl, eio, eo, font, goldText, k01, spring, useT, win} from './ui';
import {ASK, PLATFORMS} from './shots';

const S = (k: string, i: number) => VO[k] + (SEG as Record<string, number[][]>)[k][i][0];
const E = (k: string, i: number) => VO[k] + (SEG as Record<string, number[][]>)[k][i][1];

// card timings: on screen while the voiceover names the platform
export const CARD = [
  [S('L06', 1), VO.L07 - 0.25], [VO.L07, SC.connect[1] - 0.35],
  [S('L08', 1), VO.L09 - 0.2], [VO.L09, S('L09', 1) - 0.2], [S('L09', 1), S('L09', 2) - 0.25], [S('L09', 2), SC.ent[1] - 0.35],
  [S('L10', 1), VO.L11 - 0.2], [VO.L11, S('L11', 1) - 0.2], [S('L11', 1), VO.L12 - 0.2], [VO.L12, S('L12', 2) - 0.2], [S('L12', 2), SC.life[1] - 0.35],
  [S('L13', 1), S('L13', 1) + 1.75], [S('L13', 1) + 1.75, VO.L14 - 0.2], [0, 0], [VO.L14, SC.markets[1] - 0.35],
] as [number, number][];

// ======================================================================= cold open
export const Chaos: React.FC = () => {
  const t = useT(); if (t > SC.chaos[1] + 0.3) return null;
  const crack = SC.chaos[1] - 1.35;
  return (
    <AbsoluteFill>
      <Words t={t} text="One life." at={S('L01', 0)} out={S('L02', 0) - 0.35} y={190} size={150} align="center" w={900} />
      <Words t={t} text="Fifteen apps." at={S('L01', 1)} out={S('L02', 0) - 0.35} y={360} size={150} align="center" w={900} emph={['Fifteen']} />
      <Words t={t} text="Chat here." at={S('L02', 0)} out={crack} y={170} size={112} />
      <Words t={t} text="Pay there." at={S('L02', 0) + 0.62} out={crack} y={300} size={112} />
      <Words t={t} text={'Trade somewhere\nelse.'} at={S('L02', 1)} out={crack} y={430} size={112} emph={['somewhere', 'else.']} />
    </AbsoluteFill>
  );
};

// ======================================================================= title + meet Vivid
export const Title: React.FC = () => {
  const t = useT(); if (t < SC.title[0] - 0.2 || t > SC.orbit[1] + 0.3) return null;
  const q = VO.L03; const l4 = 'L04', l5 = 'L05';
  return (
    <AbsoluteFill>
      <Words t={t} text={'What if the whole\nworld lived on\none street?'} at={q + 0.02} out={q + 2.55} y={190} size={112} times={[0, 0.2, 0.35, 0.55, 0.8, 1.05, 1.25, 1.45, 1.75].map((d) => q + d)} emph={['one', 'street?']} />
      <Kicker t={t} text="WorldStreet" at={q + 2.75} out={SC.title[1] - 0.25} y={1270} />
      <Words t={t} text={'Welcome to the\nnew economy.'} at={q + 2.85} out={SC.title[1] - 0.25} y={1320} size={112} emph={['new', 'economy.']} />
      <Kicker t={t} text="This is WorldStreet" at={S(l4, 0)} out={VO[l5] - 0.3} y={1290} />
      <Words t={t} text="One account." at={S(l4, 1)} out={VO[l5] - 0.3} y={1345} size={112} />
      <Words t={t} text="Fifteen platforms." at={S(l4, 2)} out={VO[l5] - 0.3} y={1465} size={112} emph={['Fifteen', 'platforms.']} />
      <Kicker t={t} text="Vivid AI" at={S(l5, 0)} out={SC.orbit[1] - 0.45} y={1290} />
      <Words t={t} text="Meet Vivid." at={S(l5, 0) + 0.05} out={SC.orbit[1] - 0.45} y={1345} size={124} emph={['Vivid.']} />
      <Words t={t} text="Your own AI, to show you around." at={S(l5, 1)} out={SC.orbit[1] - 0.45} y={1490} size={48} weight={600} color={C.mute} stagger={0.06} />
    </AbsoluteFill>
  );
};

// ======================================================================= district title (persistent label + the site's headline)
const District: React.FC<{t: number; name: string; exits: string; head: string; acc: string; at: number; headOut: number; out: number}> = ({t, name, exits, head, acc, at, headOut, out}) => (
  <>
    <Kicker t={t} text={`${name} · ${exits}`} at={at} out={out} y={150} color={acc} />
    <Words t={t} text={head} at={at + 0.1} out={headOut} y={205} size={96} emph={head.split(/[ \n]/).slice(-1)} />
  </>
);

// ======================================================================= platform card visuals
const P = PLATFORMS;
const cardBox = (t: number, i: number, children: React.ReactNode) => {
  const [at, out] = CARD[i];
  return (
    <Glass key={i} t={t} at={at} out={out} x={70} y={300} w={940} pad={44}>
      <CardHead t={t} at={at} exit={i + 1} name={P[i].name} line={P[i].line} acc={P[i].acc} icon={P[i].ic} />
      <div style={{position: 'relative', marginTop: 36}}>{children}</div>
    </Glass>
  );
};
const Row: React.FC<{children: React.ReactNode; gap?: number; style?: React.CSSProperties}> = ({children, gap = 18, style}) => <div style={{display: 'flex', alignItems: 'center', gap, flexWrap: 'wrap', ...style}}>{children}</div>;
const Panel: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div style={{borderRadius: 30, background: 'rgba(0,0,0,.28)', border: '1.5px solid rgba(255,255,255,.12)', padding: 28, boxSizing: 'border-box', ...style}}>{children}</div>
);
const pin = (t: number, at: number, d = 0) => ({opacity: eo(k01(t, at + d, at + d + 0.3)), transform: `translateY(${(1 - spring(t - at - d, 12, 0.5)) * 40}px)`});

const WorldSpace = (t: number, at: number) => (
  <>
    <Panel>
      <Row gap={0}>{['Ada Okafor', 'Kofi Mensah', 'Zara Bello', 'Tunde Ade', 'Wanjiru K', 'Liam Osei', 'Nia Cole'].map((n, i) => (
        <div key={n} style={{marginLeft: i ? -26 : 0, ...pin(t, at, 0.25 + i * 0.06)}}><Avatar name={n} size={104} hue={(i * 47 + 20) % 360} ring="#16130f" /></div>))}</Row>
      <div style={{...font(46, 800), marginTop: 26, ...pin(t, at, 0.5)}}>Lagos Creators</div>
      <div style={{...font(32, 600, C.mute), marginTop: 6, ...pin(t, at, 0.55)}}>12.4k members · 38 online</div>
    </Panel>
    <Panel style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 22, ...pin(t, at, 0.7)}}>
      <div style={{width: 22, height: 22, borderRadius: 11, background: C.rose, boxShadow: `0 0 20px ${C.rose}`}} />
      <div style={font(36, 700)}>Live voice room</div>
      <div style={{marginLeft: 'auto', display: 'flex', gap: 8, alignItems: 'center', height: 60}}>{Array.from({length: 12}, (_, i) => (
        <div key={i} style={{width: 9, borderRadius: 5, background: C.teal, height: 14 + 40 * Math.abs(Math.sin(t * 7 + i * 0.9))}} />))}</div>
    </Panel>
  </>
);
const WorldMeet = (t: number, at: number) => {
  const cities = ['Lagos', 'London', 'Toronto', 'Nairobi', 'Accra', 'Dubai']; const people = ['Ada Okafor', 'Sam Reed', 'Maya Chen', 'Wanjiru K', 'Kofi Mensah', 'Omar Ali'];
  return (
    <>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16}}>{cities.map((c, i) => (
        <div key={c} style={{height: 230, borderRadius: 26, position: 'relative', overflow: 'hidden', background: `linear-gradient(150deg, hsl(${(i * 53 + 180) % 360},55%,32%), hsl(${(i * 53 + 230) % 360},60%,14%))`,
          border: i === 1 ? `3px solid ${C.teal}` : '1.5px solid rgba(255,255,255,.14)', ...pin(t, at, 0.2 + i * 0.07)}}>
          <div style={{position: 'absolute', left: '50%', top: 34, transform: 'translateX(-50%)'}}><Avatar name={people[i]} size={110} hue={(i * 61 + 10) % 360} /></div>
          <div style={{position: 'absolute', left: 16, bottom: 14, ...font(26, 700)}}>{c}</div>
        </div>))}</div>
      <Row style={{marginTop: 30}}>
        <Chip t={t} at={S('L07', 0) + 0.3} text="Up to 1,000 people" icon="users" acc={C.teal} />
        <Chip t={t} at={S('L07', 1)} text="Free" solid acc={C.teal} />
        <Chip t={t} at={S('L07', 2)} text="No time limit" icon="check" acc={C.teal} />
      </Row>
      <Panel style={{marginTop: 22, padding: '20px 26px', ...pin(t, at, 1.1)}}><span style={font(32, 600, C.mute)}>Live translated captions </span><span style={font(32, 700, C.teal)}>· Bonjour → Hello</span></Panel>
    </>
  );
};
const Xstream = (t: number, at: number) => {
  const lead = 0.54 + 0.06 * Math.sin((t - at) * 2.2);
  return (
    <>
      <Row><Chip t={t} at={at + 0.2} text="LIVE" solid acc={C.rose} /><Chip t={t} at={at + 0.3} text="12.8k watching" icon="radio" acc={C.rose} /></Row>
      <Panel style={{marginTop: 24, ...pin(t, at, 0.35)}}>
        <Row style={{justifyContent: 'space-between'}}><Row><Avatar name="Tobi B" size={96} hue={300} /><span style={font(40, 800)}>Tobi</span></Row>
          <span style={font(36, 800, C.gold)}>VS</span><Row><span style={font(40, 800)}>Ama</span><Avatar name="Ama K" size={96} hue={190} /></Row></Row>
        <div style={{height: 34, borderRadius: 17, marginTop: 26, overflow: 'hidden', display: 'flex', background: '#0003'}}>
          <div style={{width: `${lead * 100}%`, background: `linear-gradient(90deg, ${C.magenta}, ${C.violet})`}} /><div style={{flex: 1, background: `linear-gradient(90deg, ${C.teal}, #2F6BFF)`}} /></div>
        <Row style={{justifyContent: 'space-between', marginTop: 12}}><span style={font(32, 700, C.violet)}>{Math.round(lead * 100)}%</span><span style={font(32, 700, C.teal)}>{100 - Math.round(lead * 100)}%</span></Row>
      </Panel>
      <div style={{position: 'absolute', right: 0, top: -200, height: 200, width: 170}}>{[0, 1, 2, 3, 4].map((i) => {
        const p = ((t - at) * 0.7 + i * 0.2) % 1; return <div key={i} style={{position: 'absolute', left: 50 + Math.sin(i * 2 + p * 6) * 36, top: 150 - p * 190, opacity: Math.sin(p * Math.PI) * (t > at + 0.5 ? 1 : 0)}}><Icon n={i % 2 ? 'heart' : 'gift'} size={56} color={i % 2 ? C.rose : C.gold} /></div>;
      })}</div>
      <Row style={{marginTop: 28}}><Chip t={t} at={at + 0.9} text="+$180.00 backing" icon="gift" acc={C.gold} /><span style={{...font(34, 700, C.mute), ...pin(t, at, 1.0)}}>Go live. Get backed. Get paid.</span></Row>
    </>
  );
};
const Vision = (t: number, at: number) => (
  <>
    <Row gap={18} style={{flexWrap: 'nowrap'}}>{[['Lagos Nights', 330], ['The Long Road', 25], ['Gold Coast', 200]].map(([n, h], i) => (
      <div key={n} style={{flex: 1, height: 400, borderRadius: 26, position: 'relative', overflow: 'hidden', background: `linear-gradient(170deg, hsl(${h},70%,55%), hsl(${(+h + 40) % 360},60%,18%) 70%)`,
        boxShadow: i === 1 ? `0 0 0 4px ${C.violet}` : undefined, ...pin(t, at, 0.15 + i * 0.08)}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 160, background: 'linear-gradient(transparent, rgba(0,0,0,.75))'}} />
        <div style={{position: 'absolute', left: 18, bottom: 18, ...font(32, 800)}}>{n}</div>
      </div>))}</Row>
    <Panel style={{marginTop: 24, ...pin(t, at, 0.5)}}>
      <Row><Icon n="film" size={44} color={C.violet} /><span style={font(36, 700)}>Watch party · in sync on every screen</span></Row>
      <Row style={{marginTop: 18}} gap={0}>{['Ada O', 'Sam R', 'Maya C', 'Kofi M', 'Nia C', 'Liam O'].map((n, i) => <div key={n} style={{marginLeft: i ? -18 : 0}}><Avatar name={n} size={66} hue={i * 50 + 200} ring="#1b1622" /></div>)}
        <div style={{flex: 1, height: 12, borderRadius: 6, background: '#ffffff22', marginLeft: 24, overflow: 'hidden'}}><div style={{width: `${30 + (t - at) * 8}%`, height: '100%', background: C.violet}} /></div></Row>
    </Panel>
  </>
);
const AIStudio = (t: number, at: number) => {
  const prompt = 'A girl races the sunrise across Lagos'; const n = Math.floor(cl((t - at - 0.3) / 1.1) * prompt.length);
  return (
    <>
      <Panel style={pin(t, at, 0.1)}>
        <div style={font(28, 700, C.violet, {letterSpacing: '0.12em'})}>YOUR SCENE</div>
        <div style={{...font(40, 700), marginTop: 12, minHeight: 50}}>{prompt.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: C.violet}}>|</span></div>
      </Panel>
      <Row gap={16} style={{marginTop: 22, flexWrap: 'nowrap'}}>{[0, 1, 2].map((i) => (
        <div key={i} style={{flex: 1, height: 250, borderRadius: 22, overflow: 'hidden', position: 'relative', background: `linear-gradient(180deg, hsl(${30 - i * 12},95%,${62 - i * 6}%), hsl(${330 - i * 20},70%,30%) 65%, #120d14)`, ...pin(t, at, 1.45 + i * 0.12)}}>
          <div style={{position: 'absolute', left: '50%', top: 70 + i * 10, width: 90, height: 90, marginLeft: -45, borderRadius: 45, background: '#FFE39A', boxShadow: '0 0 50px #FFC21F'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 90, background: '#0d0a0e'}} />
          <div style={{position: 'absolute', left: 30 + i * 70, bottom: 82, width: 26, height: 56, borderRadius: 13, background: '#0d0a0e'}} />
          <div style={{position: 'absolute', left: 14, top: 12, ...font(24, 700, '#fff')}}>Shot {i + 1}</div>
        </div>))}</Row>
      <Row style={{marginTop: 24}}><Chip t={t} at={at + 1.3} text="Generate film" icon="sparkles" solid acc={C.violet} /><Chip t={t} at={at + 1.9} text="Director: you" icon="clapperboard" acc={C.violet} /></Row>
    </>
  );
};
const Arcade = (t: number, at: number) => {
  const flip = eo(k01(t, at + 0.8, at + 1.2));
  return (
    <Row gap={40} style={{flexWrap: 'nowrap', alignItems: 'flex-start'}}>
      <Panel style={{width: 360, textAlign: 'center', ...pin(t, at, 0.15)}}>
        <Icon n="flame" size={120} color={C.orange} style={{margin: '0 auto', filter: 'drop-shadow(0 0 24px #FF9F43)', transform: `scale(${1 + 0.08 * Math.sin(t * 9)})`}} />
        <div style={{height: 190, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', width: '100%', top: -flip * 190, ...font(180, 800, C.cream, {lineHeight: '190px'})}}>12</div>
          <div style={{position: 'absolute', width: '100%', top: 190 - flip * 190, ...font(180, 800, C.orange, {lineHeight: '190px'})}}>13</div>
        </div>
        <div style={font(36, 700, C.mute)}>day streak</div>
      </Panel>
      <div style={{flex: 1}}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => (
          <Row key={d} style={{marginBottom: 12, ...pin(t, at, 0.25 + i * 0.05)}}><div style={{width: 46, height: 46, borderRadius: 23, background: i < 6 || flip > 0.5 ? C.orange : '#ffffff22', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {(i < 6 || flip > 0.5) && <Icon n="check" size={30} color="#1A1206" />}</div><span style={font(36, 700, i < 6 || flip > 0.5 ? C.cream : C.mute)}>{d}</span></Row>))}
      </div>
    </Row>
  );
};
const WorldStore = (t: number, at: number) => {
  const steps = ['Paid', 'Held', 'Shipped', 'Delivered']; const st = Math.min(3, Math.floor(cl((t - at - 0.6) / 1.4) * 4));
  return (
    <>
      <Panel style={{display: 'flex', alignItems: 'center', gap: 28, ...pin(t, at, 0.1)}}>
        <div style={{width: 150, height: 150, borderRadius: 28, background: 'linear-gradient(150deg,#E6B980,#9A6B3C)', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><Icon n="package" size={92} color="#3B2410" /></div>
        <div><div style={font(44, 800)}>Ankara tote bag</div><div style={{...font(32, 600, C.mute), marginTop: 8}}>Order #2418 · ₦18,500</div></div>
      </Panel>
      <Row style={{marginTop: 30, justifyContent: 'space-between', flexWrap: 'nowrap'}}>{steps.map((s, i) => (
        <div key={s} style={{textAlign: 'center', flex: 1}}>
          <div style={{width: 64, height: 64, borderRadius: 32, margin: '0 auto', background: i <= st ? C.green : '#ffffff1c', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${i === st ? 1 + 0.1 * Math.sin(t * 8) : 1})`}}>
            {i <= st && <Icon n="check" size={38} color="#0c2a19" />}</div>
          <div style={{...font(30, 700, i <= st ? C.cream : C.mute), marginTop: 10}}>{s}</div>
        </div>))}</Row>
      <Panel style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 20, borderColor: `${C.green}88`, ...pin(t, at, 0.5)}}>
        <Icon n="badge-check" size={60} color={C.green} /><div style={font(38, 800)}>Payment held until it arrives</div>
      </Panel>
    </>
  );
};
const Worldwork = (t: number, at: number) => {
  const pulse = ((t - at) * 0.9) % 1;
  return (
    <>
      <div style={{height: 440, borderRadius: 30, position: 'relative', overflow: 'hidden', background: '#0f1a14', border: '1.5px solid rgba(255,255,255,.12)', ...pin(t, at, 0.1)}}>
        <svg width={844} height={440} style={{position: 'absolute', inset: 0}}>
          {[60, 150, 260, 380].map((y, i) => <path key={i} d={`M0 ${y} C 250 ${y - 40}, 500 ${y + 40}, 844 ${y - 10}`} stroke="#23402f" strokeWidth={i % 2 ? 10 : 18} fill="none" />)}
          {[120, 330, 560, 720].map((x, i) => <path key={i} d={`M${x} 0 L ${x + 40} 440`} stroke="#23402f" strokeWidth={i % 2 ? 10 : 16} fill="none" />)}
          <path d="M150 360 C 300 320, 380 200, 560 170" stroke={C.green} strokeWidth={7} strokeDasharray="16 14" fill="none" strokeDashoffset={-t * 60} />
          <circle cx={150} cy={360} r={16} fill={C.cream} />
        </svg>
        <div style={{position: 'absolute', left: 560 - 60 * (1 + pulse), top: 170 - 60 * (1 + pulse), width: 120 * (1 + pulse), height: 120 * (1 + pulse), borderRadius: '50%', border: `4px solid ${C.green}`, opacity: 1 - pulse}} />
        <div style={{position: 'absolute', left: 520, top: 80, transform: `translateY(${(1 - spring(t - at - 0.3, 12, 0.4)) * -60}px)`}}><Icon n="map-pin" size={84} color={C.green} style={{filter: 'drop-shadow(0 6px 14px #000)'}} /></div>
        <div style={{position: 'absolute', left: 610, top: 92, ...font(30, 800, '#0c2a19'), background: C.green, borderRadius: 999, padding: '8px 18px', ...pin(t, at, 0.5)}}>2 km away</div>
      </div>
      <Panel style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 22, ...pin(t, at, 0.6)}}>
        <Avatar name="Emeka N" size={96} hue={140} />
        <div><div style={font(40, 800)}>Emeka · Electrician</div><div style={{...font(30, 600, C.mute), marginTop: 6}}>Verified · Available today</div></div>
        <div style={{marginLeft: 'auto', ...font(32, 800, '#0c2a19'), background: C.green, borderRadius: 999, padding: '16px 30px'}}>Book</div>
      </Panel>
    </>
  );
};
const Academy = (t: number, at: number) => {
  const prog = eo(k01(t, at + 0.3, at + 1.6)) * 3;
  return (
    <>
      <Panel style={pin(t, at, 0.1)}>
        <div style={{position: 'relative', height: 170}}>
          <div style={{position: 'absolute', left: 40, right: 40, top: 58, height: 8, borderRadius: 4, background: '#ffffff1c'}} />
          <div style={{position: 'absolute', left: 40, width: `${(prog / 7) * 764}px`, top: 58, height: 8, borderRadius: 4, background: C.green}} />
          {Array.from({length: 8}, (_, i) => (
            <div key={i} style={{position: 'absolute', left: 40 + (i / 7) * 764 - 32, top: 30, width: 64, height: 64, borderRadius: 32, background: i <= prog ? C.green : '#2a2f2c',
              border: '3px solid rgba(255,255,255,.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...font(28, 800, i <= prog ? '#0c2a19' : C.mute)}}>{i + 1}</div>))}
          <div style={{position: 'absolute', left: 0, right: 0, top: 118, textAlign: 'center', ...font(32, 700, C.mute)}}>Eight schools · one path</div>
        </div>
      </Panel>
      <Panel style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 24, ...pin(t, at, 0.5)}}>
        <div style={{width: 110, height: 110, borderRadius: 26, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><Icon n="graduation-cap" size={70} color="#0c2a19" /></div>
        <div style={{flex: 1}}><div style={font(40, 800)}>Lesson 4 of 8</div>
          <div style={{height: 14, borderRadius: 7, background: '#ffffff1c', marginTop: 16, overflow: 'hidden'}}><div style={{width: `${35 + eo(k01(t, at + 0.6, at + 1.8)) * 15}%`, height: '100%', background: C.green}} /></div></div>
      </Panel>
    </>
  );
};
const WorldHealth = (t: number, at: number) => {
  const secs = 134 + Math.floor(t - at);
  return (
    <>
      <div style={{height: 520, borderRadius: 30, position: 'relative', overflow: 'hidden', background: 'linear-gradient(160deg,#1d4a44,#0b1c1a)', ...pin(t, at, 0.1)}}>
        <div style={{position: 'absolute', left: '50%', top: 70, transform: 'translateX(-50%)'}}><Avatar name="Funmi Adebayo" size={230} hue={160} ring="rgba(255,255,255,.25)" /></div>
        <div style={{position: 'absolute', right: 24, top: 24, width: 170, height: 220, borderRadius: 20, background: 'linear-gradient(160deg,#5d4a7a,#21182d)', border: '2px solid rgba(255,255,255,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Avatar name="You" size={90} hue={30} /></div>
        <div style={{position: 'absolute', left: 30, top: 26, ...font(28, 700), background: 'rgba(0,0,0,.4)', borderRadius: 999, padding: '8px 18px'}}>● {String(Math.floor(secs / 60)).padStart(2, '0')}:{String(secs % 60).padStart(2, '0')}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center'}}><div style={font(44, 800)}>Dr Funmi Adebayo</div><div style={{...font(30, 600, C.mute), marginTop: 6}}>General practice · Online now</div></div>
      </div>
      <Row style={{marginTop: 26}}><Chip t={t} at={S('L12', 1)} text="Doctors by video, wherever you are" icon="stethoscope" acc={C.green} /></Row>
      <div style={{...font(28, 600, C.mute), marginTop: 18, ...pin(t, at, 1.2)}}>Not for emergencies.</div>
    </>
  );
};
const EEmbassy = (t: number, at: number) => {
  const st = at + 0.75; const s = spring(t - st, 14, 0.4);
  return (
    <Row gap={30} style={{flexWrap: 'nowrap', alignItems: 'stretch'}}>
      <div style={{width: 380, height: 520, borderRadius: 26, background: 'linear-gradient(160deg,#1f5f3f,#0f3322)', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,.4)', ...pin(t, at, 0.1)}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', ...font(34, 800, '#E8C77A', {letterSpacing: '0.2em'})}}>PASSPORT</div>
        <div style={{position: 'absolute', left: '50%', top: 170, width: 150, height: 150, marginLeft: -75, borderRadius: '50%', border: '6px solid #E8C77A', opacity: 0.85}} />
        {t > st && <div style={{position: 'absolute', left: 30, top: 330, padding: '14px 20px', border: `5px solid ${C.green}`, borderRadius: 14, ...font(38, 800, C.green, {letterSpacing: '0.04em'}),
          transform: `rotate(-12deg) scale(${2.2 - 1.2 * s})`, opacity: cl((t - st) * 6), background: 'rgba(12,42,25,.85)'}}>VISA APPROVED</div>}
      </div>
      <div style={{flex: 1, display: 'flex', flexDirection: 'column', gap: 20}}>
        <Panel style={pin(t, at, 0.3)}><div style={font(28, 700, C.mute)}>Flight</div><div style={{...font(64, 800), marginTop: 6}}>LOS → LHR</div><div style={{...font(30, 600, C.mute), marginTop: 6}}>Boarding pass ready</div></Panel>
        <Panel style={{display: 'flex', alignItems: 'center', gap: 18, ...pin(t, at, 0.45)}}><Icon n="plane-takeoff" size={56} color={C.green} /><div style={font(34, 700)}>One consultant, passport to flight</div></Panel>
      </div>
    </Row>
  );
};
const spark = (seed: number, n = 24, up = true) => Array.from({length: n}, (_, i) => 50 + Math.sin(i * 0.7 + seed) * 14 + Math.sin(i * 1.9 + seed * 2) * 8 + (up ? -i * 1.3 : i * 0.8));
const Spark: React.FC<{d: number[]; w: number; h: number; col: string; prog: number}> = ({d, w, h, col, prog}) => (
  <svg width={w} height={h}><path d={d.map((v, i) => `${i ? 'L' : 'M'}${(i / (d.length - 1)) * w} ${(v / 100) * h}`).join(' ')} fill="none" stroke={col} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} /></svg>
);
const Ticker = (t: number, at: number, rows: [string, number, string, number][]) => (
  <>{rows.map(([pair, v, ch, seed], i) => {
    const live = v * (1 + 0.0004 * Math.sin(t * 3 + i));
    return (
      <Panel key={pair} style={{display: 'flex', alignItems: 'center', gap: 20, marginBottom: 18, ...pin(t, at, 0.15 + i * 0.1)}}>
        <div style={{width: 260}}><div style={font(40, 800)}>{pair}</div><div style={{...font(30, 700, ch.startsWith('-') ? C.rose : C.green), marginTop: 4}}>{ch}</div></div>
        <Spark d={spark(seed, 24, !ch.startsWith('-'))} w={300} h={110} col={ch.startsWith('-') ? C.rose : C.green} prog={eo(k01(t, at + 0.2 + i * 0.1, at + 1.2 + i * 0.1))} />
        <div style={{marginLeft: 'auto', ...font(46, 800)}}>{live.toLocaleString('en-US', {minimumFractionDigits: v < 10 ? 4 : 2, maximumFractionDigits: v < 10 ? 4 : 2})}</div>
      </Panel>);
  })}</>
);
const Prediction = (t: number, at: number) => {
  const pct = Math.round(eo(k01(t, at + 0.4, at + 1.4)) * 58);
  return (
    <>
      <Row><Chip t={t} at={at + 0.1} text="Sport" solid /><Chip t={t} at={at + 0.15} text="Music" /><Chip t={t} at={at + 0.2} text="Politics" /></Row>
      <Panel style={{marginTop: 24, ...pin(t, at, 0.25)}}>
        <div style={font(46, 800, C.cream, {lineHeight: 1.15})}>Will the home team win on Saturday?</div>
        <Row style={{marginTop: 24, alignItems: 'flex-end'}}><span style={{...font(130, 800), ...goldText}}>{pct}%</span><span style={{...font(36, 700, C.mute), marginBottom: 22}}>chance of yes</span></Row>
        <Row style={{marginTop: 16, flexWrap: 'nowrap'}}>
          <div style={{flex: 1, borderRadius: 24, background: C.green, padding: '20px 24px', ...font(36, 800, '#0c2a19')}}>Yes 58% · Pays 1.72x</div>
          <div style={{flex: 1, borderRadius: 24, background: 'rgba(255,93,115,.2)', border: `2px solid ${C.rose}`, padding: '18px 24px', ...font(36, 800, C.rose)}}>No 42% · Pays 2.38x</div>
        </Row>
      </Panel>
      <div style={{...font(28, 600, C.mute), marginTop: 22, ...pin(t, at, 0.8)}}>18+. Only play with what you can afford to lose.</div>
    </>
  );
};

const VIS = [WorldSpace, WorldMeet, Xstream, Vision, AIStudio, Arcade, WorldStore, Worldwork, Academy, WorldHealth, EEmbassy,
  (t: number, at: number) => Ticker(t, at, [['EUR/USD', 1.1355, '+0.42%', 1], ['GBP/USD', 1.3247, '+0.18%', 2.2], ['USD/JPY', 148.62, '-0.27%', 3.1]]),
  (t: number, at: number) => (<>{Ticker(t, at, [['BTC', 67240, '+2.1%', 4], ['ETH', 3520, '+1.6%', 5.5], ['SOL', 174.2, '+3.4%', 6.2]])}<Row><Chip t={t} at={at + 0.6} text="Open 24/7" icon="bitcoin" solid /><Chip t={t} at={at + 0.75} text="Spot and perps" /></Row></>),
  null, Prediction];

// ======================================================================= the street: districts + cards
export const Street: React.FC = () => {
  const t = useT(); if (t < SC.connect[0] - 0.2 || t > SC.markets[1] + 0.3) return null;
  return (
    <AbsoluteFill>
      <District t={t} name="Connect Ave" exits="2 exits" head="Nobody’s far away." acc={C.teal} at={VO.L06} headOut={S('L06', 1) - 0.3} out={SC.connect[1] - 0.3} />
      <District t={t} name="Entertainment Blvd" exits="4 exits" head={'Something good is\nalways on.'} acc={C.violet} at={VO.L08} headOut={S('L08', 1) - 0.3} out={SC.ent[1] - 0.3} />
      <District t={t} name="Lifestyle St" exits="5 exits" head="Life, handled." acc={C.green} at={VO.L10} headOut={S('L10', 1) - 0.3} out={SC.life[1] - 0.3} />
      <District t={t} name="Markets Row" exits="4 exits" head={'Put your money\nto work.'} acc={C.gold} at={VO.L13} headOut={S('L13', 1) - 0.3} out={SC.markets[1] - 0.3} />
      {/* Markets Row: the four exits, WorldSports marked coming soon */}
      {t > VO.L13 && t < S('L13', 1) + 0.2 && (
        <div style={{position: 'absolute', left: 70, top: 470, width: 940, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, transform: 'translateY(0px)'}}>
          {[11, 12, 13, 14].map((i, j) => (
            <Glass key={i} t={t} at={VO.L13 + 0.25 + j * 0.1} out={S('L13', 1) - 0.25} x={0} y={0} w={461} h={190} r={34} pad={28} style={{position: 'relative'}}>
              <Row gap={18} style={{flexWrap: 'nowrap'}}><div style={{width: 70, height: 70, borderRadius: 22, background: C.gold, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><Icon n={P[i].ic} size={42} color="#1A1206" /></div>
                <div style={{minWidth: 0}}><div style={font(24, 700, C.gold, {letterSpacing: '0.12em'})}>EXIT {i + 1}</div><div style={{...font(i === 14 ? 34 : 40, 800), whiteSpace: 'nowrap'}}>{P[i].name}</div></div></Row>
              {i === 13 && <div style={{position: 'absolute', right: 22, bottom: 20, ...font(24, 800, '#1A1206'), background: C.gold, borderRadius: 999, padding: '6px 14px'}}>Coming soon</div>}
            </Glass>))}
        </div>
      )}
      {CARD.map(([at], i) => (VIS[i] && t > at - 0.05 && t < CARD[i][1] + 0.4 ? cardBox(t, i, VIS[i]!(t, at)) : null))}
    </AbsoluteFill>
  );
};

// ======================================================================= universal wallet
export const Wallet: React.FC = () => {
  const t = useT(); if (t < SC.wallet[0] - 0.2 || t > SC.wallet[1] + 0.3) return null;
  const inc = [['Creator earnings', 'From Xstream', '+$180.00', 'radio'], ['Project payment', 'From Worldwork', '+$250.00', 'wrench'], ['Prediction payout', 'From Prediction Market', '+$34.48', 'target']];
  const c0 = S('L16', 0);
  const act = [S('L16', 1), S('L16', 1) + 0.38, S('L16', 2)];
  const kashAt = VO.L16 + 4.5;
  return (
    <AbsoluteFill>
      <Kicker t={t} text="Universal wallet" at={VO.L15} out={VO.L16 - 0.25} y={150} />
      <Words t={t} text={'Every exit pays\ninto one wallet.'} at={VO.L15 + 0.05} out={VO.L16 - 0.25} y={205} size={100} emph={['one', 'wallet.']} times={[0, 0.25, 0.45, 0.75, 1.0, 1.3, 1.5].map((d) => VO.L15 + 0.1 + d)} />
      {inc.map(([a, b, c, ic], i) => (
        <Glass key={a} t={t} at={VO.L15 + 0.35 + i * 0.7} out={VO.L16 - 0.25} x={70} y={1170 + i * 132} w={940} h={116} r={32} pad={22}>
          <Row style={{flexWrap: 'nowrap'}}><Icon n={ic} size={50} color={C.gold} /><div><div style={font(34, 800)}>{a}</div><div style={font(26, 600, C.mute)}>{b}</div></div>
            <div style={{marginLeft: 'auto', ...font(44, 800, C.green)}}>{c}</div></Row>
        </Glass>))}
      <Kicker t={t} text="One wallet" at={VO.L16} out={kashAt - 0.3} y={150} />
      <Words t={t} text={'Every currency.\nEvery platform.'} at={VO.L16 + 0.02} out={kashAt - 0.3} y={205} size={100} emph={['currency.', 'platform.']} />
      <div style={{position: 'absolute', left: 70, top: 1385, width: 940, display: 'flex', gap: 22, justifyContent: 'center', opacity: 1 - eio(k01(t, kashAt - 0.3, kashAt))}}>
        {[['Hold', 'wallet'], ['Send', 'send'], ['Convert', 'repeat']].map(([l, ic], i) => {
          const s = spring(t - act[i], 13, 0.35); const press = t > act[i] && t < act[i] + 0.18 ? 0.93 : 1;
          return (
            <div key={l} style={{flex: 1, height: 150, borderRadius: 40, background: t > act[i] ? C.gold : 'rgba(255,255,255,.08)', border: '1.5px solid rgba(255,255,255,.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, ...font(48, 800, t > act[i] ? '#1A1206' : C.cream), opacity: t > c0 ? eo(k01(t, c0 + 2.0 + i * 0.05, c0 + 2.3 + i * 0.05)) : 0,
              transform: `scale(${(0.9 + 0.1 * (t > act[i] ? s : 1)) * press})`, boxShadow: t > act[i] ? '0 20px 60px rgba(255,194,31,.45)' : undefined}}>
              <Icon n={ic} size={50} color={t > act[i] ? '#1A1206' : C.gold} />{l}</div>);
        })}
      </div>
      <Kicker t={t} text="WorldStreet Kash" at={kashAt + 0.3} out={SC.wallet[1] - 0.3} y={1290} />
      <Words t={t} text={'Our own coin,\nin your wallet.'} at={kashAt + 0.4} out={SC.wallet[1] - 0.3} y={1345} size={92} emph={['own', 'coin,']} />
    </AbsoluteFill>
  );
};

// ======================================================================= ask Vivid
const Bubble: React.FC<{t: number; at: number; out: number; text: string; y: number}> = ({t, at, out, text, y}) => (
  <Glass t={t} at={at} out={out} x={250} y={y} w={760} r={40} pad={32} origin="100% 100%" tint="rgba(255,194,31,.16)" style={{borderBottomRightRadius: 10}}>
    <div style={font(26, 700, C.gold, {letterSpacing: '0.12em'})}>YOU ASK</div>
    <div style={{...font(46, 700, C.cream, {lineHeight: 1.2}), marginTop: 10}}>“{text}”</div>
  </Glass>
);
const Answer: React.FC<{t: number; at: number; out: number; y: number; name: string; icon: string; acc: string; text: string; pro?: boolean}> = ({t, at, out, y, name, icon, acc, text, pro}) => (
  <Glass t={t} at={at} out={out} x={70} y={y} w={720} r={40} pad={30} origin="100% 50%" style={{borderTopLeftRadius: 10}}>
    <div style={font(26, 700, C.teal, {letterSpacing: '0.12em'})}>VIVID POINTS YOU TO</div>
    <Row style={{marginTop: 14, flexWrap: 'nowrap'}}><div style={{width: 76, height: 76, borderRadius: 22, background: acc, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}><Icon n={icon} size={46} color="#1A1206" /></div>
      <span style={font(50, 800)}>{name}</span>{pro && <span style={{...font(26, 800, '#1A1206'), background: C.gold, borderRadius: 999, padding: '6px 16px'}}>Pro</span>}</Row>
    <div style={{...font(34, 600, C.mute, {lineHeight: 1.3}), marginTop: 14}}>{text}</div>
  </Glass>
);
export const Ask: React.FC = () => {
  const t = useT(); if (t < SC.ask[0] - 0.2 || t > SC.ask[1] + 0.3) return null;
  const {q1, a1, q2, a2} = ASK; const end = SC.ask[1] - 0.35; const k2 = S('L17', 1);
  return (
    <AbsoluteFill>
      <Words t={t} text="Lost?" at={S('L17', 0)} out={k2 - 0.35} y={190} size={150} />
      <Words t={t} text="Just ask Vivid." at={S('L17', 0) + 0.62} out={k2 - 0.35} y={350} size={124} emph={['Vivid.']} />
      <Kicker t={t} text="Vivid AI" at={k2 - 0.1} out={end} y={150} color={C.teal} />
      <Words t={t} text={'It knows every\nplatform.'} at={k2} out={end} y={200} size={92} emph={['every', 'platform.']} stagger={0.1} />
      <Bubble t={t} at={q1} out={end} text="I need to see a doctor today." y={450} />
      <Answer t={t} at={a1} out={end} y={640} name="WorldHealth" icon="stethoscope" acc={C.green} text="Doctors online. See one from your phone." />
      <Bubble t={t} at={q2} out={end} text="Tell me if Bitcoin drops below $60,000." y={920} />
      <Answer t={t} at={a2} out={end} y={1165} name="Crypto" icon="bell" acc={C.gold} pro text="I’ll tell you the moment it does." />
    </AbsoluteFill>
  );
};

// ======================================================================= finale + end card
export const Finale: React.FC = () => {
  const t = useT(); if (t < SC.finale[0] - 0.2 || t > SC.finale[1] + 0.3) return null;
  return (
    <AbsoluteFill>
      <Words t={t} text={'No more\nswitching apps.'} at={VO.L18 + 0.05} out={VO.L19 - 0.35} y={200} size={124} align="center" w={900} emph={['No', 'more']} stagger={0.16} />
      <Words t={t} text={'The world,\non one street.'} at={VO.L19 + 0.08} out={SC.finale[1] - 0.25} y={1240} size={132} align="center" w={900} emph={['one', 'street.']} times={[0, 0.25, 0.6, 0.8, 1.0].map((d) => VO.L19 + 0.08 + d)} />
    </AbsoluteFill>
  );
};

const WMark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 56 / 82} viewBox="0 0 82 56"><defs><linearGradient id="gw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE7A0" /><stop offset=".5" stopColor="#FFC21F" /><stop offset="1" stopColor="#E89B0C" /></linearGradient></defs>
    <path d="M40.9432 25.2479L27.603 49L4 7H30.7076L40.9432 25.2479Z" fill="url(#gw)" /><path d="M77.8999 7L54.297 49L40.9432 25.2479L51.2059 7H77.8999Z" fill="url(#gw)" /></svg>
);
export const End: React.FC = () => {
  const t = useT(); if (t < SC.end[0] - 0.05 || t > SC.end[1] + 0.05) return null;
  const a = SC.end[0]; const s = spring(t - a, 9, 0.5); const fade = 1 - eio(k01(t, SC.end[1] - 0.3, SC.end[1]));
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <AbsoluteFill style={{background: 'radial-gradient(60% 40% at 50% 42%, rgba(255,194,31,.20), rgba(5,4,4,.55) 70%)', opacity: eo(k01(t, a, a + 0.4))}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * s})`, opacity: eo(k01(t, a, a + 0.25)), filter: 'drop-shadow(0 0 40px rgba(255,194,31,.55))'}}><WMark size={300} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', ...font(130, 800), opacity: eo(k01(t, a + 0.1, a + 0.45)), transform: `translateY(${(1 - eo(k01(t, a + 0.1, a + 0.5))) * 40}px)`}}>WorldStreet</div>
      <Words t={t} text="From here to everywhere." at={S('L20', 1)} y={990} size={64} weight={700} align="center" x={60} w={960} emph={['everywhere.']} stagger={0.14} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1150, display: 'flex', justifyContent: 'center', gap: 18, opacity: eo(k01(t, S('L20', 1) + 0.5, S('L20', 1) + 0.9))}}>
        <div style={{...font(42, 800, '#1A1206'), background: 'linear-gradient(100deg,#FFE7A0,#FFC21F 50%,#E89B0C)', borderRadius: 999, padding: '24px 44px', boxShadow: '0 20px 60px rgba(255,194,31,.4)'}}>worldstreetgold.com</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center', ...font(40, 700, C.cream), opacity: eo(k01(t, S('L20', 1) + 0.7, S('L20', 1) + 1.1))}}>@WorldStreetGold</div>
      <div style={{position: 'absolute', left: 90, right: 90, top: 1480, textAlign: 'center', ...font(28, 600, 'rgba(246,243,236,.62)', {lineHeight: 1.35}), opacity: eo(k01(t, a + 0.4, a + 0.8))}}>18+. Trading and predictions involve risk.</div>
    </AbsoluteFill>
  );
};

// ======================================================================= Stephen Wisdom credit (house style)
export const Credit: React.FC = () => {
  const T = useT(); const a = SC.credit[0]; if (T < a - 0.05) return null; const t = T - a;
  const ring = eio(k01(t, 0, 0.5)); const ph = spring(t - 0.05, 11, 0.55); const name = 'STEPHEN WISDOM';
  return (
    <AbsoluteFill style={{background: C.night}}>
      <AbsoluteFill style={{background: 'radial-gradient(circle at 540px 800px, rgba(255,194,31,.28) 0%, transparent 42%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={540} cy={800} r={226} fill="none" stroke={C.gold} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 540 800)" />
        {[262, 318].map((r) => <circle key={r} cx={540} cy={800} r={r} fill="none" stroke={C.cream} strokeWidth={1.2} opacity={0.25} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 540 800)" />)}
      </svg>
      <div style={{position: 'absolute', left: 340, top: 600, width: 400, height: 400, borderRadius: '50%', overflow: 'hidden', transform: `scale(${(0.82 + 0.18 * ph) * 0.98})`, opacity: eo(k01(t, 0.05, 0.3)),
        boxShadow: '0 0 0 6px rgba(246,243,236,.95), 0 30px 90px rgba(255,194,31,.38)'}}>
        <Img src={staticFile('brand/stephen.jpg')} style={{width: 400, height: 400, display: 'block'}} />
      </div>
      <div style={{position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', ...font(84, 800, C.cream, {letterSpacing: '0.05em'})}}>
        {name.split('').map((ch, i) => { const k = eo(k01(t, 0.25 + i * 0.03, 0.6 + i * 0.03)); return <span key={i} style={{display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 50}px)`, whiteSpace: 'pre'}}>{ch}</span>; })}
      </div>
      <div style={{position: 'absolute', left: 390, top: 1228, width: 300, height: 4, background: C.gold, transform: `scaleX(${eo(k01(t, 0.55, 0.9))})`}} />
      <div style={{position: 'absolute', top: 1262, left: 0, right: 0, textAlign: 'center', ...font(38, 600, 'rgba(246,243,236,.8)', {letterSpacing: '0.18em'}), opacity: eo(k01(t, 0.7, 1.0))}}>FULL STACK DIGITAL CREATIVE</div>
      <AbsoluteFill style={{background: '#000', opacity: eio(k01(t, SC.credit[1] - a - 0.4, SC.credit[1] - a))}} />
    </AbsoluteFill>
  );
};

// ======================================================================= global: transitions, vignette
export const FX: React.FC = () => {
  const t = useT();
  const flash = (at: number, len = 0.5, col = '255,214,107') => { const k = t < at ? k01(t, at - 0.12, at) : 1 - k01(t, at, at + len); return k > 0 ? <AbsoluteFill key={at} style={{background: `radial-gradient(circle at 50% 45%, rgba(${col},${0.95 * k}), rgba(${col},${0.35 * k}) 60%)`}} /> : null; };
  const lines = (at: number, len = 0.5) => {
    const k = k01(t, at - 0.25, at + len); if (k <= 0 || k >= 1) return null; const a = Math.sin(k * Math.PI);
    return <AbsoluteFill key={'l' + at} style={{opacity: a}}><svg width={1080} height={1920}>{Array.from({length: 26}, (_, i) => {
      const ang = (i / 26) * Math.PI * 2; const r0 = 300 + ((i * 97) % 200), r1 = r0 + 500 + k * 400;
      return <line key={i} x1={540 + Math.cos(ang) * r0} y1={900 + Math.sin(ang) * r0} x2={540 + Math.cos(ang) * r1} y2={900 + Math.sin(ang) * r1} stroke={i % 3 ? '#FFC21F' : '#F6F3EC'} strokeWidth={i % 2 ? 3 : 6} strokeLinecap="round" opacity={0.7} />;
    })}</svg></AbsoluteFill>;
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {flash(SC.title[0], 0.55)}
      {lines(SC.connect[0], 0.45)}
      {flash(SC.wallet[0], 0.4)}
      {lines(SC.finale[0], 0.45)}
      <AbsoluteFill style={{background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)'}} />
    </AbsoluteFill>
  );
};
