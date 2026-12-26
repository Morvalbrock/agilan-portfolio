import { useMemo, useRef, type ComponentRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Character } from '../character/Character';
import { GESTURES, type Gesture } from '../character/character.types';
import { useKeyboardInput } from '../hooks/useKeyboard';
import { useCharacterStore } from '../stores/useCharacterStore';
import { CollisionManager } from '../world/physics/CollisionManager';
import { Box, Cyl, PALETTE } from '../world/parts';
import type { Bounds, Collider } from '../types/world.types';

const STAGE_BOUNDS: Bounds = { minX: -12, maxX: 12, minZ: -12, maxZ: 12 };
const COLLIDERS: Collider[] = [
  { kind: 'aabb', cx: 3, cz: -1, hw: 1, hd: 1 },
  { kind: 'circle', cx: -3, cz: -2, r: 0.6 },
];
const START: [number, number] = [0, -1];

/** Camera orbit target glides after the character; the orbit offset is preserved. */
function FollowTarget() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useFrame(({ camera }, dt) => {
    const c = controls.current;
    if (!c) return;
    const { x, z } = useCharacterStore.getState();
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.05));
    const dx = (x - c.target.x) * k;
    const dz = (z - c.target.z) * k;
    c.target.x += dx;
    c.target.z += dz;
    camera.position.x += dx;
    camera.position.z += dz;
    c.update();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={[0, 1, -1]}
      enablePan={false}
      minDistance={2.5}
      maxDistance={14}
      maxPolarAngle={Math.PI / 2.05}
    />
  );
}

function Seat() {
  const sitting = useCharacterStore((s) => s.state === 'sit');
  const x = useCharacterStore((s) => s.x);
  const z = useCharacterStore((s) => s.z);
  if (!sitting) return null;
  return (
    <group position={[x, 0, z]}>
      <Cyl r={0.32} h={0.47} seg={12} pos={[0, 0.235, 0]} color={PALETTE.wood} />
      <Box size={[0.5, 0.03, 0.34]} pos={[0, 0.62, 0.4]} color={PALETTE.navy} />
      <Box size={[0.5, 0.34, 0.03]} pos={[0, 0.78, 0.25]} rot={[-0.2, 0, 0]} color={PALETTE.navy} />
    </group>
  );
}

function Stage({ input }: { input: ReturnType<typeof useKeyboardInput> }) {
  const collision = useMemo(() => new CollisionManager(COLLIDERS), []);
  return (
    <>
      <color attach="background" args={['#cfe3dc']} />
      <hemisphereLight args={['#fff3dc', '#7a9a6a', 1]} />
      <directionalLight
        color="#ffe2b0"
        intensity={2.4}
        position={[6, 10, 8]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 24]} />
        <meshStandardMaterial color="#86a983" roughness={1} />
      </mesh>
      <Box size={[2, 1.5, 2]} pos={[3, 0.75, -1]} color={PALETTE.cream} />
      <Cyl r={0.6} h={1.8} seg={10} pos={[-3, 0.9, -2]} color={PALETTE.stone} />
      <Character
        player
        input={input}
        collision={collision}
        bounds={STAGE_BOUNDS}
        position={START}
      />
      <Seat />
      <FollowTarget />
    </>
  );
}

const LABEL: Record<Gesture | 'stand', string> = {
  wave: 'Wave',
  talk: 'Talk',
  sit: 'Sit',
  celebrate: 'Celebrate',
  stand: 'Stand / Idle',
};

/**
 * Inspection stage for the avatar (reachable at #character-preview, not linked from the page): play each
 * gesture with real buttons, or walk with WASD/arrows (Shift to run) around an obstacle course.
 */
export default function CharacterPreview() {
  const box = useRef<HTMLDivElement>(null);
  const input = useKeyboardInput(box);
  const { state, x, z, speed } = useCharacterStore();
  const request = useCharacterStore((s) => s.requestGesture);

  return (
    <main className="fixed inset-0 flex flex-col bg-cream">
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper p-2">
        <a
          href="#top"
          className="inline-flex min-h-11 items-center rounded-full border-2 border-forest px-4 text-forest"
        >
          Traditional Portfolio
        </a>
        {([...GESTURES, 'stand'] as const).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => request(g)}
            className="min-h-11 rounded-full bg-forest px-4 text-cream"
          >
            {LABEL[g]}
          </button>
        ))}
        <dl className="ml-auto flex gap-4 text-sm" aria-live="off">
          <div>
            <dt className="inline text-muted">State </dt>
            <dd className="inline font-semibold" data-testid="state">
              {state}
            </dd>
          </div>
          <div>
            <dt className="inline text-muted">Position </dt>
            <dd
              className="inline font-mono"
              data-testid="position"
              data-x={x.toFixed(2)}
              data-z={z.toFixed(2)}
            >
              {x.toFixed(1)}, {z.toFixed(1)}
            </dd>
          </div>
          <div>
            <dt className="inline text-muted">Speed </dt>
            <dd className="inline font-mono" data-testid="speed">
              {speed.toFixed(1)}
            </dd>
          </div>
        </dl>
      </div>
      <p className="bg-paper px-3 pb-2 text-sm text-muted">
        Click the scene, then use WASD or arrow keys to walk (hold Shift to run). The grey pillar
        and cream block are solid.
      </p>
      <div
        ref={box}
        tabIndex={0}
        role="application"
        aria-label="Character stage. Use WASD or arrow keys to walk, Shift to run."
        className="relative min-h-0 flex-1 outline-offset-[-4px]"
      >
        <Canvas shadows dpr={[1, 1.5]} camera={{ position: [0, 2.2, 5.5], fov: 45 }}>
          <Stage input={input} />
        </Canvas>
      </div>
    </main>
  );
}
