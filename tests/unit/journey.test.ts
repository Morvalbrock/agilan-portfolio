import { describe, expect, it } from 'vitest';
import { Journey } from '../../src/journey/Journey';
import { ProximityTracker } from '../../src/journey/ProximityTracker';
import { GUIDED_MAX_SPEED, GuidedFollower } from '../../src/journey/GuidedFollower';
import { ClickTravel } from '../../src/controls/ClickTravel';
import { JOYSTICK_DEAD_ZONE, cameraRelative, joystickVector } from '../../src/controls/inputMath';
import { buildWorldLayout } from '../../src/world/worldLayout';
import { WORLD_BOUNDS } from '../../src/world/physics/WorldBoundaries';
import { BODY_RADIUS, wrapAngle } from '../../src/utils/movement';

const journey = new Journey();

describe('Journey (arc-length path)', () => {
  it('has a plausible length and monotonically increasing checkpoint progress from 0 to 1', () => {
    expect(journey.length).toBeGreaterThan(80);
    const cp = journey.checkpointProgress;
    expect(cp).toHaveLength(8);
    expect(cp[0]!).toBeLessThan(0.002);
    expect(cp[7]!).toBeGreaterThan(0.998);
    for (let i = 1; i < cp.length; i++) expect(cp[i]!).toBeGreaterThan(cp[i - 1]!);
  });

  it('places the avatar on each checkpoint at that checkpoint progress', () => {
    journey.checkpoints.forEach((c, i) => {
      const p = journey.pointAt(journey.checkpointProgress[i]!);
      expect(Math.hypot(p.x - c.position.x, p.z - c.position.z)).toBeLessThan(0.05);
    });
  });

  it('uses arc length: equal steps in progress are equal distances along the path', () => {
    const chords: number[] = [];
    for (let p = 0.05; p < 0.95; p += 0.01) {
      const a = journey.pointAt(p);
      const b = journey.pointAt(p + 0.01);
      chords.push(Math.hypot(b.x - a.x, b.z - a.z));
    }
    expect(Math.min(...chords) / Math.max(...chords)).toBeGreaterThan(0.85);
    // 1% of progress is about 1% of the length (chord can only be shorter than the arc)
    for (const c of chords) expect(c).toBeLessThanOrEqual(journey.length * 0.01 * 1.001);
  });

  it('clamps progress to 0..1', () => {
    expect(journey.pointAt(-3)).toEqual(journey.pointAt(0));
    expect(journey.pointAt(7)).toEqual(journey.pointAt(1));
  });

  it('faces along the path going forward and the opposite way in reverse', () => {
    const fwd = journey.yawAt(0.3);
    const rev = journey.yawAt(0.3, true);
    expect(Math.abs(wrapAngle(rev - fwd))).toBeCloseTo(Math.PI, 5);
    // The journey runs west to east, so the heading has a positive x component: yaw in (0, PI).
    expect(fwd).toBeGreaterThan(0);
    expect(fwd).toBeLessThan(Math.PI);
  });

  it('finds the nearest progress for on-path and off-path points', () => {
    for (const p of [0, 0.13, 0.5, 0.87, 1]) {
      const q = journey.pointAt(p);
      expect(journey.nearestProgress(q.x, q.z)).toBeCloseTo(p, 2);
    }
    const mid = journey.pointAt(0.5);
    expect(journey.nearestProgress(mid.x, mid.z + 3)).toBeGreaterThan(0.45);
    expect(journey.nearestProgress(mid.x, mid.z + 3)).toBeLessThan(0.55);
  });

  it('builds waypoints that end exactly at the target, forwards or backwards', () => {
    const f = journey.waypointsBetween(0.1, 0.4);
    const end = journey.pointAt(0.4);
    expect(f.at(-1)).toEqual(end);
    const b = journey.waypointsBetween(0.4, 0.1);
    expect(b.at(-1)).toEqual(journey.pointAt(0.1));
    const gaps = f.slice(1).map((p, i) => Math.hypot(p.x - f[i]!.x, p.z - f[i]!.z));
    for (const g of gaps) expect(g).toBeLessThan(2.7);
  });

  it('keeps the whole path inside the world bounds and clear of every collider (safe to auto-walk)', () => {
    const layout = buildWorldLayout('high');
    for (let p = 0; p <= 1; p += 0.002) {
      const q = journey.pointAt(p);
      expect(q.x).toBeGreaterThan(WORLD_BOUNDS.minX + BODY_RADIUS);
      expect(q.x).toBeLessThan(WORLD_BOUNDS.maxX - BODY_RADIUS);
      expect(q.z).toBeGreaterThan(WORLD_BOUNDS.minZ + BODY_RADIUS);
      expect(q.z).toBeLessThan(WORLD_BOUNDS.maxZ - BODY_RADIUS);
      expect(layout.collision.overlaps(q.x, q.z, BODY_RADIUS), `blocked at p=${p.toFixed(3)}`).toBe(
        false,
      );
    }
  });
});

