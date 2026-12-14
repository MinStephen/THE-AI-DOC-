// Paper pieces placed on the world. (x, y) is the piece's CENTER in world pixels; `at` is the
// absolute second (film time) it appears. Pieces without `at` are already there.
import React from 'react';
import {Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS, Palette} from './theme';
import {paperTexture} from './world';

export const src = (s: string) => (/^(https?:|data:)/.test(s) ? s : staticFile(s));

const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {t: frame / fps, frame, fps};
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Spring 0..1 starting at `at` seconds. */
const usePop = (at: number, damping = 13, stiffness = 170) => {
  const {frame, fps} = useT();
  return spring({frame: frame - Math.round(at * fps), fps, config: {damping, stiffness, mass: 0.8}});
};

const Placed: React.FC<{
  x: number;
  y: number;
  rot?: number;
  scale?: number;
  opacity?: number;
  shadow?: boolean;
  z?: number;
  children: React.ReactNode;
}> = ({x, y, rot = 0, scale = 1, opacity = 1, shadow = true, z, children}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${scale})`,
      opacity,
      zIndex: z,
      // box-shadow, not filter: drop-shadow. Many filtered layers make headless Chromium drop
      // tiles when rendering with concurrency > 1 (frames come out tiled 3x3).
      boxShadow: shadow ? '10px 14px 26px rgba(0,0,0,0.30)' : undefined,
    }}
  >
    {children}
  </div>
);

// ---------- geometry helpers ----------

/** Catmull-Rom spline through points -> SVG path (smooth hand-drawn strokes). */
export const smoothPath = (pts: [number, number][]) => {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
};

/** Densely sampled Catmull-Rom polyline (for routes whose head must be tracked). */
const sampleSpline = (pts: [number, number][], per = 24): [number, number][] => {
  if (pts.length < 3) return pts;
  const out: [number, number][] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let s = 0; s < per; s++) {
      const u = s / per;
      const u2 = u * u;
      const u3 = u2 * u;
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
};

/** Torn-paper polygon for a w x h rectangle (CSS clip-path), deterministic per seed. */
export const tornPolygon = (w: number, h: number, seed: string, rough = 9, step = 14) => {
  const pts: string[] = [];
  const j = (k: string) => (random(`${seed}${k}`) - 0.5) * 2;
  const bite = (k: string) => (random(`${seed}b${k}`) > 0.93 ? rough * 1.8 : 0);
  const edge = (n: number, f: (i: number) => [number, number], nx: number, ny: number, tag: string) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = f(i);
      const off = j(`${tag}${i}`) * rough + bite(`${tag}${i}`);
      pts.push(`${(x + nx * off).toFixed(1)}px ${(y + ny * off).toFixed(1)}px`);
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

// ---------- icons ----------

export const SkullIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <mask id={`skull-${color.replace('#', '')}`}>
      <rect width="100" height="100" fill="white" />
      <ellipse cx="34" cy="48" rx="11" ry="12" fill="black" />
      <ellipse cx="66" cy="48" rx="11" ry="12" fill="black" />
      <path d="M50 60 L44 71 L56 71 Z" fill="black" />
      <rect x="39" y="84" width="4" height="10" fill="black" />
      <rect x="48" y="84" width="4" height="10" fill="black" />
      <rect x="57" y="84" width="4" height="10" fill="black" />
    </mask>
    <g mask={`url(#skull-${color.replace('#', '')})`} fill={color}>
      <path d="M50 6 C24 6 10 24 10 44 C10 58 18 66 26 70 L26 94 L74 94 L74 70 C82 66 90 58 90 44 C90 24 76 6 50 6 Z" />
    </g>
  </svg>
);

const PersonIcon: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" fill={color}>
    <circle cx="50" cy="28" r="18" />
    <path d="M16 96 C16 66 30 52 50 52 C70 52 84 66 84 96 Z" />
  </svg>
);

// ---------- type pieces ----------

