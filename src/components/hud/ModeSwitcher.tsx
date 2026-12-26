import { Compass, Route } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { useJourneyStore, type JourneyMode } from '../../stores/useJourneyStore';

const ICON = { guided: Route, free: Compass } as const;

/** Guided / free toggle. Icons only on narrow screens; the accessible name is always the full label. */
export function ModeSwitcher({ onMode }: { onMode: (m: JourneyMode) => void }) {
  const { t } = useTranslation();
  const mode = useJourneyStore((s) => s.mode);
  return (
    <div
      role="group"
      aria-label={t('ui.mode')}
      className="flex shrink-0 rounded-full border-2 border-forest"
    >
      {(['guided', 'free'] as const).map((m) => {
        const Icon = ICON[m];
        return (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            aria-label={t(`ui.${m}`)}
            title={t(`ui.${m}`)}
            onClick={() => onMode(m)}
            className={`inline-flex min-h-10 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-medium ${
              mode === m ? 'bg-forest text-cream' : 'text-forest hover:bg-sage/30'
            }`}
          >
            <Icon aria-hidden size={18} />
            <span className="hidden lg:inline">{t(`ui.${m}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
