import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from './gameState';

describe('gameState machine', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useGameStore.setState({
      stage: 'INTRO',
      workMode: 'NONE',
      paused: false,
      muted: true,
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
    });
  });

  it('starts in INTRO with audio muted by default', () => {
    const state = useGameStore.getState();
    expect(state.stage).toBe('INTRO');
    expect(state.muted).toBe(true);
    expect(state.progressPercent).toBe(5);
  });

  it('blocks invalid stage skipping via advanceStage', () => {
    const store = useGameStore.getState();
    const result = store.advanceStage('PORTFOLIO');
    expect(result).toBe(false);
    expect(useGameStore.getState().stage).toBe('INTRO');
  });

  it('completes the full WFH journey', () => {
    const store = useGameStore.getState();
    store.startDay();
    expect(useGameStore.getState().stage).toBe('APARTMENT_EXPLORE');

    store.chooseMode('WFH');
    expect(useGameStore.getState().stage).toBe('WFH_HALLWAY');
    expect(useGameStore.getState().workMode).toBe('WFH');

    const ok = useGameStore.getState().advanceStage('PORTFOLIO');
    expect(ok).toBe(true);
    expect(useGameStore.getState().stage).toBe('PORTFOLIO');
    expect(useGameStore.getState().portfolioOpen).toBe(true);
    expect(useGameStore.getState().progressPercent).toBe(100);
  });

  it('completes the full WFO journey through Metro and Motorcycle to Floor 12', () => {
    const store = useGameStore.getState();
    store.startDay();
    store.chooseMode('WFO');
    expect(useGameStore.getState().stage).toBe('WFO_STREET');

    const wfoSequence = [
      'WFO_METRO_CONCOURSE',
      'WFO_METRO_PLATFORM',
      'WFO_AMEERPET_INTERCHANGE',
      'WFO_BLUE_LINE',
      'WFO_BIKE_BOOKING',
      'WFO_BIKE_RIDE',
      'WFO_OFFICE_LOBBY',
      'WFO_OFFICE_WORKSPACE',
      'PORTFOLIO',
    ] as const;

    for (const next of wfoSequence) {
      vi.advanceTimersByTime(200);
      const ok = useGameStore.getState().advanceStage(next);
      expect(ok).toBe(true);
      expect(useGameStore.getState().stage).toBe(next);
    }

    expect(useGameStore.getState().portfolioOpen).toBe(true);
    expect(useGameStore.getState().workMode).toBe('WFO');
  });

  it('resets progression flags when switching routes or returning to apartment', () => {
    const store = useGameStore.getState();
    store.startDay();
    store.chooseMode('WFO');
    store.setHasMetroTicket(true);
    store.setGateVerified(true);
    store.setBikeBooked(true);
    store.setElevatorFloor(12);

    store.replayOtherRoute();
    expect(useGameStore.getState().workMode).toBe('WFH');
    expect(useGameStore.getState().stage).toBe('WFH_HALLWAY');
    expect(useGameStore.getState().bedroomDoorUnlocked).toBe(false);

    store.resetToApartment();
    expect(useGameStore.getState().stage).toBe('APARTMENT_EXPLORE');
    expect(useGameStore.getState().workMode).toBe('NONE');
    expect(useGameStore.getState().hasMetroTicket).toBe(false);
    expect(useGameStore.getState().elevatorFloor).toBe(1);
  });
});
