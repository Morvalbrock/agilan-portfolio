import { useEffect } from 'react';
import type { Language } from '../i18n';

/** Keep <html lang> in sync with the chosen UI language (screen readers, hyphenation, fonts). */
export function useDocumentLanguage(language: Language) {
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
}
