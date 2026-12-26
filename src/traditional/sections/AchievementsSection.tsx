import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicAchievement } from '../../types/portfolio.types';
import { ART } from '../art';
import { dateChip } from './EducationSection';

export function AchievementsSection({
  items,
  contentLang,
}: {
  items: PublicAchievement[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  return (
    <Section
      id="achievements"
      title={t('sections.achievements')}
      contentLang={contentLang}
      art={ART.growth}
    >
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ul data-reveal="stagger" className="grid gap-4">
          {items.map((a, i) => (
            <li key={i} className="card p-5">
              {a.date && <p className={dateChip}>{formatPartialDate(a.date, language)}</p>}
              <h3 className="text-lg font-bold">{a.title}</h3>
              {a.description && <p className="text-muted">{a.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
