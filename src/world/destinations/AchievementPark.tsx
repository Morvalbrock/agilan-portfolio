import { Ball, Box, Cyl, PALETTE } from '../parts';

function Trophy({ at }: { at: [number, number] }) {
  return (
    <group position={[at[0], 0, at[1]]}>
      <Cyl r={0.8} h={0.8} seg={10} pos={[0, 0.4, 0]} color={PALETTE.stone} />
      <Cyl r={0.12} h={0.7} seg={6} pos={[0, 1.15, 0]} color={PALETTE.gold} />
      <Cyl r={0.45} h={0.55} seg={10} pos={[0, 1.7, 0]} color={PALETTE.gold} emissive="#8a6420" />
      <Box size={[1.4, 0.9, 0.1]} pos={[0, 0.5, 0.82]} color={PALETTE.forest} noShadow />
    </group>
  );
}

const FLOWERS: [number, number, string][] = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2;
  const colors = [PALETTE.gold, PALETTE.terracotta, PALETTE.plum, PALETTE.paper];
  return [63 + Math.cos(a) * 4.2, -4 + Math.sin(a) * 4.2, colors[i % 4] as string];
});

/** Milestone garden: three trophy pedestals at the back and a flower ring around the checkpoint (63, -4). */
export function AchievementPark() {
  return (
    <group>
      <Trophy at={[59, -11]} />
      <Trophy at={[63, -13]} />
      <Trophy at={[67, -11]} />
      {FLOWERS.map(([x, z, c], i) => (
        <group key={i} position={[x, 0, z]}>
          <Cyl r={0.04} h={0.5} seg={4} pos={[0, 0.25, 0]} color={PALETTE.sage} noShadow />
          <Ball r={0.2} seg={6} pos={[0, 0.55, 0]} color={c} noShadow />
        </group>
      ))}
    </group>
  );
}
