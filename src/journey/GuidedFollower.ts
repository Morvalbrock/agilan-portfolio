import { clamp01, type Journey } from './Journey';
import { damp, wrapAngle } from '../utils/movement';

/** Fastest the avatar may travel along the path, so jumping to a far chapter is a visible run, not a teleport. */
export const GUIDED_MAX_SPEED = 7;
/** How quickly smoothed progress chases the scroll target (1/seconds). */
const PROGRESS_RATE = 5;
/** Speed at which an off-path avatar closes the gap to the path when guided mode takes over. */
const REJOIN_SPEED = 4;
/** Below this speed (units/s) the travel direction is not updated, so standing still keeps its facing. */
const MOVING_EPS = 0.05;
const SNAP_EPS = 4e-4;

export interface GuidedPose {
  x: number;
  z: number;
  yaw: number;
  /** Smoothed progress along the path, 0..1. */
  progress: number;
  /** True while the progress is travelling backwards. */
  reverse: boolean;
}

/**
 * Drives the avatar along the journey path toward a target progress (taken from page scroll).
 * - Progress is damped with delta time and speed-capped: frame-rate independent, never a teleport.
 * - The avatar's position is *relative* to the path: whatever gap exists when guided mode starts (the
 *   player was exploring freely) is closed at a fixed walking pace instead of snapping.
 * - Travelling backwards faces the reverse tangent.
 */
export class GuidedFollower {
  private progress = 0;
  private engaged = false;
  private reverse = false;
  private lastYaw = 0;
  private readonly pose: GuidedPose = { x: 0, z: 0, yaw: 0, progress: 0, reverse: false };

  constructor(private readonly journey: Journey) {}

  get isEngaged(): boolean {
    return this.engaged;
  }

  get currentProgress(): number {
    return this.progress;
  }

  /** Start following from wherever the avatar currently is: progress becomes the nearest path point. */
  engage(x: number, z: number): void {
    this.progress = this.journey.nearestProgress(x, z);
    this.engaged = true;
    this.reverse = false;
    this.lastYaw = this.journey.yawAt(this.progress);
  }

  disengage(): void {
    this.engaged = false;
  }

  update(dt: number, target: number, cur: { x: number; z: number }): GuidedPose {
    if (!this.engaged) this.engage(cur.x, cur.z);
    const j = this.journey;
    const goal = clamp01(target);

    const before = j.pointAt(this.progress);
    const gapX = cur.x - before.x;
    const gapZ = cur.z - before.z;

    let next = damp(this.progress, goal, PROGRESS_RATE, dt);
    const maxStep = (GUIDED_MAX_SPEED * dt) / j.length;
    next = this.progress + Math.max(-maxStep, Math.min(maxStep, next - this.progress));
    if (Math.abs(goal - next) < SNAP_EPS) next = goal;

    const travelled = ((next - this.progress) * j.length) / dt; // signed units/s along the path
    if (Math.abs(travelled) > MOVING_EPS) this.reverse = travelled < 0;
    this.progress = next;

    // Close whatever gap there is to the path at a bounded pace.
    const gap = Math.hypot(gapX, gapZ);
    const closing = Math.min(gap, REJOIN_SPEED * dt);
    const keep = gap > 1e-6 ? (gap - closing) / gap : 0;
    const on = j.pointAt(this.progress);
    this.pose.x = on.x + gapX * keep;
    this.pose.z = on.z + gapZ * keep;

    const stillOff = gap * keep;
    const mx = this.pose.x - cur.x;
    const mz = this.pose.z - cur.z;
    if (stillOff > 0.5 && Math.hypot(mx, mz) / dt > 0.3) {
      this.lastYaw = Math.atan2(mx, mz); // rejoining: face where we are actually going
    } else if (Math.abs(travelled) > MOVING_EPS) {
      this.lastYaw = j.yawAt(this.progress, this.reverse); // otherwise keep the last facing
    }
    this.pose.yaw = wrapAngle(this.lastYaw);
    this.pose.progress = this.progress;
    this.pose.reverse = this.reverse;
    return this.pose;
  }
}
