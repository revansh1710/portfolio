import React, { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGameStore } from '../systems/gameState';
import { getQualityConfig } from '../systems/qualityManager';
import { SceneManager } from '../components/3d/SceneManager';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { WebGLFallback } from '../components/ui/WebGLFallback';
import { HUD } from '../components/ui/HUD';
import { BikeBookingModal } from '../components/ui/BikeBookingModal';
import { PortfolioModal } from '../components/ui/PortfolioModal';

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export const App: React.FC = () => {
  const [webglSupported, setWebglSupported] = useState(true);
  const quality = useGameStore((s) => s.quality);
  const reducedMotion = useGameStore((s) => s.reducedMotion);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());
  }, []);

  if (!webglSupported) {
    return <WebGLFallback />;
  }

  const qualityCfg = getQualityConfig(quality, reducedMotion);

  return (
    <ErrorBoundary>
      <div className="relative w-full min-h-screen h-screen overflow-hidden bg-warm-beige">
        <Canvas
          shadows={qualityCfg.shadows}
          dpr={qualityCfg.dpr}
          camera={{ position: [0, 2.25, 4.1], fov: 50, near: 0.1, far: 140 }}
          gl={{ antialias: quality !== 'mobile', powerPreference: 'high-performance' }}
        >
          <color attach="background" args={['#E8DFD1']} />
          <fog attach="fog" args={['#E8DFD1', 26, qualityCfg.fogFar]} />
          <SceneManager />
        </Canvas>
        <HUD />
        <BikeBookingModal />
        <PortfolioModal />
      </div>
    </ErrorBoundary>
  );
};
