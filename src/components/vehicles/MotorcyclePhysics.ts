import * as THREE from 'three';

export function getRoadX(z: number): number {
  return Math.sin(z * 0.08) * 1.65;
}

export function getRoadYaw(z: number): number {
  const dx = getRoadX(z - 0.5) - getRoadX(z + 0.5);
  return Math.atan2(dx, -1);
}

export interface BikeSimulationState {
  z: number;
  x: number;
  speed: number;
  leanAngle: number;
  pitchAngle: number;
  suspensionOffset: number;
  suspensionVel: number;
  wheelRotation: number;
  steerAngle: number;
  yaw: number;
  isBraking: boolean;
}

export function createInitialBikeState(startZ = 12): BikeSimulationState {
  return {
    z: startZ,
    x: getRoadX(startZ),
    speed: 0,
    leanAngle: 0,
    pitchAngle: 0,
    suspensionOffset: 0,
    suspensionVel: 0,
    wheelRotation: 0,
    steerAngle: 0,
    yaw: getRoadYaw(startZ),
    isBraking: false,
  };
}

export function stepBikeRidePhysics(
  state: BikeSimulationState,
  dt: number,
  targetEndZ = -58
): boolean {
  const distRemaining = state.z - targetEndZ;
  const isBraking = distRemaining < 10;
  state.isBraking = isBraking;

  const targetSpeed = isBraking ? Math.max(0.8, distRemaining * 1.3) : 13.5;
  const accelRate = isBraking ? 3.5 : 2.6;

  state.speed = THREE.MathUtils.lerp(state.speed, targetSpeed, accelRate * dt);
  state.z -= state.speed * dt;

  const roadX = getRoadX(state.z);
  state.x = THREE.MathUtils.lerp(state.x, roadX, 8 * dt);

  const yaw = getRoadYaw(state.z);
  const lookAheadYaw = getRoadYaw(state.z - 1.5);
  const deltaYaw = lookAheadYaw - yaw;

  state.yaw = yaw;
  state.steerAngle = deltaYaw * 1.8;

  const targetLean = THREE.MathUtils.clamp(-deltaYaw * state.speed * 0.45, -0.32, 0.32);
  state.leanAngle = THREE.MathUtils.lerp(state.leanAngle, targetLean, 6 * dt);

  // Spring-damper suspension over subtle road bumps
  const roadBump = Math.sin(state.z * 1.4) * 0.012;
  const targetPitch = isBraking ? 0.045 : state.speed > 8 ? -0.025 : 0;
  state.pitchAngle = THREE.MathUtils.lerp(state.pitchAngle, targetPitch, 5 * dt);

  const springForce = -140 * (state.suspensionOffset - roadBump) - 14 * state.suspensionVel;
  state.suspensionVel += springForce * dt;
  state.suspensionOffset += state.suspensionVel * dt;

  // Wheel rotation (radius = 0.3m)
  state.wheelRotation -= (state.speed * dt) / 0.3;

  return state.z <= targetEndZ;
}
