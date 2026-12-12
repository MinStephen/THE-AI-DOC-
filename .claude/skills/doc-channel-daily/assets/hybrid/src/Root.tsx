import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {Hybrid, HybridProps} from './Hybrid';
import {sampleProps} from './sampleProps';

const FPS = 30;

// The film is as long as `duration`, or as its last segment.
const calculateMetadata: CalculateMetadataFunction<HybridProps> = ({props}) => {
  const end = props.duration ?? props.segments.reduce((m, s) => Math.max(m, s.to), 1);
  return {durationInFrames: Math.ceil(end * FPS)};
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Hybrid"
    component={Hybrid}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={FPS * 60}
    defaultProps={sampleProps}
    calculateMetadata={calculateMetadata}
  />
);
