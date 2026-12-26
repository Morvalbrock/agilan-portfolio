import { create } from 'zustand';
import type { CharacterState, Gesture } from '../character/character.types';

export type GestureRequest = { gesture: Gesture | 'stand'; nonce: number } | null;

interface CharacterStoreState {
  x: number;
  z: number;
  speed: number;
  state: CharacterState;
  gestureRequest: GestureRequest;
  /** Written by the frame loop at a throttled rate; React UI only reads it. */
  setSnapshot: (s: { x: number; z: number; speed: number; state: CharacterState }) => void;
  requestGesture: (g: Gesture | 'stand') => void;
}

let nonce = 0;

export const useCharacterStore = create<CharacterStoreState>()((set) => ({
  x: 0,
  z: 0,
  speed: 0,
  state: 'idle',
  gestureRequest: null,
  setSnapshot: (s) => set(s),
  requestGesture: (gesture) => set({ gestureRequest: { gesture, nonce: ++nonce } }),
}));
