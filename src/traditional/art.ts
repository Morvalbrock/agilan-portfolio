import type { Art } from '../components/common/Section';

/** Scenes cut from the owner's illustrated mockups (public/assets/images/illustrations). */
export const ART = {
  hero: { file: 'hero.webp', width: 1126, height: 774 },
  about: { file: 'about.webp', width: 422, height: 369 },
  mobile: { file: 'mobile.webp', width: 438, height: 369 },
  skills: { file: 'skills.webp', width: 399, height: 374 },
  web: { file: 'web.webp', width: 444, height: 362 },
  ai: { file: 'ai.webp', width: 468, height: 362 },
  growth: { file: 'growth.webp', width: 455, height: 362 },
  contact: { file: 'contact.webp', width: 361, height: 387 },
} satisfies Record<string, Art>;
