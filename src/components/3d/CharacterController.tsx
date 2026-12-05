import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { audioManager, SurfaceType } from '../../systems/audioManager';
import { useGameStore } from '../../systems/gameState';
import { CharacterModel } from './CharacterModel';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface InteractablePoint {
  id: string;
  label: string;
  position: [number, number, number];
  radius: number;
  onInteract: () => void;
}

export interface CameraBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

interface CharacterControllerProps {
  initialPosition: [number, number, number];
  bounds: AABB;
  colliders?: AABB[];
  interactables?: InteractablePoint[];
  cameraOffset?: [number, number, number];
  cameraLookAtOffset?: [number, number, number];
  cameraBounds?: CameraBounds;
  fixedCameraPose?: {
    position: [number, number, number];
    lookAt: [number, number, number];
  };
  getGroundHeight?: (x: number, z: number) => number;
  surface?: SurfaceType;
  frozen?: boolean;
  isSitting?: boolean;
  onPositionChange?: (pos: THREE.Vector3) => void;
}

const CHAR_RADIUS = 0.34;
const MOVE_SPEED = 4.8;
const UP_AXIS = new THREE.Vector3(0, 1, 0);
const RIGHT_AXIS = new THREE.Vector3(1, 0, 0);

export const CharacterController: React.FC<CharacterControllerProps> = ({
  initialPosition,
  bounds,
  colliders = [],
  interactables = [],
  cameraOffset = [0, 5.5, 7.2],
  cameraLookAtOffset = [0, 1.15, 0],
  cameraBounds,
  fixedCameraPose,
  getGroundHeight,
  surface = 'wood',
  frozen = false,
  isSitting = false,
  onPositionChange,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(...initialPosition));
  const velRef = useRef(new THREE.Vector3(0, 0, 0));
  const velYRef = useRef(0);
  const yawRef = useRef(0);
  const [isMoving, setIsMoving] = useState(false);

  const keysRef = useRef<Record<string, boolean>>({});
  const orbitYawRef = useRef(0);
  const orbitPitchRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  // Reusable vectors to avoid per-frame GC allocations
  const tempMoveDir = useRef(new THREE.Vector3());
  const tempCamOffset = useRef(new THREE.Vector3());
  const tempCamTarget = useRef(new THREE.Vector3());
  const tempLookAt = useRef(new THREE.Vector3());

  const { camera } = useThree();
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const prompt = useGameStore((s) => s.prompt);
  const setPrompt = useGameStore((s) => s.setPrompt);

  useEffect(() => {
    posRef.current.set(...initialPosition);
    velRef.current.set(0, 0, 0);
    velYRef.current = 0;
    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
    }
  }, [initialPosition[0], initialPosition[1], initialPosition[2]]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Do not intercept typing inside input/textarea
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      keysRef.current[e.code] = true;
      if (e.code === 'Escape') {
        setPaused(!useGameStore.getState().paused);
      } else if (e.code === 'KeyE') {
        const currentPrompt = useGameStore.getState().prompt;
        if (currentPrompt && !useGameStore.getState().paused && !frozen) {
          currentPrompt.action();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'CANVAS') {
        draggingRef.current = true;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      orbitYawRef.current = THREE.MathUtils.clamp(orbitYawRef.current - dx * 0.005, -0.9, 0.9);
      orbitPitchRef.current = THREE.MathUtils.clamp(orbitPitchRef.current + dy * 0.003, -0.35, 0.45);
    };

    const onPointerUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [frozen, setPaused]);

  const isColliding = (x: number, z: number): boolean => {
    if (
      x < bounds.minX + CHAR_RADIUS ||
      x > bounds.maxX - CHAR_RADIUS ||
      z < bounds.minZ + CHAR_RADIUS ||
      z > bounds.maxZ - CHAR_RADIUS
    ) {
      return true;
    }
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (
        x + CHAR_RADIUS > c.minX &&
        x - CHAR_RADIUS < c.maxX &&
        z + CHAR_RADIUS > c.minZ &&
        z - CHAR_RADIUS < c.maxZ
      ) {
        return true;
      }
    }
    return false;
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const pos = posRef.current;
    const mobileInput = useGameStore.getState().mobileInput;

    if (!paused && !frozen && !isSitting) {
      let mx = mobileInput.moveX;
      let mz = mobileInput.moveY;
      const keys = keysRef.current;
      if (keys.KeyW || keys.ArrowUp) mz -= 1;
      if (keys.KeyS || keys.ArrowDown) mz += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;

      const moveDir = tempMoveDir.current.set(mx, 0, mz);
      const hasInput = moveDir.lengthSq() > 0.01;
      if (hasInput) {
        moveDir.normalize().applyAxisAngle(UP_AXIS, orbitYawRef.current);
      }

      const targetVx = hasInput ? moveDir.x * MOVE_SPEED : 0;
      const targetVz = hasInput ? moveDir.z * MOVE_SPEED : 0;

      velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, targetVx, 12 * dt);
      velRef.current.z = THREE.MathUtils.lerp(velRef.current.z, targetVz, 12 * dt);

      const nextX = pos.x + velRef.current.x * dt;
      const nextZ = pos.z + velRef.current.z * dt;
      if (!isColliding(nextX, pos.z)) pos.x = nextX;
      if (!isColliding(pos.x, nextZ)) pos.z = nextZ;

      const groundY = getGroundHeight ? getGroundHeight(pos.x, pos.z) : initialPosition[1];
      if ((keys.Space || mobileInput.jump) && pos.y <= groundY + 0.03) {
        velYRef.current = 5.2;
      }
      velYRef.current -= 16 * dt;
      pos.y += velYRef.current * dt;
      if (pos.y < groundY) {
        pos.y = THREE.MathUtils.lerp(pos.y, groundY, Math.min(1, 18 * dt));
        if (Math.abs(pos.y - groundY) < 0.01) pos.y = groundY;
        velYRef.current = 0;
      }

      const movingNow = Math.hypot(velRef.current.x, velRef.current.z) > 0.35;
      if (movingNow !== isMoving) setIsMoving(movingNow);

      if (movingNow) {
        audioManager.playStep(surface);
        let angleDiff = Math.atan2(velRef.current.x, velRef.current.z) - yawRef.current;
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        yawRef.current += angleDiff * Math.min(1, 12 * dt);
      }
    } else if (isMoving) {
      setIsMoving(false);
    }

    if (groupRef.current) {
      groupRef.current.position.copy(pos);
      groupRef.current.rotation.y = yawRef.current;
    }

    if (onPositionChange) {
      onPositionChange(pos);
    }

    // Spatial interaction check
    if (!frozen && !paused) {
      let nearest: InteractablePoint | null = null;
      let nearestDist = Infinity;
      for (let i = 0; i < interactables.length; i++) {
        const item = interactables[i];
        const dist = Math.hypot(pos.x - item.position[0], pos.z - item.position[2]);
        if (dist <= item.radius && dist < nearestDist) {
          nearestDist = dist;
          nearest = item;
        }
      }
      if (nearest) {
        if (!prompt || prompt.id !== nearest.id) {
          setPrompt({ id: nearest.id, label: nearest.label, action: nearest.onInteract });
        }
      } else if (prompt) {
        setPrompt(null);
      }
    }

    // Smooth camera follow (clamped inside room/street bounds if provided)
    if (fixedCameraPose) {
      tempCamTarget.current.set(...fixedCameraPose.position);
      camera.position.lerp(tempCamTarget.current, Math.min(1, 5.5 * dt));
      tempLookAt.current.set(...fixedCameraPose.lookAt);
      camera.lookAt(tempLookAt.current);
    } else {
      const offset = tempCamOffset.current
        .set(cameraOffset[0], cameraOffset[1], cameraOffset[2])
        .applyAxisAngle(RIGHT_AXIS, orbitPitchRef.current)
        .applyAxisAngle(UP_AXIS, orbitYawRef.current);

      tempCamTarget.current.set(pos.x + offset.x, pos.y + offset.y, pos.z + offset.z);
      if (cameraBounds) {
        tempCamTarget.current.x = THREE.MathUtils.clamp(
          tempCamTarget.current.x,
          cameraBounds.minX,
          cameraBounds.maxX
        );
        tempCamTarget.current.y = THREE.MathUtils.clamp(
          tempCamTarget.current.y,
          cameraBounds.minY,
          cameraBounds.maxY
        );
        tempCamTarget.current.z = THREE.MathUtils.clamp(
          tempCamTarget.current.z,
          cameraBounds.minZ,
          cameraBounds.maxZ
        );
      }
      camera.position.lerp(tempCamTarget.current, Math.min(1, 6.5 * dt));

      tempLookAt.current.set(
        pos.x + cameraLookAtOffset[0],
        pos.y + cameraLookAtOffset[1],
        pos.z + cameraLookAtOffset[2]
      );
      camera.lookAt(tempLookAt.current);
    }
  });

  return (
    <group ref={groupRef} position={initialPosition}>
      <CharacterModel isMoving={isMoving} isSitting={isSitting} />
    </group>
  );
};
