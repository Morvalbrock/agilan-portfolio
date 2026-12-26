import type { CharacterState, Gesture } from './character.types';

/** Seconds a one-shot gesture plays before returning to idle. Talk and sit persist until cancelled. */
export const GESTURE_DURATION: Partial<Record<Gesture, number>> = { wave: 2.2, celebrate: 2.6 };

export const MOVE_START_SPEED = 0.25;
export const MOVE_STOP_SPEED = 0.12;
export const RUN_START_SPEED = 4.4;
export const RUN_STOP_SPEED = 3.8;

/**
 * Chooses the animation state. Movement always wins over gestures (walking away cancels a wave, talk or sit),
 * and thresholds have hysteresis so speed jitter around a boundary cannot flicker the state.
 */
export class CharacterStateMachine {
  state: CharacterState = 'idle';
  private gesture: Gesture | null = null;
  private gestureTime = 0;
  private moving = false;
  private running = false;

  get activeGesture(): Gesture | null {
    return this.gesture;
  }

  requestGesture(g: Gesture) {
    this.gesture = g;
    this.gestureTime = 0;
  }

  /** Cancel talk/sit (e.g. standing up). */
  clearGesture() {
    this.gesture = null;
    this.gestureTime = 0;
  }

  update(dt: number, speed: number, turning = false): CharacterState {
    if (this.moving ? speed < MOVE_STOP_SPEED : speed > MOVE_START_SPEED)
      this.moving = !this.moving;

    if (this.moving) {
      this.clearGesture();
      if (this.running ? speed < RUN_STOP_SPEED : speed > RUN_START_SPEED)
        this.running = !this.running;
      this.state = this.running ? 'run' : 'walk';
      return this.state;
    }
    this.running = false;

    if (this.gesture) {
      this.gestureTime += dt;
      const limit = GESTURE_DURATION[this.gesture];
      if (limit !== undefined && this.gestureTime >= limit) this.clearGesture();
    }
    this.state = this.gesture ?? (turning ? 'turn' : 'idle');
    return this.state;
  }
}
