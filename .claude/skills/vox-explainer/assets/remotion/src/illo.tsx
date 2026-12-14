// Paper cut-out illustrations drawn in code (SVG): people, planes, props, machines.
// Each figure is flat colour shapes under one "cut paper" filter: a slightly rough edge, a cream
// paper border, paper grain and a drop shadow. Characters are generic cartoons labelled by role,
// never likenesses of real people. All times are absolute film seconds.
import React, {useId} from 'react';
import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS} from './theme';

type Opts = Record<string, any>;
type Ctx = {t: number; o: Opts};
type Draw = {vb: [number, number]; draw: (c: Ctx) => React.ReactNode};

const lerpKeys = (keys: [number, number][] | undefined, t: number, dflt: number) => {
  if (!keys || !keys.length) return dflt;
  if (keys.length === 1) return keys[0][1];
  return interpolate(t, keys.map((k) => k[0]), keys.map((k) => k[1]), {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
  });
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const srcOf = (s: string) => (/^(https?:|data:)/.test(s) ? s : staticFile(s));

// ------------------------------------------------------------------ people
const SKIN = ['#F1C7A5', '#D9A07A', '#B57A52', '#8A5A3C'];

const hairPath = (style: string) => {
  switch (style) {
    case 'side':
      return 'M68 88 C66 50 92 38 116 40 C140 42 156 58 152 92 C146 74 134 64 112 66 C96 68 84 60 78 70 C74 76 72 84 68 88 Z';
    case 'grey':
      return 'M70 84 C70 52 94 42 112 42 C134 42 152 56 150 84 C144 70 132 60 110 60 C92 60 78 68 70 84 Z';
    case 'bun':
      return 'M68 96 C62 52 94 40 112 40 C134 40 158 56 152 98 C146 72 132 62 110 62 C90 62 76 72 68 96 Z M96 36 C96 20 128 20 128 36 C128 46 96 46 96 36 Z';
    case 'curly':
      return 'M66 90 C58 70 70 46 88 44 C92 32 112 30 120 38 C134 32 152 44 150 60 C162 70 156 88 152 92 C146 72 132 62 110 62 C90 62 76 72 66 90 Z';
    default: // short
      return 'M70 86 C68 52 92 40 112 40 C136 40 154 54 150 86 C144 70 132 62 110 62 C92 62 78 70 70 86 Z';
  }
};

const Hand: React.FC<{x: number; y: number; skin: string}> = ({x, y, skin}) => <circle cx={x} cy={y} r={13} fill={skin} />;

const HeldProp: React.FC<{kind?: string; x: number; y: number}> = ({kind, x, y}) => {
  if (!kind) return null;
  switch (kind) {
    case 'briefcase':
      return (
        <g transform={`translate(${x - 38} ${y + 4})`}>
          <rect x={22} y={-8} width={32} height={14} rx={5} fill="none" stroke="#4A2E1A" strokeWidth={6} />
          <rect x={0} y={4} width={76} height={52} rx={6} fill="#7A4A26" />
          <rect x={0} y={22} width={76} height={6} fill="#5E3519" />
          <rect x={33} y={18} width={10} height={12} rx={2} fill="#E8C547" />
        </g>
      );
    case 'papers':
      return (
        <g transform={`translate(${x - 34} ${y - 50}) rotate(-8)`}>
          <rect x={6} y={6} width={62} height={80} fill="#E8E4DA" />
          <rect x={0} y={0} width={62} height={80} fill="#FBF8F1" />
          {[14, 24, 34, 44, 54, 64].map((yy) => (
            <rect key={yy} x={8} y={yy} width={yy === 14 ? 30 : 46} height={4} fill="#9A968C" />
          ))}
        </g>
      );
    case 'gavel':
      return (
        <g transform={`translate(${x} ${y}) rotate(-20)`}>
          <rect x={-5} y={-70} width={10} height={80} rx={4} fill="#8B5A2B" />
          <rect x={-30} y={-96} width={60} height={30} rx={8} fill="#6B3E1C" />
          <rect x={-30} y={-86} width={60} height={6} fill="#E8C547" />
        </g>
      );
    case 'magnifier':
      return (
        <g transform={`translate(${x} ${y}) rotate(-35)`}>
          <rect x={-6} y={-10} width={12} height={56} rx={5} fill="#3B3B3B" />
          <circle cx={0} cy={-48} r={36} fill="#BFE6F2" fillOpacity={0.75} stroke="#2E2E2E" strokeWidth={10} />
          <path d="M-18 -60 Q-8 -72 6 -70" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'phone':
      return (
        <g transform={`translate(${x - 18} ${y - 50})`}>
          <rect width={36} height={64} rx={6} fill="#1E1E1E" />
          <rect x={4} y={7} width={28} height={48} rx={2} fill="#7FD3E6" />
        </g>
      );
    default:
      return null;
  }
};

/** A standing (or seated) cartoon figure. opts: role, skin, hair, hairColor, suit, tie, pants,
 * glasses, hold (right hand), holdL (left hand), armL/armR ([t, deg] keys), talk ([from,to] pairs),
 * seated, mood ('neutral' | 'smile' | 'frown' | 'shock'). */
const Person: Draw = {
  vb: [220, 460],
  draw: ({t, o}) => {
    const role = o.role ?? 'lawyer';
    const skin = o.skin ?? SKIN[0];
    const hairColor = o.hairColor ?? '#2B1D14';
    const judge = role === 'judge';
    const casual = role === 'passenger';
    const suit = o.suit ?? (judge ? '#16161A' : casual ? '#2F7D6E' : '#26365C');
    const pants = o.pants ?? (casual ? '#34557F' : suit);
    const tie = o.tie ?? '#C9161D';
    const seated = !!o.seated;
    // arm angles (degrees, 0 = hanging down, positive = forward/up to the figure's front)
    const aL = lerpKeys(o.armL, t, 8);
    const aR = lerpKeys(o.armR, t, -8);
    const blink = (t * 1.0 + (o.seed ?? 0)) % 3.7 < 0.12;
    const talking = (o.talk ?? []).some(([a, b]: [number, number]) => t >= a && t <= b);
    const mouthOpen = talking ? 4 + 5 * Math.abs(Math.sin(t * 17)) : 0;
    let mood = o.mood ?? 'neutral';
    for (const [mt, mm] of (o.moods ?? []) as [number, string][]) if (t >= mt) mood = mm;
    const legs = seated ? (
      <g>
        <rect x={70} y={300} width={110} height={34} rx={14} fill={pants} />
        <rect x={150} y={300} width={30} height={120} rx={12} fill={pants} />
        <rect x={74} y={322} width={110} height={30} rx={14} fill={pants} />
        <rect x={156} y={326} width={30} height={110} rx={12} fill={pants} />
        <ellipse cx={180} cy={440} rx={26} ry={12} fill="#1B1B1B" />
        <ellipse cx={186} cy={444} rx={26} ry={12} fill="#1B1B1B" />
      </g>
    ) : (
      <g>
        <rect x={80} y={296} width={28} height={146} rx={10} fill={pants} />
        <rect x={114} y={296} width={28} height={146} rx={10} fill={pants} />
        <ellipse cx={90} cy={446} rx={24} ry={11} fill="#1B1B1B" />
        <ellipse cx={132} cy={446} rx={24} ry={11} fill="#1B1B1B" />
      </g>
    );
    const sleeve = judge ? suit : casual ? suit : suit;
    const arm = (side: 'L' | 'R', ang: number, hold?: string) => {
      const sx = side === 'L' ? 62 : 158;
      return (
        <g transform={`rotate(${side === 'L' ? ang : -ang} ${sx} 162)`}>
          <rect x={sx - 15} y={150} width={30} height={judge ? 128 : 124} rx={14} fill={sleeve} />
          {judge ? <path d={`M${sx - 22} 250 L${sx + 22} 250 L${sx + 18} 282 L${sx - 18} 282 Z`} fill={suit} /> : null}
          <Hand x={sx} y={286} skin={skin} />
          <HeldProp kind={hold} x={sx} y={290} />
        </g>
      );
    };
    return (
      <g>
        {legs}
        {arm('L', aL, o.holdL)}
        {/* torso */}
        {judge ? (
          <path d="M56 150 Q110 132 164 150 L184 440 L36 440 Z" fill={suit} />
        ) : (
          <path d="M58 156 Q60 142 80 138 L140 138 Q160 142 162 156 L158 312 L62 312 Z" fill={suit} />
        )}
        {judge ? (
          <g>
            <path d="M92 142 L110 176 L128 142 Z" fill="#F4F1EA" />
            <rect x={104} y={150} width={12} height={34} fill="#F4F1EA" />
          </g>
        ) : casual ? (
          <g>
            <path d="M88 140 Q110 168 132 140 Z" fill="#F4F1EA" />
            <rect x={60} y={292} width={100} height={18} rx={6} fill="#25645A" />
          </g>
        ) : (
          <g>
            <path d="M90 138 L110 210 L130 138 Z" fill="#F4F1EA" />
            <path d="M105 146 L115 146 L120 222 L110 236 L100 222 Z" fill={tie} />
            <path d="M80 138 L110 214 L92 222 L72 160 Z" fill="#000" fillOpacity={0.18} />
            <path d="M140 138 L110 214 L128 222 L148 160 Z" fill="#000" fillOpacity={0.18} />
            <circle cx={110} cy={260} r={4} fill="#000" fillOpacity={0.35} />
          </g>
        )}
        {/* neck + head */}
        <rect x={99} y={118} width={22} height={26} rx={6} fill={skin} />
        <circle cx={70} cy={96} r={9} fill={skin} />
        <circle cx={150} cy={96} r={9} fill={skin} />
        <ellipse cx={110} cy={90} rx={40} ry={46} fill={skin} />
        <path d={hairPath(o.hair ?? 'short')} fill={hairColor} />
        {/* face */}
        <g transform={blink ? 'translate(0 92) scale(1 0.15) translate(0 -92)' : undefined}>
          <circle cx={96} cy={92} r={4.5} fill="#1E1E1E" />
          <circle cx={124} cy={92} r={4.5} fill="#1E1E1E" />
        </g>
        <path d={mood === 'frown' ? 'M88 78 L104 82 M132 78 L116 82' : 'M88 80 L104 78 M116 78 L132 80'} stroke="#2B1D14" strokeWidth={4} strokeLinecap="round" />
        {o.glasses ? (
          <g fill="none" stroke="#1E1E1E" strokeWidth={3}>
            <circle cx={96} cy={92} r={11} />
            <circle cx={124} cy={92} r={11} />
            <path d="M107 92 L113 92" />
          </g>
        ) : null}
        {mood === 'shock' ? (
          <ellipse cx={110} cy={116} rx={7} ry={9} fill="#5A1E1E" />
        ) : mouthOpen > 0 ? (
          <ellipse cx={110} cy={115} rx={8} ry={mouthOpen} fill="#5A1E1E" />
        ) : (
          <path d={mood === 'smile' ? 'M98 112 Q110 124 122 112' : mood === 'frown' ? 'M98 120 Q110 110 122 120' : 'M100 115 Q110 119 120 115'} stroke="#5A1E1E" strokeWidth={4} fill="none" strokeLinecap="round" />
        )}
        {arm('R', aR, o.hold)}
      </g>
    );
  },
};

// ------------------------------------------------------------------ vehicles and places
const Plane: Draw = {
  vb: [640, 230],
  draw: ({o}) => {
    const body = o.body ?? '#F4F1EA';
    const accent = o.accent ?? '#D7262E';
    return (
      <g>
        <path d="M120 150 L300 150 L190 222 L150 222 Z" fill="#8C939C" />
        <path d="M40 112 Q40 84 90 80 L560 74 Q630 80 634 112 Q630 142 560 148 L90 146 Q40 142 40 112 Z" fill={body} />
        <path d="M44 118 L630 112 Q626 140 560 146 L90 144 Q48 140 44 118 Z" fill="#D9D4C8" />
        <path d="M60 84 L30 10 L80 10 L150 80 Z" fill={accent} />
        <path d="M70 120 L600 114" stroke={accent} strokeWidth={9} />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={170 + i * 26} y={92} width={12} height={15} rx={6} fill="#2E3C50" />
        ))}
        <path d="M584 86 Q612 90 620 104 L586 104 Z" fill="#2E3C50" />
        <path d="M260 118 L420 118 L330 196 L290 196 Z" fill="#A5ACB5" />
        <ellipse cx={360} cy={168} rx={44} ry={17} fill="#6F7680" />
        <ellipse cx={398} cy={168} rx={8} ry={14} fill="#2E2E2E" />
      </g>
    );
  },
};

