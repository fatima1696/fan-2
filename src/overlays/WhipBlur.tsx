import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { TIMELINE } from '../config/stops';
import { screenVelocity } from '../lib/camera';

/**
 * Deterministic directional motion blur with ONE WebGL context: an anisotropic SVG
 * Gaussian whose x/y std-dev follow the camera's image-plane velocity (shutter ~180 deg
 * => box length 0.5*v => std ~ 0.144*v). Peaks in the reference are 65-250 px/frame @720w,
 * which is why whips look smeared. Upgrade path: @remotion/motion-blur CameraMotionBlur
 * around the canvas for whip frames only (multiple canvases => watch WebGL context limits).
 */
export const WhipBlur: React.FC<{ children: React.ReactNode; k?: number; max?: number }> = ({ children, k = 0.144, max = 42 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [vx, vy] = screenVelocity(TIMELINE, frame, width, height);
  const sx = Math.min(max, Math.abs(vx) * k);
  const sy = Math.min(max, Math.abs(vy) * k);
  const on = sx + sy > 0.5;
  return (
    <>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id="whipBlur" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: on ? 'url(#whipBlur)' : undefined, transform: on ? `scale(${1 + (sx + sy) / 700})` : undefined }}>
        {children}
      </AbsoluteFill>
    </>
  );
};
