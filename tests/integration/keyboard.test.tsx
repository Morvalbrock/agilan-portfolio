import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useRef } from 'react';
import { isEditableTarget, keysToInput, useKeyboardInput } from '../../src/hooks/useKeyboard';
import type { MoveInput } from '../../src/character/character.types';

describe('keysToInput', () => {
  it('maps WASD and arrows, with -z as forward', () => {
    expect(keysToInput(new Set(['KeyW']))).toEqual({ x: 0, z: -1, run: false });
    expect(keysToInput(new Set(['ArrowDown', 'ArrowRight']))).toEqual({ x: 1, z: 1, run: false });
    expect(keysToInput(new Set(['KeyA', 'ShiftLeft']))).toEqual({ x: -1, z: 0, run: true });
  });
  it('cancels opposite keys', () => {
    expect(keysToInput(new Set(['KeyA', 'KeyD', 'KeyW', 'KeyS']))).toEqual({
      x: 0,
      z: 0,
      run: false,
    });
  });
});

let latest: { current: MoveInput } | null = null;
function Harness() {
  const box = useRef<HTMLDivElement>(null);
  const input = useKeyboardInput(box);
  useEffect(() => {
    latest = input;
  }, [input]);
  return (
    <div>
      <div ref={box} tabIndex={0} data-testid="stage">
        <input aria-label="note" />
      </div>
      <button>outside</button>
    </div>
  );
}

describe('useKeyboardInput', () => {
  it('reacts only to keys pressed while the stage has the event, and clears on blur', () => {
    render(<Harness />);
    const stage = screen.getByTestId('stage');
    fireEvent.keyDown(stage, { code: 'KeyW' });
    expect(latest?.current).toEqual({ x: 0, z: -1, run: false });
    fireEvent.keyDown(stage, { code: 'ShiftLeft' });
    expect(latest?.current.run).toBe(true);
    fireEvent.keyUp(stage, { code: 'KeyW' });
    expect(latest?.current).toEqual({ x: 0, z: 0, run: true });
    fireEvent.keyDown(stage, { code: 'KeyD' });
    fireEvent.blur(stage);
    expect(latest?.current).toEqual({ x: 0, z: 0, run: false });
  });

  it('ignores keys outside the stage and never intercepts text fields or shortcuts', () => {
    render(<Harness />);
    fireEvent.keyDown(window, { code: 'KeyW' });
    fireEvent.keyDown(screen.getByRole('button', { name: 'outside' }), { code: 'KeyW' });
    expect(latest?.current).toEqual({ x: 0, z: 0, run: false });

    const typing = fireEvent.keyDown(screen.getByLabelText('note'), { code: 'KeyW' });
    expect(typing).toBe(true); // not preventDefault-ed
    expect(latest?.current.z).toBe(0);

    fireEvent.keyDown(screen.getByTestId('stage'), { code: 'KeyW', ctrlKey: true });
    expect(latest?.current.z).toBe(0);
  });

  it('prevents default only for handled keys', () => {
    render(<Harness />);
    const stage = screen.getByTestId('stage');
    expect(fireEvent.keyDown(stage, { code: 'ArrowDown' })).toBe(false);
    expect(fireEvent.keyDown(stage, { code: 'Tab' })).toBe(true);
    expect(fireEvent.keyDown(stage, { code: 'Space' })).toBe(true);
  });

  it('recognises editable targets', () => {
    expect(isEditableTarget(document.createElement('input'))).toBe(true);
    expect(isEditableTarget(document.createElement('textarea'))).toBe(true);
    expect(isEditableTarget(document.createElement('div'))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});
