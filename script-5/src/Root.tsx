import React from 'react';
import { Composition } from 'remotion';
import { Script5 } from './Video';

export const RemotionRoot: React.FC = () => (
  <Composition id="Script5" component={Script5} durationInFrames={900} fps={30} width={1080} height={1920} />
);
