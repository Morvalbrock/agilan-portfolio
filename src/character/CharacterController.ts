import { useEffect, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { Quaternion, Vector3, type Group } from 'three';
import type { Bounds } from '../types/world.types';
import type { CollisionManager } from '../world/physics/CollisionManager';
import { clampToBounds } from '../world/physics/WorldBoundaries';
import { livePosition, useCharacterStore } from '../stores/useCharacterStore';
import {
  BODY_RADIUS,
  TURN_RATE,
  normaliseInput,
  stepVelocity,
  wrapAngle,
  yawFromDirection,
} from '../utils/movement';
import { CharacterStateMachine } from './CharacterStateMachine';
import type { CharacterModelHandle, Gesture, MoveInput } from './character.types';

const IDLE_INPUT: MoveInput = { x: 0, z: 0, run: false };
const UP = new Vector3(0, 1, 0);
const FORWARD = new Vector3(0, 0, 1);
const SNAPSHOT_INTERVAL_MS = 100;

/** Where a driver wants the character this frame (and which way it should face). */
export interface DrivenPose {
  x: number;
  z: number;
  yaw: number;
}

export interface ControllerOptions {
  group: RefObject<Group | null>;
  model: RefObject<CharacterModelHandle | null>;
  /** Live input; omit for a character that only plays gestures. */
  input?: RefObject<MoveInput>;
  collision?: CollisionManager;
  bounds?: Bounds | null;
  start: { x: number; z: number; yaw: number };
  /** Point to face while standing still (e.g. the camera during dialogue); null for no preference. */
  faceTarget?: () => { x: number; z: number } | null;
  initialGesture?: Gesture;
  /**
   * Optional external driver (guided mode). Returning a pose replaces input-driven movement for that frame;
   * returning null hands control back to input. Collision and bounds still apply to a driven pose.
   */
  driver?: (dt: number, pos: { x: number; z: number }) => DrivenPose | null;
  /** The player publishes snapshots to the store and obeys gesture requests from it. */
  player?: boolean;
}

/**
 * Per-frame update, in the order the architecture specifies:
 * input -> movement proposal -> collision/bounds -> position/rotation -> animation state -> model -> UI snapshot.
 * All motion uses delta time (clamped so a backgrounded tab cannot teleport the character).
 */
export function useCharacterController(opts: ControllerOptions) {
  const machine = useRef(new CharacterStateMachine());
  const vel = useRef({ x: 0, z: 0 });
  const pos = useRef({ x: opts.start.x, z: opts.start.z });
  // Seeded from the store (which outlives this scene) so earlier requests are not replayed on mount.
  const lastNonce = useRef(useCharacterStore.getState().gestureRequest?.nonce ?? 0);
  const lastTeleport = useRef(useCharacterStore.getState().teleportRequest?.nonce ?? 0);
  const lastSnapshot = useRef(0);
  const target = useRef(new Quaternion());
  const fwd = useRef(new Vector3());

  useEffect(() => {
    const g = opts.group.current;
    if (!g) return;
    g.position.set(opts.start.x, 0, opts.start.z);
    g.quaternion.setFromAxisAngle(UP, opts.start.yaw);
    // Publish the true start immediately so UI never shows the store's defaults.
    if (opts.player) {
      useCharacterStore.getState().setSnapshot({
        x: opts.start.x,
        z: opts.start.z,
        speed: 0,
        state: 'idle',
        yaw: opts.start.yaw,
      });
      livePosition.x = opts.start.x;
      livePosition.z = opts.start.z;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- start pose is applied once on mount
  }, []);

  useEffect(() => {
    if (opts.initialGesture) machine.current.requestGesture(opts.initialGesture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((_, rawDt) => {
    const group = opts.group.current;
    if (!group) return;
    const dt = Math.min(rawDt, 0.05);
    if (dt <= 0) return;

    if (opts.player) {
      const req = useCharacterStore.getState().gestureRequest;
      if (req && req.nonce !== lastNonce.current) {
        lastNonce.current = req.nonce;
        if (req.gesture === 'stand') machine.current.clearGesture();
        else machine.current.requestGesture(req.gesture);
      }
    }

    if (opts.player) {
      const tp = useCharacterStore.getState().teleportRequest;
      if (tp && tp.nonce !== lastTeleport.current) {
        lastTeleport.current = tp.nonce;
        pos.current.x = tp.x;
        pos.current.z = tp.z;
        vel.current = { x: 0, z: 0 };
        group.position.set(tp.x, 0, tp.z);
        group.quaternion.setFromAxisAngle(UP, tp.yaw);
        machine.current.clearGesture();
      }
    }

    // 1. input, or an external driver (guided mode)
    const driven = opts.driver?.(dt, pos.current) ?? null;
    const inp = driven ? IDLE_INPUT : (opts.input?.current ?? IDLE_INPUT);
    const wish = normaliseInput(inp.x, inp.z);
    const hasInput = wish.x !== 0 || wish.z !== 0;

    // 2. movement proposal
    let proposedX: number;
    let proposedZ: number;
    if (driven) {
      proposedX = driven.x;
      proposedZ = driven.z;
    } else {
      vel.current = stepVelocity(vel.current, wish, inp.run, dt);
      proposedX = pos.current.x + vel.current.x * dt;
      proposedZ = pos.current.z + vel.current.z * dt;
    }

    // 3. collision and bounds
    let nx = proposedX;
    let nz = proposedZ;
    if (opts.collision) {
      const r = opts.collision.resolve(nx, nz, BODY_RADIUS);
      nx = r.x;
      nz = r.z;
    }
    if (opts.bounds !== null) {
      const c = clampToBounds(nx, nz, BODY_RADIUS, opts.bounds);
      nx = c.x;
      nz = c.z;
    }
    // Speed is what actually happened, so pushing into a wall slows the stride instead of moonwalking.
    const speed = Math.hypot(nx - pos.current.x, nz - pos.current.z) / dt;
    // Hand over real velocity so switching from driven to free movement continues smoothly.
    if (driven) vel.current = { x: (nx - pos.current.x) / dt, z: (nz - pos.current.z) / dt };
    pos.current.x = nx;
    pos.current.z = nz;
    group.position.set(nx, 0, nz);
    if (opts.player) {
      livePosition.x = nx;
      livePosition.z = nz;
    }

    // 4. rotation: face where the player is trying to go (even if blocked), else the requested yaw
    let targetYaw: number | null = null;
    const face = opts.faceTarget?.() ?? null;
    if (face && !hasInput && speed < 0.15) targetYaw = yawFromDirection(face.x - nx, face.z - nz);
    else if (driven) targetYaw = driven.yaw;
    else if (hasInput) targetYaw = yawFromDirection(wish.x, wish.z);
    let turning = false;
    if (targetYaw !== null) {
      target.current.setFromAxisAngle(UP, targetYaw);
      group.quaternion.slerp(target.current, 1 - Math.exp(-TURN_RATE * dt));
      fwd.current.copy(FORWARD).applyQuaternion(group.quaternion);
      const err = wrapAngle(targetYaw - Math.atan2(fwd.current.x, fwd.current.z));
      turning = !hasInput && Math.abs(err) > 0.15;
    }

    // 5-6. animation state and model
    const state = machine.current.update(dt, speed, turning);
    opts.model.current?.update(dt, state, speed);

    // 7. throttled UI snapshot
    if (opts.player) {
      const now = performance.now();
      if (now - lastSnapshot.current > SNAPSHOT_INTERVAL_MS) {
        lastSnapshot.current = now;
        fwd.current.copy(FORWARD).applyQuaternion(group.quaternion);
        const yaw = Math.atan2(fwd.current.x, fwd.current.z);
        useCharacterStore.getState().setSnapshot({ x: nx, z: nz, speed, state, yaw });
      }
    }
  });
}
