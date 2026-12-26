import { useContext } from 'react';
import { EmbeddedContext, EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicEducation } from '../../types/portfolio.types';

/** Small date chip at the top of a record card. */
export const dateChip =
  'mb-2 inline-block rounded-full bg-sage px-3 py-0.5 text-sm font-semibold text-forest';

export function EducationSection({
  items,
  contentLang,
}: {
  items: PublicEducation[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  const embedded = useContext(EmbeddedContext);
  return (
    <Section id="education" title={t('sections.education')} contentLang={contentLang} wide>
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ul data-reveal="stagger" className={`grid gap-4 ${embedded ? '' : 'md:grid-cols-3'}`}>
          {items.map((e, i) => (
            <li key={i} className="card p-5">
              {(e.start || e.end) && (
                <p className={dateChip}>
                  {e.start ? formatPartialDate(e.start, language) : ''}
                  {e.start && e.end ? ' – ' : ''}
                  {e.end ? formatPartialDate(e.end, language) : ''}
                </p>
              )}
              <h3 className="text-xl font-bold">{e.qualification}</h3>
              {e.institution && <p className="text-muted">{e.institution}</p>}
              {e.status && <p className="text-sm text-muted">{e.status}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
