import React from 'react';
import { AbsoluteFill } from 'remotion';

/** Warm grade + soft vignette + cheap tilt-shift (top/bottom blur bands). Static, so deterministic. */
export const Grade: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill>
    <AbsoluteFill style={{ filter: 'saturate(1.1) contrast(1.05) brightness(1.02)' }}>{children}</AbsoluteFill>
    {(['top', 'bottom'] as const).map((side) => (
      <div
        key={side}
        style={{
          position: 'absolute', left: 0, right: 0, [side]: 0, height: '24%',
          backdropFilter: 'blur(5px)', WebkitBackdropFilter: 'blur(5px)',
          maskImage: `linear-gradient(to ${side === 'top' ? 'bottom' : 'top'}, black, transparent)`,
          WebkitMaskImage: `linear-gradient(to ${side === 'top' ? 'bottom' : 'top'}, black, transparent)`,
        }}
      />
    ))}
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(40,10,0,0.28) 100%)' }} />
  </AbsoluteFill>
);
