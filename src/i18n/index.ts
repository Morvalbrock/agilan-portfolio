import en from './locales/en.json';
import ta from './locales/ta.json';

export type Language = 'en' | 'ta';

export const LANGUAGES: { code: Language; label: string; short: string }[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ta', label: 'தமிழ்', short: 'த' },
];

export const DEFAULT_LANGUAGE: Language = 'en';

const dictionaries: Record<Language, unknown> = { en, ta };

export function isLanguage(v: unknown): v is Language {
  return v === 'en' || v === 'ta';
}

function lookup(dict: unknown, key: string): unknown {
  let cur: unknown = dict;
  for (const part of key.split('.')) {
    if (typeof cur !== 'object' || cur === null) return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return cur;
}

/** Translate a dot-path key. Falls back to English, then to the key itself. */
export function translate(lang: Language, key: string): string {
  const v = lookup(dictionaries[lang], key);
  if (typeof v === 'string') return v;
  const fallback = lookup(dictionaries.en, key);
  return typeof fallback === 'string' ? fallback : key;
}

/** Translate a key whose value is a string array (e.g. workflow steps). */
export function translateList(lang: Language, key: string): string[] {
  const v = lookup(dictionaries[lang], key) ?? lookup(dictionaries.en, key);
  return Array.isArray(v) && v.every((x) => typeof x === 'string') ? (v as string[]) : [];
}
