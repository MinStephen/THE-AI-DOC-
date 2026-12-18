// Rapa Nui paper cut-outs for "The Statues That Walked": the moai (front, side, walking), lit scenery
// (sunset, day, night) with parallax hills, a Pacific globe, the island and road maps, the quarry, a
// sledge-and-rollers crew, the road cutaway, the 2012 test rig, footprints, a clock, the campfire and
// the "shape?" outline check. Stylised, drawn in code, not traced from photos. People are generic.
// Import once (side effect): it adds its figures to FIGS. Opts with [from, to] animate between film seconds.
import React from 'react';
import {Easing} from 'remotion';
import {FIGS} from './illo';
import {FONTS} from './theme';

type Opts = Record<string, any>;
type Draw = {vb: [number, number]; draw: (c: {t: number; o: Opts}) => React.ReactNode};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (t: number, r?: [number, number], dflt = 1) =>
  r ? Easing.inOut(Easing.cubic)(clamp01((t - r[0]) / Math.max(0.001, r[1] - r[0]))) : dflt;
const lin = (t: number, r?: [number, number], dflt = 1) => (r ? clamp01((t - r[0]) / Math.max(0.001, r[1] - r[0])) : dflt);
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const TONE: Record<string, [string, string, string, string]> = {
  // light, mid, dark, detail
  tuff: ['#CDB497', '#97806A', '#5E4C3D', '#4A3A2E'],
  warm: ['#EBC08E', '#B08259', '#6E4B32', '#563826'],
  concrete: ['#E2DED6', '#B5B1A9', '#7E7A73', '#66625C'],
  sil: ['#2A2430', '#1D1922', '#141118', '#0E0C11'],
};

// ------------------------------------------------------------------ the moai itself
/** Front-view moai in a 300 x 600 box, base centre at (150, 590). */
const MoaiFront: React.FC<{tone: string; rim?: string}> = ({tone, rim}) => {
  const [L, M, D, K] = TONE[tone] ?? TONE.tuff;
  const g = `mg-${tone}`;
  const sil = tone === 'sil';
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={L} />
          <stop offset="0.5" stopColor={M} />
          <stop offset="1" stopColor={D} />
        </linearGradient>
      </defs>
      {/* torso with the wide D-shaped base */}
      <path d="M36 590 Q24 450 50 330 L250 330 Q276 450 264 590 Z" fill={`url(#${g})`} />
      {/* head */}
      <path d="M66 340 L60 118 Q62 36 140 28 L168 28 Q238 38 240 112 L234 340 Z" fill={`url(#${g})`} />
      {/* ears */}
      <path d="M60 160 Q40 166 42 230 Q44 286 62 300 Z" fill={D} opacity={sil ? 1 : 0.85} />
      <path d="M240 160 Q260 166 258 230 Q256 286 238 300 Z" fill={D} />
      {!sil ? (
        <g>
          {/* heavy brow and eye shadows */}
          <path d="M64 146 Q150 122 236 146 L236 184 Q150 162 64 184 Z" fill={K} />
          <ellipse cx={108} cy={190} rx={34} ry={12} fill={K} opacity={0.6} />
          <ellipse cx={192} cy={190} rx={34} ry={12} fill={K} opacity={0.75} />
          {/* long nose */}
          <path d="M140 178 L114 284 Q150 302 186 284 L160 178 Z" fill={M} />
          <path d="M160 178 L186 284 Q170 294 154 296 Z" fill={D} opacity={0.6} />
          <ellipse cx={132} cy={287} rx={9} ry={4} fill={K} />
          <ellipse cx={168} cy={287} rx={9} ry={4} fill={K} />
          {/* pouting lips and chin */}
          <path d="M106 312 Q150 300 194 312 Q150 324 106 312 Z" fill={K} />
          <path d="M112 318 Q150 336 188 318" stroke={K} strokeWidth={6} fill="none" />
          <path d="M96 336 Q150 352 204 336" stroke={D} strokeWidth={8} fill="none" opacity={0.6} />
          {/* carved arms and long fingers */}
          <path d="M58 350 Q68 470 130 520" stroke={K} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M242 350 Q232 470 170 520" stroke={K} strokeWidth={9} fill="none" strokeLinecap="round" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M${118 - i * 3} ${508 + i * 7} l${34 - i * 4} ${-6}`} stroke={K} strokeWidth={4} strokeLinecap="round" />
              <path d={`M${182 + i * 3} ${508 + i * 7} l${-34 + i * 4} ${-6}`} stroke={K} strokeWidth={4} strokeLinecap="round" />
            </g>
          ))}
          {/* stone pores */}
          {Array.from({length: 26}).map((_, i) => (
            <circle key={i} cx={60 + rnd(i) * 180} cy={60 + rnd(i + 40) * 520} r={2 + rnd(i + 80) * 3} fill={K} opacity={0.35} />
          ))}
          {/* lit rim on the left, shade on the right */}
          <path d="M66 340 L60 118 Q62 36 140 28 L130 34 Q76 46 74 118 L80 340 Z" fill="#FFFFFF" opacity={0.16} />
          <path d="M234 340 L240 112 Q238 38 168 28 Q222 50 222 118 L218 340 Z" fill="#000" opacity={0.16} />
        </g>
      ) : null}
      {rim ? <path d="M36 590 Q24 450 50 330 L66 340 L60 118 Q62 36 140 28" stroke={rim} strokeWidth={7} fill="none" opacity={0.9} /> : null}
    </g>
  );
};