describe('ProximityTracker (enter/exit hysteresis)', () => {
  it('enters inside the enter radius, holds until beyond the exit radius, and does not flicker', () => {
    const t = new ProximityTracker(2, 4);
    expect(t.update([5, 9])).toBe(-1);
    expect(t.update([3, 9])).toBe(-1); // between enter and exit: not yet entered
    expect(t.update([1.9, 9])).toBe(0); // entered
    expect(t.update([3.9, 9])).toBe(0); // between enter and exit: held
    expect(t.update([2.1, 9])).toBe(0);
    expect(t.update([4.1, 9])).toBe(-1); // left
    expect(t.update([3.9, 9])).toBe(-1); // and does not re-enter until inside enter
  });

  it('counts the flips for a subject jittering around one threshold: one enter, one exit', () => {
    const t = new ProximityTracker(2, 4);
    let flips = 0;
    let prev = -1;
    // jitter around 3 (between enter and exit), then walk in and out
    const path = [3.2, 2.8, 3.1, 2.9, 1.5, 2.5, 3.5, 2.9, 3.9, 3.1, 4.2, 3.9, 3.0];
    for (const d of path) {
      const c = t.update([d]);
      if (c !== prev) flips++;
      prev = c;
    }
    expect(flips).toBe(2);
  });

  it('chooses the nearest when several are within the enter radius, and rejects bad thresholds', () => {
    expect(new ProximityTracker(5, 6).update([4, 2, 3])).toBe(1);
    expect(() => new ProximityTracker(4, 2)).toThrow();
    const t = new ProximityTracker(2, 3);
    t.update([1]);
    t.reset();
    expect(t.current).toBe(-1);
  });
});

/** Run the follower like a frame loop: the avatar stands wherever the last pose put it. */
function simulate(
  f: GuidedFollower,
  start: { x: number; z: number },
  target: number | ((t: number) => number),
  seconds: number,
  fps: number,
) {
  const dt = 1 / fps;
  const cur = { ...start };
  let maxStep = 0;
  let last: ReturnType<GuidedFollower['update']> | undefined;
  for (let i = 0; i < seconds * fps; i++) {
    const tgt = typeof target === 'number' ? target : target(i * dt);
    const pose = f.update(dt, tgt, cur);
    maxStep = Math.max(maxStep, Math.hypot(pose.x - cur.x, pose.z - cur.z) / dt);
    cur.x = pose.x;
    cur.z = pose.z;
    last = pose;
  }
  return { cur, maxSpeed: maxStep, pose: last! };
}

