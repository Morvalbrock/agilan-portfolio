import { Button, LinkButton } from '../../components/common/Button';
import { Illustration } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { ART } from '../art';

export interface HeroStat {
  value: string;
  /** Translation key of the label. */
  label: string;
}

interface Props {
  displayName: string;
  /** Provided only when the 3D journey is available; otherwise no inert button is rendered. */
  onStartJourney?: () => void;
  /** Figures derived from the published data; nothing is shown when there are none. */
  stats?: HeroStat[];
}

/** Soft green shapes in two corners, as in the mockups. Decorative. */
function Blobs() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      <path d="M0 0H20C19 7 12 8 8 13C5 17 3 20 0 20Z" className="fill-sage" />
      <path d="M0 0H15C14 5 9 6 6 9C4 12 2 14 0 14Z" className="fill-forest/35" />
      <path d="M100 100H80C82 94 88 94 92 90C96 87 97 84 100 83Z" className="fill-sage" />
      <path d="M100 100H87C89 96 93 96 96 93C98 91 99 90 100 89Z" className="fill-forest/35" />
    </svg>
  );
}

export function HeroSection({ displayName, onStartJourney, stats = [] }: Props) {
  const { t } = useTranslation();
  const role = t('profile.headline').split('|')[0]?.trim();
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[calc(100svh-4.1rem)] flex-col overflow-hidden"
    >
      <Blobs />
      <div className="fade-up relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-6 px-5 py-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h1 id="hero-title" className="text-6xl sm:text-8xl">
            {displayName}
          </h1>
          {role && <p className="pill mt-5 text-base sm:text-lg">{role}</p>}
          <p className="mt-6 max-w-md text-xl">{t('hero.subtitle')}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LinkButton href="#projects" className="px-7 py-3 text-lg">
              {t('ui.explore')}
            </LinkButton>
            {onStartJourney && (
              <Button variant="secondary" onClick={onStartJourney} className="px-7 py-3 text-lg">
                {t('ui.start')}
              </Button>
            )}
          </div>
          {stats.length > 0 && (
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col-reverse justify-end">
                  <dt className="text-sm font-medium text-muted">{t(s.label)}</dt>
                  <dd className="font-display text-4xl font-extrabold text-forest">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <Illustration art={ART.hero} className="mx-auto max-w-xl lg:max-w-none" />
      </div>
      <a
        href="#about"
        className="relative mx-auto mb-4 hidden min-h-11 flex-col items-center gap-1 text-sm font-medium text-forest no-underline sm:flex"
      >
        <span aria-hidden="true" className="block h-8 w-5 rounded-full border-2 border-forest">
          <span className="wheel mx-auto mt-1 block h-2 w-1 rounded-full bg-forest" />
        </span>
        {t('ui.scroll')}
      </a>
    </section>
  );
}