const Cart: Draw = {
  vb: [170, 230],
  draw: () => (
    <g>
      <rect x={20} y={0} width={130} height={14} rx={7} fill="#5E6670" />
      <rect x={10} y={14} width={150} height={186} rx={10} fill="#C8CDD3" />
      <rect x={10} y={14} width={150} height={26} fill="#D7262E" />
      {[56, 96, 136, 176].map((y) => (
        <g key={y}>
          <rect x={22} y={y - 10} width={126} height={30} rx={4} fill="#B3B9C0" />
          <rect x={70} y={y + 1} width={30} height={7} rx={3} fill="#6F7680" />
        </g>
      ))}
      {[30, 140].map((x) => (
        <g key={x}>
          <circle cx={x} cy={214} r={14} fill="#2E2E2E" />
          <circle cx={x} cy={214} r={5} fill="#9AA1AA" />
        </g>
      ))}
    </g>
  ),
};

const Seat: Draw = {
  vb: [140, 260],
  draw: ({o}) => (
    <g>
      <rect x={20} y={0} width={100} height={170} rx={30} fill={o.color ?? '#2E5AAC'} />
      <rect x={34} y={10} width={72} height={40} rx={12} fill="#F4F1EA" />
      <rect x={10} y={160} width={120} height={50} rx={16} fill={o.color ?? '#2E5AAC'} />
      <rect x={10} y={150} width={18} height={60} rx={8} fill="#24478A" />
      <rect x={60} y={210} width={20} height={44} fill="#5E6670" />
    </g>
  ),
};

