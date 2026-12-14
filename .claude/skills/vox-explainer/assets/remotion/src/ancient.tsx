// Ancient-world paper cut-outs for "history's secrets" stories: pyramids, the Nile, boats, papyrus,
// workers, ramps and sledges, plus the science kit (radar satellite, drill rig, pollen, buried channel).
// Import this file once (side effect): it adds its figures to FIGS, so they work as `fig` pieces.
// Opts with [from, to] animate between those film seconds. People are generic, role-labelled cartoons.
import React from 'react';
import {Easing, interpolate} from 'remotion';
import {FIGS} from './illo';

type Opts = Record<string, any>;
type Draw = {vb: [number, number]; draw: (c: {t: number; o: Opts}) => React.ReactNode};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const prog = (t: number, r?: [number, number], dflt = 1) =>
  r ? Easing.inOut(Easing.cubic)(clamp01((t - r[0]) / Math.max(0.001, r[1] - r[0]))) : dflt;
const keys = (k: [number, number][] | undefined, t: number, d: number) =>
  !k || !k.length ? d : k.length === 1 ? k[0][1] : interpolate(t, k.map((a) => a[0]), k.map((a) => a[1]), {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const LIME = '#E3B567';
export const LIME_SHADE = '#B9853F';
export const NILE = '#2F8FB8';
export const NILE_LIGHT = '#7FD2EE';
export const SAND = '#E9C27A';

// ------------------------------------------------------------------ pyramid (builds course by course)
/** opts: build [from,to] (courses appear bottom-up), light, shade, cap (gold capstone), casing (white skin). */
const Pyramid: Draw = {
  vb: [600, 400],
  draw: ({t, o}) => {
    const N = 16;
    const p = prog(t, o.build);
    const shown = p * N;
    const light = o.casing ? '#F4EEDF' : o.light ?? LIME;
    const shade = o.casing ? '#D8CDB5' : o.shade ?? LIME_SHADE;
    const base = 392;
    const apexY = 12;
    const h = (base - apexY) / N;
    const half = (y: number) => (300 * (y - apexY)) / (base - apexY);
    const split = (y: number) => 300 + (60 * (y - apexY)) / (base - apexY);
    const rows: React.ReactNode[] = [];
    for (let i = 0; i < N; i++) {
      const k = clamp01(shown - i);
      if (k <= 0) break;
      const y0 = base - i * h;
      const y1 = y0 - h * k;
      const l0 = 300 - half(y0), r0 = 300 + half(y0), l1 = 300 - half(y1), r1 = 300 + half(y1);
      const s0 = split(y0), s1 = split(y1);
      rows.push(
        <g key={i}>
          <polygon points={`${l0},${y0} ${s0},${y0} ${s1},${y1} ${l1},${y1}`} fill={light} />
          <polygon points={`${s0},${y0} ${r0},${y0} ${r1},${y1} ${s1},${y1}`} fill={shade} />
          {!o.casing && k >= 1 ? <line x1={l1} y1={y1} x2={r1} y2={y1} stroke="#000" strokeOpacity={0.12} strokeWidth={2} /> : null}
          {!o.casing && k >= 1
            ? Array.from({length: Math.max(1, Math.floor((r0 - l0) / 46))}).map((_, j) => {
                const xx = l0 + 23 + j * 46 + (i % 2) * 23;
                return xx < r1 - 4 && xx > l1 + 4 ? <line key={j} x1={xx} y1={y0} x2={xx} y2={y1} stroke="#000" strokeOpacity={0.08} strokeWidth={2} /> : null;
              })
            : null}
        </g>,
      );
    }
    return (
      <g>
        {rows}
        {o.cap && p >= 1 ? <polygon points={`300,${apexY} ${300 - 22},${apexY + 34} ${300 + 22},${apexY + 34}`} fill="#E8B930" /> : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ sky things
const Sun: Draw = {
  vb: [240, 240],
  draw: ({t, o}) => (
    <g>
      <g transform={`rotate(${t * 8} 120 120)`}>
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={114} y={4} width={12} height={34} rx={6} fill={o.ray ?? '#FFD45C'} transform={`rotate(${i * 30} 120 120)`} />
        ))}
      </g>
      <circle cx={120} cy={120} r={70} fill={o.color ?? '#FFC93C'} />
      <circle cx={104} cy={104} r={26} fill="#FFFFFF" opacity={0.25} />
    </g>
  ),
};

const Earth: Draw = {
  vb: [500, 500],
  draw: ({t}) => (
    <g>
      <circle cx={250} cy={250} r={240} fill="#2F7FC0" />
      <g transform={`translate(${-20 + t * 6} 0)`}>
        {/* stylised continents: Europe, Africa, Arabia (generic paper shapes) */}
        <path d="M200 70 C240 50 300 60 330 90 C300 110 260 120 240 140 C220 130 190 110 200 70 Z" fill="#7DBB63" />
        <path d="M180 170 C230 150 300 160 330 200 C350 250 330 300 300 340 C280 380 270 420 240 430 C220 400 215 350 200 320 C170 300 150 260 160 220 C165 195 170 180 180 170 Z" fill="#D9B061" />
        <path d="M335 190 C370 190 400 215 405 250 C385 270 360 268 345 245 C340 225 332 205 335 190 Z" fill="#D9B061" />
        <path d="M300 200 C298 240 296 270 300 300" stroke={NILE_LIGHT} strokeWidth={6} fill="none" />
      </g>
      <path d="M60 140 C120 120 170 150 230 135" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" fill="none" opacity={0.85} />
      <path d="M260 380 C320 365 370 390 430 370" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.85} />
      <circle cx={250} cy={250} r={240} fill="none" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={10} />
    </g>
  ),
};

const Palm: Draw = {
  vb: [220, 380],
  draw: ({t, o}) => {
    const s = Math.sin(t * 1.6 + (o.seed ?? 0)) * 4;
    return (
      <g>
        <path d="M112 380 C108 300 100 220 114 120" stroke="#8A5A2B" strokeWidth={18} fill="none" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={i} x1={104} y1={360 - i * 34} x2={122} y2={356 - i * 34} stroke="#6B4226" strokeWidth={4} />
        ))}
        <g transform={`rotate(${s} 114 118)`}>
          {[-70, -35, 0, 35, 70, 150, -150].map((a, i) => (
            <path key={i} d="M114 118 C140 96 180 100 206 128 C176 118 146 120 114 118 Z" fill={i % 2 ? '#4F9A57' : '#3E8048'} transform={`rotate(${a} 114 118)`} />
          ))}
        </g>
      </g>
    );
  },
};

