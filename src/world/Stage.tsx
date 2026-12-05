import React, { useMemo } from 'react';
import { C } from '../config/palette';
import { backdropTexture, woodTexture } from './textures';

export const Backdrop: React.FC = () => {
  const t = useMemo(() => backdropTexture(), []);
  return (
    <mesh position={[0, 20, -60]}>
      <planeGeometry args={[260, 140]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
};

export const Desk: React.FC = () => {
  const t = useMemo(() => woodTexture('desk', C.mahogany, [10, 6]), []);
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[160, 100]} />
      <meshStandardMaterial map={t} roughness={0.38} metalness={0.05} />
    </mesh>
  );
};
