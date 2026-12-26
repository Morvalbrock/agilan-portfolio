import { Vector3, type Camera } from 'three';
import { damp, dampAngle, wrapAngle } from '../utils/movement';
import { clearArmLength, type Box } from './cameraMath';

export type CameraMode = 'intro' | 'follow' | 'focus';

/** Camera position relative to the player in follow view. */
export const FOLLOW_OFFSET = new Vector3(-9, 7, 9);
const OVERVIEW_TARGET = new Vector3(30, 0, 0);
const OVERVIEW_POSITION = new Vector3(30, 55, 62);
export const INTRO_SECONDS = 4;
/** Skipping glides at this multiple of normal speed rather than cutting. */
const SKIP_SPEED = 6;
export const FOCUS_DISTANCE = 15;
/** How far the view centre moves from the player toward the focused destination (0..1). */
export const FOCUS_PULL = 0.35;
const RATE = 3;
const ARM_MARGIN = 0.8;
/** The orbit controls clamp the camera radius to these on every update, so the director must agree. */
export const CAMERA_MIN_DISTANCE = 2.5;
export const CAMERA_MAX_DISTANCE = 45;
/** The intro's wide overview is farther than users may zoom; the limit is lifted while it plays. */
export const INTRO_MAX_DISTANCE = 100;
const ARM_MIN = CAMERA_MIN_DISTANCE;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export interface DirectorFrame {
  dt: number;
  /** Orbit target; the director moves it (and the camera with it). */
  target: Vector3;
  camera: Camera;
  player: { x: number; z: number };
  /** Destination to frame (dialogue or open panel), or null for plain follow. */
  focus: { x: number; z: number } | null;
}

/**
 * Intro, follow and destination-focus camera behaviour on top of an orbit camera, plus a spring arm so a
 * building never sits between the camera and the player. Everything is delta-time damped; with `instant`
 * (reduced motion) every transition is a cut and the intro does not play.
 */
export class CameraDirector {
  private introT: number;
  private skipping = false;
  private shiftX = 0;
  private shiftZ = 0;
  private focusing = false;
  private returning = false;
  private savedDistance = 0;
  private savedBearing = 0;
  private lastDistance = 0;
  private intended = 0;
  private readonly tmp = new Vector3();
  private readonly goalTarget = new Vector3();

  constructor(
    private readonly boxes: readonly Box[],
    private readonly instant: boolean,
    skipIntro: boolean,
  ) {
    this.introT = instant || skipIntro ? INTRO_SECONDS : 0;
  }

  get introDone(): boolean {
    return this.introT >= INTRO_SECONDS;
  }

  skipIntro(): void {
    this.skipping = true;
  }

