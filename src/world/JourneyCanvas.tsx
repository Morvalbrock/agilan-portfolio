import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Vector3, type Camera } from 'three';
import type { Box } from '../camera/cameraMath';
import {
  CAMERA_MAX_DISTANCE,
  CAMERA_MIN_DISTANCE,
  CameraDirector,
  INTRO_MAX_DISTANCE,
} from '../camera/CameraDirector';
import { FollowOrbit } from '../camera/FollowOrbit';
import { Character } from '../character/Character';
import type { DrivenPose } from '../character/CharacterController';
import type { MoveInput } from '../character/character.types';
import { ClickToMove } from '../controls/ClickToMove';
import type { ClickTravel } from '../controls/ClickTravel';
import { cameraRelative } from '../controls/inputMath';
import { detectQuality, performanceConfig } from '../config/performance.config';
import { useReducedMotion } from '../hooks/useReducedMotion';
import type { Journey } from '../journey/Journey';
import type { ScrollMap } from '../journey/ScrollMap';
import { GuidedFollower } from '../journey/GuidedFollower';
import { ProximityTracker } from '../journey/ProximityTracker';
import { livePosition, useCharacterStore } from '../stores/useCharacterStore';
import { useJourneyStore } from '../stores/useJourneyStore';
import { LANDMARK_COLLIDERS, LANDMARK_ORIGINS } from './landmarks';
import { buildWorldLayout } from './worldLayout';
import { START_YAW, WorldScene } from './WorldScene';
import type { Collider, Quality } from '../types/world.types';

const IDLE: MoveInput = { x: 0, z: 0, run: false };
/** Guided: a chapter is "active" within this arc distance of its checkpoint, and stays until beyond the exit. */
const ACTIVE_ENTER = 2.5;
const ACTIVE_EXIT = 4.5;
/** Free: a destination can be interacted with within this ground distance. */
const NEAR_ENTER = 6;
const NEAR_EXIT = 8;
const PROGRESS_PUBLISH_MS = 100;

export interface JourneyInputs {
  journey: Journey;
  /** Page scroll to journey progress, with a dwell band at each chapter. */
  scrollMap: ScrollMap;
  /** Page scroll progress 0..1 (guided mode). */
  scroll: RefObject<number>;
  keyboard: RefObject<MoveInput>;
  joystick: RefObject<MoveInput>;
  travel: ClickTravel;
}

