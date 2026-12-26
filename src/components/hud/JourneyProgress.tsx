import { useTranslation } from '../../i18n/useTranslation';
import { CHAPTER_IDS, type ChapterId } from '../../types/world.types';

export const visitedText = (template: string, n: number, total: number) =>
  template.replace('{n}', String(n)).replace('{total}', String(total));

/**
 * Where the visitor is: the current chapter's name and the visited count (hidden on narrow screens), plus a
 * progress strip along the bottom of the header. `progress` is distance along the path, 0..1.
 */
export function JourneyProgress({
  here,
  progress,
  visited,
}: {
  here: ChapterId | null;
  progress: number;
  visited: number;
}) {
  const { t } = useTranslation();
  const total = CHAPTER_IDS.length;
  const pct = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <>
      <div className="min-w-0 flex-1">
        <p className="hidden truncate text-sm sm:block">
          <span className="font-semibold text-forest">
            {here ? t(`chapters.${here}.title`) : '—'}
          </span>
          <span className="text-muted" aria-hidden="true">
            {' '}
            · {visited}/{total}
          </span>
        </p>
      </div>
      <div
        role="progressbar"
        aria-label={t('ui.journeyProgress')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${pct}%. ${visitedText(t('ui.visitedCount'), visited, total)}`}
        className="absolute inset-x-0 bottom-0 h-1 bg-line"
      >
        <div className="h-full bg-forest" style={{ width: `${pct}%` }} />
      </div>
    </>
  );
}