/** V1: serif title whose letters resolve from smeared ink to sharp, left to right. */
export const InkTitle: React.FC<{text: string; x: number; y: number; size?: number; at?: number; palette: Palette; rot?: number}> = ({
  text, x, y, size = 150, at = 0, palette, rot = 0,
}) => {
  const {t} = useT();
  const letters = [...text];
  return (
    <Placed x={x} y={y} rot={rot} shadow={false}>
      <div style={{fontFamily: FONTS.title, fontSize: size, color: palette.title, whiteSpace: 'nowrap', fontWeight: 600, fontStyle: 'italic'}}>
        {letters.map((ch, i) => {
          const p = clamp01((t - at - i * 0.05) / 0.55);
          const e = Easing.out(Easing.cubic)(p);
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: e,
                filter: e < 0.99 ? `blur(${((1 - e) * 16).toFixed(2)}px)` : undefined,
                transform: `translateX(${(1 - e) * -18}px) scaleX(${1 + (1 - e) * 0.35})`,
                whiteSpace: 'pre',
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </Placed>
  );
};

/** V4: highlighter box wipes on left to right, then the phrase settles on it. */
export const Highlight: React.FC<{text: string; x: number; y: number; size?: number; at?: number; dur?: number; palette: Palette; rot?: number}> = ({
  text, x, y, size = 90, at = 0, dur = 0.3, palette, rot = -1.5,
}) => {
  const {t} = useT();
  const wipe = Easing.out(Easing.quad)(clamp01((t - at) / dur));
  const ink = clamp01((t - at - dur * 0.4) / 0.25);
  return (
    <Placed x={x} y={y} rot={rot} shadow={false}>
      <div style={{position: 'relative', padding: `${size * 0.08}px ${size * 0.28}px`}}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: palette.highlight,
            opacity: 0.88,
            mixBlendMode: 'multiply',
            transform: `scaleX(${wipe})`,
            transformOrigin: 'left center',
            borderRadius: size * 0.05,
          }}
        />
        <div style={{position: 'relative', fontFamily: FONTS.body, fontWeight: 700, fontSize: size, color: palette.ink, opacity: ink, whiteSpace: 'nowrap'}}>
          {text}
        </div>
      </div>
    </Placed>
  );
};

/** V4: giant Didone numerals, typed digit by digit ('type') or counted up ('count'). */
export const Numerals: React.FC<{
  text: string; x: number; y: number; size?: number; at?: number; dur?: number; mode?: 'type' | 'count'; palette: Palette; color?: string;
}> = ({text, x, y, size = 380, at = 0, dur = 0.8, mode = 'type', palette, color}) => {
  const {t} = useT();
  let shown = text;
  if (mode === 'count') {
    const target = Number(text.replace(/[^0-9.]/g, '')) || 0;
    const p = Easing.out(Easing.cubic)(clamp01((t - at) / dur));
    const v = Math.round(target * p);
    shown = t < at ? '' : v.toLocaleString('en-US');
  }
  const chars = [...shown];
  const per = mode === 'type' ? dur / Math.max(1, chars.length) : 0;
  return (
    <Placed x={x} y={y} shadow={false}>
      <div style={{fontFamily: FONTS.numerals, fontWeight: 700, fontSize: size, lineHeight: 1, color: color ?? palette.ink, whiteSpace: 'nowrap'}}>
        {chars.map((ch, i) => {
          const start = at + i * per;
          const on = mode === 'count' || t >= start;
          const k = mode === 'type' ? clamp01((t - start) / 0.12) : 1;
          return (
            <span key={i} style={{display: 'inline-block', opacity: on ? 1 : 0, transform: `scale(${1.18 - 0.18 * k})`}}>
              {ch}
            </span>
          );
        })}
      </div>
    </Placed>
  );
};

/** V4: icon + scale number rising out of its context (skull + 1500). */
export const IconNumber: React.FC<{
  text: string; icon?: 'skull' | 'person' | 'none'; x: number; y: number; size?: number; at?: number; palette: Palette;
}> = ({text, icon = 'skull', x, y, size = 200, at = 0, palette}) => {
  const {t} = useT();
  const p = Easing.out(Easing.cubic)(clamp01((t - at) / 0.7));
  return (
    <Placed x={x} y={y + (1 - p) * size * 0.6} opacity={p} shadow={false}>
      <div style={{display: 'flex', alignItems: 'center', gap: size * 0.12, opacity: 0.85}}>
        {icon === 'skull' ? <SkullIcon size={size * 0.8} color={palette.tint} /> : null}
        {icon === 'person' ? <PersonIcon size={size * 0.8} color={palette.tint} /> : null}
        <span style={{fontFamily: FONTS.numerals, fontWeight: 700, fontSize: size, color: palette.tint, lineHeight: 1}}>{text}</span>
      </div>
    </Placed>
  );
};

/** Plain text in one of the type voices; optionally typed on. */
export const Text: React.FC<{
  text: string; x: number; y: number; at?: number; font?: keyof typeof FONTS; size?: number; color?: string; w?: number;
  type?: boolean; rate?: number; rot?: number; align?: 'left' | 'center'; palette: Palette;
}> = ({text, x, y, at = 0, font = 'body', size = 54, color, w, type = false, rate = 16, rot = 0, align = 'center', palette}) => {
  const {t} = useT();
  const n = type ? Math.floor(Math.max(0, t - at) * rate) : text.length;
  const op = type ? (t >= at ? 1 : 0) : clamp01((t - at) / 0.35);
  return (
    <Placed x={x} y={y} rot={rot} opacity={op} shadow={false}>
      <div style={{fontFamily: FONTS[font], fontSize: size, color: color ?? palette.ink, width: w, textAlign: align, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap'}}>
        {text.slice(0, n)}
        {type && n < text.length ? <span style={{opacity: 0}}>{text.slice(n)}</span> : null}
      </div>
    </Placed>
  );
};

// ---------- paper objects ----------

/** V2: torn-paper strip with a color field or image, optional moving waves and a ghost overlay. */
export const TornStrip: React.FC<{
  x: number; y: number; w: number; h: number; rot?: number; at?: number; seed?: string; fill?: string; image?: string;
  ghost?: string; ghostOpacity?: number; waves?: boolean; palette: Palette; children?: React.ReactNode;
}> = ({x, y, w, h, rot = -1, at = 0, seed = 'strip', fill, image, ghost, ghostOpacity = 0.18, waves = false, palette, children}) => {
  const {t} = useT();
  const p = usePop(at, 16);
  const outer = tornPolygon(w, h, `${seed}o`, 10);
  const inner = tornPolygon(w - 16, h - 16, `${seed}i`, 8);
  return (
    <Placed x={x} y={y} rot={rot} scale={0.94 + 0.06 * p} opacity={clamp01(p * 1.4)} shadow={false}>
      <div style={{position: 'relative', width: w, height: h}}>
      <ShapeShadow w={w} h={h} clipPath={outer} />
      <div style={{width: w, height: h, clipPath: outer, ...paperTexture('#F1EFEA'), position: 'absolute', left: 0, top: 0}}>
        <div style={{position: 'absolute', left: 8, top: 8, width: w - 16, height: h - 16, clipPath: inner, background: fill ?? palette.subject, overflow: 'hidden'}}>
          {image ? <Img src={src(image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : null}
          {waves ? <Waves w={w - 16} h={h - 16} t={t} /> : null}
          {ghost ? (
            <Img src={src(ghost)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', opacity: ghostOpacity}} />
          ) : null}
          {children}
        </div>
      </div>
      </div>
    </Placed>
  );
};

/** Soft shadow for a clipped shape: offset translucent copies, no filter. */
const ShapeShadow: React.FC<{w: number; h: number; clipPath: string; dx?: number; dy?: number}> = ({w, h, clipPath, dx = 10, dy = 14}) => (
  <>
    {[[1.6, 0.06], [1.2, 0.08], [0.8, 0.1]].map(([k, a], i) => (
      <div key={i} style={{position: 'absolute', left: dx * k, top: dy * k, width: w, height: h, clipPath, background: `rgba(0,0,0,${a})`}} />
    ))}
  </>
);

const Waves: React.FC<{w: number; h: number; t: number}> = ({w, h, t}) => (
  <svg width={w} height={h} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: 7}).map((_, r) => {
      const y0 = h * (0.25 + r * 0.11);
      const pts: [number, number][] = [];
      for (let i = 0; i <= 24; i++) {
        const xx = (i / 24) * w;
        pts.push([xx, y0 + Math.sin(i * 0.9 + t * 1.4 + r) * (4 + r)]);
      }
      return <path key={r} d={smoothPath(pts)} stroke="rgba(255,255,255,0.18)" strokeWidth={3 + r * 0.4} fill="none" />;
    })}
  </svg>
);

/** V5: document or photo that slides in and settles (newspapers, letters, maps). */
export const PaperImage: React.FC<{
  src: string; x: number; y: number; w: number; h?: number; rot?: number; at?: number; from?: 'left' | 'right' | 'top' | 'bottom' | 'none';
  bw?: boolean;
}> = ({src: s, x, y, w, h, rot = 0, at = 0, from = 'bottom', bw = false}) => {
  const p = usePop(at, 15, 120);
  const d = 1 - p;
  const off = 500;
  const dx = from === 'left' ? -off * d : from === 'right' ? off * d : 0;
  const dy = from === 'top' ? -off * d : from === 'bottom' ? off * d : 0;
  return (
    <Placed x={x + dx} y={y + dy} rot={rot + d * 6} opacity={from === 'none' ? p : clamp01(p * 3)}>
      <Img src={src(s)} style={{width: w, height: h, display: 'block', objectFit: 'cover', filter: bw ? 'grayscale(1) contrast(1.08)' : undefined}} />
    </Placed>
  );
};

/** Cut-out sprite (PNG with alpha) that can travel along timed keys and bob on water. */
export const Cutout: React.FC<{
  src: string; x: number; y: number; w: number; rot?: number; at?: number; path?: {t: number; x: number; y: number; rot?: number}[]; bob?: number;
}> = ({src: s, x, y, w, rot = 0, at = 0, path, bob = 0}) => {
  const {t} = useT();
  let px = x;
  let py = y;
  let pr = rot;
  if (path && path.length) {
    const ts = path.map((k) => k.t);
    const ease = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.sin)} as const;
    px = path.length > 1 ? interpolate(t, ts, path.map((k) => k.x), ease) : path[0].x;
    py = path.length > 1 ? interpolate(t, ts, path.map((k) => k.y), ease) : path[0].y;
    pr = path.length > 1 ? interpolate(t, ts, path.map((k) => k.rot ?? rot), ease) : path[0].rot ?? rot;
  }
  py += Math.sin(t * 1.7) * bob;
  pr += Math.sin(t * 1.3) * bob * 0.08;
  return (
    <Placed x={px} y={py} rot={pr} opacity={clamp01((t - at) / 0.3)} shadow={false}>
      <div style={{position: 'relative', width: w}}>
        <div
          style={{
            position: 'absolute', left: 8, top: 12, width: '100%', height: '100%', background: 'rgba(0,0,0,0.24)',
            maskImage: `url("${src(s)}")`, WebkitMaskImage: `url("${src(s)}")`, maskSize: '100% 100%', WebkitMaskSize: '100% 100%',
          }}
        />
        <Img src={src(s)} style={{position: 'relative', width: w, display: 'block'}} />
      </div>
    </Placed>
  );
};

/** Masking tape piece with torn ends. */
export const Tape: React.FC<{x: number; y: number; w?: number; rot?: number; at?: number; seed?: string; palette: Palette}> = ({
  x, y, w = 150, rot = -8, at = 0, seed = 'tape', palette,
}) => {
  const {t} = useT();
  const h = w * 0.3;
  const pts: string[] = [];
  const n = 6;
  for (let i = 0; i <= n; i++) pts.push(`${(random(`${seed}l${i}`) * 6).toFixed(1)}px ${((i / n) * h).toFixed(1)}px`);
  for (let i = n; i >= 0; i--) pts.push(`${(w - random(`${seed}r${i}`) * 6).toFixed(1)}px ${((i / n) * h).toFixed(1)}px`);
  return (
    <Placed x={x} y={y} rot={rot} opacity={clamp01((t - at) / 0.1)} shadow={false}>
      <div style={{width: w, height: h, ...paperTexture(palette.tape), opacity: 0.82, clipPath: `polygon(${pts.join(', ')})`, boxShadow: 'inset 0 0 8px rgba(0,0,0,0.1)'}} />
    </Placed>
  );
};

/** V6: print with a white border, tape on top, optional typewriter caption on the bottom margin. */
export const Polaroid: React.FC<{
  src: string; x: number; y: number; w: number; rot?: number; at?: number; caption?: string; captionAt?: number; bw?: boolean; palette: Palette; seed?: string;
}> = ({src: s, x, y, w, rot = 0, at = 0, caption, captionAt, bw = true, palette, seed = 'p'}) => {
  const {t} = useT();
  const p = usePop(at, 14, 160);
  const pad = w * 0.05;
  const imgH = w * 1.05;
  const capAt = captionAt ?? at + 0.4;
  const n = Math.floor(Math.max(0, t - capAt) * 14);
  return (
    <Placed x={x} y={y - (1 - p) * 40} rot={rot + (1 - p) * 4} scale={1.1 - 0.1 * p} opacity={clamp01(p * 3)}>
      <div style={{position: 'relative', width: w, padding: pad, paddingBottom: caption ? w * 0.22 : pad, ...paperTexture('#F3F1EC')}}>
        <Img src={src(s)} style={{width: w - pad * 2, height: imgH - pad * 2, objectFit: 'cover', display: 'block', filter: bw ? 'grayscale(1) contrast(1.1)' : undefined}} />
        {caption ? (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: w * 0.06, textAlign: 'center', fontFamily: FONTS.typewriter, fontSize: w * 0.085, color: palette.ink, letterSpacing: 1}}>
            {caption.slice(0, n)}
            <span style={{opacity: 0}}>{caption.slice(n)}</span>
          </div>
        ) : null}
        <div style={{position: 'absolute', left: -w * 0.08, top: -w * 0.04}}>
          <Tape x={w * 0.12} y={w * 0.04} w={w * 0.3} rot={-35} palette={palette} seed={`${seed}a`} at={at} />
        </div>
        <div style={{position: 'absolute', right: -w * 0.08, top: -w * 0.04}}>
          <Tape x={-w * 0.04} y={w * 0.04} w={w * 0.3} rot={35} palette={palette} seed={`${seed}b`} at={at} />
        </div>
      </div>
    </Placed>
  );
};

