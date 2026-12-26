import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import type { PublicSkills } from '../../types/portfolio.types';

function Group({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-2 text-lg font-semibold">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((s) => (
          <li key={s} className="rounded-full border border-line bg-paper px-3 py-1 text-sm">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkillsSection({
  skills,
  contentLang,
}: {
  skills: PublicSkills;
  contentLang?: string;
}) {
  const { t } = useTranslation();
  const empty = skills.professional.length + skills.learning.length === 0;
  return (
    <Section id="skills" title={t('sections.skills')} contentLang={contentLang}>
      {empty ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <div className="grid gap-6">
          <Group title={t('skillGroups.professional')} items={skills.professional} />
          <Group title={t('skillGroups.learning')} items={skills.learning} />
        </div>
      )}
    </Section>
  );
}