describe('GuidedFollower (scroll-driven travel)', () => {
  const origin = journey.pointAt(0);

  it('reaches the target progress exactly and stops there', () => {
    const f = new GuidedFollower(journey);
    const r = simulate(f, origin, 0.5, 25, 60);
    expect(r.pose.progress).toBe(0.5);
    const end = journey.pointAt(0.5);
    expect(Math.hypot(r.cur.x - end.x, r.cur.z - end.z)).toBeLessThan(0.01);
  });

  it('is frame-rate independent (30, 60 and 144 fps agree)', () => {
    const at = (fps: number) =>
      simulate(new GuidedFollower(journey), origin, 0.6, 4, fps).pose.progress;
    const [a, b, c] = [at(30), at(60), at(144)];
    expect(Math.abs(a - b)).toBeLessThan(0.01);
    expect(Math.abs(c - b)).toBeLessThan(0.01);
  });

  it('never exceeds the speed cap, even when asked to jump across the whole world', () => {
    const r = simulate(new GuidedFollower(journey), origin, 1, 6, 60);
    expect(r.maxSpeed).toBeLessThanOrEqual(GUIDED_MAX_SPEED + 0.05);
    expect(r.maxSpeed).toBeGreaterThan(GUIDED_MAX_SPEED * 0.8); // and it does use the cap
  });

  it('clamps targets outside 0..1', () => {
    const f = new GuidedFollower(journey);
    expect(simulate(f, origin, 5, 30, 60).pose.progress).toBe(1);
    expect(simulate(f, journey.pointAt(1), -2, 30, 60).pose.progress).toBe(0);
  });

  it('turns around and faces the reverse tangent when travelling backwards', () => {
    const f = new GuidedFollower(journey);
    const fwd = simulate(f, origin, 0.5, 2, 60);
    expect(fwd.pose.reverse).toBe(false);
    const rev = simulate(f, fwd.cur, 0.1, 1, 60);
    expect(rev.pose.reverse).toBe(true);
    const tangent = journey.yawAt(rev.pose.progress);
    expect(Math.abs(wrapAngle(rev.pose.yaw - tangent))).toBeCloseTo(Math.PI, 1);
  });

  it('keeps its facing when it stops', () => {
    const f = new GuidedFollower(journey);
    const moving = simulate(f, origin, 0.3, 10, 60); // long enough to arrive
    const yawWhileMoving = moving.pose.yaw;
    const stopped = simulate(f, moving.cur, 0.3, 3, 60);
    expect(Math.abs(wrapAngle(stopped.pose.yaw - yawWhileMoving))).toBeLessThan(0.2);
  });

  it('follows a scroll that goes forward and then back without jumps', () => {
    const f = new GuidedFollower(journey);
    const r = simulate(f, origin, (t) => (t < 3 ? t / 6 : 0.5 - (t - 3) / 10), 9, 60);
    expect(r.maxSpeed).toBeLessThanOrEqual(GUIDED_MAX_SPEED + 0.05);
  });

  it('does not teleport when guided mode starts away from the path: the gap closes at a walking pace', () => {
    const f = new GuidedFollower(journey);
    const onPath = journey.pointAt(0.4);
    const off = { x: onPath.x, z: onPath.z + 12 }; // 12 units off the road
    // Target the avatar's own nearest path point, so only the rejoin motion is measured.
    const target = journey.nearestProgress(off.x, off.z);
    const near = journey.pointAt(target);
    const gap0 = Math.hypot(off.x - near.x, off.z - near.z);
    const r = simulate(f, off, target, 0.5, 60);
    expect(r.maxSpeed).toBeLessThanOrEqual(4.05); // the rejoin pace, far below the travel cap
    // after half a second it has closed ~2 units of the gap, not snapped onto the path
    const gap1 = Math.hypot(r.cur.x - near.x, r.cur.z - near.z);
    expect(gap0 - gap1).toBeGreaterThan(1.5);
    expect(gap0 - gap1).toBeLessThan(2.5);
    const later = simulate(f, r.cur, target, 10, 60);
    expect(Math.hypot(later.cur.x - near.x, later.cur.z - near.z)).toBeLessThan(0.05);
  });

  it('faces its direction of travel while rejoining the path', () => {
    const f = new GuidedFollower(journey);
    const p = journey.pointAt(0.4);
    const r = simulate(f, { x: p.x, z: p.z + 10 }, 0.4, 0.5, 60);
    // moving toward -z: yaw is PI (facing -z)
    expect(Math.abs(wrapAngle(r.pose.yaw - Math.PI))).toBeLessThan(0.3);
  });

  it('re-engages from the nearest path point after disengage (mode switch / reset)', () => {
    const f = new GuidedFollower(journey);
    simulate(f, origin, 0.8, 20, 60);
    f.disengage();
    expect(f.isEngaged).toBe(false);
    const p = journey.pointAt(0.2);
    f.update(1 / 60, 0.2, p);
    expect(f.isEngaged).toBe(true);
    expect(f.currentProgress).toBeCloseTo(0.2, 2);
  });
});

