import { useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, type CatmullRomCurve3 } from 'three';
import { createJourneyPath } from '../../journey/JourneyPath';

/** Flat ribbon following the curve. Exported for testing. */
export function buildRibbon(
  curve: CatmullRomCurve3,
  width: number,
  y: number,
  segments = 240,
): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const nx = -t.z;
    const nz = t.x;
    pos.push(
      p.x + (nx * width) / 2,
      y,
      p.z + (nz * width) / 2,
      p.x - (nx * width) / 2,
      y,
      p.z - (nz * width) / 2,
    );
    if (i < segments) {
      const a = i * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export function Road() {
  const { edge, surface } = useMemo(() => {
    const curve = createJourneyPath();
    return { edge: buildRibbon(curve, 4.2, 0.02), surface: buildRibbon(curve, 3.2, 0.04) };
  }, []);
  return (
    <group>
      <mesh geometry={edge} receiveShadow>
        <meshStandardMaterial color="#b9a67f" roughness={1} />
      </mesh>
      <mesh geometry={surface} receiveShadow>
        <meshStandardMaterial color="#e0d3b0" roughness={1} />
      </mesh>
    </group>
  );
}