/** Side-view moai facing right, base centre at (150, 590). */
const MoaiSide: React.FC<{tone: string}> = ({tone}) => {
  const [L, M, D, K] = TONE[tone] ?? TONE.tuff;
  const g = `ms-${tone}`;
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={D} />
          <stop offset="0.6" stopColor={M} />
          <stop offset="1" stopColor={L} />
        </linearGradient>
      </defs>
      <path
        d="M60 590 Q50 450 78 330 L84 122 Q90 40 150 30 L176 32 Q204 40 210 70 L214 150 L234 160 L228 178 L250 272 L224 284 L228 304 L218 318 L224 336 L206 342 Q250 452 240 590 Z"
        fill={`url(#${g})`}
      />
      <path d="M118 160 Q100 168 104 232 Q108 290 126 300 Q140 230 118 160 Z" fill={K} opacity={0.7} />
      <path d="M210 150 L234 160 L228 178 L208 176 Z" fill={K} />
      <path d="M212 304 L228 304 M210 318 L222 320" stroke={K} strokeWidth={5} />
      <path d="M150 350 Q160 470 214 520" stroke={K} strokeWidth={9} fill="none" strokeLinecap="round" />
      {Array.from({length: 20}).map((_, i) => (
        <circle key={i} cx={90 + rnd(i + 5) * 130} cy={60 + rnd(i + 33) * 520} r={2 + rnd(i + 9) * 3} fill={K} opacity={0.35} />
      ))}
      <path d="M240 590 Q250 452 206 342 L224 336 L218 318 L228 304 L224 284 L250 272 L254 290 Q262 450 254 590 Z" fill="#FFFFFF" opacity={0.14} />
    </g>
  );
};

/**
 * The moai. opts: tone (tuff | warm | concrete | sil), view (front | side), lean (deg, side view),
 * leanAt [from, to] (the lean tips in), rim (a rim-light colour), walk [from, to] (front view: rocks onto one edge, then the other, and comes
 * towards us), rock [from, to] (gentle rocking), step [from, to] (one rock and step, for the hook),
 * scan [from, to] (a blue scan line sweeps down and the stone turns see-through behind it).
 */
const Moai: Draw = {
  vb: [300, 620],
  draw: ({t, o}) => {
    const tone = o.tone ?? 'tuff';
    let ang = 0;
    let piv = 150;
    let sc = 1;
    let lift = 0;
    const swing = (r: [number, number], amp: number, hz: number) => {
      if (t < r[0] || t > r[1] + 0.6) return 0;
      const env = Math.min(1, (t - r[0]) / 0.4) * Math.min(1, Math.max(0, (r[1] + 0.6 - t) / 0.6));
      return Math.sin((t - r[0]) * Math.PI * 2 * hz) * amp * env;
    };
    if (o.walk) {
      ang = swing(o.walk, 9, 0.62);
      sc = 1 + 0.16 * prog(t, [o.walk[0], o.walk[1] + 0.6]);
      lift = Math.abs(ang) * 1.2;
    } else if (o.rock) {
      ang = swing(o.rock, 5, 0.5);
    } else if (o.step) {
      ang = swing(o.step, 8, 0.75);
      sc = 1 + 0.06 * prog(t, o.step);
    }
    if (ang !== 0) piv = ang > 0 ? 262 : 38;
    const lean = (o.lean ?? 0) * (o.leanAt ? prog(t, o.leanAt) : 1);
    const scanP = o.scan ? lin(t, o.scan, 0) : 0;
    const scanY = 20 + scanP * 590;
    const scanning = o.scan && t >= o.scan[0];
    const body = o.view === 'side' ? <MoaiSide tone={tone} /> : <MoaiFront tone={tone} rim={o.rim} />;
    return (
      <g transform={`translate(${150 * (1 - sc)} ${600 * (1 - sc) - lift}) scale(${sc})`}>
        <ellipse cx={150} cy={596} rx={140} ry={16} fill="#000" opacity={tone === 'sil' ? 0.35 : 0.28} />
        <g transform={`rotate(${ang} ${piv} 590) rotate(${lean} 150 590)`}>
          {scanning ? (
            <g>
              <defs>
                <clipPath id={`scan-a-${tone}`}><rect x={-20} y={-20} width={360} height={scanY + 20} /></clipPath>
                <clipPath id={`scan-b-${tone}`}><rect x={-20} y={scanY} width={360} height={700} /></clipPath>
              </defs>
              <g clipPath={`url(#scan-a-${tone})`} opacity={0.35}>{body}</g>
              <g clipPath={`url(#scan-b-${tone})`}>{body}</g>
              <rect x={-30} y={scanY - 5} width={360} height={10} fill="#41C8F5" opacity={scanP < 1 ? 0.95 : 0} />
            </g>
          ) : (
            body
          )}
        </g>
      </g>
    );
  },
};

// ------------------------------------------------------------------ lit scenery with parallax
/**
 * A full frame of sky, sea and hills. opts: mode (sunset | day | night), sea (true), hill (y of the
 * near ground, default 1240), drift (parallax speed, default 1).
 */
