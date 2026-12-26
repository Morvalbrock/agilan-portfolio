// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  headTags,
  normaliseSiteUrl,
  noscriptHtml,
  personJsonLd,
  robotsTxt,
  sitemapXml,
} from '../../scripts/seo';
import meta from '../../src/config/site.meta.json';
import publicData from '../../src/data/public.json';

const profile = publicData.profile;
const find = (tags: ReturnType<typeof headTags>, key: string, value: string) =>
  tags.find((t) => (t.attrs as Record<string, string> | undefined)?.[key] === value);

describe('site URL', () => {
  it('accepts only absolute http(s) URLs and normalises the trailing slash', () => {
    expect(normaliseSiteUrl(undefined)).toBe('');
    expect(normaliseSiteUrl('')).toBe('');
    expect(normaliseSiteUrl('not a url')).toBe('');
    expect(normaliseSiteUrl('javascript:alert(1)')).toBe('');
    expect(normaliseSiteUrl('https://example.github.io/agilan-portfolio')).toBe(
      'https://example.github.io/agilan-portfolio/',
    );
    expect(normaliseSiteUrl('https://example.github.io/agilan-portfolio///')).toBe(
      'https://example.github.io/agilan-portfolio/',
    );
  });
});

describe('head tags', () => {
  it('without a site URL: no canonical, no og:url, nothing that looks like a placeholder URL', () => {
    const tags = headTags(meta, profile, '', '/');
    expect(find(tags, 'rel', 'canonical')).toBeUndefined();
    expect(find(tags, 'property', 'og:url')).toBeUndefined();
    expect(find(tags, 'property', 'og:image')).toBeUndefined(); // no approved image exists
    const flat = JSON.stringify(tags);
    expect(flat).not.toMatch(/example\.com|localhost|TODO|your-/i);
    expect(find(tags, 'name', 'description')?.attrs).toMatchObject({ content: meta.description });
    expect(find(tags, 'property', 'og:title')?.attrs).toMatchObject({ content: meta.title });
    expect(tags.find((t) => t.tag === 'title')?.children).toBe(meta.title);
  });

  it('with a site URL: canonical and og:url point at it; the favicon follows the base path', () => {
    const url = 'https://example.github.io/agilan-portfolio/';
    const tags = headTags(meta, profile, url, '/agilan-portfolio/');
    expect(find(tags, 'rel', 'canonical')?.attrs).toMatchObject({ href: url });
    expect(find(tags, 'property', 'og:url')?.attrs).toMatchObject({ content: url });
    expect(find(tags, 'rel', 'icon')?.attrs).toMatchObject({
      href: '/agilan-portfolio/favicon.svg',
    });
  });
});

describe('Person JSON-LD', () => {
  it('contains only approved public profile fields', () => {
    const ld = personJsonLd(meta, profile, '');
    expect(Object.keys(ld).sort()).toEqual([
      '@context',
      '@type',
      'description',
      'jobTitle',
      'name',
    ]);
    expect(ld.name).toBe(profile.displayName);
    expect(ld).not.toHaveProperty('url');
    expect(ld).not.toHaveProperty('email');
    expect(ld).not.toHaveProperty('sameAs');
  });

  it('cannot break out of its script element', () => {
    const tags = headTags(meta, { displayName: '</script><script>alert(1)</script>' }, '', '/');
    const ld = tags.find((t) => t.tag === 'script')!.children as string;
    expect(ld).not.toContain('</script>');
    expect(JSON.parse(ld).name).toBe('</script><script>alert(1)</script>');
  });
});

describe('noscript summary, robots and sitemap', () => {
  it('summarises the public profile and escapes HTML', () => {
    expect(noscriptHtml(meta, profile)).toContain(`<h1>${profile.displayName}</h1>`);
    expect(noscriptHtml(meta, { displayName: '<b>x</b>' })).toContain('&lt;b&gt;x&lt;/b&gt;');
  });

  it('robots allows crawling and names a sitemap only when the URL is known', () => {
    expect(robotsTxt('')).toBe('User-agent: *\nAllow: /\n');
    expect(robotsTxt('https://a.example/p/')).toContain('Sitemap: https://a.example/p/sitemap.xml');
    expect(sitemapXml('https://a.example/p/')).toContain('<loc>https://a.example/p/</loc>');
  });
});
