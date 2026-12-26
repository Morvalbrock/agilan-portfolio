import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Mesh } from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { Ball, Box, Cyl, PALETTE } from '../parts';

function Robot({ at, color }: { at: [number, number]; color: string }) {
  return (
    <group position={[at[0], 0, at[1]]}>
      <Box size={[0.9, 1, 0.7]} pos={[0, 0.9, 0]} color={PALETTE.cream} />
      <Box size={[0.7, 0.6, 0.6]} pos={[0, 1.75, 0]} color={PALETTE.cream} />
      <Box size={[0.5, 0.14, 0.08]} pos={[0, 1.8, 0.31]} color={color} emissive={color} noShadow />
      <Cyl r={0.04} h={0.4} seg={5} pos={[0, 2.25, 0]} color={PALETTE.navy} noShadow />
      <Ball r={0.09} pos={[0, 2.5, 0]} color={color} emissive={color} noShadow />
      <Box size={[0.25, 0.6, 0.25]} pos={[-0.3, 0.3, 0]} color={PALETTE.navy} />
      <Box size={[0.25, 0.6, 0.25]} pos={[0.3, 0.3, 0]} color={PALETTE.navy} />
    </group>
  );
}

function SpinningRing() {
  const ref = useRef<Mesh>(null);
  const reduce = useReducedMotion();
  useFrame((_, dt) => {
    if (ref.current && !reduce) ref.current.rotation.z += dt * 0.5;
  });
  return (
    <mesh ref={ref} position={[52, 8.6, -19]} rotation={[Math.PI / 2.4, 0, 0]}>
      <torusGeometry args={[2.4, 0.12, 8, 28]} />
      <meshStandardMaterial
        color={PALETTE.screen}
        emissive={PALETTE.screen}
        emissiveIntensity={0.9}
        flatShading
      />
    </mesh>
  );
}

/** Futuristic lab at (52, -19) facing +z, two robots, terminals and a ring. */
export function AIInnovationHub() {
  return (
    <group>
      <group position={[52, 0, -19]}>
        <Box size={[10, 4, 8]} pos={[0, 2, 0]} color="#dfe7e2" />
        <mesh position={[0, 4, 0]} castShadow>
          <sphereGeometry args={[3.4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={PALETTE.glass} flatShading roughness={0.5} />
        </mesh>
        <Box size={[3, 2.2, 0.15]} pos={[0, 1.4, 4.05]} color={PALETTE.navy} emissive="#2a8f86" />
        {[-3.4, 3.4].map((x) => (
          <Box
            key={x}
            size={[1.2, 1, 0.8]}
            pos={[x, 0.5, 4.6]}
            color={PALETTE.navy}
            emissive="#2a6f7a"
          />
        ))}
      </group>
      <SpinningRing />
      <Robot at={[47, -13]} color={PALETTE.screen} />
      <Robot at={[57, -13]} color={PALETTE.gold} />
    </group>
  );
}