const Dunes: Draw = {
  vb: [1200, 420],
  draw: ({o}) => (
    <g>
      <path d="M0 140 C180 60 360 60 520 130 C700 50 900 70 1200 120 L1200 420 L0 420 Z" fill={o.back ?? '#E2B66D'} />
      <path d="M0 230 C220 160 420 170 600 230 C800 170 1000 180 1200 220 L1200 420 L0 420 Z" fill={o.mid ?? SAND} />
      <path d="M0 320 C260 270 520 290 760 320 C940 290 1080 300 1200 310 L1200 420 L0 420 Z" fill={o.front ?? '#F0D08E'} />
    </g>
  ),
};

/** A band of river seen from the side or above. opts: fill [from,to] (water spreads in), dry [from,to] (it shrinks to sand). */
const River: Draw = {
  vb: [1200, 260],
  draw: ({t, o}) => {
    const d = prog(t, o.dry, 0);
    const hw = 110 * prog(t, o.fill, 1) * (1 - d);
    return (
      <g>
        <rect x={0} y={0} width={1200} height={260} fill={o.bank ?? SAND} />
        {hw > 1 ? <rect x={0} y={130 - hw} width={1200} height={hw * 2} fill={o.color ?? NILE} /> : null}
        {hw > 10
          ? Array.from({length: 9}).map((_, i) => {
              const x = ((i * 160 + t * 90) % 1360) - 160;
              const y = 130 - hw * 0.6 + (i % 3) * hw * 0.55;
              return <rect key={i} x={x} y={y} width={90} height={8} rx={4} fill="#FFFFFF" opacity={0.35} />;
            })
          : null}
        {d > 0.3 ? <path d="M60 130 L140 126 M300 134 L380 128 M700 132 L790 127" stroke="#C99A52" strokeWidth={5} opacity={d} /> : null}
      </g>
    );
  },
};

// ------------------------------------------------------------------ people of the story
/** Generic ancient Egyptian worker or official. opts: skin, kilt, armL/armR keys, hold (rope|pen|lever|log),
 *  sash (an official's sash), walk keys are handled by the piece's path + walk. */
