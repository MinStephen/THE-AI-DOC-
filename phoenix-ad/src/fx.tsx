import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile} from 'remotion';
import {C, FPS, LOGO_AR} from './theme';

// ---------- timing helpers ----------
export const expoOut = Easing.bezier(0.16, 1, 0.3, 1);
export const expoIn = Easing.bezier(0.7, 0, 0.84, 0);
export const inOut = Easing.bezier(0.65, 0, 0.35, 1);

export const io = (
  f: number, a: number, b: number, from = 0, to = 1, easing: (t: number) => number = expoOut,
) => interpolate(f, [a, b], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const snap = (f: number, start: number, stiffness = 260, damping = 14) =>
  spring({frame: f - start, fps: FPS, config: {stiffness, damping, mass: 0.6}});

// decaying impact shake from a list of hit frames
export const shake = (f: number, hits: number[], amp = 22, len = 7) => {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    const t = f - h;
    if (t < 0 || t > len) continue;
    const k = amp * (1 - t / len) ** 2;
    x += (random(`sx${h}${f}`) - 0.5) * 2 * k;
    y += (random(`sy${h}${f}`) - 0.5) * 2 * k;
    r += (random(`sr${h}${f}`) - 0.5) * 0.12 * k;
  }
  return `translate(${x}px, ${y}px) rotate(${r}deg)`;
};

// ---------- brand logo (never redrawn: always the official bitmap) ----------
export const Logo: React.FC<{width: number; style?: React.CSSProperties}> = ({width, style}) => (
  <Img
    src={staticFile('phoenix-logo.png')}
    style={{width, height: width / LOGO_AR, display: 'block', ...style}}
  />
);

// ---------- backgrounds ----------
export const Grid: React.FC<{color: string; step?: number; opacity?: number; offset?: number}> = ({
  color, step = 60, opacity = 0.18, offset = 0,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      backgroundSize: `${step}px ${step}px`,
      backgroundPosition: `${offset}px ${offset}px`,
    }}
  />
);

export const Rings: React.FC<{
  cx: number; cy: number; radii: number[]; color: string; width?: number; progress?: number; opacity?: number;
}> = ({cx, cy, radii, color, width = 2, progress = 1, opacity = 1}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {radii.map((r, i) => (
      <circle
        key={i} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width}
        pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress}
        transform={`rotate(-90 ${cx} ${cy})`}
      />
    ))}
  </svg>
);

// corner brackets + measurement ticks, like the app's frame
export const Ticks: React.FC<{
  x: number; y: number; w: number; h: number; color: string; len?: number; flicker?: number; f?: number;
}> = ({x, y, w, h, color, len = 46, flicker = 0, f = 0}) => {
  const vis = (k: number) => (flicker > 0 && random(`t${k}${Math.floor(f / 2)}`) < flicker ? 0 : 1);
  const s = {stroke: color, strokeWidth: 4, fill: 'none', strokeLinecap: 'square' as const};
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <path d={`M${x} ${y + len} V${y} H${x + len}`} {...s} opacity={vis(1)} />
      <path d={`M${x + w - len} ${y} H${x + w} V${y + len}`} {...s} opacity={vis(2)} />
      <path d={`M${x + w} ${y + h - len} V${y + h} H${x + w - len}`} {...s} opacity={vis(3)} />
      <path d={`M${x + len} ${y + h} H${x} V${y + h - len}`} {...s} opacity={vis(4)} />
      {Array.from({length: 9}).map((_, i) => (
        <line key={i} x1={x + (w / 10) * (i + 1)} x2={x + (w / 10) * (i + 1)} y1={y - 18} y2={y - (i % 3 === 1 ? 34 : 26)}
          stroke={color} strokeWidth={2} opacity={vis(10 + i) * 0.8} />
      ))}
      <path d={`M${x + w + 26} ${y + h / 2 - 12} v24 M${x + w + 14} ${y + h / 2} h24`} stroke={color} strokeWidth={2} opacity={vis(30)} />
      <path d={`M${x - 26} ${y + h / 2 - 12} v24 M${x - 38} ${y + h / 2} h24`} stroke={color} strokeWidth={2} opacity={vis(31)} />
    </svg>
  );
};

