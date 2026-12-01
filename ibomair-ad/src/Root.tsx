import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile} from 'remotion';
import {DUR, FPS, H, SCENES, W, sec} from './theme';
import {Board, Credit, End, Exp, Flight, Proof, Scale} from './scenes';

const ORDER: [keyof typeof SCENES, React.FC][] = [
  ['board', Board], ['flight', Flight], ['proof', Proof], ['scale', Scale], ['exp', Exp], ['end', End], ['credit', Credit],
];

export const IbomAirAd: React.FC = () => (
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
  <Composition id="IbomAirAd" component={IbomAirAd} width={W} height={H} fps={FPS} durationInFrames={DUR * FPS} />
);
