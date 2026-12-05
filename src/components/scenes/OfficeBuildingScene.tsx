import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import { AABB, CharacterController, InteractablePoint } from '../3d/CharacterController';

export const OfficeBuildingScene: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const advanceStage = useGameStore((s) => s.advanceStage);
  const portfolioOpen = useGameStore((s) => s.portfolioOpen);
  const openPortfolioTab = useGameStore((s) => s.openPortfolioTab);
  const elevatorFloor = useGameStore((s) => s.elevatorFloor);
  const setElevatorFloor = useGameStore((s) => s.setElevatorFloor);
  const showToast = useGameStore((s) => s.showToast);

  const [inElevator, setInElevator] = useState(false);
  const [elevatorDoorsOpen, setElevatorDoorsOpen] = useState(false);
  const [officeDoorOpen, setOfficeDoorOpen] = useState(false);
  const [sittingAtDesk, setSittingAtDesk] = useState(false);
  const [laptopOpen, setLaptopOpen] = useState(false);

  const leftElevRef = useRef<THREE.Mesh>(null);
  const rightElevRef = useRef<THREE.Mesh>(null);
  const officeDoorRef = useRef<THREE.Group>(null);
  const chairRef = useRef<THREE.Group>(null);
  const laptopLidRef = useRef<THREE.Group>(null);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (stage === 'PORTFOLIO') {
      setOfficeDoorOpen(true);
      setLaptopOpen(true);
    }
  }, [stage]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (leftElevRef.current && rightElevRef.current) {
      const openOffset = elevatorDoorsOpen ? 0.65 : 0;
      leftElevRef.current.position.x = THREE.MathUtils.lerp(
        leftElevRef.current.position.x,
        -0.45 - openOffset,
        6 * dt
      );
      rightElevRef.current.position.x = THREE.MathUtils.lerp(
        rightElevRef.current.position.x,
        0.45 + openOffset,
        6 * dt
      );
    }
    if (officeDoorRef.current) {
      officeDoorRef.current.rotation.y = THREE.MathUtils.lerp(
        officeDoorRef.current.rotation.y,
        officeDoorOpen || stage === 'PORTFOLIO' ? -Math.PI * 0.46 : 0,
        6 * dt
      );
    }
    if (chairRef.current) {
      chairRef.current.position.z = THREE.MathUtils.lerp(
        chairRef.current.position.z,
        sittingAtDesk ? -6.7 : -6.0,
        5 * dt
      );
    }
    if (laptopLidRef.current) {
      laptopLidRef.current.rotation.x = THREE.MathUtils.lerp(
        laptopLidRef.current.rotation.x,
        laptopOpen || stage === 'PORTFOLIO' ? -1.85 : -0.05,
        5 * dt
      );
    }
  });

  const lobbyInteractables = useMemo<InteractablePoint[]>(() => {
    if (stage !== 'WFO_OFFICE_LOBBY' || inElevator) return [];
    return [
      {
        id: 'call-elevator',
        label: 'Press E to take Elevator to Floor 12',
        position: [0, 0, -4.5],
        radius: 2.2,
        onInteract: () => {
          setInElevator(true);
          audioManager.playBeep(true);
          setElevatorDoorsOpen(true);
          showToast('Entering elevator · Selecting Floor 12');
          let fl = 1;
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = setInterval(() => {
            fl += 2;
            if (fl >= 12) {
              fl = 12;
              setElevatorFloor(12);
              if (intervalRef.current) clearInterval(intervalRef.current);
              audioManager.playElevatorDing();
              showToast('Floor 12 reached! Entering Engineering Pod.');
              timersRef.current.push(
                setTimeout(() => advanceStage('WFO_OFFICE_WORKSPACE'), 900)
              );
            } else {
              setElevatorFloor(fl);
            }
          }, 260);
        },
      },
    ];
  }, [stage, inElevator, setElevatorFloor, advanceStage, showToast]);

  const workspaceColliders = useMemo<AABB[]>(() => {
    const list: AABB[] = [
      { minX: -5, maxX: -0.9, minZ: -2.4, maxZ: -2.0 },
      { minX: 0.9, maxX: 5, minZ: -2.4, maxZ: -2.0 },
      { minX: -1.8, maxX: 1.8, minZ: -8.1, maxZ: -6.9 },
    ];
    if (!officeDoorOpen && stage !== 'PORTFOLIO') {
      list.push({ minX: -0.9, maxX: 0.9, minZ: -2.4, maxZ: -2.0 });
    }
    return list;
  }, [officeDoorOpen, stage]);

  const workspaceInteractables = useMemo<InteractablePoint[]>(() => {
    const list: InteractablePoint[] = [];
    if (stage === 'WFO_OFFICE_WORKSPACE') {
      if (!officeDoorOpen) {
        list.push({
          id: 'open-office-door',
          label: 'Press E to open Engineering Pod door',
          position: [0, 0, -1.6],
          radius: 1.8,
          onInteract: () => {
            audioManager.playDoorUnlock();
            setOfficeDoorOpen(true);
          },
        });
      } else if (!sittingAtDesk) {
        list.push({
          id: 'office-desk',
          label: 'Press E to sit & open your laptop',
          position: [0, 0, -6.1],
          radius: 1.9,
          onInteract: () => {
            setSittingAtDesk(true);
            timersRef.current.push(
              setTimeout(() => {
                setLaptopOpen(true);
                audioManager.playLaptopBoot();
              }, 450),
              setTimeout(() => {
                advanceStage('PORTFOLIO');
              }, 1250)
            );
          },
        });
      }
    } else if (stage === 'PORTFOLIO' && !portfolioOpen) {
      list.push(
        {
          id: 'office-laptop',
          label: 'Press E on Laptop to open Portfolio',
          position: [-0.4, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('profile'),
        },
        {
          id: 'office-monitor',
          label: 'Press E on Monitor to view Projects',
          position: [0.6, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('projects'),
        },
        {
          id: 'office-books',
          label: 'Press E on Technical Docs to view Skills',
          position: [-1.25, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('skills'),
        },
        {
          id: 'office-phone',
          label: 'Press E on Desk Phone for Contact',
          position: [1.3, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('contact'),
        }
      );
    }
    return list;
  }, [stage, officeDoorOpen, sittingAtDesk, portfolioOpen, advanceStage, openPortfolioTab]);

  if (stage === 'WFO_OFFICE_LOBBY') {
    return (
      <group>
        <ambientLight intensity={0.85} color="#FAF7F2" />
        <directionalLight position={[6, 12, 8]} intensity={1.25} color="#FFF3E0" castShadow />

        {/* Marble Lobby Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
          <planeGeometry args={[12, 14]} />
          <meshStandardMaterial color="#FAF7F2" roughness={0.35} />
        </mesh>

        {/* Reception Desk */}
        <mesh position={[-3.2, 0.55, -1]} castShadow>
          <boxGeometry args={[2.2, 1.1, 1.0]} />
          <meshStandardMaterial color="#3C5F7B" roughness={0.5} />
        </mesh>

        {/* Elevator Bank */}
        <mesh position={[-2.3, 1.6, -5.5]} castShadow>
          <boxGeometry args={[2.8, 3.2, 0.4]} />
          <meshStandardMaterial color="#ECE5D9" />
        </mesh>
        <mesh position={[2.3, 1.6, -5.5]} castShadow>
          <boxGeometry args={[2.8, 3.2, 0.4]} />
          <meshStandardMaterial color="#ECE5D9" />
        </mesh>

        {/* Elevator Doors */}
        <mesh ref={leftElevRef} position={[-0.45, 1.3, -5.45]}>
          <boxGeometry args={[0.88, 2.6, 0.08]} />
          <meshStandardMaterial color="#7A7E83" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh ref={rightElevRef} position={[0.45, 1.3, -5.45]}>
          <boxGeometry args={[0.88, 2.6, 0.08]} />
          <meshStandardMaterial color="#7A7E83" metalness={0.5} roughness={0.35} />
        </mesh>

        <Html position={[0, 3.1, -5.2]} center distanceFactor={10}>
          <div className="px-3.5 py-1.5 rounded bg-charcoal text-cream-white shadow font-label text-label-sm tabular-nums whitespace-nowrap pointer-events-none">
            ELEVATOR · FLOOR {elevatorFloor} / 12
          </div>
        </Html>

        <CharacterController
          initialPosition={[0, 0, 3]}
          bounds={{ minX: -5, maxX: 5, minZ: -5, maxZ: 4.5 }}
          colliders={[{ minX: -4.4, maxX: -2.0, minZ: -1.6, maxZ: -0.4 }]}
          interactables={lobbyInteractables}
          frozen={inElevator}
          surface="marble"
        />
      </group>
    );
  }

  // WFO_OFFICE_WORKSPACE or PORTFOLIO (in WFO mode)
  return (
    <group>
      <ambientLight intensity={0.88} color="#FAF7F2" />
      <directionalLight position={[6, 12, 8]} intensity={1.3} color="#FFF3E0" castShadow />

      {/* Floor 12 Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -3.5]} receiveShadow>
        <planeGeometry args={[12, 13]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.9} />
      </mesh>

      {/* Glass Partition & Door */}
      <mesh position={[-3.0, 1.6, -2.2]} castShadow>
        <boxGeometry args={[4.1, 3.2, 0.18]} />
        <meshStandardMaterial color="#D8E6F2" transparent opacity={0.55} roughness={0.2} />
      </mesh>
      <mesh position={[3.0, 1.6, -2.2]} castShadow>
        <boxGeometry args={[4.1, 3.2, 0.18]} />
        <meshStandardMaterial color="#D8E6F2" transparent opacity={0.55} roughness={0.2} />
      </mesh>
      <group ref={officeDoorRef} position={[-0.85, 0, -2.2]}>
        <mesh position={[0.85, 1.4, 0]} castShadow>
          <boxGeometry args={[1.65, 2.8, 0.08]} />
          <meshStandardMaterial color="#3C5F7B" transparent opacity={0.7} />
        </mesh>
      </group>



      {/* Office Workstation */}
      <group position={[0, 0, -7.5]}>
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.1, 1.15]} />
          <meshStandardMaterial color="#FAF7F2" roughness={0.5} />
        </mesh>

        {/* Laptop */}
        <group
          position={[-0.4, 0.81, 0.05]}
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('profile')}
        >
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.03, 0.36]} />
            <meshStandardMaterial color="#4E5358" metalness={0.5} />
          </mesh>
          <group ref={laptopLidRef} position={[0, 0.02, -0.17]}>
            <mesh position={[0, 0.17, 0]} castShadow>
              <boxGeometry args={[0.52, 0.34, 0.02]} />
              <meshStandardMaterial color="#232629" />
            </mesh>
            <mesh position={[0, 0.17, 0.012]}>
              <planeGeometry args={[0.47, 0.29]} />
              <meshStandardMaterial
                color="#3C5F7B"
                emissive="#3C5F7B"
                emissiveIntensity={laptopOpen || stage === 'PORTFOLIO' ? 0.65 : 0}
              />
            </mesh>
          </group>
        </group>

        {/* Monitor */}
        <group
          position={[0.6, 0.81, -0.15]}
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('projects')}
        >
          <mesh position={[0, 0.14, 0]} castShadow>
            <boxGeometry args={[0.08, 0.28, 0.08]} />
            <meshStandardMaterial color="#232629" />
          </mesh>
          <mesh position={[0, 0.42, 0.03]} castShadow>
            <boxGeometry args={[0.92, 0.54, 0.04]} />
            <meshStandardMaterial color="#232629" />
          </mesh>
          <mesh position={[0, 0.42, 0.055]}>
            <planeGeometry args={[0.85, 0.47]} />
            <meshStandardMaterial color="#D8E6F2" emissive="#5A7D9A" emissiveIntensity={0.45} />
          </mesh>
        </group>

        {/* Technical Docs */}
        <mesh
          position={[-1.25, 0.86, 0]}
          castShadow
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('skills')}
        >
          <boxGeometry args={[0.34, 0.12, 0.24]} />
          <meshStandardMaterial color="#446652" />
        </mesh>

        {/* Desk Phone */}
        <mesh
          position={[1.3, 0.82, 0.1]}
          castShadow
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('contact')}
        >
          <boxGeometry args={[0.14, 0.03, 0.24]} />
          <meshStandardMaterial color="#232629" />
        </mesh>
      </group>

      {/* Office Chair */}
      <group ref={chairRef} position={[0, 0, -6.0]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.62, 0.08, 0.62]} />
          <meshStandardMaterial color="#232629" />
        </mesh>
        <mesh position={[0, 0.85, 0.28]} castShadow>
          <boxGeometry args={[0.58, 0.68, 0.08]} />
          <meshStandardMaterial color="#232629" />
        </mesh>
      </group>

      <CharacterController
        initialPosition={stage === 'PORTFOLIO' ? [0, 0, -6.1] : [0, 0, 1.5]}
        bounds={{ minX: -4.8, maxX: 4.8, minZ: -8.5, maxZ: 2.5 }}
        colliders={workspaceColliders}
        interactables={workspaceInteractables}
        frozen={sittingAtDesk}
        isSitting={sittingAtDesk || stage === 'PORTFOLIO'}
        surface="tile"
      />
    </group>
  );
};
