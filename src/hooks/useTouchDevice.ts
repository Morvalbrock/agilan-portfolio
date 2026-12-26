import { useState } from 'react';

export function detectTouch(): boolean {
  return navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches;
}

/** Whether the device has a touch screen. Evaluated once on first render. */
export function useTouchDevice(): boolean {
  const [touch] = useState(detectTouch);
  return touch;
}
