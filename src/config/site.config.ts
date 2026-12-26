export const siteConfig = {
  name: 'Agilan S.',
  title: 'Agilan S. — Beyond the Code',
  description:
    'Interactive portfolio of Agilan S., Flutter and mobile developer exploring AI-driven software delivery.',
  /** Public site URL is only known after deployment; empty means no canonical/OG URL is emitted. */
  siteUrl: (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ?? '',
} as const;