const Egyptian: Draw = {
  vb: [220, 460],
  draw: ({t, o}) => {
    const skin = o.skin ?? '#B5764A';
    const kilt = o.kilt ?? '#F6F1E4';
    const aL = keys(o.armL, t, 10);
    const aR = keys(o.armR, t, -10);
    const blink = (t + (o.seed ?? 0)) % 3.3 < 0.12;
    const arm = (sx: number, ang: number, hold?: string) => (
      <g transform={`rotate(${ang} ${sx} 168)`}>
        <rect x={sx - 13} y={156} width={26} height={120} rx={12} fill={skin} />
        <rect x={sx - 14} y={196} width={28} height={10} fill="#E8B930" />
        <circle cx={sx} cy={282} r={14} fill={skin} />
        {hold === 'pen' ? <rect x={sx - 3} y={262} width={6} height={60} fill="#5A3A1A" transform={`rotate(-30 ${sx} 282)`} /> : null}
        {hold === 'lever' ? <rect x={sx - 6} y={180} width={12} height={200} rx={5} fill="#8A5A2B" transform={`rotate(25 ${sx} 282)`} /> : null}
        {hold === 'log' ? (
          <g>
            <rect x={sx - 6} y={268} width={160} height={10} fill="#C9AE6E" />
            {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={sx + 4 + i * 30} y={264} width={18} height={18} fill="#E8D7A6" />)}
          </g>
        ) : null}
      </g>
    );
    return (
      <g>
        <rect x={84} y={296} width={24} height={146} rx={10} fill={skin} />
        <rect x={114} y={296} width={24} height={146} rx={10} fill={skin} />
        <ellipse cx={92} cy={446} rx={20} ry={9} fill="#8A5A2B" />
        <ellipse cx={132} cy={446} rx={20} ry={9} fill="#8A5A2B" />
        {arm(64, aL, o.holdL)}
        <path d="M66 156 Q70 140 88 138 L134 138 Q152 140 156 156 L150 300 L72 300 Z" fill={skin} />
        <path d="M66 254 L156 254 L166 340 L56 340 Z" fill={kilt} />
        <rect x={66} y={250} width={90} height={12} fill="#D9C9A3" />
        <path d="M90 138 Q111 170 132 138 Z" fill="#E8B930" />
        {o.sash ? <path d="M78 144 L150 236 L140 246 L70 156 Z" fill={o.sash} /> : null}
        {arm(158, aR, o.hold)}
        <rect x={100} y={112} width={22} height={30} fill={skin} />
        <ellipse cx={111} cy={92} rx={38} ry={42} fill={skin} />
        <path d="M70 96 C66 50 92 40 112 40 C134 40 156 50 152 96 L148 120 L138 120 L140 80 C128 70 96 70 84 80 L84 120 L72 120 Z" fill="#1E1A16" />
        <rect x={98} y={84} width={8} height={blink ? 2 : 9} rx={3} fill="#1B1B1B" />
        <rect x={118} y={84} width={8} height={blink ? 2 : 9} rx={3} fill="#1B1B1B" />
        <path d="M100 112 Q111 118 122 112" stroke="#5A2E1A" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ boats, blocks, ramps
/** Nile cargo boat. opts: crew (rowers, default 6), blocks (cargo count), row (oars move), sail (bool). */
const Boat: Draw = {
  vb: [560, 320],
  draw: ({t, o}) => {
    const crew = o.crew ?? 6;
    const n = o.blocks ?? 3;
    const rowing = o.row !== false;
    const oar = rowing ? Math.sin(t * 4.5) * 14 : 0;
    return (
      <g>
        {o.sail !== false ? (
          <g>
            <rect x={268} y={20} width={10} height={210} fill="#5A3A1A" />
            <path d="M190 34 L360 34 L350 170 L200 170 Z" fill="#F4EFE3" />
            <path d="M196 80 L356 80 M200 126 L352 126" stroke="#D9C9A3" strokeWidth={6} />
          </g>
        ) : null}
        {Array.from({length: crew}).map((_, i) => {
          const x = 110 + i * (330 / Math.max(1, crew - 1));
          return (
            <g key={i}>
              <line x1={x} y1={232} x2={x - 40 + oar} y2={316} stroke="#6B4226" strokeWidth={6} />
              <rect x={x - 10} y={196} width={20} height={36} rx={8} fill="#B5764A" />
              <circle cx={x} cy={186} r={12} fill="#B5764A" />
              <path d={`M${x - 12} 184 Q${x} 168 ${x + 12} 184 Z`} fill="#1E1A16" />
            </g>
          );
        })}
        {Array.from({length: n}).map((_, i) => (
          <g key={`b${i}`}>
            <rect x={180 + i * 72} y={192 - (i % 2) * 2} width={62} height={44} fill={o.cargo ?? '#F7F3EA'} />
            <rect x={180 + i * 72} y={192 - (i % 2) * 2} width={62} height={10} fill="#E2DACB" />
          </g>
        ))}
        <path d="M20 220 Q280 300 540 220 L520 246 Q280 318 40 246 Z" fill="#8A5A2B" />
        <path d="M30 230 Q280 300 530 230" stroke="#5E3A18" strokeWidth={8} fill="none" />
        <path d="M20 220 L0 190 L26 214 Z M540 220 L560 186 L534 214 Z" fill="#8A5A2B" />
        <line x1={520} y1={200} x2={556} y2={300} stroke="#5A3A1A" strokeWidth={8} />
      </g>
    );
  },
};

/** One stone block. opts: color white|local|granite, tag (text on it). */
const Block: Draw = {
  vb: [240, 180],
  draw: ({o}) => {
    const c = o.color === 'granite' ? ['#B94A3C', '#93372C', '#C96556'] : o.color === 'local' ? ['#D9B070', '#B88E50', '#E5C489'] : ['#F2EDE2', '#D6CDBB', '#FFFFFF'];
    return (
      <g>
        <polygon points="20,60 170,60 220,20 70,20" fill={c[2]} />
        <polygon points="20,60 170,60 170,170 20,170" fill={c[0]} />
        <polygon points="170,60 220,20 220,130 170,170" fill={c[1]} />
        {o.color === 'granite' ? [[50, 100], [120, 130], [90, 80], [140, 95]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#3A1E18" opacity={0.6} />) : null}
        {o.tag ? <text x={95} y={126} textAnchor="middle" fontFamily="Archivo Black" fontSize={30} fill="#1E1E1E">{o.tag}</text> : null}
      </g>
    );
  },
};

const Sledge: Draw = {
  vb: [420, 260],
  draw: ({o}) => (
    <g>
      <rect x={70} y={60} width={220} height={140} fill={o.color === 'local' ? '#D9B070' : '#F2EDE2'} />
      <rect x={70} y={60} width={220} height={18} fill="#000" opacity={0.08} />
      <path d="M30 214 L330 214 Q370 214 380 190 L392 196 Q380 232 330 232 L30 232 Z" fill="#8A5A2B" />
      <rect x={60} y={198} width={14} height={20} fill="#6B4226" />
      <rect x={280} y={198} width={14} height={20} fill="#6B4226" />
      <path d="M380 196 C400 190 410 184 420 176" stroke="#C9AE6E" strokeWidth={6} fill="none" />
    </g>
  ),
};

const Ramp: Draw = {
  vb: [560, 320],
  draw: () => (
    <g>
      <polygon points="0,320 560,320 560,40" fill="#B98A55" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={560 - (i + 1) * 80} y1={320 - ((560 - (i + 1) * 80) * 280) / 560 + 4} x2={560 - (i + 1) * 80} y2={320} stroke="#8F6638" strokeWidth={4} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <line key={`h${i}`} x1={((i * 60 + 30) * 560) / 280} y1={320 - i * 60 - 30} x2={556} y2={320 - i * 60 - 30} stroke="#8F6638" strokeWidth={3} opacity={0.7} />
      ))}
    </g>
  ),
};

const Ufo: Draw = {
  vb: [320, 200],
  draw: ({t}) => (
    <g transform={`rotate(${Math.sin(t * 3) * 6} 160 110)`}>
      <ellipse cx={160} cy={86} rx={60} ry={48} fill="#9EE2D2" opacity={0.9} />
      <ellipse cx={160} cy={118} rx={150} ry={40} fill="#8E98A6" />
      <ellipse cx={160} cy={110} rx={150} ry={22} fill="#B7C0CC" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={52 + i * 54} cy={126} r={9} fill={Math.floor(t * 6 + i) % 2 ? '#F5D531' : '#FF7A59'} />
      ))}
    </g>
  ),
};

