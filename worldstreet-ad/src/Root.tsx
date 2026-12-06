import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {DUR, FPS, H, SC, W} from './theme';
import {World} from './World';
import {Ask, Chaos, Credit, End, FX, Finale, Street, Title, Wallet} from './scenes';

// client cut: ends on the end card with a fade to black, no creator credit
const ToBlack: React.FC = () => { const t = useCurrentFrame() / FPS; const k = Math.min(1, Math.max(0, (t - (SC.credit[0] - 0.6)) / 0.6)); return k > 0 ? <AbsoluteFill style={{background: '#000', opacity: k}} /> : null; };
export const WorldStreetFilm: React.FC<{audio?: boolean; client?: boolean}> = ({audio = true, client = false}) => (
  <AbsoluteFill style={{background: '#050404', overflow: 'hidden'}}>
    <World />
    <Chaos /><Title /><Street /><Wallet /><Ask /><Finale />
    <FX />
    <End />{client ? <ToBlack /> : <Credit />}
    {audio && <Audio src={staticFile(client ? 'audio/mix_client.wav' : 'audio/mix.wav')} />}
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="WorldStreet" component={WorldStreetFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: true}} />
    <Composition id="WorldStreetSilent" component={WorldStreetFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: false}} />
    <Composition id="WorldStreetClient" component={WorldStreetFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(SC.credit[0] * FPS)} defaultProps={{audio: true, client: true}} />
  </>
);
