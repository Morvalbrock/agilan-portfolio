import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Box, PALETTE, Windows } from '../parts';

const SYMBOLS: [number, number, number, string][] = [
  [26.5, 6.4, 11.5, PALETTE.screen],
  [30, 7.2, 11.5, PALETTE.gold],
  [33.5, 6.4, 11.5, PALETTE.glass],
];

function FloatingSymbol({
  at,
  color,
  index,
}: {
  at: [number, number, number];
  color: string;
  index: number;
}) {
  const ref = useRef<Mesh>(null);
  const reduce = useReducedMotion();
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m || reduce) return;
    m.rotation.y = clock.elapsedTime * 0.6 + index;
    m.position.y = at[1] + Math.sin(clock.elapsedTime * 1.2 + index) * 0.25;
  });
  return (
    <mesh ref={ref} position={at} castShadow>
      <octahedronGeometry args={[0.55, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} flatShading />
    </mesh>
  );
}

/** Laboratory at (30, 15) facing the path (-z), with screens and floating symbols. */
export function SkillsLab() {
  return (
    <group>
      <group position={[30, 0, 15]} rotation={[0, Math.PI, 0]}>
        <Box size={[10, 4, 7]} pos={[0, 2, 0]} color={PALETTE.cream} />
        <Box size={[10.6, 0.5, 7.6]} pos={[0, 4.2, 0]} color={PALETTE.forest} />
        <Box size={[4, 1.4, 3]} pos={[-2.5, 5.1, 0]} color={PALETTE.glass} />
        <Windows
          cols={3}
          rows={1}
          w={2.2}
          h={1.8}
          gap={0.5}
          pos={[0, 2.3, 3.54]}
          color={PALETTE.screen}
          emissive={PALETTE.screen}
        />
        <Box size={[1, 2.1, 0.12]} pos={[3.8, 1.05, 3.55]} color={PALETTE.gold} />
        {[-3, 0, 3].map((x) => (
          <Box key={x} size={[2.2, 0.15, 1.2]} pos={[x, 0.75, 4.6]} color={PALETTE.wood} />
        ))}
        {[-3, 0, 3].map((x) => (
          <Box
            key={`m${x}`}
            size={[1, 0.7, 0.08]}
            pos={[x, 1.25, 4.7]}
            color={PALETTE.navy}
            emissive="#2a8f86"
          />
        ))}
      </group>
      {SYMBOLS.map(([x, y, z, c], i) => (
        <FloatingSymbol key={i} at={[x, y, z]} color={c} index={i} />
      ))}
    </group>
  );
}
