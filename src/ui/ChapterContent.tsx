import { EmbeddedContext } from '../components/common/Section';
import { useTranslation } from '../i18n/useTranslation';
import { AboutSection } from '../traditional/sections/AboutSection';
import { AchievementsSection } from '../traditional/sections/AchievementsSection';
import { ContactSection } from '../traditional/sections/ContactSection';
import { EducationSection } from '../traditional/sections/EducationSection';
import { ExperienceSection } from '../traditional/sections/ExperienceSection';
import { InnovationSection } from '../traditional/sections/InnovationSection';
import { ProjectsSection } from '../traditional/sections/ProjectsSection';
import { SkillsSection } from '../traditional/sections/SkillsSection';
import type { PublicData } from '../types/portfolio.types';
import type { ChapterId } from '../types/world.types';

/**
 * A chapter's information, rendered by the same components as the traditional page so the 3D journey can
 * never say something the accessible page does not (and empty chapters show the same honest empty state).
 */
export function ChapterContent({ chapter, data }: { chapter: ChapterId; data: PublicData }) {
  const { language } = useTranslation();
  const contentLang = language === 'en' ? undefined : 'en';
  let body;
  switch (chapter) {
    case 'welcome':
      body = <AboutSection />;
      break;
    case 'education':
      body = <EducationSection items={data.education} contentLang={contentLang} />;
      break;
    case 'career':
      body = <ExperienceSection items={data.experience} contentLang={contentLang} />;
      break;
    case 'skills':
      body = <SkillsSection skills={data.skills} contentLang={contentLang} />;
      break;
    case 'projects':
      body = <ProjectsSection items={data.projects} contentLang={contentLang} />;
      break;
    case 'innovation':
      body = <InnovationSection />;
      break;
    case 'achievements':
      body = <AchievementsSection items={data.achievements} contentLang={contentLang} />;
      break;
    case 'contact':
      body = <ContactSection contact={data.contact} />;
      break;
  }
  return <EmbeddedContext.Provider value={true}>{body}</EmbeddedContext.Provider>;
}
