import { createContext, useContext, type ReactNode } from 'react';
import { useTranslation } from '../../i18n/useTranslation';
import { assetPath } from '../../utils/assetPath';

/** True inside the 3D chapter panel: sections drop their page chrome (id, heading, padding). */
export const EmbeddedContext = createContext(false);

/** Decorative scene shown beside a section. Width and height are the file's pixel size. */
export interface Art {
  file: string;
  width: number;
  height: number;
}

interface Props {
  id: string;
  title: string;
  children: ReactNode;
  /** Language of data-driven (non-translated) text inside, when different from the UI language. */
  contentLang?: string;
  art?: Art;
  /** Content-heavy sections put their content below the heading and art, across the full width. */
  wide?: boolean;
}

export function Illustration({ art, className = '' }: { art: Art; className?: string }) {
  return (
    <img
      src={assetPath(`assets/images/illustrations/${art.file}`)}
      alt=""
      width={art.width}
      height={art.height}
      loading="lazy"
      decoding="async"
      className={`art float h-auto w-full ${className}`}
    />
  );
}

export function Section({ id, title, children, contentLang, art, wide = false }: Props) {
  const embedded = useContext(EmbeddedContext);
  const { t } = useTranslation();
  if (embedded) return <div lang={contentLang}>{children}</div>;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-14 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div
          className={`grid items-center gap-8 ${art ? 'lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-12' : ''}`}
        >
          <div className="min-w-0">
            <div data-reveal="up">
              <h2 id={`${id}-title`} className="text-4xl sm:text-6xl">
                {title}
              </h2>
              <p className="pill mt-4">{t(`taglines.${id}`)}</p>
            </div>
            {!wide && (
              <div lang={contentLang} data-reveal="up" className="mt-8">
                {children}
              </div>
            )}
          </div>
          {art && (
            <div data-reveal="right" className="mx-auto w-full max-w-sm lg:max-w-none">
              <Illustration art={art} />
            </div>
          )}
        </div>
        {wide && (
          <div lang={contentLang} className="mt-10">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <p className="card border-dashed p-4 text-muted shadow-none" role="note">
      {message}
    </p>
  );
}
