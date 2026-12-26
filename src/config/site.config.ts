import meta from './site.meta.json';

/** Site identity. The same JSON feeds the build-time SEO tags (scripts/seo.ts), so there is one source. */
export const siteConfig = {
  ...meta,
  /** Public site URL is only known after deployment; empty means no canonical/OG URL is emitted. */
  siteUrl: (import.meta.env.VITE_PUBLIC_SITE_URL as string | undefined) ?? '',
} as const;
