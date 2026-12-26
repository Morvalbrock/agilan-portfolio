import type { ReactNode, Ref } from 'react';
import type { Mesh } from 'three';

type V3 = [number, number, number];

export const PALETTE = {
  cream: '#f5f1e8',
  paper: '#fbf8f1',
  sage: '#8ba888',
  forest: '#203c36',
  gold: '#e9b872',
  navy: '#18252f',
  stone: '#cfc8b6',
  wood: '#8a6a4a',
  glass: '#7fb3c4',
  screen: '#52c7b8',
  terracotta: '#c4785a',
  plum: '#7a5c8a',
} as const;

interface Base {
  pos?: V3;
  rot?: V3;
  color: string;
  emissive?: string;
  /** Skip shadow casting for tiny decorative parts. */
  noShadow?: boolean;
  /** Access to the mesh, for parts that are animated. */
  meshRef?: Ref<Mesh>;
}

function Mat({ color, emissive }: { color: string; emissive?: string }) {
  return (
    <meshStandardMaterial
      color={color}
      flatShading
      roughness={0.9}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissive ? 0.9 : 0}
    />
  );
}

function Wrap({
  pos,
  rot,
  noShadow,
  meshRef,
  children,
}: Pick<Base, 'pos' | 'rot' | 'noShadow' | 'meshRef'> & { children: ReactNode }) {
  return (
    <mesh ref={meshRef} position={pos} rotation={rot} castShadow={!noShadow} receiveShadow>
      {children}
    </mesh>
  );
}

export function Box({ size, ...b }: Base & { size: V3 }) {
  return (
    <Wrap {...b}>
      <boxGeometry args={size} />
      <Mat color={b.color} emissive={b.emissive} />
    </Wrap>
  );
}

export function Cyl({ r, h, seg = 10, ...b }: Base & { r: number; h: number; seg?: number }) {
  return (
    <Wrap {...b}>
      <cylinderGeometry args={[r, r, h, seg]} />
      <Mat color={b.color} emissive={b.emissive} />
    </Wrap>
  );
}

export function Cone({ r, h, seg = 8, ...b }: Base & { r: number; h: number; seg?: number }) {
  return (
    <Wrap {...b}>
      <coneGeometry args={[r, h, seg]} />
      <Mat color={b.color} emissive={b.emissive} />
    </Wrap>
  );
}

export function Ball({ r, seg = 10, ...b }: Base & { r: number; seg?: number }) {
  return (
    <Wrap {...b}>
      <sphereGeometry args={[r, seg, Math.max(6, seg - 2)]} />
      <Mat color={b.color} emissive={b.emissive} />
    </Wrap>
  );
}

/** A grid of lit window panes on one wall; local +z face. */
export function Windows({
  cols,
  rows,
  w,
  h,
  gap,
  pos,
  color = PALETTE.glass,
  emissive,
}: {
  cols: number;
  rows: number;
  w: number;
  h: number;
  gap: number;
  pos: V3;
  color?: string;
  emissive?: string;
}) {
  const items: ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      items.push(
        <Box
          key={`${c}-${r}`}
          size={[w, h, 0.08]}
          pos={[(c - (cols - 1) / 2) * (w + gap), (r - (rows - 1) / 2) * (h + gap), 0]}
          color={color}
          emissive={emissive}
          noShadow
        />,
      );
    }
  }
  return <group position={pos}>{items}</group>;
}
