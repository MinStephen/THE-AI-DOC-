import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, staticFile, useCurrentFrame, Easing} from 'remotion';
import tl from './timeline.json';
import {
  at, C, Cover, DarkDesk, Defs, ease, EvidenceTag, F, Grain, Highlight, LeafLogo, MARKER, MarkerCircle,
  Paper, Phone, pop, SANS, scene, sceneLen, SERIF, shake, Stamp, Sticker, TYPE, Vignette, Wordmark,
} from './kit';

/* ---------------- HOOK ---------------- */
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const light = interpolate(f, [0, 3, 5, 8, 10, 14], [0, 0.95, 0.15, 0.7, 0.3, 1], {extrapolateRight: 'clamp'});
  const s0 = at('hook', 0), s1 = at('hook', 1), s2 = at('hook', 2), s3 = at('hook', 3), s4 = at('hook', 4), s5 = at('hook', 5);
  const drop = (start: number) => {
    const p = interpolate(f - start, [0, 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
    return {opacity: f >= start ? 1 : 0, scale: interpolate(p, [0, 1], [1.9, 1]), y: interpolate(p, [0, 1], [-220, 0])};
  };
  const a = drop(s0), b = drop(s0 + 9);
  const push = interpolate(f, [0, sceneLen('hook')], [1, 1.08]);
  const string = ease(f, s1, s1 + 18);
  const tagA = pop(f, s5 + 2, 6, 110), tagB = pop(f, s5 + 12, 6, 110);
  const glow = ease(f, s5 + at('hook', 5, 0.6) - s5, s5 + at('hook', 5, 0.6) - s5 + 10);
  return (
    <AbsoluteFill>
      <DarkDesk light={light} />
      <AbsoluteFill style={{transform: `${shake(f, [s0 + 7, s0 + 16, s2, s3, s4], 18)} scale(${push})`}}>
        {/* red strings to the author tag */}
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          {[[300, 560], [780, 590]].map(([x, y], i) => (
            <line key={i} x1={540} y1={330} x2={x + (540 - x) * (1 - string)} y2={y + (330 - y) * (1 - string)} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={f >= s1 ? 1 : 0} />
          ))}
        </svg>
        <div style={{position: 'absolute', left: 300, top: 840, transform: `translate(-50%,-50%) translateY(${a.y}px) rotate(-7deg) scale(${a.scale})`, opacity: a.opacity}}>
          <Cover src="cover_cook.png" w={360} />
          <div style={{position: 'absolute', left: -10, top: -40, transformOrigin: '50% 0', transform: `rotate(${interpolate(tagA, [0, 1], [-80, 10])}deg)`, opacity: f >= s5 + 2 ? 1 : 0}}>
            <PriceTag text="$1.00" glow={glow} />
          </div>
        </div>
        <div style={{position: 'absolute', left: 780, top: 870, transform: `translate(-50%,-50%) translateY(${b.y}px) rotate(6deg) scale(${b.scale})`, opacity: b.opacity}}>
          <Cover src="cover_health.png" w={360} />
          <div style={{position: 'absolute', right: -60, top: -10, transformOrigin: '50% 0', transform: `rotate(${interpolate(tagB, [0, 1], [70, -8])}deg)`, opacity: f >= s5 + 12 ? 1 : 0}}>
            <PriceTag text="₦2,500" glow={glow} />
          </div>
        </div>
        {f >= s1 && (
          <div style={{position: 'absolute', left: 540, top: 330, transform: `translate(-50%,-50%) rotate(-2deg) scale(${pop(f, s1, 10, 200)})`}}>
            <div style={{background: C.cream, padding: '20px 40px', fontFamily: TYPE, fontSize: 50, color: C.ink, boxShadow: '0 16px 30px rgba(0,0,0,.5)'}}>AUTHOR: STEPHEN WISDOM</div>
            <div style={{position: 'absolute', left: '50%', top: -14, width: 30, height: 30, borderRadius: 15, background: C.red, marginLeft: -15, boxShadow: '0 4px 8px rgba(0,0,0,.5)'}} />
          </div>
        )}
        <Stamp text="NO PUBLISHER" frame={f} start={s2} x={540} y={1200} rotate={-5} size={92} />
        <Stamp text="NO PRINTING PRESS" frame={f} start={s3} x={540} y={1330} rotate={3} size={84} />
        <Stamp text="NO WAITING FOR A YES" frame={f} start={s4} x={540} y={1450} rotate={-3} size={74} />
      </AbsoluteFill>
      <Vignette strength={0.5} />
    </AbsoluteFill>
  );
};
const PriceTag: React.FC<{text: string; glow: number}> = ({text, glow}) => (
  <div style={{position: 'relative'}}>
    <div style={{width: 4, height: 60, background: '#c9b48a', margin: '0 auto'}} />
    <div style={{background: '#fff4c9', padding: '16px 30px', borderRadius: 14, fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.green, boxShadow: `0 12px 24px rgba(0,0,0,.5), 0 0 ${60 * glow}px ${18 * glow}px rgba(143,214,168,${0.8 * glow})`, border: '4px solid #e0cf98'}}>{text}</div>
  </div>
);

/* ---------------- CASE FILE ---------------- */
const Typed: React.FC<{text: string; frame: number; start: number; cps?: number; style: React.CSSProperties}> = ({text, frame, start, cps = 2, style}) => {
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) / cps)));
  const caret = frame >= start && n < text.length;
  return <div style={style}>{text.slice(0, n)}<span style={{opacity: caret ? 1 : 0}}>|</span></div>;
};
const CaseFile: React.FC = () => {
  const f = useCurrentFrame();
  const up = pop(f, 0, 14, 140);
  const len = sceneLen('case');
  return (
    <AbsoluteFill>
      <DarkDesk light={1} />
      <div style={{position: 'absolute', left: 540, top: 900, transform: `translate(-50%,-50%) translateY(${interpolate(up, [0, 1], [1300, 0])}px) rotate(-2deg)`}}>
        <div style={{position: 'absolute', left: 40, top: -70, width: 320, height: 90, background: '#cfa966', borderRadius: '18px 18px 0 0'}} />
        <div style={{width: 900, height: 1080, background: `linear-gradient(170deg, ${C.manila}, #c79f5d)`, borderRadius: 12, boxShadow: '0 40px 80px rgba(0,0,0,.6)', padding: 80, boxSizing: 'border-box'}}>
          <Typed text="CASE FILE Nº 01" frame={f} start={6} cps={2} style={{fontFamily: TYPE, fontSize: 64, color: C.ink, letterSpacing: 6}} />
          <div style={{height: 8, background: C.ink, opacity: 0.8, margin: '30px 0 60px', width: ease(f, 30, 44) * 740}} />
          <Typed text="THE BOOK THAT SKIPPED THE LINE" frame={f} start={38} cps={2} style={{fontFamily: SERIF, fontWeight: 900, fontSize: 120, lineHeight: 1.05, color: C.ink}} />
        </div>
        <Stamp text="OPEN" frame={f} start={Math.min(len - 18, 104)} x={640} y={900} rotate={-12} size={110} />
      </div>
      <Grain opacity={0.15} />
    </AbsoluteFill>
  );
};