function JourneyWorld({ quality, inputs }: { quality: Quality; inputs: JourneyInputs }) {
  const { journey, scrollMap, scroll, keyboard, joystick, travel } = inputs;
  const layout = useMemo(() => buildWorldLayout(quality), [quality]);
  const follower = useMemo(() => new GuidedFollower(journey), [journey]);
  const active = useRef(new ProximityTracker(ACTIVE_ENTER, ACTIVE_EXIT));
  const near = useRef(new ProximityTracker(NEAR_ENTER, NEAR_EXIT));
  const input = useRef<MoveInput>(IDLE);
  const lastMode = useRef(useJourneyStore.getState().mode);
  // Seeded from the store so a request made before this scene mounted is never replayed.
  const lastTeleport = useRef(useCharacterStore.getState().teleportRequest?.nonce ?? 0);
  const lastPublish = useRef(0);
  const forward = useRef(new Vector3());
  const camera = useThree((s) => s.camera);
  const mode = useJourneyStore((s) => s.mode);
  const cameraMode = useJourneyStore((s) => s.cameraMode);
  const reduced = useReducedMotion();
  // Reduced motion: no intro, and every camera move is a cut.
  const director = useMemo(
    () =>
      new CameraDirector(
        LANDMARK_COLLIDERS.filter((c): c is Collider & Box => c.kind === 'aabb'),
        reduced,
        useJourneyStore.getState().introDone,
      ),
    [reduced],
  );
  useEffect(() => {
    if (reduced) useJourneyStore.getState().setIntroDone();
  }, [reduced]);

  const onCameraFrame = useCallback(
    ({ dt, target, camera: cam }: { dt: number; target: Vector3; camera: Camera }) => {
      const st = useJourneyStore.getState();
      if (st.introSkipped) director.skipIntro();
      const ch = st.panelChapter ?? st.dialogueChapter;
      const origin = ch ? LANDMARK_ORIGINS[ch] : null;
      const m = director.update({
        dt,
        target,
        camera: cam,
        player: livePosition,
        focus: origin ? { x: origin[0], z: origin[1] } : null,
      });
      if (m !== st.cameraMode) st.setCameraMode(m);
      if (director.introDone && !st.introDone) st.setIntroDone();
    },
    [director],
  );

  // While dialogue or a panel is up, a standing avatar turns to face the camera.
  const faceTarget = useCallback(() => {
    const s = useJourneyStore.getState();
    return s.dialogueChapter || s.panelChapter
      ? { x: camera.position.x, z: camera.position.z }
      : null;
  }, [camera]);

  // Input ownership. Runs before the controller (priority -1). In free mode a manual key/stick always
  // beats click-travel (and cancels it); in guided mode scroll owns the avatar and input is ignored.
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { mode, setNearChapter, setActiveChapter } = useJourneyStore.getState();
    if (mode !== lastMode.current) {
      lastMode.current = mode;
      active.current.reset();
      near.current.reset();
      travel.cancel();
    }
    if (mode !== 'free') {
      input.current = IDLE;
      return;
    }
    const k = keyboard.current;
    const j = joystick.current;
    const manual = k.x || k.z ? k : j.x || j.z ? j : null;
    if (manual) {
      travel.cancel();
      camera.getWorldDirection(forward.current);
      input.current = cameraRelative(manual, forward.current.x, forward.current.z);
    } else if (travel.active) {
      input.current = travel.update(dt, livePosition.x, livePosition.z);
    } else {
      input.current = IDLE;
    }
    const d = journey.checkpoints.map((c) =>
      Math.hypot(c.position.x - livePosition.x, c.position.z - livePosition.z),
    );
    const i = near.current.update(d);
    const id = i < 0 ? null : (journey.checkpoints[i]?.id ?? null);
    if (id !== useJourneyStore.getState().nearChapter) setNearChapter(id);
    if (useJourneyStore.getState().activeChapter !== null) setActiveChapter(null);
  }, -1);

  // Guided driver, called by the controller each frame.
  const driver = useCallback(
    (dt: number, pos: { x: number; z: number }): DrivenPose | null => {
      const st = useJourneyStore.getState();
      const tp = useCharacterStore.getState().teleportRequest;
      if (tp && tp.nonce !== lastTeleport.current) {
        lastTeleport.current = tp.nonce;
        follower.disengage(); // placed instantly: re-engage from the new spot
        active.current.reset();
      }
      if (st.mode !== 'guided') {
        follower.disengage();
        return null;
      }
      const pose = follower.update(dt, scrollMap.progressFromScroll(scroll.current), pos);
      const arc = journey.checkpointProgress.map(
        (p) => Math.abs(p - pose.progress) * journey.length,
      );
      const i = active.current.update(arc);
      const id = i < 0 ? null : (journey.checkpoints[i]?.id ?? null);
      if (id !== st.activeChapter) st.setActiveChapter(id);
      const now = performance.now();
      if (now - lastPublish.current > PROGRESS_PUBLISH_MS) {
        lastPublish.current = now;
        st.setProgress(pose.progress);
      }
      return pose;
    },
    [follower, journey, scrollMap, scroll],
  );

  return (
    <>
      <WorldScene quality={quality} layout={layout}>
        <Character
          player
          input={input}
          driver={driver}
          faceTarget={faceTarget}
          collision={layout.collision}
          position={[0, 0]}
          yaw={START_YAW}
        />
      </WorldScene>
      <ClickToMove travel={travel} collision={layout.collision} />
      <FollowOrbit
        target={[0, 1, 0]}
        minDistance={CAMERA_MIN_DISTANCE}
        maxDistance={cameraMode === 'intro' ? INTRO_MAX_DISTANCE : CAMERA_MAX_DISTANCE}
        enabled={mode === 'free' && cameraMode === 'follow'}
        onFrame={onCameraFrame}
      />
    </>
  );
}

/** The 3D world with the player wired to scroll (guided) and to keyboard / stick / click (free). */
export default function JourneyCanvas({ inputs }: { inputs: JourneyInputs }) {
  const quality = useMemo(() => detectQuality(), []);
  // Adaptive pixel ratio: render at 1x while the frame rate is poor, and go back up when it recovers.
  const [lowDpr, setLowDpr] = useState(false);
  return (
    <Canvas
      shadows
      dpr={lowDpr ? 1 : [1, performanceConfig.maxDpr[quality]]}
      camera={{ position: [-9, 8, 9], fov: 45, near: 0.5, far: 400 }}
      gl={{ antialias: quality === 'high', powerPreference: 'high-performance' }}
    >
      {/* Fixed thresholds (not drei's refresh-rate guess) so a display capped at 30 Hz keeps full sharpness. */}
      <PerformanceMonitor
        bounds={() => [26, 50]}
        flipflops={3}
        onDecline={() => setLowDpr(true)}
        onIncline={() => setLowDpr(false)}
        onFallback={() => setLowDpr(true)}
      />
      <JourneyWorld quality={quality} inputs={inputs} />
    </Canvas>
  );
}
