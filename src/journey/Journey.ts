import { type CatmullRomCurve3 } from 'three';
import type { ChapterId } from '../types/world.types';
import { createJourneyPath, getCheckpoints, type Checkpoint } from './JourneyPath';
import { wrapAngle } from '../utils/movement';

export interface PathPoint {
  x: number;
  z: number;
}

const SAMPLE_COUNT = 1200;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * The journey as a function of normalised progress p in [0, 1]. Progress is measured in *arc length*, so
 * equal changes in p are equal distances walked wherever the spline bends. Checkpoint progress is derived
 * from the geometry once and stored, so chapter logic never depends on raw curve parameters.
 */
export class Journey {
  readonly length: number;
  /** Arc-length progress of each checkpoint, in chapter order. Strictly increasing. */
  readonly checkpointProgress: readonly number[];
  readonly checkpoints: readonly Checkpoint[];
  private readonly curve: CatmullRomCurve3;
  private readonly samples: { p: number; x: number; z: number }[] = [];

  constructor(
    checkpoints: Checkpoint[] = getCheckpoints(),
    curve = createJourneyPath(checkpoints),
  ) {
    this.curve = curve;
    this.curve.arcLengthDivisions = 1200;
    this.curve.updateArcLengths();
    this.length = this.curve.getLength();
    this.checkpoints = checkpoints;
    for (let i = 0; i <= SAMPLE_COUNT; i++) {
      const p = i / SAMPLE_COUNT;
      const v = this.curve.getPointAt(p);
      this.samples.push({ p, x: v.x, z: v.z });
    }
    this.checkpointProgress = checkpoints.map((c) =>
      this.nearestProgress(c.position.x, c.position.z),
    );
  }

  chapterProgress(id: ChapterId): number {
    const i = this.checkpoints.findIndex((c) => c.id === id);
    const p = this.checkpointProgress[i];
    if (p === undefined) throw new Error(`Unknown chapter ${id}`);
    return p;
  }

  pointAt(p: number, out: PathPoint = { x: 0, z: 0 }): PathPoint {
    const v = this.curve.getPointAt(clamp01(p));
    out.x = v.x;
    out.z = v.z;
    return out;
  }

  /**
   * Facing yaw (0 faces +z) at progress p. `reverse` returns the opposite heading, used when the
   * journey is travelled backwards so the avatar turns around and walks back rather than moonwalking.
   */
  yawAt(p: number, reverse = false): number {
    const t = this.curve.getTangentAt(clamp01(p));
    const yaw = Math.atan2(t.x, t.z);
    return reverse ? wrapAngle(yaw + Math.PI) : yaw;
  }

  /** Progress of the point on the path closest to (x, z): coarse scan, then local refinement. */
  nearestProgress(x: number, z: number): number {
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < this.samples.length; i++) {
      const s = this.samples[i]!;
      const d = (s.x - x) ** 2 + (s.z - z) ** 2;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    let lo = Math.max(0, (best - 1) / SAMPLE_COUNT);
    let hi = Math.min(1, (best + 1) / SAMPLE_COUNT);
    const dist = (p: number) => {
      const q = this.pointAt(p);
      return (q.x - x) ** 2 + (q.z - z) ** 2;
    };
    for (let i = 0; i < 14; i++) {
      const a = lo + (hi - lo) / 3;
      const b = hi - (hi - lo) / 3;
      if (dist(a) < dist(b)) hi = b;
      else lo = a;
    }
    return (lo + hi) / 2;
  }

  /** Walkable waypoints along the path from progress a to b (either direction), ending exactly at b. */
  waypointsBetween(a: number, b: number, spacing = 2.5): PathPoint[] {
    const from = clamp01(a);
    const to = clamp01(b);
    const steps = Math.max(1, Math.ceil((Math.abs(to - from) * this.length) / spacing));
    const out: PathPoint[] = [];
    for (let i = 1; i <= steps; i++) out.push(this.pointAt(from + ((to - from) * i) / steps));
    return out;
  }
}
