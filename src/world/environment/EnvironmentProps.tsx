import { useLayoutEffect, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';
import type { PropSpec } from './placement';
import { Box, Cyl, PALETTE } from '../parts';

const DUMMY = new Object3D();

/** `back` shifts each instance along its own local -z (used for bench backrests). */
function useInstances(spec: PropSpec[], y: number, back = 0) {
  const ref = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    spec.forEach((p, i) => {
      DUMMY.position.set(p.x - Math.sin(p.rotation) * back, y, p.z - Math.cos(p.rotation) * back);
      DUMMY.rotation.set(0, p.rotation, 0);
      DUMMY.updateMatrix();
      m.setMatrixAt(i, DUMMY.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [spec, y, back]);
  return ref;
}

const SIGN_COLORS = [
  PALETTE.gold,
  PALETTE.sage,
  PALETTE.glass,
  PALETTE.screen,
  PALETTE.terracotta,
  PALETTE.plum,
  PALETTE.gold,
  PALETTE.sage,
];

interface Props {
  lights: PropSpec[];
  benches: PropSpec[];
  signposts: (PropSpec & { index: number })[];
}

/** Streetlights and benches are instanced; the eight chapter signposts are individual (text lives in the HTML UI, not the canvas). */
export function EnvironmentProps({ lights, benches, signposts }: Props) {
  const poles = useInstances(lights, 1.5);
  const lamps = useInstances(lights, 3.1);
  const seats = useInstances(benches, 0.45);
  const backs = useInstances(benches, 0.8, 0.25);
  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, lights.length]} castShadow>
        <cylinderGeometry args={[0.08, 0.1, 3, 6]} />
        <meshStandardMaterial color={PALETTE.navy} flatShading />
      </instancedMesh>
      <instancedMesh ref={lamps} args={[undefined, undefined, lights.length]}>
        <sphereGeometry args={[0.28, 8, 6]} />
        <meshStandardMaterial
          color="#fff1c9"
          emissive="#ffd98a"
          emissiveIntensity={1.2}
          flatShading
        />
      </instancedMesh>
      <instancedMesh
        ref={seats}
        args={[undefined, undefined, benches.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1.8, 0.14, 0.6]} />
        <meshStandardMaterial color={PALETTE.wood} flatShading />
      </instancedMesh>
      <instancedMesh ref={backs} args={[undefined, undefined, benches.length]} castShadow>
        <boxGeometry args={[1.8, 0.5, 0.1]} />
        <meshStandardMaterial color={PALETTE.wood} flatShading />
      </instancedMesh>
      {signposts.map((s) => (
        <group key={s.index} position={[s.x, 0, s.z]} rotation={[0, s.rotation + Math.PI / 2, 0]}>
          <Cyl r={0.07} h={2} pos={[0, 1, 0]} color={PALETTE.wood} seg={6} />
          <Box
            size={[1.5, 0.7, 0.1]}
            pos={[0, 1.9, 0]}
            color={SIGN_COLORS[s.index % SIGN_COLORS.length] ?? PALETTE.gold}
          />
        </group>
      ))}
    </group>
  );
}
