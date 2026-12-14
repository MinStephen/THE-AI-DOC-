// One film, two styles. Cinematic segments (history-documentary: dark archive plates, captions,
// iris witnesses, year stamps) and paper-world segments (vox-explainer: one camera over a collage
// of documents, strips, markers) share one timeline, one narration and one music bed.
//
// Time is GLOBAL everywhere. A segment's shot `from`, camera key `t`, piece `at` and sfx `at`
// are all seconds on the film's timeline (the narration's), so a story can leave the paper world
// and come back to it without re-timing anything. Two vox segments may share one world object,
// and the camera then carries on where it left off.
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {HistoryDoc, HistoryDocProps} from './cine/HistoryDoc';
import {VoxDoc, VoxDocProps} from './vox/VoxDoc';
import {CamKey, SheetWipe} from './vox/world';
import {PALETTES as PAPER} from './vox/theme';
import {CapWord, Captions, EndCard} from './vox/illo';

/** How a segment enters (the join with the segment before it). */
export type Join = 'cut' | 'paper' | 'whip' | 'flash' | 'dip';

type CineProps = Omit<HistoryDocProps, 'vo' | 'bed' | 'music' | 'musicVolume'>;
type VoxProps = Omit<VoxDocProps, 'vo' | 'music' | 'musicVolume' | 'aspect' | 'camera'> & {camera?: CamKey[]};

export type Segment =
  | {style: 'cine'; from: number; to: number; in?: Join; inDur?: number; props: CineProps}
  | {style: 'vox'; from: number; to: number; in?: Join; inDur?: number; props: VoxProps};

export type HybridProps = {
  segments: Segment[];
  /** Narration in public/ (one file for the whole film). */
  vo?: string;
  /** Music bed in public/, made by make_music.py --vo (already ducked and levelled): volume 1. */
  music?: string;
  musicVolume?: number;
  /** Film-level sfx (whooshes on joins, hits that cross a join). Segment sfx stay in segment props. */
  sfx?: {src: string; at: number; volume?: number}[];
  /** Seconds. Default: the last segment's `to`. */
  duration?: number;
  /** Burned-in karaoke captions from word timings (screen space, over every segment). */
  captions?: {words: CapWord[]; y?: number; size?: number; hide?: [number, number][]};
  /** Visual-only subscribe + bell end card (not narrated). Starts at `at`; keep music under it. */
  endCard?: {at: number; dur?: number; line?: string; handle?: string};
};

const JOIN_DUR: Record<Join, number> = {cut: 0, paper: 0.9, whip: 0.34, flash: 0.3, dip: 0.6};
const src = (p: string) => (/^https?:\/\//.test(p) ? p : staticFile(p));
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Whip pan across a join: the outgoing picture smears out to the left, the incoming one in from the right. */
const WhipWrap: React.FC<{from: number; to: number; whipIn: number; whipOut: number; children: React.ReactNode}> = ({
  from, to, whipIn, whipOut, children,
}) => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  const ease = Easing.bezier(0.7, 0, 0.3, 1);
  let k = 0;
  let dir = 0;
  if (whipIn > 0 && t < from + whipIn / 2) {
    k = 1 - ease(clamp01((t - from) / (whipIn / 2)));
    dir = 1;
  }
  if (whipOut > 0 && t > to - whipOut / 2) {
    k = ease(clamp01((t - (to - whipOut / 2)) / (whipOut / 2)));
    dir = -1;
  }
  if (k <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill
      style={{
        transform: `translateX(${dir * k * width * 0.15}px) scale(${1 + 0.35 * k})`,
        filter: `blur(${(k * 38).toFixed(1)}px)`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Flash or dip centred on the join. Paper uses the vox sheet wipe (covers the frame at the join). */
const JoinOverlay: React.FC<{kind: Join; at: number; dur: number}> = ({kind, at, dur}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  if (kind === 'paper') {
    return <SheetWipe wipe={{at: at - dur * 0.45, dur, from: 'right'}} palette={PAPER.paper} />;
  }
  const o = interpolate(Math.abs(t - at), [0, dur / 2], [1, 0], {extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  const color = kind === 'flash' ? '#F4F7FA' : '#000000';
  return <AbsoluteFill style={{backgroundColor: color, opacity: kind === 'flash' ? o ** 1.6 : o}} />;
};

const SegmentView: React.FC<{seg: Segment}> = ({seg}) =>
  seg.style === 'cine' ? (
    <HistoryDoc {...seg.props} />
  ) : (
    <VoxDoc {...seg.props} aspect="9:16" camera={seg.props.camera ?? seg.props.cameraVertical ?? []} />
  );

export const Hybrid: React.FC<HybridProps> = (props) => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const segs = [...props.segments].sort((a, b) => a.from - b.from);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B0F14'}}>
      {segs.map((seg, i) => {
        const next = segs[i + 1];
        const start = f(seg.from);
        const end = Math.max(start + 1, f(seg.to));
        const whipIn = i > 0 && seg.in === 'whip' ? seg.inDur ?? JOIN_DUR.whip : 0;
        const whipOut = next?.in === 'whip' ? next.inDur ?? JOIN_DUR.whip : 0;
        return (
          <Sequence key={i} from={start} durationInFrames={end - start} name={`${i + 1} ${seg.style} ${seg.from}-${seg.to}s`}>
            {/* Shift back to film time so every time inside the segment is global. */}
            <Sequence from={-start} durationInFrames={durationInFrames}>
              <WhipWrap from={seg.from} to={seg.to} whipIn={whipIn} whipOut={whipOut}>
                <SegmentView seg={seg} />
              </WhipWrap>
            </Sequence>
          </Sequence>
        );
      })}
      {segs.map((seg, i) =>
        i > 0 && seg.in && seg.in !== 'cut' && seg.in !== 'whip' ? (
          <JoinOverlay key={`join${i}`} kind={seg.in} at={seg.from} dur={seg.inDur ?? JOIN_DUR[seg.in]} />
        ) : null,
      )}
      {props.captions ? <Captions {...props.captions} /> : null}
      {props.endCard ? <EndCard {...props.endCard} /> : null}
      {props.music ? <Audio src={src(props.music)} volume={props.musicVolume ?? 1} /> : null}
      {props.vo ? <Audio src={src(props.vo)} /> : null}
      {(props.sfx ?? []).map((s, i) => (
        <Sequence key={`sfx${i}`} from={f(s.at)} layout="none">
          <Audio src={src(s.src)} volume={s.volume ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
