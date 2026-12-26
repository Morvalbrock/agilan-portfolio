import type { Quality } from '../../types/world.types';
import { performanceConfig } from '../../config/performance.config';

export function Lighting({ quality }: { quality: Quality }) {
  const size = performanceConfig.shadowMapSize[quality];
  return (
    <>
      <hemisphereLight args={['#fff3dc', '#7a9a6a', 0.9]} />
      <directionalLight
        color="#ffe2b0"
        intensity={2.4}
        position={[20, 45, 30]}
        castShadow
        shadow-mapSize={[size, size]}
        shadow-bias={-0.0004}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={45}
        shadow-camera-bottom={-45}
        shadow-camera-near={1}
        shadow-camera-far={140}
        target-position={[35, 0, 0]}
      />
    </>
  );
}
