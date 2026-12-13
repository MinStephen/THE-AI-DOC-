// Data-driven paper world: pieces on one canvas + a camera path + wipes + audio = the film.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, useVideoConfig} from 'remotion';
import {
  Cutout, Highlight, IconNumber, InkTitle, LabelTape, Marker, Numerals, PaperChart, PaperImage, Pin, Polaroid, Route,
  Splatter, Stamp, Tape, Text, TornStrip, Yarn, src,
} from './pieces';
import {Aspect, PALETTES, PaletteName} from './theme';
import {CamKey, Grain, SheetWipe, Wipe, WindowLight, World} from './world';
import {Board, ChatBubble, Fig, Panel} from './illo';

type NoPalette<C extends React.FC<any>> = Omit<React.ComponentProps<C>, 'palette' | 'children'>;

/** Every piece is one of the components in pieces.tsx, tagged by kind. Coordinates are world px. */
export type Piece =
  | ({kind: 'title'} & NoPalette<typeof InkTitle>)
  | ({kind: 'highlight'} & NoPalette<typeof Highlight>)
  | ({kind: 'numerals'} & NoPalette<typeof Numerals>)
  | ({kind: 'iconNumber'} & NoPalette<typeof IconNumber>)
  | ({kind: 'text'} & NoPalette<typeof Text>)
  | ({kind: 'strip'} & NoPalette<typeof TornStrip>)
  | ({kind: 'image'} & NoPalette<typeof PaperImage>)
  | ({kind: 'cutout'} & NoPalette<typeof Cutout>)
  | ({kind: 'tape'} & NoPalette<typeof Tape>)
  | ({kind: 'polaroid'} & NoPalette<typeof Polaroid>)
  | ({kind: 'label'} & NoPalette<typeof LabelTape>)
  | ({kind: 'pin'} & NoPalette<typeof Pin>)
  | ({kind: 'yarn'} & NoPalette<typeof Yarn>)
  | ({kind: 'marker'} & NoPalette<typeof Marker>)
  | ({kind: 'stamp'} & NoPalette<typeof Stamp>)
  | ({kind: 'splatter'} & NoPalette<typeof Splatter>)
  | ({kind: 'route'} & NoPalette<typeof Route>)
  | ({kind: 'chart'} & NoPalette<typeof PaperChart>)
  | ({kind: 'fig'} & React.ComponentProps<typeof Fig>)
  | ({kind: 'board'} & React.ComponentProps<typeof Board>)
  | ({kind: 'panel'} & React.ComponentProps<typeof Panel>)
  | ({kind: 'chat'} & React.ComponentProps<typeof ChatBubble>);

export type VoxDocProps = {
  palette: PaletteName;
  aspect: Aspect;
  /** Size of the world canvas in px. Lay regions out on it in reading order. */
  world: {w: number; h: number};
  camera: CamKey[];
  /** Optional camera path for 9:16 (Shorts). Without it, `camera` is used with zoom scaled to fit. */
  cameraVertical?: CamKey[];
  pieces: Piece[];
  wipes?: Wipe[];
  /** Window-light strength (0 = off). */
  light?: number;
  /** Moving grain opacity (0 = off). */
  grain?: number;
  /** Seconds. Default: last camera key + 0.5. */
  duration?: number;
  vo?: string; // narration in public/
  music?: string; // music bed in public/
  musicVolume?: number; // default 1 for a make_music.py --vo bed; about 0.2-0.35 for an unlevelled library track
  sfx?: {src: string; at: number; volume?: number}[];
};

/** The camera path for this aspect. A 16:9 path reused at 9:16 is zoomed so the same width of
 * world stays in view only as far as 0.75x; a dedicated cameraVertical is better. */
export const cameraFor = (props: VoxDocProps): CamKey[] => {
  if (props.aspect !== '9:16') return props.camera;
  if (props.cameraVertical?.length) return props.cameraVertical;
  return props.camera.map((k) => ({...k, zoom: k.zoom * 0.75}));
};

const PieceView: React.FC<{p: Piece; palette: (typeof PALETTES)[PaletteName]}> = ({p, palette}) => {
  // Each case passes the piece's own fields straight to its component.
  switch (p.kind) {
    case 'title': return <InkTitle {...p} palette={palette} />;
    case 'highlight': return <Highlight {...p} palette={palette} />;
    case 'numerals': return <Numerals {...p} palette={palette} />;
    case 'iconNumber': return <IconNumber {...p} palette={palette} />;
    case 'text': return <Text {...p} palette={palette} />;
    case 'strip': return <TornStrip {...p} palette={palette} />;
    case 'image': return <PaperImage {...p} />;
    case 'cutout': return <Cutout {...p} />;
    case 'tape': return <Tape {...p} palette={palette} />;
    case 'polaroid': return <Polaroid {...p} palette={palette} />;
    case 'label': return <LabelTape {...p} />;
    case 'pin': return <Pin {...p} palette={palette} />;
    case 'yarn': return <Yarn {...p} palette={palette} />;
    case 'marker': return <Marker {...p} palette={palette} />;
    case 'stamp': return <Stamp {...p} palette={palette} />;
    case 'splatter': return <Splatter {...p} palette={palette} />;
    case 'route': return <Route {...p} palette={palette} />;
    case 'chart': return <PaperChart {...p} palette={palette} />;
    case 'fig': return <Fig {...p} />;
    case 'board': return <Board {...p} />;
    case 'panel': return <Panel {...p} />;
    case 'chat': return <ChatBubble {...p} />;
    default: return null;
  }
};

export const VoxDoc: React.FC<VoxDocProps> = (props) => {
  const {fps} = useVideoConfig();
  const palette = PALETTES[props.palette] ?? PALETTES.paper;
  const light = props.light ?? 1;
  const keys = cameraFor(props);
  return (
    <AbsoluteFill>
      <World keys={keys} worldW={props.world.w} worldH={props.world.h} palette={palette}>
        {props.pieces.map((p, i) => (
          <PieceView key={i} p={p} palette={palette} />
        ))}
      </World>
      {light > 0 ? <WindowLight strength={light} /> : null}
      {(props.grain ?? 0.05) > 0 ? <Grain opacity={props.grain ?? 0.05} /> : null}
      {(props.wipes ?? []).map((w, i) => (
        <SheetWipe key={i} wipe={w} palette={palette} />
      ))}
      {props.vo ? <Audio src={src(props.vo)} /> : null}
      {props.music ? <Audio src={src(props.music)} volume={props.musicVolume ?? 1} /> : null}
      {(props.sfx ?? []).map((s, i) => (
        <Sequence key={i} from={Math.round(s.at * fps)} layout="none">
          <Audio src={src(s.src)} volume={s.volume ?? 0.6} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