const Cabin: Draw = {
  vb: [1080, 900],
  draw: () => (
    <g>
      <rect x={0} y={0} width={1080} height={900} fill="#E7E1D3" />
      <path d="M0 0 L1080 0 L1080 150 Q540 210 0 150 Z" fill="#CFC7B6" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={40 + i * 210} y={40} width={180} height={80} rx={14} fill="#BDB4A1" />
          <rect x={40 + i * 210} y={104} width={180} height={10} fill="#A89F8B" />
        </g>
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={`w${i}`}>
          <rect x={110 + i * 250} y={250} width={90} height={130} rx={45} fill="#7FB6E6" stroke="#B9B1A0" strokeWidth={14} />
          <ellipse cx={140 + i * 250} cy={300} rx={22} ry={10} fill="#FFFFFF" fillOpacity={0.8} />
        </g>
      ))}
      <rect x={0} y={760} width={1080} height={140} fill="#4A5260" />
      <rect x={0} y={760} width={1080} height={16} fill="#3A404C" />
      <path d="M0 830 L1080 830" stroke="#D7262E" strokeWidth={6} strokeDasharray="30 22" />
    </g>
  ),
};

const Skyline: Draw = {
  vb: [1080, 520],
  draw: () => {
    const b = [
      [0, 260, 130, '#5C6E8C'], [120, 180, 110, '#3E4E6A'], [220, 300, 90, '#6E7F9C'], [300, 90, 120, '#2E3C50'],
      [410, 220, 100, '#566887'], [500, 140, 80, '#3E4E6A'], [570, 40, 90, '#26324A'], [650, 200, 120, '#5C6E8C'],
      [760, 120, 100, '#3E4E6A'], [850, 240, 110, '#6E7F9C'], [950, 170, 130, '#4A5B7A'],
    ] as [number, number, number, string][];
    return (
      <g>
        {b.map(([x, y, w, c], i) => (
          <g key={i}>
            <rect x={x} y={y} width={w} height={520 - y} fill={c} />
            {Array.from({length: Math.floor((520 - y - 30) / 34)}).map((_, r) =>
              Array.from({length: Math.floor((w - 20) / 26)}).map((__, k) => (
                <rect key={`${r}-${k}`} x={x + 14 + k * 26} y={y + 20 + r * 34} width={12} height={16}
                  fill={(r * 7 + k * 3 + i) % 5 === 0 ? '#F2D27A' : '#8FA0BC'} fillOpacity={0.85} />
              )),
            )}
          </g>
        ))}
        <path d="M600 40 L615 0 L630 40 Z" fill="#26324A" />
        <rect x={612} y={-40} width={6} height={44} fill="#26324A" />
      </g>
    );
  },
};

const Courthouse: Draw = {
  vb: [620, 470],
  draw: () => (
    <g>
      <path d="M20 120 L310 10 L600 120 Z" fill="#F3EEE2" />
      <path d="M70 110 L310 30 L550 110 Z" fill="#B9C4D2" />
      <circle cx={310} cy={82} r={22} fill="#C9A84A" />
      <rect x={30} y={120} width={560} height={34} fill="#E9E2D0" />
      <rect x={30} y={146} width={560} height={8} fill="#CFC6AF" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i}>
          <rect x={40 + i * 92} y={164} width={80} height={220} fill="#7E8EA5" /><rect x={58 + i * 92} y={164} width={44} height={220} fill="#F7F3EA" />
          <rect x={52 + i * 92} y={156} width={56} height={14} fill="#DDD4BF" />
          {[0, 1, 2].map((k) => <rect key={k} x={64 + i * 92 + k * 13} y={172} width={5} height={204} fill="#D6CDB6" />)}
        </g>
      ))}
      <rect x={30} y={384} width={560} height={22} fill="#D9D0BA" />
      <rect x={10} y={406} width={600} height={22} fill="#CFC6AF" />
      <rect x={0} y={428} width={620} height={24} fill="#C2B89F" />
    </g>
  ),
};

// ------------------------------------------------------------------ props and evidence
/** A case card: folded paper with a typed case name. opts: title, sub, xAt (red X), color. */
const Card: Draw = {
  vb: [360, 220],
  draw: ({t, o}) => {
    const k = o.xAt != null ? clamp01((t - o.xAt) / 0.18) : 0;
    return (
      <g>
        <path d="M0 0 L320 0 L360 40 L360 220 L0 220 Z" fill={o.color ?? '#FBF8F1'} />
        <path d="M320 0 L320 40 L360 40 Z" fill="#DCD6C8" />
        <rect x={22} y={24} width={70} height={8} fill="#C9161D" fillOpacity={0.8} />
        <text x={22} y={96} fontFamily={FONTS.typewriter} fontSize={o.size ?? 44} fill="#1E1E1E">{o.title ?? 'CASE'}</text>
        {o.sub ? <text x={22} y={140} fontFamily={FONTS.typewriter} fontSize={24} fill="#5A5A5A">{o.sub}</text> : null}
        {[168, 186, 204].map((y) => <rect key={y} x={22} y={y - 6} width={y === 204 ? 180 : 300} height={5} fill="#BDB8AD" />)}
        {k > 0 ? (
          <g stroke="#C9161D" strokeWidth={22} strokeLinecap="round" opacity={0.92}>
            <path d={`M40 30 L${40 + 280 * Math.min(1, k * 2)} ${30 + 170 * Math.min(1, k * 2)}`} />
            {k > 0.5 ? <path d={`M320 30 L${320 - 280 * (k - 0.5) * 2} ${30 + 170 * (k - 0.5) * 2}`} /> : null}
          </g>
        ) : null}
      </g>
    );
  },
};

