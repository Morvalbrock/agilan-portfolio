import { describe, expect, it } from 'vitest';
import {
  CharacterStateMachine,
  GESTURE_DURATION,
  RUN_START_SPEED,
  RUN_STOP_SPEED,
} from '../../src/character/CharacterStateMachine';
import {
  AnimationController,
  gaitFrequency,
  lerpPose,
  neutralPose,
  targetPose,
} from '../../src/character/AnimationController';
import { CHARACTER_STATES, JOINTS } from '../../src/character/character.types';
import {
  ACCELERATION,
  RUN_SPEED,
  WALK_SPEED,
  damp,
  dampAngle,
  normaliseInput,
  stepVelocity,
  wrapAngle,
  yawFromDirection,
} from '../../src/utils/movement';

describe('CharacterStateMachine', () => {
  it('starts idle and follows speed with hysteresis (no flicker around thresholds)', () => {
    const m = new CharacterStateMachine();
    expect(m.update(0.016, 0)).toBe('idle');
    expect(m.update(0.016, 1.5)).toBe('walk');
    // Between the stop and start thresholds the previous state holds.
    expect(m.update(0.016, (RUN_START_SPEED + RUN_STOP_SPEED) / 2)).toBe('walk');
    expect(m.update(0.016, RUN_START_SPEED + 0.1)).toBe('run');
    expect(m.update(0.016, (RUN_START_SPEED + RUN_STOP_SPEED) / 2)).toBe('run');
    expect(m.update(0.016, RUN_STOP_SPEED - 0.1)).toBe('walk');
    expect(m.update(0.016, 0.2)).toBe('walk'); // still above stop speed
    expect(m.update(0.016, 0.05)).toBe('idle');
  });

  it('plays one-shot gestures then returns to idle', () => {
    const m = new CharacterStateMachine();
    m.requestGesture('wave');
    expect(m.update(0.1, 0)).toBe('wave');
    expect(m.update((GESTURE_DURATION.wave ?? 0) + 0.1, 0)).toBe('idle');
    m.requestGesture('celebrate');
    expect(m.update(1, 0)).toBe('celebrate');
    expect(m.update(2, 0)).toBe('idle');
  });

  it('keeps talk and sit until cancelled, and movement cancels them', () => {
    const m = new CharacterStateMachine();
    m.requestGesture('talk');
    expect(m.update(60, 0)).toBe('talk');
    m.requestGesture('sit');
    expect(m.update(60, 0)).toBe('sit');
    expect(m.update(0.016, 2)).toBe('walk');
    expect(m.activeGesture).toBeNull();
    expect(m.update(0.016, 0)).toBe('idle');
  });

  it('turns in place only when idle', () => {
    const m = new CharacterStateMachine();
    expect(m.update(0.016, 0, true)).toBe('turn');
    expect(m.update(0.016, 0, false)).toBe('idle');
    expect(m.update(0.016, 2, true)).toBe('walk');
  });
});

