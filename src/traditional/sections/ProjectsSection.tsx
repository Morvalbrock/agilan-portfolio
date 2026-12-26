import { useContext, type ReactNode } from 'react';
import { EmbeddedContext, EmptyState, Section } from '../../components/common/Section';
import { useTranslation } from '../../i18n/useTranslation';
import { assetPath } from '../../utils/assetPath';
import type { PublicProject } from '../../types/portfolio.types';
import { ART } from '../art';

export function ProjectsSection({
  items,
  contentLang,
}: {
  items: PublicProject[];
  contentLang?: string;
}) {
  const { t } = useTranslation();
  const embedded = useContext(EmbeddedContext);
  return (
    <Section
      id="projects"
      title={t('sections.projects')}
      contentLang={contentLang}
      art={ART.web}
      wide
    >
      {items.length === 0 ? (
        <EmptyState message={t('empty.unconfirmed')} />
      ) : (
        <ul data-reveal="stagger" className="grid gap-5 md:grid-cols-2">
          {items.map((p) => (
            <li key={p.id} id={`project-${p.id}`}>
              <Card embedded={embedded} name={p.name}>
                <p className="mb-3 text-muted">{p.summary}</p>
                {p.role && (
                  <p className="text-sm">
                    <strong>{t('ui.role')}:</strong> {p.role}
                  </p>
                )}
                {p.status && (
                  <p className="text-sm">
                    <strong>{t('ui.status')}:</strong> {p.status}
                  </p>
                )}
                {p.features && p.features.length > 0 && (
                  <>
                    <h4 className="mt-2 text-sm font-semibold">{t('ui.features')}</h4>
                    <ul className="list-disc pl-5 text-sm">
                      {p.features.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </>
                )}
                {p.stack && p.stack.length > 0 && (
                  <p className="mt-2 text-sm">
                    <strong>{t('ui.stack')}:</strong> {p.stack.join(', ')}
                  </p>
                )}
                {p.screenshots?.map((s) => (
                  <img
                    key={s.src}
                    src={assetPath(s.src)}
                    alt={s.alt}
                    loading="lazy"
                    decoding="async"
                    className="mt-3 w-full rounded-lg border border-line"
                  />
                ))}
                {p.links && (p.links.demo || p.links.source) && (
                  <p className="mt-4 flex flex-wrap gap-3 text-sm">
                    {p.links.demo && (
                      <a
                        href={p.links.demo}
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-full bg-forest px-5 font-semibold text-cream no-underline hover:bg-navy"
                      >
                        {t('ui.demo')} <span aria-hidden="true">&nbsp;→</span>
                      </a>
                    )}
                    {p.links.source && (
                      <a
                        href={p.links.source}
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-full border-2 border-forest px-5 font-semibold text-forest no-underline hover:bg-forest hover:text-cream"
                      >
                        {t('ui.source')}
                      </a>
                    )}
                  </p>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/**
 * A project card. On the page it is a plain article; inside the 3D chapter panel it is a disclosure, so a
 * project's detail opens and closes with Enter/Space and is announced as expandable by screen readers.
 */
function Card({
  embedded,
  name,
  children,
}: {
  embedded: boolean;
  name: string;
  children: ReactNode;
}) {
  if (embedded) {
    return (
      <details className="card p-3 shadow-none">
        <summary className="min-h-11 cursor-pointer py-2 text-lg font-semibold">{name}</summary>
        <div className="pt-1">{children}</div>
      </details>
    );
  }
  return (
    <article className="card card-hover h-full p-6">
      <h3 className="mb-2 text-2xl font-bold">{name}</h3>
      {children}
    </article>
  );
}
