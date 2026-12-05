import React from 'react';
import { motion } from 'framer-motion';
import { QualityTier, useGameStore } from '../../systems/gameState';

export const PauseMenu: React.FC = () => {
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const workMode = useGameStore((s) => s.workMode);
  const quality = useGameStore((s) => s.quality);
  const setQuality = useGameStore((s) => s.setQuality);
  const replayOtherRoute = useGameStore((s) => s.replayOtherRoute);
  const resetToApartment = useGameStore((s) => s.resetToApartment);
  const jumpToPortfolio = useGameStore((s) => s.jumpToPortfolio);

  if (!paused) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="Pause Menu"
      className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-charcoal/45 backdrop-blur-sm p-6"
    >
      <div className="max-w-sm w-full rounded-lg bg-light-surface border border-light-outline-variant p-6 shadow-xl flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-headline-md text-light-on-surface">Paused</h2>
          <button
            type="button"
            onClick={() => setPaused(false)}
            className="text-light-on-surface-variant hover:text-light-on-surface rounded p-1"
            aria-label="Close pause menu"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setPaused(false)}
            className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:opacity-90"
          >
            Resume Journey
          </button>

          <button
            type="button"
            onClick={() => jumpToPortfolio('profile')}
            className="w-full py-2.5 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg hover:opacity-90"
          >
            Jump to Portfolio
          </button>

          {workMode !== 'NONE' && (
            <button
              type="button"
              onClick={() => {
                setPaused(false);
                replayOtherRoute();
              }}
              className="w-full py-2.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-lg hover:opacity-90"
            >
              Switch to {workMode === 'WFH' ? 'WFO (Office Commute)' : 'WFH (Home Studio)'}
            </button>
          )}

          <button
            type="button"
            onClick={resetToApartment}
            className="w-full py-2.5 rounded bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high"
          >
            Return to Bedroom
          </button>
        </div>

        <div className="pt-2 border-t border-light-outline-variant flex items-center justify-between gap-2">
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Graphics Quality
          </span>
          <div className="flex gap-1">
            {(['high', 'balanced', 'mobile'] as QualityTier[]).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setQuality(tier)}
                className={`px-2.5 py-1 rounded font-label text-label-sm capitalize ${
                  quality === tier
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container text-light-on-surface-variant'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
