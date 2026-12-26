import { Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';

export function AboutSection() {
  const { t } = useTranslation();
  return (
    <Section id="about" title={t('sections.about')}>
      <p className="max-w-3xl text-lg">{t('profile.summary')}</p>
    </Section>
  );
}
