import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicExperience } from '../../types/portfolio.types';
import { ART } from '../art';
import { dateChip } from './EducationSection';

export function ExperienceSection({
  items,
  contentLang,
}: {
  items: PublicExperience[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  /** "May 2023 – Present", "May 2023 – Jan 2025", "Present", or just the start for an ended role. */
  const period = (e: PublicExperience) => {
    const end = e.end ? formatPartialDate(e.end, language) : e.past ? '' : t('ui.present');
    const start = e.start ? formatPartialDate(e.start, language) : '';
    return [start, end].filter(Boolean).join(' – ');
  };
  return (
    <Section
      id="experience"
      title={t('sections.experience')}
      contentLang={contentLang}
      art={ART.mobile}
      wide
    >
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ol data-reveal="stagger" className="grid gap-4">
          {items.map((e, i) => (
            <li key={i} className="card p-5 sm:p-6">
              <p className={dateChip}>{period(e)}</p>
              <h3 className="text-xl font-bold">{e.role}</h3>
              <p className="text-muted">{e.organization}</p>
              {e.highlights && e.highlights.length > 0 && (
                <ul className="mt-3 grid list-disc gap-1.5 pl-5 marker:text-forest">
                  {e.highlights.map((h, j) => (
                    <li key={j}>{h}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
