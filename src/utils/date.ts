import type { Language } from '../i18n';

const LOCALES: Record<Language, string> = { en: 'en-IN', ta: 'ta-IN' };

/** Format "YYYY" or "YYYY-MM" for display; returns the input unchanged if it does not match. */
export function formatPartialDate(value: string, lang: Language): string {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(value);
  if (!m) return value;
  if (!m[2]) return m[1] as string;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, 1));
  return new Intl.DateTimeFormat(LOCALES[lang], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(d);
}
