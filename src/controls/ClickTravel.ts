import type { MoveInput } from '../character/character.types';
import type { PathPoint } from '../journey/Journey';

const IDLE: MoveInput = { x: 0, z: 0, run: false };
/** Intermediate waypoints are passed within this radius; the final one needs to be reached more closely. */
const PASS_RADIUS = 0.9;
const ARRIVE_RADIUS = 0.35;
/** Give up when the distance to the current waypoint has not improved for this long (blocked by something solid). */
const STUCK_SECONDS = 1.5;
const IMPROVEMENT = 0.03;

export type TravelEnd = 'arrived' | 'blocked' | 'cancelled';

/**
 * Click-to-travel as an input source. It does not move the avatar: it emits a world-space move vector that
 * goes through the same collision and bounds as keyboard input, so it can never walk through a wall.
 */
export class ClickTravel {
  private waypoints: PathPoint[] = [];
  private bestDistance = Infinity;
  private stuck = 0;
  private lastEnd: TravelEnd | null = null;
  private readonly out: MoveInput = { x: 0, z: 0, run: false };

  get active(): boolean {
    return this.waypoints.length > 0;
  }

  /** How the last trip ended, or null if none has finished yet. */
  get result(): TravelEnd | null {
    return this.lastEnd;
  }

  start(points: readonly PathPoint[]): void {
    this.waypoints = points.map((p) => ({ x: p.x, z: p.z }));
    this.lastEnd = null;
    this.resetStuck();
  }

  cancel(): void {
    if (this.active) this.lastEnd = 'cancelled';
    this.waypoints = [];
  }

  update(dt: number, x: number, z: number): MoveInput {
    const w = this.waypoints[0];
    if (!w) return IDLE;
    const dx = w.x - x;
    const dz = w.z - z;
    const d = Math.hypot(dx, dz);
    const last = this.waypoints.length === 1;

    if (d <= (last ? ARRIVE_RADIUS : PASS_RADIUS)) {
      this.waypoints.shift();
      this.resetStuck();
      if (this.waypoints.length === 0) {
        this.lastEnd = 'arrived';
        return IDLE;
      }
      return this.update(dt, x, z);
    }

    if (d < this.bestDistance - IMPROVEMENT) {
      this.bestDistance = d;
      this.stuck = 0;
    } else {
      this.stuck += dt;
      if (this.stuck > STUCK_SECONDS) {
        this.waypoints = [];
        this.lastEnd = 'blocked';
        return IDLE;
      }
    }
    this.out.x = dx / d;
    this.out.z = dz / d;
    return this.out;
  }

  private resetStuck() {
    this.bestDistance = Infinity;
    this.stuck = 0;
  }
}