/** Laptop with a chat that types itself. opts: msgs [{at, who: 'user' | 'bot', lines}]. */
const Laptop: Draw = {
  vb: [600, 420],
  draw: ({t, o}) => {
    const msgs: {at: number; who: string; lines: number}[] = o.msgs ?? [];
    let y = 44;
    return (
      <g>
        <rect x={60} y={0} width={480} height={330} rx={18} fill="#2A2F38" />
        <rect x={80} y={20} width={440} height={290} rx={6} fill="#F7F7F4" />
        <rect x={80} y={20} width={440} height={30} fill="#E4E6EA" />
        {[0, 1, 2].map((i) => <circle key={i} cx={98 + i * 16} cy={35} r={5} fill={['#E06C5C', '#E8C547', '#6CC072'][i]} />)}
        {msgs.map((m, i) => {
          const k = clamp01((t - m.at) / 0.35);
          const h = 22 + m.lines * 16;
          const top = (y += i === 0 ? 20 : 0) && y;
          y += h + 14;
          if (k <= 0) return null;
          const user = m.who === 'user';
          const w = 250;
          const x = user ? 500 - w : 100;
          return (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 12})`}>
              <rect x={x} y={top} width={w} height={h} rx={14} fill={user ? '#4E72D6' : '#E4E6EA'} />
              {!user ? <circle cx={x - 0} cy={top} r={0} /> : null}
              {Array.from({length: m.lines}).map((_, l) => {
                const typed = clamp01((t - m.at - 0.2 - l * 0.35) / 0.35);
                return <rect key={l} x={x + 16} y={top + 14 + l * 16} width={(l === m.lines - 1 ? 120 : 210) * typed} height={8} rx={4} fill={user ? '#DCE6FF' : '#8D939C'} />;
              })}
            </g>
          );
        })}
        <path d="M0 336 L600 336 L570 372 L30 372 Z" fill="#3A404C" />
        <rect x={250} y={336} width={100} height={10} rx={5} fill="#2A2F38" />
      </g>
    );
  },
};

/** Phone frame (screen area: x 24..276, y 70..520 in a 300x580 box). */
const Phone: Draw = {
  vb: [300, 580],
  draw: () => (
    <g>
      <rect x={0} y={0} width={300} height={580} rx={42} fill="#1C1E22" />
      <rect x={14} y={60} width={272} height={470} rx={10} fill="#F7F7F4" />
      <rect x={110} y={24} width={80} height={14} rx={7} fill="#33363C" />
      <circle cx={150} cy={556} r={12} fill="#33363C" />
    </g>
  ),
};

/** The machine: a box robot with a screen face that spits word tiles. opts: look ([t, -1..1]). */
const Machine: Draw = {
  vb: [380, 440],
  draw: ({t, o}) => {
    const look = lerpKeys(o.look, t, Math.sin(t * 0.8) * 0.4);
    const blink = (t * 1.1) % 4.1 < 0.12;
    const gear = (t * 90) % 360;
    const glow = 0.6 + 0.4 * Math.sin(t * 6);
    return (
      <g>
        <rect x={180} y={0} width={10} height={50} fill="#3A404C" />
        <circle cx={185} cy={8} r={14} fill="#C9161D" fillOpacity={glow} />
        {[60, 320].map((cx, i) => (
          <g key={i} transform={`rotate(${i ? -gear : gear} ${cx} 250)`}>
            <circle cx={cx} cy={250} r={46} fill="#C9A84A" />
            {Array.from({length: 8}).map((_, k) => (
              <rect key={k} x={cx - 9} y={196} width={18} height={20} fill="#C9A84A" transform={`rotate(${k * 45} ${cx} 250)`} />
            ))}
            <circle cx={cx} cy={250} r={14} fill="#8A6E2A" />
          </g>
        ))}
        <rect x={50} y={50} width={280} height={360} rx={34} fill="#1FB8B2" />
        <rect x={50} y={330} width={280} height={80} rx={20} fill="#178F8A" />
        <rect x={80} y={84} width={220} height={150} rx={20} fill="#16222E" />
        <g transform={blink ? 'translate(0 150) scale(1 0.12) translate(0 -150)' : undefined}>
          <rect x={128 + look * 18} y={128} width={30} height={44} rx={12} fill="#4FE8E2" />
          <rect x={222 + look * 18} y={128} width={30} height={44} rx={12} fill="#4FE8E2" />
        </g>
        <rect x={130} y={196} width={120} height={10} rx={5} fill="#4FE8E2" fillOpacity={0.6} />
        <rect x={100} y={258} width={180} height={22} rx={11} fill="#0E1A22" />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={110 + i * 50} cy={370} r={12} fill={['#E8C547', '#F4F1EA', '#C9161D', '#F4F1EA'][i]} />)}
      </g>
    );
  },
};

/** A word tile, optionally with a likelihood bar under it (opts: word, bar 0..1, barAt, hot). */
const Tile: Draw = {
  vb: [300, 150],
  draw: ({t, o}) => {
    const k = o.barAt != null ? clamp01((t - o.barAt) / 0.5) : 1;
    const w = Math.max(60, Math.min(300, (o.word?.length ?? 4) * 26 + 40));
    return (
      <g>
        <rect x={(300 - w) / 2} y={0} width={w} height={84} rx={8} fill={o.hot ? '#D6CC34' : '#FBF8F1'} />
        <text x={150} y={58} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={o.size ?? 44} fill="#1E1E1E">{o.word}</text>
        {o.bar != null ? (
          <g>
            <rect x={20} y={106} width={260} height={22} rx={11} fill="#BDB8AD" />
            <rect x={20} y={106} width={260 * o.bar * k} height={22} rx={11} fill={o.hot ? '#C9161D' : '#4E72D6'} />
          </g>
        ) : null}
      </g>
    );
  },
};

/** Gavel on its block. opts: strikes [t...] (the hammer comes down at each). */
const Gavel: Draw = {
  vb: [420, 300],
  draw: ({t, o}) => {
    let ang = 38;
    for (const s of o.strikes ?? []) {
      if (t >= s - 0.35 && t < s) ang = interpolate(t, [s - 0.35, s], [38, 0], {easing: Easing.in(Easing.cubic)});
      else if (t >= s && t < s + 0.5) ang = interpolate(t, [s, s + 0.5], [0, 30], {easing: Easing.out(Easing.cubic)});
    }
    const hit = (o.strikes ?? []).some((s: number) => t >= s && t < s + 0.25);
    return (
      <g>
        <ellipse cx={230} cy={262} rx={130} ry={30} fill="#5E3519" />
        <rect x={100} y={232} width={260} height={30} rx={14} fill="#7A4A26" />
        {hit ? (
          <g stroke="#E8C547" strokeWidth={10} strokeLinecap="round">
            <path d="M90 210 L50 180" /><path d="M370 210 L410 180" /><path d="M230 200 L230 160" />
          </g>
        ) : null}
        <g transform={`rotate(${ang} 380 210)`}>
          <rect x={200} y={196} width={190} height={22} rx={10} fill="#8B5A2B" />
          <rect x={150} y={150} width={90} height={110} rx={18} fill="#6B3E1C" />
          <rect x={150} y={186} width={90} height={14} fill="#E8C547" />
          <rect x={150} y={214} width={90} height={14} fill="#E8C547" />
        </g>
      </g>
    );
  },
};

const Money: Draw = {
  vb: [420, 260],
  draw: ({o}) => (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${(i % 2) * 8} ${200 - i * 30})`}>
          <rect x={20} y={0} width={380} height={50} rx={6} fill={i % 2 ? '#4E8F5A' : '#5FA36B'} />
          <rect x={30} y={8} width={360} height={34} rx={4} fill="none" stroke="#2F6B3A" strokeWidth={3} />
        </g>
      ))}
      <rect x={160} y={40} width={100} height={210} fill="#F4F1EA" />
      <text x={210} y={160} textAnchor="middle" fontFamily={FONTS.label} fontSize={44} fill="#C9161D" transform="rotate(-90 210 150)">{o.text ?? '$5,000'}</text>
    </g>
  ),
};

const Envelope: Draw = {
  vb: [220, 150],
  draw: () => (
    <g>
      <rect x={0} y={0} width={220} height={150} rx={8} fill="#F3EAD3" />
      <path d="M0 0 L110 86 L220 0" fill="none" stroke="#CDBF9C" strokeWidth={6} />
      <path d="M0 150 L84 66 M220 150 L136 66" stroke="#CDBF9C" strokeWidth={4} />
      <circle cx={110} cy={86} r={18} fill="#C9161D" />
    </g>
  ),
};

