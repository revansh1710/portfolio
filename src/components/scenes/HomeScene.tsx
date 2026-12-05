import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { audioManager } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import {
  AABB,
  CameraBounds,
  CharacterController,
  InteractablePoint,
} from '../3d/CharacterController';

export const HomeScene: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const chooseMode = useGameStore((s) => s.chooseMode);
  const advanceStage = useGameStore((s) => s.advanceStage);
  const portfolioOpen = useGameStore((s) => s.portfolioOpen);
  const openPortfolioTab = useGameStore((s) => s.openPortfolioTab);
  const bedroomDoorUnlocked = useGameStore((s) => s.bedroomDoorUnlocked);
  const setBedroomDoorUnlocked = useGameStore((s) => s.setBedroomDoorUnlocked);
  const showToast = useGameStore((s) => s.showToast);

  const [doorOpen, setDoorOpen] = useState(false);
  const [sittingAtDesk, setSittingAtDesk] = useState(false);
  const [laptopOpen, setLaptopOpen] = useState(false);
  const [activeRoom, setActiveRoom] = useState<'BEDROOM' | 'STUDIO'>('BEDROOM');

  const doorPivotRef = useRef<THREE.Group>(null);
  const chairRef = useRef<THREE.Group>(null);
  const laptopLidRef = useRef<THREE.Group>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (stage === 'APARTMENT_EXPLORE') {
      setDoorOpen(false);
      setSittingAtDesk(false);
      setLaptopOpen(false);
      setActiveRoom('BEDROOM');
    } else if (stage === 'PORTFOLIO') {
      setDoorOpen(true);
      setLaptopOpen(true);
      setActiveRoom('STUDIO');
    }
  }, [stage]);

  const handlePositionChange = useCallback(
    (pos: THREE.Vector3) => {
      const nextRoom = pos.z < -2.7 ? 'STUDIO' : 'BEDROOM';
      if (nextRoom !== activeRoom) {
        setActiveRoom(nextRoom);
      }
    },
    [activeRoom]
  );

  const cameraBounds = useMemo<CameraBounds>(
    () =>
      activeRoom === 'STUDIO'
        ? { minX: -4.35, maxX: 4.35, minY: 0.9, maxY: 3.45, minZ: -8.45, maxZ: -3.05 }
        : { minX: -4.35, maxX: 4.35, minY: 0.9, maxY: 3.45, minZ: -2.35, maxZ: 3.55 },
    [activeRoom]
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (doorPivotRef.current) {
      const targetRot = doorOpen || stage === 'PORTFOLIO' ? -Math.PI * 0.48 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetRot,
        6 * dt
      );
    }
    if (chairRef.current) {
      const targetZ = sittingAtDesk ? -6.7 : -6.1;
      chairRef.current.position.z = THREE.MathUtils.lerp(
        chairRef.current.position.z,
        targetZ,
        5 * dt
      );
    }
    if (laptopLidRef.current) {
      const targetLid = laptopOpen || stage === 'PORTFOLIO' ? -1.85 : -0.05;
      laptopLidRef.current.rotation.x = THREE.MathUtils.lerp(
        laptopLidRef.current.rotation.x,
        targetLid,
        5 * dt
      );
    }
  });

  const colliders = useMemo<AABB[]>(() => {
    const list: AABB[] = [
      // Bed
      { minX: -4.2, maxX: -1.8, minZ: -1.8, maxZ: 1.0 },
      // Wardrobe
      { minX: 2.8, maxX: 4.3, minZ: -1.5, maxZ: 1.2 },
      // Nightstand
      { minX: -1.5, maxX: -0.7, minZ: -1.8, maxZ: -1.0 },
      // Partition walls
      { minX: -4.5, maxX: -0.8, minZ: -2.9, maxZ: -2.5 },
      { minX: 0.8, maxX: 4.5, minZ: -2.9, maxZ: -2.5 },
      // Home studio desk
      { minX: -1.6, maxX: 1.6, minZ: -8.1, maxZ: -6.9 },
    ];
    if (!doorOpen && stage !== 'PORTFOLIO') {
      list.push({ minX: -0.8, maxX: 0.8, minZ: -2.9, maxZ: -2.5 });
    }
    return list;
  }, [doorOpen, stage]);

  const interactables = useMemo<InteractablePoint[]>(() => {
    const list: InteractablePoint[] = [];

    if (stage === 'APARTMENT_EXPLORE') {
      list.push(
        {
          id: 'alarm-clock',
          label: 'Press E to check phone (08:20 AM)',
          position: [-1.1, 0, -1.2],
          radius: 1.6,
          onInteract: () => {
            audioManager.playBeep(true);
            showToast('08:20 AM · Remote standup or Office commute. Pick WFH or WFO!');
          },
        },
        {
          id: 'wardrobe',
          label: 'Press E to check wardrobe',
          position: [2.6, 0, -0.2],
          radius: 1.7,
          onInteract: () => {
            audioManager.playTone(320, 0.08);
            showToast('Hoodie & sneakers equipped. Ready for the day.');
          },
        },
        {
          id: 'mode-wfh',
          label: 'Press E to choose WFH (Work From Home)',
          position: [-2.1, 0, 2.3],
          radius: 1.6,
          onInteract: () => {
            audioManager.playBeep(true);
            chooseMode('WFH');
          },
        },
        {
          id: 'mode-wfo',
          label: 'Press E to choose WFO (Work From Office)',
          position: [2.1, 0, 2.3],
          radius: 1.6,
          onInteract: () => {
            audioManager.playBeep(true);
            chooseMode('WFO');
          },
        }
      );
    } else if (stage === 'WFH_HALLWAY') {
      if (!bedroomDoorUnlocked) {
        list.push({
          id: 'unlock-door',
          label: 'Press E to unlock studio door',
          position: [0, 0, -2.2],
          radius: 1.7,
          onInteract: () => {
            audioManager.playDoorUnlock();
            setBedroomDoorUnlocked(true);
            timersRef.current.push(
              setTimeout(() => {
                setDoorOpen(true);
                showToast('Door unlocked! Enter your home studio.');
              }, 220)
            );
          },
        });
      } else if (!sittingAtDesk) {
        list.push({
          id: 'sit-workstation',
          label: 'Press E to sit & open laptop',
          position: [0, 0, -6.2],
          radius: 1.8,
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
          id: 'ws-laptop',
          label: 'Press E on Laptop to open Portfolio',
          position: [-0.35, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('profile'),
        },
        {
          id: 'ws-monitor',
          label: 'Press E on Monitor to view Projects',
          position: [0.65, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('projects'),
        },
        {
          id: 'ws-books',
          label: 'Press E on Books to view Skills',
          position: [-1.25, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('skills'),
        },
        {
          id: 'ws-phone',
          label: 'Press E on Phone for Contact',
          position: [1.3, 0, -6.4],
          radius: 1.2,
          onInteract: () => openPortfolioTab('contact'),
        }
      );
    }

    return list;
  }, [
    stage,
    bedroomDoorUnlocked,
    sittingAtDesk,
    portfolioOpen,
    chooseMode,
    advanceStage,
    openPortfolioTab,
    setBedroomDoorUnlocked,
    showToast,
  ]);

  const initialPos: [number, number, number] =
    stage === 'PORTFOLIO' ? [0, 0, -6.2] : [0, 0, 1.1];

  return (
    <group>
      <ambientLight intensity={0.78} color="#FAF7F2" />
      <directionalLight position={[3, 3.6, 2]} intensity={0.55} color="#FFF3E0" />
      {/* Bedroom Ceiling Light */}
      <pointLight position={[0, 3.35, 0.5]} intensity={1.35} distance={10} color="#FFE8C8" castShadow />
      {/* Home Studio Ceiling Light */}
      <pointLight position={[0, 3.35, -6.0]} intensity={1.45} distance={10} color="#FFF0D6" castShadow />

      {/* Full Apartment Roof / Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.9, -2.5]} receiveShadow>
        <planeGeometry args={[10, 13]} />
        <meshStandardMaterial color="#F4EFE6" roughness={0.9} />
      </mesh>
      {/* Decorative Ceiling Beams */}
      {[-6.5, -4.0, -1.0, 2.0].map((zPos) => (
        <mesh key={zPos} position={[0, 3.78, zPos]} castShadow>
          <boxGeometry args={[9.6, 0.18, 0.24]} />
          <meshStandardMaterial color="#D8C7B2" roughness={0.8} />
        </mesh>
      ))}
      {/* Bedroom Pendant Lamp */}
      <group position={[0, 3.55, 0.5]}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
          <meshStandardMaterial color="#232629" />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.24, 0.34, 0.22, 16]} />
          <meshStandardMaterial color="#FAF7F2" emissive="#FFE0B2" emissiveIntensity={0.6} />
        </mesh>
      </group>
      {/* Studio Overhead Light Bar */}
      <mesh position={[0, 3.82, -6.0]}>
        <boxGeometry args={[2.4, 0.08, 0.28]} />
        <meshStandardMaterial color="#FAF7F2" emissive="#FFF3E0" emissiveIntensity={0.8} />
      </mesh>

      {/* Warm Wooden Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]} receiveShadow>
        <planeGeometry args={[10, 13]} />
        <meshStandardMaterial color="#DFCBB2" roughness={0.78} />
      </mesh>

      {/* Rug under Bedroom */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.4]} receiveShadow>
        <planeGeometry args={[5.4, 4.2]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.95} />
      </mesh>

      {/* Outer Walls */}
      <mesh position={[0, 2, 4.0]} receiveShadow>
        <boxGeometry args={[10, 4, 0.25]} />
        <meshStandardMaterial color="#F4EFE6" roughness={0.85} />
      </mesh>
      <mesh position={[-4.9, 2, -2.5]} receiveShadow>
        <boxGeometry args={[0.25, 4, 13]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
      </mesh>
      <mesh position={[4.9, 2, -2.5]} receiveShadow>
        <boxGeometry args={[0.25, 4, 13]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2, -8.9]} receiveShadow>
        <boxGeometry args={[10, 4, 0.25]} />
        <meshStandardMaterial color="#F4EFE6" roughness={0.85} />
      </mesh>

      {/* Partition Wall between Bedroom & Home Studio */}
      <mesh position={[-2.75, 2, -2.7]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 4, 0.25]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
      </mesh>
      <mesh position={[2.75, 2, -2.7]} castShadow receiveShadow>
        <boxGeometry args={[4.1, 4, 0.25]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.4, -2.7]} castShadow>
        <boxGeometry args={[1.6, 1.2, 0.25]} />
        <meshStandardMaterial color="#ECE5D9" roughness={0.85} />
      </mesh>

      {/* Studio Door */}
      <group ref={doorPivotRef} position={[-0.75, 0, -2.7]}>
        <mesh position={[0.75, 1.4, 0]} castShadow>
          <boxGeometry args={[1.5, 2.8, 0.1]} />
          <meshStandardMaterial color="#8B684C" roughness={0.65} />
        </mesh>
        <mesh position={[1.35, 1.35, 0.08]}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshStandardMaterial color="#D97742" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>

      {/* Bed */}
      <group position={[-3.0, 0, -0.4]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.45, 2.7]} />
          <meshStandardMaterial color="#7C5E46" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.56, 0.1]} castShadow>
          <boxGeometry args={[2.05, 0.22, 2.45]} />
          <meshStandardMaterial color="#FAF7F2" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.62, 0.45]} castShadow>
          <boxGeometry args={[2.06, 0.18, 1.65]} />
          <meshStandardMaterial color="#5A7D9A" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.72, -0.85]} castShadow>
          <boxGeometry args={[1.6, 0.16, 0.45]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
      </group>

      {/* Nightstand + Phone */}
      <group position={[-1.1, 0, -1.4]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <boxGeometry args={[0.65, 0.7, 0.65]} />
          <meshStandardMaterial color="#8B684C" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.16, 0.03, 0.28]} />
          <meshStandardMaterial color="#232629" roughness={0.4} />
        </mesh>
      </group>

      {/* Wardrobe */}
      <mesh position={[3.6, 1.25, -0.15]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 2.5, 2.4]} />
        <meshStandardMaterial color="#8B684C" roughness={0.72} />
      </mesh>

      {/* Mode Selection Pads */}
      {stage === 'APARTMENT_EXPLORE' && (
        <>
          <group position={[-2.1, 0.02, 2.3]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[0.85, 24]} />
              <meshStandardMaterial color="#3C5F7B" roughness={0.6} />
            </mesh>
            <Html position={[0, 1.0, 0]} center distanceFactor={9}>
              <div className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
                WFH · Home Studio
              </div>
            </Html>
          </group>

          <group position={[2.1, 0.02, 2.3]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <circleGeometry args={[0.85, 24]} />
              <meshStandardMaterial color="#964412" roughness={0.6} />
            </mesh>
            <Html position={[0, 1.0, 0]} center distanceFactor={9}>
              <div className="px-3 py-1.5 rounded bg-light-tertiary text-light-on-tertiary shadow font-label text-label-sm whitespace-nowrap pointer-events-none">
                WFO · Hyderabad Commute
              </div>
            </Html>
          </group>
        </>
      )}

      {/* Home Studio Workstation */}
      <group position={[0, 0, -7.5]}>
        {/* Desk */}
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.1, 1.1]} />
          <meshStandardMaterial color="#8B684C" roughness={0.6} />
        </mesh>
        <mesh position={[-1.4, 0.37, 0]} castShadow>
          <boxGeometry args={[0.1, 0.74, 0.95]} />
          <meshStandardMaterial color="#232629" roughness={0.7} />
        </mesh>
        <mesh position={[1.4, 0.37, 0]} castShadow>
          <boxGeometry args={[0.1, 0.74, 0.95]} />
          <meshStandardMaterial color="#232629" roughness={0.7} />
        </mesh>

        {/* Laptop */}
        <group
          position={[-0.35, 0.81, 0.05]}
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('profile')}
        >
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.03, 0.36]} />
            <meshStandardMaterial color="#4E5358" metalness={0.5} roughness={0.4} />
          </mesh>
          <group ref={laptopLidRef} position={[0, 0.02, -0.17]}>
            <mesh position={[0, 0.17, 0]} castShadow>
              <boxGeometry args={[0.52, 0.34, 0.02]} />
              <meshStandardMaterial color="#232629" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.17, 0.012]}>
              <planeGeometry args={[0.47, 0.29]} />
              <meshStandardMaterial
                color="#3C5F7B"
                emissive="#3C5F7B"
                emissiveIntensity={laptopOpen || stage === 'PORTFOLIO' ? 0.6 : 0}
              />
            </mesh>
          </group>
        </group>

        {/* External Monitor */}
        <group
          position={[0.65, 0.81, -0.15]}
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
            <meshStandardMaterial color="#D8E6F2" emissive="#5A7D9A" emissiveIntensity={0.4} />
          </mesh>
        </group>

        {/* Technical Books */}
        <group
          position={[-1.2, 0.81, -0.05]}
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('skills')}
        >
          <mesh position={[0, 0.05, 0]} castShadow>
            <boxGeometry args={[0.32, 0.08, 0.24]} />
            <meshStandardMaterial color="#446652" />
          </mesh>
          <mesh position={[0.02, 0.13, 0]} castShadow>
            <boxGeometry args={[0.28, 0.07, 0.22]} />
            <meshStandardMaterial color="#D97742" />
          </mesh>
        </group>

        {/* Desk Phone */}
        <mesh
          position={[1.25, 0.82, 0.1]}
          castShadow
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('contact')}
        >
          <boxGeometry args={[0.14, 0.03, 0.24]} />
          <meshStandardMaterial color="#232629" />
        </mesh>

        {/* Wall Frame */}
        <mesh
          position={[0, 2.1, -1.25]}
          castShadow
          onClick={() => stage === 'PORTFOLIO' && openPortfolioTab('experience')}
        >
          <boxGeometry args={[1.4, 0.9, 0.05]} />
          <meshStandardMaterial color="#3C5F7B" />
        </mesh>
      </group>

      {/* Studio Chair */}
      <group ref={chairRef} position={[0, 0, -6.1]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.62, 0.08, 0.62]} />
          <meshStandardMaterial color="#232629" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.85, 0.28]} castShadow>
          <boxGeometry args={[0.58, 0.68, 0.08]} />
          <meshStandardMaterial color="#232629" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.05, 0.45, 10]} />
          <meshStandardMaterial color="#4E5358" metalness={0.5} />
        </mesh>
      </group>

      <CharacterController
        initialPosition={initialPos}
        bounds={{ minX: -4.5, maxX: 4.5, minZ: -8.4, maxZ: 3.6 }}
        colliders={colliders}
        interactables={interactables}
        cameraOffset={[0, 2.25, 3.1]}
        cameraLookAtOffset={[0, 1.2, -0.35]}
        cameraBounds={cameraBounds}
        fixedCameraPose={
          sittingAtDesk || stage === 'PORTFOLIO'
            ? { position: [0.3, 2.05, -4.6], lookAt: [0.05, 1.15, -7.4] }
            : undefined
        }
        onPositionChange={handlePositionChange}
        frozen={stage === 'INTRO' || sittingAtDesk}
        isSitting={sittingAtDesk || stage === 'PORTFOLIO'}
      />
    </group>
  );
};
