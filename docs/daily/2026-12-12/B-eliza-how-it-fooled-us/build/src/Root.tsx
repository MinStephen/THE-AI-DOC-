import React from 'react';
import {CalculateMetadataFunction, Composition} from 'remotion';
import {VoxDoc, VoxDocProps, cameraFor} from './VoxDoc';
import {episodeProps as sampleProps} from './props';
import './fonts';
import {FPS, SIZES} from './theme';

// Frame size follows `aspect`; length follows `duration` or the last camera key.
const calculateMetadata: CalculateMetadataFunction<VoxDocProps> = ({props}) => {
  const last = cameraFor(props).reduce((m, k) => Math.max(m, k.t), 1);
  const seconds = props.duration ?? last + 0.5;
  const size = SIZES[props.aspect] ?? SIZES['16:9'];
  return {durationInFrames: Math.ceil(seconds * FPS), width: size.width, height: size.height};
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="VoxDoc"
      component={VoxDoc}
      width={1920}
      height={1080}
      fps={FPS}
      durationInFrames={FPS * 30}
      defaultProps={sampleProps}
      calculateMetadata={calculateMetadata}
    />
    {/* The same film framed for Shorts: the camera path stays, the frame is 9:16. */}
    <Composition
      id="VoxDocVertical"
      component={VoxDoc}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={FPS * 30}
      defaultProps={{...sampleProps, aspect: '9:16' as const}}
      calculateMetadata={calculateMetadata}
    />
  </>
);
