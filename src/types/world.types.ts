export const CHAPTER_IDS = [
  'welcome',
  'education',
  'career',
  'skills',
  'projects',
  'innovation',
  'achievements',
  'contact',
] as const;

export type ChapterId = (typeof CHAPTER_IDS)[number];

/** Ground-plane collider; X/Z in world units. */
export type Collider =
  | { kind: 'aabb'; cx: number; cz: number; hw: number; hd: number }
  | { kind: 'circle'; cx: number; cz: number; r: number };

export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type Quality = 'low' | 'high';
