import { useEffect, useRef } from 'react';
import { scrollFraction } from '../../hooks/useScrollProgress';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Navigation } from './Navigation';
import { useTranslation } from '../../i18n/useTranslation';

export function Header({ name }: { name: string }) {
  const { t } = useTranslation();
  const bar = useRef<HTMLDivElement>(null);
  // Thin bar along the header's lower edge that fills as the page is read. Decorative.
  useEffect(() => {
    const update = () => {
      const f = scrollFraction(
        window.scrollY,
        document.documentElement.scrollHeight,
        window.innerHeight,
      );
      if (bar.current) bar.current.style.scale = `${f} 1`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 py-2 sm:gap-3 sm:px-8">
        <a
          href="#top"
          aria-label={t('ui.home')}
          className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-display text-2xl font-extrabold tracking-tight text-forest no-underline"
        >
          {name}
        </a>
        <div className="flex items-center gap-2 sm:gap-3">
          <Navigation />
          <LanguageSwitcher compact />
        </div>
      </div>
      <div
        ref={bar}
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-[3px] origin-left scale-x-0 bg-forest"
      />
    </header>
  );
}
