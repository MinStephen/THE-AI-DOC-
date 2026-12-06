import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile} from 'remotion';
import {DUR, FPS, H, W} from './theme';
import {World} from './World';
import {Ask, Chaos, Credit, End, FX, Finale, Street, Title, Wallet} from './scenes';

export const WorldStreetFilm: React.FC<{audio?: boolean}> = ({audio = true}) => (
  <AbsoluteFill style={{background: '#050404', overflow: 'hidden'}}>
    <World />
    <Chaos /><Title /><Street /><Wallet /><Ask /><Finale />
    <FX />
    <End /><Credit />
    {audio && <Audio src={staticFile('audio/mix.wav')} />}
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="WorldStreet" component={WorldStreetFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: true}} />
    <Composition id="WorldStreetSilent" component={WorldStreetFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: false}} />
  </>
);
