import { useCallback, useEffect, useRef, type RefObject } from 'react';

/** Page scroll as 0..1. Pure so it can be tested without a browser. */
export function scrollFraction(scrollY: number, scrollHeight: number, viewport: number): number {
  const max = scrollHeight - viewport;
  if (!(max > 0)) return 0;
  return Math.min(1, Math.max(0, scrollY / max));
}

/**
 * Natural window scroll mapped to journey progress. Listeners are passive, so it never traps scrolling.
 * `sync` re-reads the page right away (after a programmatic instant scroll) instead of waiting for the event.
 */
export function useScrollProgress(enabled: boolean): {
  progress: RefObject<number>;
  sync: () => void;
} {
  const progress = useRef(0);
  const sync = useCallback(() => {
    progress.current = scrollFraction(
      window.scrollY,
      document.documentElement.scrollHeight,
      window.innerHeight,
    );
  }, []);
  useEffect(() => {
    if (!enabled) return;
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [enabled, sync]);
  return { progress, sync };
}
