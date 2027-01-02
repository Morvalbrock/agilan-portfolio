import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Mail, MessageCircle, Search } from 'lucide-react';
import { LinkButton } from '../components/common/Button';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import {
  INDUSTRIES,
  SHOWCASE_CATEGORIES,
  matchesQuery,
  resolveShowcase,
  type Classification,
  type Industry,
  type ShowcaseCategory,
  type ShowcaseItem,
} from '../data/showcase';
import { DemoView } from '../demos';
import { DEMO_CATALOG, type DemoDef } from '../demos/catalog';
import { themeVars } from '../demos/theme';
import { useDocumentLanguage } from '../hooks/useDocumentLanguage';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicContact, PublicData } from '../types/portfolio.types';
import { EnquiryMenu } from './EnquiryMenu';
import { Mockup } from './Mockup';
import { mailLink, whatsappLink } from './enquiry';

type Filter = 'all' | ShowcaseCategory;

/** Real work is dark and working demos are gold: the label must never blur the two. */
const CLASS_STYLE: Record<Classification, string> = {
  client: 'bg-navy text-cream',
  personal: 'bg-forest text-cream',
  demo: 'bg-gold text-navy',
};
/** Order under "All": real work first, then the demos. */
const RANK: Record<Classification, number> = { client: 0, personal: 1, demo: 2 };

const field =
  'mt-1 block min-h-11 w-full rounded-full border-2 border-forest bg-paper px-4 text-base font-normal text-navy';

/**
 * The client-facing showcase at #portfolio: shipped work and working demos, searchable and filterable, each with a way to ask for something similar. No form; enquiries open email or WhatsApp.
 */
