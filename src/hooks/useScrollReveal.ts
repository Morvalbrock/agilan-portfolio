import { useEffect, type RefObject } from 'react';

/**
 * Reveals every `[data-reveal]` element inside `root` the first time it scrolls into view, by setting
 * `data-shown`. The hidden state only applies once `reveal-on` is set here, so without JavaScript, without
 * IntersectionObserver, or with reduced motion, everything is simply visible.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-shown', '');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    el.classList.add('reveal-on');
    el.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n));
    return () => {
      io.disconnect();
      el.classList.remove('reveal-on');
    };
  }, [root]);
}