/** Label-maker tape: white embossed caps on black. */
export const LabelTape: React.FC<{text: string; x: number; y: number; size?: number; rot?: number; at?: number}> = ({text, x, y, size = 44, rot = -10, at = 0}) => {
  const p = usePop(at, 11, 220);
  return (
    <Placed x={x} y={y} rot={rot} scale={0.6 + 0.4 * p} opacity={clamp01(p * 2)}>
      <div
        style={{
          background: 'linear-gradient(#262626, #111 60%, #1b1b1b)',
          padding: `${size * 0.22}px ${size * 0.5}px`,
          borderRadius: size * 0.08,
          fontFamily: FONTS.label,
          fontSize: size,
          letterSpacing: size * 0.12,
          color: '#F2F2F2',
          textShadow: '0 1px 0 rgba(255,255,255,0.35), 0 -1px 0 rgba(0,0,0,0.8)',
          whiteSpace: 'nowrap',
        }}
      >
        {text.toUpperCase()}
      </div>
    </Placed>
  );
};

/** Red push pin. */
export const Pin: React.FC<{x: number; y: number; at?: number; size?: number; palette: Palette}> = ({x, y, at = 0, size = 44, palette}) => {
  const p = usePop(at, 10, 260);
  return (
    <Placed x={x} y={y - (1 - p) * 30} scale={0.5 + 0.5 * p} opacity={clamp01(p * 3)} z={5} shadow={false}>
      <svg width={size} height={size} viewBox="0 0 40 40" style={{overflow: 'visible'}}>
        <circle cx="24" cy="26" r="15" fill="rgba(0,0,0,0.22)" />
        <circle cx="20" cy="20" r="15" fill={palette.red} />
        <circle cx="20" cy="20" r="15" fill="url(#pinShade)" />
        <defs>
          <radialGradient id="pinShade" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
            <stop offset="35%" stopColor="rgba(255,255,255,0.1)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
          </radialGradient>
        </defs>
      </svg>
    </Placed>
  );
};

