import { DEMO_CATALOG, ENGINE_FEATURES, type Engine } from '../demos/catalog';
import type { PublicProject } from '../types/portfolio.types';

/**
 * The client-facing showcase at #portfolio. See docs/SHOWCASE.md for how to add an entry or a demo.
 *  - `projectId` entries point at a published project in public.json; their name, summary, features, stack
 *    and links are read from it, so the showcase can never say more than the published record.
 *  - every working demo in src/demos/catalog.ts is listed automatically, labelled as a demo.
 *  - every other entry is written here and must carry an honest `classification`.
 * No third-party screenshots or templates are used: demo cards show the running demo itself.
 */
export const SHOWCASE_CATEGORIES = [
  'ecommerce',
  'business',
  'booking',
  'software',
  'ai',
  'mobile',
] as const;
export type ShowcaseCategory = (typeof SHOWCASE_CATEGORIES)[number];

export const INDUSTRIES = [
  'retail',
  'fashion',
  'electronics',
  'home',
  'beauty',
  'sports',
  'food',
  'healthcare',
  'realEstate',
  'education',
  'travel',
  'manufacturing',
  'automotive',
  'services',
  'technology',
  'creative',
] as const;
export type Industry = (typeof INDUSTRIES)[number];

/**
 * What an entry really is. Never label a demo as client work.
 *  client: work done for a client or employer · personal: the owner's own shipped project ·
 *  demo: a working interactive demo in this site, with an invented brand and sample data.
 */
export const CLASSIFICATIONS = ['client', 'personal', 'demo'] as const;
export type Classification = (typeof CLASSIFICATIONS)[number];

export interface Palette {
  bg: string;
  ink: string;
  brand: string;
  accent: string;
}

export type BrowserLayout =
  | 'store'
  | 'product'
  | 'business'
  | 'gallery'
  | 'booking'
  | 'list'
  | 'scene'
  | 'story'
  | 'landing'
  | 'profile'
  | 'dashboard';
export type PhoneLayout = 'feed' | 'call' | 'scan' | 'shop' | 'auth' | 'calendar';

export type Preview =
  | { frame: 'browser'; layout: BrowserLayout; palette: Palette; animated?: boolean }
  | { frame: 'phone'; layout: PhoneLayout; palette: Palette }
  | { frame: 'flow'; steps: string[]; palette: Palette };

interface Base {
  id: string;
  category: ShowcaseCategory;
  industry: Industry;
  classification: Classification;
  /** Drawn preview for entries without a working demo. Demo cards show the demo itself. */
  preview?: Preview;
  /** Owner-supplied estimates. Leave unset until the owner confirms real figures. */
  timeline?: string;
  priceRange?: string;
}
interface ProjectEntry extends Base {
  projectId: string;
}
interface OwnEntry extends Base {
  name: string;
  summary: string;
  includes: string[];
  stack: string[];
  /** Id of a working demo in src/demos/catalog.ts (opens at #demo/<id>). */
  demoId?: string;
  /** In-site link, e.g. the 3D journey. */
  href?: string;
}
export type ShowcaseEntry = ProjectEntry | OwnEntry;

export interface ShowcaseItem extends Base {
  name: string;
  summary: string;
  includes: string[];
  stack: string[];
  demoId?: string;
  /** Public address of the running site, when there is one. */
  live?: string;
  /** In-site link to the full record or experience. */
  href?: string;
}

const P = {
  silk: { bg: '#fdf3ee', ink: '#4a1d2b', brand: '#8c2f4b', accent: '#e8b7a4' },
  studio: { bg: '#f4f6fb', ink: '#1c2540', brand: '#3554d1', accent: '#ffb86b' },
  estate: { bg: '#16181d', ink: '#f2efe9', brand: '#c9a86a', accent: '#3a3f4b' },
  journey: { bg: '#cfe8f2', ink: '#214e35', brand: '#5a9e5e', accent: '#e9b872' },
  techline: { bg: '#eaf0fb', ink: '#14244d', brand: '#183883', accent: '#e23b3b' },
  telth: { bg: '#e9f7f1', ink: '#10392c', brand: '#1f9d74', accent: '#e5533d' },
  weaver: { bg: '#fbf1e4', ink: '#43260f', brand: '#a8571c', accent: '#e9b872' },
} satisfies Record<string, Palette>;

