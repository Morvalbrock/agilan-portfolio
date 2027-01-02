import { useTranslation } from '../../i18n/useTranslation';

export function Footer({ name, topHref = '#top' }: { name: string; topHref?: string }) {
  const { t } = useTranslation();
  return (
    <footer className="on-dark bg-forest py-10 text-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <div>
          <p className="font-display text-2xl font-extrabold">{name}</p>
          <p className="mt-2 text-sm opacity-90">
            © {new Date().getFullYear()} {name}. {t('footer.note')}
          </p>
        </div>
        <a
          href={topHref}
          className="inline-flex min-h-11 items-center rounded-full border-2 border-cream px-5 text-sm font-medium text-cream no-underline hover:bg-cream hover:text-forest"
        >
          {t('ui.backToTop')} <span aria-hidden="true">&nbsp;↑</span>
        </a>
      </div>
    </footer>
  );
}
