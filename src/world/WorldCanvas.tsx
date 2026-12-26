import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useMemo } from 'react';
import { detectQuality, performanceConfig } from '../config/performance.config';
import { WorldScene } from './WorldScene';

/**
 * Interim camera: a bounded orbit view so the world can be inspected. The guided follow/cinematic
 * cameras replace this in Phase 8.
 */
export default function WorldCanvas() {
  const quality = useMemo(() => detectQuality(), []);
  return (
    <Canvas
      shadows
      dpr={[1, performanceConfig.maxDpr[quality]]}
      camera={{ position: [36, 62, 72], fov: 40, near: 0.5, far: 400 }}
      gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
      aria-label="Interactive 3D miniature world"
      role="img"
    >
      <WorldScene quality={quality} />
      <OrbitControls
        makeDefault
        target={[36, 0, 0]}
        enablePan={false}
        minDistance={20}
        maxDistance={130}
        maxPolarAngle={Math.PI / 2.2}
      />
    </Canvas>
  );
}
