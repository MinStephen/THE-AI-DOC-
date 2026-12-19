// Paper cut-outs for "The Tomb No One Opens": a globe turned to China, the tomb mound (with a cutaway
// to the chamber, its silver glow, cracks, mercury wisps, soil cores and a time-lapse of it being
// built), a generic emperor silhouette, bamboo slips, Sima Qian's account of the chamber, terracotta
// soldiers (clay or painted, with the paint curling and flaking), the clay army rising, the farmers'
// well, a soil gauge, the laser truck and beam, a two-bar chart and a factory chimney.
// Stylised, drawn in code, not traced from photos. People are generic; no likeness of a real person.
// Import once (side effect): it adds its figures to FIGS. Opts with [from, to] animate between film seconds.
// Silver is only ever mercury.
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
const pop = (t: number, at?: number, d = 0.3) => (at == null ? 1 : clamp01((t - at) / d));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const HG = ['#7F8B96', '#F6FAFD', '#A3AFBA'];
const HgGrad: React.FC<{id: string}> = ({id}) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stopColor={HG[0]} />
    <stop offset="0.5" stopColor={HG[1]} />
    <stop offset="1" stopColor={HG[2]} />
  </linearGradient>
);

/** Silver rivers that shimmer (moving highlight) and can pour in (draw). */
const Rivers: React.FC<{x: number; y: number; w: number; h: number; t: number; draw?: number; n?: number; sw?: number; id: string}> = ({x, y, w, h, t, draw = 1, n = 4, sw = 16, id}) => (
  <g>
    <defs><HgGrad id={id} /></defs>
    {Array.from({length: n}).map((_, k) => {
      const yy = y + (h * (k + 0.5)) / n;
      const amp = h / n / 3;
      const d = `M${x} ${yy} q${w / 8} ${-amp} ${w / 4} 0 t${w / 4} 0 t${w / 4} 0 t${w / 4} 0`;
      return (
        <g key={k}>
          <path d={d} stroke={`url(#${id})`} strokeWidth={sw} fill="none" strokeLinecap="round" pathLength={1}
            strokeDasharray={`${draw} 1`} />
          <path d={d} stroke="#FFFFFF" strokeWidth={sw * 0.3} fill="none" strokeLinecap="round" pathLength={1} opacity={0.8 * draw}
            strokeDasharray="0.06 0.3" strokeDashoffset={-t * 0.25 - k * 0.1} />
        </g>
      );
    })}
  </g>
);

