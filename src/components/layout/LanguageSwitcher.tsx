import { LANGUAGES } from '../../i18n';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useTranslation } from '../../i18n/useTranslation';

/** `compact` shows a short label below 640 px; the full language name stays the accessible name. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { t, language } = useTranslation();
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  return (
    <div
      role="group"
      aria-label={t('ui.language')}
      className="flex shrink-0 rounded-full border-2 border-forest"
    >
      {LANGUAGES.map(({ code, label, short }) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
          className={`min-h-10 min-w-11 whitespace-nowrap rounded-full px-3 text-sm font-medium ${
            language === code ? 'bg-forest text-cream' : 'text-forest hover:bg-sage/30'
          }`}
        >
          {compact ? (
            <>
              <span aria-hidden="true" className="sm:hidden">
                {short}
              </span>
              <span className="sr-only sm:not-sr-only">{label}</span>
            </>
          ) : (
            label
          )}
        </button>
      ))}
    </div>
  );
}
