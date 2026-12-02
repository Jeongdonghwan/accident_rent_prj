import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';
import { OPEN_PAGES, pageEncodedPath, inSitemap } from '../lib/data';
import { TOPICS, topicEncodedPath } from '../lib/topic';
import { getPosts, postEncodedPath } from '../lib/blog';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/area/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/about/`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/blog/`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    ...getPosts().map((p) => ({ url: `${SITE_URL}${postEncodedPath(p)}`, lastModified: p.publishedAt ? new Date(p.publishedAt) : now, changeFrequency: 'monthly' as const, priority: 0.6 })),
    { url: `${SITE_URL}/guide/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    ...TOPICS.map((x) => ({ url: `${SITE_URL}${topicEncodedPath(x)}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...OPEN_PAGES.filter(inSitemap).map((p) => ({ url: `${SITE_URL}${pageEncodedPath(p)}`, lastModified: now, changeFrequency: 'monthly' as const, priority: p.level === '시' ? 0.8 : 0.6 })),
  ];
}
