// Build-time SEO: head tags, Person JSON-LD, a no-JavaScript summary, robots.txt and sitemap.xml.
// Everything is derived from src/config/site.meta.json and the *public* profile (src/data/public.json),
// so nothing unapproved can reach these tags. URL-bearing tags (canonical, og:url, sitemap) are emitted
// only when the public site URL is known; no placeholder URLs are ever written.
import { readFileSync } from 'node:fs';
import type { HtmlTagDescriptor, Plugin } from 'vite';

export interface SiteMeta {
  name: string;
  title: string;
  description: string;
  themeColor: string;
}
export interface PublicProfile {
  displayName: string;
  headline?: string;
  location?: string;
  summary?: string;
}

/** Accept only an absolute http(s) URL; return it with exactly one trailing slash, or '' if unusable. */
export function normaliseSiteUrl(raw: string | undefined): string {
  if (!raw) return '';
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';
    return `${u.origin}${u.pathname.replace(/\/+$/, '')}/`;
  } catch {
    return '';
  }
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function personJsonLd(meta: SiteMeta, profile: PublicProfile, siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.displayName || meta.name,
    ...(profile.headline ? { jobTitle: profile.headline } : {}),
    ...(profile.summary ? { description: profile.summary } : {}),
    ...(siteUrl ? { url: siteUrl } : {}),
  };
}

export function headTags(meta: SiteMeta, profile: PublicProfile, siteUrl: string, base: string) {
  const metaTag = (attrs: Record<string, string>): HtmlTagDescriptor => ({
    tag: 'meta',
    attrs,
    injectTo: 'head',
  });
  const tags: HtmlTagDescriptor[] = [
    { tag: 'title', children: meta.title, injectTo: 'head' },
    metaTag({ name: 'description', content: meta.description }),
    metaTag({ name: 'theme-color', content: meta.themeColor }),
    {
      tag: 'link',
      attrs: { rel: 'icon', type: 'image/svg+xml', href: `${base}favicon.svg` },
      injectTo: 'head',
    },
    metaTag({ property: 'og:type', content: 'website' }),
    metaTag({ property: 'og:site_name', content: meta.name }),
    metaTag({ property: 'og:title', content: meta.title }),
    metaTag({ property: 'og:description', content: meta.description }),
    metaTag({ property: 'og:locale', content: 'en_IN' }),
    metaTag({ property: 'og:locale:alternate', content: 'ta_IN' }),
    metaTag({ name: 'twitter:card', content: 'summary' }),
  ];
  if (siteUrl) {
    tags.push(
      { tag: 'link', attrs: { rel: 'canonical', href: siteUrl }, injectTo: 'head' },
      metaTag({ property: 'og:url', content: siteUrl }),
    );
  }
  tags.push({
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    // "<" is escaped so the JSON can never close the script element.
    children: JSON.stringify(personJsonLd(meta, profile, siteUrl)).replace(/</g, '\\u003c'),
    injectTo: 'head',
  });
  return tags;
}

/** Plain summary for visitors and crawlers without JavaScript. */
export function noscriptHtml(meta: SiteMeta, profile: PublicProfile): string {
  const lines = [profile.headline, profile.location, profile.summary].filter((s): s is string =>
    Boolean(s),
  );
  return [
    '<noscript>',
    `<h1>${escapeHtml(profile.displayName || meta.name)}</h1>`,
    ...lines.map((l) => `<p>${escapeHtml(l)}</p>`),
    '<p>This portfolio is interactive and needs JavaScript to show the rest of its content.</p>',
    '</noscript>',
  ].join('');
}

export const robotsTxt = (siteUrl: string) =>
  `User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}sitemap.xml\n` : ''}`;

export const sitemapXml = (siteUrl: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(siteUrl)}</loc></url></urlset>\n`;

export function seoPlugin(rawSiteUrl: string | undefined): Plugin {
  const meta = JSON.parse(readFileSync('src/config/site.meta.json', 'utf8')) as SiteMeta;
  const profile = (
    JSON.parse(readFileSync('src/data/public.json', 'utf8')) as { profile: PublicProfile }
  ).profile;
  const siteUrl = normaliseSiteUrl(rawSiteUrl);
  let base = '/';
  return {
    name: 'agilan-seo',
    configResolved(config) {
      base = config.base.endsWith('/') ? config.base : `${config.base}/`;
    },
    transformIndexHtml(html) {
      return {
        html: html.replace(
          '<div id="root"></div>',
          `<div id="root"></div>${noscriptHtml(meta, profile)}`,
        ),
        tags: headTags(meta, profile, siteUrl, base),
      };
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) });
      if (siteUrl) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
      }
    },
  };
}
