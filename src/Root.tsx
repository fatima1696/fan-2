import React from 'react';
import { Composition } from 'remotion';
import { Diorama } from './Video';
import { DURATION, FPS, HEIGHT, WIDTH } from './config/video';

export const RemotionRoot: React.FC = () => (
  <Composition id="Diorama" component={Diorama} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
);
