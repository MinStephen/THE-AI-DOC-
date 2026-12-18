// Antikythera paper cut-outs: the crusted bronze lump (with an X-ray view), gears, the sponge diver and
// boat, storm and waves, the wreck's statues and jars, a CT scanner, the inscribed plate, the 223-month
// spiral dial, an orrery, the front "cosmos" dial, the Moon-phase ball, the games dial, the assembled
// machine, the "one third survives" blueprint and a timeline. Drawn in a bronze palette, not copied
// from photos. The Greek letters are decorative, not the real inscriptions. People are generic cartoons.
// Import once (side effect): it adds its figures to FIGS. Opts with [from, to] animate between film seconds.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {FIGS} from './illo';
import {FONTS} from './theme';

type Opts = Record<string, any>;
type Draw = {vb: [number, number]; draw: (c: {t: number; o: Opts}) => React.ReactNode};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (t: number, r?: [number, number], dflt = 1) =>
  r ? Easing.inOut(Easing.cubic)(clamp01((t - r[0]) / Math.max(0.001, r[1] - r[0]))) : dflt;
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const BRONZE = '#B9813F';
export const BRONZE_D = '#7E5226';
export const BRONZE_L = '#E0AC62';
export const VERD = '#5F8F6C';
export const VERD_D = '#3E6A4F';
export const VERD_L = '#8DB596';
export const XRAY = '#7FE3FF';
export const SEA = '#1E5F86';

/** Path of a gear outline centred on 0,0. */
export const gearPath = (r: number, teeth: number, th = r * 0.14) => {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const q = [
      [a - step * 0.5, r - th],
      [a - step * 0.22, r - th],
      [a - step * 0.14, r],
      [a + step * 0.14, r],
      [a + step * 0.22, r - th],
    ];
    for (const [ang, rr] of q) pts.push(`${(Math.cos(ang) * rr).toFixed(1)},${(Math.sin(ang) * rr).toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
};

/** One gear drawn at cx, cy. xray: cyan line drawing instead of bronze. */
const GearG: React.FC<{cx: number; cy: number; r: number; teeth: number; ang: number; color?: string; xray?: boolean; spokes?: number; op?: number}> = ({
  cx, cy, r, teeth, ang, color = BRONZE, xray = false, spokes = 4, op = 1,
}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${ang})`} opacity={op}>
    <path d={gearPath(r, teeth)} fill={xray ? XRAY : color} fillOpacity={xray ? 0.18 : 1} stroke={xray ? XRAY : BRONZE_D} strokeWidth={xray ? 4 : 2.5} />
    <circle r={r * 0.72} fill={xray ? 'none' : BRONZE_D} fillOpacity={xray ? 0 : 0.35} stroke={xray ? XRAY : 'none'} strokeWidth={3} strokeOpacity={0.7} />
    {Array.from({length: spokes}).map((_, i) => (
      <rect key={i} x={-r * 0.07} y={-r * 0.7} width={r * 0.14} height={r * 0.7} fill={xray ? XRAY : color} fillOpacity={xray ? 0.7 : 1}
        transform={`rotate(${(360 / spokes) * i})`} />
    ))}
    <circle r={r * 0.16} fill={xray ? XRAY : BRONZE_D} />
  </g>
);

// ------------------------------------------------------------------ gear
/** opts: teeth (24), speed deg/s (25), color, xray, spokes, start (s the spin starts). */
const Gear: Draw = {
  vb: [200, 200],
  draw: ({t, o}) => {
    const ang = (o.rot0 ?? 0) + Math.max(0, t - (o.start ?? 0)) * (o.speed ?? 25);
    return <GearG cx={100} cy={100} r={92} teeth={o.teeth ?? 24} ang={ang} color={o.color} xray={o.xray} spokes={o.spokes ?? 4} />;
  },
};

// ------------------------------------------------------------------ the crusted lump
const LUMP = 'M40 150 C30 100 70 55 130 48 C180 20 250 30 300 60 C350 70 380 120 370 170 C385 215 350 262 290 268 C240 290 170 282 120 262 C60 255 25 205 40 150 Z';
/** opts: xray [from,to] (a scan line sweeps down and the crust turns see-through), peek (s: one gear tooth
 * glints through a crack), spin (deg/s of the hidden gears). */
