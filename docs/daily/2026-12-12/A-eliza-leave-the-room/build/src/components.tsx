// Building blocks for the eight shot families + overlays + transitions.
// Every component reads time from useCurrentFrame() relative to its parent <Sequence>.
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FONTS, Palette} from './theme';

const src = (p: string) => (/^(https?:|data:)/.test(p) ? p : staticFile(p));
const ease = Easing.bezier(0.45, 0, 0.25, 1);

/** 0 -> 1 across the whole sequence, eased. Drives every slow camera move. */
const useProgress = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
};

// ------------------------------------------------------------------ plates

type PlateProps = {
  image: string;
  palette: Palette;
  push?: number; // total scale gain over the shot (0.05 = 5%)
  blur?: number;
  dim?: number; // 0..1 darkening
  archival?: boolean;
  rotate?: number; // degrees drift over the shot (top-down shots)
  origin?: string;
};

/** A graded still that never stops moving (slow push + optional drift). */
export const Plate: React.FC<PlateProps> = ({
  image, palette, push = 0.06, blur = 0, dim = 0, archival = true, rotate = 0, origin = '50% 45%',
}) => {
  const p = useProgress();
  const frame = useCurrentFrame();
  const weave = archival ? (random(`w${Math.floor(frame / 2)}`) - 0.5) * 1.2 : 0; // gate weave
  return (
    <AbsoluteFill style={{overflow: 'hidden', backgroundColor: palette.black}}>
      <Img
        src={src(image)}
        style={{
          width: '100%', height: '100%', objectFit: 'cover', transformOrigin: origin,
          transform: `translate(${weave}px, ${weave * 0.6}px) scale(${1 + push * p}) rotate(${rotate * p}deg)`,
          filter: `${archival ? palette.archivalGrade : ''} blur(${blur}px) brightness(${1 - dim})`,
        }}
      />
    </AbsoluteFill>
  );
};

