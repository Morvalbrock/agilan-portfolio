import { Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { ART } from '../art';

export function AboutSection() {
  const { t } = useTranslation();
  return (
    <Section id="about" title={t('sections.about')} art={ART.about}>
      <p className="max-w-xl text-xl font-medium text-forest">{t('profile.summary')}</p>
      <p className="mt-4 max-w-xl text-lg">{t('about.body')}</p>
    </Section>
  );
}