const Lump: Draw = {
  vb: [400, 300],
  draw: ({t, o}) => {
    const p = prog(t, o.xray, 0);
    const peek = o.peek != null ? clamp01((t - o.peek) / 0.35) : 0;
    const spin = (o.spin ?? 30) * t;
    const scanY = 20 + p * 270;
    return (
      <g>
        {/* inside: dark, with glowing gears */}
        <path d={LUMP} fill="#0F2233" />
        <GearG cx={150} cy={140} r={78} teeth={30} ang={spin} xray />
        <GearG cx={262} cy={120} r={52} teeth={20} ang={-spin * 1.5} xray />
        <GearG cx={265} cy={210} r={40} teeth={16} ang={spin * 1.9} xray />
        <GearG cx={95} cy={215} r={30} teeth={12} ang={-spin * 2.4} xray />
        {/* the crust, fading as the scan passes */}
        <g opacity={1 - p * 0.9}>
          <path d={LUMP} fill={VERD} />
          <path d="M60 140 C80 100 120 80 170 78 C150 110 110 130 60 140 Z" fill={VERD_L} />
          <path d="M210 200 C250 180 310 190 350 175 C340 225 300 250 250 250 C230 235 215 220 210 200 Z" fill={VERD_D} />
          {Array.from({length: 26}).map((_, i) => (
            <circle key={i} cx={70 + rnd(i) * 270} cy={70 + rnd(i + 40) * 180} r={5 + rnd(i + 9) * 12} fill={i % 3 ? VERD_D : VERD_L} opacity={0.75} />
          ))}
          <path d="M120 110 L160 150 L150 190 L185 230" stroke="#2C4A38" strokeWidth={6} fill="none" strokeLinecap="round" />
          <path d="M240 70 L255 120 L300 140" stroke="#2C4A38" strokeWidth={5} fill="none" strokeLinecap="round" />
          {peek > 0 ? (
            <g opacity={peek}>
              <path d="M110 90 C150 70 240 80 280 120 C300 170 270 230 220 240 C160 250 110 220 100 170 Z" fill="#2C4A38" />
              <g transform={`translate(190 160) rotate(${t * 20})`}>
                <path d={gearPath(70, 22)} fill={BRONZE_L} stroke={BRONZE_D} strokeWidth={4} />
                <circle r={50} fill={BRONZE} />
                <circle r={18} fill={BRONZE_D} />
              </g>
              <circle cx={230} cy={110} r={12 + 10 * Math.abs(Math.sin(t * 6))} fill="#FFFFFF" opacity={0.9} />
            </g>
          ) : null}
        </g>
        {p > 0 && p < 1 ? (
          <g>
            <rect x={0} y={scanY - 4} width={400} height={8} fill={XRAY} />
            <rect x={0} y={scanY - 30} width={400} height={30} fill={XRAY} opacity={0.22} />
          </g>
        ) : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ layers: the exploded view
/** Three see-through plates of gears in isometric 3D. opts: split [from,to] (slide apart), join [from,to]
 * (stack back together), xray (cyan, default true), spin. */
const Layers: Draw = {
  vb: [600, 700],
  draw: ({t, o}) => {
    const s = prog(t, o.split, 0) * (1 - prog(t, o.join, 0));
    const xr = o.xray ?? true;
    const spin = (o.spin ?? 25) * t;
    const plate = (i: number) => {
      const y = 350 + (i - 1) * (40 + 190 * s);
      return (
        <g key={i} transform={`translate(300 ${y}) scale(1 0.5) rotate(45)`}>
          <rect x={-200} y={-200} width={400} height={400} rx={30} fill={xr ? '#0F2233' : BRONZE_D} fillOpacity={xr ? 0.55 : 0.9}
            stroke={xr ? XRAY : BRONZE_L} strokeWidth={5} />
          <GearG cx={-60} cy={-40} r={110} teeth={36} ang={spin * (i % 2 ? -1 : 1)} xray={xr} />
          <GearG cx={100} cy={90} r={70} teeth={22} ang={-spin * 1.6 * (i % 2 ? -1 : 1)} xray={xr} />
          <GearG cx={110} cy={-110} r={44} teeth={15} ang={spin * 2.4} xray={xr} />
        </g>
      );
    };
    return <g>{[2, 1, 0].map((i) => plate(i))}</g>;
  },
};

// ------------------------------------------------------------------ sponge diver
/** Generic sponge diver (copper helmet, canvas suit, air line up out of frame). opts: kick (arm swing). */
const Diver: Draw = {
  vb: [240, 420],
  draw: ({t}) => {
    const a = Math.sin(t * 2.2) * 10;
    return (
      <g>
        <path d="M120 40 C120 -200 140 -400 120 -900" stroke="#2B2B2B" strokeWidth={6} fill="none" />
        {/* legs + boots */}
        <rect x={78} y={250} width={36} height={130} rx={14} fill="#8A7C62" />
        <rect x={126} y={250} width={36} height={130} rx={14} fill="#8A7C62" />
        <rect x={68} y={372} width={56} height={34} rx={8} fill="#3A3A3A" />
        <rect x={118} y={372} width={56} height={34} rx={8} fill="#3A3A3A" />
        {/* arms */}
        <g transform={`rotate(${20 + a} 70 150)`}><rect x={52} y={140} width={34} height={120} rx={14} fill="#9C8D70" /><circle cx={69} cy={266} r={17} fill="#6B5A3E" /></g>
        <g transform={`rotate(${-20 - a} 170 150)`}><rect x={154} y={140} width={34} height={120} rx={14} fill="#9C8D70" /><circle cx={171} cy={266} r={17} fill="#6B5A3E" /></g>
        {/* suit + weights */}
        <path d="M66 140 Q120 118 174 140 L168 270 L72 270 Z" fill="#A89878" />
        <rect x={76} y={236} width={88} height={18} rx={4} fill="#4A4A4A" />
        {/* copper helmet */}
        <rect x={74} y={106} width={92} height={30} rx={8} fill="#A65E2E" />
        <circle cx={120} cy={70} r={58} fill="#C8783A" />
        <circle cx={120} cy={74} r={30} fill="#223F52" stroke="#E5B373" strokeWidth={8} />
        <circle cx={66} cy={74} r={12} fill="#223F52" stroke="#E5B373" strokeWidth={5} />
        <circle cx={174} cy={74} r={12} fill="#223F52" stroke="#E5B373" strokeWidth={5} />
        <path d="M100 58 Q110 50 122 54" stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.7} />
        {/* bubbles */}
        {[0, 1, 2].map((i) => {
          const k = ((t * 0.9 + i / 3) % 1);
          return <circle key={i} cx={150 + Math.sin(t * 3 + i) * 10} cy={20 - k * 260} r={6 + i * 3} fill="#CFF2FF" opacity={0.8 * (1 - k)} />;
        })}
      </g>
    );
  },
};

// ------------------------------------------------------------------ sponge boat
/** Small Greek sailing boat. opts: crew (2). */
const Caique: Draw = {
  vb: [520, 380],
  draw: ({o}) => (
    <g>
      <rect x={250} y={30} width={10} height={260} fill="#5A3B22" />
      <path d="M262 40 L262 270 L450 262 Z" fill="#F1E6CF" />
      <path d="M248 60 L248 262 L110 255 Z" fill="#E6D7B8" />
      {Array.from({length: o.crew ?? 2}).map((_, i) => (
        <g key={i} transform={`translate(${170 + i * 140} 250)`}>
          <rect x={-14} y={-10} width={28} height={42} rx={8} fill={['#3D5A80', '#8C3B2E', '#4B6B3A'][i % 3]} />
          <circle cx={0} cy={-24} r={15} fill="#B57A52" />
          <rect x={-16} y={-42} width={32} height={10} rx={4} fill="#2B2B2B" />
        </g>
      ))}
      <path d="M20 280 L500 280 L455 352 Q260 372 70 352 Z" fill="#2E4F7A" />
      <path d="M32 296 L488 296 L480 310 L40 310 Z" fill="#F4F1EA" />
      <path d="M500 280 L520 262 L512 290 Z" fill="#2E4F7A" />
    </g>
  ),
};

// ------------------------------------------------------------------ waves (layered paper sea)
/** opts: colors [back, mid, front], amp (40), speed (1). */
const Waves: Draw = {
  vb: [1200, 500],
  draw: ({t, o}) => {
    const cols = o.colors ?? ['#2C5878', '#3A6E93', '#4E86AD'];
    const amp = o.amp ?? 40;
    const sp = o.speed ?? 1;
    const band = (i: number) => {
      const y0 = 120 + i * 120;
      const ph = t * sp * (1.2 + i * 0.4) + i * 1.7;
      const pts: string[] = [];
      for (let x = -40; x <= 1240; x += 40) pts.push(`${x},${(y0 + Math.sin(x / 120 + ph) * amp * (1 - i * 0.15)).toFixed(1)}`);
      return <path key={i} d={`M${pts.join(' L')} L1240 520 L-40 520 Z`} fill={cols[i]} />;
    };
    return <g>{[0, 1, 2].map(band)}</g>;
  },
};

// ------------------------------------------------------------------ rain + lightning (screen-size overlay)
/** opts: flash [s...] (lightning flashes). */
const Rain: Draw = {
  vb: [1080, 1920],
  draw: ({t, o}) => {
    const fl = (o.flash ?? []).map((f: number) => (t >= f && t < f + 0.35 ? 1 - (t - f) / 0.35 : 0)).reduce((a: number, b: number) => Math.max(a, b), 0);
    return (
      <g>
        {Array.from({length: 70}).map((_, i) => {
          const x = rnd(i) * 1180 - 50;
          const y = ((rnd(i + 70) * 1920 + t * 1400) % 2000) - 80;
          return <line key={i} x1={x} y1={y} x2={x - 26} y2={y + 90} stroke="#DCEBF5" strokeWidth={4} opacity={0.45} />;
        })}
        {fl > 0 ? (
          <g>
            <rect x={0} y={0} width={1080} height={1920} fill="#FFFFFF" opacity={fl * 0.45} />
            <path d="M700 0 L640 260 L720 270 L610 560 L680 570 L560 820" stroke="#FFF7C2" strokeWidth={14} fill="none" opacity={fl} />
          </g>
        ) : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ rocky island
const Island: Draw = {
  vb: [700, 300],
  draw: () => (
    <g>
      <path d="M0 300 L40 210 L120 150 L200 160 L280 70 L360 110 L430 60 L520 140 L600 170 L700 300 Z" fill="#6E6A64" />
      <path d="M280 70 L360 110 L330 300 L250 300 Z" fill="#57534E" />
      <path d="M430 60 L520 140 L470 300 L400 300 Z" fill="#5C5853" />
      <path d="M120 150 L200 160 L170 220 L90 230 Z" fill="#7C8C5A" />
      <path d="M520 140 L600 170 L560 210 L500 190 Z" fill="#7C8C5A" />
    </g>
  ),
};

// ------------------------------------------------------------------ the wreck's treasure
const BronzeArm: Draw = {
  vb: [260, 420],
  draw: () => (
    <g>
      <path d="M90 420 L110 200 Q112 150 100 110 L150 100 Q160 150 158 210 L170 420 Z" fill={BRONZE} />
      <path d="M110 200 Q112 150 100 110 L120 106 Q130 160 128 210 L132 420 L90 420 Z" fill={BRONZE_D} opacity={0.5} />
      <path d="M96 112 C80 70 90 30 120 20 C150 14 170 40 166 70 L150 104 Z" fill={BRONZE} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={98 + i * 15} y={4 + (i % 2) * 6} width={13} height={40} rx={6} fill={BRONZE_L} />)}
      <circle cx={140} cy={300} r={18} fill={VERD} opacity={0.8} />
      <circle cx={112} cy={250} r={10} fill={VERD} opacity={0.8} />
    </g>
  ),
};
const MarbleHead: Draw = {
  vb: [260, 300],
  draw: () => (
    <g>
      <path d="M60 300 L80 230 L180 230 L200 300 Z" fill="#E7E2D6" />
      <ellipse cx={130} cy={140} rx={86} ry={104} fill="#F2EEE5" />
      <path d="M50 110 C60 40 110 20 150 30 C200 40 220 90 212 120 C190 90 160 70 130 72 C100 74 70 90 50 110 Z" fill="#DCD6C8" />
      <path d="M130 120 L118 175 L138 178" stroke="#BDB6A6" strokeWidth={6} fill="none" />
      <path d="M98 205 Q130 216 160 205" stroke="#BDB6A6" strokeWidth={6} fill="none" />
      <path d="M88 120 Q100 112 112 120" stroke="#BDB6A6" strokeWidth={6} fill="none" />
      <path d="M150 120 Q162 112 174 120" stroke="#BDB6A6" strokeWidth={6} fill="none" />
      <path d="M190 160 L215 180 L200 230 Z" fill="#CFC8B8" />
    </g>
  ),
};
const Amphora: Draw = {
  vb: [160, 360],
  draw: ({o}) => (
    <g transform={o.broken ? 'rotate(70 80 200)' : undefined}>
      <path d="M60 20 L100 20 L98 60 C150 90 150 220 110 300 L80 350 L50 300 C10 220 10 90 62 60 Z" fill={o.color ?? '#B8653A'} />
      <path d="M62 60 C30 40 24 90 40 110" stroke={o.color ?? '#B8653A'} strokeWidth={12} fill="none" />
      <path d="M98 60 C130 40 136 90 120 110" stroke={o.color ?? '#B8653A'} strokeWidth={12} fill="none" />
      <rect x={52} y={12} width={56} height={14} rx={5} fill="#8E4A28" />
      <path d="M40 150 L120 150" stroke="#8E4A28" strokeWidth={6} />
    </g>
  ),
};

// ------------------------------------------------------------------ map: Greece, Crete, Antikythera
/** opts: pinAt (s, the island lights up). */
const GreeceMap: Draw = {
  vb: [600, 700],
  draw: ({t, o}) => {
    const k = o.pinAt != null ? clamp01((t - o.pinAt) / 0.3) : 0;
    return (
      <g>
        <rect x={0} y={0} width={600} height={700} rx={18} fill="#9ED0E6" />
        {/* mainland + Peloponnese (generic outline) */}
        <path d="M60 0 L420 0 L430 80 L380 150 L410 200 L350 230 L300 210 L260 260 L220 250 L180 300 L150 280 L120 340 L170 380 L150 430 L110 440 L90 400 L60 430 L40 380 L20 300 L50 240 L30 160 Z" fill="#E9D7A6" />
        <path d="M120 340 L90 400 L110 440 L150 430 L170 380 Z" fill="#E0CB92" />
        {/* islands */}
        {[[480, 260, 22], [520, 340, 16], [440, 330, 14], [400, 400, 12], [470, 420, 18]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#E9D7A6" />
        ))}
        {/* Crete */}
        <path d="M180 600 C240 580 320 585 400 590 C460 592 520 600 560 620 C520 640 440 645 380 640 C300 650 230 640 180 630 Z" fill="#E9D7A6" />
        <text x={360} y={625} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={26} fill="#6B5A3E">CRETE</text>
        <text x={210} y={120} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={34} fill="#6B5A3E">GREECE</text>
        {/* Antikythera */}
        <ellipse cx={175} cy={540} rx={11} ry={8} fill="#E9D7A6" />
        {k > 0 ? <circle cx={175} cy={540} r={18 + 30 * k} fill="none" stroke="#D7362B" strokeWidth={6} opacity={1 - k * 0.6} /> : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ CT scanner
/** A big ring that turns around a fragment, with a scan beam. opts: on [from,to] (the beam sweeps). */
const CTScanner: Draw = {
  vb: [700, 700],
  draw: ({t, o}) => {
    const p = prog(t, o.on, 0);
    const ang = t * 60;
    return (
      <g>
        <circle cx={350} cy={350} r={330} fill="#E6E9EE" />
        <circle cx={350} cy={350} r={330} fill="none" stroke="#B7BDC7" strokeWidth={14} />
        <g transform={`rotate(${ang} 350 350)`}>
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={344} y={34} width={12} height={36} rx={4} fill="#8F98A6" transform={`rotate(${i * 30} 350 350)`} />
          ))}
          <rect x={320} y={28} width={60} height={46} rx={10} fill="#3E7CB1" />
        </g>
        <circle cx={350} cy={350} r={230} fill="#1C2B3A" />
        <g transform={`translate(${350 - 140} ${350 - 105}) scale(0.7)`}>
          <path d={LUMP} fill={VERD} opacity={1 - p * 0.6} />
          {p > 0 ? (
            <g opacity={p}>
              <GearG cx={150} cy={140} r={78} teeth={30} ang={t * 20} xray />
              <GearG cx={262} cy={120} r={52} teeth={20} ang={-t * 30} xray />
            </g>
          ) : null}
        </g>
        {p > 0 && p < 1 ? <rect x={130} y={130 + p * 440} width={440} height={8} fill={XRAY} /> : null}
        <circle cx={600} cy={120} r={14} fill={p > 0 ? '#3FD36B' : '#C9161D'} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ bronze plate with tiny letters
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
/** Decorative Greek-style letters writing themselves on a bronze plate. opts: write [from,to]. */
const Plate: Draw = {
  vb: [700, 520],
  draw: ({t, o}) => {
    const rows = 9;
    const per = 22;
    const total = rows * per;
    const shown = Math.floor(prog(t, o.write, 1) * total);
    return (
      <g>
        <path d="M20 40 L660 10 L690 470 L40 510 Z" fill={BRONZE} />
        <path d="M20 40 L660 10 L670 120 L30 150 Z" fill={BRONZE_L} opacity={0.35} />
        <path d="M500 380 C560 360 640 380 690 470 L560 480 Z" fill={VERD} opacity={0.8} />
        <path d="M20 40 L120 36 L90 130 L30 160 Z" fill={VERD_D} opacity={0.7} />
        {Array.from({length: rows}).map((_, r) => (
          <text key={r} x={70} y={90 + r * 46} fontFamily={FONTS.typewriter} fontSize={34} letterSpacing={5} fill="#3B2410"
            transform={`rotate(-2 70 ${90 + r * 46})`}>
            {Array.from({length: per}).map((_, c) => (r * per + c < shown ? GREEK[Math.floor(rnd(r * 31 + c) * 24)] : ' ')).join('')}
          </text>
        ))}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the 223-month spiral dial
const TURNS = 4;
const R0 = 70;
const R1 = 250;
const BAND = (R1 - R0) / (TURNS + 1);
const spiralR = (th: number) => R0 + (BAND * th) / (Math.PI * 2);
const spiralPt = (th: number, dr = 0): [number, number] => [300 + Math.cos(th - Math.PI / 2) * (spiralR(th) + dr), 300 + Math.sin(th - Math.PI / 2) * (spiralR(th) + dr)];
const spiralD = (upto: number, dr = 0) => {
  const pts: string[] = [];
  for (let th = 0; th <= upto + 0.001; th += 0.08) pts.push(spiralPt(Math.min(th, upto), dr).map((v) => v.toFixed(1)).join(','));
  return pts.length > 1 ? `M${pts.join(' L')}` : '';
};
/** Cells that carry an eclipse glyph (decorative pattern, roughly every 5 or 6 months like the real dial). */
const GLYPHS = Array.from({length: 223}).map((_, i) => i).filter((i) => i % 6 === 0 || i % 6 === 5 && i % 12 === 5);
/** opts: draw [from,to] (spiral draws out with its 223 ticks), run [from,to] (pointer travels the spiral),
 * glyphs (true: eclipse glyphs light up as the pointer passes). */
const Spiral: Draw = {
  vb: [600, 600],
  draw: ({t, o}) => {
    const d = prog(t, o.draw, 1);
    const full = Math.PI * 2 * TURNS;
    const upto = full * d;
    const nTicks = Math.floor(223 * d);
    const run = o.run ? prog(t, o.run, 0) : -1;
    const runTh = run >= 0 ? full * run : -1;
    return (
      <g>
        <circle cx={300} cy={300} r={290} fill={BRONZE} />
        <circle cx={300} cy={300} r={290} fill="none" stroke={BRONZE_D} strokeWidth={10} />
        <circle cx={300} cy={300} r={270} fill={BRONZE_L} opacity={0.25} />
        <path d={spiralD(upto)} stroke="#3B2410" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={spiralD(upto, BAND)} stroke="#3B2410" strokeWidth={5} fill="none" strokeLinecap="round" />
        {Array.from({length: nTicks}).map((_, i) => {
          const th = (i / 223) * full;
          const [x1, y1] = spiralPt(th);
          const [x2, y2] = spiralPt(th, BAND);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#3B2410" strokeWidth={1.6} opacity={0.75} />;
        })}
        {o.glyphs
          ? GLYPHS.map((i) => {
              const th = ((i + 0.5) / 223) * full;
              if (runTh < th) return null;
              const [x, y] = spiralPt(th, BAND / 2);
              return <circle key={i} cx={x} cy={y} r={7} fill={i % 12 === 5 ? '#FFD35A' : XRAY} stroke="#3B2410" strokeWidth={1.5} />;
            })
          : null}
        {runTh >= 0 ? (() => {
          const [x, y] = spiralPt(runTh, BAND / 2);
          return (
            <g>
              <line x1={300} y1={300} x2={x} y2={y} stroke="#2B1A0C" strokeWidth={9} strokeLinecap="round" />
              <circle cx={x} cy={y} r={14} fill="#FFFFFF" stroke="#2B1A0C" strokeWidth={4} />
            </g>
          );
        })() : null}
        <circle cx={300} cy={300} r={18} fill={BRONZE_D} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ orrery: Sun, Earth, Moon -> eclipse
/** opts: lapse [from,to] (months tick by, ending lined up), shadow (s the Moon's shadow falls on Earth). */
const Orrery: Draw = {
  vb: [700, 700],
  draw: ({t, o}) => {
    const s = prog(t, o.lapse, 1);
    // end state: Earth at the right (0 rad), Moon between Sun and Earth (pi rad around Earth)
    const ea = (1 - s) * Math.PI * 2 * 1.3;
    const ma = Math.PI + (1 - s) * Math.PI * 2 * 13;
    const ex = 350 + Math.cos(ea) * 240;
    const ey = 350 + Math.sin(ea) * 240;
    const mx = ex + Math.cos(ma) * 72;
    const my = ey + Math.sin(ma) * 72;
    const sh = o.shadow != null ? clamp01((t - o.shadow) / 0.4) : 0;
    return (
      <g>
        <circle cx={350} cy={350} r={240} fill="none" stroke="#F1E6CF" strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
        <circle cx={ex} cy={ey} r={72} fill="none" stroke="#F1E6CF" strokeWidth={2} strokeDasharray="6 8" opacity={0.5} />
        <circle cx={350} cy={350} r={78} fill="#FFC94D" />
        <circle cx={350} cy={350} r={100} fill="#FFC94D" opacity={0.25} />
        {sh > 0 ? <path d={`M${mx} ${my - 22} L${ex - 10} ${ey - 44} L${ex - 10} ${ey + 44} L${mx} ${my + 22} Z`} fill="#0B1020" opacity={0.55 * sh} /> : null}
        <circle cx={ex} cy={ey} r={44} fill="#2F7FC0" />
        <path d={`M${ex - 20} ${ey - 26} C${ex} ${ey - 36} ${ex + 24} ${ey - 20} ${ex + 18} ${ey} C${ex} ${ey + 4} ${ex - 26} ${ey - 4} ${ex - 20} ${ey - 26} Z`} fill="#7DBB63" />
        {sh > 0 ? <circle cx={ex - 22} cy={ey} r={14} fill="#0B1020" opacity={0.75 * sh} /> : null}
        <circle cx={mx} cy={my} r={20} fill="#D8D4CC" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the front "cosmos" dial
const PLANETS = [
  {c: '#B8B8B8', sp: 40}, {c: '#F2E3A6', sp: 26}, {c: '#D7362B', sp: 15}, {c: '#E0A050', sp: 8}, {c: '#D8C08C', sp: 5},
];
/** Bronze front dial: zodiac ring, Sun and Moon pointers, five planet rings. opts: lit [from,to] (rings light
 * up one by one), go (s the pointers start), speed (multiplier). */
const Cosmos: Draw = {
  vb: [700, 700],
  draw: ({t, o}) => {
    const lit = prog(t, o.lit, 1);
    const run = Math.max(0, t - (o.go ?? 0)) * (o.speed ?? 1);
    const rings = [300, 268, 236, 204, 172, 140, 108];
    return (
      <g>
        <circle cx={350} cy={350} r={340} fill={BRONZE_D} />
        <circle cx={350} cy={350} r={326} fill={BRONZE} />
        {/* zodiac ring */}
        {Array.from({length: 12}).map((_, i) => (
          <g key={i} transform={`rotate(${i * 30} 350 350)`}>
            <line x1={350} y1={24} x2={350} y2={56} stroke="#3B2410" strokeWidth={4} />
            <text x={350} y={50} transform="rotate(15 350 350)" textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={22} fill="#3B2410">{GREEK[i * 2]}</text>
          </g>
        ))}
        {rings.map((r, i) => (
          <circle key={i} cx={350} cy={350} r={r} fill="none" stroke={i / rings.length < lit ? '#FFE2A0' : '#5E3B1A'} strokeWidth={i / rings.length < lit ? 5 : 3} opacity={0.9} />
        ))}
        {PLANETS.map((p, i) => {
          if ((i + 1) / rings.length > lit + 0.01) return null;
          const a = (i * 70 + run * p.sp) * (Math.PI / 180);
          const r = rings[i + 1];
          return (
            <g key={i}>
              <line x1={350} y1={350} x2={350 + Math.cos(a) * r} y2={350 + Math.sin(a) * r} stroke="#3B2410" strokeWidth={3} opacity={0.5} />
              <circle cx={350 + Math.cos(a) * r} cy={350 + Math.sin(a) * r} r={16} fill={p.c} stroke="#2B1A0C" strokeWidth={3} />
            </g>
          );
        })}
        {/* Sun pointer (gold) and Moon pointer (with phase ball) */}
        {(() => {
          const sa = (run * 12 - 90) * (Math.PI / 180);
          const ma = (run * 60 + 40) * (Math.PI / 180);
          return (
            <g>
              <line x1={350} y1={350} x2={350 + Math.cos(sa) * 300} y2={350 + Math.sin(sa) * 300} stroke="#FFC94D" strokeWidth={10} strokeLinecap="round" />
              <circle cx={350 + Math.cos(sa) * 300} cy={350 + Math.sin(sa) * 300} r={24} fill="#FFC94D" stroke="#2B1A0C" strokeWidth={3} />
              <line x1={350} y1={350} x2={350 + Math.cos(ma) * 268} y2={350 + Math.sin(ma) * 268} stroke="#E6E6E6" strokeWidth={7} strokeLinecap="round" />
              <g transform={`translate(${350 + Math.cos(ma) * 268} ${350 + Math.sin(ma) * 268})`}>
                <circle r={20} fill="#1B1B1B" stroke="#2B1A0C" strokeWidth={3} />
                <path d={`M0 -20 A20 20 0 0 1 0 20 A${20 * Math.cos(run * 2)} 20 0 0 ${Math.cos(run * 2) > 0 ? 0 : 1} 0 -20 Z`} fill="#F4F1EA" />
              </g>
            </g>
          );
        })()}
        <circle cx={350} cy={350} r={40} fill="#FFC94D" />
        <circle cx={350} cy={350} r={16} fill={BRONZE_D} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the Moon-phase ball
/** Half-black, half-white ball turning through the phases. opts: speed (rad/s, 1.6). */
const MoonBall: Draw = {
  vb: [300, 300],
  draw: ({t, o}) => {
    const ph = 0.6 + t * (o.speed ?? 1.6);
    const c = Math.cos(ph);
    const waxing = Math.sin(ph) >= 0;
    const rx = Math.abs(c) * 130;
    // lit part: a half disc plus or minus an ellipse (terminator)
    const half = waxing ? 'M150 20 A130 130 0 0 1 150 280' : 'M150 20 A130 130 0 0 0 150 280';
    const term = `A${rx} 130 0 0 ${waxing ? (c > 0 ? 0 : 1) : (c > 0 ? 1 : 0)} 150 20`;
    return (
      <g>
        <circle cx={150} cy={150} r={140} fill={BRONZE_D} />
        <circle cx={150} cy={150} r={130} fill="#151515" />
        <path d={`${half} ${term} Z`} fill="#F4F1EA" />
        <circle cx={150} cy={150} r={130} fill="none" stroke={BRONZE} strokeWidth={8} />
        <path d="M80 70 Q100 52 124 56" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.45} strokeLinecap="round" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ the games dial
const GAMES = ['OLYMPIA', 'NEMEA', 'ISTHMIA', 'PYTHIA'];
/** Four-sector dial with a pointer that ticks round and stops on OLYMPIA. opts: tick [from,to], wreath (s). */
const Games: Draw = {
  vb: [500, 520],
  draw: ({t, o}) => {
    const p = prog(t, o.tick, 1);
    const steps = 7;
    const ang = 45 + (Math.floor(p * steps) - steps) * 90;
    const w = o.wreath != null ? clamp01((t - o.wreath) / 0.5) : 0;
    return (
      <g>
        {w > 0 ? (
          <g opacity={w}>
            {Array.from({length: 18}).map((_, i) => {
              const a = (-200 + i * 12) * (Math.PI / 180);
              const b = (20 - i * 12) * (Math.PI / 180);
              return (
                <g key={i}>
                  <ellipse cx={250 + Math.cos(a) * 240} cy={260 + Math.sin(a) * 240} rx={26} ry={11} fill="#5E8C3A" transform={`rotate(${(a * 180) / Math.PI + 60} ${250 + Math.cos(a) * 240} ${260 + Math.sin(a) * 240})`} />
                  <ellipse cx={250 + Math.cos(b) * 240} cy={260 + Math.sin(b) * 240} rx={26} ry={11} fill="#5E8C3A" transform={`rotate(${(b * 180) / Math.PI - 60} ${250 + Math.cos(b) * 240} ${260 + Math.sin(b) * 240})`} />
                </g>
              );
            })}
          </g>
        ) : null}
        <circle cx={250} cy={260} r={200} fill={BRONZE} stroke={BRONZE_D} strokeWidth={10} />
        {[0, 1, 2, 3].map((i) => (
          <g key={i}>
            <line x1={250} y1={260} x2={250 + Math.cos((i * 90 * Math.PI) / 180) * 200} y2={260 + Math.sin((i * 90 * Math.PI) / 180) * 200} stroke="#3B2410" strokeWidth={4} />
            <text x={250 + Math.cos(((i * 90 + 45) * Math.PI) / 180) * 120} y={268 + Math.sin(((i * 90 + 45) * Math.PI) / 180) * 120}
              textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={i === 0 ? 30 : 24} fontWeight={700}
              fill={i === 0 && w > 0 ? '#FFF3C4' : '#3B2410'}>{GAMES[i]}</text>
          </g>
        ))}
        {(() => {
          const a = (ang * Math.PI) / 180;
          return (
            <g>
              <line x1={250} y1={260} x2={250 + Math.cos(a) * 170} y2={260 + Math.sin(a) * 170} stroke="#2B1A0C" strokeWidth={12} strokeLinecap="round" />
              <circle cx={250} cy={260} r={22} fill={BRONZE_D} />
            </g>
          );
        })()}
      </g>
    );
  },
};

// ------------------------------------------------------------------ the assembled machine
/** Wooden box with a bronze front dial and a side crank. opts: assemble [from,to] (gears fly in and the box
 * closes around them), crank [from,to] (the crank turns and every pointer moves). */
const Mechanism: Draw = {
  vb: [640, 760],
  draw: ({t, o}) => {
    const a = prog(t, o.assemble, 1);
    const c0 = o.crank ? o.crank[0] : 1e9;
    const run = Math.max(0, Math.min(t, o.crank ? o.crank[1] : 1e9) - c0);
    const gearsIn = (i: number, dx: number, dy: number) => ({x: dx * (1 - a), y: dy * (1 - a), op: 1 - clamp01((a - 0.75) / 0.25)});
    const flyers = [
      {cx: 300, cy: 380, r: 150, n: 40, dx: -500, dy: -300},
      {cx: 420, cy: 280, r: 80, n: 24, dx: 500, dy: -400},
      {cx: 200, cy: 520, r: 70, n: 20, dx: -400, dy: 500},
      {cx: 430, cy: 520, r: 60, n: 18, dx: 500, dy: 400},
    ];
    return (
      <g>
        {flyers.map((f, i) => {
          const g = gearsIn(i, f.dx, f.dy);
          return g.op > 0 ? <GearG key={i} cx={f.cx + g.x} cy={f.cy + g.y} r={f.r} teeth={f.n} ang={t * 40 * (i % 2 ? -1 : 1)} op={g.op} /> : null;
        })}
        <g opacity={clamp01((a - 0.6) / 0.4)}>
          {/* box */}
          <rect x={40} y={60} width={520} height={660} rx={18} fill="#8A5A34" />
          <rect x={60} y={80} width={480} height={620} rx={12} fill="#A66E40" />
          {Array.from({length: 6}).map((_, i) => <line key={i} x1={60} y1={140 + i * 100} x2={540} y2={150 + i * 100} stroke="#8A5A34" strokeWidth={3} opacity={0.5} />)}
          {/* front dial */}
          <g transform="translate(300 330)">
            <circle r={210} fill={BRONZE_D} />
            <circle r={196} fill={BRONZE} />
            {[180, 150, 120, 90, 60].map((r, i) => <circle key={i} r={r} fill="none" stroke="#5E3B1A" strokeWidth={3} />)}
            {PLANETS.map((p, i) => {
              const an = (i * 70 + run * p.sp * 3) * (Math.PI / 180);
              const r = [150, 120, 90, 60, 180][i];
              return <circle key={i} cx={Math.cos(an) * r} cy={Math.sin(an) * r} r={12} fill={p.c} stroke="#2B1A0C" strokeWidth={2} />;
            })}
            <line x1={0} y1={0} x2={Math.cos(run * 0.8) * 180} y2={Math.sin(run * 0.8) * 180} stroke="#FFC94D" strokeWidth={9} strokeLinecap="round" />
            <circle r={26} fill="#FFC94D" />
          </g>
          {/* lower dials */}
          <circle cx={190} cy={610} r={66} fill={BRONZE} stroke={BRONZE_D} strokeWidth={6} />
          <line x1={190} y1={610} x2={190 + Math.cos(run * 2) * 54} y2={610 + Math.sin(run * 2) * 54} stroke="#2B1A0C" strokeWidth={6} />
          <circle cx={410} cy={610} r={66} fill={BRONZE} stroke={BRONZE_D} strokeWidth={6} />
          <line x1={410} y1={610} x2={410 + Math.cos(-run * 1.3) * 54} y2={610 + Math.sin(-run * 1.3) * 54} stroke="#2B1A0C" strokeWidth={6} />
          {/* crank */}
          <g transform={`translate(580 400) rotate(${run * 140})`}>
            <rect x={-10} y={-10} width={90} height={20} rx={8} fill="#5A3B22" />
            <rect x={66} y={-14} width={26} height={48} rx={10} fill="#3B2410" />
          </g>
          <circle cx={580} cy={400} r={22} fill={BRONZE_D} />
        </g>
      </g>
    );
  },
};

// ------------------------------------------------------------------ one third survives
/** The machine's outline in dashed pencil with the surviving third in solid bronze. opts: draw [from,to]. */
const Blueprint: Draw = {
  vb: [600, 720],
  draw: ({t, o}) => {
    const d = prog(t, o.draw, 1);
    return (
      <g>
        <rect x={40} y={40} width={520} height={640} rx={18} fill="none" stroke="#3A3A3A" strokeWidth={6} strokeDasharray="22 16"
          pathLength={100} strokeDashoffset={0} opacity={d} />
        <circle cx={300} cy={320} r={210} fill="none" stroke="#3A3A3A" strokeWidth={5} strokeDasharray="18 14" opacity={d} />
        {[160, 120, 80].map((r) => <circle key={r} cx={300} cy={320} r={r} fill="none" stroke="#3A3A3A" strokeWidth={3} strokeDasharray="10 10" opacity={d * 0.8} />)}
        <circle cx={190} cy={590} r={60} fill="none" stroke="#3A3A3A" strokeWidth={4} strokeDasharray="12 10" opacity={d} />
        <circle cx={410} cy={590} r={60} fill="none" stroke="#3A3A3A" strokeWidth={4} strokeDasharray="12 10" opacity={d} />
        {/* the surviving third: a bronze fragment with gears */}
        <path d="M40 300 C60 200 150 130 250 120 L300 320 L230 470 C160 520 90 520 40 470 Z" fill={BRONZE} />
        <path d="M40 300 C60 200 150 130 250 120 L260 160 C170 180 90 240 70 320 Z" fill={BRONZE_L} opacity={0.4} />
        <GearG cx={170} cy={320} r={100} teeth={34} ang={t * 10} color={BRONZE} />
        <GearG cx={240} cy={200} r={46} teeth={16} ang={-t * 22} color={BRONZE_L} />
        <path d="M40 420 C70 460 130 480 180 470 L160 520 C100 520 60 500 40 470 Z" fill={VERD} opacity={0.85} />
      </g>
    );
  },
};

// ------------------------------------------------------------------ timeline
/** A strip racing forward from the wreck; opts: run [from,to], labels [{at: 0..1, text}]. */
const Timeline: Draw = {
  vb: [1000, 260],
  draw: ({t, o}) => {
    const p = prog(t, o.run, 1);
    return (
      <g>
        <rect x={0} y={90} width={1000} height={80} rx={10} fill="#F4EDDC" />
        <rect x={0} y={90} width={1000 * p} height={80} rx={10} fill="#E3C98F" />
        {Array.from({length: 21}).map((_, i) => (
          <rect key={i} x={i * 50 - 2} y={i % 5 === 0 ? 70 : 90} width={4} height={i % 5 === 0 ? 120 : 34} fill="#3A3A3A" opacity={0.7} />
        ))}
        {(o.labels ?? []).map((l: {at: number; text: string}, i: number) =>
          p >= l.at ? (
            <text key={i} x={l.at * 1000} y={240} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={30} fontWeight={700} fill="#3A3A3A">{l.text}</text>
          ) : null,
        )}
        <g transform={`translate(${1000 * p} 130)`}>
          <path d="M0 -70 L22 -40 L-22 -40 Z" fill="#D7362B" />
          <rect x={-4} y={-44} width={8} height={88} fill="#D7362B" />
        </g>
      </g>
    );
  },
};

// ------------------------------------------------------------------ gear chart (1974)
/** A hand-drawn chart of 27 gears in pencil. opts: draw [from,to]. */
const GearChart: Draw = {
  vb: [520, 640],
  draw: ({t, o}) => {
    const n = Math.floor(prog(t, o.draw, 1) * 27);
    return (
      <g>
        <rect x={0} y={0} width={520} height={640} fill="#FBF8F1" />
        {Array.from({length: 14}).map((_, i) => <line key={i} x1={0} y1={40 + i * 44} x2={520} y2={40 + i * 44} stroke="#B9D3E3" strokeWidth={2} />)}
        {Array.from({length: n}).map((_, i) => {
          const x = 70 + (i % 5) * 95 + (Math.floor(i / 5) % 2) * 30;
          const y = 80 + Math.floor(i / 5) * 100;
          const r = 22 + rnd(i) * 24;
          return (
            <g key={i}>
              <path d={gearPath(r, 10 + Math.floor(rnd(i + 3) * 14))} transform={`translate(${x} ${y})`} fill="none" stroke="#3A3A3A" strokeWidth={2.5} />
              {i > 0 && i % 5 ? <line x1={x - 95} y1={y} x2={x - r} y2={y} stroke="#C9161D" strokeWidth={2} strokeDasharray="6 5" /> : null}
            </g>
          );
        })}
      </g>
    );
  },
};

// ------------------------------------------------------------------ see-through magnifier
const Lens: Draw = {
  vb: [400, 420],
  draw: () => (
    <g>
      <rect x={255} y={250} width={40} height={170} rx={18} fill="#3B3B3B" transform="rotate(-40 275 300)" />
      <circle cx={170} cy={170} r={150} fill="#EAF6FA" fillOpacity={0.12} />
      <circle cx={170} cy={170} r={150} fill="none" stroke="#2E2E2E" strokeWidth={24} />
      <path d="M80 110 Q110 60 170 50" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  ),
};

Object.assign(FIGS, {
  gear: Gear, lump: Lump, layers: Layers, diver: Diver, caique: Caique, waves: Waves, rain: Rain, island: Island,
  bronzearm: BronzeArm, marblehead: MarbleHead, amphora: Amphora, greecemap: GreeceMap, ctscanner: CTScanner,
  plate: Plate, spiral: Spiral, orrery: Orrery, cosmos: Cosmos, moonball: MoonBall, games: Games,
  mechanism: Mechanism, lens: Lens, blueprint: Blueprint, timeline: Timeline, gearchart: GearChart,
});