  update(f: DirectorFrame): CameraMode {
    const { dt, target, camera, player } = f;
    const rate = this.instant ? 1e6 : RATE;

    if (!this.introDone) {
      this.introT = Math.min(INTRO_SECONDS, this.introT + dt * (this.skipping ? SKIP_SPEED : 1));
      const s = ease(this.introT / INTRO_SECONDS);
      this.goalTarget.set(player.x, 1, player.z);
      target.lerpVectors(OVERVIEW_TARGET, this.goalTarget, s);
      this.tmp.copy(this.goalTarget).add(FOLLOW_OFFSET);
      camera.position.lerpVectors(OVERVIEW_POSITION, this.tmp, s);
      this.lastDistance = camera.position.distanceTo(target);
      this.intended = this.lastDistance;
      return 'intro';
    }

    // Focus: shift the view centre toward the destination and settle at a framing distance.
    const want = f.focus;
    if (want && !this.focusing) {
      this.focusing = true;
      this.returning = false;
      this.savedDistance = camera.position.distanceTo(target);
      this.savedBearing = this.bearing(camera, target);
    } else if (!want && this.focusing) {
      this.focusing = false;
      this.returning = true;
    }
    const goalX = want ? (want.x - player.x) * FOCUS_PULL : 0;
    const goalZ = want ? (want.z - player.z) * FOCUS_PULL : 0;
    this.shiftX = damp(this.shiftX, goalX, rate, dt);
    this.shiftZ = damp(this.shiftZ, goalZ, rate, dt);
    const shifting = this.focusing || Math.hypot(this.shiftX, this.shiftZ) > 0.01;
    if (shifting) {
      // Put the view centre at player + shift, moving the camera by exactly the same delta so the
      // camera-to-target offset (the orbit) is untouched.
      const dx = player.x + this.shiftX - target.x;
      const dz = player.z + this.shiftZ - target.z;
      target.x += dx;
      target.z += dz;
      camera.position.x += dx;
      camera.position.z += dz;
    } else {
      this.shiftX = 0;
      this.shiftZ = 0;
    }

    // Swing the camera round to the far side of the player from the destination, so he faces the camera
    // with the building behind him; swing back to where it was when focus ends.
    if (this.focusing || this.returning) {
      let goal = this.savedBearing;
      if (this.focusing) {
        const away = Math.hypot(player.x - f.focus!.x, player.z - f.focus!.z);
        goal =
          away > 0.5
            ? Math.atan2(player.x - f.focus!.x, player.z - f.focus!.z)
            : this.bearing(camera, target);
      }
      const now = this.bearing(camera, target);
      const next = this.instant ? goal : dampAngle(now, goal, rate, dt);
      this.setBearing(camera, target, next);
      this.bearingSettled = Math.abs(wrapAngle(goal - next)) < 0.02;
    }

    let dist = camera.position.distanceTo(target);
    if (this.focusing || this.returning) {
      const goal = this.focusing ? FOCUS_DISTANCE : this.savedDistance;
      dist = damp(dist, goal, rate, dt);
      if (this.returning && Math.abs(dist - goal) < 0.05 && this.bearingSettled) {
        dist = goal;
        this.returning = false;
      }
      this.setDistance(camera, target, dist);
      this.intended = dist;
    } else if (Math.abs(dist - this.lastDistance) > 1e-3) {
      this.intended = dist; // the user zoomed: that is the distance to protect
    }

    // Spring arm: test the ray out to the distance the user wants, and shrink the arm while a building is
    // in the way (quickly), restoring it when clear (gently).
    if (this.intended === 0) this.intended = dist;
    this.tmp.copy(camera.position).sub(target);
    const len = this.tmp.length();
    let limited = this.intended;
    if (len > 1e-6) {
      const k = this.intended / len;
      const ex = target.x + this.tmp.x * k;
      const ez = target.z + this.tmp.z * k;
      const horizontal = Math.hypot(ex - target.x, ez - target.z);
      if (horizontal > 1e-6) {
        const clear = clearArmLength(
          target.x,
          target.z,
          ex,
          ez,
          this.boxes,
          ARM_MARGIN,
          (ARM_MIN * horizontal) / this.intended,
        );
        limited = Math.max(Math.min(ARM_MIN, this.intended), (this.intended * clear) / horizontal);
      }
    }
    const speed = limited < dist ? 12 : 2;
    const next = this.instant ? limited : damp(dist, limited, speed, dt);
    this.setDistance(camera, target, next);
    this.lastDistance = next;
    return this.focusing ? 'focus' : 'follow';
  }

  private bearingSettled = true;

  /** Horizontal angle of the camera around the target (0 = camera on the +z side). */
  private bearing(camera: Camera, target: Vector3): number {
    return Math.atan2(camera.position.x - target.x, camera.position.z - target.z);
  }

  private setBearing(camera: Camera, target: Vector3, angle: number) {
    const r = Math.hypot(camera.position.x - target.x, camera.position.z - target.z);
    camera.position.x = target.x + r * Math.sin(angle);
    camera.position.z = target.z + r * Math.cos(angle);
  }

  private setDistance(camera: Camera, target: Vector3, d: number) {
    this.tmp.copy(camera.position).sub(target);
    const len = this.tmp.length();
    if (len < 1e-6) return;
    camera.position.copy(target).addScaledVector(this.tmp, d / len);
  }
}
