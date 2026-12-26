import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/shared';
import { source } from '@/lib/source';

// The two pages under (home), then every docs page, so a new README page is listed on its own.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/claim` },
    ...source.getPages().map((page) => ({ url: `${siteUrl}${page.url}` })),
  ];
}