/** Hourglass with sand running out (opts: from, to seconds). */
const Hourglass: Draw = {
  vb: [180, 280],
  draw: ({t, o}) => {
    const k = clamp01((t - (o.from ?? 0)) / Math.max(0.1, (o.to ?? 3) - (o.from ?? 0)));
    return (
      <g>
        <rect x={0} y={0} width={180} height={22} rx={6} fill="#7A4A26" />
        <rect x={0} y={258} width={180} height={22} rx={6} fill="#7A4A26" />
        <rect x={10} y={22} width={12} height={236} fill="#5E3519" />
        <rect x={158} y={22} width={12} height={236} fill="#5E3519" />
        <path d="M34 26 L146 26 Q146 100 96 140 Q146 180 146 254 L34 254 Q34 180 84 140 Q34 100 34 26 Z" fill="#DDEFF5" fillOpacity={0.9} />
        <path d={`M${44 + 40 * k} ${40 + 80 * k} L${136 - 40 * k} ${40 + 80 * k} L90 132 Z`} fill="#E0B25A" />
        <path d={`M40 250 L140 250 L${140 - 30 * (1 - k)} ${250 - 70 * k} L${40 + 30 * (1 - k)} ${250 - 70 * k} Z`} fill="#E0B25A" />
        {k < 1 ? <rect x={88} y={132} width={4} height={118 - 70 * k} fill="#E0B25A" /> : null}
      </g>
    );
  },
};

const Shelf: Draw = {
  vb: [460, 380],
  draw: () => {
    const colors = ['#7A2E2E', '#2E5A3C', '#26365C', '#8A6E2A', '#5C2E5A', '#2E4A5A'];
    return (
      <g>
        <rect x={0} y={0} width={460} height={380} rx={8} fill="#6B4527" />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={16} y={16 + r * 120} width={428} height={104} fill="#4A2E1A" />
            {Array.from({length: 13}).map((_, i) => {
              const h = 74 + ((i * 7 + r * 3) % 4) * 7;
              return (
                <g key={i}>
                  <rect x={22 + i * 32} y={16 + r * 120 + 104 - h} width={28} height={h} fill={colors[(i + r) % 6]} />
                  <rect x={22 + i * 32} y={16 + r * 120 + 104 - h + 14} width={28} height={6} fill="#E8C547" fillOpacity={0.8} />
                </g>
              );
            })}
          </g>
        ))}
      </g>
    );
  },
};

/** Comic burst with a word (opts: text, color). */
const Burst: Draw = {
  vb: [340, 300],
  draw: ({o}) => {
    const pts = Array.from({length: 24}).map((_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const r = i % 2 ? 90 : 150;
      return `${170 + Math.cos(a) * r * 1.1},${150 + Math.sin(a) * r * 0.9}`;
    }).join(' ');
    return (
      <g>
        <polygon points={pts} fill={o.color ?? '#E8C547'} />
        <text x={170} y={168} textAnchor="middle" fontFamily={FONTS.label} fontSize={o.size ?? 58} fill="#C9161D">{o.text ?? 'BAM!'}</text>
      </g>
    );
  },
};

const Question: Draw = {
  vb: [200, 300],
  draw: ({o}) => (
    <text x={100} y={250} textAnchor="middle" fontFamily={FONTS.title} fontWeight={900} fontSize={300} fill={o.color ?? '#C9161D'}>?</text>
  ),
};

/** Speech bubble with text lines (opts: lines [..], size, tail 'left' | 'right' | 'down'). */
const Bubble: Draw = {
  vb: [700, 300],
  draw: ({o}) => {
    const lines: string[] = o.lines ?? ['...'];
    const tail = o.tail ?? 'down';
    return (
      <g>
        <rect x={0} y={0} width={700} height={240} rx={60} fill={o.fill ?? '#FBF8F1'} />
        {tail === 'down' ? <path d="M320 236 L350 300 L400 236 Z" fill={o.fill ?? '#FBF8F1'} /> : null}
        {tail === 'left' ? <path d="M90 230 L40 300 L170 236 Z" fill={o.fill ?? '#FBF8F1'} /> : null}
        {tail === 'right' ? <path d="M610 230 L660 300 L530 236 Z" fill={o.fill ?? '#FBF8F1'} /> : null}
        {lines.map((l, i) => (
          <text key={i} x={350} y={120 - (lines.length - 1) * (o.size ?? 52) * 0.6 + i * (o.size ?? 52) * 1.2 + 18} textAnchor="middle"
            fontFamily={o.font === 'label' ? FONTS.label : FONTS.title} fontStyle={o.font === 'label' ? undefined : 'italic'} fontWeight={700} fontSize={o.size ?? 52} fill={o.ink ?? '#1E1E1E'}>{l}</text>
        ))}
      </g>
    );
  },
};

const Bench: Draw = {
  vb: [900, 330],
  draw: () => (
    <g>
      <rect x={0} y={0} width={900} height={40} rx={8} fill="#5E3519" />
      <rect x={20} y={40} width={860} height={290} fill="#7A4A26" />
      {[0, 1, 2].map((i) => <rect key={i} x={60 + i * 280} y={80} width={220} height={210} rx={8} fill="#6B3E1C" />)}
      <circle cx={450} cy={185} r={70} fill="#C9A84A" />
      <circle cx={450} cy={185} r={52} fill="#8A6E2A" />
      <path d="M450 145 L462 175 L494 175 L468 194 L478 226 L450 206 L422 226 L432 194 L406 175 L438 175 Z" fill="#E8C547" />
    </g>
  ),
};

const Bin: Draw = {
  vb: [200, 250],
  draw: () => (
    <g>
      <rect x={0} y={0} width={200} height={26} rx={8} fill="#5E6670" />
      <path d="M14 26 L186 26 L166 250 L34 250 Z" fill="#8C939C" />
      {[60, 100, 140].map((x) => <rect key={x} x={x - 4} y={50} width={8} height={176} rx={4} fill="#6F7680" />)}
    </g>
  ),
};

const Book: Draw = {
  vb: [300, 380],
  draw: ({o}) => (
    <g>
      <rect x={20} y={0} width={280} height={380} rx={10} fill="#F4F1EA" />
      <rect x={0} y={0} width={280} height={372} rx={10} fill={o.color ?? '#7A1E24'} />
      <rect x={0} y={0} width={30} height={372} fill="#5A1418" />
      <rect x={60} y={60} width={190} height={4} fill="#E8C547" />
      <rect x={60} y={300} width={190} height={4} fill="#E8C547" />
      {(o.lines ?? ['MATA', 'v.', 'AVIANCA']).map((l: string, i: number) => (
        <text key={i} x={155} y={140 + i * 58} textAnchor="middle" fontFamily={FONTS.title} fontWeight={700} fontSize={46} fill="#E8C547">{l}</text>
      ))}
      <text x={155} y={280} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={22} fill="#E8C547">{o.sub ?? '2023'}</text>
    </g>
  ),
};

/** A framed picture (polaroid) of another figure: opts.inner = {fig, opts}. */
const Frame: Draw = {
  vb: [300, 360],
  draw: (c) => {
    const inner = FIGS[c.o.inner?.fig as string];
    const [vw, vh] = inner ? inner.vb : [1, 1];
    const s = Math.min(240 / vw, 250 / vh);
    return (
      <g>
        <rect x={0} y={0} width={300} height={360} fill="#FBF8F1" />
        <rect x={20} y={20} width={260} height={260} fill={c.o.bg ?? '#B9D3E3'} />
        {inner ? (
          <g transform={`translate(${150 - (vw * s) / 2} ${280 - vh * s}) scale(${s})`}>{inner.draw({t: c.t, o: c.o.inner.opts ?? {}})}</g>
        ) : null}
        <text x={150} y={330} textAnchor="middle" fontFamily={FONTS.typewriter} fontSize={c.o.size ?? 26} fill="#1E1E1E">{c.o.caption ?? ''}</text>
      </g>
    );
  },
};

