// The Take Lead Africa mark, rebuilt as clean vector art: Africa and Madagascar from Natural Earth (public domain)
// and three rising figures in the logo's own colours, sky = Discover, orange = Grow, yellow = Lead.
import React from 'react';
import GEO from './geo.json';
import {C} from './theme';

export const AF = GEO.africa as {w: number; h: number; d: string; mada: string; pts: number[][]};
export const NG = GEO.nigeria as {w: number; h: number; d: string; calabar: number[]};
const BODY = 'M -2.45 -1.55 C -2.0 0.55 -1.05 1.95 0.15 2.45 C 1.35 2.0 2.05 0.75 2.2 -0.75 C 1.55 0.25 0.95 0.95 0.1 1.05 C -0.95 0.95 -1.75 -0.05 -2.45 -1.55 Z';
export const FIGS: [string, string, number, number, number, number][] = [
  ['discover', C.sky, 560, 765, 60, -18],
  ['grow', C.orange, 700, 520, 68, 16],
  ['lead', C.yellow, 640, 255, 86, -10],
];

let uid = 0;
export const Mark: React.FC<{
  width: number; fill?: string; mada?: string; rim?: string; rimW?: number; draw?: number; fillK?: number; figs?: number[]; figRise?: number[]; sweep?: number; style?: React.CSSProperties;
}> = ({width, fill = C.navy, mada = C.mada, rim, rimW = 5, draw = 1, fillK = 1, figs = [1, 1, 1], figRise, sweep = -1, style}) => {
  const id = React.useMemo(() => `af${uid++}`, []);
  const pad = 24; const vb = `${-pad} ${-pad} ${AF.w + 2 * pad} ${AF.h + 2 * pad}`;
  const h = (width * (AF.h + 2 * pad)) / (AF.w + 2 * pad);
  return (
    <svg width={width} height={h} viewBox={vb} style={{overflow: 'visible', ...style}}>
      <defs>
        <clipPath id={id}><path d={AF.d} /></clipPath>
        <linearGradient id={id + 'sw'} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset={Math.max(0, sweep - 0.12)} stopColor="#fff" stopOpacity={0} />
          <stop offset={Math.max(0, sweep)} stopColor="#fff" stopOpacity={0.55} />
          <stop offset={Math.min(1, sweep + 0.12)} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={AF.d} fill={fill} fillOpacity={fillK} stroke={rim ?? fill} strokeWidth={rimW} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d={AF.mada} fill={mada} fillOpacity={fillK} />
      <g clipPath={`url(#${id})`}>
        {FIGS.map(([n, col, x, y, s, r], i) => {
          const k = figs[i]; if (k <= 0) return null;
          const rise = figRise ? figRise[i] : 0;
          const sw = 16 / s;
          return (
            <g key={n} transform={`translate(${x} ${y + rise}) rotate(${r}) scale(${s * k})`} opacity={Math.min(1, k * 3)}>
              <path d={BODY} fill={col} stroke={fill} strokeWidth={sw} paintOrder="stroke" strokeLinejoin="round" />
              <circle cx={0.05} cy={0.05} r={0.6} fill={col} stroke={fill} strokeWidth={sw} paintOrder="stroke" />
            </g>
          );
        })}
        {sweep > -0.2 && sweep < 1.2 && <rect x={-pad} y={-pad} width={AF.w + 2 * pad} height={AF.h + 2 * pad} fill={`url(#${id}sw)`} />}
      </g>
    </svg>
  );
};
