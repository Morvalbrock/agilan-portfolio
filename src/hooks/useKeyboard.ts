import { useEffect, useRef, type RefObject } from 'react';
import type { MoveInput } from '../character/character.types';

const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const UP = ['KeyW', 'ArrowUp'];
const DOWN = ['KeyS', 'ArrowDown'];
const RUN = ['ShiftLeft', 'ShiftRight'];
const HANDLED = new Set([...LEFT, ...RIGHT, ...UP, ...DOWN, ...RUN]);

const any = (pressed: ReadonlySet<string>, codes: string[]) => codes.some((c) => pressed.has(c));

/** Pure mapping from pressed keys to a move vector (-z is forward). Opposite keys cancel. */
export function keysToInput(pressed: ReadonlySet<string>): MoveInput {
  return {
    x: (any(pressed, RIGHT) ? 1 : 0) - (any(pressed, LEFT) ? 1 : 0),
    z: (any(pressed, DOWN) ? 1 : 0) - (any(pressed, UP) ? 1 : 0),
    run: any(pressed, RUN),
  };
}

export function isEditableTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

/**
 * Keyboard movement that is only live while `container` has focus: keys are never captured globally and
 * text fields are never intercepted. Releasing focus clears all keys so the character cannot get stuck walking.
 */
export function useKeyboardInput(
  container: RefObject<HTMLElement | null>,
  enabled = true,
): RefObject<MoveInput> {
  const input = useRef<MoveInput>({ x: 0, z: 0, run: false });

  useEffect(() => {
    const el = container.current;
    if (!el || !enabled) return;
    const pressed = new Set<string>();
    const sync = () => {
      input.current = keysToInput(pressed);
    };
    const down = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target) || e.ctrlKey || e.metaKey || e.altKey || !HANDLED.has(e.code))
        return;
      pressed.add(e.code);
      e.preventDefault();
      sync();
    };
    const up = (e: KeyboardEvent) => {
      if (pressed.delete(e.code)) sync();
    };
    const clear = () => {
      pressed.clear();
      sync();
    };
    el.addEventListener('keydown', down);
    el.addEventListener('keyup', up);
    el.addEventListener('blur', clear);
    return () => {
      el.removeEventListener('keydown', down);
      el.removeEventListener('keyup', up);
      el.removeEventListener('blur', clear);
      clear();
    };
  }, [container, enabled]);

  return input;
}
