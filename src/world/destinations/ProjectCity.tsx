import { Box, Cone, Cyl, PALETTE, Windows } from '../parts';

function Display({
  at,
  color,
  roof,
  h = 4,
  facing = 0,
}: {
  at: [number, number];
  color: string;
  roof: string;
  h?: number;
  facing?: number;
}) {
  return (
    <group position={[at[0], 0, at[1]]} rotation={[0, facing, 0]}>
      <Box size={[4, h, 4]} pos={[0, h / 2, 0]} color={color} />
      <Box size={[4.4, 0.3, 4.4]} pos={[0, h + 0.15, 0]} color={roof} />
      <Windows
        cols={2}
        rows={Math.max(1, Math.floor(h / 2) - 1)}
        w={1}
        h={0.9}
        gap={0.5}
        pos={[0, h / 2, 2.04]}
        emissive="#2a6f7a"
      />
      <Box size={[3, 1.6, 0.15]} pos={[0, h + 1.4, 1.2]} color={PALETTE.navy} emissive="#2a8f86" />
    </group>
  );
}

/** Three project display buildings plus a plaza at the checkpoint (42, 0). */
export function ProjectCity() {
  return (
    <group>
      <Display at={[35, -9]} color={PALETTE.cream} roof={PALETTE.sage} h={4} />
      <Display at={[44, -11]} color="#efe6cf" roof={PALETTE.gold} h={5.5} />
      <Display
        at={[41, 8]}
        color={PALETTE.paper}
        roof={PALETTE.terracotta}
        h={4.5}
        facing={Math.PI}
      />
      <Cyl r={3.4} h={0.1} seg={24} pos={[42, 0.06, 0]} color={PALETTE.stone} noShadow />
      <Cyl r={0.4} h={0.9} seg={10} pos={[42, 0.5, 0]} color={PALETTE.stone} />
      <Cone
        r={0.35}
        h={0.9}
        seg={8}
        pos={[42, 1.4, 0]}
        color={PALETTE.gold}
        emissive={PALETTE.gold}
      />
    </group>
  );
}
