import { useEffect, useRef } from 'react';
import { scrollFraction } from '../../hooks/useScrollProgress';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Navigation } from './Navigation';
import { useTranslation } from '../../i18n/useTranslation';

// lucide-react ships no brand marks, so the LinkedIn glyph is inlined.
function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
      <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
    </svg>
  );
}

export function Header({ name, linkedin }: { name: string; linkedin?: string }) {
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
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 py-2 max-[359px]:px-3 sm:gap-3 sm:px-8">
        <a
          href="#top"
          aria-label={t('ui.home')}
          className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap font-display text-2xl font-extrabold tracking-tight text-forest no-underline"
        >
          {name}
        </a>
        <div className="flex items-center gap-2 max-[359px]:gap-1 sm:gap-3">
          <Navigation />
          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('ui.linkedin')}
              title={t('ui.linkedin')}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#0a66c2] text-white no-underline shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#004182] hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <LinkedInIcon />
            </a>
          )}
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
