import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {HistoryDoc, HistoryDocProps} from './HistoryDoc';
import {episodeProps} from './props';
import './fonts';
import {FPS, HEIGHT, WIDTH} from './theme';

// The film is as long as its last shot.
const calculateMetadata: CalculateMetadataFunction<HistoryDocProps> = ({props}) => {
  const end = props.shots.reduce((m, s) => Math.max(m, s.from + s.dur), 1);
  return {durationInFrames: Math.ceil(end * FPS)};
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="HistoryDoc"
    component={HistoryDoc}
    width={WIDTH}
    height={HEIGHT}
    fps={FPS}
    durationInFrames={FPS * 60}
    defaultProps={episodeProps}
    calculateMetadata={calculateMetadata}
  />
);
