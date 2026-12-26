import { LanguageSwitcher } from './LanguageSwitcher';
import { Navigation } from './Navigation';
import { useTranslation } from '../../i18n/useTranslation';

export function Header() {
  const { t } = useTranslation();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-cream/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <a
          href="#top"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-forest px-3 font-display text-lg font-bold text-cream no-underline"
        >
          AS<span className="sr-only">. {t('ui.home')}</span>
        </a>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <Navigation />
        </div>
      </div>
    </header>
  );
}
