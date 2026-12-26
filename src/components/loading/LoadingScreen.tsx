import { useTranslation } from '../../i18n/useTranslation';

/** Shown while the 3D code is downloading. The world is procedural, so there are no assets to count. */
export function LoadingScreen() {
  const { t } = useTranslation();
  return (
    <div role="status" className="flex h-full flex-col items-center justify-center gap-4 bg-cream">
      <span
        aria-hidden="true"
        className="inline-flex size-16 animate-pulse items-center justify-center rounded-full bg-forest font-display text-2xl font-bold text-cream motion-reduce:animate-none"
      >
        AS
      </span>
      <p className="font-medium text-forest">{t('ui.loadingWorld')}</p>
    </div>
  );
}