/* ---------------- THE LINE (Vox) ---------------- */
const GATES = [
  {name: 'AGENT', x: 300, y: 560, stamp: 'REJECTED'},
  {name: 'PUBLISHER', x: 780, y: 830, stamp: 'NO'},
  {name: 'PRINTER', x: 300, y: 1100, stamp: 'WAIT'},
  {name: 'SHOP', x: 780, y: 1370, stamp: 'NO ROOM'},
];
const GateIcon: React.FC<{i: number}> = ({i}) => {
  const s = {stroke: C.ink, strokeWidth: 8, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  return (
    <svg width={120} height={110} viewBox="0 0 120 110">
      {i === 0 && (<g {...s}><circle cx={60} cy={30} r={20} /><path d="M24 100 C24 66 96 66 96 100" /><rect x={70} y={78} width={34} height={24} rx={4} fill={C.green2} /></g>)}
      {i === 1 && (<g {...s}><path d="M14 100 H106 M22 100 V48 M46 100 V48 M74 100 V48 M98 100 V48 M10 42 L60 12 L110 42 Z" /></g>)}
      {i === 2 && (<g {...s}><rect x={14} y={30} width={92} height={46} rx={8} /><circle cx={40} cy={53} r={12} /><circle cx={80} cy={53} r={12} /><path d="M30 76 V100 H90 V76" /></g>)}
      {i === 3 && (<g {...s}><path d="M12 40 H108 L98 14 H22 Z" fill="#f2b8b8" /><path d="M20 40 V100 H100 V40 M48 100 V66 H72 V100" /></g>)}
    </svg>
  );
};
const Manuscript: React.FC = () => (
  <div style={{width: 120, height: 150, background: '#fff', borderRadius: 8, boxShadow: '0 12px 24px rgba(0,0,0,.3)', padding: '22px 18px', boxSizing: 'border-box', transform: 'rotate(-6deg)'}}>
    {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{height: 8, background: '#bbb', borderRadius: 4, marginBottom: 12, width: i === 5 ? '60%' : '100%'}} />)}
  </div>
);
const TheLine: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3, 4, 5, 6].map((i) => at('line', i));
  const pts = [{x: 150, y: 330}, ...GATES.map((g) => ({x: g.x, y: g.y}))];
  const mp = [{x: 150, y: 330}, ...GATES.map((g) => ({x: g.x + (g.x < 540 ? 270 : -270), y: g.y + 20}))];
  // manuscript position
  let idx = 0;
  for (let i = 1; i <= 4; i++) if (f >= s[i]) idx = i;
  const prev = mp[Math.max(0, idx - 1)], cur = mp[idx];
  const tStart = idx === 0 ? 0 : s[idx];
  let m = {x: prev.x + (cur.x - prev.x) * ease(f, tStart, tStart + 10), y: prev.y + (cur.y - prev.y) * ease(f, tStart, tStart + 10)};
  if (idx === 0) m = mp[0];
  const back = ease(f, s[5] + 4, s[5] + 22);
  m = {x: m.x + (mp[0].x - m.x) * back, y: m.y + (mp[0].y - m.y) * back};
  const spin = back * -360;
  const path = `M ${pts.map((p) => `${p.x} ${p.y}`).join(' L ')}`;
  const draw = ease(f, 6, 70);
  const bigNo = f >= s[6];
  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{transform: shake(f, [s[1] + 8, s[2] + 8, s[3] + 8, s[4] + 8, s[6]], 14)}}>
        <div style={{position: 'absolute', left: 540, top: 160, transform: 'translateX(-50%)', textAlign: 'center'}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 130, color: C.ink, lineHeight: 1}}>The Line</div>
          <svg width={520} height={40} style={{display: 'block', margin: '0 auto'}}><path d="M10 25 C 140 5, 380 38, 510 14" stroke={C.green2} strokeWidth={14} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, 0, 16)} /></svg>
        </div>
        <svg width={1080} height={1920} style={{position: 'absolute'}}>
          <path d={path} stroke={C.ink} strokeWidth={8} fill="none" strokeDasharray="4 26" strokeLinecap="round" opacity={0.55} pathLength={1000} style={{clipPath: `inset(0 0 ${(1 - draw) * 100}% 0)`}} />
        </svg>
        {GATES.map((g, i) => {
          const p = pop(f, 10 + i * 18, 11, 180);
          return (
            <div key={g.name} style={{position: 'absolute', left: g.x, top: g.y, transform: `translate(-50%,-50%) scale(${p}) rotate(${i % 2 ? 2 : -2}deg)`}}>
              <div style={{width: 380, height: 200, background: '#fff', borderRadius: 18, boxShadow: '0 16px 32px rgba(0,0,0,.18), 0 0 0 6px #fff', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', boxSizing: 'border-box'}}>
                <GateIcon i={i} />
                <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 50, color: C.ink}}>{g.name}</div>
              </div>
              <Stamp text={g.stamp} frame={f} start={s[i + 1] + 8} x={230} y={140} rotate={i % 2 ? 8 : -9} size={g.stamp.length > 4 ? 58 : 76} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: m.x, top: m.y, transform: `translate(-50%,-80%) rotate(${spin}deg)`}}><Manuscript /></div>
        {f >= s[5] && f < s[6] && (
          <div style={{position: 'absolute', left: 300, top: 420, transform: `translate(-50%,0) scale(${pop(f, s[5] + 20, 10, 200)})`, fontFamily: MARKER, fontSize: 56, color: C.red}}>back to start…</div>
        )}
      </AbsoluteFill>
      {bigNo && (
        <AbsoluteFill style={{background: `rgba(243,234,218,${ease(f, s[6], s[6] + 4) * 0.75})`}}>
          <Stamp text="NO." frame={f} start={s[6]} x={540} y={900} rotate={-10} size={360} filled />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------------- THE TRAIL ---------------- */
const Trail: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = at('trail', 0), s1 = at('trail', 1), s2 = at('trail', 2);
  const pan = ease(f, s2, s2 + 26);
  const draw = ease(f, s0, s0 + 40);
  const down = ease(f, s2 - 4, s2 + 26);
  const cards = [{t: 'AGENT', x: 230, y: 380}, {t: 'PUBLISHER', x: 800, y: 330}, {t: 'PRINTER', x: 250, y: 860}, {t: 'SHOP', x: 820, y: 900}];
  const knot = {x: 540, y: 1300};
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 3840, transform: `translateY(${-1500 * pan}px)`}}>
        {/* cork board */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, background: 'radial-gradient(circle at 30% 30%, #c79a66, #a97b49 70%, #8a6238)'}}>
          <Grain opacity={0.45} />
        </div>
        {/* desk */}
        <div style={{position: 'absolute', left: 0, top: 1920, width: 1080, height: 1920, background: 'repeating-linear-gradient(176deg, #1a120c 0px, #22170f 26px, #1b130c 44px, #261a11 70px)'}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 40% at 50% 30%, rgba(255,205,135,0.45), rgba(0,0,0,0) 70%)'}} />
        </div>
        <svg width={1080} height={3840} style={{position: 'absolute', left: 0, top: 0}}>
          {cards.map((c, i) => (
            <line key={i} x1={c.x} y1={c.y} x2={c.x + (knot.x - c.x) * draw} y2={c.y + (knot.y - c.y) * draw} stroke={C.red} strokeWidth={7} />
          ))}
          <path d={`M ${knot.x} ${knot.y} C 700 1700, 380 2100, 540 2420`} stroke={C.red} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - down} />
        </svg>
        {cards.map((c, i) => (
          <div key={c.t} style={{position: 'absolute', left: c.x, top: c.y, transform: `translate(-50%,-50%) rotate(${[-6, 5, 4, -5][i]}deg)`}}>
            <div style={{background: '#fffdf4', padding: '34px 40px', fontFamily: TYPE, fontSize: 56, color: C.ink, boxShadow: '0 14px 26px rgba(0,0,0,.4)', backgroundImage: 'repeating-linear-gradient(#fffdf4 0 38px, #cfe0f0 38px 40px)'}}>{c.t}</div>
            <div style={{position: 'absolute', left: '50%', top: -12, width: 34, height: 34, borderRadius: 17, background: C.red, marginLeft: -17, boxShadow: '0 4px 8px rgba(0,0,0,.5)'}} />
            <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MARKER, fontSize: 150, color: C.red, opacity: 0.85, lineHeight: 1}}>✕</div>
          </div>
        ))}
        <div style={{position: 'absolute', left: knot.x, top: knot.y, width: 44, height: 44, marginLeft: -22, marginTop: -22, borderRadius: 22, background: '#8b1218', boxShadow: '0 4px 10px rgba(0,0,0,.6)'}} />
        <Sticker text="AN OFFICE?" frame={f} start={s1 + 4} x={540} y={620} rotate={-3} size={80} />
        {f >= at('trail', 1, 0.75) && (
          <div style={{position: 'absolute', left: 540, top: 620, transform: 'translate(-50%,-50%)', fontFamily: MARKER, fontSize: 70, color: C.red, opacity: ease(f, at('trail', 1, 0.75), at('trail', 1, 0.75) + 4)}}>
            <svg width={480} height={140}><path d="M20 120 L460 20" stroke={C.red} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, at('trail', 1, 0.75), at('trail', 1, 0.75) + 8)} /></svg>
          </div>
        )}
        {/* the phone on the desk */}
        <div style={{position: 'absolute', left: 540, top: 2420 + 380, transform: 'translate(-50%,-50%) rotate(-4deg)'}}>
          <div style={{width: 470, height: 960, borderRadius: 70, background: 'linear-gradient(145deg,#2a2a2a,#050505)', boxShadow: '0 50px 90px rgba(0,0,0,.7)', padding: 20, boxSizing: 'border-box'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 52, background: '#0c0c0c'}} />
          </div>
        </div>
      </div>
      <Vignette strength={0.6} />
    </AbsoluteFill>
  );
};

