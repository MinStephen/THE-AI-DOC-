import React from 'react';
import {C, SANS, SERIF, TYPE} from './theme';

// ---------- MoonPay mark, rebuilt from the @moonpay avatar ----------
export const MoonMark: React.FC<{size: number; square?: boolean; fg?: string; bg?: string; style?: React.CSSProperties}> = ({
  size, square = true, fg = C.white, bg = C.purple, style,
}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}>
    {square && <rect width={100} height={100} rx={13} fill={bg} />}
    <circle cx={43.5} cy={57} r={20.6} fill={fg} />
    <circle cx={69.2} cy={31} r={8.5} fill={fg} />
  </svg>
);

export const stickerFilter =
  'drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 14px 18px rgba(0,0,0,0.3))';

// ---------- colour stickers ----------
export type CoinKind = 'btc' | 'eth' | 'sol';
export const Coin: React.FC<{kind: CoinKind; size: number; style?: React.CSSProperties}> = ({kind, size, style}) => {
  const bg = kind === 'btc' ? C.btc : kind === 'eth' ? C.eth : '#0B0B14';
  const gid = `solg${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor={C.solA} />
          <stop offset="1" stopColor={C.solB} />
        </linearGradient>
      </defs>
      <circle cx={50} cy={50} r={48} fill={bg} />
      <circle cx={50} cy={50} r={41} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
      {kind === 'btc' && (
        <g transform="rotate(14 50 50)" fill="#fff">
          <rect x={42} y={19} width={4.5} height={10} rx={1} />
          <rect x={52} y={19} width={4.5} height={10} rx={1} />
          <rect x={42} y={71} width={4.5} height={10} rx={1} />
          <rect x={52} y={71} width={4.5} height={10} rx={1} />
          <text x={50} y={71} textAnchor="middle" style={{fontFamily: SANS, fontWeight: 800, fontSize: 58}}>B</text>
        </g>
      )}
      {kind === 'eth' && (
        <g>
          <polygon points="50,14 73,52 50,64 27,52" fill="#fff" />
          <polygon points="50,14 50,64 27,52" fill="rgba(255,255,255,0.72)" />
          <polygon points="50,69 73,56 50,87 27,56" fill="#fff" />
          <polygon points="50,69 50,87 27,56" fill="rgba(255,255,255,0.72)" />
        </g>
      )}
      {kind === 'sol' && (
        <g fill={`url(#${gid})`}>
          <polygon points="27,40 35,31 75,31 67,40" />
          <polygon points="27,46 67,46 75,55 35,55" />
          <polygon points="27,70 35,61 75,61 67,70" />
        </g>
      )}
    </svg>
  );
};

export const Rocket: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <svg width={size} height={size * 1.4} viewBox="0 0 100 140" style={style}>
    <path d="M38 104 Q50 136 62 104 Z" fill="#FFB020" />
    <path d="M43 104 Q50 124 57 104 Z" fill="#FFE07A" />
    <path d="M30 78 L14 104 L36 98 Z" fill={C.pink} />
    <path d="M70 78 L86 104 L64 98 Z" fill={C.pink} />
    <path d="M50 4 C74 24 76 66 66 104 H34 C24 66 26 24 50 4 Z" fill="#fff" stroke={C.deep} strokeWidth={3} />
    <circle cx={50} cy={50} r={13} fill={C.purple} stroke={C.deep} strokeWidth={3} />
    <path d="M50 4 C58 11 63 18 66 26 H34 C37 18 42 11 50 4 Z" fill={C.purple} />
    <rect x={44} y={92} width={12} height={12} rx={2} fill={C.pink} />
  </svg>
);

export const MoonSticker: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx={50} cy={50} r={47} fill={C.lilac} />
    <circle cx={36} cy={38} r={11} fill={C.lilac2} />
    <circle cx={64} cy={62} r={14} fill={C.lilac2} />
    <circle cx={64} cy={28} r={6} fill={C.lilac2} />
    <circle cx={30} cy={68} r={7} fill={C.lilac2} />
  </svg>
);

export const CardSticker: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <svg width={size} height={size * 0.64} viewBox="0 0 100 64" style={style}>
    <rect width={100} height={64} rx={8} fill={C.purple} />
    <rect x={10} y={20} width={16} height={12} rx={2} fill="#FFD25A" />
    <rect x={10} y={42} width={44} height={5} rx={2.5} fill="rgba(255,255,255,0.8)" />
    <rect x={60} y={42} width={22} height={5} rx={2.5} fill="rgba(255,255,255,0.5)" />
    <g transform="translate(78 12) scale(0.18)"><circle cx={43.5} cy={57} r={20.6} fill="#fff" /><circle cx={69.2} cy={31} r={8.5} fill="#fff" /></g>
  </svg>
);

