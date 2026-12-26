import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '../i18n';

interface SettingsState {
  language: Language;
  setLanguage: (language: Language) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      setLanguage: (language) => set({ language }),
    }),
    {
      name: 'agilan.settings',
      partialize: (s) => ({ language: s.language }),
      // Ignore corrupted/foreign stored values rather than trusting them.
      merge: (persisted, current) => {
        const lang = (persisted as { language?: unknown } | null)?.language;
        return { ...current, language: isLanguage(lang) ? lang : current.language };
      },
    },
  ),
);
