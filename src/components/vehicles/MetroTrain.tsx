import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type MetroPhase = 'ARRIVING' | 'BOARDING' | 'RIDING' | 'ARRIVED';

interface MetroTrainProps {
  line: 'RED' | 'BLUE';
  phase: MetroPhase;
  trainZ: number;
}

export const MetroTrain: React.FC<MetroTrainProps> = ({ line, phase, trainZ }) => {
  const trainRef = useRef<THREE.Group>(null);
  const leftDoorRef = useRef<THREE.Mesh>(null);
  const rightDoorRef = useRef<THREE.Mesh>(null);

  const stripeColor = line === 'RED' ? '#BA1A1A' : '#3C5F7B';

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (trainRef.current) {
      trainRef.current.position.z = trainZ;
    }
    const doorsOpen = phase === 'BOARDING' || phase === 'ARRIVED';
    if (leftDoorRef.current && rightDoorRef.current) {
      leftDoorRef.current.position.z = THREE.MathUtils.lerp(
        leftDoorRef.current.position.z,
        doorsOpen ? -0.9 : -0.42,
        6 * dt
      );
      rightDoorRef.current.position.z = THREE.MathUtils.lerp(
        rightDoorRef.current.position.z,
        doorsOpen ? 0.9 : 0.42,
        6 * dt
      );
    }
  });

  return (
    <group ref={trainRef} position={[4.1, 0, trainZ]}>
      {/* Main Train Body */}
      <mesh position={[0, 1.55, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.7, 14]} />
        <meshStandardMaterial color="#FAF7F2" metalness={0.25} roughness={0.35} />
      </mesh>

      {/* Line Color Stripe */}
      <mesh position={[-1.22, 1.35, 0]}>
        <boxGeometry args={[0.04, 0.35, 13.8]} />
        <meshStandardMaterial color={stripeColor} roughness={0.4} />
      </mesh>

      {/* Windows */}
      {[-4.5, -2.5, 2.5, 4.5].map((zPos) => (
        <mesh key={zPos} position={[-1.22, 1.95, zPos]}>
          <boxGeometry args={[0.04, 0.65, 1.4]} />
          <meshStandardMaterial color="#232629" roughness={0.2} />
        </mesh>
      ))}

      {/* Sliding Boarding Doors (Only open when stopped) */}
      <mesh ref={leftDoorRef} position={[-1.23, 1.35, -0.42]}>
        <boxGeometry args={[0.06, 2.0, 0.82]} />
        <meshStandardMaterial color="#5A7D9A" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh ref={rightDoorRef} position={[-1.23, 1.35, 0.42]}>
        <boxGeometry args={[0.06, 2.0, 0.82]} />
        <meshStandardMaterial color="#5A7D9A" metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
};
