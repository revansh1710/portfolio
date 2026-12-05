import { create } from 'zustand';
import {
  JourneyStage,
  PortfolioTab,
  STAGE_METADATA,
  VALID_TRANSITIONS,
  WorkMode,
} from '../data/journey';
import { audioManager } from './audioManager';

export interface InteractionPromptData {
  id: string;
  label: string;
  action: () => void;
}

export interface MobileInputState {
  moveX: number;
  moveY: number;
  jump: boolean;
}

export type QualityTier = 'high' | 'balanced' | 'mobile';

interface GameState {
  stage: JourneyStage;
  workMode: WorkMode;
  timeLabel: string;
  locationLabel: string;
  objectiveLabel: string;
  progressPercent: number;

  paused: boolean;
  muted: boolean;
  quality: QualityTier;
  reducedMotion: boolean;
  isTransitioning: boolean;

  prompt: InteractionPromptData | null;
  toastMessage: string | null;

  portfolioOpen: boolean;
  activePortfolioTab: PortfolioTab;

  // Journey progression flags
  bedroomDoorUnlocked: boolean;
  hasMetroTicket: boolean;
  gateVerified: boolean;
  bikeBooked: boolean;
  elevatorFloor: number;

  mobileInput: MobileInputState;

  // Actions
  setPaused: (paused: boolean) => void;
  toggleMute: () => void;
  setQuality: (quality: QualityTier) => void;
  setReducedMotion: (reduced: boolean) => void;
  setPrompt: (prompt: InteractionPromptData | null) => void;
  showToast: (message: string) => void;

  startDay: () => void;
  chooseMode: (mode: 'WFH' | 'WFO') => void;
  advanceStage: (nextStage: JourneyStage) => boolean;
  replayOtherRoute: () => void;
  resetToApartment: () => void;
  jumpToPortfolio: (tab?: PortfolioTab) => void;

  setPortfolioOpen: (open: boolean) => void;
  openPortfolioTab: (tab: PortfolioTab) => void;

  setBedroomDoorUnlocked: (unlocked: boolean) => void;
  setHasMetroTicket: (hasTicket: boolean) => void;
  setGateVerified: (verified: boolean) => void;
  setBikeBooked: (booked: boolean) => void;
  setElevatorFloor: (floor: number) => void;

