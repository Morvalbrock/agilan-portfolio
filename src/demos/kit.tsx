import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import { FONT, themeVars, type Theme } from './theme';

/**
 * Shared pieces for the demo engines. Engines are laid out with container queries (`@3xl:` etc.), not
 * viewport breakpoints, so the desktop / tablet / mobile preview frame on the demo page changes their
 * layout. Colours come from the demo's theme through CSS variables. Everything is sandbox-only: state
 * lives in memory and nothing is sent anywhere.
 */

/**
 * The site styles every heading in its own green with an unlayered rule, which utility classes cannot
 * override. Demo headings take this inline style so they use the demo's own text colour instead.
 */
export const H = { color: 'inherit' } as const;

export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Utility class groups built on the theme variables. */
export const ui = {
  muted: 'text-[var(--muted)]',
  card: 'rounded-xl border border-[var(--soft)] bg-[var(--surface)]',
  input:
    'block min-h-11 w-full rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 text-base font-normal text-[var(--ink)] placeholder:text-[var(--muted)]',
  chip: (on: boolean) =>
    `min-h-11 rounded-full border px-4 text-sm font-semibold ${
      on
        ? 'border-[var(--brand)] bg-[var(--brand)] text-[var(--on-brand)]'
        : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink)]'
    }`,
};

/** Root of a demo: applies the theme and starts with the note that says what is not real. */
export function DemoShell({
  theme,
  note,
  children,
}: {
  theme: Theme;
  note: string;
  children: ReactNode;
}) {
  return (
    <div style={themeVars(theme)} className="min-h-full">
      <p
        data-demo-note
        className="bg-amber-100 px-4 py-2 text-center text-xs font-medium text-amber-950"
      >
        {note}
      </p>
      {children}
    </div>
  );
}

/** Brand wordmark in the theme's heading font. */
export function Brand({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <p className={`${FONT[theme.font ?? 'display']} text-xl font-extrabold text-[var(--brand)]`}>
      {children}
    </p>
  );
}

type Tone = 'solid' | 'outline' | 'ghost';

export function Btn({
  tone = 'solid',
  className = '',
  children,
  ...rest
}: { tone?: Tone; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const tones: Record<Tone, string> = {
    solid: 'bg-[var(--brand)] text-[var(--on-brand)] hover:brightness-90',
    outline:
      'border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] hover:brightness-95',
    ghost: 'text-[var(--ink)] underline',
  };
  return (
    <button
      type="button"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${tones[tone]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  className = '',
  ...rest
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <input className={`mt-1 ${ui.input}`} {...rest} />
    </label>
  );
}

export function Select({
  label,
  className = '',
  children,
  ...rest
}: { label: string; children: ReactNode } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className={`block text-sm font-medium ${className}`}>
      {label}
      <select className={`mt-1 ${ui.input}`} {...rest}>
        {children}
      </select>
    </label>
  );
}
