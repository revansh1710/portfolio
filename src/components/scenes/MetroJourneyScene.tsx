import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { BLUE_LINE_STATIONS, RED_LINE_STATIONS } from '../../data/journey';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import { AABB, CharacterController, InteractablePoint } from '../3d/CharacterController';
import { MetroPhase, MetroTrain } from '../vehicles/MetroTrain';

export const MetroJourneyScene: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const advanceStage = useGameStore((s) => s.advanceStage);
  const hasMetroTicket = useGameStore((s) => s.hasMetroTicket);
  const setHasMetroTicket = useGameStore((s) => s.setHasMetroTicket);
  const gateVerified = useGameStore((s) => s.gateVerified);
  const setGateVerified = useGameStore((s) => s.setGateVerified);
  const showToast = useGameStore((s) => s.showToast);

  const [redPhase, setRedPhase] = useState<MetroPhase>('ARRIVING');
  const [redIndex, setRedIndex] = useState(0);
  const [bluePhase, setBluePhase] = useState<MetroPhase>('ARRIVING');
  const [blueIndex, setBlueIndex] = useState(0);
  const [trainZ, setTrainZ] = useState(-24);
  const [pillarOffset, setPillarOffset] = useState(0);

  const leftGateRef = useRef<THREE.Mesh>(null);
  const rightGateRef = useRef<THREE.Mesh>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (leftGateRef.current && rightGateRef.current) {
      const openOffset = gateVerified ? 0.55 : 0;
      leftGateRef.current.position.x = THREE.MathUtils.lerp(
        leftGateRef.current.position.x,
        -0.35 - openOffset,
        8 * dt
      );
      rightGateRef.current.position.x = THREE.MathUtils.lerp(
        rightGateRef.current.position.x,
        0.35 + openOffset,
        8 * dt
      );
    }

    if (stage === 'WFO_METRO_PLATFORM' || stage === 'WFO_BLUE_LINE') {
      const phase = stage === 'WFO_METRO_PLATFORM' ? redPhase : bluePhase;
      if (phase === 'ARRIVING') {
        const nextZ = THREE.MathUtils.lerp(trainZ, -2.5, 2.4 * dt);
        setTrainZ(nextZ);
        if (Math.abs(nextZ - -2.5) < 0.25) {
          if (stage === 'WFO_METRO_PLATFORM') {
            setRedPhase('BOARDING');
            showToast('Red Line Train towards Miyapur arrived! Press E to board.');
          } else {
            setBluePhase('BOARDING');
            showToast('Blue Line Train towards Raidurg arrived! Press E to board.');
          }
          audioManager.playMetroChime();
        }
      } else if (phase === 'RIDING') {
        setPillarOffset((prev) => (prev + 24 * dt) % 40);
      }
    }
  });

  const concourseColliders = useMemo<AABB[]>(() => {
    const list: AABB[] = [
      { minX: -4.2, maxX: -2.4, minZ: -2.5, maxZ: -0.7 },
      { minX: -5.5, maxX: -0.8, minZ: -5.4, maxZ: -4.6 },
      { minX: 0.8, maxX: 5.5, minZ: -5.4, maxZ: -4.6 },
    ];
    if (!gateVerified) {
      list.push({ minX: -0.8, maxX: 0.8, minZ: -5.4, maxZ: -4.6 });
    }
    return list;
  }, [gateVerified]);

  const concourseInteractables = useMemo<InteractablePoint[]>(() => {
    const list: InteractablePoint[] = [];
    if (!hasMetroTicket) {
      list.push({
        id: 'buy-ticket',
        label: 'Press E to buy Hyderabad Metro Ticket',
        position: [-2.2, 0, -1.6],
        radius: 1.9,
        onInteract: () => {
          audioManager.playBeep(true);
          setHasMetroTicket(true);
          showToast('Metro ticket collected! Tap at the entry gate.');
        },
      });
    }
    if (gateVerified) {
      list.push({
        id: 'to-red-line',
        label: 'Press E to enter Red Line Platform (Towards Miyapur)',
        position: [0, 0, -8.5],
        radius: 2.2,
        onInteract: () => {
          setTrainZ(-24);
          setRedPhase('ARRIVING');
          setRedIndex(0);
          advanceStage('WFO_METRO_PLATFORM');
        },
      });
    } else {
      list.push({
        id: 'tap-gate',
        label: hasMetroTicket
          ? 'Press E to tap ticket at gate'
          : 'Buy a ticket at the counter first',
        position: [0, 0, -4.1],
        radius: 1.8,
        onInteract: () => {
          if (!hasMetroTicket) {
            audioManager.playBeep(false);
            showToast('Please collect a ticket at the kiosk first.');
            return;
          }
          audioManager.playBeep(true);
          setGateVerified(true);
          showToast('Gate open! Follow signs to Red Line Platform (Towards Miyapur).');
        },
      });
    }
    return list;
  }, [hasMetroTicket, gateVerified, setHasMetroTicket, setGateVerified, advanceStage, showToast]);

  const redPlatformInteractables = useMemo<InteractablePoint[]>(() => {
    if (redPhase !== 'BOARDING') return [];
    return [
      {
        id: 'board-red-line',
        label: 'Press E to board Red Line (Towards Miyapur)',
        position: [1.6, 0, -2.5],
        radius: 2.5,
        onInteract: () => {
          audioManager.playMetroChime();
          setRedPhase('RIDING');
          let idx = 0;
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = setInterval(() => {
            idx += 1;
            setRedIndex(idx);
            if (idx >= RED_LINE_STATIONS.length - 1) {
              if (intervalRef.current) clearInterval(intervalRef.current);
              setRedPhase('ARRIVED');
              audioManager.playMetroChime();
              showToast('Arrived at Ameerpet Interchange! Exiting to Blue Line concourse...');
              timeoutRef.current = setTimeout(() => {
                advanceStage('WFO_AMEERPET_INTERCHANGE');
              }, 1400);
            }
          }, 580);
        },
      },
    ];
  }, [redPhase, advanceStage, showToast]);

  const interchangeInteractables = useMemo<InteractablePoint[]>(
    () => [
      {
        id: 'reach-blue-line',
        label: 'Press E to enter Blue Line Platform (Towards Raidurg)',
        position: [2.8, 0, -11.5],
        radius: 2.4,
        onInteract: () => {
          audioManager.playBeep(true);
          setTrainZ(-24);
          setBluePhase('ARRIVING');
          setBlueIndex(0);
          advanceStage('WFO_BLUE_LINE');
        },
      },
    ],
    [advanceStage]
  );

  const bluePlatformInteractables = useMemo<InteractablePoint[]>(() => {
    if (bluePhase !== 'BOARDING') return [];
    return [
      {
        id: 'board-blue-line',
        label: 'Press E to board Blue Line (Towards Raidurg)',
        position: [1.6, 0, -2.5],
        radius: 2.5,
        onInteract: () => {
          audioManager.playMetroChime();
          setBluePhase('RIDING');
          let idx = 0;
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = setInterval(() => {
            idx += 1;
            setBlueIndex(idx);
            if (idx >= BLUE_LINE_STATIONS.length - 1) {
              if (intervalRef.current) clearInterval(intervalRef.current);
              setBluePhase('ARRIVED');
              audioManager.playMetroChime();
              showToast('Arrived at Raidurg Metro Station! Exiting to street...');
              timeoutRef.current = setTimeout(() => {
                advanceStage('WFO_BIKE_BOOKING');
              }, 1400);
            }
          }, 480);
        },
      },
    ];
  }, [bluePhase, advanceStage, showToast]);

  if (stage === 'WFO_METRO_CONCOURSE') {
    return (
      <group>
        <ambientLight intensity={0.85} color="#FAF7F2" />
        <directionalLight position={[5, 10, 5]} intensity={1.1} color="#FFF3E0" castShadow />

        {/* Concourse Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3]} receiveShadow>
          <planeGeometry args={[12, 16]} />
          <meshStandardMaterial color="#ECE5D9" roughness={0.6} />
        </mesh>

        <Html position={[0, 3.2, -5]} center distanceFactor={11}>
          <div className="px-3.5 py-1.5 rounded bg-light-error text-light-on-error shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
            GANDHI BHAVAN CONCOURSE · RED LINE → MIYAPUR
          </div>
        </Html>

        {/* Ticket Kiosk */}
        <group position={[-3.3, 0, -1.6]}>
          <mesh position={[0, 1.0, 0]} castShadow>
            <boxGeometry args={[1.4, 2.0, 1.4]} />
            <meshStandardMaterial color="#3C5F7B" roughness={0.5} />
          </mesh>
          <mesh position={[0.72, 1.25, 0]}>
            <planeGeometry args={[0.7, 0.5]} />
            <meshStandardMaterial color="#D8E6F2" emissive="#5A7D9A" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Turnstile Barrier */}
        <mesh position={[-3.1, 0.55, -5]} castShadow>
          <boxGeometry args={[4.5, 1.1, 0.5]} />
          <meshStandardMaterial color="#7A7E83" />
        </mesh>
        <mesh position={[3.1, 0.55, -5]} castShadow>
          <boxGeometry args={[4.5, 1.1, 0.5]} />
          <meshStandardMaterial color="#7A7E83" />
        </mesh>
        <mesh ref={leftGateRef} position={[-0.35, 0.55, -5]}>
          <boxGeometry args={[0.7, 0.8, 0.1]} />
          <meshStandardMaterial color={gateVerified ? '#6B8E78' : '#BA1A1A'} />
        </mesh>
        <mesh ref={rightGateRef} position={[0.35, 0.55, -5]}>
          <boxGeometry args={[0.7, 0.8, 0.1]} />
          <meshStandardMaterial color={gateVerified ? '#6B8E78' : '#BA1A1A'} />
        </mesh>

        {/* Platform Stairs */}
        <mesh position={[0, 0.2, -9.2]} receiveShadow>
          <boxGeometry args={[3.4, 0.4, 1.8]} />
          <meshStandardMaterial color="#D0C8BA" />
        </mesh>

        <CharacterController
          initialPosition={[0, 0, 2]}
          bounds={{ minX: -5.2, maxX: 5.2, minZ: -9.8, maxZ: 3.8 }}
          colliders={concourseColliders}
          interactables={concourseInteractables}
          surface="tile"
        />
      </group>
    );
  }

  if (stage === 'WFO_METRO_PLATFORM' || stage === 'WFO_BLUE_LINE') {
    const isRed = stage === 'WFO_METRO_PLATFORM';
    const stations = isRed ? RED_LINE_STATIONS : BLUE_LINE_STATIONS;
    const stationIdx = isRed ? redIndex : blueIndex;
    const phase = isRed ? redPhase : bluePhase;
    const interactables = isRed ? redPlatformInteractables : bluePlatformInteractables;

    return (
      <group>
        <ambientLight intensity={0.85} color="#FAF7F2" />
        <directionalLight position={[4, 12, 6]} intensity={1.15} color="#FFF3E0" castShadow />

        {/* Platform Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1, 0, -2]} receiveShadow>
          <planeGeometry args={[8, 22]} />
          <meshStandardMaterial color="#E3DACB" roughness={0.65} />
        </mesh>
        {/* Tactile Yellow Safety Line */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.45, 0.01, -2]}>
          <planeGeometry args={[0.32, 22]} />
          <meshStandardMaterial color="#D97742" roughness={0.6} />
        </mesh>
        {/* Track Bed */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.5, -0.35, -2]}>
          <planeGeometry args={[4, 48]} />
          <meshStandardMaterial color="#2A2E32" roughness={0.95} />
        </mesh>

        {/* Moving Pillars when Riding */}
        {[-16, -8, 0, 8, 16].map((zBase) => {
          const z = ((zBase + pillarOffset + 20) % 40) - 20;
          return (
            <mesh key={zBase} position={[-3.5, 2.2, z]} castShadow>
              <boxGeometry args={[0.5, 4.4, 0.5]} />
              <meshStandardMaterial color="#D0C8BA" />
            </mesh>
          );
        })}

        <Html position={[0, 3.2, -3]} center distanceFactor={11}>
          <div className="px-4 py-2 rounded-md bg-charcoal text-cream-white shadow-lg flex flex-col items-center gap-1 pointer-events-none">
            <span className="font-label text-label-sm uppercase tracking-wider text-warm-beige">
              {isRed ? 'Red Line · Towards Miyapur' : 'Blue Line · Towards Raidurg'}
            </span>
            <span className="font-title text-title-md">
              {phase === 'ARRIVING' && 'Train Arriving...'}
              {phase === 'BOARDING' && `Stopped at ${stations[0]} · Doors Open`}
              {phase === 'RIDING' && `Next: ${stations[stationIdx]}`}
              {phase === 'ARRIVED' && `Arrived: ${stations[stations.length - 1]}`}
            </span>
          </div>
        </Html>

        <MetroTrain line={isRed ? 'RED' : 'BLUE'} phase={phase} trainZ={trainZ} />

        <CharacterController
          initialPosition={[0, 0, 1]}
          bounds={{ minX: -4.2, maxX: 2.3, minZ: -10, maxZ: 6 }}
          interactables={interactables}
          frozen={phase === 'RIDING' || phase === 'ARRIVED'}
          surface="tile"
        />
      </group>
    );
  }

  // WFO_AMEERPET_INTERCHANGE
  return (
    <group>
      <ambientLight intensity={0.85} color="#FAF7F2" />
      <directionalLight position={[6, 12, 8]} intensity={1.2} color="#FFF3E0" castShadow />

      {/* Interchange Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0, -5]} receiveShadow>
        <planeGeometry args={[12, 20]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.6} />
      </mesh>

      <Html position={[0, 3.0, -3]} center distanceFactor={11}>
        <div className="px-4 py-1.5 rounded bg-charcoal text-cream-white shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
          AMEERPET INTERCHANGE · FOLLOW BLUE LINE SIGNS → RAIDURG
        </div>
      </Html>

      <Html position={[2.8, 2.6, -11.5]} center distanceFactor={10}>
        <div className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
          BLUE LINE PLATFORM (TOWARDS RAIDURG)
        </div>
      </Html>

      {/* Blue Line Directional Pillar */}
      <mesh position={[2.8, 1.4, -12.5]} castShadow>
        <boxGeometry args={[2.6, 2.8, 0.5]} />
        <meshStandardMaterial color="#3C5F7B" />
      </mesh>

      <CharacterController
        initialPosition={[-1.5, 0, 2]}
        bounds={{ minX: -4.5, maxX: 6.5, minZ: -13.5, maxZ: 4 }}
        interactables={interchangeInteractables}
        surface="tile"
      />
    </group>
  );
};
