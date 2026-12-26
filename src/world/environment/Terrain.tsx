import { PALETTE } from '../parts';

/** Flat ground (y = 0, which the collision model assumes) with a darker skirt and garden patches. */
export function Terrain() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[35, -0.06, -1]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#6f9470" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[35, 0, -1]} receiveShadow>
        <planeGeometry args={[130, 70]} />
        <meshStandardMaterial color="#86a983" roughness={1} />
      </mesh>
      {GARDEN_PATCHES.map(([x, z, r], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, z]} receiveShadow>
          <circleGeometry args={[r, 24]} />
          <meshStandardMaterial color={PALETTE.sage} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

const GARDEN_PATCHES: [number, number, number][] = [
  [-5, 8, 7],
  [63, -6, 8],
  [72, 12, 6],
  [52, -16, 8],
];
