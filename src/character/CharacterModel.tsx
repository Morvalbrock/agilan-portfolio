import type { Ref } from 'react';
import type { CharacterModelHandle } from './character.types';
import { ProceduralCharacter } from './ProceduralCharacter';

/**
 * Adapter point. Today this is always the procedural avatar. A rigged GLB would be loaded here behind the
 * same `CharacterModelHandle`, with `update` driving an AnimationMixer; no other code would change.
 * (No GLB adapter exists yet, so none is claimed.)
 */
export function CharacterModel({ handleRef }: { handleRef: Ref<CharacterModelHandle> }) {
  return <ProceduralCharacter ref={handleRef} />;
}
