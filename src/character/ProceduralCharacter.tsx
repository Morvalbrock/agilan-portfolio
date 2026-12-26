import { useImperativeHandle, useRef, type Ref } from 'react';
import type { Group, Mesh } from 'three';
import { AnimationController } from './AnimationController';
import type { CharacterModelHandle, CharacterState } from './character.types';
import { Ball, Box, Cyl } from '../world/parts';

/** Colours sampled by eye from the owner's reference photo and sheet (kept private; not copied into the bundle). */
export const OUTFIT = {
  skin: '#7f5c47',
  skinShade: '#6c4d3b',
  hair: '#1a1411',
  beard: '#2a1f19',
  sweatshirt: '#e8dcc0',
  rib: '#d9cba9',
  trousers: '#575739',
  pocket: '#4a4a2f',
  shoe: '#f3f2ec',
  sole: '#d6d2c4',
  watch: '#22262b',
} as const;

/** World units; the figure stands about 1.75 tall with its feet on y = 0. */
const HIP_Y = 0.865;

interface Props {
  ref?: Ref<CharacterModelHandle>;
}

/**
 * Low-poly Agilan built from separately pivoted parts. Joint conventions (forward-positive) are
 * translated to Euler angles here, so animation code never touches three.js rotations.
 */
export function ProceduralCharacter({ ref }: Props) {
  const hips = useRef<Group>(null);
  const torso = useRef<Group>(null);
  const head = useRef<Group>(null);
  const lArm = useRef<Group>(null);
  const lElbow = useRef<Group>(null);
  const rArm = useRef<Group>(null);
  const rElbow = useRef<Group>(null);
  const lLeg = useRef<Group>(null);
  const lKnee = useRef<Group>(null);
  const rLeg = useRef<Group>(null);
  const rKnee = useRef<Group>(null);
  const mouth = useRef<Mesh>(null);
  const eyes = useRef<Group>(null);
  const anim = useRef(new AnimationController());

  useImperativeHandle(ref, () => ({
    update(dt: number, state: CharacterState, speed: number) {
      const p = anim.current.update(dt, state, speed);
      const set = (g: Group | null, x: number, y = 0, z = 0) => g?.rotation.set(x, y, z);
      if (hips.current) hips.current.position.set(0, HIP_Y + p.hipsY, p.hipsZ);
      set(torso.current, p.torsoPitch, p.torsoYaw, p.torsoRoll);
      set(head.current, p.headPitch, p.headYaw);
      set(lArm.current, -p.lShoulderPitch, 0, p.lShoulderRoll);
      set(rArm.current, -p.rShoulderPitch, 0, -p.rShoulderRoll);
      set(lElbow.current, -p.lElbow);
      set(rElbow.current, -p.rElbow);
      set(lLeg.current, -p.lHipPitch);
      set(rLeg.current, -p.rHipPitch);
      set(lKnee.current, p.lKnee);
      set(rKnee.current, p.rKnee);
      if (mouth.current) mouth.current.scale.y = 0.3 + p.mouth * 1.4;
      if (eyes.current) {
        // Brief blink roughly every four seconds.
        const blinking = anim.current.time % 4 < 0.12;
        eyes.current.scale.y = blinking ? 0.1 : 1;
      }
    },
  }));

  const arm = (side: 1 | -1, armRef: Ref<Group>, elbowRef: Ref<Group>) => (
    <group ref={armRef} position={[side * 0.28, 0.5, 0]}>
      <Ball r={0.066} seg={8} color={OUTFIT.sweatshirt} noShadow />
      <Cyl r={0.058} h={0.27} seg={8} pos={[0, -0.135, 0]} color={OUTFIT.sweatshirt} />
      <group ref={elbowRef} position={[0, -0.27, 0]}>
        <Cyl r={0.05} h={0.22} seg={8} pos={[0, -0.11, 0]} color={OUTFIT.sweatshirt} />
        <Cyl r={0.054} h={0.05} seg={8} pos={[0, -0.215, 0]} color={OUTFIT.rib} noShadow />
        {side === 1 && (
          <Cyl r={0.057} h={0.03} seg={8} pos={[0, -0.255, 0]} color={OUTFIT.watch} noShadow />
        )}
        <Ball r={0.052} seg={8} pos={[0, -0.3, 0]} color={OUTFIT.skin} noShadow />
      </group>
    </group>
  );

  const leg = (side: 1 | -1, legRef: Ref<Group>, kneeRef: Ref<Group>) => (
    <group ref={legRef} position={[side * 0.11, 0, 0]}>
      <Cyl r={0.088} h={0.43} seg={8} pos={[0, -0.215, 0]} color={OUTFIT.trousers} />
      {/* cargo pocket on the outer thigh */}
      <Box
        size={[0.05, 0.14, 0.11]}
        pos={[side * 0.088, -0.19, 0.01]}
        color={OUTFIT.pocket}
        noShadow
      />
      <group ref={kneeRef} position={[0, -0.43, 0]}>
        <Cyl r={0.066} h={0.37} seg={8} pos={[0, -0.185, 0]} color={OUTFIT.trousers} />
        <Box size={[0.115, 0.06, 0.27]} pos={[0, -0.395, 0.06]} color={OUTFIT.shoe} />
        <Box size={[0.12, 0.022, 0.28]} pos={[0, -0.43, 0.06]} color={OUTFIT.sole} noShadow />
      </group>
    </group>
  );

  return (
    <group>
      <group ref={hips} position={[0, HIP_Y, 0]}>
        <Box size={[0.36, 0.2, 0.24]} color={OUTFIT.trousers} />
        {leg(1, lLeg, lKnee)}
        {leg(-1, rLeg, rKnee)}
        <group ref={torso} position={[0, 0.08, 0]}>
          <Box size={[0.46, 0.56, 0.27]} pos={[0, 0.3, 0]} color={OUTFIT.sweatshirt} />
          <Box size={[0.48, 0.07, 0.29]} pos={[0, 0.04, 0]} color={OUTFIT.rib} />
          <Box size={[0.2, 0.05, 0.1]} pos={[0.12, 0.43, 0.14]} color={OUTFIT.watch} noShadow />
          {arm(1, lArm, lElbow)}
          {arm(-1, rArm, rElbow)}
          <group ref={head} position={[0, 0.62, 0]}>
            <Cyl r={0.06} h={0.1} seg={8} pos={[0, 0.03, 0]} color={OUTFIT.skin} noShadow />
            <group position={[0, 0.22, 0]} scale={[1, 1.12, 0.96]}>
              <Ball r={0.16} seg={14} color={OUTFIT.skin} />
            </group>
            {/* swept-up short hair: a cap set back and up so the forehead and eyes show, plus a rounded front quiff */}
            <group position={[0, 0.345, -0.02]} scale={[1.03, 0.6, 1.06]}>
              <Ball r={0.165} seg={12} color={OUTFIT.hair} />
            </group>
            <group position={[0, 0.425, 0.045]} rotation={[-0.3, 0, 0]} scale={[1.1, 0.55, 1.2]}>
              <Ball r={0.09} seg={10} color={OUTFIT.hair} />
            </group>
            {/* trimmed full beard and moustache, sitting just proud of the face */}
            <group position={[0, 0.125, 0.035]} scale={[0.97, 0.55, 0.9]}>
              <Ball r={0.155} seg={12} color={OUTFIT.beard} />
            </group>
            <Box size={[0.11, 0.028, 0.03]} pos={[0, 0.17, 0.168]} color={OUTFIT.beard} noShadow />
            <Box
              meshRef={mouth}
              size={[0.06, 0.02, 0.02]}
              pos={[0, 0.135, 0.172]}
              color="#4a2a22"
              noShadow
            />
            <group ref={eyes}>
              <Ball r={0.019} seg={6} pos={[-0.055, 0.245, 0.15]} color="#15100d" noShadow />
              <Ball r={0.019} seg={6} pos={[0.055, 0.245, 0.15]} color="#15100d" noShadow />
            </group>
            <Box
              size={[0.06, 0.013, 0.015]}
              pos={[-0.055, 0.28, 0.152]}
              color={OUTFIT.hair}
              noShadow
            />
            <Box
              size={[0.06, 0.013, 0.015]}
              pos={[0.055, 0.28, 0.152]}
              color={OUTFIT.hair}
              noShadow
            />
            <Box
              size={[0.03, 0.045, 0.04]}
              pos={[0, 0.205, 0.163]}
              color={OUTFIT.skinShade}
              noShadow
            />
            <Ball r={0.032} seg={6} pos={[-0.162, 0.215, 0]} color={OUTFIT.skin} noShadow />
            <Ball r={0.032} seg={6} pos={[0.162, 0.215, 0]} color={OUTFIT.skin} noShadow />
          </group>
        </group>
      </group>
    </group>
  );
}