/** A: 2.5D parallax portrait. `subject` is a transparent cut-out PNG of the person. */
export const ParallaxPortrait: React.FC<{
  background: string; subject: string; palette: Palette; push?: number; rim?: boolean; side?: 'left' | 'right';
}> = ({background, subject, palette, push = 0.05, rim = false, side = 'right'}) => {
  const p = useProgress();
  const dir = side === 'right' ? 1 : -1;
  return (
    <AbsoluteFill>
      <Plate image={background} palette={palette} push={push * 0.5} blur={10} dim={0.35} />
      <AbsoluteFill style={{transform: `translateX(${dir * -18 * p}px) scale(${1 + push * p})`, transformOrigin: '50% 60%'}}>
        <Img
          src={src(subject)}
          style={{
            width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%',
            filter: `${palette.archivalGrade}${rim ? ` drop-shadow(${dir * 10}px 0 18px ${palette.accent})` : ''}`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** B: tabletop evidence diorama: top-down plate under a pool of light. */
export const Diorama: React.FC<{image: string; palette: Palette}> = ({image, palette}) => (
  <AbsoluteFill>
    <Plate image={image} palette={palette} push={0.08} rotate={2} archival={false} />
    <AbsoluteFill
      style={{background: 'radial-gradient(ellipse 60% 45% at 50% 48%, rgba(255,214,150,0.10) 0%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.75) 100%)'}}
    />
  </AbsoluteFill>
);

/** E: two subjects at different depths; focus racks from `front` to `back` at `rackAt` (0..1). */
export const RackFocus: React.FC<{
  background: string; front: string; back: string; palette: Palette; rackAt?: number; backRim?: boolean;
}> = ({background, front, back, palette, rackAt = 0.5, backRim = true}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const at = rackAt * durationInFrames;
  const k = interpolate(frame, [at - fps * 0.3, at + fps * 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const p = useProgress();
  return (
    <AbsoluteFill>
      <Plate image={background} palette={palette} push={0.03} blur={8} dim={0.3} archival={false} />
      <AbsoluteFill style={{transform: `translate(160px, -120px) scale(${0.78 + 0.03 * p})`}}>
        <Img src={src(back)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%',
          filter: `blur(${12 * (1 - k)}px) ${backRim ? `drop-shadow(-8px 0 20px ${palette.accent})` : ''}`}} />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(-170px, 160px) scale(${1.0 + 0.04 * p})`}}>
        <Img src={src(front)} style={{width: '100%', height: '100%', objectFit: 'contain', objectPosition: '50% 100%',
          filter: `${palette.archivalGrade} blur(${12 * k}px) brightness(${1 - 0.35 * k})`}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** H: the next shot seen through a hole in the hero object, plus a witness lower third. */
export const IrisWitness: React.FC<{
  image: string; palette: Palette; name: string; role: string; holeRadius?: number;
}> = ({image, palette, name, role, holeRadius = 300}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const open = spring({frame, fps, config: {damping: 200}, durationInFrames: Math.round(fps * 0.8)});
  const r = holeRadius * (0.6 + 0.4 * open);
  return (
    <AbsoluteFill style={{backgroundColor: palette.black}}>
      <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle ${r}px at 50% 42%, #000 92%, transparent 100%)`,
        maskImage: `radial-gradient(circle ${r}px at 50% 42%, #000 92%, transparent 100%)`}}>
        <Plate image={image} palette={palette} push={0.08} archival={false} />
      </AbsoluteFill>
      <LowerThird name={name} role={role} palette={palette} x={120} y={1240} delay={Math.round(fps * 0.6)} />
    </AbsoluteFill>
  );
};

/** F: giant accent year slams in, optional extruded title under it. Put it over a Plate. */
export const YearStamp: React.FC<{year: string; title?: string; palette: Palette; titleDelay?: number}> = ({
  year, title, palette, titleDelay = 18,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 180, mass: 0.6}});
  const shake = frame < 8 ? (random(`s${frame}`) - 0.5) * 14 : 0;
  const t = spring({frame: frame - titleDelay, fps, config: {damping: 14, stiffness: 160}});
  const extrude = Array.from({length: 10}, (_, i) => `0 ${i + 1}px 0 #5a4a3a`).join(',');
  return (
    <AbsoluteFill style={{alignItems: 'center', transform: `translate(${shake}px, ${shake * 0.5}px)`}}>
      <div style={{marginTop: 150, fontFamily: FONTS.numbers, fontSize: 380, lineHeight: 1, color: palette.accent,
        transform: `scale(${interpolate(s, [0, 1], [1.35, 1])})`, opacity: Math.min(1, s * 1.5),
        textShadow: `0 0 40px ${palette.accent}55`}}>{year}</div>
      {title ? (
        <div style={{marginTop: 10, fontFamily: FONTS.caption, fontSize: 150, color: palette.cream,
          textShadow: extrude, opacity: t, transform: `translateY(${(1 - t) * 60}px)`}}>{title}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/** G: years painted on the ground, ticking from `from` to `to`. */
export const GroundYears: React.FC<{from: number; to: number; palette: Palette}> = ({from, to, palette}) => {
  const p = useProgress();
  const year = Math.round(interpolate(p, [0.1, 0.9], [from, to], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', perspective: 900}}>
      <div style={{marginBottom: 180, fontFamily: FONTS.numbers, fontSize: 300, color: palette.cream, opacity: 0.85,
        transform: 'rotateX(58deg)', letterSpacing: 6, mixBlendMode: 'screen'}}>{year}</div>
    </AbsoluteFill>
  );
};

/** D helper: an accent ring that draws itself around the culprit. */
export const AccentRing: React.FC<{x: number; y: number; r: number; palette: Palette; delay?: number}> = ({
  x, y, r, palette, delay = 6,
}) => {
  const frame = useCurrentFrame();
  const c = 2 * Math.PI * r;
  const k = interpolate(frame - delay, [0, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920">
        <circle cx={x} cy={y} r={r} fill="none" stroke={palette.accent} strokeWidth={8} strokeDasharray={c}
          strokeDashoffset={c * (1 - k)} transform={`rotate(-90 ${x} ${y})`} style={{filter: `drop-shadow(0 0 12px ${palette.accent})`}} />
      </svg>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ type voices

/** Caption voice: condensed caps, 2-4 words, centered lower-middle; fades to grey at the end. */
export const Caption: React.FC<{text: string; palette: Palette; build?: boolean; y?: number}> = ({
  text, palette, build = false, y = 1300,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const words = text.split(/\s+/);
  const shown = build ? Math.min(words.length, 1 + Math.floor(frame / Math.round(fps * 0.22))) : words.length;
  const inK = interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'});
  const grey = interpolate(frame, [durationInFrames - 10, durationInFrames], [0, 0.6], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center'}}>
      <div style={{position: 'absolute', top: y, width: 900, textAlign: 'center', fontFamily: FONTS.caption, fontSize: 104, fontWeight: 700,
        lineHeight: 1.02, color: palette.caption, opacity: inK * (1 - grey * 0.6), letterSpacing: 1,
        textShadow: '0 4px 24px rgba(0,0,0,0.7)', filter: `grayscale(${grey})`}}>
        {words.slice(0, shown).join(' ').toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

/** Callout voice: [ MONO LABEL ] typed on, joined to the object by a hairline leader + dot. */
export const Callout: React.FC<{
  label: string; x: number; y: number; dotX: number; dotY: number; palette: Palette; delay?: number;
}> = ({label, x, y, dotX, dotY, palette, delay = 0}) => {
  const frame = useCurrentFrame() - delay;
  const {fps} = useVideoConfig();
  const text = `[ ${label.toUpperCase()} ]`;
  const chars = Math.max(0, Math.floor((frame / fps) * 25)); // ~25 chars/s
  const line = interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (frame < 0) return null;
  return (
    <AbsoluteFill>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <line x1={dotX} y1={dotY} x2={dotX + (x - dotX) * line} y2={dotY + (y - dotY) * line} stroke={palette.cream} strokeWidth={2} />
        <circle cx={dotX} cy={dotY} r={9} fill="none" stroke={palette.cream} strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: x, top: y - 22, transform: x > 540 ? 'translateX(-100%)' : undefined,
        fontFamily: FONTS.mono, fontSize: 38, letterSpacing: 3, color: palette.cream, whiteSpace: 'pre',
        textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>{text.slice(0, chars)}</div>
    </AbsoluteFill>
  );
};

/** Witness lower third: two mono lines with a vertical leader and a dot. */
export const LowerThird: React.FC<{name: string; role: string; palette: Palette; x: number; y: number; delay?: number}> = ({
  name, role, palette, x, y, delay = 0,
}) => {
  const frame = useCurrentFrame() - delay;
  const {fps} = useVideoConfig();
  if (frame < 0) return null;
  const full = `${name.toUpperCase()},\n${role.toUpperCase()}`;
  const chars = Math.floor((frame / fps) * 30);
  const lineH = interpolate(frame, [0, 8], [0, 90], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{position: 'absolute', left: 0, top: -lineH - 12, width: 2, height: lineH, background: palette.cream}} />
      <div style={{position: 'absolute', left: -8, top: -lineH - 30, width: 14, height: 14, borderRadius: 7, border: `2px solid ${palette.cream}`}} />
      <div style={{fontFamily: FONTS.mono, fontSize: 38, lineHeight: 1.25, letterSpacing: 2, color: palette.cream, whiteSpace: 'pre'}}>
        {full.slice(0, chars)}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ finish + transitions

/** Film grain + vignette over everything. */
export const FilmFinish: React.FC<{grain?: number}> = ({grain = 0.06}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width="100%" height="100%" style={{position: 'absolute', opacity: grain, mixBlendMode: 'overlay'}}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 24} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.72) 100%)'}} />
    </AbsoluteFill>
  );
};

export type TransitionKind = 'whip' | 'dip' | 'cut';

/** Wraps a shot: whip-blur or dip at its head/tail. Overlap neighbouring whip shots by ~4 frames. */
export const ShotTransition: React.FC<{inKind?: TransitionKind; outKind?: TransitionKind; children: React.ReactNode}> = ({
  inKind = 'cut', outKind = 'cut', children,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const W = 8;
  let x = 0, blur = 0, opacity = 1;
  if (inKind === 'whip' && frame < W) {
    const k = 1 - frame / W;
    x = 260 * k; blur = 28 * k;
  }
  if (outKind === 'whip' && frame > durationInFrames - W) {
    const k = (frame - (durationInFrames - W)) / W;
    x = -260 * k; blur = 28 * k;
  }
  if (inKind === 'dip') opacity *= interpolate(frame, [0, 10], [0, 1], {extrapolateRight: 'clamp'});
  if (outKind === 'dip') opacity *= interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], {extrapolateLeft: 'clamp'});
  return <AbsoluteFill style={{transform: `translateX(${x}px)`, filter: `blur(${blur}px)`, opacity}}>{children}</AbsoluteFill>;
};
