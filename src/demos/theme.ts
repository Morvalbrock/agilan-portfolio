import type { CSSProperties } from 'react';

/** The look of one demo. Engines read these through CSS variables, so one engine can wear many brands. */
export interface Theme {
  /** Main brand colour: buttons, active states, prices. Must be readable against `surface`. */
  brand: string;
  /** Text on top of `brand`. Defaults to white. */
  onBrand?: string;
  bg: string;
  surface: string;
  ink: string;
  /** A soft tint for tiles and highlights. */
  accent: string;
  font?: 'display' | 'serif' | 'sans';
}

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Blend two #rrggbb colours; `t` is the share of `a`. */
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [hex(a), hex(b)];
  return `#${x
    .map((v, i) =>
      Math.round(v * t + (y[i] ?? 0) * (1 - t))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
}

export function themeVars(t: Theme): CSSProperties {
  return {
    '--brand': t.brand,
    '--on-brand': t.onBrand ?? '#ffffff',
    '--bg': t.bg,
    '--surface': t.surface,
    '--ink': t.ink,
    '--accent': t.accent,
    '--muted': mix(t.ink, t.surface, 0.72),
    '--line': mix(t.ink, t.surface, 0.42),
    '--soft': mix(t.ink, t.surface, 0.12),
    background: t.bg,
    color: t.ink,
  } as CSSProperties;
}

export const FONT: Record<NonNullable<Theme['font']>, string> = {
  display: 'font-display',
  serif: 'font-serif',
  sans: 'font-sans',
};
