import { beforeEach, describe, expect, it } from 'vitest';
import { useJourneyStore } from '../../src/stores/useJourneyStore';
import { scrollFraction } from '../../src/hooks/useScrollProgress';

const reset = () =>
  useJourneyStore.setState({
    mode: 'guided',
    activeChapter: null,
    nearChapter: null,
    progress: 0,
    interaction: null,
  });

describe('journey store: mode switching', () => {
  beforeEach(reset);

  it('starts in guided mode', () => {
    expect(useJourneyStore.getState().mode).toBe('guided');
  });

  it('clears the proximity chapter when going guided and the active chapter when going free', () => {
    const s = useJourneyStore.getState();
    s.setActiveChapter('skills');
    s.setMode('free');
    expect(useJourneyStore.getState().mode).toBe('free');
    expect(useJourneyStore.getState().activeChapter).toBeNull();
    useJourneyStore.getState().setNearChapter('career');
    useJourneyStore.getState().setMode('guided');
    expect(useJourneyStore.getState().nearChapter).toBeNull();
  });

  it('keeps the guided progress across a trip into free mode (so returning does not restart)', () => {
    useJourneyStore.getState().setProgress(0.42);
    useJourneyStore.getState().setMode('free');
    useJourneyStore.getState().setMode('guided');
    expect(useJourneyStore.getState().progress).toBe(0.42);
  });

  it('setting the mode it already has changes nothing', () => {
    useJourneyStore.getState().setActiveChapter('projects');
    useJourneyStore.getState().setMode('guided');
    expect(useJourneyStore.getState().activeChapter).toBe('projects');
  });

  it('interacts only when a destination is nearby, and each interaction is distinct', () => {
    expect(useJourneyStore.getState().interact()).toBe(false);
    expect(useJourneyStore.getState().interaction).toBeNull();
    useJourneyStore.getState().setMode('free');
    useJourneyStore.getState().setNearChapter('education');
    expect(useJourneyStore.getState().interact()).toBe(true);
    const first = useJourneyStore.getState().interaction;
    expect(first?.chapter).toBe('education');
    useJourneyStore.getState().interact();
    expect(useJourneyStore.getState().interaction?.nonce).toBeGreaterThan(first!.nonce);
  });
});

describe('scrollFraction', () => {
  it('maps scroll to 0..1 and clamps', () => {
    expect(scrollFraction(0, 1800, 800)).toBe(0);
    expect(scrollFraction(500, 1800, 800)).toBe(0.5);
    expect(scrollFraction(1000, 1800, 800)).toBe(1);
    expect(scrollFraction(-50, 1800, 800)).toBe(0);
    expect(scrollFraction(5000, 1800, 800)).toBe(1);
  });

  it('is 0 when the page cannot scroll (free mode, no scroll track)', () => {
    expect(scrollFraction(0, 800, 800)).toBe(0);
    expect(scrollFraction(10, 600, 800)).toBe(0);
  });
});
