import type { CatmullRomCurve3 } from 'three';
import type { Bounds, Collider, Quality } from '../../types/world.types';
import { mulberry32 } from '../../utils/math';
import { LANDMARK_COLLIDERS } from '../landmarks';
import { WORLD_BOUNDS } from '../physics/WorldBoundaries';

export interface Pt {
  x: number;
  z: number;
}
export interface TreeSpec extends Pt {
  scale: number;
  rotation: number;
  tint: number;
}
export interface PropSpec extends Pt {
  rotation: number;
}

export const TREE_TRUNK_RADIUS = 0.45;

export function samplePath(curve: CatmullRomCurve3, n = 400): Pt[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = curve.getPointAt(i / n);
    return { x: p.x, z: p.z };
  });
}

export function distanceToPoints(x: number, z: number, pts: Pt[]): number {
  let best = Infinity;
  for (const p of pts) best = Math.min(best, Math.hypot(x - p.x, z - p.z));
  return best;
}

export function distanceToCollider(x: number, z: number, c: Collider): number {
  if (c.kind === 'circle') return Math.max(0, Math.hypot(x - c.cx, z - c.cz) - c.r);
  const nx = Math.max(c.cx - c.hw, Math.min(c.cx + c.hw, x));
  const nz = Math.max(c.cz - c.hd, Math.min(c.cz + c.hd, z));
  return Math.hypot(x - nx, z - nz);
}

export const TREE_COUNT: Record<Quality, number> = { high: 240, low: 110 };
const PATH_CLEARANCE = 4.5;
const BUILDING_CLEARANCE = 2.5;
const TREE_SPACING = 2.4;

export function generateTrees(
  path: Pt[],
  quality: Quality,
  bounds: Bounds = WORLD_BOUNDS,
  seed = 7,
): TreeSpec[] {
  const rnd = mulberry32(seed);
  const trees: TreeSpec[] = [];
  const target = TREE_COUNT[quality];
  for (let attempts = 0; trees.length < target && attempts < target * 60; attempts++) {
    const x = bounds.minX + 2 + rnd() * (bounds.maxX - bounds.minX - 4);
    const z = bounds.minZ + 2 + rnd() * (bounds.maxZ - bounds.minZ - 4);
    const scale = 0.8 + rnd() * 0.9;
    const rotation = rnd() * Math.PI * 2;
    const tint = rnd();
    if (distanceToPoints(x, z, path) < PATH_CLEARANCE) continue;
    if (LANDMARK_COLLIDERS.some((c) => distanceToCollider(x, z, c) < BUILDING_CLEARANCE)) continue;
    if (trees.some((t) => Math.hypot(t.x - x, t.z - z) < TREE_SPACING)) continue;
    trees.push({ x, z, scale, rotation, tint });
  }
  return trees;
}

export interface PathProps {
  lights: PropSpec[];
  benches: PropSpec[];
  signposts: (PropSpec & { index: number })[];
}

/** Streetlights along the trail, plus a bench and signpost at each checkpoint. */
export function generatePathProps(
  curve: CatmullRomCurve3,
  checkpoints: Pt[],
  bounds: Bounds = WORLD_BOUNDS,
): PathProps {
  const length = curve.getLength();
  const lights: PropSpec[] = [];
  const count = Math.floor(length / 7);
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const side = i % 2 === 0 ? 1 : -1;
    const x = p.x - t.z * 2.6 * side;
    const z = p.z + t.x * 2.6 * side;
    if (x < bounds.minX + 1 || x > bounds.maxX - 1 || z < bounds.minZ + 1 || z > bounds.maxZ - 1)
      continue;
    if (checkpoints.some((c) => Math.hypot(c.x - x, c.z - z) < 2.2)) continue;
    if (LANDMARK_COLLIDERS.some((c) => distanceToCollider(x, z, c) < 0.8)) continue;
    lights.push({ x, z, rotation: 0 });
  }

  const benches: PropSpec[] = [];
  const signposts: (PropSpec & { index: number })[] = [];
  checkpoints.forEach((c, index) => {
    // Perpendicular to the local tangent, found by sampling near the checkpoint.
    let best = 0;
    let bestD = Infinity;
    for (let k = 0; k <= 200; k++) {
      const q = curve.getPointAt(k / 200);
      const d = Math.hypot(q.x - c.x, q.z - c.z);
      if (d < bestD) {
        bestD = d;
        best = k / 200;
      }
    }
    const t = curve.getTangentAt(best);
    const nx = -t.z;
    const nz = t.x;
    const angle = Math.atan2(t.x, t.z);
    if (index > 0) {
      const bx = c.x + nx * 3.2 + t.x * 1.5;
      const bz = c.z + nz * 3.2 + t.z * 1.5;
      if (!LANDMARK_COLLIDERS.some((k2) => distanceToCollider(bx, bz, k2) < 1.2)) {
        benches.push({ x: bx, z: bz, rotation: angle });
      }
    }
    const sx = c.x - nx * 2.8;
    const sz = c.z - nz * 2.8;
    if (!LANDMARK_COLLIDERS.some((k2) => distanceToCollider(sx, sz, k2) < 0.8)) {
      signposts.push({ x: sx, z: sz, rotation: angle, index });
    }
  });
  return { lights, benches, signposts };
}
