import { Ball, Box, Cone, Cyl, PALETTE, Windows } from '../parts';

/** House at (-5, 8) facing the path (-z), garden fence, shed at (-11, 6). Footprints: world/landmarks.ts */
export function WelcomeHome() {
  return (
    <group>
      <group position={[-5, 0, 8]} rotation={[0, Math.PI, 0]}>
        <Box size={[6, 3, 5]} pos={[0, 1.5, 0]} color={PALETTE.cream} />
        <Cone
          r={4.7}
          h={2.2}
          seg={4}
          pos={[0, 4.1, 0]}
          rot={[0, Math.PI / 4, 0]}
          color={PALETTE.terracotta}
        />
        <Box size={[0.8, 1.9, 0.12]} pos={[0, 0.95, 2.53]} color={PALETTE.gold} />
        <Windows cols={2} rows={1} w={1} h={1} gap={0.2} pos={[-1.9, 1.7, 2.53]} />
        <Windows cols={1} rows={1} w={1} h={1} gap={0.2} pos={[1.9, 1.7, 2.53]} />
        <Box size={[0.7, 1.6, 0.7]} pos={[1.8, 4.6, -0.8]} color={PALETTE.stone} />
      </group>
      <group position={[-11, 0, 6]}>
        <Box size={[2, 1.6, 2]} pos={[0, 0.8, 0]} color={PALETTE.wood} />
        <Box size={[2.4, 0.18, 2.4]} pos={[0, 1.7, 0]} color={PALETTE.forest} />
      </group>
      {/* Low garden fence on the path side */}
      {Array.from({ length: 9 }, (_, i) => (
        <Cyl
          key={i}
          r={0.07}
          h={0.8}
          seg={5}
          pos={[-9 + i * 1.5, 0.4, 3.6]}
          color={PALETTE.wood}
          noShadow
        />
      ))}
      <Box size={[12, 0.08, 0.08]} pos={[-3, 0.65, 3.6]} color={PALETTE.wood} noShadow />
      {[
        [-8, 4.7, PALETTE.gold],
        [-6.5, 4.9, PALETTE.terracotta],
        [-1.5, 4.8, PALETTE.plum],
        [0, 4.5, PALETTE.gold],
      ].map(([x, z, c], i) => (
        <Ball key={i} r={0.28} pos={[x as number, 0.3, z as number]} color={c as string} noShadow />
      ))}
    </group>
  );
}