export const SpeedLines: React.FC<{f: number; color: string; dir?: 1 | -1; opacity?: number; count?: number; vertical?: boolean}> = ({
  f, color, dir = 1, opacity = 1, count = 26, vertical = false,
}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {Array.from({length: count}).map((_, i) => {
      const lane = random(`sl${i}`) * (vertical ? 1080 : 1920);
      const len = 180 + random(`sll${i}`) * 520;
      const speed = 160 + random(`sls${i}`) * 140;
      const span = (vertical ? 1920 : 1080) + len * 2;
      const p = ((f * speed + random(`slo${i}`) * span) % span) - len;
      const pos = dir === 1 ? p : (vertical ? 1920 : 1080) - p;
      const thick = 2 + random(`slw${i}`) * 5;
      return vertical ? (
        <rect key={i} x={lane} y={pos} width={thick} height={len} fill={color} />
      ) : (
        <rect key={i} x={pos} y={lane} width={len} height={thick} fill={color} />
      );
    })}
  </svg>
);

// gold feather-shaped particles bursting from an origin
export const Feathers: React.FC<{
  f: number; start: number; x: number; y: number; count?: number; seed?: string; spread?: number;
  life?: number; rise?: number; size?: number; color?: string; angle?: number; cone?: number;
}> = ({f, start, x, y, count = 22, seed = 'fe', spread = 620, life = 26, rise = 180, size = 46, color = C.gold, angle = -90, cone = 360}) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  const p = t / life;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      {Array.from({length: count}).map((_, i) => {
        const a = ((angle + (random(`${seed}a${i}`) - 0.5) * cone) * Math.PI) / 180;
        const d = spread * (0.35 + random(`${seed}d${i}`) * 0.65) * expoOut(p);
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d - rise * p * p;
        const s = size * (0.45 + random(`${seed}s${i}`) * 0.8) * (1 - p * 0.4);
        const rot = (a * 180) / Math.PI + 90 + p * (random(`${seed}r${i}`) - 0.5) * 260;
        const op = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
        return (
          <g key={i} transform={`translate(${px} ${py}) rotate(${rot}) scale(${s / 60})`} opacity={op}>
            <path d="M0 -30 C9 -14 9 12 0 30 C-9 12 -9 -14 0 -30 Z" fill={color} />
            <path d="M0 -24 V30" stroke={C.green} strokeOpacity={0.35} strokeWidth={1.6} />
          </g>
        );
      })}
    </svg>
  );
};

// flat triangular shards flying apart
export const Shards: React.FC<{f: number; start: number; x: number; y: number; colors: string[]; count?: number; seed?: string; spread?: number; life?: number}> = ({
  f, start, x, y, colors, count = 30, seed = 'sh', spread = 900, life = 10,
}) => {
  const t = f - start;
  if (t < 0 || t > life) return null;
  const p = t / life;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {Array.from({length: count}).map((_, i) => {
        const a = random(`${seed}a${i}`) * Math.PI * 2;
        const d = spread * (0.2 + random(`${seed}d${i}`) * 0.8) * expoOut(p);
        const s = 30 + random(`${seed}s${i}`) * 110;
        const rot = random(`${seed}r${i}`) * 360 + p * 300 * (i % 2 ? 1 : -1);
        const k = (n: string) => (random(`${seed}${n}${i}`) - 0.5) * s;
        return (
          <polygon key={i}
            points={`${k('p1')},${-s / 2} ${s / 2},${k('p2')} ${k('p3')},${s / 2}`}
            fill={colors[i % colors.length]}
            transform={`translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d}) rotate(${rot}) scale(${1 - p * 0.6})`}
            opacity={1 - Math.max(0, p - 0.6) / 0.4}
          />
        );
      })}
    </svg>
  );
};

export const Flash: React.FC<{f: number; at: number; len?: number; color?: string; peak?: number}> = ({f, at, len = 4, color = C.white, peak = 0.9}) => {
  const t = f - at;
  if (t < 0 || t > len) return null;
  return <AbsoluteFill style={{background: color, opacity: peak * (1 - t / len)}} />;
};

