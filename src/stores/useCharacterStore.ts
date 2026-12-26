import { create } from 'zustand';
import type { CharacterState, Gesture } from '../character/character.types';

export type GestureRequest = { gesture: Gesture | 'stand'; nonce: number } | null;
export type TeleportRequest = { x: number; z: number; yaw: number; nonce: number } | null;

/**
 * The player's exact position, written every frame by the controller. Not reactive: use it from frame loops
 * (camera follow, click-travel steering). React UI reads the throttled store fields instead.
 */
export const livePosition = { x: 0, z: 0 };

interface CharacterStoreState {
  x: number;
  z: number;
  speed: number;
  state: CharacterState;
  /** Facing in radians (0 faces +z), published with the snapshot. */
  yaw: number;
  gestureRequest: GestureRequest;
  teleportRequest: TeleportRequest;
  /** Written by the frame loop at a throttled rate; React UI only reads it. */
  setSnapshot: (s: {
    x: number;
    z: number;
    speed: number;
    state: CharacterState;
    yaw?: number;
  }) => void;
  requestGesture: (g: Gesture | 'stand') => void;
  /** Place the player instantly (reset). Mode switches never use this: they glide. */
  requestTeleport: (x: number, z: number, yaw: number) => void;
}

let nonce = 0;

export const useCharacterStore = create<CharacterStoreState>()((set) => ({
  x: 0,
  z: 0,
  speed: 0,
  state: 'idle',
  yaw: 0,
  gestureRequest: null,
  teleportRequest: null,
  setSnapshot: (s) => set(s),
  requestGesture: (gesture) => set({ gestureRequest: { gesture, nonce: ++nonce } }),
  requestTeleport: (x, z, yaw) => set({ teleportRequest: { x, z, yaw, nonce: ++nonce } }),
}));