// ------------------------------------------------------------------ the logbook
/** Papyrus that unrolls. opts: unroll [from,to]. Script is drawn, not copied from the real papyri. */
const Scroll: Draw = {
  vb: [760, 320],
  draw: ({t, o}) => {
    const p = prog(t, o.unroll);
    const w = 40 + 660 * p;
    const glyph = (x: number, y: number, k: number) => {
      const r = rnd(k);
      if (r < 0.25) return <path key={k} d={`M${x} ${y + 14} q8 -18 16 0 t16 0`} stroke="#4A2E16" strokeWidth={4} fill="none" />;
      if (r < 0.45) return <ellipse key={k} cx={x + 14} cy={y + 8} rx={12} ry={6} fill="none" stroke="#4A2E16" strokeWidth={4} />;
      if (r < 0.65) return <path key={k} d={`M${x} ${y + 18} L${x + 10} ${y} L${x + 20} ${y + 18}`} stroke="#4A2E16" strokeWidth={4} fill="none" />;
      if (r < 0.8) return <rect key={k} x={x + 4} y={y} width={6} height={20} fill="#4A2E16" />;
      return <path key={k} d={`M${x} ${y + 4} q10 -6 20 2 l-6 14`} stroke="#4A2E16" strokeWidth={4} fill="none" />;
    };
    const gl: React.ReactNode[] = [];
    for (let row = 0; row < 7; row++) for (let col = 0; col < 20; col++) {
      const x = 56 + col * 32;
      if (x + 26 < 30 + w) gl.push(glyph(x, 58 + row * 32, row * 31 + col));
    }
    return (
      <g>
        <rect x={30} y={40} width={w} height={240} fill="#E8D7A6" />
        {[80, 150, 220].map((y) => <rect key={y} x={30} y={y} width={w} height={4} fill="#D2BD85" />)}
        {gl}
        {o.red ? <rect x={56} y={52} width={Math.min(w - 40, 120)} height={26} fill="#C9161D" opacity={0.35} /> : null}
        <rect x={12} y={30} width={36} height={260} rx={18} fill="#C9AE6E" />
        <rect x={12 + w} y={30} width={36} height={260} rx={18} fill="#C9AE6E" />
        <rect x={24 + w} y={30} width={8} height={260} fill="#B89A58" />
      </g>
    );
  },
};