// ---------- line icons (viewBox 0..100), drawn on with progress p ----------
const ICONS: Record<string, string[]> = {
  phone: ['M36 10 H64 Q72 10 72 18 V82 Q72 90 64 90 H36 Q28 90 28 82 V18 Q28 10 36 10 Z', 'M44 80 H56', 'M44 18 H56'],
  wallet: ['M16 30 H84 Q90 30 90 36 V80 Q90 86 84 86 H16 Q10 86 10 80 V36 Q10 30 16 30 Z', 'M18 30 L66 14 L72 30', 'M90 50 H68 Q62 50 62 56 V60 Q62 66 68 66 H90', 'M70 58 H71'],
  airtime: ['M30 12 H54 Q60 12 60 18 V82 Q60 88 54 88 H30 Q24 88 24 82 V18 Q24 12 30 12 Z', 'M38 79 H46', 'M70 36 Q77 44 70 52', 'M77 28 Q90 44 77 60'],
  data: ['M14 44 Q50 10 86 44', 'M27 57 Q50 34 73 57', 'M39 69 Q50 59 61 69', 'M50 80 H50.5'],
  power: ['M50 12 C31 12 22 28 26 43 C29 54 38 58 38 68 H62 C62 58 71 54 74 43 C78 28 69 12 50 12 Z', 'M40 77 H60', 'M44 86 H56', 'M53 26 L44 42 H56 L47 58'],
  tv: ['M18 28 H82 Q88 28 88 34 V72 Q88 78 82 78 H18 Q12 78 12 72 V34 Q12 28 18 28 Z', 'M36 12 L50 28 L64 12', 'M38 88 H62'],
  receipt: ['M24 10 H76 V90 L67 83 L59 90 L50 83 L41 90 L33 83 L24 90 Z', 'M35 30 H65', 'M35 44 H65', 'M35 58 H52', 'M58 66 L63 71 L72 60'],
  chart: ['M14 12 V86 H90', 'M26 74 V60', 'M42 74 V50', 'M58 74 V56', 'M74 74 V34', 'M22 52 L40 38 L56 44 L80 20', 'M70 20 H80 V30'],
  transfer: ['M14 36 H80', 'M66 22 L80 36 L66 50', 'M86 66 H20', 'M34 52 L20 66 L34 80'],
  shield: ['M50 8 L84 20 V46 C84 70 68 84 50 92 C32 84 16 70 16 46 V20 Z'],
  face: ['M14 30 V14 H30', 'M70 14 H86 V30', 'M86 70 V86 H70', 'M30 86 H14 V70', 'M38 38 V46', 'M62 38 V46', 'M50 42 V58 H45', 'M36 66 Q50 76 64 66'],
  pin: ['M20 28 H80 Q90 28 90 38 V62 Q90 72 80 72 H20 Q10 72 10 62 V38 Q10 28 20 28 Z', 'M28 50 H28.5', 'M43 50 H43.5', 'M57 50 H57.5', 'M72 50 H72.5'],
  fingerprint: ['M24 44 C28 28 40 18 50 18 C62 18 74 28 78 44', 'M28 72 C24 56 28 34 50 30 C72 34 76 56 72 72', 'M38 80 C34 64 36 46 50 44 C64 46 66 62 62 80', 'M50 58 V86'],
  lock: ['M24 46 H76 Q80 46 80 50 V84 Q80 88 76 88 H24 Q20 88 20 84 V50 Q20 46 24 46 Z', 'M34 46 V32 C34 14 66 14 66 32 V46', 'M50 62 V72'],
  tick: ['M22 52 L42 72 L80 30'],
  arrowUp: ['M50 86 V16', 'M28 38 L50 16 L72 38'],
};

export const Icon: React.FC<{
  name: keyof typeof ICONS | string; size: number; color: string; p?: number; width?: number; style?: React.CSSProperties;
}> = ({name, size, color, p = 1, width = 5, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}>
    {(ICONS[name] || []).map((d, i, arr) => {
      const local = Math.max(0, Math.min(1, p * arr.length - i * 0.6));
      return (
        <path key={i} d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
          pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local} />
      );
    })}
  </svg>
);

// text that slams in from a big scale with a hard settle
export const Slam: React.FC<{
  f: number; at: number; children: React.ReactNode; style?: React.CSSProperties; from?: number; dy?: number;
}> = ({f, at, children, style, from = 2.4, dy = 0}) => {
  const s = snap(f, at, 380, 22);
  if (f < at) return null;
  return (
    <div style={{transform: `translateY(${(1 - s) * dy}px) scale(${from + (1 - from) * s})`, opacity: Math.min(1, (f - at + 1) / 2), ...style}}>
      {children}
    </div>
  );
};
