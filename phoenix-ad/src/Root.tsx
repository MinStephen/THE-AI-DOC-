import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {CUTS, FPS, H, W} from './theme';
import {Cut01, Cut02, Cut03, Cut04, Cut05, Cut06, Cut07, Cut08, Cut09, Cut10, Cut11, Cut12, Cut13} from './scenes';

const SCENES = [Cut01, Cut02, Cut03, Cut04, Cut05, Cut06, Cut07, Cut08, Cut09, Cut10, Cut11, Cut12, Cut13];

export type AdProps = {music: string | null; sfx: {src: string; frame: number; volume?: number}[]};

export const PhoenixAd: React.FC<AdProps> = ({music, sfx}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {SCENES.map((S, i) => (
      <Sequence key={i} from={CUTS[i][0]} durationInFrames={CUTS[i][1] - CUTS[i][0]} name={`Cut ${String(i + 1).padStart(2, '0')}`}>
        <S />
      </Sequence>
    ))}
    {/* Audio: only the supplied files in public/audio. Nothing plays until they exist. */}
    {music && <Audio src={staticFile(music)} />}
    {sfx.map((s, i) => (
      <Sequence key={`sfx${i}`} from={s.frame}>
        <Audio src={staticFile(s.src)} volume={s.volume ?? 1} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition
    id="PhoenixAd"
    component={PhoenixAd}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={450}
    defaultProps={{music: 'audio/score.wav', sfx: []} as AdProps}
  />
);
