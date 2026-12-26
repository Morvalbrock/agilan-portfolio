import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import type { PublicSkills } from '../../types/portfolio.types';
import { ART } from '../art';

function Group({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="mb-3 text-lg font-bold">{title}</h3>
      <ul data-reveal="stagger" className="flex flex-wrap gap-2">
        {items.map((s) => (
          <li
            key={s}
            className="rounded-full border border-line bg-paper px-4 py-1.5 font-medium shadow-sm"
          >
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
    <Section id="skills" title={t('sections.skills')} contentLang={contentLang} art={ART.skills}>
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