export const Bank: React.FC<{size: number; color?: string; style?: React.CSSProperties}> = ({size, color = C.deep, style}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <path d="M50 8 L92 30 H8 Z" fill={color} />
    {[18, 36, 54, 72].map((x) => <rect key={x} x={x} y={36} width={10} height={40} rx={2} fill={color} />)}
    <rect x={6} y={80} width={88} height={10} rx={3} fill={color} />
  </svg>
);

// ---------- archival drawings (ink on paper) ----------
export const EngravedMoon: React.FC<{size: number}> = ({size}) => {
  const craters: [number, number, number][] = [[-42, -32, 18], [8, 38, 25], [-24, 58, 10], [34, -46, 12], [-62, 22, 9], [52, 12, 8], [-8, -64, 7]];
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220">
      <defs><clipPath id="emc"><circle r={100} /></clipPath></defs>
      <circle r={100} fill="#E2D6B9" />
      <g clipPath="url(#emc)" stroke={C.ink} fill="none">
        {Array.from({length: 16}).map((_, i) => {
          const x = 18 + i * 6.2;
          return <path key={i} d={`M${x} -110 Q${x + 14} 0 ${x} 110`} strokeWidth={1.4} opacity={0.25 + i * 0.04} />;
        })}
        {Array.from({length: 9}).map((_, i) => <path key={'d' + i} d={`M${46 + i * 7} -110 L${-20 + i * 7} 110`} strokeWidth={1.1} opacity={0.35} />)}
        {craters.map(([x, y, r], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={r} strokeWidth={2.2} />
            <path d={`M${x - r * 0.7} ${y + r * 0.2} A${r * 0.8} ${r * 0.8} 0 0 0 ${x + r * 0.5} ${y + r * 0.62}`} strokeWidth={1.4} />
          </g>
        ))}
      </g>
      <circle r={100} fill="none" stroke={C.ink} strokeWidth={3.5} />
    </svg>
  );
};

export const CardDrawing: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w * 0.64} viewBox="0 0 160 102" style={{overflow: 'visible'}}>
    <rect x={2} y={2} width={156} height={98} rx={10} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />
    <rect x={18} y={30} width={28} height={21} rx={3} fill="none" stroke={C.ink} strokeWidth={2.4} />
    <path d="M18 40 H46 M32 30 V51" stroke={C.ink} strokeWidth={1.6} />
    <path d="M60 34 Q66 40 60 46 M66 30 Q75 40 66 50" fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinecap="round" />
    <text x={18} y={76} style={{fontFamily: TYPE, fontSize: 15, fill: C.ink}}>••••  ••••  ••••  4242</text>
    <text x={18} y={92} style={{fontFamily: TYPE, fontSize: 10, fill: C.ink, opacity: 0.7}}>CARDHOLDER</text>
  </svg>
);

export const CoinDrawing: React.FC<{w: number}> = ({w}) => (
  <svg width={w} height={w} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    <circle cx={50} cy={50} r={47} fill="#F4EEDD" stroke={C.ink} strokeWidth={3} />
    <circle cx={50} cy={50} r={39} fill="none" stroke={C.ink} strokeWidth={1.6} strokeDasharray="3 3" />
    <g transform="rotate(12 50 50)" fill={C.ink}>
      <rect x={42} y={20} width={4} height={9} /><rect x={51} y={20} width={4} height={9} />
      <rect x={42} y={70} width={4} height={9} /><rect x={51} y={70} width={4} height={9} />
      <text x={49} y={70} textAnchor="middle" style={{fontFamily: SERIF, fontWeight: 700, fontSize: 54}}>B</text>
    </g>
  </svg>
);

// orthographic globe with dots popping in; pop(i) gives 0..1 scale per dot
export const Globe: React.FC<{size: number; dots: number; pop: (i: number) => number}> = ({size, dots, pop}) => {
  const r = 100;
  const pts = Array.from({length: dots}).map((_, i) => {
    const lon = (((0.5 + i * 0.7548777) % 1) - 0.5) * 150, lat = (((0.5 + i * 0.5698403) % 1) - 0.45) * 110;
    const a = (lon * Math.PI) / 180, b = (lat * Math.PI) / 180;
    return [r * Math.cos(b) * Math.sin(a), -r * Math.sin(b)];
  });
  return (
    <svg width={size} height={size} viewBox="-110 -110 220 220">
      <circle r={r} fill="rgba(28,26,22,0.05)" stroke={C.ink} strokeWidth={3} />
      {[30, 60, 85].map((rx) => <ellipse key={rx} rx={rx} ry={r} fill="none" stroke={C.ink} strokeWidth={1.3} opacity={0.6} />)}
      {[-60, -30, 0, 30, 60].map((lat) => {
        const y = -r * Math.sin((lat * Math.PI) / 180), rx = r * Math.cos((lat * Math.PI) / 180);
        return <ellipse key={lat} cx={0} cy={y} rx={rx} ry={rx * 0.12} fill="none" stroke={C.ink} strokeWidth={1.3} opacity={0.6} />;
      })}
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6.5 * pop(i)} fill={C.red} />)}
    </svg>
  );
};
