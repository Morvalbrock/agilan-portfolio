import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicExperience } from '../../types/portfolio.types';

export function ExperienceSection({
  items,
  contentLang,
}: {
  items: PublicExperience[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  return (
    <Section id="experience" title={t('sections.experience')} contentLang={contentLang}>
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ol className="grid gap-4">
          {items.map((e, i) => (
            <li key={i} className="rounded-card border border-line bg-paper p-4">
              <h3 className="text-lg font-semibold">{e.role}</h3>
              <p>{e.organization}</p>
              <p className="text-sm text-muted">
                {formatPartialDate(e.start, language)} –{' '}
                {e.end ? formatPartialDate(e.end, language) : t('ui.present')}
              </p>
              {e.highlights && e.highlights.length > 0 && (
                <ul className="mt-2 list-disc pl-5">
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
