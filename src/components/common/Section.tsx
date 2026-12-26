import { createContext, useContext, type ReactNode } from 'react';

/** True inside the 3D chapter panel: sections drop their page chrome (id, heading, padding). */
export const EmbeddedContext = createContext(false);

interface Props {
  id: string;
  title: string;
  children: ReactNode;
  /** Language of data-driven (non-translated) text inside, when different from the UI language. */
  contentLang?: string;
}

export function Section({ id, title, children, contentLang }: Props) {
  const embedded = useContext(EmbeddedContext);
  if (embedded) return <div lang={contentLang}>{children}</div>;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="border-t border-line py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <h2 id={`${id}-title`} className="mb-6 text-2xl font-bold sm:text-3xl">
          {title}
        </h2>
        <div lang={contentLang}>{children}</div>
      </div>
    </section>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <p
      className="rounded-card border border-dashed border-line bg-paper p-4 text-muted"
      role="note"
    >
      {message}
    </p>
  );
}
