import type { Bounds } from '../../types/world.types';

export const WORLD_BOUNDS: Bounds = { minX: -20, maxX: 90, minZ: -30, maxZ: 28 };

/** Keep a circle of `radius` fully inside the bounds. */
export function clampToBounds(x: number, z: number, radius: number, b: Bounds = WORLD_BOUNDS) {
  return {
    x: Math.min(b.maxX - radius, Math.max(b.minX + radius, x)),
    z: Math.min(b.maxZ - radius, Math.max(b.minZ + radius, z)),
  };
}
