import { useRef } from 'react';
import { Footer } from '../components/layout/Footer';
import { Header } from '../components/layout/Header';
import { useDocumentLanguage } from '../hooks/useDocumentLanguage';
import { useInitialHashScroll } from '../hooks/useInitialHashScroll';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicData } from '../types/portfolio.types';
import { AboutSection } from './sections/AboutSection';
import { AchievementsSection } from './sections/AchievementsSection';
import { ContactSection } from './sections/ContactSection';
import { EducationSection } from './sections/EducationSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { HeroSection, type HeroStat } from './sections/HeroSection';
import { InnovationSection } from './sections/InnovationSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { SkillsSection } from './sections/SkillsSection';

/** Headline figures, each derived from the published records so they can never drift from them. */
function heroStats(data: PublicData): HeroStat[] {
  const stats: HeroStat[] = [];
  const first = data.experience
    .map((e) => e.start)
    .filter((s): s is string => Boolean(s))
    .sort()[0];
  if (first) {
    const [y, m = '01'] = first.split('-');
    const now = new Date();
    const months = (now.getFullYear() - Number(y)) * 12 + (now.getMonth() + 1 - Number(m));
    const years = Math.floor(months / 12);
    if (years >= 1) stats.push({ value: `${years}+`, label: 'stats.years' });
  }
  if (data.projects.length > 0)
    stats.push({ value: String(data.projects.length), label: 'stats.projects' });
  const live = data.projects.filter((p) => p.links?.demo).length;
  if (live > 0) stats.push({ value: String(live), label: 'stats.live' });
  return stats;
}

interface Props {
  data: PublicData;
  onStartJourney?: () => void;
}

export function TraditionalPortfolio({ data, onStartJourney }: Props) {
  const { t, language } = useTranslation();
  useDocumentLanguage(language);
  useInitialHashScroll();
  const main = useRef<HTMLElement>(null);
  useScrollReveal(main);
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
      <Header name={data.profile.displayName} linkedin={data.contact.linkedin} />
      <main id="main" ref={main} tabIndex={-1}>
        <HeroSection
          displayName={data.profile.displayName}
          onStartJourney={onStartJourney}
          stats={heroStats(data)}
        />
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