  setMobileInput: (updater: MobileInputState | ((prev: MobileInputState) => MobileInputState)) => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;
let transitionTimer: ReturnType<typeof setTimeout> | null = null;

function detectInitialQuality(): QualityTier {
  if (typeof window === 'undefined') return 'high';
  const isMobile = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);
  if (isMobile) return 'mobile';
  const cores = navigator.hardwareConcurrency || 4;
  return cores >= 6 ? 'high' : 'balanced';
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const useGameStore = create<GameState>((set, get) => ({
  stage: 'INTRO',
  workMode: 'NONE',
  timeLabel: STAGE_METADATA.INTRO.time,
  locationLabel: STAGE_METADATA.INTRO.location,
  objectiveLabel: STAGE_METADATA.INTRO.objective,
  progressPercent: STAGE_METADATA.INTRO.progress,

  paused: false,
  muted: true, // Mute by default
  quality: detectInitialQuality(),
  reducedMotion: detectReducedMotion(),
  isTransitioning: false,

  prompt: null,
  toastMessage: null,

  portfolioOpen: false,
  activePortfolioTab: 'profile',

  bedroomDoorUnlocked: false,
  hasMetroTicket: false,
  gateVerified: false,
  bikeBooked: false,
  elevatorFloor: 1,

  mobileInput: { moveX: 0, moveY: 0, jump: false },

  setPaused: (paused) => set({ paused }),

  toggleMute: () => {
    const nextMuted = !get().muted;
    audioManager.setMuted(nextMuted);
    set({ muted: nextMuted });
  },

  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),

  setPrompt: (prompt) => {
    const current = get().prompt;
    if (current?.id === prompt?.id && current?.label === prompt?.label) return;
    set({ prompt });
  },

  showToast: (message) => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toastMessage: message });
    toastTimer = setTimeout(() => {
      set((state) => (state.toastMessage === message ? { toastMessage: null } : state));
    }, 3000);
  },

  startDay: () => {
    const { stage, isTransitioning } = get();
    if (stage !== 'INTRO' || isTransitioning) return;
    audioManager.playBeep(true);
    const meta = STAGE_METADATA.APARTMENT_EXPLORE;
    set({
      stage: 'APARTMENT_EXPLORE',
      timeLabel: meta.time,
      locationLabel: meta.location,
      objectiveLabel: meta.objective,
      progressPercent: meta.progress,
      paused: false,
    });
  },

  chooseMode: (mode) => {
    if (get().isTransitioning) return;
    const targetStage: JourneyStage = mode === 'WFH' ? 'WFH_HALLWAY' : 'WFO_STREET';
    const meta = STAGE_METADATA[targetStage];
    set({
      workMode: mode,
      prompt: null,
      portfolioOpen: false,
      paused: false,
      bedroomDoorUnlocked: false,
      hasMetroTicket: false,
      gateVerified: false,
      bikeBooked: false,
      elevatorFloor: 1,
      stage: targetStage,
      timeLabel: meta.time,
      locationLabel: meta.location,
      objectiveLabel: meta.objective,
      progressPercent: meta.progress,
    });
  },

  advanceStage: (nextStage) => {
    const { stage, isTransitioning } = get();
    if (isTransitioning || stage === nextStage) return false;
    const allowed = VALID_TRANSITIONS[stage] || [];
    if (!allowed.includes(nextStage)) {
      return false;
    }

    if (transitionTimer) clearTimeout(transitionTimer);
    const meta = STAGE_METADATA[nextStage];
    set({
      isTransitioning: true,
      prompt: null,
      stage: nextStage,
      timeLabel: meta.time,
      locationLabel: meta.location,
      objectiveLabel: meta.objective,
      progressPercent: meta.progress,
      ...(nextStage === 'PORTFOLIO'
        ? { activePortfolioTab: 'profile' as PortfolioTab, portfolioOpen: true }
        : {}),
    });

    transitionTimer = setTimeout(() => {
      set({ isTransitioning: false });
    }, 180);

    return true;
  },

  replayOtherRoute: () => {
    const currentMode = get().workMode;
    get().chooseMode(currentMode === 'WFH' ? 'WFO' : 'WFH');
  },

  resetToApartment: () => {
    const meta = STAGE_METADATA.APARTMENT_EXPLORE;
    set({
      prompt: null,
      paused: false,
      portfolioOpen: false,
      workMode: 'NONE',
      bedroomDoorUnlocked: false,
      hasMetroTicket: false,
      gateVerified: false,
      bikeBooked: false,
      elevatorFloor: 1,
      isTransitioning: false,
      stage: 'APARTMENT_EXPLORE',
      timeLabel: meta.time,
      locationLabel: meta.location,
      objectiveLabel: meta.objective,
      progressPercent: meta.progress,
    });
  },

  jumpToPortfolio: (tab = 'profile') => {
    const meta = STAGE_METADATA.PORTFOLIO;
    set((state) => ({
      prompt: null,
      paused: false,
      workMode: state.workMode === 'NONE' ? 'WFH' : state.workMode,
      stage: 'PORTFOLIO',
      timeLabel: meta.time,
      locationLabel: meta.location,
      objectiveLabel: meta.objective,
      progressPercent: meta.progress,
      activePortfolioTab: tab,
      portfolioOpen: true,
    }));
  },

  setPortfolioOpen: (portfolioOpen) => set({ portfolioOpen }),

  openPortfolioTab: (activePortfolioTab) =>
    set({ activePortfolioTab, portfolioOpen: true }),

  setBedroomDoorUnlocked: (bedroomDoorUnlocked) => set({ bedroomDoorUnlocked }),
  setHasMetroTicket: (hasMetroTicket) => set({ hasMetroTicket }),
  setGateVerified: (gateVerified) => set({ gateVerified }),
  setBikeBooked: (bikeBooked) => set({ bikeBooked }),
  setElevatorFloor: (elevatorFloor) => set({ elevatorFloor }),

  setMobileInput: (updater) =>
    set((state) => ({
      mobileInput: typeof updater === 'function' ? updater(state.mobileInput) : updater,
    })),
}));
