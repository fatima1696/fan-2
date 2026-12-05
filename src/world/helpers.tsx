import React, { useMemo } from 'react';
import * as THREE from 'three';
import { V3 } from '../lib/vec';

/** Cylinder between two world points (rigging, dividers legs, masts at an angle). */
export const Rod: React.FC<{ a: V3; b: V3; r?: number; color?: string; metal?: number; rough?: number }> = ({
  a, b, r = 0.025, color = '#2b1a0c', metal = 0, rough = 0.6,
}) => {
  const { pos, quat, length } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    return {
      length: dir.length(),
      pos: va.clone().add(vb).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat} castShadow>
      <cylinderGeometry args={[r, r, length, 10]} />
      <meshStandardMaterial color={color} metalness={metal} roughness={rough} />
    </mesh>
  );
};

export const BRASS = { color: '#c9a043', metalness: 1, roughness: 0.28 } as const;
