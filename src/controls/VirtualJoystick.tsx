import { useRef, useState, type PointerEvent } from 'react';
import type { MoveInput } from '../character/character.types';
import { joystickVector } from './inputMath';

const IDLE: MoveInput = { x: 0, z: 0, run: false };

/**
 * On-screen movement stick for touch (and mouse). Reports a screen-relative move vector (up = -z) through
 * `onInput`. One pointer at a time; releasing, cancelling or losing capture always re-centres it. Keyboard
 * users have WASD, so it is hidden from assistive tech.
 */
export function VirtualJoystick({ onInput }: { onInput: (v: MoveInput) => void }) {
  const pad = useRef<HTMLDivElement>(null);
  const pointer = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });

  const release = () => {
    pointer.current = null;
    onInput(IDLE);
    setKnob({ x: 0, y: 0 });
  };

  const track = (e: PointerEvent<HTMLDivElement>) => {
    const el = pad.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const radius = r.width / 2;
    const dx = e.clientX - (r.left + radius);
    const dy = e.clientY - (r.top + r.height / 2);
    onInput(joystickVector(dx, dy, radius));
    const m = Math.min(1, Math.hypot(dx, dy) / radius);
    const a = Math.atan2(dy, dx);
    setKnob({ x: Math.cos(a) * m * radius * 0.6, y: Math.sin(a) * m * radius * 0.6 });
  };

  return (
    <div
      ref={pad}
      aria-hidden="true"
      data-testid="joystick"
      className="relative size-28 touch-none select-none rounded-full border-2 border-forest/60 bg-paper/70 backdrop-blur"
      onPointerDown={(e) => {
        if (pointer.current !== null) return;
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        track(e);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === pointer.current) track(e);
      }}
      onPointerUp={(e) => {
        if (e.pointerId === pointer.current) release();
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === pointer.current) release();
      }}
      onLostPointerCapture={release}
    >
      <div
        className="absolute left-1/2 top-1/2 -ml-6 -mt-6 size-12 rounded-full bg-forest shadow"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  );
}
