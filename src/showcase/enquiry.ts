import type { ShowcaseCategory, ShowcaseItem } from '../data/showcase';

/** What a visitor can ask for. `similar` is worded by category (website, app or solution). */
export const ENQUIRY_INTENTS = ['similar', 'customize', 'quote', 'consult'] as const;
export type EnquiryIntent = (typeof ENQUIRY_INTENTS)[number];

/** Translation key for an intent's label. */
export function intentKey(intent: EnquiryIntent, category: ShowcaseCategory): string {
  if (intent !== 'similar') return `showcase.intents.${intent}`;
  return `showcase.intents.${category === 'mobile' ? 'similarApp' : category === 'software' || category === 'ai' ? 'similarSolution' : 'similarWeb'}`;
}

export interface EnquiryText {
  subject: string;
  body: string;
}

/**
 * The message a visitor sends. It always carries the project name, category and reference so the enquiry
 * can be matched to a showcase entry. Labels are passed in already translated.
 */
export function enquiryText(
  item: Pick<ShowcaseItem, 'id' | 'name'>,
  intentLabel: string,
  categoryLabel: string,
): EnquiryText {
  return {
    subject: `${intentLabel}: ${item.name} [${item.id}]`,
    body: [
      intentLabel,
      '',
      `Project: ${item.name}`,
      `Category: ${categoryLabel}`,
      `Reference: ${item.id}`,
      '',
      'About my business and what I need:',
      '',
    ].join('\n'),
  };
}

export const mailLink = (email: string, { subject, body }: EnquiryText) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const whatsappLink = (phone: string, { body }: EnquiryText) =>
  `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(body)}`;
