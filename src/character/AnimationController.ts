import { JOINTS, type CharacterState, type Pose } from './character.types';
import { clamp } from '../utils/math';

export const neutralPose = (): Pose => Object.fromEntries(JOINTS.map((j) => [j, 0])) as Pose;

export function lerpPose(a: Pose, b: Pose, k: number): Pose {
  const out = neutralPose();
  for (const j of JOINTS) out[j] = a[j] + (b[j] - a[j]) * k;
  return out;
}

/** How quickly the displayed pose settles toward each state's target (1/seconds). Sitting eases in slower. */
export const BLEND_RATE: Record<CharacterState, number> = {
  idle: 8,
  walk: 12,
  run: 12,
  turn: 12,
  wave: 10,
  talk: 9,
  sit: 5,
  celebrate: 12,
};

const sin = Math.sin;
const cos = Math.cos;

/** Gait cycle frequency (cycles/s) from speed, so feet keep pace with the ground. */
export function gaitFrequency(speed: number): number {
  const runK = clamp((speed - 2.6) / 2.8, 0, 1);
  const stride = 1.7 + runK * 1.3; // world units per full cycle (two steps)
  return speed / stride;
}

/** Target pose for a state. `t` is seconds since the controller started; `phase` is the gait phase in radians. */
export function targetPose(state: CharacterState, t: number, phase: number, speed: number): Pose {
  const p = neutralPose();
  const runK = clamp((speed - 2.6) / 2.8, 0, 1);
  const breathe = sin(t * 1.8);

  // Resting baseline shared by most states: slightly open arms, relaxed elbows.
  p.lShoulderRoll = p.rShoulderRoll = 0.1;
  p.lElbow = p.rElbow = 0.15;

  switch (state) {
    case 'idle':
      p.hipsY = breathe * 0.004;
      p.torsoPitch = 0.02 + breathe * 0.015;
      p.headYaw = sin(t * 0.5) * 0.08;
      p.lShoulderRoll = p.rShoulderRoll = 0.1 + breathe * 0.02;
      break;

    case 'walk':
    case 'run': {
      const amp = state === 'run' ? 0.95 : 0.55 + runK * 0.2;
      const s = sin(phase);
      const c = cos(phase);
      p.lHipPitch = amp * s;
      p.rHipPitch = -amp * s;
      const knee = state === 'run' ? 1.5 : 0.8;
      p.lKnee = 0.06 + knee * Math.max(0, c);
      p.rKnee = 0.06 + knee * Math.max(0, -c);
      const armAmp = state === 'run' ? 0.9 : 0.5;
      p.lShoulderPitch = -armAmp * s;
      p.rShoulderPitch = armAmp * s;
      p.lElbow = p.rElbow = state === 'run' ? 1.3 : 0.3;
      p.torsoPitch = state === 'run' ? 0.22 : 0.06;
      p.torsoYaw = (state === 'run' ? 0.22 : 0.12) * s;
      p.hipsY = (state === 'run' ? 0.06 : 0.025) * cos(2 * phase);
      p.headPitch = -p.torsoPitch * 0.6;
      break;
    }

    case 'turn':
      p.lHipPitch = 0.22 * sin(t * 8);
      p.rHipPitch = -0.22 * sin(t * 8);
      p.lKnee = 0.1 + 0.2 * Math.max(0, sin(t * 8));
      p.rKnee = 0.1 + 0.2 * Math.max(0, -sin(t * 8));
      p.torsoYaw = 0.12;
      break;

    case 'wave':
      p.rShoulderRoll = 2.6 + 0.28 * sin(t * 9);
      p.rShoulderPitch = 0.15;
      p.rElbow = 0.35;
      p.headYaw = 0.12;
      p.headPitch = -0.05;
      p.mouth = 0.25;
      p.torsoRoll = -0.04;
      break;

    case 'talk':
      p.headPitch = 0.06 * sin(t * 5);
      p.headYaw = 0.1 * sin(t * 1.3);
      p.mouth = 0.5 + 0.5 * sin(t * 14) * Math.abs(sin(t * 3.1));
      p.rShoulderPitch = 0.7 + 0.25 * sin(t * 2.2);
      p.rShoulderRoll = 0.3;
      p.rElbow = 1.1 + 0.2 * sin(t * 3);
      p.lElbow = 0.5;
      p.lShoulderPitch = 0.15;
      break;

    case 'sit':
      p.hipsY = -0.38;
      p.hipsZ = -0.02;
      p.lHipPitch = p.rHipPitch = 1.5;
      p.lKnee = p.rKnee = 1.5;
      p.torsoPitch = -0.04;
      p.headPitch = 0.28;
      p.lShoulderPitch = p.rShoulderPitch = 0.95;
      p.lShoulderRoll = p.rShoulderRoll = 0.12;
      p.lElbow = 1.5 + 0.03 * sin(t * 12);
      p.rElbow = 1.5 + 0.03 * sin(t * 12 + 1.7);
      break;

    case 'celebrate': {
      const hop = Math.abs(sin(t * 6));
      p.hipsY = hop * 0.16;
      p.lKnee = p.rKnee = 0.45 * (1 - hop);
      p.lHipPitch = p.rHipPitch = 0.2 * (1 - hop);
      p.lShoulderRoll = 2.7 + 0.2 * sin(t * 12);
      p.rShoulderRoll = 2.7 + 0.2 * sin(t * 12 + Math.PI);
      p.lElbow = p.rElbow = 0.2;
      p.torsoPitch = -0.1;
      p.headPitch = -0.2;
      p.mouth = 0.6;
      break;
    }
  }
  return p;
}

/** Owns the displayed pose: advances the gait phase from speed and eases toward each state's target. */
export class AnimationController {
  pose: Pose = targetPose('idle', 0, 0, 0);
  phase = 0;
  time = 0;

  update(dt: number, state: CharacterState, speed: number): Pose {
    this.time += dt;
    if (state === 'walk' || state === 'run') this.phase += dt * Math.PI * 2 * gaitFrequency(speed);
    const target = targetPose(state, this.time, this.phase, speed);
    this.pose = lerpPose(this.pose, target, 1 - Math.exp(-BLEND_RATE[state] * dt));
    return this.pose;
  }
}
