import React, { useMemo } from 'react';
import * as THREE from 'three';
import { random, useCurrentFrame } from 'remotion';
import { C } from '../config/palette';
import { WORLD as W } from '../config/world';
import { EV } from '../config/events';
import { ease, prog } from '../lib/ease';

const SX0 = W.skin.cx - W.skin.w / 2;
const NW = 44; // warm-air particles
const ND = 40; // sweat droplets
const NV = 64; // vapor particles

/**
 * Cutaway skin sample (epidermis / dermis / fat) with the whole story on top of it:
 *  warm boundary layer grows -> fan blows it away -> sweat film -> droplets shrink to vapor -> heat leaves.
 */
export const SkinPatch: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const sph = useMemo(() => new THREE.SphereGeometry(1, 12, 10), []);
  const warmMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.warm, transparent: true, opacity: 0.85, depthWrite: false }), []);
  const heatMat = useMemo(() => new THREE.MeshBasicMaterial({ color: C.heat, transparent: true, opacity: 0.95, depthWrite: false }), []);
  const vapMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false }), []);
  const dropMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.sweat, transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1 }), []);

  const grow = ease('inOutSine', prog(frame, EV.layerGrow[0], EV.layerGrow[1], 'linear'));
  const blow = prog(frame, EV.blow[0], EV.blow[1], 'inOutCubic');
  const sweatIn = prog(frame, EV.sweatIn[0], EV.sweatIn[1], 'outCubic');
  const evap = prog(frame, EV.evap[0], EV.evap[1], 'linear');
  const vapVis = prog(frame, EV.vapor[0], EV.vapor[0] + 14, 'outCubic') * (1 - prog(frame, EV.vapor[1] - 14, EV.vapor[1], 'inOutSine'));
  const heatVis = prog(frame, EV.heat[0], EV.heat[0] + 14, 'outCubic') * (1 - prog(frame, EV.heat[1] - 14, EV.heat[1], 'inOutSine'));
  const cool = ease('inOutSine', prog(frame, EV.skinCool[0], EV.skinCool[1], 'linear'));
  const skinColor = useMemo(() => new THREE.Color(C.skinWarm), []);
  const topColor = skinColor.clone().lerp(new THREE.Color(C.skinCool), cool).getStyle();

  const layerOpacity = 0.26 * grow * (1 - blow) + 0.03;
  const blowOffset = Math.max(0, t - EV.blow[0] / 30) * 6;

  const warm = [];
  for (let i = 0; i < NW; i++) {
    const x0 = SX0 + 0.2 + random(`wx${i}`) * (W.skin.w - 0.4);
    const z = (random(`wz${i}`) - 0.5) * (W.skin.d - 0.5);
    const y = W.topY + 0.05 + ((random(`wy${i}`) + t * 0.25) % 1) * 0.5;
    const x = x0 + blowOffset;
    const s = 0.07 * grow * Math.min(1, Math.max(0, (SX0 + W.skin.w + 3.5 - x) / 2.5));
    if (s > 0.004) warm.push(<mesh key={i} geometry={sph} material={warmMat} position={[x, y, z]} scale={s} />);
  }

  const drops = [];
  if (sweatIn > 0.01) {
    for (let i = 0; i < ND; i++) {
      const x = SX0 + 0.3 + random(`dx${i}`) * (W.skin.w - 0.6);
      const z = (random(`dz${i}`) - 0.5) * (W.skin.d - 0.5);
      const r = 0.09 + random(`dr${i}`) * 0.07;
      const shrink = 1 - 0.95 * Math.min(1, Math.max(0, evap * 1.5 - random(`dd${i}`) * 0.5));
      drops.push(<mesh key={i} geometry={sph} material={dropMat} position={[x, W.topY + r * 0.35, z]} scale={[r * sweatIn * shrink, r * 0.6 * sweatIn * shrink, r * sweatIn * shrink]} />);
    }
  }

  const vapor = [];
  if (vapVis > 0.01) {
    for (let i = 0; i < NV; i++) {
      const isHeat = i % 3 === 0;
      const ph = (t * (isHeat ? 1.0 : 0.8) + i / NV) % 1;
      const x = SX0 + 0.3 + random(`vx${i}`) * (W.skin.w - 0.6) + ph * (isHeat ? 6.5 : 4.0);
      const y = W.topY + 0.1 + ph * (isHeat ? 1.4 : 1.9);
      const z = (random(`vz${i}`) - 0.5) * (W.skin.d - 0.5);
      const env = Math.sin(Math.PI * ph);
      if (isHeat) {
        if (heatVis > 0.01) vapor.push(<mesh key={i} geometry={sph} material={heatMat} position={[x, y, z]} scale={0.1 * env * heatVis} />);
      } else {
        vapor.push(<mesh key={i} geometry={sph} material={vapMat} position={[x, y, z]} scale={0.075 * env * vapVis} />);
      }
    }
  }

  const { w, d } = W.skin;
  return (
    <group>
      {/* cutaway layers */}
      <mesh position={[W.skin.cx, 0.29, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.58, d]} /><meshStandardMaterial color={C.fat} roughness={0.7} /></mesh>
      <mesh position={[W.skin.cx, 0.98, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.8, d]} /><meshStandardMaterial color={C.dermis} roughness={0.65} /></mesh>
      <mesh position={[W.skin.cx, 1.49, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.22, d]} /><meshStandardMaterial color={topColor} roughness={0.55} /></mesh>
      {[-1.2, 0.4, 1.9, 3.2].map((o, i) => (
        <mesh key={i} position={[W.skin.cx + o - 0.4, 1.0, d / 2 + 0.005]}><circleGeometry args={[0.1, 16]} /><meshBasicMaterial color="#8d2f2a" /></mesh>
      ))}
      {/* warm boundary layer */}
      <mesh position={[W.skin.cx, W.topY + 0.3, 0]}><boxGeometry args={[w, 0.6, d]} /><meshBasicMaterial color={C.warm} transparent opacity={layerOpacity} depthWrite={false} /></mesh>
      {warm}
      {/* sweat film */}
      {sweatIn > 0.01 ? (
        <mesh position={[W.skin.cx, W.topY + 0.015, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[w - 0.1, d - 0.1]} />
          <meshPhysicalMaterial color={C.sweat} transparent opacity={0.28 * sweatIn * (1 - 0.7 * evap)} roughness={0.04} clearcoat={1} depthWrite={false} />
        </mesh>
      ) : null}
      {drops}
      {vapor}
    </group>
  );
};
