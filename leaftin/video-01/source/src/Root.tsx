import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import tl from './timeline.json';
export const Root: React.FC = () => (
  <Composition id="Leaftin" component={Video} durationInFrames={Math.round(tl.total * 30)} fps={30} width={1080} height={1920} />
);
