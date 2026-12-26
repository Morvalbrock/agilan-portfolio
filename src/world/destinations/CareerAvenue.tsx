import { Box, Cyl, PALETTE, Windows } from '../parts';

/** Two office blocks at (22, -15) and (29, -15). */
export function CareerAvenue() {
  return (
    <group>
      <group position={[22, 0, -15]}>
        <Box size={[6, 9, 6]} pos={[0, 4.5, 0]} color={PALETTE.navy} />
        <Windows
          cols={3}
          rows={5}
          w={1.1}
          h={1}
          gap={0.45}
          pos={[0, 4.6, 3.04]}
          emissive="#2a6f7a"
        />
        <Box size={[6.4, 0.3, 6.4]} pos={[0, 9.1, 0]} color={PALETTE.stone} />
        <Cyl r={0.06} h={2.2} seg={5} pos={[1.5, 10.3, 0]} color={PALETTE.stone} noShadow />
      </group>
      <group position={[29, 0, -15]}>
        <Box size={[7, 6.5, 6]} pos={[0, 3.25, 0]} color="#31485a" />
        <Windows cols={4} rows={3} w={1} h={1} gap={0.5} pos={[0, 3.4, 3.04]} emissive="#2a6f7a" />
        <Box size={[7.4, 0.3, 6.4]} pos={[0, 6.6, 0]} color={PALETTE.stone} />
        <Box size={[2, 0.9, 2]} pos={[2, 7.2, 0]} color={PALETTE.forest} />
      </group>
      <Box size={[2.4, 0.3, 1.6]} pos={[25.5, 0.15, -11.6]} color={PALETTE.stone} />
      <Box size={[1.4, 2.2, 0.15]} pos={[25.5, 1.6, -11]} color={PALETTE.gold} noShadow />
    </group>
  );
}
