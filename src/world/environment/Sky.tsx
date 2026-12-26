import { PALETTE } from '../parts';

/** Kept behind the world (negative z) so they never sit between a camera and the scene. */
const CLOUDS: [number, number, number, number][] = [
  [5, 34, -60, 1.1],
  [38, 40, -72, 1.5],
  [70, 36, -62, 1.2],
  [96, 42, -55, 1],
  [-15, 40, -50, 1.3],
];

/** Warm sky colour, distance fog and a few static low-poly clouds. No textures, no network. */
export function Sky() {
  return (
    <>
      <color attach="background" args={['#cfe3dc']} />
      <fog attach="fog" args={['#cfe3dc', 90, 260]} />
      {CLOUDS.map(([x, y, z, s], i) => (
        <group key={i} position={[x, y, z]} scale={s}>
          <mesh>
            <icosahedronGeometry args={[4, 0]} />
            <meshStandardMaterial color={PALETTE.paper} flatShading />
          </mesh>
          <mesh position={[4.5, -1, 0]}>
            <icosahedronGeometry args={[3, 0]} />
            <meshStandardMaterial color={PALETTE.paper} flatShading />
          </mesh>
          <mesh position={[-4, -1.2, 0.5]}>
            <icosahedronGeometry args={[2.8, 0]} />
            <meshStandardMaterial color={PALETTE.paper} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}
