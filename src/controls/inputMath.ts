import type { MoveInput } from '../character/character.types';

/** Fraction of the pad radius ignored so a resting thumb does not creep the avatar. */
export const JOYSTICK_DEAD_ZONE = 0.18;
/** Pushing the stick this far out switches from walking to running. */
export const JOYSTICK_RUN_AT = 0.92;

/**
 * Pad displacement (screen pixels, y down) to a move vector. Up on screen is -z, matching the keyboard.
 * Magnitude is clamped to 1; inside the dead zone the result is exactly zero.
 */
export function joystickVector(dx: number, dy: number, radius: number): MoveInput {
  const m = Math.hypot(dx, dy) / radius;
  if (m < JOYSTICK_DEAD_ZONE) return { x: 0, z: 0, run: false };
  const k = Math.min(1, m) / m;
  return { x: (dx / radius) * k, z: (dy / radius) * k, run: m >= JOYSTICK_RUN_AT };
}

/**
 * Re-express a screen-relative move (up = forward) in world axes, given the horizontal direction the
 * camera looks. With the camera looking down -z this is the identity, so W always goes "into the screen".
 */
export function cameraRelative(input: MoveInput, forwardX: number, forwardZ: number): MoveInput {
  const len = Math.hypot(forwardX, forwardZ);
  if (len < 1e-6) return input;
  const fx = forwardX / len;
  const fz = forwardZ / len;
  // right-hand side of forward on the ground plane
  const rx = -fz;
  const rz = fx;
  const f = -input.z;
  return { x: input.x * rx + f * fx, z: input.x * rz + f * fz, run: input.run };
}
