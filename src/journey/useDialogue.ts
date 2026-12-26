import { useEffect, useRef } from 'react';
import { useCharacterStore } from '../stores/useCharacterStore';
import { useJourneyStore } from '../stores/useJourneyStore';
import { INITIAL_DIALOGUE, nextDialogue } from './dialogue';

/**
 * Connects the pure dialogue rules to the stores: shows/hides the bubble and asks the avatar to greet.
 * It reacts to throttled store snapshots, never to individual frames.
 */
export function useDialogue(): void {
  const mode = useJourneyStore((s) => s.mode);
  const introDone = useJourneyStore((s) => s.introDone);
  const active = useJourneyStore((s) => s.activeChapter);
  const near = useJourneyStore((s) => s.nearChapter);
  const interaction = useJourneyStore((s) => s.interaction);
  const avatar = useCharacterStore((s) => s.state);
  const moving = avatar === 'walk' || avatar === 'run';

  // Interactions made before this scene mounted must not replay.
  const state = useRef({
    ...INITIAL_DIALOGUE,
    lastNonce: useJourneyStore.getState().interaction?.nonce ?? 0,
  });
  const lastMode = useRef(mode);

  useEffect(() => {
    if (mode !== lastMode.current) {
      lastMode.current = mode;
      // The bubble is cleared by the mode switch; end the greeting too so he is not talking to no one.
      if (state.current.arrivedFor) useCharacterStore.getState().requestGesture('stand');
      state.current = { ...INITIAL_DIALOGUE, lastNonce: interaction?.nonce ?? 0 };
    }
    const r = nextDialogue(state.current, { mode, introDone, active, near, interaction, moving });
    state.current = r.state;
    const store = useJourneyStore.getState();
    if (store.dialogueChapter !== r.chapter) store.setDialogue(r.chapter);
    if (r.gesture) useCharacterStore.getState().requestGesture(r.gesture);
  }, [mode, introDone, active, near, interaction, moving]);
}
