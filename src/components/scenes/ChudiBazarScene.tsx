import React, { useCallback, useMemo, useState } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import { AABB, CharacterController, InteractablePoint } from '../3d/CharacterController';

const STALL_POSITIONS: [number, number, string][] = [
  [-4.2, -4, '#D97742'],
  [4.2, -6, '#3C5F7B'],
  [-4.2, -11, '#446652'],
  [4.2, -13, '#D97742'],
  [-4.2, -23, '#5A7D9A'],
  [4.2, -25, '#6B8E78'],
];

export const ChudiBazarScene: React.FC = () => {
  const advanceStage = useGameStore((s) => s.advanceStage);
  const showToast = useGameStore((s) => s.showToast);
  const [passedChatri, setPassedChatri] = useState(false);

  const handlePosChange = useCallback(
    (pos: THREE.Vector3) => {
      if (!passedChatri && pos.z < -16.5) {
        setPassedChatri(true);
        audioManager.playBeep(true);
        showToast('Reached Begum Bazar Chatri! Continue to Gandhi Bhavan Metro.');
      }
    },
    [passedChatri, showToast]
  );

  const getGroundHeight = useCallback((x: number, z: number): number => {
    // Gandhi Bhavan Metro entrance stairs (x in [-2.6, 0.2], z from -29.6 to -31.2)
    if (x >= -2.6 && x <= 0.2 && z <= -29.6 && z >= -31.5) {
      const progress = THREE.MathUtils.clamp((-29.6 - z) / 1.4, 0, 1);
      return progress * 0.5;
    }
    // Raised sidewalks along left and right shopfronts
    if (Math.abs(x) > 2.9) {
      return 0.1;
    }
    return 0;
  }, []);

  const colliders = useMemo<AABB[]>(
    () => [
      // Left & right shopfronts
      { minX: -6.5, maxX: -3.4, minZ: -34, maxZ: 4 },
      { minX: 3.4, maxX: 6.5, minZ: -34, maxZ: 4 },
      // Chatri pillars
      { minX: -2.75, maxX: -1.85, minZ: -17.45, maxZ: -16.55 },
      { minX: 1.85, maxX: 2.75, minZ: -17.45, maxZ: -16.55 },
      // Metro station main structure behind stairs
      { minX: -3.6, maxX: 1.2, minZ: -33.5, maxZ: -31.2 },
    ],
    []
  );

  const interactables = useMemo<InteractablePoint[]>(
    () => [
      {
        id: 'enter-gandhi-bhavan',
        label: 'Press E to climb stairs into Gandhi Bhavan Metro',
        position: [-1.2, 0, -30.5],
        radius: 2.4,
        onInteract: () => {
          audioManager.playBeep(true);
          showToast('Entering Gandhi Bhavan Metro Station (Red Line)...');
          advanceStage('WFO_METRO_CONCOURSE');
        },
      },
    ],
    [advanceStage, showToast]
  );

  return (
    <group>
      <ambientLight intensity={0.85} color="#FFF8EC" />
      <directionalLight position={[10, 18, 12]} intensity={1.35} color="#FFE4BD" castShadow />

      {/* Street Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -15]} receiveShadow>
        <planeGeometry args={[18, 46]} />
        <meshStandardMaterial color="#D8CFC0" roughness={0.92} />
      </mesh>

      {/* Road Center Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -15]} receiveShadow>
        <planeGeometry args={[5.8, 44]} />
        <meshStandardMaterial color="#4A4E54" roughness={0.95} />
      </mesh>

      {/* Chudi Bazar Sign */}
      <Html position={[0, 3.2, 1.5]} center distanceFactor={11}>
        <div className="px-3.5 py-1.5 rounded bg-charcoal text-cream-white shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
          CHUDI BAZAR · MORNING WALK
        </div>
      </Html>

      {/* Street Stalls */}
      {STALL_POSITIONS.map(([x, z, color], idx) => (
        <group key={idx} position={[x, 0, z]}>
          <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 2.2, 3.2]} />
            <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
          </mesh>
          <mesh position={[x < 0 ? 0.6 : -0.6, 2.35, 0]} rotation={[0, 0, x < 0 ? -0.22 : 0.22]} castShadow>
            <boxGeometry args={[1.6, 0.12, 3.4]} />
            <meshStandardMaterial color={color} roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Begum Bazar Chatri Landmark Archway */}
      <group position={[0, 0, -17]}>
        <mesh position={[-2.3, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.38, 4.4, 12]} />
          <meshStandardMaterial color="#E8DFD1" roughness={0.75} />
        </mesh>
        <mesh position={[2.3, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.38, 4.4, 12]} />
          <meshStandardMaterial color="#E8DFD1" roughness={0.75} />
        </mesh>
        <mesh position={[0, 4.5, 0]} castShadow>
          <boxGeometry args={[5.6, 0.65, 1.1]} />
          <meshStandardMaterial color="#D0C8BA" roughness={0.75} />
        </mesh>
        <mesh position={[0, 5.25, 0]} castShadow>
          <sphereGeometry args={[1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#D97742" roughness={0.6} />
        </mesh>
        <Html position={[0, 6.2, 0]} center distanceFactor={12}>
          <div className="px-3 py-1 rounded bg-light-tertiary text-light-on-tertiary shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
            BEGUM BAZAR CHATRI
          </div>
        </Html>
      </group>

      {/* Gandhi Bhavan Metro Station Entrance */}
      <group position={[-1.2, 0, -32]}>
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 3.6, 2.6]} />
          <meshStandardMaterial color="#ECE5D9" roughness={0.7} />
        </mesh>
        <mesh position={[0, 3.2, 1.35]}>
          <boxGeometry args={[4.2, 0.65, 0.15]} />
          <meshStandardMaterial color="#BA1A1A" roughness={0.5} />
        </mesh>
        {/* Stepped Stairs */}
        <mesh position={[0, 0.125, 2.2]} receiveShadow>
          <boxGeometry args={[2.8, 0.25, 0.7]} />
          <meshStandardMaterial color="#C8C0B4" />
        </mesh>
        <mesh position={[0, 0.25, 1.55]} receiveShadow>
          <boxGeometry args={[2.8, 0.5, 0.7]} />
          <meshStandardMaterial color="#BEB6AA" />
        </mesh>
        <Html position={[0, 4.3, 1.4]} center distanceFactor={11}>
          <div className="px-3.5 py-1.5 rounded bg-light-error text-light-on-error shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
            GANDHI BHAVAN METRO · RED LINE
          </div>
        </Html>
      </group>

      <CharacterController
        initialPosition={[0, 0, 2]}
        bounds={{ minX: -5.5, maxX: 5.5, minZ: -33.5, maxZ: 3.5 }}
        colliders={colliders}
        interactables={interactables}
        cameraOffset={[0, 2.35, 4.2]}
        cameraLookAtOffset={[0, 1.25, -1.6]}
        cameraBounds={{ minX: -3.2, maxX: 3.2, minY: 1.0, maxY: 5.5, minZ: -33.0, maxZ: 5.5 }}
        getGroundHeight={getGroundHeight}
        surface="stone"
        onPositionChange={handlePosChange}
      />
    </group>
  );
};
