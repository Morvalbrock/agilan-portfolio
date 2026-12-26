import { useTranslation } from '../../i18n/useTranslation';
import type { JourneyMode } from '../../stores/useJourneyStore';

const HELP_KEYS = ['guided', 'keyboard', 'touch', 'interact'] as const;

/** The full control reference, shown under Help in the menu. */
export function ControlGuide() {
  const { t } = useTranslation();
  return (
    <ul className="flex list-disc flex-col gap-1 pl-5 text-sm">
      {HELP_KEYS.map((k) => (
        <li key={k}>{t(`guide.${k}`)}</li>
      ))}
    </ul>
  );
}

/** One-line tip for the current mode, shown until dismissed (the dismissal is remembered). */
export function ControlTip({
  mode,
  touch,
  onDismiss,
}: {
  mode: JourneyMode;
  touch: boolean;
  onDismiss: () => void;
}) {
  const { t } = useTranslation();
  const key = mode === 'guided' ? 'tipGuided' : touch ? 'tipTouch' : 'tipFree';
  return (
    <div
      role="note"
      data-testid="control-tip"
      className="fixed right-2 top-16 z-10 flex w-[calc(100vw-8.5rem)] max-w-xs flex-col gap-2 min-[480px]:flex-row min-[480px]:items-center rounded-2xl border border-line bg-cream p-2 pl-3 text-sm shadow"
    >
      <p className="min-w-0 flex-1">{t(`guide.${key}`)}</p>
      <button
        type="button"
        onClick={onDismiss}
        className="min-h-11 shrink-0 rounded-full bg-forest px-3 text-sm text-cream"
      >
        {t('ui.gotIt')}
      </button>
    </div>
  );
}
