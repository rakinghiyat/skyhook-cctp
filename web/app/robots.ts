import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/shared';

// Every page is public. /api holds the claim sponsor and the docs search endpoint, not pages.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
