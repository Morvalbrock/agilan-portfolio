import { LANGUAGES } from '../../i18n';
import { useSettingsStore } from '../../stores/useSettingsStore';
import { useTranslation } from '../../i18n/useTranslation';

export function LanguageSwitcher() {
  const { t, language } = useTranslation();
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  return (
    <div
      role="group"
      aria-label={t('ui.language')}
      className="flex shrink-0 rounded-full border-2 border-forest"
    >
      {LANGUAGES.map(({ code, label }) => (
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
          {label}
        </button>
      ))}
    </div>
  );
}
