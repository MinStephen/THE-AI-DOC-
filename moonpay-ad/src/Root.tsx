import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {DUR, FPS, H, SCENES, W, sec} from './theme';
import {App, Burst, Cats, Credit, End, Steps, Vox} from './scenes';

// burst sits under vox so the torn paper halves fly off over it
const ORDER: [keyof typeof SCENES, React.FC][] = [
  ['burst', Burst], ['vox', Vox], ['cats', Cats], ['app', App], ['steps', Steps], ['end', End], ['credit', Credit],
];

export const MoonPayAd: React.FC = () => (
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
  <Composition id="MoonPayAd" component={MoonPayAd} width={W} height={H} fps={FPS} durationInFrames={DUR * FPS} />
);