/** Red yarn from pin to pin, drawn on with a slight sag. */
export const Yarn: React.FC<{from: [number, number]; to: [number, number]; at?: number; dur?: number; sag?: number; palette: Palette}> = ({
  from, to, at = 0, dur = 0.6, sag = 0.06, palette,
}) => {
  const {t} = useT();
  const p = Easing.inOut(Easing.cubic)(clamp01((t - at) / dur));
  const minX = Math.min(from[0], to[0]) - 40;
  const minY = Math.min(from[1], to[1]) - 40;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 + len * sag;
  const w = Math.abs(to[0] - from[0]) + 80;
  const h = Math.abs(to[1] - from[1]) + 80 + len * sag;
  if (p <= 0) return null;
  const d = `M ${from[0] - minX} ${from[1] - minY} Q ${mx - minX} ${my - minY + len * sag} ${to[0] - minX} ${to[1] - minY}`;
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: minX, top: minY, overflow: 'visible', zIndex: 4}}>
      <path d={d} transform="translate(4 7)" stroke="rgba(0,0,0,0.18)" strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
      <path d={d} stroke={palette.yarn} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} strokeLinecap="round" />
    </svg>
  );
};

/** V9: hand-drawn marker annotation drawn on: circle (2 loops), underline, arrow, cross. */
export const Marker: React.FC<{
  shape: 'circle' | 'underline' | 'arrow' | 'cross'; x: number; y: number; w: number; h: number; at?: number; dur?: number; seed?: string;
  color?: string; width?: number; rot?: number; palette: Palette;
}> = ({shape, x, y, w, h, at = 0, dur = 0.7, seed = 'mk', color, width = 9, rot = 0, palette}) => {
  const {t} = useT();
  const p = Easing.inOut(Easing.quad)(clamp01((t - at) / dur));
  const j = (k: string, a: number) => (random(`${seed}${k}`) - 0.5) * a;
  const paths: string[] = [];
  if (shape === 'circle') {
    const pts: [number, number][] = [];
    const turns = 1.85;
    const n = 48;
    const a0 = -2.4 + j('a', 0.6);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * turns * Math.PI * 2;
      const r = 1 + j(`r${i}`, 0.08) + (i / n) * 0.06;
      pts.push([w / 2 + Math.cos(a) * (w / 2) * r, h / 2 + Math.sin(a) * (h / 2) * r]);
    }
    paths.push(smoothPath(pts));
  } else if (shape === 'underline') {
    paths.push(smoothPath([[0, h * 0.6], [w * 0.35, h * 0.45 + j('u1', 10)], [w * 0.7, h * 0.55 + j('u2', 10)], [w * 1.03, h * 0.35]]));
  } else if (shape === 'arrow') {
    paths.push(smoothPath([[0, h], [w * 0.4, h * 0.55 + j('a1', 20)], [w, 0]]));
    paths.push(`M ${w - w * 0.22} ${h * 0.04} L ${w} 0 L ${w - w * 0.06} ${h * 0.26}`);
  } else {
    paths.push(smoothPath([[0, 0], [w * 0.5 + j('c1', 14), h * 0.5], [w, h]]));
    paths.push(smoothPath([[w, 0], [w * 0.5 + j('c2', 14), h * 0.5], [0, h]]));
  }
  const segs = paths.length;
  return (
    <Placed x={x} y={y} rot={rot} shadow={false} z={6}>
      <svg width={w} height={h} style={{overflow: 'visible', mixBlendMode: 'multiply'}}>
        {paths.map((d, i) => {
          const local = clamp01(p * segs - i);
          if (local <= 0) return null;
          return (
            <path key={i} d={d} stroke={color ?? palette.red} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round"
              pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local} opacity={0.92} />
          );
        })}
      </svg>
    </Placed>
  );
};

