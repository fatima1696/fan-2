import React from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useVideoConfig } from 'remotion';
import { C } from '../config/palette';
import { CameraRig } from './CameraRig';
import { Backdrop, Desk } from '../world/Stage';
import { Fan } from '../world/Fan';
import { Breeze } from '../world/Breeze';
import { SkinPatch } from '../world/SkinPatch';
import { SkinReadout, Thermometer } from '../world/Thermometer';

/** One persistent desk. Beats are camera flights between props, never scene swaps. */
export const DioramaScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows
      camera={{ fov: 34, near: 0.05, far: 300, position: [0, 6, 12] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
      style={{ backgroundColor: C.backdropBottom }}
    >
      <CameraRig />
      {/* warm key from upper-left + cool fill + warm bounce: tune intensities in Studio */}
      <hemisphereLight args={['#ffe7cc', '#7a3b1a', 0.7]} />
      <directionalLight
        position={[-9, 15, 10]}
        color="#ffd7a3"
        intensity={2.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={6}
        shadow-bias={-0.0004}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      <pointLight position={[12, 7, 8]} color="#9fc4e8" intensity={30} distance={60} />
      <pointLight position={[6, 9, -2]} color="#ffffff" intensity={18} distance={30} /> {/* specular hotspots */}
      <Backdrop />
      <Desk />
      <Fan />
      <Breeze />
      <Thermometer />
      <SkinPatch />
      <SkinReadout />
    </ThreeCanvas>
  );
};
