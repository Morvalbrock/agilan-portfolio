import { Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';

export function InnovationSection() {
  const { t, list } = useTranslation();
  const steps = list('innovation.steps');
  return (
    <Section id="innovation" title={t('sections.innovation')}>
      <p className="mb-4 max-w-3xl">{t('innovation.intro')}</p>
      <ol className="grid gap-2 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li
            key={i}
            className="flex items-center gap-3 rounded-card border border-line bg-paper p-3"
          >
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-gold font-bold text-navy"
            >
              {i + 1}
            </span>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
