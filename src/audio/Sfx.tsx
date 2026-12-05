import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';
import { SFX } from '../config/sfx';
import { FPS, sec } from '../config/video';

/**
 * Narration + SFX. Disabled by default (ENABLE_AUDIO in Video.tsx) because the render fails
 * if a referenced file is missing. Drop files into public/audio/ then flip the flag:
 *   public/audio/vo.mp3          narration (target -14 LUFS, flat dynamics: LRA ~2-3 LU)
 *   public/audio/sfx/*.wav       see config/sfx.ts
 * Mix: SFX 8-14 dB under VO; duck whooshes ~3 dB while speech is active.
 */
export const Sfx: React.FC = () => (
  <>
    <Audio src={staticFile('audio/vo.mp3')} volume={1} />
    {SFX.map((c, i) => {
      const from = Math.max(0, sec(c.t - (c.lead ?? 0)));
      const dur = c.loopUntil ? sec(c.loopUntil - c.t) : Math.round(FPS * 3);
      return (
        <Sequence key={i} from={from} durationInFrames={Math.max(1, dur)}>
          <Audio src={staticFile(`audio/sfx/${c.file}`)} volume={c.vol * 0.35} loop={Boolean(c.loopUntil)} />
        </Sequence>
      );
    })}
  </>
);