// ------------------------------------------------------------------ globe
/** A paper globe turned to China; a pulse ring marks the tomb. opts: pulse (s). */
const ChinaGlobe: Draw = {
  vb: [900, 900],
  draw: ({t, o}) => {
    const pp = o.pulse != null ? Math.max(0, t - o.pulse) : 0;
    return (
      <g>
        <defs>
          <radialGradient id="cg-sea" cx="0.38" cy="0.32" r="0.75">
            <stop offset="0" stopColor="#5BC0EB" />
            <stop offset="0.7" stopColor="#1F6FA8" />
            <stop offset="1" stopColor="#0F3E66" />
          </radialGradient>
        </defs>
        <circle cx={450} cy={450} r={420} fill="url(#cg-sea)" />
        {/* Asia, Europe's edge, India, the islands: rough paper blobs */}
        <path d="M120 250 Q210 150 360 140 Q520 120 660 170 Q770 210 800 300 Q760 360 700 380 Q690 450 640 500 Q600 560 560 520 Q520 470 470 500 Q430 560 400 600 Q370 540 330 470 Q260 430 200 420 Q140 380 120 250 Z" fill="#8FC46A" stroke="#F4EFE3" strokeWidth={8} strokeLinejoin="round" />
        <path d="M400 600 Q380 660 420 720 Q450 650 430 600 Z" fill="#8FC46A" stroke="#F4EFE3" strokeWidth={6} />
        <path d="M700 420 Q740 440 735 500 Q700 480 700 420 Z M610 610 Q680 600 720 640 Q660 660 610 610 Z" fill="#8FC46A" stroke="#F4EFE3" strokeWidth={6} />
        {/* China, a little warmer */}
        <path d="M430 300 Q520 250 620 280 Q680 320 660 400 Q630 470 560 480 Q500 470 470 430 Q420 380 430 300 Z" fill="#B7D77A" />
        <circle cx={560} cy={380} r={14} fill="#D7362B" />
        {pp > 0 ? <circle cx={560} cy={380} r={14 + (pp % 1.2) * 70} fill="none" stroke="#D7362B" strokeWidth={6} opacity={1 - (pp % 1.2) / 1.2} /> : null}
        <ellipse cx={300} cy={250} rx={170} ry={90} fill="#FFFFFF" opacity={0.12} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the tomb mound
/**
 * The mound in a 1080 x 1100 box: the ground line at y 560, the hill above, the earth below.
 * opts: cut [from, to] (the earth slices open to the chamber), rivers (s, start of shimmer), ghost (emperor
 * shape in the chamber, 0..1), hazard (s), cracks (s), wisps [from, to], cores [from, to], hot (s, silver
 * glow over the tomb), grow [from, to] (time-lapse build), mode ('dusk' | 'day' | 'night' colours).
 */
const Mound: Draw = {
  vb: [1080, 1100],
  draw: ({t, o}) => {
    const mode = o.mode ?? 'day';
    const C: Record<string, string[]> = {
      dusk: ['#6E8A4E', '#4E6B36', '#2E4422', '#24351B'],
      day: ['#9CCB70', '#74AC4A', '#4E8432', '#3E6E26'],
      night: ['#3E5A48', '#2C4436', '#1C2E24', '#14221A'],
    };
    const [L, M, D, K] = C[mode] ?? C.day;
    const g = prog(t, o.grow, 1);
    const top = 560 - 310 * g;
    const tw = 210 + (1 - g) * 190;
    const cut = prog(t, o.cut, o.cut ? 0 : 0);
    const id = `md-${mode}`;
    return (
      <g>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={L} />
            <stop offset="0.55" stopColor={M} />
            <stop offset="1" stopColor={D} />
          </linearGradient>
          <linearGradient id={`${id}-earth`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6A4A2E" />
            <stop offset="1" stopColor="#1A120B" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#E8F4FF" stopOpacity="0.95" />
            <stop offset="1" stopColor="#BFE0FF" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-cut`}>
            <rect x={-20} y={560} width={1120} height={560 * cut} />
          </clipPath>
        </defs>
        {/* the earth cutaway */}
        {cut > 0 ? (
          <g clipPath={`url(#${id}-cut)`}>
            <rect x={-20} y={560} width={1120} height={560} fill={`url(#${id}-earth)`} />
            {Array.from({length: 5}).map((_, i) => (
              <path key={i} d={`M-20 ${620 + i * 90} Q300 ${600 + i * 90} 540 ${625 + i * 90} T1100 ${615 + i * 90}`} stroke="#3A2818" strokeWidth={6} fill="none" opacity={0.5} />
            ))}
            <rect x={230} y={720} width={620} height={300} rx={14} fill="#0B0806" stroke="#8A6A3A" strokeWidth={10} />
            <ellipse cx={540} cy={870} rx={420} ry={190} fill={`url(#${id}-glow)`} opacity={0.5 + 0.12 * Math.sin(t * 2)} />
            <Rivers x={270} y={760} w={540} h={230} t={o.rivers != null ? Math.max(0, t - o.rivers) : 0} id={`${id}-hg`} n={4} sw={18} />
            {o.ghost ? (
              <g opacity={o.ghost * (0.6 + 0.4 * Math.sin(t * 1.5))} transform="translate(540 1010) scale(0.42)">
                <EmperorShape fill="#0A0A10" />
              </g>
            ) : null}
          </g>
        ) : null}
        {/* the hill */}
        <ellipse cx={540} cy={566} rx={560} ry={22} fill="#000" opacity={0.25} />
        <path d={`M30 560 L${540 - tw} ${top} L${540 + tw} ${top} L1050 560 Z`} fill={`url(#${id})`} />
        <path d={`M${540 + tw} ${top} L1050 560 L820 560 Z`} fill="#000" opacity={0.16} />
        {g < 1
          ? Array.from({length: 6}).map((_, i) => (
              <path key={i} d={`M${80 + i * 20} ${560 - (i + 1) * 50 * g} H${1000 - i * 20}`} stroke={K} strokeWidth={5} opacity={0.5} />
            ))
          : null}
        {g >= 0.98
          ? [[230, 470], [330, 390], [420, 320], [650, 320], [760, 400], [860, 480], [520, 300], [300, 500], [800, 520]].map(([x, y], i) => (
              <g key={i}>
                <ellipse cx={x} cy={y + 14} rx={22} ry={6} fill="#000" opacity={0.2} />
                <circle cx={x} cy={y} r={20 + (i % 3) * 4} fill={K} />
                <circle cx={x - 6} cy={y - 6} r={8} fill={M} opacity={0.6} />
              </g>
            ))
          : null}
        {/* time-lapse workers carrying earth up the slopes */}
        {o.grow && g < 1
          ? Array.from({length: 14}).map((_, i) => {
              const ph = (t * 0.6 + rnd(i)) % 1;
              const side = i % 2 ? 1 : -1;
              const x = 540 + side * (520 - ph * (520 - tw));
              const y = 560 - ph * (560 - top);
              return <circle key={i} cx={x} cy={y - 10} r={9} fill="#3A2A1A" />;
            })
          : null}
        {/* cracks */}
        {o.cracks != null && t >= o.cracks ? (
          <g stroke="#1E140C" strokeWidth={7} fill="none" strokeLinecap="round" opacity={pop(t, o.cracks, 0.5)}>
            <path d="M470 252 l18 60 l-24 50 l22 70" />
            <path d="M610 252 l-10 50 l20 46" />
            <path d="M560 252 l6 34" />
          </g>
        ) : null}
        {/* silver glow over the tomb */}
        {o.hot != null && t >= o.hot ? (
          <ellipse cx={540} cy={330} rx={300} ry={120} fill={`url(#${id}-glow)`} opacity={0.75 * pop(t, o.hot, 0.6) * (0.75 + 0.25 * Math.sin(t * 3))} />
        ) : null}
        {/* mercury wisps rising through the cracks */}
        {o.wisps
          ? [470, 520, 580, 620].map((x, i) => {
              const a = lin(t, o.wisps, 0);
              if (a <= 0) return null;
              const ph = (t * 0.5 + i * 0.27) % 1;
              return (
                <path key={i} d={`M${x} ${250} q-30 -60 0 -120 t0 -120`} transform={`translate(0 ${-ph * 60})`} stroke="#E4EEF6" strokeWidth={14}
                  fill="none" strokeLinecap="round" opacity={a * 0.8 * (1 - ph)} />
              );
            })
          : null}
        {/* soil cores with red pins */}
        {o.cores
          ? [300, 400, 490, 590, 680, 780].map((x, i) => {
              const p = clamp01(lin(t, o.cores, 0) * 7 - i);
              if (p <= 0) return null;
              const y0 = x > 380 && x < 700 ? 255 : 560 - ((x < 540 ? x - 30 : 1050 - x) / (540 - tw - 30)) * 310;
              const hot = x > 380 && x < 700;
              return (
                <g key={i}>
                  <rect x={x - 9} y={y0 - 120 + p * 120} width={18} height={150} fill="#E8E2D4" stroke="#1E1E1E" strokeWidth={4} />
                  <circle cx={x} cy={y0 - 128 + p * 120} r={16} fill={hot ? '#EAF3FA' : '#D7362B'} stroke={hot ? '#7F8B96' : 'none'} strokeWidth={4} />
                </g>
              );
            })
          : null}
        {/* hazard badge */}
        {o.hazard != null && t >= o.hazard ? (
          <g transform={`translate(800 160) scale(${0.4 + 0.6 * Easing.out(Easing.back(2))(pop(t, o.hazard, 0.35))})`}>
            <path d="M0 -90 L95 75 L-95 75 Z" fill="#F5C518" stroke="#1E1E1E" strokeWidth={10} strokeLinejoin="round" />
            <text x={0} y={52} textAnchor="middle" fontFamily={FONTS.label} fontSize={74} fill="#1E1E1E">Hg</text>
          </g>
        ) : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the emperor (generic silhouette)
const EmperorShape: React.FC<{fill?: string; rim?: string}> = ({fill = '#141018', rim}) => (
  <g>
    {/* robe with wide sleeves */}
    <path d="M40 600 Q60 380 120 330 L280 330 Q340 380 360 600 Z" fill={fill} />
    <path d="M120 340 Q40 420 30 520 L100 520 Q120 430 150 380 Z M280 340 Q360 420 370 520 L300 520 Q280 430 250 380 Z" fill={fill} />
    {/* head */}
    <circle cx={200} cy={265} r={62} fill={fill} />
    {/* the flat crown board with bead tassels */}
    <rect x={110} y={170} width={180} height={22} rx={4} fill={fill} />
    <rect x={185} y={190} width={30} height={20} fill={fill} />
    {Array.from({length: 9}).map((_, i) => (
      <g key={i}>
        <line x1={120 + i * 20} y1={192} x2={120 + i * 20} y2={240} stroke="#F5C451" strokeWidth={4} />
        <circle cx={120 + i * 20} cy={242} r={5} fill="#F5C451" />
      </g>
    ))}
    {rim ? <path d="M120 330 Q60 380 40 600" stroke={rim} strokeWidth={8} fill="none" opacity={0.8} /> : null}
  </g>
);
/** A generic paper emperor in silhouette, 400 x 620. opts: rim (colour of a rim light). */
const Emperor: Draw = {vb: [400, 620], draw: ({o}) => <EmperorShape rim={o.rim} fill={o.fill} />};

// ------------------------------------------------------------------ bamboo slips
/** Bamboo slips unrolling, with brush marks appearing (abstract marks, not real text). opts: unroll [from, to], write [from, to]. */
const Bamboo: Draw = {
  vb: [700, 460],
  draw: ({t, o}) => {
    const u = prog(t, o.unroll, 1);
    const wr = lin(t, o.write, 1);
    const n = 14;
    const shown = Math.max(1, Math.round(n * u));
    return (
      <g>
        <rect x={20} y={150} width={660} height={14} fill="#7A5A30" opacity={0.6 * u} />
        <rect x={20} y={330} width={660} height={14} fill="#7A5A30" opacity={0.6 * u} />
        {Array.from({length: shown}).map((_, i) => {
          const x = 660 - i * 46;
          return (
            <g key={i}>
              <rect x={x - 18} y={40} width={38} height={380} rx={8} fill={i % 2 ? '#E8D49A' : '#F0DDA6'} stroke="#B8954E" strokeWidth={4} />
              {Array.from({length: 7}).map((_, j) => {
                const k = (i * 7 + j) / (n * 7);
                if (k > wr) return null;
                return <path key={j} d={`M${x - 8} ${70 + j * 48} l${10 + rnd(i * 9 + j) * 8} ${6 + rnd(j + i) * 10} M${x + 2} ${62 + j * 48} v${18 + rnd(i + j * 3) * 10}`} stroke="#1E1E1E" strokeWidth={6} strokeLinecap="round" />;
              })}
            </g>
          );
        })}
        {u < 1 ? <rect x={660 - shown * 46 - 30} y={30} width={46} height={400} rx={22} fill="#C9A866" stroke="#8A6A3A" strokeWidth={4} /> : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ Sima Qian's account
/** The chamber as the historian described it, 1000 x 1200: stars on the ceiling, crossbows aimed at the door, mercury rivers on a map. opts: stars, bows (s), rivers [from, to]. */
const Palace: Draw = {
  vb: [1000, 1200],
  draw: ({t, o}) => {
    const st = pop(t, o.stars, 0.8);
    const bw = prog(t, o.bows ? [o.bows, o.bows + 0.6] : undefined, 1);
    const rv = prog(t, o.rivers, 1);
    return (
      <g>
        <rect x={0} y={0} width={1000} height={1200} rx={20} fill="#1A120B" stroke="#8A6A3A" strokeWidth={18} />
        {/* the ceiling: the heavens */}
        <rect x={30} y={30} width={940} height={330} fill="#121738" />
        {Array.from({length: 46}).map((_, i) => {
          const on = st * (i / 46 < st ? 1 : 0);
          return <circle key={i} cx={60 + rnd(i) * 880} cy={60 + rnd(i + 50) * 270} r={5 + rnd(i + 9) * 7} fill="#FFE27A"
            opacity={on * (0.5 + 0.5 * Math.abs(Math.sin(t * (1 + rnd(i + 2)) + i)))} />;
        })}
        {st > 0 ? <path d="M180 140 L300 110 L380 170 L520 150 M640 90 L720 160 L840 130" stroke="#FFE27A" strokeWidth={3} opacity={0.5 * st} fill="none" /> : null}
        {/* the walls, the door */}
        <rect x={30} y={360} width={940} height={810} fill="#2A1C12" />
        <rect x={440} y={430} width={120} height={230} fill="#050302" stroke="#B8954E" strokeWidth={8} />
        {/* crossbows on each wall swing to aim at the door */}
        {[[-1, 160], [1, 840]].map(([s, x], i) => (
          <g key={i} transform={`translate(${x} 520) rotate(${s * (90 - 60 * bw)})`}>
            <rect x={-12} y={-80} width={24} height={160} fill="#6A4424" />
            <path d="M-80 -40 Q0 -100 80 -40" stroke="#2A1810" strokeWidth={14} fill="none" />
            <path d="M0 -80 V-150" stroke="#D7362B" strokeWidth={8} />
            <path d="M-14 -140 L0 -170 L14 -140 Z" fill="#D7362B" />
          </g>
        ))}
        {/* the floor: a map of the empire with its rivers and the sea */}
        <path d="M70 760 Q300 700 560 730 Q800 720 930 780 L930 1130 L70 1130 Z" fill="#6E8A5A" />
        <path d="M800 760 Q900 760 930 790 L930 1130 L760 1130 Q720 960 800 760 Z" fill="#1F6FA8" opacity={0.6} />
        <Rivers x={90} y={800} w={760} h={300} t={t} draw={rv} n={3} sw={26} id="pal-hg" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ terracotta soldiers
const SoldierShape: React.FC<{paint?: number; curl?: number}> = ({paint = 0, curl = 0}) => {
  const clay = ['#D99A6C', '#B7764C', '#7E4E30'];
  return (
    <g>
      <defs>
        <linearGradient id="sd-clay" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={clay[0]} />
          <stop offset="0.55" stopColor={clay[1]} />
          <stop offset="1" stopColor={clay[2]} />
        </linearGradient>
      </defs>
      <ellipse cx={150} cy={630} rx={110} ry={14} fill="#000" opacity={0.25} />
      {/* base plinth and legs */}
      <rect x={60} y={600} width={180} height={30} rx={6} fill="#8E5A38" />
      <rect x={92} y={440} width={48} height={165} fill="url(#sd-clay)" />
      <rect x={160} y={440} width={48} height={165} fill="url(#sd-clay)" />
      {/* armoured tunic */}
      <path d="M70 220 L230 220 L250 460 L50 460 Z" fill="url(#sd-clay)" />
      {Array.from({length: 7}).map((_, k) => (
        <g key={k}>
          <path d={`M${66 - k * 2} ${250 + k * 30} H${234 + k * 2}`} stroke="#6A3E24" strokeWidth={5} opacity={0.7} />
          {Array.from({length: 6}).map((__, j) => <circle key={j} cx={85 + j * 26 + (k % 2) * 13} cy={262 + k * 30} r={4} fill="#6A3E24" opacity={0.7} />)}
        </g>
      ))}
      {/* arms */}
      <path d="M70 230 Q30 280 40 400 L76 400 Q72 300 96 250 Z" fill="url(#sd-clay)" />
      <path d="M230 230 Q270 280 260 400 L224 400 Q228 300 204 250 Z" fill="url(#sd-clay)" />
      <ellipse cx={58} cy={410} rx={20} ry={16} fill={clay[1]} />
      <ellipse cx={242} cy={410} rx={20} ry={16} fill={clay[2]} />
      {/* head, topknot, face */}
      <rect x={128} y={180} width={44} height={46} fill={clay[1]} />
      <ellipse cx={150} cy={140} rx={52} ry={60} fill="url(#sd-clay)" />
      <ellipse cx={176} cy={74} rx={26} ry={22} fill="#6A3E24" />
      <path d="M100 116 Q150 96 200 116" stroke="#5A3420" strokeWidth={7} fill="none" />
      <path d="M124 140 h16 M162 140 h16" stroke="#3A2214" strokeWidth={6} strokeLinecap="round" />
      <path d="M150 144 v20 M136 178 Q150 186 164 178" stroke="#5A3420" strokeWidth={5} fill="none" />
      {/* the original paint, laid over the clay */}
      {paint > 0 ? (
        <g opacity={paint}>
          <path d="M70 220 L230 220 L250 460 L50 460 Z" fill="#C2352B" />
          {Array.from({length: 7}).map((_, k) => <path key={k} d={`M${66 - k * 2} ${250 + k * 30} H${234 + k * 2}`} stroke="#7A1A14" strokeWidth={5} />)}
          <path d="M70 230 Q30 280 40 400 L76 400 Q72 300 96 250 Z M230 230 Q270 280 260 400 L224 400 Q228 300 204 250 Z" fill="#3E8A4A" />
          <rect x={92} y={440} width={48} height={165} fill="#3A4A8A" />
          <rect x={160} y={440} width={48} height={165} fill="#3A4A8A" />
          <ellipse cx={150} cy={140} rx={52} ry={60} fill="#F0C9A0" />
          <rect x={128} y={180} width={44} height={46} fill="#E8BD92" />
          <ellipse cx={176} cy={74} rx={26} ry={22} fill="#1E1612" />
          <path d="M124 140 h16 M162 140 h16" stroke="#1E1612" strokeWidth={6} strokeLinecap="round" />
          <path d="M136 178 Q150 186 164 178" stroke="#A8402E" strokeWidth={5} fill="none" />
          {/* curling edges */}
          {curl > 0
            ? [[70, 230], [228, 300], [60, 430], [240, 440], [110, 120], [190, 160], [100, 520], [200, 560]].map(([x, y], i) => (
                <path key={i} d={`M${x} ${y} q${(i % 2 ? -1 : 1) * 30 * curl} ${-24 * curl} ${(i % 2 ? -1 : 1) * 10 * curl} ${-46 * curl}`}
                  stroke="#F4EFE3" strokeWidth={10 * curl} fill="none" strokeLinecap="round" opacity={0.9} />
              ))
            : null}
        </g>
      ) : null}
    </g>
  );
};
/** One terracotta soldier, 300 x 640, feet at (150, 630). opts: paint (bool), curl [from, to], flake [from, to]. */
const Soldier: Draw = {
  vb: [300, 640],
  draw: ({t, o}) => {
    const fl = o.flake ? lin(t, o.flake, 0) : 0;
    const paint = o.paint ? 1 - fl : 0;
    const curl = o.curl ? prog(t, o.curl, 0) : 0;
    return (
      <g>
        <SoldierShape paint={paint} curl={curl * (1 - fl)} />
        {/* chips of paint drifting away */}
        {o.paint && fl > 0
          ? Array.from({length: 40}).map((_, i) => {
              const st = rnd(i) * 0.7;
              const p = clamp01((fl - st) / 0.3);
              if (p <= 0 || p >= 1) return null;
              const x0 = 70 + rnd(i + 3) * 170;
              const y0 = 120 + rnd(i + 5) * 460;
              const col = ['#C2352B', '#3E8A4A', '#F0C9A0', '#3A4A8A'][i % 4];
              return <rect key={i} x={x0 + p * (80 + rnd(i + 8) * 160)} y={y0 + p * 140 * (rnd(i + 1) - 0.3)} width={18} height={12} fill={col}
                transform={`rotate(${p * 400 + i * 30} ${x0} ${y0})`} opacity={1 - p} />;
            })
          : null}
      </g>
    );
  },
};

/** Rows of clay soldiers rising out of a pit, 1080 x 900. opts: rise [from, to]. */
const Army: Draw = {
  vb: [1080, 900],
  draw: ({t, o}) => {
    const r = lin(t, o.rise, 1);
    const rows = [
      {y: 300, s: 0.2, n: 9},
      {y: 430, s: 0.27, n: 7},
      {y: 600, s: 0.36, n: 5},
      {y: 820, s: 0.48, n: 4},
    ];
    return (
      <g>
        <rect x={0} y={150} width={1080} height={750} fill="#A9804F" />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={0} y={330 + k * 150} width={1080} height={28} fill="#8A6438" opacity={0.6} />)}
        {rows.map((row, k) => {
          const p = Easing.out(Easing.back(1.4))(clamp01(r * 4 - k * 0.85));
          return Array.from({length: row.n}).map((_, i) => {
            const x = ((i + 0.5) * 1080) / row.n;
            const w = 300 * row.s;
            return (
              <g key={`${k}-${i}`} transform={`translate(${x - w / 2} ${row.y - 640 * row.s + (1 - p) * 640 * row.s}) scale(${row.s})`} opacity={p > 0 ? 1 : 0}>
                <SoldierShape />
              </g>
            );
          });
        })}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the farmers' well
/** A well being dug in a dusty field: a dirt pile, a spade striking, and a clay head showing. opts: dig [from, to], head (s). */
const Well: Draw = {
  vb: [600, 500],
  draw: ({t, o}) => {
    const digging = o.dig && t >= o.dig[0] && t <= o.dig[1];
    const a = digging ? Math.abs(Math.sin(t * 6)) : 0;
    const hp = pop(t, o.head, 0.4);
    return (
      <g>
        <ellipse cx={300} cy={330} rx={240} ry={70} fill="#C9A86E" />
        <ellipse cx={300} cy={330} rx={150} ry={42} fill="#3A2818" />
        {hp > 0 ? (
          <g transform={`translate(300 ${360 - 40 * hp})`}>
            <ellipse cx={0} cy={0} rx={46} ry={52} fill="#B7764C" />
            <ellipse cx={20} cy={-50} rx={22} ry={18} fill="#6A3E24" />
            <path d="M-20 -4 h14 M8 -4 h14" stroke="#3A2214" strokeWidth={6} strokeLinecap="round" />
          </g>
        ) : null}
        <ellipse cx={300} cy={330} rx={150} ry={42} fill="none" stroke="#7A5A30" strokeWidth={8} />
        <path d="M460 330 Q520 220 590 330 Z" fill="#B8915E" />
        <g transform={`rotate(${-30 + a * 40} 360 120)`}>
          <rect x={352} y={60} width={16} height={240} fill="#6A4424" />
          <path d="M340 290 L380 290 L372 350 L348 350 Z" fill="#8A8F96" stroke="#1E1E1E" strokeWidth={4} />
        </g>
        {o.head != null && t >= o.head && t < o.head + 0.5 ? (
          <g stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={1 - (t - o.head) * 2}>
            <path d="M250 260 l-30 -40 M300 250 v-50 M350 260 l30 -40" />
          </g>
        ) : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ measuring
/** A soil gauge, 500 x 380: the needle swings into the red. opts: swing [from, to]. */
const Gauge: Draw = {
  vb: [500, 380],
  draw: ({t, o}) => {
    const p = prog(t, o.swing, 1);
    const a = -80 + p * 140;
    const rad = (a * Math.PI) / 180;
    return (
      <g>
        <rect x={10} y={10} width={480} height={360} rx={30} fill="#F4EFE3" stroke="#1E1E1E" strokeWidth={10} />
        <path d="M70 300 A180 180 0 0 1 430 300" stroke="#9BC48A" strokeWidth={40} fill="none" />
        <path d="M340 140 A180 180 0 0 1 430 300" stroke="#D7362B" strokeWidth={40} fill="none" />
        <line x1={250} y1={300} x2={250 + Math.sin(rad) * 170} y2={300 - Math.cos(rad) * 170} stroke="#1E1E1E" strokeWidth={12} strokeLinecap="round" />
        <circle cx={250} cy={300} r={20} fill="#1E1E1E" />
        <text x={250} y={355} textAnchor="middle" fontFamily={FONTS.label} fontSize={34} fill="#1E1E1E">MERCURY</text>
      </g>
    );
  },
};

/** The laser truck at the left and its green beam sweeping over the hill, 1080 x 1100. opts: on (s), sweep [from, to]. */
const Lidar: Draw = {
  vb: [1080, 1100],
  draw: ({t, o}) => {
    const on = pop(t, o.on, 0.3);
    const sw = o.sweep ? lin(t, o.sweep, 0) : 0;
    const ang = -20 - 22 * Math.sin(sw * Math.PI * 2.2);
    return (
      <g>
        {on > 0 ? (
          <g transform={`rotate(${ang} 220 850)`} opacity={on}>
            <path d="M220 850 L1300 850" stroke="#5CFF7A" strokeWidth={46} opacity={0.18} />
            <path d="M220 850 L1300 850" stroke="#5CFF7A" strokeWidth={10} opacity={0.95} />
          </g>
        ) : null}
        <ellipse cx={170} cy={985} rx={170} ry={18} fill="#000" opacity={0.3} />
        <rect x={20} y={830} width={260} height={140} rx={10} fill="#ECECEC" stroke="#1E1E1E" strokeWidth={6} />
        <rect x={270} y={870} width={70} height={100} rx={8} fill="#D0D0D0" stroke="#1E1E1E" strokeWidth={6} />
        <rect x={284} y={884} width={40} height={36} fill="#8FC4E8" />
        <rect x={190} y={800} width={60} height={40} rx={6} fill="#5A5A64" />
        <circle cx={80} cy={975} r={30} fill="#1E1E1E" />
        <circle cx={290} cy={975} r={30} fill="#1E1E1E" />
        <text x={150} y={915} textAnchor="middle" fontFamily={FONTS.label} fontSize={34} fill="#2A6A3A">LIDAR</text>
      </g>
    );
  },
};

/** Two bars, 640 x 640: the air nearby (5–10) then above the mound (27, silver). opts: a (s), b (s). */
const Bars: Draw = {
  vb: [640, 640],
  draw: ({t, o}) => {
    const a = Easing.out(Easing.cubic)(pop(t, o.a, 0.6));
    const b = Easing.out(Easing.cubic)(pop(t, o.b, 0.9));
    const H = 440;
    return (
      <g>
        <defs><HgGrad id="bars-hg" /></defs>
        <rect x={0} y={0} width={640} height={640} rx={24} fill="#F4EFE3" />
        <line x1={60} y1={540} x2={600} y2={540} stroke="#1E1E1E" strokeWidth={8} />
        <rect x={110} y={540 - (H * 10) / 27 * a} width={150} height={(H * 10) / 27 * a} fill="#8FA3B5" />
        <rect x={380} y={540 - H * b} width={150} height={H * b} fill="url(#bars-hg)" stroke="#1E1E1E" strokeWidth={5} />
        <text x={185} y={520 - (H * 10) / 27 * a} textAnchor="middle" fontFamily={FONTS.label} fontSize={56} fill="#1E1E1E" opacity={a}>5–10</text>
        <text x={455} y={520 - H * b} textAnchor="middle" fontFamily={FONTS.label} fontSize={84} fill="#C9161D" opacity={b}>27</text>
        <text x={185} y={595} textAnchor="middle" fontFamily={FONTS.label} fontSize={34} fill="#1E1E1E">NEARBY</text>
        <text x={455} y={595} textAnchor="middle" fontFamily={FONTS.label} fontSize={34} fill="#1E1E1E">ABOVE MOUND</text>
        <text x={320} y={630} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={26} fill="#4A4A4A">ng of mercury per m³ of air</text>
      </g>
    );
  },
};

/** A little factory chimney puffing grey smoke, 320 x 460. */
const Factory: Draw = {
  vb: [320, 460],
  draw: ({t}) => (
    <g>
      <rect x={40} y={300} width={240} height={150} fill="#8A8A8A" />
      <path d="M40 300 l60 -40 v40 l60 -40 v40 l60 -40 v40" fill="#7A7A7A" />
      <rect x={200} y={150} width={50} height={170} fill="#6A6A6A" />
      {[0, 1, 2].map((i) => {
        const ph = (t * 0.5 + i / 3) % 1;
        return <circle key={i} cx={225 + ph * 60} cy={140 - ph * 130} r={26 + ph * 40} fill="#B8B8B8" opacity={0.9 * (1 - ph)} />;
      })}
    </g>
  ),
};

Object.assign(FIGS, {
  chinaglobe: ChinaGlobe, mound: Mound, emperor: Emperor, bamboo: Bamboo, palace: Palace, soldier: Soldier, army: Army,
  well: Well, gauge: Gauge, lidar: Lidar, bars: Bars, factory: Factory,
});

export const TOMB_FIGS = true;
