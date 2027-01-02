import { Mail, MessageCircle } from 'lucide-react';
import type { ShowcaseItem } from '../data/showcase';
import { useTranslation } from '../i18n/useTranslation';
import type { PublicContact } from '../types/portfolio.types';
import { ENQUIRY_INTENTS, enquiryText, intentKey, mailLink, whatsappLink } from './enquiry';

const option =
  'flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-forest no-underline hover:bg-sage';

/**
 * "Request similar project": the ways a visitor can enquire about one showcase entry. Each option opens
 * the visitor's own email or WhatsApp with the project name, category and reference filled in. There is no
 * form and nothing is sent from this site. Renders nothing when no contact detail is published.
 */
export function EnquiryMenu({
  item,
  contact,
  open = false,
}: {
  item: ShowcaseItem;
  contact: PublicContact;
  /** Start expanded (used on the demo page). */
  open?: boolean;
}) {
  const { t } = useTranslation();
  const { email, phone } = contact;
  if (!email && !phone) return null;
  const category = t(`showcase.categories.${item.category}`);
  const text = (label: string) => enquiryText(item, label, category);
  const similar = t(intentKey('similar', item.category));

  return (
    <details open={open} className="group w-full rounded-xl border-2 border-forest">
      <summary
        aria-label={`${t('showcase.request')}: ${item.name}`}
        className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-[0.6rem] px-4 text-sm font-semibold text-forest hover:bg-sage [&::-webkit-details-marker]:hidden"
      >
        {t('showcase.request')}
        <span aria-hidden="true" className="transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>
      <ul className="border-t border-line p-1">
        {email &&
          ENQUIRY_INTENTS.map((intent) => {
            const label = t(intentKey(intent, item.category));
            return (
              <li key={intent}>
                <a href={mailLink(email, text(label))} className={option}>
                  <Mail aria-hidden size={16} className="shrink-0" />
                  {label}
                </a>
              </li>
            );
          })}
        {phone && (
          <li>
            <a
              href={whatsappLink(phone, text(similar))}
              rel="noopener noreferrer"
              className={option}
            >
              <MessageCircle aria-hidden size={16} className="shrink-0" />
              {t('showcase.intents.whatsapp')}
            </a>
          </li>
        )}
      </ul>
    </details>
  );
}
