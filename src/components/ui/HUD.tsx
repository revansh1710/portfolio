import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PROFILE_DATA } from '../../data/profile';
import { useGameStore } from '../../systems/gameState';
import { PauseMenu } from './PauseMenu';

export const HUD: React.FC = () => {
  const stage = useGameStore((s) => s.stage);
  const workMode = useGameStore((s) => s.workMode);
  const timeLabel = useGameStore((s) => s.timeLabel);
  const locationLabel = useGameStore((s) => s.locationLabel);
  const objectiveLabel = useGameStore((s) => s.objectiveLabel);
  const progressPercent = useGameStore((s) => s.progressPercent);
  const paused = useGameStore((s) => s.paused);
  const setPaused = useGameStore((s) => s.setPaused);
  const muted = useGameStore((s) => s.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const prompt = useGameStore((s) => s.prompt);
  const toastMessage = useGameStore((s) => s.toastMessage);
  const startDay = useGameStore((s) => s.startDay);
  const chooseMode = useGameStore((s) => s.chooseMode);
  const jumpToPortfolio = useGameStore((s) => s.jumpToPortfolio);
  const portfolioOpen = useGameStore((s) => s.portfolioOpen);
  const openPortfolioTab = useGameStore((s) => s.openPortfolioTab);
  const setMobileInput = useGameStore((s) => s.setMobileInput);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 md:p-6">
      {/* Top Bar */}
      {stage !== 'INTRO' && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="pointer-events-auto rounded-md bg-light-surface/90 backdrop-blur-md border border-light-outline-variant px-4 py-3 shadow-sm flex flex-col gap-1 max-w-xs">
            <div className="flex items-center gap-2">
              <span className="font-headline text-title-md text-light-on-surface">
                {PROFILE_DATA.name}
              </span>
              {workMode !== 'NONE' && (
                <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {workMode}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 font-label text-label-sm text-light-on-surface-variant tabular-nums">
              <span>{timeLabel}</span>
              <span>·</span>
              <span>{locationLabel}</span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <div className="hidden sm:flex flex-col gap-1 rounded-md bg-light-surface/90 backdrop-blur-md border border-light-outline-variant px-4 py-2.5 shadow-sm min-w-[240px]">
              <div className="flex items-center justify-between gap-3">
                <span className="font-label text-label-sm text-light-primary uppercase">
                  Objective
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {progressPercent}%
                </span>
              </div>
              <p className="font-body text-body-md text-light-on-surface leading-tight">
                {objectiveLabel}
              </p>
              <div className="w-full h-1.5 rounded-full bg-light-surface-container-high overflow-hidden mt-1">
                <div
                  className="h-full bg-light-primary transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {stage === 'APARTMENT_EXPLORE' && (
              <div className="hidden md:flex items-center gap-1.5 rounded-md bg-light-surface/90 backdrop-blur-md border border-light-outline-variant p-1.5 shadow-sm">
                <button
                  type="button"
                  onClick={() => chooseMode('WFH')}
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-90"
                >
                  Start WFH
                </button>
                <button
                  type="button"
                  onClick={() => chooseMode('WFO')}
                  className="px-3 py-1.5 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-sm hover:opacity-90"
                >
                  Start WFO
                </button>
              </div>
            )}

            {stage === 'PORTFOLIO' && !portfolioOpen && (
              <button
                type="button"
                onClick={() => openPortfolioTab('profile')}
                className="px-3.5 py-2 rounded-md bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm hover:opacity-90"
              >
                Open Laptop Portfolio
              </button>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
              className="w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md border border-light-outline-variant text-light-on-surface flex items-center justify-center shadow-sm hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">
                {muted ? 'volume_off' : 'volume_up'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label="Pause menu"
              className="w-10 h-10 rounded-full bg-light-surface/90 backdrop-blur-md border border-light-outline-variant text-light-on-surface flex items-center justify-center shadow-sm hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">pause</span>
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            aria-live="polite"
            className="self-center mt-2 px-4 py-2 rounded-full bg-charcoal text-cream-white shadow-md font-body text-body-md"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Intro Overlay */}
      <AnimatePresence>
        {stage === 'INTRO' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-charcoal/35 backdrop-blur-sm p-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-lg w-full rounded-lg bg-light-surface border border-light-outline-variant p-8 shadow-xl flex flex-col gap-5 text-center"
            >
              <span className="font-label text-label-sm text-light-tertiary tracking-widest uppercase">
                08:15 AM · INTERACTIVE 3D PORTFOLIO
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                ANOTHER DAY. ANOTHER BUILD.
              </h1>
              <div className="flex flex-col gap-2">
                <p className="font-title text-title-md text-light-primary">
                  I'm {PROFILE_DATA.name}, a Software Engineer.
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Let's see where today takes us.
                </p>
              </div>
              <div className="pt-2 flex flex-col items-center gap-3">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={startDay}
                    className="px-7 py-3 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-lg shadow-sm hover:opacity-90 active:scale-[0.98] transition-transform"
                  >
                    START DAY
                  </button>
                  <button
                    type="button"
                    onClick={() => jumpToPortfolio('profile')}
                    className="px-5 py-3 rounded bg-light-surface-container text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-high transition-colors"
                  >
                    Quick Portfolio
                  </button>
                </div>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  WASD / Arrows to Move · Drag to Orbit · E to Interact · ESC Pause
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Controls + Interaction Prompt */}
      {stage !== 'INTRO' && !(stage === 'PORTFOLIO' && portfolioOpen) && (
        <div className="flex items-end justify-between gap-4">
          {/* Mobile D-Pad */}
          <div className="pointer-events-auto md:hidden grid grid-cols-3 gap-1.5 w-32 h-32">
            <div />
            <button
              type="button"
              onTouchStart={() => setMobileInput((prev) => ({ ...prev, moveY: -1 }))}
              onTouchEnd={() => setMobileInput((prev) => ({ ...prev, moveY: 0 }))}
              className="rounded bg-light-surface/85 border border-light-outline-variant flex items-center justify-center"
              aria-label="Move forward"
            >
              <span className="material-symbols-outlined">arrow_upward</span>
            </button>
            <div />
            <button
              type="button"
              onTouchStart={() => setMobileInput((prev) => ({ ...prev, moveX: -1 }))}
              onTouchEnd={() => setMobileInput((prev) => ({ ...prev, moveX: 0 }))}
              className="rounded bg-light-surface/85 border border-light-outline-variant flex items-center justify-center"
              aria-label="Move left"
            >
              <span className="material-symbols-outlined">arrow_back</span>
            </button>
            <button
              type="button"
              onTouchStart={() => setMobileInput((prev) => ({ ...prev, moveY: 1 }))}
              onTouchEnd={() => setMobileInput((prev) => ({ ...prev, moveY: 0 }))}
              className="rounded bg-light-surface/85 border border-light-outline-variant flex items-center justify-center"
              aria-label="Move backward"
            >
              <span className="material-symbols-outlined">arrow_downward</span>
            </button>
            <button
              type="button"
              onTouchStart={() => setMobileInput((prev) => ({ ...prev, moveX: 1 }))}
              onTouchEnd={() => setMobileInput((prev) => ({ ...prev, moveX: 0 }))}
              className="rounded bg-light-surface/85 border border-light-outline-variant flex items-center justify-center"
              aria-label="Move right"
            >
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>

          <div className="flex-1 flex justify-center">
            <AnimatePresence>
              {prompt && (
                <motion.button
                  type="button"
                  onClick={prompt.action}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="pointer-events-auto flex items-center gap-3 px-5 py-3 rounded-full bg-light-surface/95 backdrop-blur-md border border-light-tertiary shadow-md hover:bg-light-tertiary-container transition-colors"
                >
                  <span className="px-2 py-0.5 rounded bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                    E
                  </span>
                  <span className="font-label text-label-lg text-light-on-surface">
                    {prompt.label}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          <div className="hidden md:flex items-center gap-2 rounded-md bg-light-surface/85 backdrop-blur-md border border-light-outline-variant px-3 py-2 font-label text-label-sm text-light-on-surface-variant">
            {stage === 'PORTFOLIO' ? (
              <span>Click desk items (Laptop, Monitor, Books, Wall, Phone) or press E</span>
            ) : (
              <span>WASD Move · Space Jump · Drag Camera</span>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        <PauseMenu />
      </AnimatePresence>
    </div>
  );
};
