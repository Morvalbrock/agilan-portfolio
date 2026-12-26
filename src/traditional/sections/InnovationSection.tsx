import { Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { ART } from '../art';

export function InnovationSection() {
  const { t, list } = useTranslation();
  const steps = list('innovation.steps');
  return (
    <Section id="innovation" title={t('sections.innovation')} art={ART.ai}>
      <p className="mb-5 max-w-xl text-lg">{t('innovation.intro')}</p>
      <ol data-reveal="stagger" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={i} className="card flex items-center gap-2.5 p-2.5 shadow-none">
            <span
              aria-hidden
              className="grid size-8 shrink-0 place-items-center rounded-full bg-forest text-sm font-bold text-cream"
            >
              {i + 1}
            </span>
            <span className="font-medium">{s}</span>
          </li>
        ))}
      </ol>
    </Section>
  );
}
