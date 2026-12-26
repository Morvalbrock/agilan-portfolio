import type { Quality } from '../types/world.types';

/** Coarse pointers and small screens get the lighter scene. Measured numbers are recorded in docs/TEST_REPORT.md. */
export function detectQuality(): Quality {
  if (typeof window === 'undefined' || !window.matchMedia) return 'high';
  return window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768 ? 'low' : 'high';
}

export const performanceConfig = {
  maxDpr: { high: 2, low: 1.5 } as Record<Quality, number>,
  shadowMapSize: { high: 2048, low: 1024 } as Record<Quality, number>,
};
