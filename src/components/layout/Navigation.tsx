import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';

export const SECTION_IDS = [
  'about',
  'education',
  'experience',
  'skills',
  'projects',
  'innovation',
  'achievements',
  'contact',
] as const;

export function Navigation() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <nav aria-label={t('ui.mainNav')} className="relative">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="section-nav"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-forest px-3 text-forest xl:hidden"
      >
        {open ? <X aria-hidden size={20} /> : <Menu aria-hidden size={20} />}
        <span>{open ? t('ui.closeMenu') : t('ui.menu')}</span>
      </button>
      <ul
        id="section-nav"
        className={`${
          open ? 'flex' : 'hidden'
        } absolute right-0 top-full z-20 mt-2 w-64 flex-col gap-1 rounded-card border border-line bg-paper p-2 shadow-lg xl:static xl:mt-0 xl:flex xl:w-auto xl:flex-row xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none`}
      >
        {SECTION_IDS.map((id) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 text-forest no-underline hover:bg-sage/30"
            >
              {t(`sections.${id}`)}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
