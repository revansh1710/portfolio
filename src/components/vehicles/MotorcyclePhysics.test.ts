import { describe, expect, it } from 'vitest';
import {
  createInitialBikeState,
  getRoadX,
  getRoadYaw,
  stepBikeRidePhysics,
} from './MotorcyclePhysics';

describe('MotorcyclePhysics', () => {
  it('computes continuous road centerline and yaw', () => {
    expect(getRoadX(0)).toBeCloseTo(0, 5);
    expect(Number.isFinite(getRoadYaw(-10))).toBe(true);
  });

  it('accelerates, leans, rotates wheels, brakes near target, and arrives at office', () => {
    const sim = createInitialBikeState(4);
    let arrived = false;
    let steps = 0;

    while (!arrived && steps < 600) {
      arrived = stepBikeRidePhysics(sim, 0.03, -58);
      steps++;
    }

    expect(arrived).toBe(true);
    expect(sim.z).toBeLessThanOrEqual(-58);
    expect(sim.isBraking).toBe(true);
    expect(sim.wheelRotation).toBeLessThan(0);
    expect(Math.abs(sim.leanAngle)).toBeLessThanOrEqual(0.32);
  });
});
