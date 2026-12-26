import type { Collider } from '../../types/world.types';

export interface Resolved {
  x: number;
  z: number;
  collided: boolean;
}

/** Signed push-out of a circle from one collider; null when not overlapping. */
function pushOut(c: Collider, x: number, z: number, r: number): { dx: number; dz: number } | null {
  if (c.kind === 'circle') {
    const vx = x - c.cx;
    const vz = z - c.cz;
    const d = Math.hypot(vx, vz);
    const min = r + c.r;
    if (d >= min) return null;
    if (d < 1e-6) return { dx: min, dz: 0 };
    return { dx: (vx / d) * (min - d), dz: (vz / d) * (min - d) };
  }
  const nx = Math.max(c.cx - c.hw, Math.min(c.cx + c.hw, x));
  const nz = Math.max(c.cz - c.hd, Math.min(c.cz + c.hd, z));
  const vx = x - nx;
  const vz = z - nz;
  const d = Math.hypot(vx, vz);
  if (d >= r) return null;
  if (d > 1e-6) return { dx: (vx / d) * (r - d), dz: (vz / d) * (r - d) };
  // Centre is inside the box: exit through the nearest face.
  const left = x - (c.cx - c.hw);
  const right = c.cx + c.hw - x;
  const back = z - (c.cz - c.hd);
  const front = c.cz + c.hd - z;
  const m = Math.min(left, right, back, front);
  if (m === left) return { dx: -(left + r), dz: 0 };
  if (m === right) return { dx: right + r, dz: 0 };
  if (m === back) return { dx: 0, dz: -(back + r) };
  return { dx: 0, dz: front + r };
}

export class CollisionManager {
  constructor(private readonly colliders: readonly Collider[]) {}

  /** Resolve a proposed position; pushing out along contact normals yields natural sliding. */
  resolve(x: number, z: number, radius: number): Resolved {
    let collided = false;
    for (let pass = 0; pass < 4; pass++) {
      let moved = false;
      for (const c of this.colliders) {
        const p = pushOut(c, x, z, radius);
        if (p) {
          x += p.dx;
          z += p.dz;
          moved = true;
          collided = true;
        }
      }
      if (!moved) break;
    }
    return { x, z, collided };
  }

  overlaps(x: number, z: number, radius: number): boolean {
    return this.colliders.some((c) => pushOut(c, x, z, radius) !== null);
  }
}
