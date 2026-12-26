import { useRef } from 'react';
import type { Group } from 'three';
import { CharacterModel } from './CharacterModel';
import { useCharacterController, type ControllerOptions } from './CharacterController';
import type { CharacterModelHandle } from './character.types';

type Props = Omit<ControllerOptions, 'group' | 'model' | 'start'> & {
  position?: [number, number];
  /** Facing yaw in radians; 0 faces +z. */
  yaw?: number;
};

/** The animated Agilan avatar plus the controller that moves it. */
export function Character({ position = [0, 0], yaw = 0, ...opts }: Props) {
  const group = useRef<Group>(null);
  const model = useRef<CharacterModelHandle>(null);
  useCharacterController({ ...opts, group, model, start: { x: position[0], z: position[1], yaw } });
  return (
    <group ref={group}>
      <CharacterModel handleRef={model} />
    </group>
  );
}
