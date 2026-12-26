import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { formatPartialDate } from '../../utils/date';
import type { PublicAchievement } from '../../types/portfolio.types';

export function AchievementsSection({
  items,
  contentLang,
}: {
  items: PublicAchievement[];
  contentLang?: string;
}) {
  const { t, language } = useTranslation();
  return (
    <Section id="achievements" title={t('sections.achievements')} contentLang={contentLang}>
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ul className="grid gap-4">
          {items.map((a, i) => (
            <li key={i} className="rounded-card border border-line bg-paper p-4">
              <h3 className="text-lg font-semibold">{a.title}</h3>
              {a.date && (
                <p className="text-sm text-muted">{formatPartialDate(a.date, language)}</p>
              )}
              {a.description && <p>{a.description}</p>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
