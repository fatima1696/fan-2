import React from 'react';
import { AbsoluteFill } from 'remotion';
import { DioramaScene } from './scenes/DioramaScene';
import { WhipBlur } from './overlays/WhipBlur';
import { Grade } from './overlays/Grade';
import { Captions } from './overlays/Captions';
import { DebugHud } from './overlays/DebugHud';
import { Sfx } from './audio/Sfx';
import { C } from './config/palette';

const SHOW_DEBUG = false; // true: frame/phase/pose/velocity HUD while tuning stops in Studio
const ENABLE_AUDIO = false; // true once public/audio/** exists

export const Diorama: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.backdropBottom }}>
    <WhipBlur>
      <Grade>
        <DioramaScene />
      </Grade>
    </WhipBlur>
    <Captions />
    {SHOW_DEBUG ? <DebugHud /> : null}
    {ENABLE_AUDIO ? <Sfx /> : null}
  </AbsoluteFill>
);
