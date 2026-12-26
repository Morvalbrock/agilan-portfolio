import { CatmullRomCurve3, Vector3 } from 'three';
import worldConfig from '../config/world.config.json';
import { CHAPTER_IDS, type ChapterId } from '../types/world.types';

export interface Checkpoint {
  id: ChapterId;
  position: Vector3;
}

/** Ordered checkpoints from world.config.json, validated against the eight chapter ids. */
export function getCheckpoints(): Checkpoint[] {
  const cps = worldConfig.checkpoints;
  if (cps.length !== CHAPTER_IDS.length)
    throw new Error('world.config.json must define 8 checkpoints');
  return CHAPTER_IDS.map((id, i) => {
    const cp = cps[i];
    if (!cp || cp.id !== id) throw new Error(`Checkpoint ${i} must be "${id}"`);
    const [x, y, z] = cp.position as [number, number, number];
    return { id, position: new Vector3(x, y, z) };
  });
}

/** Smooth path through all checkpoints. Centripetal avoids loops and overshoot between uneven spans. */
export function createJourneyPath(checkpoints: Checkpoint[] = getCheckpoints()): CatmullRomCurve3 {
  return new CatmullRomCurve3(
    checkpoints.map((c) => c.position.clone()),
    false,
    'centripetal',
  );
}