/* ---------------- REVEAL ---------------- */
const Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const s1 = at('reveal', 1);
  const glow = ease(f, 0, 14);
  const burst = ease(f, s1 - 6, s1 + 8);
  const logo = pop(f, s1, 9, 160);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(176deg, #1a120c 0px, #22170f 26px, #1b130c 44px, #261a11 70px)'}} />
      <div style={{position: 'absolute', left: 540, top: 1300, transform: 'translate(-50%,-50%) rotate(-4deg)'}}>
        <div style={{width: 470, height: 960, borderRadius: 70, background: 'linear-gradient(145deg,#2a2a2a,#050505)', padding: 20, boxSizing: 'border-box', boxShadow: `0 0 ${200 * glow}px ${40 * glow}px rgba(143,214,168,${0.5 * glow})`}}>
          <div style={{width: '100%', height: '100%', borderRadius: 52, background: `rgba(${12 + 230 * glow},${12 + 236 * glow},${12 + 226 * glow},1)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{opacity: glow, transform: `scale(${0.6 + 0.4 * glow})`}}><LeafLogo size={200} /></div>
          </div>
        </div>
      </div>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 1300px, ${C.green2}, ${C.green} 60%, #123a28)`, clipPath: `circle(${burst * 2300}px at 540px 1300px)`}}>
        <Grain opacity={0.18} />
        <div style={{position: 'absolute', left: 540, top: 820, transform: `translate(-50%,-50%) scale(${logo})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
          <LeafLogo size={340} />
          <Wordmark size={230} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- EXHIBITS ---------------- */
const ExA: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3, 4, 5].map((i) => at('exA', i));
  const swap = f >= s[3];
  return (
    <AbsoluteFill>
      <Paper />
      {!swap ? (
        <Phone src="authors-studio.png" frame={f} enter={2} keys={[{f: 0, s: 0.92, cx: 360, cy: 806}, {f: s[1] + 10, s: 1.12, cx: 360, cy: 560}, {f: s[2], s: 1.12, cx: 360, cy: 560}, {f: s[2] + 14, s: 1.55, cx: 360, cy: 720}]}>
          <Highlight frame={f} start={s[2] + 14} x={70} y={676} w={560} h={46} len={22} />
          <Highlight frame={f} start={s[2] + 30} x={70} y={722} w={300} h={46} len={14} />
        </Phone>
      ) : (
        <Phone src="publications.png" frame={f} enter={s[3]} keys={[{f: s[3], s: 0.86, cx: 360, cy: 860}, {f: s[4], s: 0.86, cx: 360, cy: 860}, {f: s[4] + 12, s: 1.3, cx: 360, cy: 1060}, {f: s[5], s: 1.3, cx: 360, cy: 1060}, {f: s[5] + 12, s: 1.3, cx: 360, cy: 680}]}>
          <MarkerCircle frame={f} start={s[4] + 12} x={234} y={1108} w={196} h={46} />
          <MarkerCircle frame={f} start={s[5] + 12} x={234} y={708} w={140} h={46} color={C.green2} />
        </Phone>
      )}
      <EvidenceTag label="EXHIBIT A" frame={f} start={0} />
      {f < s[3] && (
        <>
          <Sticker text="PDF" frame={f} start={at('exA', 2, 0.48)} x={190} y={1260} rotate={-8} size={80} bg={C.cream} />
          <Sticker text="EPUB" frame={f} start={at('exA', 2, 0.64)} x={540} y={1330} rotate={4} size={80} bg="#DFF3E6" />
          <Sticker text="MP3 AUDIO" frame={f} start={at('exA', 2, 0.84)} x={850} y={1250} rotate={-3} size={70} bg="#FFE9A8" />
        </>
      )}
      {f < s[4] && <Sticker text="UPLOAD ↑" frame={f} start={s[3] + 2} x={790} y={260} rotate={6} size={70} bg="#DFF3E6" />}
      {f < s[5] + 8 && <Sticker text="₦ LOCAL PRICE" frame={f} start={s[4] + 14} x={360} y={1430} rotate={-5} size={62} bg={C.cream} />}
      <Sticker text="$ THE WORLD" frame={f} start={s[5] + 14} x={770} y={270} rotate={4} size={66} bg="#FFE9A8" />
    </AbsoluteFill>
  );
};

const ExB: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2, 3].map((i) => at('exB', i));
  return (
    <AbsoluteFill>
      <Paper tint="#EEF3EA" />
      <Phone src="rooms-meet-inside-story.png" frame={f} enter={2} keys={[{f: 0, s: 0.92, cx: 360, cy: 806}, {f: s[1], s: 0.92, cx: 360, cy: 806}, {f: s[1] + 14, s: 1.25, cx: 360, cy: 420}, {f: s[2], s: 1.25, cx: 360, cy: 420}, {f: s[2] + 12, s: 1.6, cx: 360, cy: 515}, {f: s[3], s: 1.6, cx: 360, cy: 515}, {f: s[3] + 16, s: 0.78, cx: 360, cy: 700}]}>
          <Highlight dark frame={f} start={s[2] + 14} x={28} y={482} w={640} h={34} len={14} />
          <Highlight dark frame={f} start={s[2] + 26} x={28} y={518} w={560} h={34} len={12} />
      </Phone>
      <EvidenceTag label="EXHIBIT B" frame={f} start={0} />
      <Sticker text="?!" frame={f} start={s[1] + 8} x={900} y={330} rotate={10} size={110} bg="#FFE9A8" color={C.red} />
      <Note text="NOTES" sub="on every chapter" frame={f} start={at('exB', 3, 0.38)} x={210} y={560} rot={-8} bg="#FFE9A8" />
      <Note text="QUESTIONS" sub="answered by readers" frame={f} start={at('exB', 3, 0.6)} x={860} y={900} rot={6} bg="#CDEFD9" />
      <Note text="YOUR PEOPLE" sub="same book, same room" frame={f} start={at('exB', 3, 0.82)} x={230} y={1250} rot={-4} bg="#FBD3D3" />
    </AbsoluteFill>
  );
};
const Note: React.FC<{text: string; sub: string; frame: number; start: number; x: number; y: number; rot: number; bg: string}> = ({text, sub, frame, start, x, y, rot, bg}) => {
  if (frame < start) return null;
  const p = pop(frame, start, 9, 190);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${p})`, width: 340, background: bg, padding: '34px 26px', boxShadow: '0 18px 30px rgba(0,0,0,.3)', boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', top: -18, left: '50%', marginLeft: -60, width: 120, height: 36, background: 'rgba(255,255,255,.6)', transform: 'rotate(-3deg)'}} />
      <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 50, color: C.ink}}>{text}</div>
      <div style={{fontFamily: MARKER, fontSize: 34, color: C.green, marginTop: 8}}>{sub}</div>
    </div>
  );
};

