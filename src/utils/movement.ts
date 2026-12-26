export interface Vec2 {
  x: number;
  z: number;
}

export const WALK_SPEED = 2.6;
export const RUN_SPEED = 5.4;
/** Higher = snappier acceleration (1/seconds). */
export const ACCELERATION = 10;
export const TURN_RATE = 9;
export const BODY_RADIUS = 0.42;

/** Frame-rate independent exponential approach: the same result at 30, 60 or 144 fps. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  target + (current - target) * Math.exp(-lambda * dt);

export function wrapAngle(a: number): number {
  const t = Math.PI * 2;
  return a - t * Math.floor((a + Math.PI) / t);
}

/** Damp an angle along the shortest arc. */
export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  return wrapAngle(current + wrapAngle(target - current) * (1 - Math.exp(-lambda * dt)));
}

/** Facing yaw for a heading on the ground plane; yaw 0 faces +z. */
export const yawFromDirection = (x: number, z: number) => Math.atan2(x, z);

/** Normalise so diagonal input is not faster than straight input; magnitude never exceeds 1. */
export function normaliseInput(x: number, z: number): Vec2 {
  const m = Math.hypot(x, z);
  return m > 1 ? { x: x / m, z: z / m } : { x, z };
}

export function stepVelocity(vel: Vec2, input: Vec2, run: boolean, dt: number): Vec2 {
  const max = run ? RUN_SPEED : WALK_SPEED;
  const tx = input.x * max;
  const tz = input.z * max;
  const v = { x: damp(vel.x, tx, ACCELERATION, dt), z: damp(vel.z, tz, ACCELERATION, dt) };
  // Snap tiny residual velocity to zero so the character actually comes to rest.
  if (!input.x && !input.z && Math.hypot(v.x, v.z) < 0.02) return { x: 0, z: 0 };
  return v;
}
