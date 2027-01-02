import { Suspense, useEffect, useState } from 'react';
import { ArrowLeft, Monitor, Smartphone, Tablet } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { resolveShowcase } from '../data/showcase';
import { DemoView } from '../demos';
import { DEMO_CATALOG } from '../demos/catalog';
import { useDocumentLanguage } from '../hooks/useDocumentLanguage';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicData } from '../types/portfolio.types';
import { EnquiryMenu } from './EnquiryMenu';

const DEVICES = [
  { id: 'desktop', width: '100%', Icon: Monitor },
  { id: 'tablet', width: '820px', Icon: Tablet },
  { id: 'mobile', width: '390px', Icon: Smartphone },
] as const;
type Device = (typeof DEVICES)[number]['id'];

/**
 * One working demo at #demo/<id>, inside a frame whose width follows the chosen device. Demos lay
 * themselves out with container queries, so the frame width (not the browser width) drives their layout.
 */
export default function DemoPage({ demoId, data }: { demoId: string; data: PublicData }) {
  const { t, language } = useTranslation();
  useDocumentLanguage(language);
  const [device, setDevice] = useState<Device>('desktop');
  const item = resolveShowcase(data.projects).find((i) => i.demoId === demoId);
  const demo = DEMO_CATALOG.find((d) => d.id === demoId);

  // The page is selected by the URL hash, so in-page links must keep that hash: the skip link and
  // "back to top" point at <main>, whose id is the hash itself.
  const self = `demo/${demoId}`;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [demoId]);

  return (
    <>
      <a
        href={`#${self}`}
        className="absolute left-2 top-2 z-50 -translate-y-24 rounded-full bg-forest px-4 py-3 text-cream focus:translate-y-0"
      >
        {t('ui.skipToContent')}
      </a>
      <Header name={data.profile.displayName} linkedin={data.contact.linkedin} />
      <main id={self} tabIndex={-1} className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8">
        <a
          href="#portfolio"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-forest"
        >
          <ArrowLeft aria-hidden size={18} />
          {t('showcase.backToPortfolio')}
        </a>

        {!item || !demo ? (
          <h1 className="mt-4 text-4xl">{t('showcase.demoMissing')}</h1>
        ) : (
          <>
            <h1 lang={language === 'en' ? undefined : 'en'} className="mt-4 text-4xl sm:text-6xl">
              {item.name}
            </h1>
            <p className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="rounded-full bg-gold px-3 py-1 text-navy">
                {t(`showcase.classes.${item.classification}`)}
              </span>
              <span className="text-muted">
                {t(`showcase.categories.${item.category}`)} ·{' '}
                {t(`showcase.industries.${item.industry}`)}
              </span>
            </p>
            <p lang={language === 'en' ? undefined : 'en'} className="mt-4 max-w-3xl text-lg">
              {item.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl">{t('showcase.tryIt')}</h2>
              <div
                role="group"
                aria-label={t('showcase.previewSize')}
                className="inline-flex rounded-full border-2 border-forest p-1"
              >
                {DEVICES.map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={device === id}
                    onClick={() => setDevice(id)}
                    className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold ${
                      device === id ? 'bg-forest text-cream' : 'text-forest hover:bg-sage'
                    }`}
                  >
                    <Icon aria-hidden size={18} />
                    {t(`showcase.devices.${id}`)}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 rounded-card bg-sage/60 p-3 sm:p-5">
              <div
                data-testid="demo-frame"
                lang="en"
                className="@container mx-auto overflow-hidden rounded-xl border border-black/15 bg-white shadow-lg transition-[max-width] duration-300 motion-reduce:transition-none"
                style={{ maxWidth: DEVICES.find((d) => d.id === device)?.width }}
              >
                <Suspense fallback={<p className="p-8 text-center">{t('showcase.loadingDemo')}</p>}>
                  <DemoView demo={demo} />
                </Suspense>
              </div>
            </div>

            <section aria-labelledby="want-title" className="mt-10 max-w-xl">
              <h2 id="want-title" className="text-2xl">
                {t('showcase.wantThis')}
              </h2>
              <p className="mb-4 mt-2 text-muted">{t('showcase.wantThisBody')}</p>
              <EnquiryMenu item={item} contact={data.contact} open />
            </section>
          </>
        )}
      </main>
      <Footer name={data.profile.displayName} topHref={`#${self}`} />
    </>
  );
}
