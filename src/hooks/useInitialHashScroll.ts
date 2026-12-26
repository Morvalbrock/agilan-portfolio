import { useEffect } from 'react';

/**
 * The browser tries to honour #hash before React has rendered, so the target does not exist yet.
 * Scroll to it once after the first mount so direct links like /#contact work.
 */
export function useInitialHashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, []);
}
