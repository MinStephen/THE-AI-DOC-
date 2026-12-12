// Episode-specific shots for "Leave the Room" (2026-12-12, slot A).
// No drop-shadow filters or full-frame blend modes: they tile in headless Chromium.
import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS, Palette} from './theme';

const ease = Easing.bezier(0.45, 0, 0.25, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const src = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));

const useT = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  return {frame, fps, t: frame / fps, dur: durationInFrames / fps, p: interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {...clamp, easing: ease})};
};

/** Dark desk under a warm pool of light, drawn with gradients only. */
const Desk: React.FC<{cy?: number}> = ({cy = 48}) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 62% 36% at 50% ${cy}%, rgba(120,92,58,0.55) 0%, rgba(40,34,30,0.25) 55%, rgba(0,0,0,0) 80%), linear-gradient(180deg, #1A212C 0%, #10151C 100%)`,
    }}
  />
);

// ------------------------------------------------------------ PlateMove
type Frame3 = [number, number, number]; // scale, x, y (px)
export const PlateMove: React.FC<{
  image: string; palette: Palette; from: Frame3; to: Frame3; origin?: string; archival?: boolean; scrim?: boolean; dim?: number; children?: React.ReactNode;
}> = ({image, palette, from, to, origin = '50% 50%', archival = true, scrim = false, dim = 0, children}) => {
  const {p, frame} = useT();
  const s = interpolate(p, [0, 1], [from[0], to[0]]);
  const x = interpolate(p, [0, 1], [from[1], to[1]]);
  const y = interpolate(p, [0, 1], [from[2], to[2]]);
  const weave = archival ? (random(`w${Math.floor(frame / 2)}`) - 0.5) * 1.1 : 0;
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: palette.black}}>
      <AbsoluteFill style={{transformOrigin: origin, transform: `translate(${x + weave}px, ${y + weave * 0.6}px) scale(${s})`}}>
        <Img src={src(image)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: `${archival ? palette.archivalGrade : ''} brightness(${1 - dim})`}} />
        {children}
      </AbsoluteFill>
      {scrim ? (
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,14,0) 48%, rgba(8,10,14,0.78) 66%, rgba(8,10,14,0.85) 78%, rgba(8,10,14,0.3) 100%)'}} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Accent box that draws itself around one printed line. */
export const LineMark: React.FC<{x: number; y: number; w: number; h: number; at: number; color: string; dur?: number}> = ({x, y, w, h, at, color, dur = 0.55}) => {
  const {t} = useT();
  const k = interpolate(t, [at, at + dur], [0, 1], {...clamp, easing: ease});
  if (k <= 0) return null;
  const per = 2 * (w + h);
  const d = `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        <path d={d} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={18} strokeDasharray={per} strokeDashoffset={per * (1 - k)} strokeLinejoin="round" />
        <path d={d} fill="none" stroke={color} strokeWidth={6} strokeDasharray={per} strokeDashoffset={per * (1 - k)} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ Door
/** A door gap of warm light that closes. `closeAt`/`closeDur` in seconds into the shot. */
export const Door: React.FC<{palette: Palette; closeAt: number; closeDur?: number; far?: boolean; children?: React.ReactNode}> = ({
  palette, closeAt, closeDur = 1.1, far = false, children,
}) => {
  const {t, p, frame} = useT();
  const k = interpolate(t, [closeAt, closeAt + closeDur], [1, 0], {...clamp, easing: Easing.bezier(0.6, 0, 0.9, 0.6)});
  const flick = 0.85 + 0.15 * random(`f${Math.floor(frame / 3)}`);
  const top = far ? 260 : 330;
  const bottom = far ? 900 : 1290;
  const jamb = far ? 500 : 455;
  const wMax = far ? 90 : 210;
  const w = wMax * k;
  const cam = 1 + 0.06 * p;
  const glow = k * flick;
  const spillW = w * (far ? 2.2 : 3.2);
  const motes = Array.from({length: 26}, (_, i) => {
    const sx = jamb + random(`mx${i}`) * (w + spillW * 0.5);
    const sy = bottom - 40 - ((random(`my${i}`) * 700 + t * (12 + random(`ms${i}`) * 18)) % 700);
    return {x: sx, y: sy, r: 1.5 + random(`mr${i}`) * 2.5, o: 0.25 + random(`mo${i}`) * 0.5};
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#06080B', transform: `scale(${cam})`, transformOrigin: `${jamb}px ${(top + bottom) / 2}px`}}>
      {/* wall catching the light around the gap */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse ${180 + 300 * k}px ${520}px at ${jamb + w / 2}px ${(top + bottom) / 2}px, rgba(233,165,75,${0.22 * glow}) 0%, rgba(233,165,75,0) 100%)`}} />
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="gap" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6D9A8" />
            <stop offset="0.75" stopColor="#E9A54B" />
            <stop offset="1" stopColor="#B9763A" />
          </linearGradient>
          <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E9A54B" stopOpacity={0.55 * glow} />
            <stop offset="1" stopColor="#E9A54B" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="screen" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={palette.accent} stopOpacity={0.35 * glow} />
            <stop offset="0.5" stopColor={palette.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        {/* door frame edges */}
        <rect x={jamb - 14} y={top - 14} width={wMax + 28} height={bottom - top + 14} fill="none" stroke="#1B222C" strokeWidth={10} />
        {/* the floor spill */}
        {w > 0.5 ? (
          <polygon points={`${jamb},${bottom} ${jamb + w},${bottom} ${jamb + w + spillW},${1920} ${jamb - spillW * 0.25},${1920}`} fill="url(#spill)" />
        ) : null}
        {/* the gap itself, with a faint terminal glow at its foot */}
        {w > 0.5 ? (
          <>
            <rect x={jamb} y={top} width={w} height={bottom - top} fill="url(#gap)" opacity={0.92 * flick} />
            <rect x={jamb} y={top} width={w} height={bottom - top} fill="url(#screen)" />
          </>
        ) : null}
        {/* the door leaf, catching a rim of light on its edge */}
        <rect x={jamb + w} y={top} width={Math.max(0, wMax - w) + 2} height={bottom - top} fill="#0B0E13" />
        {w > 0.5 ? <rect x={jamb + w} y={top} width={3} height={bottom - top} fill="#F6D9A8" opacity={0.5 * glow} /> : null}
        {motes.map((m, i) => (
          <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#F6D9A8" opacity={m.o * glow * (m.y > top ? 1 : 0)} />
        ))}
      </svg>
      {children}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ Teletype paper
export type PaperLine = {text: string; eliza?: boolean; at: number};
/** Paper feeding out of a teletype: each line prints at the head, older lines scroll up. */
export const TypePaper: React.FC<{
  lines: PaperLine[]; palette: Palette; header?: string; rate?: number; headY?: number; size?: number; lit?: boolean; bare?: boolean; above?: number;
}> = ({lines, palette, header, rate = 26, headY = 1250, size = 38, lit = true, bare = false, above = 1500}) => {
  const {t, fps, frame, p} = useT();
  const lh = size * 1.6;
  const started = lines.filter((l) => t >= l.at);
  // scroll: each started line pushes the paper up by one line height (eased)
  let scroll = 0;
  lines.forEach((l, i) => {
    if (i === 0) return;
    scroll += lh * spring({frame: frame - Math.round(l.at * fps), fps, config: {damping: 22, stiffness: 220}});
  });
  const cursorOn = Math.floor(frame / 8) % 2 === 0;
  const last = started[started.length - 1];
  const lastDone = last ? (t - last.at) * rate >= last.text.length : true;
  // the current line sits at the print head; older lines ride up the sheet
  const paperTop = headY - scroll - above;
  const lineY = (i: number) => above - lh * 0.9 + i * lh;
  return (
    <AbsoluteFill style={{backgroundColor: bare ? undefined : '#0D1117', transform: bare ? undefined : `scale(${1 + 0.05 * p})`, transformOrigin: '50% 62%'}}>
      {bare ? null : <Desk cy={58} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, perspective: 1500}}>
        <div style={{position: 'absolute', left: 40, width: 1000, top: paperTop, height: above + 400, transform: 'rotateX(10deg)', transformOrigin: `50% ${headY - paperTop}px`,
          background: 'linear-gradient(180deg, #E9E1CC 0%, #EFE8D6 70%, #E6DDC6 100%)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'}}>
          {/* tractor-feed holes and ruling */}
          {Array.from({length: Math.ceil((above + 400) / 48)}, (_, i) => (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: 16, top: 20 + i * 48, width: 16, height: 16, borderRadius: 8, background: '#0D1117', opacity: 0.85}} />
              <div style={{position: 'absolute', right: 16, top: 20 + i * 48, width: 16, height: 16, borderRadius: 8, background: '#0D1117', opacity: 0.85}} />
            </React.Fragment>
          ))}
          {Array.from({length: Math.ceil((above + 400) / lh)}, (_, i) => (
            <div key={`r${i}`} style={{position: 'absolute', left: 52, right: 52, top: lineY(0) + ((i - Math.floor(lineY(0) / lh)) * lh) + lh * 0.92, height: 2, background: '#9FB3A6', opacity: i % 2 ? 0.18 : 0.38}} />
          ))}
          {lines.map((l, i) => {
            const n = Math.max(0, Math.floor((t - l.at) * rate));
            if (t < l.at) return null;
            const shown = l.text.slice(0, n);
            const typing = l === last && !lastDone;
            return (
              <div key={i} style={{position: 'absolute', left: 66, top: lineY(i), fontFamily: FONTS.mono, fontSize: size, lineHeight: `${lh}px`,
                color: l.eliza ? '#0B6B67' : '#24272B', fontWeight: l.eliza ? 700 : 400, letterSpacing: 1, whiteSpace: 'pre'}}>
                {l.eliza ? <span style={{display: 'inline-block', width: 10, height: size * 0.8, background: palette.accent, marginRight: 14, transform: 'translateY(4px)'}} /> : null}
                {shown}
                {typing && cursorOn ? <span style={{background: '#24272B', color: '#24272B'}}>_</span> : null}
              </div>
            );
          })}
        </div>
      </div>
      {/* teletype housing at the print head */}
      <div style={{position: 'absolute', left: 0, right: 0, top: headY + 28, bottom: 0,
        background: 'linear-gradient(180deg, #2A3240 0%, #171C24 12%, #0E1217 100%)', borderTop: '3px solid #3A4454'}} />
      {lit ? <AbsoluteFill style={{background: `radial-gradient(ellipse 50% 22% at 50% ${(headY / 1920) * 100 - 6}%, rgba(255,220,160,0.10) 0%, rgba(0,0,0,0) 70%)`}} /> : null}
      {header ? (
        <div style={{position: 'absolute', left: 0, right: 0, textAlign: 'center', top: headY + 150, fontFamily: FONTS.mono, fontSize: 30, letterSpacing: 3, color: palette.cream, opacity: 0.85}}>
          {header}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ Quote card
type Seg = {text: string; hl?: boolean};
export const QuoteCard: React.FC<{palette: Palette; head: string; body: Seg[]; foot: string; rate?: number; start?: number; hlAt?: number}> = ({
  palette, head, body, foot, rate = 34, start = 0.25, hlAt,
}) => {
  const {t, p} = useT();
  const total = body.reduce((a, s) => a + s.text.length, 0);
  const headN = Math.max(0, Math.floor((t - start) * 40));
  const bodyStart = start + head.length / 40 + 0.15;
  const n = Math.max(0, Math.floor((t - bodyStart) * rate));
  const footStart = bodyStart + total / rate + 0.25;
  const footN = Math.max(0, Math.floor((t - footStart) * 40));
  let used = 0;
  return (
    <AbsoluteFill style={{transform: `scale(${1 + 0.07 * p})`, transformOrigin: '50% 40%'}}>
      <Desk cy={40} />
      <div style={{position: 'absolute', left: 70, top: 470, width: 940, minHeight: 860, transform: 'rotate(-2deg)', background: '#F1ECDF',
        boxShadow: '0 40px 90px rgba(0,0,0,0.65)', padding: '54px 56px 48px'}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 118, height: 3, background: '#C9586A', opacity: 0.7}} />
        {Array.from({length: 11}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 0, right: 0, top: 188 + i * 66, height: 2, background: '#8FB2CF', opacity: 0.45}} />
        ))}
        <div style={{position: 'relative', fontFamily: FONTS.mono, fontSize: 28, letterSpacing: 3, color: '#3B3F45', height: 64}}>{head.slice(0, headN)}</div>
        <div style={{position: 'relative', marginTop: 28, fontFamily: FONTS.mono, fontSize: 54, lineHeight: '66px', color: '#1E2126'}}>
          {body.map((s, i) => {
            const take = Math.max(0, Math.min(s.text.length, n - used));
            used += s.text.length;
            const shown = s.text.slice(0, take);
            const doneAt = bodyStart + used / rate;
            const h0 = Math.max(doneAt, hlAt ?? 0);
            const hk = s.hl ? interpolate(t, [h0, h0 + 0.6], [0, 100], {...clamp, easing: ease}) : 0;
            return (
              <span key={i} style={s.hl ? {
                backgroundImage: `linear-gradient(${palette.accent2}AA, ${palette.accent2}AA)`, backgroundRepeat: 'no-repeat',
                backgroundSize: `${hk}% 70%`, backgroundPosition: '0 75%', WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone'} : undefined}>
                {shown}
              </span>
            );
          })}
        </div>
        <div style={{position: 'relative', marginTop: 34, fontFamily: FONTS.mono, fontSize: 30, letterSpacing: 2, color: '#3B3F45'}}>{foot.slice(0, footN)}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ Book (typographic stand-in)
export const Book: React.FC<{palette: Palette; lines: string[]; sub: string; author: string}> = ({palette, lines, sub, author}) => {
  const {p, frame, fps} = useT();
  const land = spring({frame, fps, config: {damping: 16, stiffness: 140}});
  return (
    <AbsoluteFill style={{transform: `scale(${1.02 + 0.07 * p})`, transformOrigin: '50% 50%'}}>
      <Desk cy={52} />
      <div style={{position: 'absolute', inset: 0, perspective: 1700}}>
        <div style={{position: 'absolute', left: 190, top: 430 - (1 - land) * 60, width: 700, height: 1020,
          transform: `rotateX(38deg) rotateZ(${-7 + 2 * p}deg)`, transformOrigin: '50% 60%'}}>
          <div style={{position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, #26303E 0 2px, #222B38 2px 5px)', border: '2px solid #333E4F',
            boxShadow: '18px 30px 60px rgba(0,0,0,0.6)'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 46, background: 'linear-gradient(90deg, #1A212B, #252E3B)'}} />
            <div style={{position: 'absolute', left: 90, right: 54, top: 150, fontFamily: FONTS.caption, fontSize: 104, lineHeight: 0.98, color: '#E9E2CF', letterSpacing: 2}}>
              {lines.map((l) => <div key={l}>{l}</div>)}
            </div>
            <div style={{position: 'absolute', left: 90, right: 54, top: 560, height: 3, background: palette.accent, opacity: 0.9}} />
            <div style={{position: 'absolute', left: 90, right: 54, top: 600, fontFamily: FONTS.mono, fontSize: 26, letterSpacing: 3, color: '#C9C2B0'}}>{sub}</div>
            <div style={{position: 'absolute', left: 90, right: 54, bottom: 110, fontFamily: FONTS.caption, fontSize: 60, letterSpacing: 4, color: '#E9E2CF'}}>{author}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------ Modern chat screen (abstract)
export const ChatScreen: React.FC<{palette: Palette; bubbles: {right: boolean; w: number; at: number; rows: number}[]}> = ({palette, bubbles}) => {
  const {t, p, frame} = useT();
  let y = 330;
  return (
    <AbsoluteFill style={{backgroundColor: '#070A0E', transform: `scale(${1 + 0.05 * p})`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 55% 40% at 50% 42%, ${palette.accent}22 0%, rgba(0,0,0,0) 70%)`}} />
      <div style={{position: 'absolute', left: 170, top: 150, width: 740, height: 1060, borderRadius: 64, background: '#0E141B', border: '3px solid #253041'}}>
        <div style={{position: 'absolute', left: 300, top: 28, width: 140, height: 14, borderRadius: 7, background: '#1D2632'}} />
        {bubbles.map((b, i) => {
          const k = interpolate(t, [b.at, b.at + 0.3], [0, 1], {...clamp, easing: ease});
          const h = 40 + b.rows * 34;
          const top = y;
          y += h + 30;
          if (k <= 0) {
            const prev = i === 0 || t >= bubbles[i - 1].at + 0.3;
            if (!prev || t < b.at - 0.7) return null;
            // typing dots before the bubble appears
            return (
              <div key={i} style={{position: 'absolute', top, left: b.right ? undefined : 50, right: b.right ? 50 : undefined, display: 'flex', gap: 10}}>
                {[0, 1, 2].map((d) => <div key={d} style={{width: 16, height: 16, borderRadius: 8, background: '#5B6B80', opacity: 0.4 + 0.6 * ((Math.floor(frame / 5) + d) % 3 === 0 ? 1 : 0)}} />)}
              </div>
            );
          }
          return (
            <div key={i} style={{position: 'absolute', top: top + (1 - k) * 20, opacity: k, left: b.right ? undefined : 50, right: b.right ? 50 : undefined, width: b.w, height: h,
              borderRadius: 30, background: b.right ? '#173A42' : '#1C2530', padding: '24px 28px', boxSizing: 'border-box'}}>
              {Array.from({length: b.rows}, (_, r) => (
                <div key={r} style={{height: 14, marginBottom: 20, borderRadius: 7, width: `${r === b.rows - 1 ? 60 : 100}%`, background: b.right ? '#3E8C92' : '#3A4757', opacity: 0.8}} />
              ))}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
