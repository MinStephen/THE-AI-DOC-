import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {DUR, FPS, H, SCENES, W, sec} from './theme';
import {Credit, End, Features, Morning, Night, Reveal} from './scenes';

const ORDER: [keyof typeof SCENES, React.FC][] = [
  ['night', Night], ['reveal', Reveal], ['feat', Features], ['morning', Morning], ['end', End], ['credit', Credit],
];
export const ItelFanAd: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {ORDER.map(([k, S]) => (
      <Sequence key={k} from={sec(SCENES[k][0])} durationInFrames={sec(SCENES[k][1]) - sec(SCENES[k][0])} name={k}>
        <S />
      </Sequence>
    ))}
    <Audio src={staticFile('audio/mix.wav')} />
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <Composition id="ItelFanAd" component={ItelFanAd} width={W} height={H} fps={FPS} durationInFrames={DUR * FPS} />
);
