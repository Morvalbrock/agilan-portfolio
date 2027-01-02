import { useState } from 'react';
import { Copy, Download, ExternalLink, Mail, MessageCircle, Phone } from 'lucide-react';
import { Button, LinkButton } from '../../components/common/Button';
import { EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { assetPath } from '../../utils/assetPath';
import type { PublicContact } from '../../types/portfolio.types';
import { ART } from '../art';

export function ContactSection({ contact }: { contact: PublicContact }) {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const hasAny = Boolean(
    contact.email || contact.phone || contact.github || contact.linkedin || contact.resume,
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email ?? '');
      setMessage(t('ui.copied'));
    } catch {
      setMessage(t('ui.copyFailed'));
    }
  }

  return (
    <Section id="contact" title={t('sections.contact')} art={ART.contact}>
      {!hasAny ? (
        <EmptyState message={t('empty.noContact')} />
      ) : (
        <div className="flex flex-wrap gap-3">
          {contact.email && (
            <>
              <LinkButton href={`mailto:${contact.email}`}>
                <Mail aria-hidden size={18} />
                {contact.email}
              </LinkButton>
              <Button variant="secondary" onClick={copyEmail}>
                <Copy aria-hidden size={18} />
                {t('ui.copyEmail')}
              </Button>
            </>
          )}
          {contact.phone && (
            <>
              <LinkButton href={`tel:${contact.phone}`} variant="secondary">
                <Phone aria-hidden size={18} />
                {contact.phone}
              </LinkButton>
              <LinkButton
                href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                rel="noopener noreferrer"
                variant="secondary"
              >
                <MessageCircle aria-hidden size={18} />
                {t('showcase.whatsapp')}
              </LinkButton>
            </>
          )}
          {contact.linkedin && (
            <LinkButton href={contact.linkedin} rel="noopener noreferrer" variant="secondary">
              <ExternalLink aria-hidden size={18} />
              {t('ui.linkedin')}
            </LinkButton>
          )}
          {contact.github && (
            <LinkButton href={contact.github} rel="noopener noreferrer" variant="secondary">
              <ExternalLink aria-hidden size={18} />
              {t('ui.github')}
            </LinkButton>
          )}
          {contact.resume && (
            <LinkButton href={assetPath(contact.resume)} download variant="secondary">
              <Download aria-hidden size={18} />
              {t('ui.downloadResume')}
            </LinkButton>
          )}
        </div>
      )}
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-muted">
        {message}
      </p>
    </Section>
  );
}