const Scenery: Draw = {
  vb: [1080, 1920],
  draw: ({t, o}) => {
    const mode = o.mode ?? 'sunset';
    const gy = o.hill ?? 1240;
    const dr = (o.drift ?? 1) * t;
    const SKY: Record<string, string[]> = {
      sunset: ['#22245E', '#7A3B7E', '#D9587A', '#F79A4A', '#FFD27A'],
      day: ['#3E9FE0', '#62B6EC', '#8FCBF2', '#BFE3F8', '#E6F6FF'],
      night: ['#070B1E', '#0E1734', '#17244A', '#22335E', '#2E4070'],
    };
    const HILL: Record<string, string[]> = {
      sunset: ['#5A3A5E', '#3F4A3A', '#2F3D2A', '#26331F'],
      day: ['#8CC06A', '#6FAE4B', '#58963A', '#4A8332'],
      night: ['#1B2440', '#18233A', '#141D30', '#101727'],
    };
    const sk = SKY[mode];
    const hl = HILL[mode];
    const id = `sky-${mode}`;
    const hillPath = (y: number, amp: number, ph: number) => {
      const pts: string[] = [];
      for (let x = -200; x <= 1300; x += 50) pts.push(`${x},${(y + Math.sin(x / 260 + ph) * amp + Math.sin(x / 90 + ph * 2) * amp * 0.18).toFixed(1)}`);
      return `M${pts.join(' L')} L1300 1940 L-200 1940 Z`;
    };
    const sunX = mode === 'sunset' ? 720 : 880;
    const sunY = mode === 'sunset' ? gy - 300 : 260;
    return (
      <g>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            {sk.map((c, i) => <stop key={i} offset={i / (sk.length - 1)} stopColor={c} />)}
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={mode === 'night' ? '#DDE7FF' : '#FFF1B8'} stopOpacity={mode === 'night' ? 0.35 : 0.9} />
            <stop offset="1" stopColor="#FFF1B8" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x={-60} y={-60} width={1200} height={2040} fill={`url(#${id})`} />
        {mode === 'night'
          ? Array.from({length: 90}).map((_, i) => (
              <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 91) * (gy - 200)} r={1.5 + rnd(i + 7) * 2.5} fill="#FFFFFF"
                opacity={0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + rnd(i + 3)) + i))} />
            ))
          : null}
        <circle cx={sunX} cy={sunY} r={mode === 'sunset' ? 520 : 360} fill={`url(#${id}-glow)`} />
        {mode === 'night' ? (
          <path d="M860 220 a70 70 0 1 0 50 120 a56 56 0 1 1 -50 -120 Z" fill="#F4EFD6" />
        ) : (
          <circle cx={sunX} cy={sunY} r={mode === 'sunset' ? 120 : 80} fill={mode === 'sunset' ? '#FFE6A0' : '#FFF6C9'} />
        )}
        {mode !== 'night'
          ? [0, 1, 2, 3].map((i) => {
              const cx = ((rnd(i + 20) * 1400 + dr * (12 + i * 6)) % 1500) - 200;
              const cy = 160 + i * 150 + rnd(i) * 60;
              const col = mode === 'sunset' ? ['#F6A57A', '#E9798C', '#FFC58A', '#C9628A'][i] : '#FFFFFF';
              return (
                <g key={i} opacity={mode === 'sunset' ? 0.55 : 0.85}>
                  <ellipse cx={cx} cy={cy} rx={170} ry={34} fill={col} />
                  <ellipse cx={cx + 70} cy={cy - 22} rx={90} ry={34} fill={col} />
                </g>
              );
            })
          : null}
        {o.sea !== false ? (
          <g>
            <rect x={-60} y={gy - 260} width={1200} height={300} fill={mode === 'day' ? '#2D8CC4' : mode === 'sunset' ? '#3B4C86' : '#121B38'} />
            {Array.from({length: 18}).map((_, i) => (
              <rect key={i} x={((rnd(i) * 1200 + dr * 20) % 1240) - 80} y={gy - 240 + rnd(i + 5) * 200} width={40 + rnd(i + 2) * 70} height={4}
                fill={mode === 'sunset' ? '#FFC98A' : '#CFEFFF'} opacity={0.6} />
            ))}
          </g>
        ) : null}
        <path d={hillPath(gy - 150, 46, dr * 0.02)} fill={hl[0]} transform={`translate(${-dr * 3} 0)`} />
        <path d={hillPath(gy - 60, 36, 1.7 + dr * 0.02)} fill={hl[1]} transform={`translate(${-dr * 7} 0)`} />
        <path d={hillPath(gy + 40, 24, 3.1)} fill={hl[2]} transform={`translate(${-dr * 12} 0)`} />
        <rect x={-60} y={gy + 140} width={1200} height={700} fill={hl[3]} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the Pacific globe
