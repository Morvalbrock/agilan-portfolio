import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicEducation } from '../../types/portfolio.types';

export function EducationSection({
  items,
  contentLang,
}: {
  items: PublicEducation[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  return (
    <Section id="education" title={t('sections.education')} contentLang={contentLang}>
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ul className="grid gap-4">
          {items.map((e, i) => (
            <li key={i} className="rounded-card border border-line bg-paper p-4">
              <h3 className="text-lg font-semibold">{e.qualification}</h3>
              <p>{e.institution}</p>
              {(e.start || e.end) && (
                <p className="text-sm text-muted">
                  {e.start ? formatPartialDate(e.start, language) : ''}
                  {e.start && e.end ? ' – ' : ''}
                  {e.end ? formatPartialDate(e.end, language) : ''}
                </p>
              )}
              {e.status && <p className="text-sm text-muted">{e.status}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
