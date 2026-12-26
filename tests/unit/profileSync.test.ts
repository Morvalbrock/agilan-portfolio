import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/locales/en.json';
import { publicData } from '../../src/data';
import { formatPartialDate } from '../../src/utils/date';

describe('profile text', () => {
  it('English locale matches public.json (single source of truth)', () => {
    expect(en.profile.headline).toBe(publicData.profile.headline);
    expect(en.profile.location).toBe(publicData.profile.location);
    expect(en.profile.summary).toBe(publicData.profile.summary);
  });
});

describe('formatPartialDate', () => {
  it('formats year, month and passes through unknown input', () => {
    expect(formatPartialDate('2017', 'en')).toBe('2017');
    expect(formatPartialDate('2023-05', 'en')).toBe('May 2023');
    expect(formatPartialDate('soon', 'en')).toBe('soon');
  });
});