describe('poses and blending', () => {
  it('defines every state with finite values for every joint', () => {
    for (const s of CHARACTER_STATES) {
      const p = targetPose(s, 1.234, 0.7, 3);
      for (const j of JOINTS) expect(Number.isFinite(p[j]), `${s}.${j}`).toBe(true);
    }
  });

  it('walk swings opposite legs and opposite arms; run is bigger than walk', () => {
    const w = targetPose('walk', 0, Math.PI / 2, 2.6);
    expect(w.lHipPitch).toBeCloseTo(-w.rHipPitch);
    expect(w.lShoulderPitch).toBeCloseTo(-w.rShoulderPitch);
    expect(w.lHipPitch * w.lShoulderPitch).toBeLessThan(0); // arm opposes same-side leg
    const r = targetPose('run', 0, Math.PI / 2, 5.4);
    expect(Math.abs(r.lHipPitch)).toBeGreaterThan(Math.abs(w.lHipPitch));
    expect(r.torsoPitch).toBeGreaterThan(w.torsoPitch);
  });

  it('wave raises the right arm, celebrate raises both, sit lowers the hips', () => {
    expect(targetPose('wave', 0, 0, 0).rShoulderRoll).toBeGreaterThan(2);
    const c = targetPose('celebrate', 0.1, 0, 0);
    expect(c.lShoulderRoll).toBeGreaterThan(2);
    expect(c.rShoulderRoll).toBeGreaterThan(2);
    expect(targetPose('sit', 0, 0, 0).hipsY).toBeLessThan(-0.3);
    expect(targetPose('idle', 0, 0, 0).hipsY).toBeCloseTo(0, 1);
  });

  it('lerpPose interpolates every joint', () => {
    const a = neutralPose();
    const b = neutralPose();
    b.torsoPitch = 1;
    expect(lerpPose(a, b, 0.25).torsoPitch).toBeCloseTo(0.25);
    expect(lerpPose(a, b, 1).torsoPitch).toBe(1);
  });

  it('blends smoothly: no joint jumps more than the blend allows in one frame', () => {
    const a = new AnimationController();
    for (let i = 0; i < 120; i++) a.update(1 / 60, 'idle', 0);
    const before = { ...a.pose };
    const after = a.update(1 / 60, 'sit', 0);
    for (const j of JOINTS) {
      const target = targetPose('sit', a.time, 0, 0)[j];
      const maxStep = Math.abs(target - before[j]) * (1 - Math.exp(-5 / 60)) + 1e-9;
      expect(Math.abs(after[j] - before[j]), j).toBeLessThanOrEqual(maxStep + 1e-6);
    }
  });

  it('converges to the target pose', () => {
    const a = new AnimationController();
    for (let i = 0; i < 600; i++) a.update(1 / 60, 'sit', 0);
    expect(a.pose.hipsY).toBeCloseTo(-0.38, 2);
    expect(a.pose.lHipPitch).toBeCloseTo(1.5, 1);
  });

  it('advances the gait phase with time and speed, not frame count', () => {
    const slow = new AnimationController();
    const fast = new AnimationController();
    for (let i = 0; i < 60; i++) slow.update(1 / 60, 'walk', WALK_SPEED); // 1 s at 60 fps
    for (let i = 0; i < 30; i++) fast.update(1 / 30, 'walk', WALK_SPEED); // 1 s at 30 fps
    expect(slow.phase).toBeCloseTo(fast.phase, 6);
    const run = new AnimationController();
    for (let i = 0; i < 60; i++) run.update(1 / 60, 'run', RUN_SPEED);
    expect(run.phase).toBeGreaterThan(slow.phase);
    expect(gaitFrequency(0)).toBe(0);
  });

  it('does not advance the gait while idle', () => {
    const a = new AnimationController();
    for (let i = 0; i < 60; i++) a.update(1 / 60, 'idle', 0);
    expect(a.phase).toBe(0);
  });
});

describe('movement maths', () => {
  it('damp is frame-rate independent', () => {
    let a = 0;
    for (let i = 0; i < 60; i++) a = damp(a, 10, ACCELERATION, 1 / 60);
    let b = 0;
    for (let i = 0; i < 20; i++) b = damp(b, 10, ACCELERATION, 1 / 20);
    expect(a).toBeCloseTo(b, 6);
  });

  it('reaches walk and run speed over time and stops at rest', () => {
    let v = { x: 0, z: 0 };
    for (let i = 0; i < 120; i++) v = stepVelocity(v, { x: 0, z: -1 }, false, 1 / 60);
    expect(Math.hypot(v.x, v.z)).toBeCloseTo(WALK_SPEED, 1);
    for (let i = 0; i < 120; i++) v = stepVelocity(v, { x: 0, z: -1 }, true, 1 / 60);
    expect(Math.hypot(v.x, v.z)).toBeCloseTo(RUN_SPEED, 1);
    for (let i = 0; i < 240; i++) v = stepVelocity(v, { x: 0, z: 0 }, false, 1 / 60);
    expect(v).toEqual({ x: 0, z: 0 });
  });

  it('does not let diagonal input exceed unit speed', () => {
    const n = normaliseInput(1, 1);
    expect(Math.hypot(n.x, n.z)).toBeCloseTo(1);
    expect(normaliseInput(0.3, 0.2)).toEqual({ x: 0.3, z: 0.2 });
  });

  it('wraps angles and damps along the shortest arc', () => {
    expect(wrapAngle(3 * Math.PI)).toBeCloseTo(-Math.PI, 5);
    expect(wrapAngle(-0.5)).toBeCloseTo(-0.5);
    // From just under +π to just over -π the short way is across the seam.
    const next = dampAngle(Math.PI - 0.1, -Math.PI + 0.1, 10, 0.05);
    expect(Math.abs(wrapAngle(next - (Math.PI - 0.1)))).toBeLessThan(0.2);
    expect(Math.abs(next)).toBeGreaterThan(Math.PI - 0.1 - 1e-9);
  });

  it('yaw 0 faces +z and +x is a quarter turn', () => {
    expect(yawFromDirection(0, 1)).toBeCloseTo(0);
    expect(yawFromDirection(1, 0)).toBeCloseTo(Math.PI / 2);
    expect(yawFromDirection(0, -1)).toBeCloseTo(Math.PI);
  });
});