describe('ClickTravel', () => {
  it('steers toward the waypoint, advances, and reports arrival', () => {
    const t = new ClickTravel();
    t.start([
      { x: 3, z: 0 },
      { x: 3, z: 4 },
    ]);
    expect(t.active).toBe(true);
    const a = t.update(0.016, 0, 0);
    expect(a.x).toBeCloseTo(1, 5);
    expect(Math.abs(a.z)).toBeLessThan(1e-9);
    // inside the pass radius of the first waypoint -> now heads for the second
    const b = t.update(0.016, 2.5, 0);
    expect(b.z).toBeGreaterThan(0.9);
    expect(t.update(0.016, 3, 3.9)).toEqual({ x: 0, z: 0, run: false });
    expect(t.active).toBe(false);
    expect(t.result).toBe('arrived');
  });

  it('gives up when blocked: no progress for a while', () => {
    const t = new ClickTravel();
    t.start([{ x: 10, z: 0 }]);
    let last = t.update(0.1, 0, 0);
    for (let i = 0; i < 25 && t.active; i++) last = t.update(0.1, 0, 0); // never moves
    expect(t.active).toBe(false);
    expect(t.result).toBe('blocked');
    expect(last).toEqual({ x: 0, z: 0, run: false });
  });

  it('does not give up while making progress, and can be cancelled', () => {
    const t = new ClickTravel();
    t.start([{ x: 100, z: 0 }]);
    for (let i = 0; i < 100; i++) t.update(0.1, i * 0.2, 0);
    expect(t.active).toBe(true);
    t.cancel();
    expect(t.active).toBe(false);
    expect(t.result).toBe('cancelled');
    expect(t.update(0.1, 0, 0)).toEqual({ x: 0, z: 0, run: false });
  });
});

describe('input math', () => {
  it('ignores the joystick dead zone, clamps magnitude, and runs at the edge', () => {
    expect(joystickVector(2, 2, 50)).toEqual({ x: 0, z: 0, run: false });
    const small = joystickVector(JOYSTICK_DEAD_ZONE * 50 + 5, 0, 50);
    expect(small.x).toBeGreaterThan(0);
    expect(small.run).toBe(false);
    const far = joystickVector(500, 0, 50);
    expect(Math.hypot(far.x, far.z)).toBeCloseTo(1, 5);
    expect(far.run).toBe(true);
    const diag = joystickVector(200, 200, 50);
    expect(Math.hypot(diag.x, diag.z)).toBeCloseTo(1, 5);
  });

  it('treats pushing the stick up as forward (-z), like W', () => {
    expect(joystickVector(0, -30, 50).z).toBeLessThan(0);
    expect(joystickVector(0, 30, 50).z).toBeGreaterThan(0);
  });

  it('is the identity when the camera looks down -z, and rotates with the camera otherwise', () => {
    const w = { x: 0, z: -1, run: false };
    const d = { x: 1, z: 0, run: true };
    expect(cameraRelative(w, 0, -1)).toEqual({ x: 0, z: -1, run: false });
    const same = cameraRelative(d, 0, -1);
    expect(same.x).toBeCloseTo(1, 9);
    expect(same.z).toBeCloseTo(0, 9);
    expect(same.run).toBe(true);
    // camera looks along +x: W goes +x, D (right of forward) goes +z
    const fwd = cameraRelative(w, 1, 0);
    expect(fwd.x).toBeCloseTo(1, 9);
    expect(fwd.z).toBeCloseTo(0, 9);
    const right = cameraRelative(d, 1, 0);
    expect(right.x).toBeCloseTo(0, 9);
    expect(right.z).toBeCloseTo(1, 9);
    // a degenerate (straight-down) camera falls back to world axes
    expect(cameraRelative(w, 0, 0)).toBe(w);
  });
});
