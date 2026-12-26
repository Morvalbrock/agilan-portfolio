import { describe, expect, it } from 'vitest';
import { publicData } from '../../src/data';
import { validatePublicData } from '../../src/data/validatePublic';

const base = () => structuredClone(publicData) as unknown as Record<string, unknown>;

describe('public data', () => {
  it('shipped public.json is valid', () => {
    const r = validatePublicData(publicData);
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
  });

  it('rejects draft-only fields so unapproved/confidential data cannot slip in', () => {
    const d = base();
    d.projects = [{ id: 'x', name: 'X', summary: 's', approved: false, confidential: true }];
    const r = validatePublicData(d);
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toMatch(/unexpected key "approved"/);
    expect(r.errors.join('\n')).toMatch(/unexpected key "confidential"/);
  });

  it('rejects null placeholders and unknown top-level keys', () => {
    const d = base();
    d.contact = { email: null };
    d.note = 'draft';
    const r = validatePublicData(d);
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toMatch(/contact\.email/);
    expect(r.errors.join('\n')).toMatch(/unexpected key "note"/);
  });

  it('rejects non-https links, bad emails and escaping paths', () => {
    const d = base();
    d.contact = { email: 'nope', github: 'http://github.com/x', resume: '../secret.pdf' };
    d.projects = [
      {
        id: 'p',
        name: 'P',
        summary: 's',
        links: { demo: 'javascript:alert(1)' },
        screenshots: [{ src: 'assets/images/projects/../../x.png', alt: 'a' }],
      },
    ];
    const r = validatePublicData(d).errors.join('\n');
    expect(r).toMatch(/contact\.email/);
    expect(r).toMatch(/contact\.github/);
    expect(r).toMatch(/contact\.resume/);
    expect(r).toMatch(/links\.demo/);
    expect(r).toMatch(/screenshots\[0\]\.src/);
  });

  it('accepts a fully populated, approved-style record', () => {
    const d = base();
    d.experience = [
      { organization: 'Org', role: 'Dev', start: '2023-05', highlights: ['Built things'] },
    ];
    d.projects = [
      { id: 'demo-app', name: 'Demo', summary: 's', links: { source: 'https://github.com/x/y' } },
    ];
    d.contact = { email: 'a@b.co', resume: 'assets/documents/resume.pdf' };
    expect(validatePublicData(d)).toEqual({ ok: true, errors: [] });
  });

  it('rejects duplicate project ids and bad dates', () => {
    const d = base();
    d.projects = [
      { id: 'a', name: 'A', summary: 's' },
      { id: 'a', name: 'B', summary: 's' },
    ];
    d.experience = [{ organization: 'O', role: 'R', start: '2023-13' }];
    const r = validatePublicData(d).errors.join('\n');
    expect(r).toMatch(/duplicate id/);
    expect(r).toMatch(/experience\[0\]\.start/);
  });
});
