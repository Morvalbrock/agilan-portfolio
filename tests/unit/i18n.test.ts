import { beforeEach, describe, expect, it } from 'vitest';
import en from '../../src/i18n/locales/en.json';
import ta from '../../src/i18n/locales/ta.json';
import { isLanguage, translate, translateList } from '../../src/i18n';
import { useSettingsStore } from '../../src/stores/useSettingsStore';

function keys(o: unknown, prefix = ''): string[] {
  if (Array.isArray(o)) return [prefix];
  if (typeof o === 'object' && o !== null)
    return Object.entries(o).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
  return [prefix];
}

describe('i18n', () => {
  it('en and ta define exactly the same keys', () => {
    expect(keys(ta).sort()).toEqual(keys(en).sort());
  });

  it('has no empty strings', () => {
    const empties = (o: unknown): number =>
      Array.isArray(o)
        ? o.filter((x) => x === '').length
        : typeof o === 'object' && o !== null
          ? Object.values(o).reduce<number>((n, v) => n + empties(v), 0)
          : o === ''
            ? 1
            : 0;
    expect(empties(en) + empties(ta)).toBe(0);
  });

  it('translates in both languages and falls back to the key', () => {
    expect(translate('en', 'ui.start')).toBe('Start My Journey');
    expect(translate('ta', 'ui.start')).toBe(ta.ui.start);
    expect(translate('en', 'no.such.key')).toBe('no.such.key');
  });

  it('keeps the workflow step list the same length in both languages', () => {
    expect(translateList('en', 'innovation.steps')).toHaveLength(9);
    expect(translateList('ta', 'innovation.steps')).toHaveLength(9);
  });

  it('validates language codes', () => {
    expect(isLanguage('ta')).toBe(true);
    expect(isLanguage('fr')).toBe(false);
  });
});

describe('settings store language persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    useSettingsStore.setState({ language: 'en' });
  });

  it('persists a language change to localStorage', () => {
    useSettingsStore.getState().setLanguage('ta');
    expect(JSON.parse(localStorage.getItem('agilan.settings') ?? '{}').state.language).toBe('ta');
  });

  it('rehydrates a stored language and ignores corrupt values', async () => {
    localStorage.setItem(
      'agilan.settings',
      JSON.stringify({ state: { language: 'ta' }, version: 0 }),
    );
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().language).toBe('ta');

    localStorage.setItem(
      'agilan.settings',
      JSON.stringify({ state: { language: 'xx' }, version: 0 }),
    );
    useSettingsStore.setState({ language: 'en' });
    await useSettingsStore.persist.rehydrate();
    expect(useSettingsStore.getState().language).toBe('en');
  });
});
