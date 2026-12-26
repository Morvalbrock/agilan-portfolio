import type { ChapterId } from '../types/world.types';

/** Short translated label per chapter. The welcome chapter hosts the profile summary, so it reuses "About". */
export const CHAPTER_LABEL: Record<ChapterId, string> = {
  welcome: 'sections.about',
  education: 'sections.education',
  career: 'sections.experience',
  skills: 'sections.skills',
  projects: 'sections.projects',
  innovation: 'sections.innovation',
  achievements: 'sections.achievements',
  contact: 'sections.contact',
};
