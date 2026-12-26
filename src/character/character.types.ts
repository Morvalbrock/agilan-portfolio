export const CHARACTER_STATES = [
  'idle',
  'walk',
  'run',
  'turn',
  'wave',
  'talk',
  'sit',
  'celebrate',
] as const;
export type CharacterState = (typeof CHARACTER_STATES)[number];

/** States a caller can request explicitly; locomotion and turn are derived from movement. */
export const GESTURES = ['wave', 'talk', 'sit', 'celebrate'] as const;
export type Gesture = (typeof GESTURES)[number];

/**
 * Joint values in a forward-positive convention (positive pitch swings a limb forward, positive knee/elbow
 * flexes it, positive roll lifts an arm away from the body). The rig converts to Euler angles.
 */
export const JOINTS = [
  'hipsY',
  'hipsZ',
  'torsoPitch',
  'torsoYaw',
  'torsoRoll',
  'headPitch',
  'headYaw',
  'mouth',
  'lShoulderPitch',
  'lShoulderRoll',
  'lElbow',
  'rShoulderPitch',
  'rShoulderRoll',
  'rElbow',
  'lHipPitch',
  'lKnee',
  'rHipPitch',
  'rKnee',
] as const;
export type Joint = (typeof JOINTS)[number];
export type Pose = Record<Joint, number>;

export interface MoveInput {
  /** +x is screen-right. */
  x: number;
  /** -z is "forward" (screen-up for the default camera). */
  z: number;
  run: boolean;
}

/**
 * Both the procedural avatar and a future rigged GLB implement this, so the controller never cares which.
 * `speed` is horizontal speed in world units per second.
 */
export interface CharacterModelHandle {
  update(dt: number, state: CharacterState, speed: number): void;
}
