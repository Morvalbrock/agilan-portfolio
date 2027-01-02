import { useState, type FormEvent } from 'react';
import { Brand, Btn, DemoShell, Field, H, ui } from './kit';
import { FONT, type Theme } from './theme';

export interface SiteConfig {
  brand: string;
  theme: Theme;
  hero: { title: string; text: string; cta: string };
  features: { icon: string; title: string; text: string }[];
  /** Name of the listing page, e.g. "Properties", "Courses", "Menu". */
  catalogue: string;
  tags: string[];
  /** title, tag index, detail line, emoji */
  items: [string, number, string, string][];
  /** Label of the button on each listing, e.g. "Enquire", "Request a quote". */
  itemAction: string;
  about: { text: string; points: string[]; stats: [string, string][] };
  contact: { title: string; button: string; success: string };
}

type Page = 'home' | 'catalogue' | 'about' | 'contact';

/** A working multi-page business website: navigation, a filterable listing, and an enquiry form. */
export default function SiteDemo({ config }: { config: SiteConfig }) {
  const { theme } = config;
  const [page, setPage] = useState<Page>('home');
  const [tag, setTag] = useState('All');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState<string | null>(null);
  const heading = `${FONT[theme.font ?? 'display']} font-extrabold`;

  const items = config.items.map(([title, t, detail, icon]) => ({
    title,
    tag: config.tags[t] ?? '',
    detail,
    icon,
  }));
  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (i) => (tag === 'All' || i.tag === tag) && `${i.title} ${i.detail}`.toLowerCase().includes(q),
  );
  const pages: [Page, string][] = [
    ['home', 'Home'],
    ['catalogue', config.catalogue],
    ['about', 'About'],
    ['contact', 'Contact'],
  ];
  const go = (p: Page) => {
    setSent(null);
    setPage(p);
  };
  function enquire(title: string) {
    setMessage(`I am interested in: ${title}`);
    go('contact');
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSent(String(new FormData(e.currentTarget).get('name') ?? ''));
    setMessage('');
  }

  return (
    <DemoShell
      theme={theme}
      note="Sample website for an invented business. The enquiry form sends nothing and saves nothing."
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--soft)] bg-[var(--surface)] px-4 py-3">
        <Brand theme={theme}>{config.brand}</Brand>
        <span className="flex-1" />
        <nav aria-label={`${config.brand} pages`} className="flex flex-wrap gap-1">
          {pages.map(([p, label]) => (
            <button
              key={p}
              type="button"
              aria-current={page === p ? 'page' : undefined}
              onClick={() => go(p)}
              className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${
                page === p ? 'bg-[var(--brand)] text-[var(--on-brand)]' : 'text-[var(--ink)]'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      {page === 'home' && (
        <>
          <div className="bg-[var(--brand)] px-5 py-10 text-[var(--on-brand)] @3xl:px-10 @3xl:py-16">
            <h3 style={H} className={`${heading} max-w-2xl text-3xl @3xl:text-5xl`}>
              {config.hero.title}
            </h3>
            <p className="mt-3 max-w-xl text-base @3xl:text-lg">{config.hero.text}</p>
            <button
              type="button"
              onClick={() => go('catalogue')}
              className="mt-5 min-h-11 rounded-lg bg-[var(--surface)] px-5 text-sm font-bold text-[var(--ink)]"
            >
              {config.hero.cta}
            </button>
          </div>
          <ul className="grid gap-4 p-4 @3xl:grid-cols-3">
            {config.features.map((f) => (
              <li key={f.title} className={`p-4 ${ui.card}`}>
                <span aria-hidden="true" className="text-3xl">
                  {f.icon}
                </span>
                <h3 style={H} className="mt-2 text-lg font-bold">
                  {f.title}
                </h3>
                <p className={`mt-1 text-sm ${ui.muted}`}>{f.text}</p>
              </li>
            ))}
          </ul>
          <dl className="grid grid-cols-3 gap-2 bg-[var(--accent)] px-4 py-6 text-center">
            {config.about.stats.map(([value, label]) => (
              <div key={label}>
                <dd className={`${heading} text-2xl @3xl:text-4xl`}>{value}</dd>
                <dt className="text-xs font-medium @3xl:text-sm">{label}</dt>
              </div>
            ))}
          </dl>
        </>
      )}

      {page === 'catalogue' && (
        <div className="p-4">
          <h3 style={H} className={`${heading} text-2xl`}>
            {config.catalogue}
          </h3>
          <Field
            label={`Search ${config.catalogue.toLowerCase()}`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="mt-3"
          />
          <div role="group" aria-label="Type" className="mt-3 flex flex-wrap gap-2">
            {['All', ...config.tags].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={tag === t}
                onClick={() => setTag(t)}
                className={ui.chip(tag === t)}
              >
                {t}
              </button>
            ))}
          </div>
          <p role="status" className={`mt-3 text-sm ${ui.muted}`}>
            {visible.length} of {items.length} shown
          </p>
          <ul className="mt-2 grid gap-4 @xl:grid-cols-2 @5xl:grid-cols-3">
            {visible.map((i) => (
              <li key={i.title} className={`flex flex-col overflow-hidden ${ui.card}`}>
                <div
                  aria-hidden="true"
                  className="flex h-28 items-center justify-center bg-[var(--accent)] text-5xl"
                >
                  {i.icon}
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <p className={`text-xs font-semibold uppercase tracking-wide ${ui.muted}`}>
                    {i.tag}
                  </p>
                  <h3 style={H} className="mt-0.5 text-base font-bold">
                    {i.title}
                  </h3>
                  <p className="mt-0.5 text-sm">{i.detail}</p>
                  <Btn
                    className="mt-3 self-start"
                    aria-label={`${config.itemAction}: ${i.title}`}
                    onClick={() => enquire(i.title)}
                  >
                    {config.itemAction}
                  </Btn>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {page === 'about' && (
        <div className="grid gap-6 p-4 @3xl:grid-cols-2 @3xl:p-8">
          <div>
            <h3 style={H} className={`${heading} text-2xl`}>
              About {config.brand}
            </h3>
            <p className="mt-3">{config.about.text}</p>
          </div>
          <ul className={`grid gap-2 p-4 ${ui.card}`}>
            {config.about.points.map((p) => (
              <li key={p} className="flex gap-2 text-sm">
                <span aria-hidden="true" className="font-bold text-[var(--brand)]">
                  ✓
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}

      {page === 'contact' && (
        <div className="mx-auto max-w-xl p-4 @3xl:p-8">
          <h3 style={H} className={`${heading} text-2xl`}>
            {config.contact.title}
          </h3>
          {sent !== null ? (
            <div role="status" className={`mt-4 p-4 ${ui.card}`}>
              <p className="font-bold">Thank you, {sent}.</p>
              <p className="mt-1">{config.contact.success}</p>
              <p className={`mt-1 text-sm ${ui.muted}`}>This is a demo: nothing was sent.</p>
              <Btn className="mt-3" onClick={() => go('home')}>
                Back to home
              </Btn>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-4 grid gap-3">
              <Field label="Your name" name="name" defaultValue="Sample Visitor" required />
              <Field label="Phone" name="phone" defaultValue="90000 00000" required />
              <label className="block text-sm font-medium">
                Message
                <textarea
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className={`mt-1 py-2 ${ui.input}`}
                />
              </label>
              <Btn type="submit" className="justify-self-start">
                {config.contact.button}
              </Btn>
            </form>
          )}
        </div>
      )}

      <footer className="bg-[var(--ink)] px-4 py-4 text-center text-xs text-[var(--surface)]">
        {config.brand} · sample website
      </footer>
    </DemoShell>
  );
}
