import { useLayoutEffect, useRef } from 'react';
import { Color, InstancedMesh, Object3D } from 'three';
import type { TreeSpec } from './placement';

const DUMMY = new Object3D();
const GREEN_A = new Color('#4f7f5a');
const GREEN_B = new Color('#6b9a5b');

/** Pines as three instanced meshes (trunk + two foliage tiers): three draw calls for any tree count. */
export function Trees({ trees }: { trees: TreeSpec[] }) {
  const trunk = useRef<InstancedMesh>(null);
  const low = useRef<InstancedMesh>(null);
  const high = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const [t, l, h] = [trunk.current, low.current, high.current];
    if (!t || !l || !h) return;
    const color = new Color();
    trees.forEach((tree, i) => {
      const place = (m: InstancedMesh, y: number) => {
        DUMMY.position.set(tree.x, y * tree.scale, tree.z);
        DUMMY.rotation.set(0, tree.rotation, 0);
        DUMMY.scale.setScalar(tree.scale);
        DUMMY.updateMatrix();
        m.setMatrixAt(i, DUMMY.matrix);
      };
      place(t, 0.6);
      place(l, 2.1);
      place(h, 3.4);
      color.copy(GREEN_A).lerp(GREEN_B, tree.tint);
      l.setColorAt(i, color);
      h.setColorAt(i, color);
    });
    for (const m of [t, l, h]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={trunk} args={[undefined, undefined, trees.length]} castShadow>
        <cylinderGeometry args={[0.22, 0.32, 1.2, 6]} />
        <meshStandardMaterial color="#6b4f3a" flatShading />
      </instancedMesh>
      <instancedMesh ref={low} args={[undefined, undefined, trees.length]} castShadow>
        <coneGeometry args={[1.35, 2.2, 7]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
      <instancedMesh ref={high} args={[undefined, undefined, trees.length]} castShadow>
        <coneGeometry args={[0.95, 1.8, 7]} />
        <meshStandardMaterial flatShading />
      </instancedMesh>
    </group>
  );
}