// ------------------------------------------------------------------ science kit
/** Radar satellite. opts: ping (rings drop from the dish). */
const Satellite: Draw = {
  vb: [520, 300],
  draw: ({t, o}) => (
    <g>
      {o.ping
        ? [0, 1, 2].map((i) => {
            const k = (t * 0.9 + i / 3) % 1;
            return <ellipse key={i} cx={260} cy={230 + k * 70} rx={30 + k * 140} ry={8 + k * 30} fill="none" stroke="#7FE0FF" strokeWidth={6} opacity={1 - k} />;
          })
        : null}
      <rect x={20} y={110} width={170} height={70} fill="#2F55B8" />
      <rect x={330} y={110} width={170} height={70} fill="#2F55B8" />
      {[60, 100, 140].map((x) => <line key={x} x1={x} y1={110} x2={x} y2={180} stroke="#9DB7F0" strokeWidth={4} />)}
      {[370, 410, 450].map((x) => <line key={x} x1={x} y1={110} x2={x} y2={180} stroke="#9DB7F0" strokeWidth={4} />)}
      <rect x={190} y={136} width={140} height={18} fill="#9AA3B0" />
      <rect x={210} y={90} width={100} height={110} rx={10} fill="#D8DDE5" />
      <rect x={210} y={150} width={100} height={12} fill="#E8B930" />
      <path d="M220 200 Q260 250 300 200 Z" fill="#E1E4EA" />
      <circle cx={260} cy={212} r={8} fill="#5A6472" />
    </g>
  ),
};

