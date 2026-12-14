import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile} from 'remotion';
import {DUR, FPS, H, W} from './theme';
import {World} from './World';
import {App, End, FX, Hook, Itlg, Title, XFeed} from './scenes';

export const InterLinkFilm: React.FC<{audio?: boolean}> = ({audio = true}) => (
  <AbsoluteFill style={{background: '#04030c', overflow: 'hidden'}}>
    <World />
    <Hook /><Title /><App /><XFeed /><Itlg />
    <FX />
    <End />
    {audio && <Audio src={staticFile('audio/mix.wav')} />}
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="InterLink" component={InterLinkFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: true}} />
    <Composition id="InterLinkSilent" component={InterLinkFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: false}} />
  </>
);
