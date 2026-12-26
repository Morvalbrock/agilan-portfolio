import type { Collider, Quality } from '../types/world.types';
import { createJourneyPath, getCheckpoints } from '../journey/JourneyPath';
import { CollisionManager } from './physics/CollisionManager';
import { LANDMARK_COLLIDERS } from './landmarks';
import {
  TREE_TRUNK_RADIUS,
  generatePathProps,
  generateTrees,
  samplePath,
  type PathProps,
  type TreeSpec,
} from './environment/placement';

export interface WorldLayout extends PathProps {
  trees: TreeSpec[];
  colliders: Collider[];
  collision: CollisionManager;
}

/** Everything that depends on the path: scenery placement and the collider set used by the controller. */
export function buildWorldLayout(quality: Quality): WorldLayout {
  const checkpoints = getCheckpoints();
  const curve = createJourneyPath(checkpoints);
  const path = samplePath(curve);
  const trees = generateTrees(path, quality);
  const props = generatePathProps(
    curve,
    checkpoints.map((c) => ({ x: c.position.x, z: c.position.z })),
  );
  const colliders: Collider[] = [
    ...LANDMARK_COLLIDERS,
    ...trees.map((t): Collider => ({
      kind: 'circle',
      cx: t.x,
      cz: t.z,
      r: TREE_TRUNK_RADIUS * t.scale,
    })),
    ...props.lights.map((p): Collider => ({ kind: 'circle', cx: p.x, cz: p.z, r: 0.3 })),
    ...props.signposts.map((p): Collider => ({ kind: 'circle', cx: p.x, cz: p.z, r: 0.4 })),
    ...props.benches.map((p): Collider => ({ kind: 'circle', cx: p.x, cz: p.z, r: 0.9 })),
  ];
  return { ...props, trees, colliders, collision: new CollisionManager(colliders) };
}
