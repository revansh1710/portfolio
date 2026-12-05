import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import { CharacterController, InteractablePoint } from '../3d/CharacterController';
import { CharacterModel } from '../3d/CharacterModel';
import {
  createInitialBikeState,
  getRoadX,
  getRoadYaw,
  stepBikeRidePhysics,
} from '../vehicles/MotorcyclePhysics';

export const BikeRideScene: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const bikeBooked = useGameStore((s) => s.bikeBooked);
  const advanceStage = useGameStore((s) => s.advanceStage);
  const showToast = useGameStore((s) => s.showToast);

  const [mounted, setMounted] = useState(false);
  const [braking, setBraking] = useState(false);

  const bikeGroupRef = useRef<THREE.Group>(null);
  const chassisRef = useRef<THREE.Group>(null);
  const frontWheelRef = useRef<THREE.Mesh>(null);
  const rearWheelRef = useRef<THREE.Mesh>(null);
  const forkRef = useRef<THREE.Group>(null);

  const simRef = useRef(createInitialBikeState(12));
  const camTargetRef = useRef(new THREE.Vector3());
  const mountTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (mountTimerRef.current) clearTimeout(mountTimerRef.current);
    };
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.getElapsedTime();
    const sim = simRef.current;

    if (stage === 'WFO_BIKE_BOOKING') {
      if (bikeBooked && sim.z > -1.2) {
        const dist = sim.z - -1.2;
        const approachSpeed = Math.min(6.5, dist * 1.8);
        sim.speed = THREE.MathUtils.lerp(sim.speed, approachSpeed, 4 * dt);
        sim.z -= sim.speed * dt;
        sim.x = getRoadX(sim.z) + 1.4;
        setBraking(dist < 2.2);
      } else if (bikeBooked) {
        sim.speed = THREE.MathUtils.lerp(sim.speed, 0, 8 * dt);
        setBraking(false);
      }

      sim.wheelRotation -= (sim.speed * dt) / 0.3;
      if (bikeGroupRef.current) {
        bikeGroupRef.current.position.set(sim.x, 0, sim.z);
      }
      if (frontWheelRef.current) frontWheelRef.current.rotation.x = sim.wheelRotation;
      if (rearWheelRef.current) rearWheelRef.current.rotation.x = sim.wheelRotation;
      return;
    }

    if (stage === 'WFO_BIKE_RIDE' && bikeGroupRef.current && chassisRef.current) {
      const arrived = stepBikeRidePhysics(sim, dt, -58);
      if (sim.isBraking !== braking) setBraking(sim.isBraking);

      if (frontWheelRef.current) frontWheelRef.current.rotation.x = sim.wheelRotation;
      if (rearWheelRef.current) rearWheelRef.current.rotation.x = sim.wheelRotation;
      if (forkRef.current) forkRef.current.rotation.y = sim.steerAngle;

      bikeGroupRef.current.position.set(sim.x, 0, sim.z);
      bikeGroupRef.current.rotation.y = sim.yaw;

      chassisRef.current.position.y = sim.suspensionOffset;
      chassisRef.current.rotation.z = sim.leanAngle;
      chassisRef.current.rotation.x = sim.pitchAngle;

      const camDist = 5.4 + sim.speed * 0.14;
      const camSide = sim.leanAngle * 2.5;
      camTargetRef.current.set(
        sim.x + 1.8 + camSide,
        2.7 + Math.sin(elapsed * 2) * 0.03,
        sim.z + camDist
      );
      state.camera.position.lerp(camTargetRef.current, 4.5 * dt);
      state.camera.lookAt(sim.x, 1.05, sim.z - 3.5);

      if (arrived) {
        audioManager.playBeep(true);
        showToast('Arrived at Office! Dismounting...');
        advanceStage('WFO_OFFICE_LOBBY');
      }
    }
  });

  const interactables = useMemo<InteractablePoint[]>(() => {
    if (stage !== 'WFO_BIKE_BOOKING' || !bikeBooked || mounted) return [];
    return [
      {
        id: 'mount-bike',
        label: 'Press E to mount motorcycle',
        position: [simRef.current.x, 0, -1.2],
        radius: 2.8,
        onInteract: () => {
          setMounted(true);
          audioManager.playTone(190, 0.25, 'sawtooth', 0.035);
          showToast('Mounting bike · Holding on...');
          mountTimerRef.current = setTimeout(() => {
            simRef.current.z = 4;
            simRef.current.x = getRoadX(4);
            advanceStage('WFO_BIKE_RIDE');
          }, 850);
        },
      },
    ];
  }, [stage, bikeBooked, mounted, advanceStage, showToast]);

  const roadSegments = useMemo(() => {
    const segs: { z: number; x: number; rot: number }[] = [];
    for (let z = 14; z >= -64; z -= 2) {
      segs.push({ z, x: getRoadX(z), rot: getRoadYaw(z) });
    }
    return segs;
  }, []);

  return (
    <group>
      <ambientLight intensity={0.78} color="#FFF8EC" />
      <directionalLight position={[12, 16, 10]} intensity={1.35} color="#FFE4BD" castShadow />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, -26]} receiveShadow>
        <planeGeometry args={[50, 95]} />
        <meshStandardMaterial color="#E8DFD1" roughness={0.92} />
      </mesh>

      {/* Curved HITEC Urban Road */}
      {roadSegments.map((seg) => (
        <group key={seg.z} position={[seg.x, 0, seg.z]} rotation={[0, seg.rot, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
            <planeGeometry args={[7.2, 2.2]} />
            <meshStandardMaterial color="#2C3136" roughness={0.95} />
          </mesh>
          {seg.z % 6 === 0 && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
              <planeGeometry args={[0.18, 1.3]} />
              <meshStandardMaterial color="#FAF7F2" />
            </mesh>
          )}
        </group>
      ))}

      <Html position={[-3.5, 2.6, 1]} center distanceFactor={11}>
        <div className="px-3 py-1 rounded bg-charcoal text-cream-white shadow whitespace-nowrap pointer-events-none">
          <span className="font-label text-label-sm">RAIDURG METRO EXIT</span>
        </div>
      </Html>

      {/* Trees & Urban Buildings along HITEC Corridor */}
      {[-52, -40, -28, -16, -4].map((z, idx) => {
        const roadX = getRoadX(z);
        return (
          <group key={z}>
            <group position={[roadX - 5.2, 0, z]}>
              <mesh position={[0, 1.1, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.22, 2.2, 8]} />
                <meshStandardMaterial color="#7C5E46" />
              </mesh>
              <mesh position={[0, 2.5, 0]} castShadow>
                <sphereGeometry args={[1.05, 10, 10]} />
                <meshStandardMaterial color="#6B8E78" roughness={0.85} />
              </mesh>
            </group>
            <mesh position={[roadX + 7.5, 3.5 + (idx % 2) * 1.5, z - 2]} castShadow>
              <boxGeometry args={[4.2, 7 + (idx % 2) * 3, 4.8]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#ECE5D9' : '#D8E6F2'} roughness={0.75} />
            </mesh>
          </group>
        );
      })}

      {/* Motorcycle + Rider */}
      <group ref={bikeGroupRef} position={[getRoadX(12) + 1.4, 0, 12]}>
        <group ref={chassisRef}>
          {/* Frame & Tank */}
          <mesh position={[0, 0.58, 0]} castShadow>
            <boxGeometry args={[0.38, 0.32, 1.4]} />
            <meshStandardMaterial color="#232629" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.78, -0.25]} castShadow>
            <boxGeometry args={[0.42, 0.24, 0.55]} />
            <meshStandardMaterial color="#D97742" roughness={0.35} metalness={0.2} />
          </mesh>
          {/* Brake Light */}
          <mesh position={[0, 0.68, 0.72]}>
            <boxGeometry args={[0.18, 0.08, 0.05]} />
            <meshStandardMaterial
              color="#BA1A1A"
              emissive="#FF3B30"
              emissiveIntensity={braking ? 2.5 : 0.4}
            />
          </mesh>

          {/* Steering Fork & Handlebar */}
          <group ref={forkRef} position={[0, 0.75, -0.58]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[0.72, 0.06, 0.08]} />
              <meshStandardMaterial color="#232629" />
            </mesh>
            <mesh position={[0, 0.16, -0.08]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#FAF7F2" emissive="#FFF3E0" emissiveIntensity={1.2} />
            </mesh>
          </group>

          {/* Rider when mounted or riding */}
          {(mounted || stage === 'WFO_BIKE_RIDE') && (
            <group position={[0, 0.55, 0.12]} rotation={[-0.18, Math.PI, 0]}>
              <CharacterModel isMoving={false} isSitting={true} />
            </group>
          )}
        </group>

        {/* Front & Rear Wheels */}
        <mesh
          ref={frontWheelRef}
          position={[0, 0.3, -0.68]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.3, 0.3, 0.14, 16]} />
          <meshStandardMaterial color="#191C1F" roughness={0.9} />
        </mesh>
        <mesh
          ref={rearWheelRef}
          position={[0, 0.3, 0.68]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.3, 0.3, 0.16, 16]} />
          <meshStandardMaterial color="#191C1F" roughness={0.9} />
        </mesh>
      </group>

      {stage === 'WFO_BIKE_BOOKING' && (
        <CharacterController
          initialPosition={[-2.2, 0, 0.8]}
          bounds={{ minX: -5, maxX: 5, minZ: -6, maxZ: 6 }}
          interactables={interactables}
          frozen={!bikeBooked || mounted}
          surface="stone"
        />
      )}
    </group>
  );
};
