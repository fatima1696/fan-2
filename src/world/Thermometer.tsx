import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { ease, prog } from '../lib/ease';
import { readoutTexture } from './textures';

const inAny = (f: number, wins: ReadonlyArray<readonly [number, number]>) => wins.some(([a, b]) => f >= a && f <= b);
const fade = (f: number, a: number, b: number) => prog(f, a, a + 8, 'outCubic') * (1 - prog(f, b - 8, b, 'inOutSine'));

/** Round to 0.1 so only a handful of readout textures are ever needed. */
export const skinTemp = (f: number) => Math.round((33.0 - 1.6 * ease('inOutSine', prog(f, EV.skinCool[0], EV.skinCool[1], 'linear'))) * 10) / 10;
export const roomTemp = (f: number) => (f >= EV.roomBump ? 24.2 : 24.0);

/** Glass room thermometer by the fan. Room stays ~24 °C (a hair warmer from the motor). */
export const Thermometer: React.FC = () => {
  const frame = useCurrentFrame();
  const T = roomTemp(frame);
  const L = ((T - 18) / 14) * 4.2;
  const tex = useMemo(() => {
    const m: Record<string, ReturnType<typeof readoutTexture>> = {};
    ['24.0', '24.2'].forEach((v) => (m[v] = readoutTexture('ROOM', `${v}°C`, C.air)));
    return m;
  }, []);
  const vis = EV.roomReadout.reduce((m, [a, b]) => Math.max(m, fade(frame, a, b)), 0);
  return (
    <group position={W.thermo as unknown as [number, number, number]}>
      <mesh position={[0, 0.15, 0]} castShadow><cylinderGeometry args={[0.9, 1.0, 0.3, 32]} /><meshStandardMaterial color={C.mahoganyDark} roughness={0.35} /></mesh>
      <mesh position={[0, 3.0, 0]}><cylinderGeometry args={[0.24, 0.24, 5.2, 24]} /><meshPhysicalMaterial color="#e8f4f4" transparent opacity={0.22} roughness={0.05} depthWrite={false} /></mesh>
      <mesh position={[0, 0.85, 0]}><sphereGeometry args={[0.45, 24, 24]} /><meshStandardMaterial color="#d93a2e" roughness={0.3} /></mesh>
      <mesh position={[0, 0.85 + L / 2, 0]}><cylinderGeometry args={[0.1, 0.1, L, 16]} /><meshStandardMaterial color="#d93a2e" emissive="#7a1008" emissiveIntensity={0.4} /></mesh>
      {Array.from({ length: 15 }, (_, i) => (
        <mesh key={i} position={[0.3, 1.2 + i * 0.3, 0]}><boxGeometry args={[i % 5 === 0 ? 0.28 : 0.16, 0.02, 0.02]} /><meshBasicMaterial color="#2b1a0c" /></mesh>
      ))}
      {vis > 0.01 ? (
        <sprite position={[0, 6.4, 0.4]} scale={[3.2 * vis, 0.8 * vis, 1]}>
          <spriteMaterial map={tex[T.toFixed(1)]} transparent depthTest={false} />
        </sprite>
      ) : null}
    </group>
  );
};

/** Skin-temperature readout floating above the skin sample. */
export const SkinReadout: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => {
    const m: Record<string, ReturnType<typeof readoutTexture>> = {};
    for (let v = 31.4; v <= 33.05; v += 0.1) m[v.toFixed(1)] = readoutTexture('SKIN', `${v.toFixed(1)}°C`, '#ffb38a');
    return m;
  }, []);
  const vis = fade(frame, EV.skinReadout[0], EV.skinReadout[1]);
  if (vis < 0.01 || !inAny(frame, [EV.skinReadout])) return null;
  const k = skinTemp(frame).toFixed(1);
  return (
    <sprite position={[2.5, 4.4, 0.6]} scale={[3.2 * vis, 0.8 * vis, 1]}>
      <spriteMaterial map={tex[k]} transparent depthTest={false} />
    </sprite>
  );
};
