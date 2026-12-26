import { create } from 'zustand';
import type { ChapterId } from '../types/world.types';

export type JourneyMode = 'guided' | 'free';

interface JourneyState {
  mode: JourneyMode;
  /** Guided mode: the chapter the avatar is at (hysteresis applied). */
  activeChapter: ChapterId | null;
  /** Free mode: the destination the avatar is close enough to interact with. */
  nearChapter: ChapterId | null;
  /** Smoothed journey progress 0..1, published at a throttled rate for UI. */
  progress: number;
  /** The last interaction (E key or button); later phases open the chapter panel from this. */
  interaction: { chapter: ChapterId; nonce: number } | null;
  setMode: (mode: JourneyMode) => void;
  setActiveChapter: (c: ChapterId | null) => void;
  setNearChapter: (c: ChapterId | null) => void;
  setProgress: (p: number) => void;
  /** Interact with the nearby destination; returns false when there is none. */
  interact: () => boolean;
}

let nonce = 0;

export const useJourneyStore = create<JourneyState>()((set, get) => ({
  mode: 'guided',
  activeChapter: null,
  nearChapter: null,
  progress: 0,
  interaction: null,
  // Each mode owns one chapter indicator; switching clears the other so stale state never leaks across.
  setMode: (mode) =>
    set((s) =>
      s.mode === mode
        ? s
        : { mode, activeChapter: mode === 'guided' ? s.activeChapter : null, nearChapter: null },
    ),
  setActiveChapter: (activeChapter) => set({ activeChapter }),
  setNearChapter: (nearChapter) => set({ nearChapter }),
  setProgress: (progress) => set({ progress }),
  interact: () => {
    const chapter = get().nearChapter;
    if (!chapter) return false;
    set({ interaction: { chapter, nonce: ++nonce } });
    return true;
  },
}));