const stampMask = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.06' numOctaves='3' seed='3'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.6'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`,
)}")`;

/** Rubber stamp (text in a box, or an icon) that slams on with overshoot. */
export const Stamp: React.FC<{
  x: number; y: number; text?: string; icon?: 'skull' | 'x' | 'question'; size?: number; rot?: number; at?: number; palette: Palette; until?: number;
  /** Ink colour (default the palette's red), e.g. green for POSSIBLE / EVIDENCE. */
  color?: string;
}> = ({x, y, text, icon, size = 120, rot = -12, at = 0, palette: pal0, until, color}) => {
  const {t} = useT();
  if (until != null && t > until) return null;
  const palette = color ? {...pal0, red: color} : pal0;
  const k = clamp01((t - at) / 0.16);
  const scale = t < at ? 0 : 1.5 - 0.5 * Easing.out(Easing.back(2))(k);
  const mask = {maskImage: stampMask, WebkitMaskImage: stampMask, maskSize: '400px', WebkitMaskSize: '400px'} as React.CSSProperties;
  return (
    <Placed x={x} y={y} rot={rot} scale={scale} opacity={t < at ? 0 : 0.9} shadow={false} z={7}>
      <div style={{mixBlendMode: 'multiply', ...mask}}>
        {icon === 'skull' ? <SkullIcon size={size} color={palette.red} /> : null}
        {icon === 'x' ? (
          <svg width={size} height={size} viewBox="0 0 100 100"><path d="M15 15 L85 85 M85 15 L15 85" stroke={palette.red} strokeWidth="16" strokeLinecap="round" /></svg>
        ) : null}
        {icon === 'question' ? (
          <div style={{fontFamily: FONTS.title, fontWeight: 900, fontSize: size, color: palette.red, lineHeight: 1}}>?</div>
        ) : null}
        {text ? (
          <div style={{border: `${size * 0.06}px solid ${palette.red}`, padding: `${size * 0.06}px ${size * 0.18}px`, fontFamily: FONTS.label, fontSize: size * 0.42, color: palette.red, letterSpacing: size * 0.04, whiteSpace: 'nowrap'}}>
            {text.toUpperCase()}
          </div>
        ) : null}
      </div>
    </Placed>
  );
};