export const FIGS: Record<string, Draw> = {
  person: Person, plane: Plane, cart: Cart, seat: Seat, cabin: Cabin, skyline: Skyline, courthouse: Courthouse,
  card: Card, laptop: Laptop, phone: Phone, machine: Machine, tile: Tile, gavel: Gavel, money: Money,
  envelope: Envelope, hourglass: Hourglass, shelf: Shelf, burst: Burst, question: Question, bubble: Bubble,
  bench: Bench, bin: Bin, book: Book, frame: Frame,
};

export type FigProps = {
  fig: string;
  x: number;
  y: number;
  /** Width in world px (height follows the figure's aspect). */
  w: number;
  at?: number;
  /** Seconds the figure leaves (shrinks away). */
  outAt?: number;
  rot?: number;
  flip?: boolean;
  /** How it arrives: pop (default), drop, left, right, bottom, none. */
  enter?: 'pop' | 'drop' | 'left' | 'right' | 'bottom' | 'none';
  /** Timed positions: the figure travels between them (walk, fly, slide). */
  path?: {t: number; x: number; y: number; rot?: number}[];
  /** Walking bob while it travels along the path. */
  walk?: boolean;
  /** Gentle idle sway in degrees (default 1.2; 0 for objects that sit still). */
  sway?: number;
  /** Paper edge on/off (scenery like the cabin looks better without the cut-out border). */
  edge?: boolean;
  opts?: Opts;
  z?: number;
  /** Shake (world px) between [from, to] seconds, for hits. */
  shake?: [number, number, number];
  /** Unmount after this second (the camera has left), to keep renders fast. */
  until?: number;
};

/** Places a figure in the world with the cut-paper look and its entrance/exit/motion. */
export const Fig: React.FC<FigProps> = ({
  fig, x, y, w, at = 0, outAt, rot = 0, flip = false, enter = 'pop', path, walk = false, sway = 1.2, edge = true, opts = {}, z, shake, until,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const id = 'f' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const d = FIGS[fig];
  if (!d || t < at - 0.01 || (until != null && t > until)) return null;
  const [vw, vh] = d.vb;
  const h = (w * vh) / vw;
  const p = spring({frame: frame - Math.round(at * fps), fps, config: {damping: 12, stiffness: 170, mass: 0.8}});
  const out = outAt != null ? clamp01((t - outAt) / 0.25) : 0;
  if (out >= 1) return null;
  let px = x;
  let py = y;
  let pr = rot;
  let moving = false;
  if (path && path.length) {
    const ts = path.map((k) => k.t);
    const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)} as const;
    px = path.length > 1 ? interpolate(t, ts, path.map((k) => k.x), ease) : path[0].x;
    py = path.length > 1 ? interpolate(t, ts, path.map((k) => k.y), ease) : path[0].y;
    pr = path.length > 1 ? interpolate(t, ts, path.map((k) => k.rot ?? rot), ease) : path[0].rot ?? rot;
    moving = t > ts[0] && t < ts[ts.length - 1];
  }
  let sc = 1;
  let dx = 0;
  let dy = 0;
  let op = 1;
  const q = 1 - p;
  if (enter === 'pop') sc = 0.35 + 0.65 * p;
  if (enter === 'drop') dy = -260 * q;
  if (enter === 'left') dx = -900 * q;
  if (enter === 'right') dx = 900 * q;
  if (enter === 'bottom') dy = 900 * q;
  if (enter === 'none') op = clamp01((t - at) / 0.2);
  sc *= 1 - out;
  const bob = walk && moving ? -Math.abs(Math.sin(t * 9)) * 14 : 0;
  const sw = Math.sin(t * 1.4 + x * 0.01) * sway + (walk && moving ? Math.sin(t * 9) * 3 : 0);
  if (shake && t >= shake[0] && t <= shake[1]) {
    dx += Math.sin(t * 90) * shake[2];
    dy += Math.cos(t * 77) * shake[2] * 0.6;
  }
  return (
    <div
      style={{
        position: 'absolute', left: px + dx - w / 2, top: py + dy + bob - h / 2, width: w, height: h, zIndex: z, opacity: op,
        transform: `rotate(${pr + sw}deg) scale(${sc})`, transformOrigin: '50% 100%',
      }}
    >
      <svg width={w} height={h} viewBox={`0 0 ${vw} ${vh}`} style={{overflow: 'visible'}}>
        <defs>
          <filter id={id} x="-15%" y="-15%" width="130%" height="135%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={7} result="warp" />
            <feDisplacementMap in="SourceGraphic" in2="warp" scale={edge ? 3.5 : 0} xChannelSelector="R" yChannelSelector="G" result="rough" />
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={3} result="grainN" />
            <feColorMatrix in="grainN" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.45 0.26" result="grainA" />
            <feComposite in="grainA" in2="rough" operator="in" result="grain" />
            <feMorphology in="rough" operator="dilate" radius={edge ? 5 * (vw / w) : 0} result="fat" />
            <feFlood floodColor="#F6F1E6" result="cream" />
            <feComposite in="cream" in2="fat" operator="in" result="border" />
            <feGaussianBlur in="fat" stdDeviation={7 * (vw / w)} result="sb" />
            <feOffset in="sb" dx={7 * (vw / w)} dy={10 * (vw / w)} result="so" />
            <feFlood floodColor="#000" floodOpacity={0.32} />
            <feComposite in2="so" operator="in" result="shadow" />
            <feMerge>
              <feMergeNode in="shadow" />
              {edge ? <feMergeNode in="border" /> : null}
              <feMergeNode in="rough" />
              <feMergeNode in="grain" />
            </feMerge>
          </filter>
        </defs>
        <g filter={`url(#${id})`} transform={flip ? `translate(${vw} 0) scale(-1 1)` : undefined}>
          {d.draw({t, o: opts})}
        </g>
      </svg>
    </div>
  );
};

/** A real image (court page, screenshot) shown inside a figure-like frame is just an Img; kept for reuse. */
export const FigImage: React.FC<{src: string; w: number}> = ({src: s, w}) => <Img src={srcOf(s)} style={{width: w, display: 'block'}} />;

// ------------------------------------------------------------------ backgrounds
/** Cork board with a wooden frame (investigation scenes). Centre x,y; size w,h in world px. */
export const Board: React.FC<{x: number; y: number; w: number; h: number; at?: number; frame?: boolean; until?: number}> = ({x, y, w, h, at = 0, frame = true, until}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at - 0.01 || (until != null && t > until)) return null;
  const op = clamp01((t - at) / 0.25);
  const cork = {
    backgroundColor: '#B98250',
    backgroundImage: [
      'radial-gradient(circle at 20% 30%, rgba(90,52,22,0.55) 0 1.6px, transparent 2.4px)',
      'radial-gradient(circle at 70% 60%, rgba(232,190,140,0.55) 0 1.4px, transparent 2.2px)',
      'radial-gradient(circle at 45% 80%, rgba(110,66,30,0.5) 0 2.2px, transparent 3px)',
      'radial-gradient(circle at 85% 15%, rgba(70,40,16,0.45) 0 1.2px, transparent 2px)',
      'radial-gradient(ellipse at 50% 50%, rgba(255,220,170,0.18), rgba(60,30,10,0.35))',
    ].join(', '),
    backgroundSize: '23px 19px, 17px 29px, 31px 27px, 13px 11px, 100% 100%',
  };
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op,
      boxShadow: '14px 20px 40px rgba(0,0,0,0.4)', border: frame ? '34px solid #6B4527' : undefined,
      borderRadius: 6, boxSizing: 'border-box', ...cork}}>
      {frame ? <div style={{position: 'absolute', inset: 0, boxShadow: 'inset 0 0 0 4px #4A2E1A, inset 10px 14px 30px rgba(0,0,0,0.45)'}} /> : null}
    </div>
  );
};

