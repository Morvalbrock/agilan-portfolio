import { describe, expect, it } from 'vitest';
import { publicData } from '../../src/data';
import {
  CLASSIFICATIONS,
  INDUSTRIES,
  SHOWCASE,
  SHOWCASE_CATEGORIES,
  matchesQuery,
  resolveShowcase,
} from '../../src/data/showcase';
import { answer } from '../../src/demos/answer';
import { DEMO_CATALOG } from '../../src/demos/catalog';
import en from '../../src/i18n/locales/en.json';
import { enquiryText, intentKey, mailLink, whatsappLink } from '../../src/showcase/enquiry';

describe('showcase data', () => {
  const items = resolveShowcase(publicData.projects);

  it('has unique ids, and a label for every category, industry and classification', () => {
    expect(new Set(SHOWCASE.map((e) => e.id)).size).toBe(SHOWCASE.length);
    for (const c of SHOWCASE_CATEGORIES) {
      expect(
        items.some((i) => i.category === c),
        c,
      ).toBe(true);
      expect(en.showcase.categories[c]).toBeTruthy();
    }
    for (const x of INDUSTRIES) expect(en.showcase.industries[x]).toBeTruthy();
    for (const c of CLASSIFICATIONS) expect(en.showcase.classes[c]).toBeTruthy();
  });

  it('every project entry points at a published project and takes its text from it', () => {
    for (const e of SHOWCASE) {
      if (!('projectId' in e)) continue;
      const p = publicData.projects.find((x) => x.id === e.projectId);
      expect(p, e.projectId).toBeDefined();
      const item = items.find((i) => i.id === e.id);
      expect(item?.name).toBe(p?.name);
      expect(item?.summary).toBe(p?.summary);
      expect(item?.live).toBe(p?.links?.demo);
    }
  });

  it('only entries backed by a published project are labelled client work', () => {
    for (const e of SHOWCASE) {
      if (e.classification === 'client') expect('projectId' in e, e.id).toBe(true);
    }
    expect(resolveShowcase([]).some((i) => i.classification === 'client')).toBe(false);
  });

  it('labels an entry "demo" exactly when it has a working demo, and every demo is registered', () => {
    for (const i of items) {
      expect(i.classification === 'demo', i.id).toBe(Boolean(i.demoId));
    }
    const used = items.map((i) => i.demoId).filter(Boolean);
    expect(new Set(used).size).toBe(used.length);
    expect(used.sort()).toEqual(DEMO_CATALOG.map((d) => d.id).sort());
  });

  it('has 15 online stores, 5 or 6 demos in every other domain, and only real apps under mobile', () => {
    const demos = (c: string) => items.filter((i) => i.category === c && i.demoId).length;
    expect(demos('ecommerce')).toBe(15);
    for (const c of ['business', 'booking', 'software', 'ai']) {
      expect(demos(c), c).toBeGreaterThanOrEqual(5);
      expect(demos(c), c).toBeLessThanOrEqual(6);
    }
    const mobile = items.filter((i) => i.category === 'mobile');
    expect(mobile.map((i) => i.id).sort()).toEqual(['techline-x', 'telth-care', 'weaver-pro']);
    expect(mobile.every((i) => i.classification === 'client')).toBe(true);
  });

  it('publishes no timeline or price until the owner supplies real figures', () => {
    for (const i of items) {
      expect(i.timeline, i.id).toBeUndefined();
      expect(i.priceRange, i.id).toBeUndefined();
    }
  });

  it('every item has a summary and a list of what is included', () => {
    for (const i of items) {
      expect(i.summary.length, i.id).toBeGreaterThan(20);
      expect(i.includes.length, i.id).toBeGreaterThan(0);
    }
  });

  it('searches name, summary, stack and industry, requiring every word', () => {
    const store = items.find((i) => i.id === 'store-sarees')!;
    expect(matchesQuery(store, '')).toBe(true);
    expect(matchesQuery(store, 'STORE cart')).toBe(true);
    expect(matchesQuery(store, 'fashion')).toBe(true);
    expect(matchesQuery(store, 'store flutter')).toBe(false);
  });
});

describe('enquiry links', () => {
  const item = { id: 'store-sarees', name: 'Saree store' };

  it('words "similar" by category', () => {
    expect(intentKey('similar', 'ecommerce')).toBe('showcase.intents.similarWeb');
    expect(intentKey('similar', 'mobile')).toBe('showcase.intents.similarApp');
    expect(intentKey('similar', 'software')).toBe('showcase.intents.similarSolution');
    expect(intentKey('quote', 'ecommerce')).toBe('showcase.intents.quote');
  });

  it('carries the project name, category and reference', () => {
    const text = enquiryText(item, 'Request a quotation', 'Websites');
    expect(text.subject).toBe('Request a quotation: Saree store [store-sarees]');
    expect(text.body).toContain('Project: Saree store');
    expect(text.body).toContain('Category: Websites');
    expect(text.body).toContain('Reference: store-sarees');

    const mail = new URL(mailLink('a@b.co', text));
    expect(mail.protocol).toBe('mailto:');
    expect(mail.searchParams.get('subject')).toBe(text.subject);
    expect(mail.searchParams.get('body')).toBe(text.body);

    const wa = new URL(whatsappLink('+91 98765 43210', text));
    expect(wa.origin + wa.pathname).toBe('https://wa.me/919876543210');
    expect(wa.searchParams.get('text')).toContain('Reference: store-sarees');
  });
});

describe('support assistant answers', () => {
  it('answers from the help file and raises a ticket instead of guessing', () => {
    const bot = DEMO_CATALOG.find((d) => d.id === 'ai-store-support');
    if (bot?.engine !== 'chatbot') throw new Error('missing');
    const ask = (q: string) => answer(bot.config.help, q, bot.config.handover, 4211);
    expect(ask('How long does delivery take?')).toMatch(/dispatched within 2 working days/);
    expect(ask('Can I get a REFUND?')).toMatch(/return an unused item/);
    expect(ask('Do you sell furniture?')).toMatch(/will not guess.*SUP-4211/);
  });
});
