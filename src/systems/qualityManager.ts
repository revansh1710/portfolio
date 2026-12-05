import { QualityTier } from './gameState';

export interface QualityConfig {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  fogFar: number;
  showParticles: boolean;
}

export function getQualityConfig(tier: QualityTier, reducedMotion: boolean): QualityConfig {
  if (tier === 'mobile') {
    return {
      dpr: [1, 1.35],
      shadows: false,
      shadowMapSize: 512,
      fogFar: 55,
      showParticles: false,
    };
  }
  if (tier === 'balanced' || reducedMotion) {
    return {
      dpr: [1, 1.5],
      shadows: true,
      shadowMapSize: 1024,
      fogFar: 65,
      showParticles: !reducedMotion,
    };
  }
  return {
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    fogFar: 75,
    showParticles: true,
  };
}
