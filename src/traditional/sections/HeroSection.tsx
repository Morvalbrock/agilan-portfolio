import { MapPin } from 'lucide-react';
import { Button, LinkButton } from '../../components/common/Button';
import { useTranslation } from '../../i18n/useTranslation';

interface Props {
  displayName: string;
  /** Provided only when the 3D journey is available; otherwise no inert button is rendered. */
  onStartJourney?: () => void;
}

export function HeroSection({ displayName, onStartJourney }: Props) {
  const { t } = useTranslation();
  return (
    <section id="top" aria-labelledby="hero-title" className="py-14 sm:py-20">
      <div className="fade-up mx-auto w-full max-w-5xl px-4 sm:px-6">
        <p className="mb-2 font-display text-sm font-medium uppercase tracking-widest text-muted">
          {displayName}
        </p>
        <h1 id="hero-title" className="mb-4 text-4xl font-bold sm:text-6xl">
          {t('hero.greeting')}
        </h1>
        <p className="mb-3 max-w-2xl text-lg sm:text-xl">{t('hero.subtitle')}</p>
        <p className="mb-2 max-w-2xl font-medium text-forest">{t('profile.headline')}</p>
        <p className="mb-6 flex items-center gap-2 text-muted">
          <MapPin aria-hidden size={18} />
          {t('profile.location')}
        </p>
        <div className="flex flex-wrap gap-3">
          {onStartJourney && <Button onClick={onStartJourney}>{t('ui.start')}</Button>}
          <LinkButton href="#about" variant="secondary">
            {t('sections.about')}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
