import { useRef, type ComponentRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { Camera, Vector3 } from 'three';
import { livePosition } from '../stores/useCharacterStore';

interface Props {
  target: [number, number, number];
  minDistance: number;
  maxDistance: number;
  /** When false the user cannot orbit (the target still follows the player). */
  enabled?: boolean;
  /** Runs each frame after the follow step and before the controls update; may move target and camera. */
  onFrame?: (f: { dt: number; target: Vector3; camera: Camera }) => void;
}

/**
 * Interim camera: the orbit centre glides after the player while the user keeps control of the angle and
 * zoom. Frame-rate independent. Replaced by the cinematic/follow/focus cameras in Phase 8.
 * Mount it after the Character so it reads this frame's position.
 */
export function FollowOrbit({ target, minDistance, maxDistance, enabled = true, onFrame }: Props) {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  useFrame(({ camera }, dt) => {
    const c = controls.current;
    if (!c) return;
    // OrbitControls sets touch-action: none on the element it listens to (R3F's wrapper, not the canvas), and
    // drei connects it after mount, so a one-off effect loses that race. While orbiting is off, keep vertical
    // panning with the page; one string comparison per frame also survives any later reconnect.
    const touch = enabled ? 'none' : 'pan-y';
    if (c.domElement && c.domElement.style.touchAction !== touch) {
      c.domElement.style.touchAction = touch;
    }
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.05));
    const dx = (livePosition.x - c.target.x) * k;
    const dz = (livePosition.z - c.target.z) * k;
    c.target.x += dx;
    c.target.z += dz;
    camera.position.x += dx;
    camera.position.z += dz;
    onFrame?.({ dt: Math.min(dt, 0.05), target: c.target, camera });
    c.update();
  });
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={enabled}
      target={target}
      enablePan={false}
      minDistance={minDistance}
      maxDistance={maxDistance}
      maxPolarAngle={Math.PI / 2.05}
    />
  );
}
