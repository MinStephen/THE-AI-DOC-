import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {DUR, FPS, H, SCENES, W, sec} from './theme';
import {Credit, End, Feed, How, Menu, Ready, RSG, Vox} from './scenes';

// Feed sits under the documentary so the paper tear reveals it.
const ORDER: [keyof typeof SCENES, React.FC][] = [
  ['feed', Feed], ['vox', Vox], ['rsg', RSG], ['how', How], ['ready', Ready], ['menu', Menu], ['end', End], ['credit', Credit],
];

export const Item7Ad: React.FC = () => (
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
  <Composition id="Item7Ad" component={Item7Ad} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} />
);
