import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random, useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';

const N = 90;
const X0 = W.fan[0] + 1.3;
const LEN = 21;

/** Fan breeze: cool-white particles streaming +x, deflected over the skin sample. Pure f(frame). */
export const Breeze: React.FC = () => {
  const frame = useCurrentFrame();
  const geo = useMemo(() => new THREE.SphereGeometry(0.055, 8, 8), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.cool, transparent: true, opacity: 0.7, depthWrite: false }), []);
  const t = frame / 30;
  const dots = [];
  for (let i = 0; i < N; i++) {
    const u = (i / N + t * 0.3) % 1;
    const x = X0 + u * LEN;
    const y0 = W.headY + (random(`by${i}`) - 0.5) * 1.9 - u * 0.9;
    const z = (random(`bz${i}`) - 0.5) * 3.0;
    const overSkin = x > W.skin.cx - W.skin.w / 2 - 0.3 && x < W.skin.cx + W.skin.w / 2 + 0.6;
    const y = overSkin ? Math.max(y0, W.topY + 0.15 + random(`bl${i}`) * 0.55) : y0;
    dots.push(<mesh key={i} geometry={geo} material={mat} position={[x, y, z]} scale={Math.pow(Math.sin(Math.PI * u), 0.5)} />);
  }
  return <group>{dots}</group>;
};
