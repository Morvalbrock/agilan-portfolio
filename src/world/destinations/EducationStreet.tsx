import { Box, Cone, Cyl, PALETTE, Windows } from '../parts';

/** College at (10, -17) and school annex at (19, -16), fronts toward +z (the path). */
export function EducationStreet() {
  return (
    <group>
      <group position={[10, 0, -17]}>
        <Box size={[12, 4.4, 6]} pos={[0, 2.2, 0]} color={PALETTE.cream} />
        <Box size={[13, 0.4, 6.6]} pos={[0, 4.6, 0]} color={PALETTE.forest} />
        {[-3.6, -1.2, 1.2, 3.6].map((x) => (
          <Cyl key={x} r={0.3} h={4} seg={8} pos={[x, 2, 3.4]} color={PALETTE.paper} />
        ))}
        <Box size={[9, 0.3, 1.4]} pos={[0, 0.15, 3.7]} color={PALETTE.stone} />
        <Windows cols={4} rows={1} w={1.1} h={1.5} gap={0.9} pos={[0, 2.4, 3.04]} />
        {/* Clock tower */}
        <Box size={[1.6, 3, 1.6]} pos={[0, 7, -0.5]} color={PALETTE.cream} />
        <Cone
          r={1.3}
          h={1.4}
          seg={4}
          pos={[0, 9.2, -0.5]}
          rot={[0, Math.PI / 4, 0]}
          color={PALETTE.forest}
        />
        <Cyl
          r={0.55}
          h={0.1}
          seg={16}
          pos={[0, 7.2, 0.35]}
          rot={[Math.PI / 2, 0, 0]}
          color={PALETTE.gold}
          emissive={PALETTE.gold}
        />
      </group>
      <group position={[19, 0, -16]}>
        <Box size={[5, 3, 5]} pos={[0, 1.5, 0]} color="#efe6cf" />
        <Cone
          r={4}
          h={1.8}
          seg={4}
          pos={[0, 3.9, 0]}
          rot={[0, Math.PI / 4, 0]}
          color={PALETTE.sage}
        />
        <Windows cols={2} rows={1} w={1} h={1.2} gap={0.8} pos={[0, 1.7, 2.54]} />
      </group>
      {/* Flagpole */}
      <Cyl r={0.06} h={5} seg={6} pos={[16, 2.5, -12.5]} color={PALETTE.stone} noShadow />
      <Box size={[1.2, 0.7, 0.04]} pos={[16.65, 4.6, -12.5]} color={PALETTE.gold} noShadow />
    </group>
  );
}
