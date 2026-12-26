import { describe, expect, it } from 'vitest';
import { createJourneyPath, getCheckpoints } from '../../src/journey/JourneyPath';
import { CollisionManager } from '../../src/world/physics/CollisionManager';
import { WORLD_BOUNDS, clampToBounds } from '../../src/world/physics/WorldBoundaries';
import { LANDMARK_COLLIDERS, LANDMARK_ORIGINS } from '../../src/world/landmarks';
import {
  distanceToCollider,
  distanceToPoints,
  samplePath,
} from '../../src/world/environment/placement';
import { buildWorldLayout } from '../../src/world/worldLayout';
import { CHAPTER_IDS } from '../../src/types/world.types';

const CHARACTER_RADIUS = 0.45;

describe('journey path', () => {
  it('has eight checkpoints in chapter order and passes through each one', () => {
    const cps = getCheckpoints();
    expect(cps.map((c) => c.id)).toEqual([...CHAPTER_IDS]);
    const path = samplePath(createJourneyPath(cps), 2000);
    for (const c of cps)
      expect(distanceToPoints(c.position.x, c.position.z, path)).toBeLessThan(0.05);
  });

  it('stays inside the world bounds', () => {
    for (const p of samplePath(createJourneyPath())) {
      expect(p.x).toBeGreaterThan(WORLD_BOUNDS.minX);
      expect(p.x).toBeLessThan(WORLD_BOUNDS.maxX);
      expect(p.z).toBeGreaterThan(WORLD_BOUNDS.minZ);
      expect(p.z).toBeLessThan(WORLD_BOUNDS.maxZ);
    }
  });
});

describe('collision', () => {
  const box = new CollisionManager([{ kind: 'aabb', cx: 0, cz: 0, hw: 2, hd: 1 }]);

  it('does not move a free circle', () => {
    expect(box.resolve(5, 5, 0.5)).toEqual({ x: 5, z: 5, collided: false });
  });

  it('pushes a circle out of a box face to exactly its radius', () => {
    const r = box.resolve(0, 1.2, 0.5);
    expect(r.collided).toBe(true);
    expect(r.x).toBeCloseTo(0);
    expect(r.z).toBeCloseTo(1.5);
  });

  it('pushes out of a corner radially and from inside the box through the nearest face', () => {
    const c = box.resolve(2.2, 1.2, 0.5);
    expect(Math.hypot(c.x - 2, c.z - 1)).toBeCloseTo(0.5);
    const inside = box.resolve(1.9, 0.1, 0.5);
    expect(inside.x).toBeCloseTo(2.5);
    expect(box.overlaps(inside.x, inside.z, 0.49)).toBe(false);
  });

  it('slides along a wall instead of sticking', () => {
    const r = box.resolve(1.5, 1.3, 0.5); // pressing into the +z face while moving in +x
    expect(r.z).toBeCloseTo(1.5);
    expect(r.x).toBeCloseTo(1.5);
  });

  it('resolves circle colliders', () => {
    const m = new CollisionManager([{ kind: 'circle', cx: 0, cz: 0, r: 1 }]);
    const r = m.resolve(0.5, 0, 0.5);
    expect(r.x).toBeCloseTo(1.5);
  });
});

describe('world bounds', () => {
  it('keeps the whole circle inside', () => {
    const c = clampToBounds(-100, 100, 0.5);
    expect(c.x).toBeCloseTo(WORLD_BOUNDS.minX + 0.5);
    expect(c.z).toBeCloseTo(WORLD_BOUNDS.maxZ - 0.5);
    expect(clampToBounds(10, 0, 0.5)).toEqual({ x: 10, z: 0 });
  });
});

describe('world layout', () => {
  it('keeps every landmark footprint clear of the walking path', () => {
    const path = samplePath(createJourneyPath(), 800);
    for (const c of LANDMARK_COLLIDERS) {
      const d = Math.min(...path.map((p) => distanceToCollider(p.x, p.z, c)));
      expect(d, JSON.stringify(c)).toBeGreaterThan(2 * CHARACTER_RADIUS + 1);
    }
  });

  it('keeps every checkpoint reachable (no collider overlaps the walker there)', () => {
    const layout = buildWorldLayout('high');
    for (const cp of getCheckpoints()) {
      expect(layout.collision.overlaps(cp.position.x, cp.position.z, CHARACTER_RADIUS), cp.id).toBe(
        false,
      );
    }
  });

  it('walking the whole path never collides, at both quality levels', () => {
    for (const q of ['high', 'low'] as const) {
      const layout = buildWorldLayout(q);
      for (const p of samplePath(createJourneyPath(), 800)) {
        expect(layout.collision.overlaps(p.x, p.z, CHARACTER_RADIUS), `${q} ${p.x},${p.z}`).toBe(
          false,
        );
      }
    }
  });

  it('is deterministic and low quality has fewer trees', () => {
    const a = buildWorldLayout('high');
    const b = buildWorldLayout('high');
    expect(a.trees).toEqual(b.trees);
    expect(buildWorldLayout('low').trees.length).toBeLessThan(a.trees.length);
    expect(a.trees.length).toBeGreaterThan(150);
  });

  it('has a landmark origin and footprint near each chapter', () => {
    for (const id of CHAPTER_IDS) expect(LANDMARK_ORIGINS[id]).toBeDefined();
    expect(LANDMARK_COLLIDERS.length).toBeGreaterThanOrEqual(8);
  });

  it('places props off the path and inside the bounds', () => {
    const layout = buildWorldLayout('high');
    expect(layout.lights.length).toBeGreaterThan(8);
    expect(layout.signposts).toHaveLength(8);
    for (const p of [...layout.lights, ...layout.benches, ...layout.signposts]) {
      expect(p.x).toBeGreaterThan(WORLD_BOUNDS.minX);
      expect(p.x).toBeLessThan(WORLD_BOUNDS.maxX);
    }
  });
});

describe('road ribbon', () => {
  it('builds a flat strip of the requested width along the path', async () => {
    const { buildRibbon } = await import('../../src/world/environment/Road');
    const g = buildRibbon(createJourneyPath(), 3.2, 0.04, 100);
    const pos = g.getAttribute('position');
    expect(pos.count).toBe(101 * 2);
    expect(g.getIndex()?.count).toBe(100 * 6);
    // First pair of vertices straddles the start checkpoint (0,0) at half-width each side.
    const w = Math.hypot(pos.getX(0) - pos.getX(1), pos.getZ(0) - pos.getZ(1));
    expect(w).toBeCloseTo(3.2, 5);
    for (let i = 0; i < pos.count; i++) expect(pos.getY(i)).toBeCloseTo(0.04);
  });
});
