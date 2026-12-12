// Data-driven composition: the shot list (JSON) becomes the film.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {
  AccentRing, Callout, Caption, Diorama, FilmFinish, GroundYears, IrisWitness, ParallaxPortrait,
  Plate, RackFocus, ShotTransition, TransitionKind, YearStamp,
} from './components';
import {PALETTES, PaletteName} from './theme';
import {Book, ChatScreen, Door, LineMark, PlateMove, QuoteCard, TypePaper} from './episode';

export type Shot = {
  /** Start and length in seconds (from script_timing.py --json + edit). */
  from: number;
  dur: number;
  /** Shot family from references/visual-grammar.md, or BLACK for a dip. */
  family: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X' | 'BLACK';
  /** X: an episode-specific shot from episode.tsx, chosen by name, with its own params. */
  custom?: 'plate' | 'door' | 'teletype' | 'quote' | 'book' | 'chat';
  params?: Record<string, any>;
  /** Seconds into the shot when the caption appears (default 0). */
  captionAt?: number;
  image?: string; // background plate (public/ path or URL)
  subject?: string; // A: cut-out PNG; E: front subject
  second?: string; // E: back subject (gets the accent rim)
  rackAt?: number; // E: 0..1 when focus pulls to the back subject
  rim?: boolean; // A: accent rim light
  caption?: string;
  captionBuild?: boolean; // reveal word by word (quotes)
  callouts?: {label: string; x: number; y: number; dotX: number; dotY: number; delay?: number}[];
  ring?: {x: number; y: number; r: number};
  year?: string; // F
  title?: string; // F
  years?: [number, number]; // G
  witness?: {name: string; role: string}; // H
  push?: number;
  in?: TransitionKind;
  out?: TransitionKind;
};

export type HistoryDocProps = {
  palette: PaletteName;
  shots: Shot[];
  vo?: string; // narration file in public/
  bed?: string; // drone bed in public/
  sfx?: {src: string; at: number; volume?: number}[];
};

const ShotView: React.FC<{shot: Shot; palette: (typeof PALETTES)[PaletteName]}> = ({shot: s, palette}) => {
  const img = s.image ?? '';
  switch (s.family) {
    case 'A':
      return s.subject ? (
        <ParallaxPortrait background={img} subject={s.subject} palette={palette} rim={s.rim} push={s.push} />
      ) : (
        <Plate image={img} palette={palette} push={s.push ?? 0.06} />
      );
    case 'B':
      return <Diorama image={img} palette={palette} />;
    case 'C':
    case 'D':
      return <Plate image={img} palette={palette} push={s.push ?? 0.07} archival={s.family === 'D'} rotate={s.family === 'C' ? 1.5 : 0} />;
    case 'E':
      return s.subject && s.second ? (
        <RackFocus background={img} front={s.subject} back={s.second} palette={palette} rackAt={s.rackAt} />
      ) : (
        <Plate image={img} palette={palette} push={s.push ?? 0.05} archival={false} />
      );
    case 'F':
      return (
        <AbsoluteFill>
          <Plate image={img} palette={palette} push={s.push ?? 0.05} />
          {s.year ? <YearStamp year={s.year} title={s.title} palette={palette} /> : null}
        </AbsoluteFill>
      );
    case 'G':
      return (
        <AbsoluteFill>
          <Plate image={img} palette={palette} push={s.push ?? 0.04} archival={false} />
          {s.years ? <GroundYears from={s.years[0]} to={s.years[1]} palette={palette} /> : null}
        </AbsoluteFill>
      );
    case 'X': {
      const q = s.params ?? {};
      switch (s.custom) {
        case 'plate':
          return (
            <AbsoluteFill>
              <PlateMove image={img} palette={palette} from={q.from} to={q.to} origin={q.origin} archival={q.archival ?? true} scrim={q.scrim} dim={q.dim}>
                {q.mark ? <LineMark {...q.mark} color={palette.accent} /> : null}
              </PlateMove>
            </AbsoluteFill>
          );
        case 'door':
          return (
            <Door palette={palette} closeAt={q.closeAt} closeDur={q.closeDur} far={q.far}>
              {q.paper ? (
                <AbsoluteFill style={{top: 1000}}>
                  <TypePaper lines={q.paper} palette={palette} headY={700} size={32} lit bare above={250} />
                </AbsoluteFill>
              ) : null}
            </Door>
          );
        case 'teletype':
          return <TypePaper lines={q.lines} palette={palette} header={q.header} rate={q.rate} />;
        case 'quote':
          return <QuoteCard palette={palette} head={q.head} body={q.body} foot={q.foot} hlAt={q.hlAt} />;
        case 'book':
          return <Book palette={palette} lines={q.lines} sub={q.sub} author={q.author} />;
        case 'chat':
          return <ChatScreen palette={palette} bubbles={q.bubbles} />;
        default:
          return null;
      }
    }
    case 'H':
      return <IrisWitness image={img} palette={palette} name={s.witness?.name ?? ''} role={s.witness?.role ?? ''} />;
    default:
      return <AbsoluteFill style={{backgroundColor: palette.black}} />;
  }
};

export const HistoryDoc: React.FC<HistoryDocProps> = ({palette: paletteName, shots, vo, bed, sfx = []}) => {
  const {fps} = useVideoConfig();
  const palette = PALETTES[paletteName];
  const f = (sec: number) => Math.round(sec * fps);
  return (
    <AbsoluteFill style={{backgroundColor: palette.black}}>
      {shots.map((s, i) => (
        <Sequence key={i} from={f(s.from)} durationInFrames={Math.max(1, f(s.dur))} name={`${i + 1} ${s.family} ${s.caption ?? ''}`}>
          <ShotTransition inKind={s.in} outKind={s.out}>
            <ShotView shot={s} palette={palette} />
            {s.ring ? <AccentRing {...s.ring} palette={palette} /> : null}
            {(s.callouts ?? []).map((c, j) => (
              <Callout key={j} {...c} palette={palette} />
            ))}
          </ShotTransition>
          {s.caption ? (
            <Sequence from={f(s.captionAt ?? 0)} layout="none">
              <Caption text={s.caption} build={s.captionBuild} palette={palette} />
            </Sequence>
          ) : null}
        </Sequence>
      ))}
      <FilmFinish />
      {bed ? <Audio src={staticFile(bed)} volume={0.12} /> : null}
      {vo ? <Audio src={staticFile(vo)} /> : null}
      {sfx.map((x, i) => (
        <Sequence key={`sfx${i}`} from={f(x.at)} layout="none">
          <Audio src={staticFile(x.src)} volume={x.volume ?? 0.5} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