/** A flat coloured paper panel (sky, wall, floor) with a torn edge. */
export const Panel: React.FC<{x: number; y: number; w: number; h: number; fill: string; at?: number; seed?: string; rot?: number; torn?: boolean; gradient?: string; until?: number}> = ({
  x, y, w, h, fill, at = 0, seed = 'pn', rot = 0, torn = true, gradient, until,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at - 0.01 || (until != null && t > until)) return null;
  const p = spring({frame: f - Math.round(at * fps), fps, config: {damping: 16, stiffness: 140}});
  const clip = torn ? tornPolygonLocal(w, h, seed) : undefined;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${rot}deg) translateY(${(1 - p) * 60}px)`, opacity: Math.min(1, p * 1.5)}}>
      <div style={{position: 'absolute', inset: 0, background: gradient ?? fill, clipPath: clip}} />
    </div>
  );
};

const rnd = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
};
const tornPolygonLocal = (w: number, h: number, seed: string, rough = 10, step = 18) => {
  const pts: string[] = [];
  const j = (k: string) => (rnd(`${seed}${k}`) - 0.5) * 2;
  const edge = (n: number, fxy: (i: number) => [number, number], nx: number, ny: number, tag: string) => {
    for (let i = 0; i < n; i++) {
      const [px, py] = fxy(i);
      const off = j(`${tag}${i}`) * rough;
      pts.push(`${(px + nx * off).toFixed(1)}px ${(py + ny * off).toFixed(1)}px`);
    }
  };
  const nx = Math.max(2, Math.round(w / step));
  const ny = Math.max(2, Math.round(h / step));
  edge(nx, (i) => [(i / nx) * w, rough], 0, 1, 't');
  edge(ny, (i) => [w - rough, (i / ny) * h], -1, 0, 'r');
  edge(nx, (i) => [w - (i / nx) * w, h - rough], 0, -1, 'b');
  edge(ny, (i) => [rough, h - (i / ny) * h], 1, 0, 'l');
  return `polygon(${pts.join(', ')})`;
};

/** Karaoke captions from word timings: 1–3 words at a time, the spoken word lit. Screen space. */
export type CapWord = {w: string; s: number; e: number};
export const Captions: React.FC<{words: CapWord[]; y?: number; size?: number; hide?: [number, number][]}> = ({words, y = 1560, size = 82, hide = []}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  // group into chunks: break on punctuation, pauses > 0.3 s, or 3 words / 16 chars
  const chunks: CapWord[][] = [];
  let cur: CapWord[] = [];
  words.forEach((wd, i) => {
    const prev = words[i - 1];
    const len = cur.reduce((n, c) => n + c.w.length + 1, 0);
    if (cur.length && (cur.length >= 3 || len + wd.w.length > 16 || (prev && wd.s - prev.e > 0.3) || /[.,?!:;]$/.test(prev?.w ?? ''))) {
      chunks.push(cur);
      cur = [];
    }
    cur.push(wd);
  });
  if (cur.length) chunks.push(cur);
  const ch = chunks.find((c, i) => t >= c[0].s - 0.05 && t < (chunks[i + 1]?.[0].s ?? c[c.length - 1].e + 0.6) - 0.05 && t < c[c.length - 1].e + 0.6);
  if (!ch) return null;
  const k = spring({frame: f - Math.round((ch[0].s - 0.05) * fps), fps, config: {damping: 14, stiffness: 260}});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - size, textAlign: 'center', transform: `scale(${0.85 + 0.15 * k})`, pointerEvents: 'none'}}>
      {ch.map((wd, i) => {
        const on = t >= wd.s - 0.03;
        const lit = on && t < wd.e + 0.12;
        return (
          <span key={i} style={{
            fontFamily: FONTS.label, fontSize: size, lineHeight: 1.1, margin: '0 20px', textTransform: 'uppercase',
            color: lit ? '#F5D531' : '#FFFFFF',
            WebkitTextStroke: '14px #111', paintOrder: 'stroke fill', textShadow: '0 8px 0 rgba(0,0,0,0.35)',
            display: 'inline-block', transform: lit ? 'translateY(-4px) scale(1.06)' : undefined,
          }}>{wd.w.replace(/[.,;:]$/, '')}</span>
        );
      })}
    </div>
  );
};

/** A chat message bubble (HTML text, wraps). side 'user' = right, blue; 'bot' = left, grey with a
 * small machine avatar. hl: a substring that gets a yellow marker at hlAt. */
export const ChatBubble: React.FC<{text: string; x: number; y: number; w: number; side?: 'user' | 'bot'; at?: number; size?: number; hl?: string; hlAt?: number; until?: number}> = ({
  text, x, y, w, side = 'bot', at = 0, size = 36, hl, hlAt = 0, until,
}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at - 0.01 || (until != null && t > until)) return null;
  const p = spring({frame: f - Math.round(at * fps), fps, config: {damping: 13, stiffness: 200}});
  const user = side === 'user';
  // the bot "types" for 0.35 s (three dots), then the words appear
  const typing = !user && t < at + 0.35;
  const hk = hl ? clamp01((t - hlAt) / 0.4) : 0;
  let body: React.ReactNode = text;
  if (hl && text.includes(hl)) {
    const [a, b] = [text.indexOf(hl), text.indexOf(hl) + hl.length];
    body = (
      <>
        {text.slice(0, a)}
        <span style={{backgroundImage: `linear-gradient(90deg, rgba(240,214,40,0.95) ${hk * 100}%, transparent ${hk * 100}%)`, borderRadius: 6}}>{text.slice(a, b)}</span>
        {text.slice(b)}
      </>
    );
  }
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: y, width: w, display: 'flex', justifyContent: user ? 'flex-end' : 'flex-start',
      transform: `translateY(-50%) scale(${0.6 + 0.4 * p})`, transformOrigin: user ? '100% 50%' : '0% 50%', opacity: clamp01(p * 2)}}>
      {!user ? (
        <div style={{width: size * 1.5, height: size * 1.5, borderRadius: '50%', background: '#1FB8B2', flexShrink: 0, marginRight: 14, alignSelf: 'flex-end',
          boxShadow: '3px 5px 10px rgba(0,0,0,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: size * 0.18}}>
          <div style={{width: size * 0.22, height: size * 0.34, borderRadius: 4, background: '#16222E'}} />
          <div style={{width: size * 0.22, height: size * 0.34, borderRadius: 4, background: '#16222E'}} />
        </div>
      ) : null}
      <div style={{
        background: user ? '#3E6BE0' : '#ECEDEF', color: user ? '#FFFFFF' : '#1E1E1E', fontFamily: 'Helvetica, Arial, "Liberation Sans", "DejaVu Sans", sans-serif', fontWeight: 600,
        fontSize: size, lineHeight: 1.25, padding: `${size * 0.45}px ${size * 0.6}px`, borderRadius: size * 0.8,
        borderBottomRightRadius: user ? size * 0.15 : size * 0.8, borderBottomLeftRadius: user ? size * 0.8 : size * 0.15,
        boxShadow: '4px 6px 14px rgba(0,0,0,0.18)', maxWidth: w - (user ? 0 : size * 1.5 + 14),
      }}>
        {typing ? <span style={{letterSpacing: 8, fontSize: size * 1.2}}>{'•'.repeat(1 + (Math.floor(t * 8) % 3))}</span> : body}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ end card (visual only)
const Bell: React.FC<{size: number; ring: number}> = ({size, ring}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    <g transform={`rotate(${ring} 50 12)`}>
      <path d="M50 10 C30 10 24 28 24 44 L24 62 L14 74 L86 74 L76 62 L76 44 C76 28 70 10 50 10 Z" fill="#F5D531" stroke="#1E1E1E" strokeWidth={5} strokeLinejoin="round" />
      <circle cx={50} cy={84} r={9} fill="#F5D531" stroke="#1E1E1E" strokeWidth={5} />
      <circle cx={50} cy={8} r={5} fill="#1E1E1E" />
    </g>
    {Math.abs(ring) > 4 ? (
      <g stroke="#1E1E1E" strokeWidth={5} strokeLinecap="round">
        <path d="M8 30 L-4 24" /><path d="M6 46 L-8 46" /><path d="M92 30 L104 24" /><path d="M94 46 L108 46" />
      </g>
    ) : null}
  </svg>
);

const Pointer: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 80 100">
    <path d="M30 6 C30 0 40 0 40 6 L40 44 L44 42 C46 36 54 36 55 42 L58 42 C60 37 68 37 68 44 L70 46 C72 41 79 42 79 49 L79 70 C79 88 68 98 52 98 L44 98 C34 98 28 92 22 84 L6 62 C2 56 8 50 14 54 L30 66 Z"
      fill="#F1C7A5" stroke="#1E1E1E" strokeWidth={4} strokeLinejoin="round" />
    <path d="M30 80 L66 80 L66 98 L30 98 Z" fill="#26365C" />
  </svg>
);

/** Subscribe + bell end card, screen space, over everything. Visual only (no narration):
 * the frame dims, a paper card drops in, a hand taps SUBSCRIBE (it turns to SUBSCRIBED), then
 * taps the bell, which rings. Starts at `at`, lasts `dur` seconds. */
export const EndCard: React.FC<{at: number; dur?: number; line?: string; handle?: string}> = ({at, dur = 3.6, line = 'NEW CASE EVERY DAY', handle}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  if (t < at) return null;
  const k = (s: number) => spring({frame: f - Math.round((at + s) * fps), fps, config: {damping: 12, stiffness: 170}});
  const dim = clamp01((t - at) / 0.3) * 0.6;
  const card = k(0.05);
  const btn = k(0.3);
  const tapSub = at + 1.15;
  const tapBell = at + 2.05;
  const subbed = t >= tapSub;
  // the hand: enters from bottom right, presses the button, then the bell
  const hx = interpolate(t, [at + 0.5, tapSub - 0.05, tapSub + 0.35, tapBell - 0.05, at + dur], [760, 420, 470, 790, 900], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const hy = interpolate(t, [at + 0.5, tapSub - 0.05, tapSub + 0.35, tapBell - 0.05, at + dur], [1500, 1030, 1080, 1030, 1500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const press = (tp: number) => (t >= tp - 0.05 && t < tp + 0.12 ? 0.9 : 1);
  const ringT = t - tapBell;
  const ring = ringT > 0 && ringT < 1.2 ? Math.sin(ringT * 28) * 22 * (1 - ringT / 1.2) : 0;
  const bellPop = k(1.5);
  const burst = clamp01((t - tapSub) / 0.4);
  const out = clamp01((t - (at + dur - 0.25)) / 0.25);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out * 0}}>
      <AbsoluteFill style={{background: `rgba(10,12,16,${dim})`}} />
      <div style={{position: 'absolute', left: 90, width: 900, top: 620, height: 640, transform: `translateY(${(1 - card) * -900}px) rotate(${(1 - card) * -8 - 1.5}deg)`,
        background: '#F4EFE3', boxShadow: '16px 22px 40px rgba(0,0,0,0.45)', borderRadius: 10, clipPath: tornPolygonLocal(900, 640, 'endcard', 9, 22)}}>
        <div style={{position: 'absolute', top: 60, width: '100%', textAlign: 'center', fontFamily: FONTS.label, fontSize: 50, letterSpacing: 4, color: '#1E1E1E'}}>{line}</div>
        {handle ? <div style={{position: 'absolute', top: 132, width: '100%', textAlign: 'center', fontFamily: FONTS.typewriter, fontSize: 40, color: '#5A5A5A'}}>{handle}</div> : null}
        {/* subscribe button */}
        <div style={{position: 'absolute', left: 70, top: 300, width: 580, height: 140, borderRadius: 70, background: subbed ? '#3A3A3A' : '#E1251B',
          transform: `scale(${(0.4 + 0.6 * btn) * press(tapSub)})`, boxShadow: '6px 9px 0 rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.label, fontSize: subbed ? 48 : 58, color: '#FFFFFF', letterSpacing: subbed ? 1 : 3, whiteSpace: 'nowrap'}}>
          {subbed ? 'SUBSCRIBED' : 'SUBSCRIBE'}
          {subbed ? <svg width={44} height={44} viewBox="0 0 24 24" style={{marginLeft: 14}}><path d="M4 12.5l5 5L20 6.5" fill="none" stroke="#FFFFFF" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
        </div>
        {/* bell */}
        <div style={{position: 'absolute', left: 680, top: 290, width: 160, height: 160, borderRadius: 80, background: '#FFFFFF', boxShadow: '6px 9px 0 rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(0.3 + 0.7 * bellPop) * press(tapBell)})`}}>
          <Bell size={104} ring={ring} />
        </div>
        {t >= tapBell ? (
          <div style={{position: 'absolute', left: 0, top: 500, width: 900, textAlign: 'center', whiteSpace: 'nowrap', letterSpacing: 2, fontFamily: FONTS.label, fontSize: 40, color: '#C9161D', opacity: clamp01((t - tapBell) / 0.2)}}>ALL NOTIFICATIONS ON</div>
        ) : null}
        {/* paper confetti at the first tap */}
        {burst > 0 && burst < 1
          ? Array.from({length: 14}).map((_, i) => {
              const a = (i / 14) * Math.PI * 2;
              const r = 60 + burst * 230;
              return <div key={i} style={{position: 'absolute', left: 360 + Math.cos(a) * r, top: 370 + Math.sin(a) * r * 0.7, width: 22, height: 12,
                background: ['#F5D531', '#E1251B', '#4E72D6', '#1FB8B2'][i % 4], transform: `rotate(${i * 47 + burst * 300}deg)`, opacity: 1 - burst}} />;
            })
          : null}
      </div>
      <div style={{position: 'absolute', left: hx - 40, top: hy, transform: `scale(${t >= tapSub - 0.05 && t < tapSub + 0.12 ? 0.9 : 1}) rotate(-12deg)`, opacity: clamp01((t - at - 0.5) / 0.2)}}>
        <Pointer size={150} />
      </div>
    </AbsoluteFill>
  );
};