const ENGINE_CATEGORY: Record<Engine, ShowcaseCategory> = {
  store: 'ecommerce',
  site: 'business',
  booking: 'booking',
  admin: 'software',
  chatbot: 'ai',
};

export const SHOWCASE: ShowcaseEntry[] = [
  // ── The owner's real projects ────────────────────────────────────────────────────────────────────
  {
    id: 'ungal-nesavalan',
    category: 'ecommerce',
    industry: 'fashion',
    classification: 'personal',
    projectId: 'ungal-nesavalan',
    preview: { frame: 'browser', layout: 'store', palette: P.silk },
  },
  {
    id: 'pb-outsourcing',
    category: 'business',
    industry: 'creative',
    classification: 'personal',
    projectId: 'pb-outsourcing',
    preview: { frame: 'browser', layout: 'business', palette: P.studio },
  },
  {
    id: 'estateframe-digital',
    category: 'business',
    industry: 'realEstate',
    classification: 'personal',
    projectId: 'estateframe-digital',
    preview: { frame: 'browser', layout: 'gallery', palette: P.estate },
  },
  {
    id: 'journey-portfolio',
    category: 'business',
    industry: 'technology',
    classification: 'personal',
    name: '3D journey portfolio',
    summary:
      'This site’s own interactive world: a character walks a 3D path through each chapter of the portfolio.',
    includes: [
      'Scroll-driven guided story and free exploration with keyboard, mouse and touch',
      'Procedural low-poly world and character, with no heavy model downloads',
      'Accessible text fallback, reduced-motion support and English and Tamil',
    ],
    stack: ['React', 'TypeScript', 'React Three Fiber', 'Three.js'],
    href: '#journey',
    preview: { frame: 'browser', layout: 'scene', palette: P.journey, animated: true },
  },
  // Mobile apps: only the owner's own work is listed here.
  {
    id: 'techline-x',
    category: 'mobile',
    industry: 'automotive',
    classification: 'client',
    projectId: 'techline-x',
    preview: { frame: 'phone', layout: 'feed', palette: P.techline },
  },
  {
    id: 'telth-care',
    category: 'mobile',
    industry: 'healthcare',
    classification: 'client',
    projectId: 'telth-care',
    preview: { frame: 'phone', layout: 'call', palette: P.telth },
  },
  {
    id: 'weaver-pro',
    category: 'mobile',
    industry: 'manufacturing',
    classification: 'client',
    projectId: 'weaver-pro',
    preview: { frame: 'phone', layout: 'scan', palette: P.weaver },
  },

  // ── Working demos, one entry per configuration in src/demos/catalog.ts ───────────────────────────
  ...DEMO_CATALOG.map((d): ShowcaseEntry => ({
    id: d.id,
    category: ENGINE_CATEGORY[d.engine],
    industry: d.industry,
    classification: 'demo',
    name: d.name,
    summary: d.summary,
    ...ENGINE_FEATURES[d.engine],
    demoId: d.id,
  })),
];

/** Merge the entries with the published projects. An entry whose project is not published is dropped. */
export function resolveShowcase(
  projects: PublicProject[],
  entries: ShowcaseEntry[] = SHOWCASE,
): ShowcaseItem[] {
  const byId = new Map(projects.map((p) => [p.id, p]));
  const out: ShowcaseItem[] = [];
  for (const e of entries) {
    if ('projectId' in e) {
      const p = byId.get(e.projectId);
      if (!p) continue;
      out.push({
        id: e.id,
        category: e.category,
        industry: e.industry,
        classification: e.classification,
        preview: e.preview,
        timeline: e.timeline,
        priceRange: e.priceRange,
        name: p.name,
        summary: p.summary,
        includes: (p.features ?? []).slice(0, 3),
        stack: p.stack ?? [],
        live: p.links?.demo,
        href: `#project-${p.id}`,
      });
    } else {
      out.push({ ...e });
    }
  }
  return out;
}

/** Free-text match over the fields a visitor would search by. */
export function matchesQuery(item: ShowcaseItem, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const hay = [
    item.name,
    item.summary,
    item.industry,
    item.category,
    ...item.stack,
    ...item.includes,
  ]
    .join(' ')
    .toLowerCase();
  return words.every((w) => hay.includes(w));
}