const ExC: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2].map((i) => at('exC', i));
  const rings = f >= s[2] + 8;
  return (
    <AbsoluteFill>
      <Paper tint="#E9F1EC" />
      {rings && [0, 1, 2, 3].map((i) => {
        const t = ((f - s[2] - 8 + i * 14) % 56) / 56;
        return <div key={i} style={{position: 'absolute', left: 540, top: 900, width: 200 + t * 1500, height: 200 + t * 1500, borderRadius: '50%', border: `10px solid ${C.green2}`, transform: 'translate(-50%,-50%)', opacity: (1 - t) * 0.5}} />;
      })}
      <Phone src="rooms-live-conversations.png" frame={f} enter={2} keys={[{f: 0, s: 0.92, cx: 360, cy: 806}, {f: s[1], s: 0.92, cx: 360, cy: 806}, {f: s[1] + 12, s: 1.5, cx: 360, cy: 400}, {f: s[2], s: 1.5, cx: 360, cy: 400}, {f: s[2] + 14, s: 0.72, cx: 360, cy: 760}]}>
        <Highlight dark frame={f} start={s[1] + 12} x={26} y={322} w={470} h={64} len={10} />
        <Highlight dark frame={f} start={s[1] + 22} x={26} y={390} w={480} h={64} len={10} />
      </Phone>
      <EvidenceTag label="EXHIBIT C" frame={f} start={0} />
      <Bubble text="Chapter 3, though…" frame={f} start={at('exC', 2, 0.15)} x={250} y={420} left />
      <Bubble text="Wait — that ending?!" frame={f} start={at('exC', 2, 0.4)} x={830} y={760} />
      <Bubble text="Author is live 🎙" frame={f} start={at('exC', 2, 0.62)} x={250} y={1120} left />
      <Bubble text="Who's reading along?" frame={f} start={at('exC', 2, 0.8)} x={820} y={1400} />
    </AbsoluteFill>
  );
};
const Bubble: React.FC<{text: string; frame: number; start: number; x: number; y: number; left?: boolean}> = ({text, frame, start, x, y, left}) => {
  if (frame < start) return null;
  const p = pop(frame, start, 9, 220);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`}}>
      <div style={{background: left ? '#fff' : C.green, color: left ? C.ink : '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 46, padding: '24px 34px', borderRadius: 40, borderBottomLeftRadius: left ? 6 : 40, borderBottomRightRadius: left ? 40 : 6, boxShadow: '0 14px 30px rgba(0,0,0,.25)', whiteSpace: 'nowrap'}}>{text}</div>
    </div>
  );
};

/* ---------------- VERDICT ---------------- */
const Verdict: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2].map((i) => at('verdict', i));
  const slide = pop(f, 0, 13, 120);
  const closed = at('verdict', 2, 0.72);
  return (
    <AbsoluteFill>
      <DarkDesk light={1} />
      <AbsoluteFill style={{transform: shake(f, [closed], 20)}}>
        <div style={{position: 'absolute', left: 540, top: 760, transform: `translate(-50%,-50%) translateX(${interpolate(slide, [0, 1], [-1100, 0])}px) rotate(-3deg)`}}>
          <div style={{background: '#f7f1e3', padding: 26, paddingBottom: 120, boxShadow: '0 40px 80px rgba(0,0,0,.7)'}}>
            <div style={{width: 640, height: 640, overflow: 'hidden'}}><Img src={staticFile('host.jpg')} style={{width: 640, height: 640, display: 'block', transform: `scale(${interpolate(f, [0, sceneLen('verdict')], [1, 1.07])})`}} /></div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 34, textAlign: 'center', fontFamily: MARKER, fontSize: 44, whiteSpace: 'nowrap', color: C.ink}}>case reviewed by Stephdfilms</div>
          </div>
          <div style={{position: 'absolute', left: '50%', top: -16, width: 40, height: 40, marginLeft: -20, borderRadius: 20, background: C.red, boxShadow: '0 4px 8px rgba(0,0,0,.5)'}} />
        </div>
        {f >= s[1] && (
          <div style={{position: 'absolute', left: 540, top: 1330, transform: `translate(-50%,-50%) rotate(2deg) scale(${pop(f, s[1], 11, 190)})`, background: C.cream, padding: '28px 44px', boxShadow: '0 18px 34px rgba(0,0,0,.5)'}}>
            <div style={{fontFamily: TYPE, fontSize: 54, color: C.ink}}>THE LINE STILL EXISTS.</div>
          </div>
        )}
        <Stamp text="CASE CLOSED" frame={f} start={closed} x={560} y={1010} rotate={-14} size={118} color={C.green2} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- END CARD ---------------- */
const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const s = [0, 1, 2].map((i) => at('end', i));
  const len = sceneLen('end');
  const lift = ease(f, s[1], s[1] + 16);
  const q = pop(f, s[2], 12, 160);
  const out = ease(f, len - 16, len - 2);
  const caret = Math.floor(f / 12) % 2 === 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 35%, ${C.green2}, ${C.green} 55%, #0f3322)`}} />
      <Grain opacity={0.18} />
      <div style={{position: 'absolute', left: 540, top: 700 - lift * 330, transform: `translate(-50%,-50%) scale(${pop(f, 0, 11, 150) * (1 - lift * 0.35)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
        <LeafLogo size={300} />
        <Wordmark size={200} />
        <div style={{fontFamily: SERIF, fontWeight: 700, fontStyle: 'italic', fontSize: 58, color: C.mint, opacity: ease(f, 10, 24)}}>Stories are better together.</div>
      </div>
      {f >= s[0] && (
        <div style={{position: 'absolute', left: 540, top: 1180 - lift * 440, transform: `translate(-50%,-50%) scale(${pop(f, s[0], 10, 190)})`, background: '#fff', borderRadius: 80, padding: '26px 70px', fontFamily: SANS, fontWeight: 900, fontSize: 92, color: C.green, boxShadow: '0 20px 40px rgba(0,0,0,.35)'}}>leaftin.com</div>
      )}
      {f >= s[2] && (
        <div style={{position: 'absolute', left: 540, top: 1230, transform: `translate(-50%,-50%) scale(${q})`, width: 920, textAlign: 'center'}}>
          <div style={{fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: '#fff', lineHeight: 1.08}}>What would your room be called?</div>
          <div style={{marginTop: 50, fontFamily: TYPE, fontSize: 70, color: C.mint, borderBottom: `6px solid ${C.mint}`, display: 'inline-block', padding: '0 30px 10px'}}>
            The ______ Room<span style={{opacity: caret ? 1 : 0}}>|</span>
          </div>
        </div>
      )}
      <AbsoluteFill style={{background: '#000', opacity: out}} />
    </AbsoluteFill>
  );
};

/* ---------------- CAPTIONS ---------------- */
const HIDE = new Set(['hook-0', 'hook-1', 'hook-2', 'hook-3', 'hook-4', 'line-6', 'reveal-1', 'end-0', 'end-2']);
const GREEN = /^(leaftin|leaftin\.com|room|room\.|rooms|live|spaces|spaces\.|pdf,|epub,|mp3|audiobook\.|studio\.|authors|phone\.)$/i;
const RED = /^(no|no\.|no…|gatekeepers|line\.|line|yes\.)$/i;
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  const s = tl.sents.find((x) => t >= x.start && t < x.start + x.dur + 0.18);
  if (!s || HIDE.has(`${s.scene}-${s.i}`)) return null;
  const words = s.cap.split(' ');
  const chunks: string[][] = [];
  for (let i = 0; i < words.length; ) {
    const n = words.length - i <= 4 ? words.length - i : 3;
    chunks.push(words.slice(i, i + n));
    i += n;
  }
  const total = s.cap.length;
  let acc = 0, ci = 0;
  const p = (t - s.start) / s.dur;
  for (let i = 0; i < chunks.length; i++) {
    const L = chunks[i].join(' ').length + 1;
    if (p >= acc / total) ci = i;
    acc += L;
  }
  const chunk = chunks[ci];
  let startT = s.start;
  { let a = 0; for (let i = 0; i < ci; i++) a += chunks[i].join(' ').length + 1; startT = s.start + (a / total) * s.dur; }
  const sc = interpolate(t - startT, [0, 0.12], [0.86, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1590, display: 'flex', justifyContent: 'center'}}>
      <div style={{transform: `scale(${sc})`, background: 'rgba(10,10,10,0.78)', borderRadius: 26, padding: '14px 30px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 20px', maxWidth: 960}}>
        {chunk.map((w, i) => (
          <span key={i} style={{fontFamily: SANS, fontWeight: 900, fontSize: 74, lineHeight: 1.15, textTransform: 'uppercase', color: GREEN.test(w) ? C.mint : RED.test(w) ? '#FF5A5F' : '#fff'}}>{w}</span>
        ))}
      </div>
    </div>
  );
};

/* ---------------- MAIN ---------------- */
const SCENES: Record<string, React.FC> = {hook: Hook, case: CaseFile, line: TheLine, trail: Trail, reveal: Reveal, exA: ExA, exB: ExB, exC: ExC, verdict: Verdict, end: EndCard};
export const Video: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Defs />
    {tl.scenes.map((s) => {
      const Comp = SCENES[s.name];
      return (
        <Sequence key={s.name} from={F(s.start)} durationInFrames={F(s.end) - F(s.start)}>
          <Comp />
        </Sequence>
      );
    })}
    <Captions />
  </AbsoluteFill>
);
