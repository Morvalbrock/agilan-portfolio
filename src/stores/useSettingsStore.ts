import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_LANGUAGE, isLanguage, type Language } from '../i18n';

interface SettingsState {
  language: Language;
  /** The first-visit control tip has been dismissed. */
  guideSeen: boolean;
  setLanguage: (language: Language) => void;
  dismissGuide: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: DEFAULT_LANGUAGE,
      guideSeen: false,
      setLanguage: (language) => set({ language }),
      dismissGuide: () => set({ guideSeen: true }),
    }),
    {
      name: 'agilan.settings',
      partialize: (s) => ({ language: s.language, guideSeen: s.guideSeen }),
      // Ignore corrupted/foreign stored values rather than trusting them.
      merge: (persisted, current) => {
        const stored = persisted as { language?: unknown; guideSeen?: unknown } | null;
        const lang = stored?.language;
        return {
          ...current,
          language: isLanguage(lang) ? lang : current.language,
          guideSeen: stored?.guideSeen === true,
        };
      },
    },
  ),
);
