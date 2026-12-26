import { Box, Cyl, PALETTE, Windows } from '../parts';

/** Station at (72, 13) facing the path (-z), a laptop desk, signboards and a mailbox at (67, 9). */
export function ContactStation() {
  return (
    <group>
      <group position={[72, 0, 13]} rotation={[0, Math.PI, 0]}>
        <Box size={[7, 3.2, 5]} pos={[0, 1.6, 0]} color={PALETTE.cream} />
        <Box size={[8.2, 0.3, 6.2]} pos={[0, 3.35, 0.4]} color={PALETTE.forest} />
        <Windows cols={2} rows={1} w={1.6} h={1.4} gap={0.8} pos={[-1.2, 1.8, 2.54]} />
        <Box size={[1, 2.1, 0.12]} pos={[2.4, 1.05, 2.54]} color={PALETTE.gold} />
        <Box size={[2.2, 0.12, 1.1]} pos={[0, 0.8, 3.6]} color={PALETTE.wood} />
        <Box size={[0.9, 0.05, 0.6]} pos={[0, 0.9, 3.6]} color={PALETTE.navy} />
        <Box
          size={[0.9, 0.55, 0.05]}
          pos={[0, 1.2, 3.35]}
          rot={[-0.25, 0, 0]}
          color={PALETTE.navy}
          emissive="#2a8f86"
        />
      </group>
      {[
        [68.5, 8, PALETTE.gold],
        [72, 8.6, PALETTE.sage],
        [75.5, 8, PALETTE.glass],
      ].map(([x, z, c], i) => (
        <group key={i} position={[x as number, 0, z as number]} rotation={[0, Math.PI, 0]}>
          <Cyl r={0.07} h={1.8} seg={6} pos={[0, 0.9, 0]} color={PALETTE.wood} />
          <Box size={[1.4, 0.7, 0.1]} pos={[0, 1.7, 0]} color={c as string} />
        </group>
      ))}
      <group position={[67, 0, 9]}>
        <Cyl r={0.08} h={1.1} seg={6} pos={[0, 0.55, 0]} color={PALETTE.wood} />
        <Box size={[0.6, 0.5, 0.9]} pos={[0, 1.3, 0]} color={PALETTE.terracotta} />
      </group>
    </group>
  );
}