/** opts: pulse (s): the island's ring starts pulsing. */
const PacificGlobe: Draw = {
  vb: [500, 500],
  draw: ({t, o}) => {
    const pr = o.pulse != null && t > o.pulse ? ((t - o.pulse) % 1.2) / 1.2 : -1;
    return (
      <g>
        <defs>
          <radialGradient id="pg" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#5BB6F0" />
            <stop offset="0.7" stopColor="#1F6FB2" />
            <stop offset="1" stopColor="#123E73" />
          </radialGradient>
        </defs>
        <circle cx={250} cy={250} r={240} fill="url(#pg)" />
        <g transform={`translate(${-t * 4} 0)`}>
          {/* South America on the right edge, a hint of Australia on the left (stylised) */}
          <path d="M440 150 C470 170 480 230 470 290 C460 340 445 390 430 420 C420 380 418 330 412 290 C400 240 410 180 440 150 Z" fill="#7DBB63" />
          <path d="M40 300 C70 290 100 300 110 330 C100 350 70 356 46 344 Z" fill="#D9B061" />
        </g>
        <path d="M70 130 C140 110 200 140 260 126" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" fill="none" opacity={0.6} />
        <circle cx={300} cy={300} r={6} fill="#F5D531" stroke="#FFFFFF" strokeWidth={2} />
        {pr >= 0 ? <circle cx={300} cy={300} r={8 + pr * 40} fill="none" stroke="#F5D531" strokeWidth={4} opacity={1 - pr} /> : null}
        <circle cx={250} cy={250} r={240} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={8} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ maps
/** A map card of the Pacific with Rapa Nui pinned. opts: pin (s). */
const PacificMap: Draw = {
  vb: [900, 900],
  draw: ({t, o}) => {
    const p = o.pin != null ? clamp01((t - o.pin) / 0.35) : 1;
    return (
      <g>
        <rect x={0} y={0} width={900} height={900} fill="#F4EFE3" />
        <rect x={24} y={24} width={852} height={852} fill="#2E86C4" />
        {Array.from({length: 7}).map((_, i) => (
          <path key={i} d={`M24 ${120 + i * 110} H876`} stroke="#FFFFFF" strokeOpacity={0.12} strokeWidth={3} />
        ))}
        <path d="M876 120 C820 200 800 300 812 420 C824 540 800 680 840 876 L876 876 Z" fill="#7DBB63" />
        <path d="M24 640 C90 600 160 620 190 700 C160 760 90 780 24 770 Z" fill="#D9B061" />
        <g transform={`translate(520 470) scale(${p})`}>
          <path d="M-14 8 L-8 -10 L16 -4 L12 10 Z" fill="#8FC46A" stroke="#FFFFFF" strokeWidth={3} />
          <circle cx={0} cy={-70} r={30} fill="#D7362B" />
          <path d="M-22 -54 L0 -8 L22 -54 Z" fill="#D7362B" />
          <circle cx={0} cy={-70} r={12} fill="#FFFFFF" />
        </g>
      </g>
    );
  },
};

/**
 * Rapa Nui from above. opts: glow (s, the quarry lights up), crowd [from, to] (statue tokens gather
 * at the quarry), roads [from, to] (roads draw out to the coast), move [from, to] (tokens slide along).
 */
const IslandMap: Draw = {
  vb: [1000, 900],
  draw: ({t, o}) => {
    const glow = o.glow != null ? clamp01((t - o.glow) / 0.5) : 0;
    const crowd = lin(t, o.crowd, 0);
    const roads = prog(t, o.roads, 0);
    const mv = prog(t, o.move, 0);
    const Q: [number, number] = [740, 470];
    const ROADS = [
      'M740 470 C640 380 480 300 250 250',
      'M740 470 C600 520 420 600 200 640',
      'M740 470 C700 600 620 700 560 760',
    ];
    const ENDS: [number, number][] = [[250, 250], [200, 640], [560, 760]];
    return (
      <g>
        <rect x={0} y={0} width={1000} height={900} fill="#2E86C4" />
        {Array.from({length: 10}).map((_, i) => (
          <path key={i} d={`M${rnd(i) * 900} ${rnd(i + 3) * 900} q20 -10 40 0`} stroke="#BFE6F7" strokeWidth={4} fill="none" opacity={0.5} />
        ))}
        <path d="M120 720 L230 150 L880 360 L800 780 Z" fill="#8FC46A" stroke="#F4EFE3" strokeWidth={12} strokeLinejoin="round" />
        <path d="M150 700 L240 200 L840 380 L780 750 Z" fill="#79B257" opacity={0.6} />
        <circle cx={230} cy={170} r={34} fill="#6E8A4A" />
        <circle cx={850} cy={370} r={30} fill="#6E8A4A" />
        <circle cx={150} cy={700} r={40} fill="#6E8A4A" />
        <circle cx={Q[0]} cy={Q[1]} r={60 + glow * 90} fill="#FFE9A8" opacity={0.55 * glow} />
        <circle cx={Q[0]} cy={Q[1]} r={46} fill="#8C6E52" stroke="#5E4C3D" strokeWidth={6} />
        {ROADS.map((d, i) => (
          <path key={i} d={d} stroke="#F4EFE3" strokeWidth={10} strokeDasharray="26 18" fill="none" pathLength={1000}
            strokeDashoffset={0} opacity={roads > 0 ? 1 : 0}
            style={{strokeDasharray: `${roads * 1000} 1000`}} />
        ))}
        {ENDS.map(([x, y], i) => (
          <rect key={i} x={x - 30} y={y - 10} width={60} height={20} fill="#5E4C3D" opacity={roads > 0.9 ? 1 : 0} />
        ))}
        {Array.from({length: 16}).map((_, i) => {
          if (i / 16 > crowd) return null;
          const a = rnd(i) * Math.PI * 2;
          const r = 20 + rnd(i + 9) * 70;
          let x = Q[0] + Math.cos(a) * r;
          let y = Q[1] + Math.sin(a) * r * 0.7;
          if (i < 8 && mv > 0) {
            const [ex, ey] = ENDS[i % 3];
            const k = clamp01(mv * 1.2 - (i / 8) * 0.3);
            x = x + (ex - x) * k;
            y = y + (ey - y) * k;
          }
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x={-9} y={-30} width={18} height={30} rx={4} fill="#5E4C3D" />
              <rect x={-9} y={-30} width={6} height={30} fill="#97806A" />
            </g>
          );
        })}
      </g>
    );
  },
};

/** An ancient road from the quarry to the sea, with red pins. opts: pins [from, to]. */
const RoadMap: Draw = {
  vb: [1080, 1400],
  draw: ({t, o}) => {
    const pp = lin(t, o.pins, 1);
    const PINS: [number, number][] = [[760, 150], [600, 300], [690, 470], [520, 640], [360, 820], [430, 1000], [300, 1160]];
    return (
      <g>
        <rect x={0} y={0} width={1080} height={1400} fill="#6FAE4B" />
        {Array.from({length: 40}).map((_, i) => (
          <ellipse key={i} cx={rnd(i) * 1080} cy={rnd(i + 50) * 1400} rx={30 + rnd(i + 3) * 40} ry={12} fill="#5E9A3E" opacity={0.6} />
        ))}
        <path d="M900 0 C700 160 520 260 690 470 C820 640 360 640 420 860 C470 1040 260 1120 320 1400" stroke="#C9B48A" strokeWidth={120} fill="none" strokeLinecap="round" />
        <path d="M900 0 C700 160 520 260 690 470 C820 640 360 640 420 860 C470 1040 260 1120 320 1400" stroke="#B39C70" strokeWidth={14} strokeDasharray="30 30" fill="none" />
        {PINS.map(([x, y], i) => {
          const s = clamp01((pp - i / PINS.length) * PINS.length * 1.5);
          if (s <= 0) return null;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
              <ellipse cx={0} cy={6} rx={22} ry={8} fill="#000" opacity={0.25} />
              <path d="M0 0 L-16 -40 A20 20 0 1 1 16 -40 Z" fill="#D7362B" />
              <circle cx={0} cy={-48} r={8} fill="#FFFFFF" />
            </g>
          );
        })}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the quarry
/** The quarry face with half-carved statues still lying in the rock. */
const Quarry: Draw = {
  vb: [1080, 900],
  draw: () => (
    <g>
      <defs>
        <linearGradient id="qr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C2A586" />
          <stop offset="1" stopColor="#7E6650" />
        </linearGradient>
      </defs>
      <path d="M0 80 L180 30 L420 70 L640 20 L860 60 L1080 30 L1080 900 L0 900 Z" fill="url(#qr)" />
      {[180, 320, 470, 620, 760].map((y, i) => (
        <path key={i} d={`M0 ${y} Q540 ${y - 30 + i * 6} 1080 ${y + 10}`} stroke="#6E5842" strokeWidth={4} fill="none" opacity={0.4} />
      ))}
      {[[300, 300], [720, 330], [520, 620]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(-90) scale(0.62)`}>
          <ellipse cx={150} cy={300} rx={190} ry={330} fill="#5E4C3D" opacity={0.5} />
          <g transform="translate(0 0)"><MoaiFront tone="tuff" /></g>
          <rect x={-40} y={-20} width={380} height={160} fill="#A08669" opacity={0.85 - i * 0.15} />
        </g>
      ))}
      {Array.from({length: 30}).map((_, i) => (
        <path key={i} d={`M${rnd(i) * 1080} ${100 + rnd(i + 30) * 780} l18 -8`} stroke="#5E4C3D" strokeWidth={4} opacity={0.5} />
      ))}
    </g>
  ),
};

// ------------------------------------------------------------------ theory 2: sledge and rollers
/** A moai lying on a sledge over log rollers, hauled by a crew. opts: haul [from, to] (logs roll). */
const Haul: Draw = {
  vb: [1080, 640],
  draw: ({t, o}) => {
    const h = o.haul ? Math.max(0, Math.min(t, o.haul[1]) - o.haul[0]) : 0;
    const crew = ['#2F55B8', '#D7362B', '#E39A1E', '#3E9A4F', '#7A4BB8', '#2F8FB8', '#C9461D', '#4F7A3A'];
    return (
      <g>
        <ellipse cx={760} cy={600} rx={320} ry={22} fill="#000" opacity={0.2} />
        {[540, 640, 740, 840, 940, 1040].map((x, i) => (
          <g key={i} transform={`translate(${x} 560) rotate(${h * 160})`}>
            <circle r={32} fill="#A0703F" stroke="#5E3A1A" strokeWidth={5} />
            <circle r={18} fill="none" stroke="#7E5226" strokeWidth={4} />
            <line x1={-30} y1={0} x2={30} y2={0} stroke="#7E5226" strokeWidth={3} />
          </g>
        ))}
        <rect x={500} y={500} width={570} height={26} fill="#8A5A2E" />
        <rect x={500} y={500} width={570} height={8} fill="#B07A44" />
        <g transform="translate(500 500) rotate(-90) scale(0.92)">
          <MoaiFront tone="tuff" />
        </g>
        <path d="M500 512 C380 500 240 470 30 450" stroke="#C9A35A" strokeWidth={10} fill="none" />
        {crew.map((c, i) => {
          const x = 70 + i * 54;
          const leg = Math.sin(h * 6 + i) * 10;
          return (
            <g key={i} transform={`translate(${x} ${460 + i * 4}) rotate(-18)`}>
              <circle cx={0} cy={-70} r={14} fill={['#8A5A3C', '#B97A4E', '#6E4630'][i % 3]} />
              <path d={`M-12 -56 H12 L14 -16 H-14 Z`} fill={c} />
              <line x1={-6} y1={-16} x2={-6 - leg} y2={20} stroke="#3A3A48" strokeWidth={9} strokeLinecap="round" />
              <line x1={6} y1={-16} x2={6 + leg} y2={20} stroke="#3A3A48" strokeWidth={9} strokeLinecap="round" />
              <line x1={10} y1={-48} x2={36} y2={-40} stroke="#8A5A3C" strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })}
      </g>
    );
  },
};

// ------------------------------------------------------------------ clue 2 helpers
/** The D-shaped footprint of a road moai's base, drawn on. opts: draw [from, to]. */
const DShape: Draw = {
  vb: [520, 420],
  draw: ({t, o}) => {
    const p = prog(t, o.draw, 1);
    return (
      <g>
        <rect x={0} y={0} width={520} height={420} rx={24} fill="#0E2A40" opacity={0.85} />
        <path d="M110 70 H290 A140 140 0 0 1 290 350 H110 Z" fill="#41C8F5" fillOpacity={0.25 * p} stroke="#41C8F5" strokeWidth={14}
          pathLength={1000} strokeDasharray={`${p * 1000} 1000`} />
        <text x={230} y={250} fontFamily={FONTS.label} fontSize={150} fill="#FFFFFF" textAnchor="middle" opacity={p}>D</text>
        <text x={260} y={400} fontFamily={FONTS.typewriter} fontSize={30} fill="#BFE6F7" textAnchor="middle" opacity={p}>BASE FROM BELOW</text>
      </g>
    );
  },
};

/** The forward-lean angle. opts: draw [from, to], deg (default 12), label. */
const Protractor: Draw = {
  vb: [420, 520],
  draw: ({t, o}) => {
    const p = prog(t, o.draw, 1);
    const deg = (o.deg ?? 12) * p;
    const r = (deg * Math.PI) / 180;
    return (
      <g>
        <line x1={60} y1={500} x2={60} y2={20} stroke="#FFFFFF" strokeWidth={6} strokeDasharray="18 12" />
        <line x1={60} y1={500} x2={60 + Math.sin(r) * 480} y2={500 - Math.cos(r) * 480} stroke="#D7362B" strokeWidth={10} strokeLinecap="round" />
        <path d={`M60 200 A300 300 0 0 1 ${60 + Math.sin(r) * 300} ${500 - Math.cos(r) * 300}`} stroke="#F5D531" strokeWidth={10} fill="none" />
        {o.label ? (
          <text x={150} y={170} fontFamily={FONTS.label} fontSize={64} fill="#F5D531" stroke="#1E1E1E" strokeWidth={8} paintOrder="stroke" opacity={p}>{o.label}</text>
        ) : null}
      </g>
    );
  },
};

/** A see-through paper walker in mid-stride, leaning forward. */
const GhostWalker: Draw = {
  vb: [300, 600],
  draw: () => (
    <g transform="rotate(10 150 590)" opacity={0.55}>
      <circle cx={150} cy={80} r={52} fill="#FFFFFF" />
      <path d="M110 140 H190 L200 330 H100 Z" fill="#FFFFFF" />
      <path d="M120 330 L70 580" stroke="#FFFFFF" strokeWidth={40} strokeLinecap="round" />
      <path d="M180 330 L230 580" stroke="#FFFFFF" strokeWidth={40} strokeLinecap="round" />
      <path d="M115 160 L60 300" stroke="#FFFFFF" strokeWidth={30} strokeLinecap="round" />
      <path d="M185 160 L240 290" stroke="#FFFFFF" strokeWidth={30} strokeLinecap="round" />
    </g>
  ),
};

// ------------------------------------------------------------------ clue 3: the road cutaway
/** A slice through the road: a shallow bowl. opts: tape [from, to], curve (s), rock [from, to]. */
const RoadSlice: Draw = {
  vb: [1080, 1000],
  draw: ({t, o}) => {
    const tp = prog(t, o.tape, 1);
    const cv = o.curve != null ? clamp01((t - o.curve) / 0.6) : 0;
    const top = 'M0 300 H130 Q540 470 950 300 H1080';
    let ang = 0;
    if (o.rock && t >= o.rock[0] && t <= o.rock[1] + 0.6) ang = Math.sin((t - o.rock[0]) * Math.PI * 2 * 0.5) * 5;
    return (
      <g>
        <defs>
          <linearGradient id="soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B98A5E" />
            <stop offset="1" stopColor="#6E4E33" />
          </linearGradient>
        </defs>
        <path d={`${top} V1000 H0 Z`} fill="url(#soil)" />
        <path d={`${top} V330 H950 Q540 500 130 330 H0 Z`} fill="#D9C08E" />
        <path d="M0 300 H130" stroke="#6FAE4B" strokeWidth={22} />
        <path d="M950 300 H1080" stroke="#6FAE4B" strokeWidth={22} />
        {[560, 680, 800, 920].map((y, i) => (
          <path key={i} d={`M0 ${y} Q540 ${y + 20} 1080 ${y - 10}`} stroke="#5A3E28" strokeWidth={5} opacity={0.45} fill="none" />
        ))}
        {Array.from({length: 40}).map((_, i) => (
          <circle key={i} cx={rnd(i) * 1080} cy={480 + rnd(i + 40) * 500} r={4 + rnd(i + 2) * 8} fill="#5A3E28" opacity={0.35} />
        ))}
        <path d="M130 270 H950" stroke="#F5D531" strokeWidth={22} pathLength={1000} strokeDasharray={`${tp * 1000} 1000`} />
        {Array.from({length: 17}).map((_, i) => (i / 16 <= tp ? <line key={i} x1={130 + i * 51.25} y1={260} x2={130 + i * 51.25} y2={282} stroke="#1E1E1E" strokeWidth={4} /> : null))}
        <g transform={`translate(405 -131) scale(0.9) rotate(${ang} ${ang > 0 ? 262 : 38} 590)`}>
          <MoaiFront tone="tuff" />
        </g>
        <path d="M150 340 Q540 500 930 340" stroke="#D7362B" strokeWidth={12} strokeDasharray="30 20" fill="none" opacity={cv} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the 2012 test
/**
 * The concrete copy with three colour-coded ropes and 18 people. opts: team (s), ropes [from, to]
 * (behind, left, right in turn), pull [from, to] (the statue rocks and the teams lean).
 */
const TestRig: Draw = {
  vb: [1080, 1300],
  draw: ({t, o}) => {
    const tm = o.team != null ? clamp01((t - o.team) / 0.6) : 1;
    const rp = lin(t, o.ropes, 1);
    let ang = 0;
    if (o.pull && t >= o.pull[0] && t <= o.pull[1] + 0.6) ang = Math.sin((t - o.pull[0]) * Math.PI * 2 * 0.5) * 6;
    const head: [number, number] = [540 + ang * 8, 560];
    const R = (k: number) => clamp01((rp - k / 3) * 3);
    const team = (cx: number, cy: number, col: string, n: number, s: number, lean: number, key: string) =>
      Array.from({length: n}).map((_, i) => {
        const x = cx + (i - (n - 1) / 2) * 56 * s;
        const y = cy + (i % 2) * 18 * s;
        return (
          <g key={key + i} transform={`translate(${x} ${y}) scale(${s * tm}) rotate(${lean})`}>
            <circle cx={0} cy={-80} r={16} fill={['#8A5A3C', '#B97A4E', '#E0B08A', '#6E4630'][i % 4]} />
            <path d="M-14 -64 H14 L16 -20 H-16 Z" fill={col} />
            <rect x={-12} y={-20} width={9} height={36} fill="#3A3A48" />
            <rect x={3} y={-20} width={9} height={36} fill="#3A3A48" />
          </g>
        );
      });
    const rope = (x: number, y: number, col: string, k: number) => {
      const p = R(k);
      if (p <= 0) return null;
      return <line x1={head[0]} y1={head[1]} x2={head[0] + (x - head[0]) * p} y2={head[1] + (y - head[1]) * p} stroke={col} strokeWidth={12} strokeLinecap="round" />;
    };
    return (
      <g>
        {team(540, 360, '#D7362B', 6, 0.55, 0, 'b')}
        {rope(540, 330, '#D7362B', 0)}
        <g transform={`translate(338 404) scale(1.35) rotate(${ang} ${ang > 0 ? 262 : 38} 590)`}>
          <MoaiFront tone="concrete" />
        </g>
        {rope(150, 1000, '#2F7FE0', 1)}
        {rope(930, 1000, '#F5C518', 2)}
        {team(150, 1060, '#2F7FE0', 6, 0.9, ang < 0 ? -10 : -4, 'l')}
        {team(930, 1060, '#F5C518', 6, 0.9, ang > 0 ? 10 : 4, 'r')}
      </g>
    );
  },
};

/** A zig-zag trail of footprints that appears behind the walker. opts: run [from, to]. */
const Footprints: Draw = {
  vb: [600, 700],
  draw: ({t, o}) => {
    const p = lin(t, o.run, 1);
    const n = 8;
    return (
      <g>
        {Array.from({length: n}).map((_, i) => {
          if (i / n > p) return null;
          const k = n - 1 - i;
          const x = 300 + (k % 2 ? -80 : 80) * (1 - k * 0.08);
          const y = 680 - k * 82;
          const s = 1 - k * 0.09;
          return <ellipse key={i} cx={x} cy={y} rx={70 * s} ry={22 * s} fill="#1F3A1A" opacity={0.55} />;
        })}
      </g>
    );
  },
};

/** A clock face whose hand sweeps. opts: sweep [from, to], turn (fraction of a full turn, default 0.67). */
const Clock: Draw = {
  vb: [300, 300],
  draw: ({t, o}) => {
    const p = prog(t, o.sweep, 0);
    const a = p * 360 * (o.turn ?? 0.67);
    const r = (a * Math.PI) / 180;
    const ex = 150 + Math.sin(r) * 120;
    const ey = 150 - Math.cos(r) * 120;
    const large = a > 180 ? 1 : 0;
    return (
      <g>
        <circle cx={150} cy={150} r={140} fill="#F4EFE3" stroke="#1E1E1E" strokeWidth={10} />
        {a > 0.5 ? <path d={`M150 150 L150 30 A120 120 0 ${large} 1 ${ex} ${ey} Z`} fill="#F5D531" opacity={0.7} /> : null}
        {Array.from({length: 12}).map((_, i) => (
          <line key={i} x1={150} y1={22} x2={150} y2={42} stroke="#1E1E1E" strokeWidth={6} transform={`rotate(${i * 30} 150 150)`} />
        ))}
        <line x1={150} y1={150} x2={ex} y2={ey} stroke="#D7362B" strokeWidth={10} strokeLinecap="round" />
        <circle cx={150} cy={150} r={12} fill="#1E1E1E" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the oral tradition
/** A campfire whose smoke draws a little statue walking down from the quarry. opts: smoke [from, to]. */
const Campfire: Draw = {
  vb: [700, 1100],
  draw: ({t, o}) => {
    const sp = lin(t, o.smoke, 0);
    const fl = (i: number) => 1 + Math.sin(t * 9 + i * 2) * 0.12;
    return (
      <g>
        <defs>
          <radialGradient id="fireglow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFB347" stopOpacity="0.75" />
            <stop offset="1" stopColor="#FF7A1A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={350} cy={940} r={340} fill="url(#fireglow)" />
        {Array.from({length: 7}).map((_, i) => {
          const k = ((t * 0.25 + i / 7) % 1);
          return (
            <circle key={i} cx={350 + Math.sin(k * 6 + i) * 40 * k} cy={880 - k * 520} r={30 + k * 70} fill="#E8DCCF" opacity={0.18 * (1 - k)} />
          );
        })}
        {sp > 0 ? (
          <g opacity={Math.min(1, sp * 4) * (sp > 0.95 ? (1 - sp) * 20 : 1)}>
            <path d="M120 300 Q250 180 420 260 Q520 300 600 280" stroke="#E8DCCF" strokeWidth={14} fill="none" opacity={0.45} />
            <g transform={`translate(${170 + sp * 300} ${150 + sp * 140}) scale(0.32) rotate(${Math.sin(sp * 20) * 8} 150 590)`} opacity={0.85}>
              <MoaiFront tone="concrete" />
            </g>
          </g>
        ) : null}
        <path d="M230 1000 L470 960 M240 960 L460 1004" stroke="#5E3A1A" strokeWidth={30} strokeLinecap="round" />
        {[[-1, '#FF7A1A', 150], [1, '#FFB347', 120], [0, '#FFE08A', 80]].map(([dx, c, h], i) => (
          <path key={i} d={`M${300 + (dx as number) * 20} 980 Q${330 + (dx as number) * 30} ${980 - (h as number) * fl(i)} ${350 + (dx as number) * 10} ${980 - (h as number) * 1.6 * fl(i)} Q${380 + (dx as number) * 30} ${980 - (h as number) * fl(i)} ${400 + (dx as number) * 20} 980 Z`} fill={c as string} />
        ))}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the debate
/** A real moai's outline with the concrete copy's outline over it; red marks where they differ. opts: copy (s), gaps (s). */
const Outline: Draw = {
  vb: [320, 640],
  draw: ({t, o}) => {
    const cp = o.copy != null ? clamp01((t - o.copy) / 0.5) : 1;
    const gp = o.gaps != null ? clamp01((t - o.gaps) / 0.4) : 0;
    const blink = gp > 0 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 4)) : 0;
    return (
      <g>
        <g transform="translate(10 10)"><MoaiFront tone="tuff" /></g>
        <path d="M30 600 Q20 470 44 360 L58 360 L54 150 Q58 70 150 64 Q252 70 256 150 L252 360 L276 360 Q300 470 290 600 Z"
          fill="none" stroke="#41C8F5" strokeWidth={8} strokeDasharray="22 14" opacity={cp} />
        {[[160, 46], [50, 250], [270, 250], [160, 610]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={26} fill="none" stroke="#D7362B" strokeWidth={8} opacity={blink} />
        ))}
      </g>
    );
  },
};

Object.assign(FIGS, {
  moai: Moai, scenery: Scenery, pacificglobe: PacificGlobe, pacificmap: PacificMap, islandmap: IslandMap,
  roadmap: RoadMap, quarry: Quarry, haul: Haul, dshape: DShape, protractor: Protractor, ghostwalker: GhostWalker,
  roadslice: RoadSlice, testrig: TestRig, footprints: Footprints, clock: Clock, campfire: Campfire, outline: Outline,
});

export const MOAI_FIGS = true;
