import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {DUR, FPS, H, SCENES, W, sec} from './theme';
import {Browse, Build, Credit, Hero, Hook, Pay, Relax} from './scenes';

const ORDER: [keyof typeof SCENES, React.FC][] = [
  ['hook', Hook], ['browse', Browse], ['build', Build], ['pay', Pay], ['relax', Relax], ['hero', Hero], ['credit', Credit],
];

export const NeoAd: React.FC = () => (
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
  <Composition id="NeoAd" component={NeoAd} width={W} height={H} fps={FPS} durationInFrames={DUR * FPS} />
);
