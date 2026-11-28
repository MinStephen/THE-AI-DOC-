import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {CUTS, FPS, H, TOTAL, W} from './theme';
import {Cut01, Cut02, Cut03, Cut04, Cut05, Cut06, Cut07, Cut08, Cut09, Cut10, Cut11, Cut12, Cut13} from './scenes';

const SCENES = [Cut01, Cut02, Cut03, Cut04, Cut05, Cut06, Cut07, Cut08, Cut09, Cut10, Cut11, Cut12, Cut13];
export type AdProps = {music: string | null};

export const BreadAd: React.FC<AdProps> = ({music}) => (
  <AbsoluteFill style={{background: '#000'}}>
    {SCENES.map((S, i) => (
      <Sequence key={i} from={CUTS[i][0]} durationInFrames={CUTS[i][1] - CUTS[i][0]} name={`Cut ${String(i + 1).padStart(2, '0')}`}>
        <S />
      </Sequence>
    ))}
    {music && <Audio src={staticFile(music)} />}
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <Composition id="BreadAd" component={BreadAd} width={W} height={H} fps={FPS} durationInFrames={TOTAL} defaultProps={{music: 'audio/score.wav'} as AdProps} />
);