/** Drill rig over a cut-away of the floodplain. opts: drill [from,to] (pipe goes down), core [t] (sample rises). */
const DrillSite: Draw = {
  vb: [700, 900],
  draw: ({t, o}) => {
    const d = prog(t, o.drill, 0);
    const c = prog(t, o.core, 0);
    const pipeBottom = 330 + d * 470;
    return (
      <g>
        <rect x={0} y={330} width={700} height={120} fill="#C9A06A" />
        <rect x={0} y={450} width={700} height={130} fill="#8A6A45" />
        <rect x={0} y={580} width={700} height={110} fill="#6E5236" />
        <rect x={0} y={690} width={700} height={210} fill="#5B432B" />
        <path d="M0 330 C120 318 240 340 360 328 C480 318 600 336 700 326 L700 340 L0 340 Z" fill="#B48A55" />
        {[[80, 500], [520, 520], [240, 640], [600, 760], [120, 800], [420, 860]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={22} ry={8} fill="#000" opacity={0.12} />
        ))}
        <rect x={334} y={330} width={32} height={pipeBottom - 330} fill="#C9CED6" />
        <polygon points={`334,${pipeBottom} 366,${pipeBottom} 350,${pipeBottom + 26}`} fill="#9AA3B0" />
        <polygon points="270,330 430,330 360,40 340,40" fill="none" stroke="#D7362B" strokeWidth={14} />
        {[110, 180, 250].map((y) => <line key={y} x1={350 - (y - 40) * 0.27} y1={y} x2={350 + (y - 40) * 0.27} y2={y} stroke="#D7362B" strokeWidth={8} />)}
        <rect x={300} y={20} width={100} height={30} fill="#3A3A3A" />
        <rect x={430} y={270} width={120} height={60} rx={6} fill="#E8B930" />
        <rect x={446} y={282} width={40} height={22} fill="#3A3A3A" />
        {c > 0 ? (
          <g transform={`translate(${470} ${560 - c * 220})`}>
            <rect x={0} y={0} width={64} height={260} rx={30} fill="#F4EFE3" stroke="#1E1E1E" strokeWidth={5} />
            <rect x={6} y={30} width={52} height={60} fill="#8A6A45" />
            <rect x={6} y={90} width={52} height={70} fill="#6E5236" />
            <rect x={6} y={160} width={52} height={70} fill="#4E7FA0" />
            {[[20, 120], [40, 140], [26, 196], [44, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill="#E8B440" />)}
          </g>
        ) : null}
      </g>
    );
  },
};

