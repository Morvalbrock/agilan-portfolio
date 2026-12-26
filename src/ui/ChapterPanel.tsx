import { useEffect, useLayoutEffect, useRef, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicData } from '../types/portfolio.types';
import type { ChapterId } from '../types/world.types';
import { ChapterContent } from './ChapterContent';

const FOCUSABLE =
  'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex="0"]';

/** Keep Tab and Shift+Tab inside the dialog: wrap from the last control to the first and back. */
function trapTab(e: KeyboardEvent<HTMLElement>, root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
    (el) => el.offsetParent !== null,
  );
  const first = items[0];
  const last = items[items.length - 1];
  if (!first || !last) return;
  const at = document.activeElement;
  if (
    e.shiftKey &&
    (at === first || at === root || at === document.getElementById('chapter-panel-title'))
  ) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && at === last) {
    e.preventDefault();
    first.focus();
  }
}

interface Props {
  chapter: ChapterId;
  data: PublicData;
  onClose: () => void;
}

/**
 * The chapter's content as an accessible dialog: a floating card beside the scene on wide screens and a
 * bottom sheet on phones. Focus moves to its heading on open and returns to whatever opened it on close;
 * Escape closes it. The rest of the page is made inert by the host while it is open, so Tab cannot leave.
 */
export function ChapterPanel({ chapter, data, onClose }: Props) {
  const { t } = useTranslation();
  const heading = useRef<HTMLHeadingElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const opener = document.activeElement;
    heading.current?.focus();
    return () => {
      // Deferred: the host makes the page inert while this is open and lifts that in the same commit, so
      // focusing synchronously here would still hit an inert element and silently do nothing.
      setTimeout(() => {
        if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      }, 0);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-panel-title"
      data-testid="chapter-panel"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation();
          close.current();
        } else if (e.key === 'Tab') {
          trapTab(e, e.currentTarget);
        }
      }}
      className="fixed inset-x-0 bottom-0 z-30 flex max-h-[65vh] flex-col rounded-t-3xl border border-line bg-cream shadow-2xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:top-52 sm:max-h-none sm:w-[26rem] sm:rounded-3xl"
    >
      <div className="flex items-start justify-between gap-2 border-b border-line p-4">
        <h2
          id="chapter-panel-title"
          ref={heading}
          tabIndex={-1}
          className="text-xl font-bold outline-offset-4"
        >
          {t(`chapters.${chapter}.title`)}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('ui.close')}
          className="grid size-11 shrink-0 place-items-center rounded-full text-forest hover:bg-paper"
        >
          <X aria-hidden size={20} />
        </button>
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="chapter-panel-title"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
      >
        <ChapterContent chapter={chapter} data={data} />
      </div>
    </div>
  );
}
