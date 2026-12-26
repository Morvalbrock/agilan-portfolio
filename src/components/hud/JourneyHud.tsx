import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LanguageSwitcher } from '../layout/LanguageSwitcher';
import { useTranslation } from '../../i18n/useTranslation';
import { CHAPTER_LABEL } from '../../journey/chapterLabels';
import type { JourneyMode } from '../../stores/useJourneyStore';
import { CHAPTER_IDS, type ChapterId } from '../../types/world.types';
import { assetPath } from '../../utils/assetPath';
import { ControlGuide } from './ControlGuide';
import { JourneyProgress } from './JourneyProgress';
import { ModeSwitcher } from './ModeSwitcher';

interface Props {
  here: ChapterId | null;
  progress: number;
  visited: number;
  /** Public resume path, when one is published. */
  resume?: string;
  onChapter: (id: ChapterId) => void;
  onMode: (m: JourneyMode) => void;
  onReset: () => void;
}

const item =
  'flex min-h-11 w-full items-center rounded-full px-4 text-left text-sm font-medium no-underline';

/**
 * Header for the 3D journey: logo, where you are, guided/free toggle, language, and a menu holding the
 * chapter list, help, reset, resume (only when published) and the way back to the traditional page.
 */
export function JourneyHud({ here, progress, visited, resume, onChapter, onMode, onReset }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // A press anywhere outside the menu closes it.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    toggle.current?.focus();
  };

  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-cream/95">
      <div className="flex items-center gap-1 px-2 py-1.5 sm:gap-3 sm:px-4">
        <a
          href="#top"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full bg-forest font-display text-lg font-bold text-cream no-underline"
        >
          AS<span className="sr-only">. {t('ui.home')}</span>
        </a>
        <JourneyProgress here={here} progress={progress} visited={visited} />
        <ModeSwitcher onMode={onMode} />
        <LanguageSwitcher compact />
        <div
          ref={wrap}
          className="relative shrink-0"
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.stopPropagation();
              close();
            }
          }}
        >
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="journey-menu"
            aria-label={t(open ? 'ui.closeMenu' : 'ui.menu')}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-forest text-forest"
          >
            {open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
          </button>
          {open && (
            <div
              id="journey-menu"
              className="absolute right-0 top-full mt-2 flex max-h-[calc(100dvh-4.5rem)] w-64 max-w-[calc(100vw-1rem)] flex-col gap-2 overflow-y-auto rounded-2xl border border-line bg-cream p-2 shadow-lg"
            >
              <nav aria-label={t('ui.chapters')} className="flex flex-col gap-1">
                {CHAPTER_IDS.map((id) => (
                  <button
                    key={id}
                    type="button"
                    aria-current={here === id ? 'location' : undefined}
                    onClick={() => {
                      onChapter(id);
                      close();
                    }}
                    className={`${item} ${here === id ? 'bg-forest text-cream' : 'text-forest hover:bg-sage/30'}`}
                  >
                    {t(CHAPTER_LABEL[id])}
                  </button>
                ))}
              </nav>
              <details className="rounded-2xl border border-line px-3 py-1">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm font-medium text-forest">
                  {t('ui.help')}
                </summary>
                <div className="pb-2">
                  <ControlGuide />
                </div>
              </details>
              <button
                type="button"
                onClick={() => {
                  onReset();
                  close();
                }}
                className={`${item} border-2 border-forest text-forest`}
              >
                {t('ui.reset')}
              </button>
              {resume && (
                <a href={assetPath(resume)} download className={`${item} text-forest underline`}>
                  {t('ui.downloadResume')}
                </a>
              )}
              <a href="#top" className={`${item} bg-forest text-cream`}>
                {t('ui.traditional')}
              </a>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
