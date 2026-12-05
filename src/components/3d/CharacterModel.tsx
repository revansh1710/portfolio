import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CharacterModelProps {
  isMoving: boolean;
  isSitting: boolean;
}

export const CharacterModel: React.FC<CharacterModelProps> = ({ isMoving, isSitting }) => {
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const walkAmp = isMoving && !isSitting ? 0.55 : 0;
    const walkFreq = 9.5;
    const swing = Math.sin(t * walkFreq) * walkAmp;

    if (leftLegRef.current && rightLegRef.current) {
      if (isSitting) {
        leftLegRef.current.rotation.x = -Math.PI / 2.2;
        rightLegRef.current.rotation.x = -Math.PI / 2.2;
      } else {
        leftLegRef.current.rotation.x = swing;
        rightLegRef.current.rotation.x = -swing;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isSitting) {
        leftArmRef.current.rotation.x = -0.65;
        rightArmRef.current.rotation.x = -0.65;
      } else {
        leftArmRef.current.rotation.x = -swing * 0.7;
        rightArmRef.current.rotation.x = swing * 0.7;
      }
    }

    if (bodyRef.current) {
      bodyRef.current.position.y = isSitting ? -0.28 : isMoving ? Math.abs(Math.sin(t * walkFreq)) * 0.04 : 0;
    }
  });

  return (
    <group ref={bodyRef}>
      {/* Head */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <meshStandardMaterial color="#E0B899" roughness={0.65} />
      </mesh>
      {/* Hair */}
      <mesh position={[0, 1.72, -0.02]} castShadow>
        <boxGeometry args={[0.36, 0.1, 0.36]} />
        <meshStandardMaterial color="#232629" roughness={0.8} />
      </mesh>
      {/* Torso / Hoodie */}
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.46, 0.54, 0.28]} />
        <meshStandardMaterial color="#3C5F7B" roughness={0.75} />
      </mesh>
      {/* Backpack */}
      <mesh position={[0, 1.14, -0.18]} castShadow>
        <boxGeometry args={[0.34, 0.4, 0.12]} />
        <meshStandardMaterial color="#232629" roughness={0.8} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.31, 1.32, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.46, 0.14]} />
          <meshStandardMaterial color="#3C5F7B" roughness={0.75} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.31, 1.32, 0]}>
        <mesh position={[0, -0.22, 0]} castShadow>
          <boxGeometry args={[0.14, 0.46, 0.14]} />
          <meshStandardMaterial color="#3C5F7B" roughness={0.75} />
        </mesh>
      </group>

      {/* Left Leg */}
      <group ref={leftLegRef} position={[-0.13, 0.82, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.56, 0.18]} />
          <meshStandardMaterial color="#232629" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.7, 0.04]} castShadow>
          <boxGeometry args={[0.19, 0.14, 0.26]} />
          <meshStandardMaterial color="#FAF7F2" roughness={0.6} />
        </mesh>
      </group>

      {/* Right Leg */}
      <group ref={rightLegRef} position={[0.13, 0.82, 0]}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.18, 0.56, 0.18]} />
          <meshStandardMaterial color="#232629" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.7, 0.04]} castShadow>
          <boxGeometry args={[0.19, 0.14, 0.26]} />
          <meshStandardMaterial color="#FAF7F2" roughness={0.6} />
        </mesh>
      </group>
    </group>
  );
};
