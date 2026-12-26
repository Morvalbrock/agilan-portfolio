import { create } from 'zustand';
import type { CameraMode } from '../camera/CameraDirector';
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
  /** Chapter whose dialogue bubble is showing. */
  dialogueChapter: ChapterId | null;
  /** Chapter whose content panel is open. */
  panelChapter: ChapterId | null;
  /** Chapters the avatar has arrived at or interacted with (mini-map markers in Phase 9). */
  visited: ChapterId[];
  introDone: boolean;
  /** Set to ask the camera to finish the intro quickly. */
  introSkipped: boolean;
  cameraMode: CameraMode;
  /** The last interaction (E key or button); later phases open the chapter panel from this. */
  interaction: { chapter: ChapterId; nonce: number } | null;
  setMode: (mode: JourneyMode) => void;
  setActiveChapter: (c: ChapterId | null) => void;
  setNearChapter: (c: ChapterId | null) => void;
  setProgress: (p: number) => void;
  setDialogue: (c: ChapterId | null) => void;
  openPanel: (c: ChapterId) => void;
  closePanel: () => void;
  setIntroDone: () => void;
  skipIntro: () => void;
  setCameraMode: (m: CameraMode) => void;
  /** Interact with the nearby destination; returns false when there is none. */
  interact: () => boolean;
}

let nonce = 0;

export const useJourneyStore = create<JourneyState>()((set, get) => ({
  mode: 'guided',
  activeChapter: null,
  nearChapter: null,
  progress: 0,
  dialogueChapter: null,
  panelChapter: null,
  visited: [],
  introDone: false,
  introSkipped: false,
  cameraMode: 'intro',
  interaction: null,
  // Each mode owns one chapter indicator; switching clears the other so stale state never leaks across.
  setMode: (mode) =>
    set((s) =>
      s.mode === mode
        ? s
        : {
            mode,
            activeChapter: mode === 'guided' ? s.activeChapter : null,
            nearChapter: null,
            dialogueChapter: null,
            panelChapter: null,
          },
    ),
  setActiveChapter: (activeChapter) => set({ activeChapter }),
  setNearChapter: (nearChapter) => set({ nearChapter }),
  setProgress: (progress) => set({ progress }),
  setDialogue: (dialogueChapter) =>
    set((s) =>
      dialogueChapter === null || s.visited.includes(dialogueChapter)
        ? { dialogueChapter }
        : { dialogueChapter, visited: [...s.visited, dialogueChapter] },
    ),
  openPanel: (panelChapter) =>
    set((s) => ({
      panelChapter,
      visited: s.visited.includes(panelChapter) ? s.visited : [...s.visited, panelChapter],
    })),
  closePanel: () => set({ panelChapter: null }),
  setIntroDone: () => set({ introDone: true }),
  skipIntro: () => set({ introSkipped: true }),
  setCameraMode: (cameraMode) => set({ cameraMode }),
  interact: () => {
    const chapter = get().nearChapter;
    if (!chapter) return false;
    set({ interaction: { chapter, nonce: ++nonce } });
    return true;
  },
}));