export default function ShowcasePage({ data }: { data: PublicData }) {
  const { t, list, language } = useTranslation();
  useDocumentLanguage(language);
  const [filter, setFilter] = useState<Filter>('all');
  const [industry, setIndustry] = useState<'all' | Industry>('all');
  const [query, setQuery] = useState('');
  const items = useMemo(
    () =>
      resolveShowcase(data.projects)
        .map((item, i) => ({ item, i }))
        .sort((a, b) => RANK[a.item.classification] - RANK[b.item.classification] || a.i - b.i)
        .map(({ item }) => item),
    [data.projects],
  );
  const shown = items.filter(
    (i) =>
      (filter === 'all' || i.category === filter) &&
      (industry === 'all' || i.industry === industry) &&
      matchesQuery(i, query),
  );
  // Card text is English-only today; mark it so screen readers pick the right voice.
  const contentLang = language === 'en' ? undefined : 'en';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const { email, phone } = data.contact;
  const general = {
    subject: t('showcase.emailSubject'),
    body: `${t('showcase.whatsappText')}\n`,
  };
  const steps = list('showcase.processSteps');
  const bodies = list('showcase.processBodies');
  const usedIndustries = INDUSTRIES.filter((x) => items.some((i) => i.industry === x));

  return (
    <>
      {/* The page is selected by the URL hash, so in-page links must keep it: they point at #portfolio. */}
      <a
        href="#portfolio"
        className="absolute left-2 top-2 z-50 -translate-y-24 rounded-full bg-forest px-4 py-3 text-cream focus:translate-y-0"
      >
        {t('ui.skipToContent')}
      </a>
      <Header name={data.profile.displayName} linkedin={data.contact.linkedin} />
      <main id="portfolio" tabIndex={-1}>
        <section aria-labelledby="portfolio-title" className="pb-14 pt-10 sm:pt-16">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <div className="fade-up">
              <h1 id="portfolio-title" className="text-5xl sm:text-7xl">
                {t('sections.portfolio')}
              </h1>
              <p className="pill mt-4">{t('showcase.tagline')}</p>
              <p className="mt-6 max-w-3xl text-lg">{t('showcase.intro')}</p>
            </div>

            <div className="mt-8 grid gap-3 sm:grid-cols-[minmax(0,1fr)_16rem]">
              <label className="relative block text-sm font-semibold text-forest">
                {t('showcase.search')}
                <Search
                  aria-hidden
                  size={18}
                  className="pointer-events-none absolute bottom-3.5 left-4 text-forest"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('showcase.searchHint')}
                  className={`${field} pl-11`}
                />
              </label>
              <label className="block text-sm font-semibold text-forest">
                {t('showcase.industry')}
                <select
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value as typeof industry)}
                  className={field}
                >
                  <option value="all">{t('showcase.allIndustries')}</option>
                  {usedIndustries.map((x) => (
                    <option key={x} value={x}>
                      {t(`showcase.industries.${x}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div
              role="group"
              aria-label={t('showcase.filterLabel')}
              className="mt-4 flex flex-wrap gap-2"
            >
              {(['all', ...SHOWCASE_CATEGORIES] as Filter[]).map((c) => {
                const count =
                  c === 'all' ? items.length : items.filter((i) => i.category === c).length;
                if (count === 0) return null;
                const active = filter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(c)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-forest px-4 text-sm font-semibold ${
                      active ? 'bg-forest text-cream' : 'text-forest hover:bg-sage'
                    }`}
                  >
                    {c === 'all' ? t('showcase.all') : t(`showcase.categories.${c}`)}
                    <span
                      className={`rounded-full px-2 text-xs ${active ? 'bg-cream text-forest' : 'bg-sage text-forest'}`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <p role="status" className="mt-4 text-sm text-muted">
              {shown.length === 0
                ? t('showcase.none')
                : t('showcase.showing').replace('{n}', String(shown.length))}
            </p>

            <ul className="mt-4 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {shown.map((item) => (
                <li key={item.id}>
                  <Card item={item} contentLang={contentLang} contact={data.contact} />
                </li>
              ))}
            </ul>

            <div className="card mt-8 p-5 shadow-none">
              <h2 className="text-xl">{t('showcase.legendTitle')}</h2>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {(['client', 'personal', 'demo'] as const).map((c) => (
                  <div key={c} className="flex items-start gap-3">
                    <dt
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${CLASS_STYLE[c]}`}
                    >
                      {t(`showcase.classes.${c}`)}
                    </dt>
                    <dd className="text-muted">{t(`showcase.legend.${c}`)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section aria-labelledby="process-title" className="bg-sage/60 py-14 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <h2 id="process-title" className="text-4xl sm:text-5xl">
              {t('showcase.processTitle')}
            </h2>
            <p className="pill mt-4 bg-paper">{t('showcase.processTagline')}</p>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {steps.map((s, i) => (
                <li key={s} className="card p-5">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-10 items-center justify-center rounded-full bg-forest font-display text-lg font-extrabold text-cream"
                  >
                    {i + 1}
                  </span>
                  <h3 className="mt-3 text-xl font-bold">{s}</h3>
                  <p className="mt-1 text-sm text-muted">{bodies[i]}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="quality-title" className="py-14 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <h2 id="quality-title" className="text-4xl sm:text-5xl">
              {t('showcase.qualityTitle')}
            </h2>
            <p className="pill mt-4">{t('showcase.qualityTagline')}</p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list('showcase.quality').map((q) => (
                <li key={q} className="card flex items-start gap-3 p-4">
                  <Check aria-hidden size={20} className="mt-0.5 shrink-0 text-forest" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {(email || phone) && (
          <section aria-labelledby="cta-title" className="pb-16 sm:pb-24">
            <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
              <div className="on-dark rounded-card bg-forest p-8 text-cream sm:p-12">
                {/* Inline colour: the global heading colour is unlayered and would win over a utility class. */}
                <h2
                  id="cta-title"
                  className="text-4xl sm:text-5xl"
                  style={{ color: 'var(--color-cream)' }}
                >
                  {t('showcase.ctaTitle')}
                </h2>
                <p className="mt-4 max-w-2xl text-lg">{t('showcase.ctaBody')}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {email && (
                    <a
                      href={mailLink(email, general)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-6 py-2 font-semibold text-forest no-underline hover:bg-gold"
                    >
                      <Mail aria-hidden size={18} />
                      {email}
                    </a>
                  )}
                  {phone && (
                    <a
                      href={whatsappLink(phone, general)}
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-cream px-6 py-2 font-semibold text-cream no-underline hover:bg-cream hover:text-forest"
                    >
                      <MessageCircle aria-hidden size={18} />
                      {t('showcase.whatsapp')}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer name={data.profile.displayName} topHref="#portfolio" />
    </>
  );
}

function Card({
  item,
  contentLang,
  contact,
}: {
  item: ShowcaseItem;
  contentLang?: string;
  contact: PublicContact;
}) {
  const { t } = useTranslation();
  const demo = item.demoId ? DEMO_CATALOG.find((d) => d.id === item.demoId) : undefined;
  const action = item.demoId
    ? { href: `#demo/${item.demoId}`, label: t('showcase.tryDemo') }
    : item.live
      ? { href: item.live, label: t('ui.demo'), external: true }
      : item.href
        ? {
            href: item.href,
            label: item.href === '#journey' ? t('ui.demo') : t('showcase.details'),
          }
        : undefined;
  return (
    <article className="card card-hover flex h-full flex-col overflow-hidden">
      {demo ? <DemoThumb demo={demo} /> : item.preview && <Mockup preview={item.preview} />}
      <div className="flex flex-1 flex-col p-5">
        <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className={`rounded-full px-2.5 py-1 ${CLASS_STYLE[item.classification]}`}>
            {t(`showcase.classes.${item.classification}`)}
          </span>
          {item.live && (
            <span className="rounded-full border border-forest px-2.5 py-0.5 text-forest">
              {t('showcase.live')}
            </span>
          )}
          <span className="text-muted">
            {t(`showcase.categories.${item.category}`)} ·{' '}
            {t(`showcase.industries.${item.industry}`)}
          </span>
        </p>
        <h2 lang={contentLang} className="mt-3 text-2xl font-bold">
          {item.name}
        </h2>
        <p lang={contentLang} className="mt-2 text-muted">
          {item.summary}
        </p>
        {item.includes.length > 0 && (
          <>
            <p className="mt-3 text-sm font-semibold">{t('showcase.includes')}</p>
            <ul lang={contentLang} className="mt-1 list-disc pl-5 text-sm">
              {item.includes.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </>
        )}
        {item.stack.length > 0 && (
          <p className="mt-3 text-sm">
            <strong>{t('ui.stack')}:</strong>{' '}
            <span lang={contentLang}>{item.stack.join(', ')}</span>
          </p>
        )}
        {(item.timeline || item.priceRange) && (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 text-sm">
            {item.timeline && (
              <>
                <dt className="font-semibold">{t('showcase.timeline')}</dt>
                <dd>{item.timeline}</dd>
              </>
            )}
            {item.priceRange && (
              <>
                <dt className="font-semibold">{t('showcase.price')}</dt>
                <dd>{item.priceRange}</dd>
              </>
            )}
          </dl>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-5">
          {action && (
            <LinkButton
              href={action.href}
              rel={action.external ? 'noopener noreferrer' : undefined}
              aria-label={`${action.label}: ${item.name}`}
              className="text-sm"
            >
              {action.label}
            </LinkButton>
          )}
          <EnquiryMenu item={item} contact={contact} />
        </div>
      </div>
    </article>
  );
}

/** Width the demo is laid out at inside a card preview, before it is scaled down to the card. */
const THUMB_WIDTH = 1040;

/**
 * The card picture for a demo is the demo itself, running, scaled down and inert. It is mounted only once
 * the card nears the screen. Until then, and where the browser cannot observe that, the demo's brand is
 * shown on its own colours.
 */
function DemoThumb({ demo }: { demo: DemoDef }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const { brand, theme } = demo.config;

  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === 'undefined' || typeof ResizeObserver === 'undefined')
      return;
    const fit = () => setScale(el.clientWidth / THUMB_WIDTH);
    const resize = new ResizeObserver(fit);
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        fit();
        resize.observe(el);
      },
      { rootMargin: '300px' },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      resize.disconnect();
    };
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      style={themeVars(theme)}
      className="relative aspect-[16/10] overflow-hidden border-b-2 border-forest"
    >
      {scale > 0 ? (
        <div
          inert
          lang="en"
          className="@container absolute left-0 top-0 origin-top-left [&_[data-demo-note]]:hidden"
          style={{ width: THUMB_WIDTH, transform: `scale(${scale})` }}
        >
          <Suspense fallback={null}>
            <DemoView demo={demo} preview />
          </Suspense>
        </div>
      ) : (
        <p className="flex h-full items-center justify-center bg-[var(--brand)] px-4 text-center font-display text-3xl font-extrabold text-[var(--on-brand)]">
          {brand}
        </p>
      )}
    </div>
  );
}
