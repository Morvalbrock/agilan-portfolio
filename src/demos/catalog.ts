import type { Industry } from '../data/showcase';
import type { AdminConfig } from './AdminDemo';
import type { BookingConfig } from './BookingDemo';
import type { ChatbotConfig } from './ChatbotDemo';
import type { SiteConfig } from './SiteDemo';
import type { StoreConfig } from './StoreDemo';
import { ASSISTANTS } from './data/assistants';
import { BOOKINGS } from './data/bookings';
import { DASHBOARDS } from './data/dashboards';
import { SITES } from './data/sites';
import { STORES } from './data/stores';

/** What the showcase needs to know about a demo, beyond its engine configuration. */
export interface DemoMeta {
  /** Unique; also the address (#demo/<id>) and the enquiry reference. */
  id: string;
  industry: Industry;
  /** Showcase card title: what kind of product this is. */
  name: string;
  summary: string;
}

export type DemoDef = DemoMeta &
  (
    | { engine: 'store'; config: StoreConfig }
    | { engine: 'booking'; config: BookingConfig }
    | { engine: 'site'; config: SiteConfig }
    | { engine: 'admin'; config: AdminConfig }
    | { engine: 'chatbot'; config: ChatbotConfig }
  );
export type Engine = DemoDef['engine'];

/** Every working demo. To add one, add a configuration to the matching file in ./data. */
export const DEMO_CATALOG: DemoDef[] = [
  ...STORES.map((d) => ({ ...d, engine: 'store' as const })),
  ...SITES.map((d) => ({ ...d, engine: 'site' as const })),
  ...BOOKINGS.map((d) => ({ ...d, engine: 'booking' as const })),
  ...DASHBOARDS.map((d) => ({ ...d, engine: 'admin' as const })),
  ...ASSISTANTS.map((d) => ({ ...d, engine: 'chatbot' as const })),
];

/** What a visitor can do in a demo, by engine. Shown on the card as "What you get". */
export const ENGINE_FEATURES: Record<Engine, { includes: string[]; stack: string[] }> = {
  store: {
    includes: [
      'Product search, category filter and price sorting',
      'Cart with quantities and running total',
      'Checkout and order confirmation, with no real payment',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  site: {
    includes: [
      'Home, listing, about and contact pages',
      'Listing with search and type filter',
      'Enquiry form that carries the chosen item',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  booking: {
    includes: [
      'Step-by-step booking with unavailable slots blocked',
      'Confirmation with a booking reference',
      'A "my bookings" list where a booking can be cancelled',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  admin: {
    includes: [
      'Sandbox sign-in with Admin and Staff permissions',
      'Records table with search, status filter and updates',
      'Key figures, weekly chart and notifications',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS'],
  },
  chatbot: {
    includes: [
      'Typed and suggested questions with streamed replies',
      'Answers only from the supplied information',
      'Hands over to a person instead of guessing',
    ],
    stack: ['React', 'TypeScript', 'LLM API (in production)'],
  },
};
