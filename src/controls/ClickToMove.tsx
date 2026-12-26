import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Plane, Vector2, Vector3 } from 'three';
import type { ClickTravel } from './ClickTravel';
import type { CollisionManager } from '../world/physics/CollisionManager';
import { clampToBounds } from '../world/physics/WorldBoundaries';
import { BODY_RADIUS } from '../utils/movement';
import { useJourneyStore } from '../stores/useJourneyStore';

const MAX_DRAG_PX = 6;
const MAX_CLICK_MS = 500;

/**
 * Click or tap the ground in free mode to walk there. Drags (orbiting the camera) are ignored, and clicks on
 * solid objects are rejected. The walk is steering input, so collision still applies.
 */
export function ClickToMove({
  travel,
  collision,
}: {
  travel: ClickTravel;
  collision: CollisionManager;
}) {
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const raycaster = useThree((s) => s.raycaster);

  useEffect(() => {
    const el = gl.domElement;
    const ground = new Plane(new Vector3(0, 1, 0), 0);
    const hit = new Vector3();
    const ndc = new Vector2();
    let down: { x: number; y: number; t: number } | null = null;

    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || useJourneyStore.getState().mode !== 'free') return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > MAX_DRAG_PX) return;
      if (performance.now() - d.t > MAX_CLICK_MS) return;
      const r = el.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(ground, hit)) return;
      const p = clampToBounds(hit.x, hit.z, BODY_RADIUS);
      if (collision.overlaps(p.x, p.z, BODY_RADIUS)) return;
      travel.start([p]);
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
    };
  }, [gl, camera, raycaster, travel, collision]);

  return null;
}
