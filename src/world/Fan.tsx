import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random, useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { prog } from '../lib/ease';

/** Desk fan facing +x. Blades turn at a fixed step per frame (+ a translucent blur disc to avoid strobing). */
export const Fan: React.FC = () => {
  const frame = useCurrentFrame();
  const spin = frame * 0.42;
  const y = W.headY;
  return (
    <group position={W.fan as unknown as [number, number, number]}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow><cylinderGeometry args={[1.5, 1.7, 0.4, 40]} /><meshStandardMaterial color={C.fan} roughness={0.3} metalness={0.2} /></mesh>
      <mesh position={[0, 1.2, 0]} castShadow><cylinderGeometry args={[0.22, 0.28, 2.0, 20]} /><meshStandardMaterial color={C.chrome} metalness={1} roughness={0.25} /></mesh>
      <group position={[0, y, 0]}>
        {/* motor housing behind the blades */}
        <mesh position={[-1.1, 0, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.75, 0.62, 1.4, 32]} /><meshStandardMaterial color={C.fan} roughness={0.3} metalness={0.3} /></mesh>
        <mesh position={[-0.35, 0, 0]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.28, 0.28, 0.5, 20]} /><meshStandardMaterial color="#222" metalness={1} roughness={0.3} /></mesh>
        {/* blades */}
        <group rotation-x={spin}>
          {[0, 1, 2].map((i) => (
            <group key={i} rotation-x={(i * Math.PI * 2) / 3}>
              <mesh position={[0, 0.85, 0]} rotation-y={0.35} castShadow><boxGeometry args={[0.06, 1.5, 0.62]} /><meshStandardMaterial color={C.blade} roughness={0.4} /></mesh>
            </group>
          ))}
          <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.3, 16]} /><meshStandardMaterial color={C.chrome} metalness={1} roughness={0.3} /></mesh>
        </group>
        <mesh rotation-y={Math.PI / 2}><circleGeometry args={[1.65, 48]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.1} depthWrite={false} /></mesh>
        {/* safety cage: rings + spokes */}
        {[0.5, 0.95, 1.4, 1.85].map((r, i) => (
          <mesh key={i} position={[0.45, 0, 0]} rotation-y={Math.PI / 2}><torusGeometry args={[r, 0.018, 8, 64]} /><meshStandardMaterial color={C.chrome} metalness={1} roughness={0.22} /></mesh>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <mesh key={i} position={[0.45, 0, 0]} rotation-x={(i / 10) * Math.PI}><boxGeometry args={[0.02, 3.7, 0.02]} /><meshStandardMaterial color={C.chrome} metalness={1} roughness={0.22} /></mesh>
        ))}
        <mesh position={[-0.3, 0, 0]} rotation-y={Math.PI / 2}><torusGeometry args={[1.85, 0.03, 8, 64]} /><meshStandardMaterial color={C.chrome} metalness={1} roughness={0.22} /></mesh>
      </group>
      <MotorHeat />
    </group>
  );
};

/** Faint orange shimmer rising off the motor housing ("the fan's motor gives off a little heat"). */
const MotorHeat: React.FC = () => {
  const frame = useCurrentFrame();
  const [a, b] = EV.motorHeat;
  const vis = prog(frame, a, a + 10, 'outCubic') * (1 - prog(frame, b - 12, b, 'inOutSine'));
  const geo = useMemo(() => new THREE.SphereGeometry(0.07, 8, 8), []);
  if (vis < 0.01) return null;
  const t = frame / 30;
  return (
    <group>
      {Array.from({ length: 28 }, (_, i) => {
        const ph = (t * 0.55 + i / 28) % 1;
        const x = -1.5 + (random(`mx${i}`) - 0.5) * 1.1 + 0.08 * Math.sin(t * 5 + i);
        const z = (random(`mz${i}`) - 0.5) * 1.2;
        return (
          <mesh key={i} geometry={geo} position={[x, W.headY + 0.7 + ph * 1.9, z]} scale={vis * Math.sin(Math.PI * ph) * 1.4}>
            <meshBasicMaterial color={C.warm} transparent opacity={0.8} />
          </mesh>
        );
      })}
    </group>
  );
};
