import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import TL from './timeline.json';
import {DUR, FPS, H, SC, W} from './theme';
import {Board, BoardGrain, ColdOpen, Twist} from './board';
import {Act3Grain, Break, Community, Impact, Invite, Mission, Pillars} from './act3';
import {Credit, FX, Logo} from './logo';

// client cut: holds the logo, then fades to black; no creator credit
const ToBlack: React.FC = () => { const t = useCurrentFrame() / FPS; const k = Math.min(1, Math.max(0, (t - SC.credit[0]) / 0.6)); return k > 0 ? <AbsoluteFill style={{background: '#000', opacity: k}} /> : null; };
export const TLAFilm: React.FC<{audio?: boolean; client?: boolean}> = ({audio = true, client = false}) => (
  <AbsoluteFill style={{background: '#07111f', overflow: 'hidden'}}>
    <Board /><Twist /><BoardGrain />
    <ColdOpen />
    <Mission /><Break /><Pillars /><Impact /><Community /><Invite /><Act3Grain />
    <Logo />
    <FX />
    {client ? <ToBlack /> : <Credit />}
    {audio && <Audio src={staticFile(client ? 'audio/mix_client.wav' : 'audio/mix.wav')} />}
  </AbsoluteFill>
);
export const Root: React.FC = () => (
  <>
    <Composition id="TLAFilm" component={TLAFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: true}} />
    <Composition id="TLAFilmSilent" component={TLAFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(DUR * FPS)} defaultProps={{audio: false}} />
    <Composition id="TLAClient" component={TLAFilm} width={W} height={H} fps={FPS} durationInFrames={Math.round(TL.clientDur * FPS)} defaultProps={{audio: true, client: true}} />
  </>
);