/** A pollen grain (spiky paper ball). opts: color. */
const Pollen: Draw = {
  vb: [200, 200],
  draw: ({t, o}) => (
    <g transform={`rotate(${t * 40 + (o.seed ?? 0) * 30} 100 100)`}>
      {Array.from({length: 14}).map((_, i) => (
        <polygon key={i} points="100,8 110,40 90,40" fill={o.color ?? '#E8B440'} transform={`rotate(${i * (360 / 14)} 100 100)`} />
      ))}
      <circle cx={100} cy={100} r={58} fill={o.color ?? '#E8B440'} />
      {[[80, 80], [120, 90], [96, 124], [70, 112], [126, 124]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#000" opacity={0.18} />)}
    </g>
  ),
};

/** Papyrus reeds. opts: grow [from,to], n. */
const Reeds: Draw = {
  vb: [320, 380],
  draw: ({t, o}) => {
    const g = prog(t, o.grow);
    const n = o.n ?? 6;
    return (
      <g>
        {Array.from({length: n}).map((_, i) => {
          const x = 30 + i * (260 / Math.max(1, n - 1));
          const h = (220 + rnd(i) * 120) * g;
          const sw = Math.sin(t * 1.8 + i) * 8;
          const tx = x + sw;
          return (
            <g key={i}>
              <path d={`M${x} 380 Q${x - 6} ${380 - h * 0.5} ${tx} ${380 - h}`} stroke="#4F9A57" strokeWidth={8} fill="none" />
              {g > 0.6 ? (
                <g transform={`translate(${tx} ${380 - h}) scale(${clamp01((g - 0.6) / 0.4)})`}>
                  {[-60, -30, 0, 30, 60].map((a) => <path key={a} d="M0 0 L-8 -46 L8 -46 Z" fill="#9DBF5A" transform={`rotate(${a})`} />)}
                </g>
              ) : null}
            </g>
          );
        })}
      </g>
    );
  },
};

/** Magnifier with something inside (opts.inner: 'pollen'). */
const Magnifier: Draw = {
  vb: [400, 420],
  draw: ({t}) => (
    <g>
      <rect x={255} y={250} width={40} height={170} rx={18} fill="#3B3B3B" transform="rotate(-40 275 300)" />
      <circle cx={170} cy={170} r={150} fill="#EAF6FA" />
      <g opacity={0.95}>
        {[[120, 130, '#E8B440'], [215, 150, '#9DBF5A'], [160, 230, '#E8B440'], [235, 235, '#D98C3A']].map(([x, y, c], i) => (
          <g key={i} transform={`translate(${x as number} ${y as number}) rotate(${t * 50 + i * 40}) translate(-30 -30)`}>
            {Array.from({length: 10}).map((_, j) => <polygon key={j} points="30,0 35,14 25,14" fill={c as string} transform={`rotate(${j * 36} 30 30)`} />)}
            <circle cx={30} cy={30} r={18} fill={c as string} />
          </g>
        ))}
      </g>
      <circle cx={170} cy={170} r={150} fill="none" stroke="#2E2E2E" strokeWidth={24} />
      <path d="M80 110 Q110 60 170 50" stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.8} />
    </g>
  ),
};

/** Tall strip map of the pyramid fields with the buried branch. opts: draw [from,to] (channel draws on),
 *  pops: times each of the pyramids appear, cause [from,to] (causeways draw to the channel), river (modern Nile). */
const BranchMap: Draw = {
  vb: [600, 1400],
  draw: ({t, o}) => {
    const d = prog(t, o.draw, 1);
    const cz = prog(t, o.cause, 0);
    const pops: number[] = o.pops ?? [];
    const path = 'M330 0 C250 160 350 300 280 460 C220 600 330 760 270 920 C230 1040 320 1200 280 1400';
    const pts = pops.map((_, i) => {
      const y = 70 + (i * 1260) / Math.max(1, pops.length - 1);
      const s = Math.sin(y / 230);
      return {x: 160 + s * 40 + (i % 2) * 40, y};
    });
    return (
      <g>
        <rect x={0} y={0} width={600} height={1400} fill={SAND} />
        {[[90, 200], [480, 420], [120, 760], [500, 1060], [80, 1240]].map(([x, y], i) => (
          <path key={i} d={`M${x - 70} ${y} q70 -40 140 0`} stroke="#D7A85E" strokeWidth={10} fill="none" />
        ))}
        {o.river ? <path d="M560 0 C520 300 590 700 540 1400" stroke={NILE} strokeWidth={46} fill="none" /> : null}
        <path d={path} pathLength={1} stroke="#7FE0FF" strokeWidth={54} fill="none" strokeDasharray="1 1" strokeDashoffset={1 - d} opacity={0.55} />
        <path d={path} pathLength={1} stroke={NILE_LIGHT} strokeWidth={24} fill="none" strokeDasharray="1 1" strokeDashoffset={1 - d} />
        {pts.map((p, i) => {
          const k = clamp01((t - pops[i]) / 0.2);
          if (k <= 0) return null;
          return (
            <g key={i}>
              {cz > 0 ? <line x1={p.x + 24} y1={p.y - 6} x2={p.x + 24 + (270 - p.x) * cz} y2={p.y - 6} stroke="#D7362B" strokeWidth={7} /> : null}
              <g transform={`translate(${p.x} ${p.y}) scale(${0.4 + 0.6 * k})`}>
                <polygon points="-34,0 0,-44 34,0" fill={LIME} />
                <polygon points="0,-44 34,0 8,0" fill={LIME_SHADE} />
              </g>
            </g>
          );
        })}
      </g>
    );
  },
};

/** Map of Egypt (generic, paper). opts: nile, redsea, coast labels are separate label pieces. */
const EgyptMap: Draw = {
  vb: [800, 1200],
  draw: () => (
    <g>
      <rect x={0} y={0} width={800} height={1200} fill="#EFE2C2" />
      <path d="M0 0 L800 0 L800 120 C640 150 520 110 400 140 C280 170 140 130 0 150 Z" fill="#7FB8DA" />
      <path d="M560 260 L640 220 L800 420 L800 1200 L720 1200 C700 900 620 640 560 260 Z" fill="#7FB8DA" />
      <path d="M40 150 L540 150 L560 260 C620 640 700 900 700 1200 L40 1200 Z" fill={SAND} />
      <path d="M360 1200 C380 1000 330 820 360 640 C380 480 340 340 360 240" stroke={NILE} strokeWidth={22} fill="none" />
      <path d="M360 240 C330 200 300 175 270 150 M360 240 C370 200 380 175 400 150 M360 240 C350 200 345 175 340 150" stroke={NILE} strokeWidth={12} fill="none" />
      <path d="M352 240 L368 240 L372 600 L348 600 Z" fill="#7DBB63" opacity={0.5} />
    </g>
  ),
};

/** Cave mouth in rock. opts: glow [from,to] (a torch lights the inside). */
const Cave: Draw = {
  vb: [700, 520],
  draw: ({t, o}) => {
    const g = prog(t, o.glow, 0);
    return (
      <g>
        <path d="M0 520 L0 180 C60 60 220 0 350 20 C500 0 650 80 700 200 L700 520 Z" fill="#B98A55" />
        <path d="M60 520 L60 260 C120 160 220 120 350 130 C480 120 590 180 640 270 L640 520 Z" fill="#8F6638" />
        <path d="M160 520 L170 320 C220 250 290 230 350 232 C420 230 490 260 530 330 L540 520 Z" fill="#1E1611" />
        <ellipse cx={350} cy={470} rx={180 * g} ry={60 * g} fill="#FFD27A" opacity={0.35 * g} />
        <path d="M120 120 L200 90 M520 100 L600 140 M90 300 L130 270" stroke="#7A5530" strokeWidth={8} />
      </g>
    );
  },
};

/** Stone tower for the "tallest for ~3,800 years" time-lapse. opts: grow [from,to], h (max height share). */
const Tower: Draw = {
  vb: [160, 600],
  draw: ({t, o}) => {
    const g = prog(t, o.grow);
    const H = 560 * (o.h ?? 0.7) * g;
    return (
      <g>
        <rect x={30} y={600 - H} width={100} height={H} fill={o.color ?? '#8C7A64'} />
        {H > 60 ? <polygon points={`30,${600 - H} 130,${600 - H} 80,${600 - H - 60}`} fill={o.roof ?? '#6E5E4A'} /> : null}
        {Array.from({length: Math.floor(H / 70)}).map((_, i) => (
          <rect key={i} x={68} y={600 - 50 - i * 70} width={24} height={34} rx={12} fill="#3A3026" />
        ))}
      </g>
    );
  },
};

/** Ground cut-away with a buried channel. opts: reveal [from,to] (the channel lights up), cover [from,to]. */
const Buried: Draw = {
  vb: [1000, 600],
  draw: ({t, o}) => {
    const r = prog(t, o.reveal, 0);
    return (
      <g>
        <rect x={0} y={0} width={1000} height={600} fill="#C9A06A" />
        <rect x={0} y={170} width={1000} height={160} fill="#B48A55" />
        <rect x={0} y={330} width={1000} height={270} fill="#9A7445" />
        <path d="M0 0 C200 -10 400 20 600 4 C800 -8 900 10 1000 0 L1000 40 L0 40 Z" fill="#E9C27A" />
        <path d="M220 300 C320 420 680 420 780 300 C700 340 300 340 220 300 Z" fill="#7FE0FF" opacity={0.15 + 0.85 * r} />
        <path d="M220 300 C320 420 680 420 780 300" stroke="#7FE0FF" strokeWidth={10} fill="none" opacity={r} />
        {r > 0
          ? Array.from({length: 6}).map((_, i) => {
              const x = ((i * 120 + t * 70) % 560) + 220;
              return <rect key={i} x={x} y={330 + (i % 3) * 14} width={50} height={6} rx={3} fill="#FFFFFF" opacity={0.5 * r} />;
            })
          : null}
      </g>
    );
  },
};

Object.assign(FIGS, {
  pyramid: Pyramid, sun: Sun, earth: Earth, palm: Palm, dunes: Dunes, river: River, egyptian: Egyptian, boat: Boat,
  block: Block, sledge: Sledge, ramp: Ramp, ufo: Ufo, scroll: Scroll, satellite: Satellite, drillsite: DrillSite,
  pollen: Pollen, reeds: Reeds, magnifier: Magnifier, branchmap: BranchMap, egyptmap: EgyptMap, cave: Cave, tower: Tower,
  buried: Buried,
});

export const ANCIENT_FIGS = true;
