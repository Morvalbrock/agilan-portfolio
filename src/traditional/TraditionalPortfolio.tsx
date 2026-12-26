import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { useDocumentLanguage } from '../hooks/useDocumentLanguage';
import { useInitialHashScroll } from '../hooks/useInitialHashScroll';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicData } from '../types/portfolio.types';
import { AboutSection } from './sections/AboutSection';
import { AchievementsSection } from './sections/AchievementsSection';
import { ContactSection } from './sections/ContactSection';
import { EducationSection } from './sections/EducationSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { HeroSection } from './sections/HeroSection';
import { InnovationSection } from './sections/InnovationSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { SkillsSection } from './sections/SkillsSection';

interface Props {
  data: PublicData;
  onStartJourney?: () => void;
}

export function TraditionalPortfolio({ data, onStartJourney }: Props) {
  const { t, language } = useTranslation();
  useDocumentLanguage(language);
  useInitialHashScroll();
  // Data-driven text is English-only today; mark it so screen readers pick the right voice.
  const contentLang = language === 'en' ? undefined : 'en';

  return (
    <>
      <a
        href="#main"
        className="absolute left-2 top-2 z-50 -translate-y-24 rounded-full bg-forest px-4 py-3 text-cream focus:translate-y-0"
      >
        {t('ui.skipToContent')}
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <HeroSection displayName={data.profile.displayName} onStartJourney={onStartJourney} />
        <AboutSection />
        <EducationSection items={data.education} contentLang={contentLang} />
        <ExperienceSection items={data.experience} contentLang={contentLang} />
        <SkillsSection skills={data.skills} contentLang={contentLang} />
        <ProjectsSection items={data.projects} contentLang={contentLang} />
        <InnovationSection />
        <AchievementsSection items={data.achievements} contentLang={contentLang} />
        <ContactSection contact={data.contact} />
      </main>
      <Footer name={data.profile.displayName} />
    </>
  );
}
