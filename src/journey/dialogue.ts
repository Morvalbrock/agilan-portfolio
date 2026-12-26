import type { Gesture } from '../character/character.types';
import type { ChapterId } from '../types/world.types';
import type { JourneyMode } from '../stores/useJourneyStore';

export interface DialogueState {
  /** The chapter the avatar has greeted on this visit. */
  arrivedFor: ChapterId | null;
  /** Last interaction already handled (free mode). */
  lastNonce: number;
}

export interface DialogueInput {
  mode: JourneyMode;
  introDone: boolean;
  active: ChapterId | null;
  near: ChapterId | null;
  interaction: { chapter: ChapterId; nonce: number } | null;
  /** The avatar is walking or running. */
  moving: boolean;
}

export interface DialogueResult {
  state: DialogueState;
  /** Chapter whose dialogue bubble should be showing. */
  chapter: ChapterId | null;
  /** One-off request to the avatar (greeting, or `stand` to end a talk). */
  gesture: Gesture | 'stand' | null;
}

export const INITIAL_DIALOGUE: DialogueState = { arrivedFor: null, lastNonce: 0 };

const greeting = (c: ChapterId): Gesture => (c === 'welcome' ? 'wave' : 'talk');

/**
 * Arrival and leaving logic for dialogue, pure so it can be tested without a browser.
 * Guided: greet once when the avatar has stopped inside a chapter; the bubble stays for that visit and the
 * greeting is not repeated until the chapter has been left. Free: greet when the player interacts, and end it
 * when they walk away from that destination.
 */
export function nextDialogue(prev: DialogueState, i: DialogueInput): DialogueResult {
  const none = (
    state: DialogueState,
    gesture: DialogueResult['gesture'] = null,
  ): DialogueResult => ({
    state,
    chapter: null,
    gesture,
  });

  if (i.mode === 'guided') {
    if (!i.introDone) return none(prev);
    if (i.active === null) {
      return none({ ...prev, arrivedFor: null }, prev.arrivedFor ? 'stand' : null);
    }
    if (i.active === prev.arrivedFor) return { state: prev, chapter: i.active, gesture: null };
    if (i.moving) {
      // Still on the way into (or between) chapters: say nothing yet.
      return none({ ...prev, arrivedFor: null }, prev.arrivedFor ? 'stand' : null);
    }
    return {
      state: { ...prev, arrivedFor: i.active },
      chapter: i.active,
      gesture: greeting(i.active),
    };
  }

  const fresh = i.interaction && i.interaction.nonce !== prev.lastNonce ? i.interaction : null;
  if (fresh && i.near === fresh.chapter) {
    return {
      state: { arrivedFor: fresh.chapter, lastNonce: fresh.nonce },
      chapter: fresh.chapter,
      gesture: greeting(fresh.chapter),
    };
  }
  const lastNonce = fresh ? fresh.nonce : prev.lastNonce;
  if (prev.arrivedFor && i.near === prev.arrivedFor) {
    return { state: { ...prev, lastNonce }, chapter: prev.arrivedFor, gesture: null };
  }
  return none({ arrivedFor: null, lastNonce }, prev.arrivedFor ? 'stand' : null);
}
