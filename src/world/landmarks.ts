import type { ChapterId, Collider } from '../types/world.types';

/** World-space [x, z] origin of each landmark group. Buildings sit beside the path, never on it. */
export const LANDMARK_ORIGINS: Record<ChapterId, readonly [number, number]> = {
  welcome: [-5, 8],
  education: [10, -17],
  career: [25, -15],
  skills: [30, 15],
  projects: [41, -2],
  innovation: [52, -19],
  achievements: [63, -12],
  contact: [72, 13],
};

const box = (cx: number, cz: number, hw: number, hd: number): Collider => ({
  kind: 'aabb',
  cx,
  cz,
  hw,
  hd,
});
const circ = (cx: number, cz: number, r: number): Collider => ({ kind: 'circle', cx, cz, r });

/** Solid footprints, in world space; must match the meshes in world/destinations. */
export const LANDMARK_COLLIDERS: readonly Collider[] = [
  // Welcome Home: house + garden shed
  box(-5, 8, 3.2, 2.7),
  box(-11, 6, 1, 1),
  // Education Street: college + school annex
  box(10, -17, 6.2, 3.2),
  box(19, -16, 2.7, 2.7),
  // Career Avenue: two office blocks
  box(22, -15, 3.2, 3.2),
  box(29, -15, 3.7, 3.2),
  // Skills Laboratory
  box(30, 15, 5.2, 3.7),
  // Project City: three displays
  box(35, -9, 2.2, 2.2),
  box(44, -11, 2.2, 2.2),
  box(41, 8, 2.7, 2.2),
  // AI Innovation Hub + robot pads
  box(52, -19, 5.2, 4.2),
  circ(47, -13, 0.8),
  circ(57, -13, 0.8),
  // Achievement Park: trophy boards
  circ(59, -11, 0.9),
  circ(63, -13, 0.9),
  circ(67, -11, 0.9),
  // Contact Station + mailbox
  box(72, 13, 3.7, 2.7),
  circ(67, 9, 0.6),
];
