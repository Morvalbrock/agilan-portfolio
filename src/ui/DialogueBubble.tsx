import { useTranslation } from '../i18n/useTranslation';
import type { ChapterId } from '../types/world.types';

/**
 * Agilan's line for the chapter he is standing at. The live region is always mounted so the line is
 * announced politely when it appears; the copy comes from the translated chapters.* strings. Kept compact
 * and low on the screen so it does not cover the avatar on short viewports.
 */
export function DialogueBubble({
  chapter,
  onOpen,
}: {
  chapter: ChapterId | null;
  onOpen: (c: ChapterId) => void;
}) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="dialogue"
      className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3"
    >
      {chapter && (
        <div className="pointer-events-auto flex w-full max-w-lg flex-col gap-2 min-[480px]:flex-row min-[480px]:items-end min-[480px]:gap-3 rounded-3xl border border-line bg-cream p-3 shadow-xl">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-muted">
              {t('ui.speaker')} · {t(`chapters.${chapter}.title`)}
            </p>
            <p data-testid="dialogue-text" className="text-base leading-snug">
              {t(`chapters.${chapter}.dialogue`)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpen(chapter)}
            className="min-h-11 shrink-0 rounded-full bg-forest px-4 text-sm text-cream"
          >
            {t('ui.openChapter')}
          </button>
        </div>
      )}
    </div>
  );
}