/** Ink splatter accent (tragedy, impact). Use sparingly. */
export const Splatter: React.FC<{x: number; y: number; size?: number; at?: number; seed?: string; palette: Palette}> = ({x, y, size = 260, at = 0, seed = 'sp', palette}) => {
  const {t} = useT();
  const k = clamp01((t - at) / 0.18);
  if (t < at) return null;
  const drops = Array.from({length: 22}).map((_, i) => {
    const a = random(`${seed}a${i}`) * Math.PI * 2;
    const d = (0.25 + random(`${seed}d${i}`) * 0.75) * size * 0.5 * k;
    const r = (0.015 + random(`${seed}r${i}`) * 0.06) * size;
    return <circle key={i} cx={size / 2 + Math.cos(a) * d} cy={size / 2 + Math.sin(a) * d} r={r} />;
  });
  return (
    <Placed x={x} y={y} shadow={false} z={6}>
      <svg width={size} height={size} style={{mixBlendMode: 'multiply', opacity: 0.9}} fill={palette.red}>
        <circle cx={size / 2} cy={size / 2} r={size * 0.2 * Easing.out(Easing.back(1.6))(k)} />
        {drops}
      </svg>
    </Placed>
  );
};

/** V7: route line drawn across a map, dashed, with a dot or icon travelling at its head. */
export const Route: React.FC<{
  points: [number, number][]; at?: number; dur?: number; dashed?: boolean; color?: string; width?: number; head?: 'dot' | 'none';
  palette: Palette;
}> = ({points, at = 0, dur = 2, dashed = true, color, width = 8, head = 'dot', palette}) => {
  const {t} = useT();
  const p = Easing.inOut(Easing.cubic)(clamp01((t - at) / dur));
  const pts = sampleSpline(points);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const target = p * L;
  const shown: [number, number][] = [pts[0]];
  let headPt = pts[0];
  for (let i = 1; i < pts.length; i++) {
    if (cum[i] <= target) {
      shown.push(pts[i]);
      headPt = pts[i];
    } else {
      const f = (target - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
      headPt = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
      shown.push(headPt);
      break;
    }
  }
  const minX = Math.min(...points.map((q) => q[0])) - 60;
  const minY = Math.min(...points.map((q) => q[1])) - 60;
  const maxX = Math.max(...points.map((q) => q[0])) + 60;
  const maxY = Math.max(...points.map((q) => q[1])) + 60;
  const d = shown.map((q, i) => `${i ? 'L' : 'M'} ${(q[0] - minX).toFixed(1)} ${(q[1] - minY).toFixed(1)}`).join(' ');
  const c = color ?? palette.red;
  const visible = t >= at;
  return (
    <svg width={maxX - minX} height={maxY - minY} style={{position: 'absolute', left: minX, top: minY, overflow: 'visible', zIndex: 5}}>
      {visible ? (
        <>
          <path d={d} stroke={c} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={dashed ? `${width * 2.4} ${width * 1.6}` : undefined} />
          <circle cx={points[0][0] - minX} cy={points[0][1] - minY} r={width * 1.3} fill={c} />
          {head === 'dot' ? (
            <circle cx={headPt[0] - minX} cy={headPt[1] - minY} r={width * (1.6 + 0.25 * Math.sin(t * 8))} fill={c} stroke="#fff" strokeWidth={width * 0.45} />
          ) : null}
        </>
      ) : null}
    </svg>
  );
};

/** V8: cut-paper bar chart; bars grow in sequence, values count up. */
export const PaperChart: React.FC<{
  x: number; y: number; w: number; h: number; bars: {label: string; value: number; color?: string}[]; at?: number; stagger?: number;
  unit?: string; rot?: number; palette: Palette;
}> = ({x, y, w, h, bars, at = 0, stagger = 0.35, unit = '', rot = 0, palette}) => {
  const {t} = useT();
  const max = Math.max(...bars.map((b) => b.value), 1);
  const gap = w * 0.06;
  const bw = (w - gap * (bars.length + 1)) / bars.length;
  const plotH = h * 0.72;
  return (
    <Placed x={x} y={y} rot={rot} shadow={false}>
      <div style={{position: 'relative', width: w, height: h}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: plotH + h * 0.06, height: 4, background: palette.ink, opacity: clamp01((t - at) / 0.3)}} />
        {bars.map((b, i) => {
          const p = Easing.out(Easing.cubic)(clamp01((t - at - i * stagger) / 0.6));
          const bh = (b.value / max) * plotH * p;
          return (
            <div key={i}>
              <div
                style={{
                  position: 'absolute', left: gap + i * (bw + gap) + 7, width: bw, height: bh, top: plotH + h * 0.06 - bh + 9,
                  background: 'rgba(0,0,0,0.18)', clipPath: tornPolygon(bw, Math.max(bh, 2), `bar${i}`, 3, 18),
                }}
              />
              <div
                style={{
                  position: 'absolute', left: gap + i * (bw + gap), width: bw, height: bh, top: plotH + h * 0.06 - bh,
                  ...paperTexture(b.color ?? palette.subject), clipPath: tornPolygon(bw, Math.max(bh, 2), `bar${i}`, 3, 18),
                }}
              />
              <div style={{position: 'absolute', left: gap + i * (bw + gap), width: bw, top: plotH + h * 0.06 - bh - h * 0.11, textAlign: 'center',
                fontFamily: FONTS.numerals, fontWeight: 700, fontSize: h * 0.08, color: palette.ink, opacity: p}}>
                {Math.round(b.value * p).toLocaleString('en-US')}{unit}
              </div>
              <div style={{position: 'absolute', left: gap + i * (bw + gap) - gap / 2, width: bw + gap, top: plotH + h * 0.1, textAlign: 'center',
                fontFamily: FONTS.typewriter, fontSize: h * 0.055, color: palette.ink, opacity: clamp01((t - at - i * stagger) / 0.3)}}>
                {b.label}
              </div>
            </div>
          );
        })}
      </div>
    </Placed>
  );
};
