import { SITE_URL, UPDATED, BRAND, CONTACT, BUSINESS, LINKS } from './site';
import { existsSync } from 'fs';
import { OPEN_PAGES, hash } from './data';
import { join } from 'path';

// ListItem 썸네일(필수 — site-launch 체크리스트) — 그 페이지 og 카드: /<slug>/ → /og/<slug>.jpg, /blog/<slug>/ → /og/blog-<slug>.jpg.
// 파일이 실제로 있을 때만 붙인다(없는 이미지 주소는 넣지 않는다)
const withOg = (li: Record<string, unknown>) => {
  if (li.image || typeof li.url !== 'string') return li;
  const m = li.url.slice(SITE_URL.length).match(/^\/(?:(blog)\/)?([^/]+)\/$/);
  if (!m) return li;
  const name = `${m[1] ? 'blog-' : ''}${m[2]}.jpg`;
  if (existsSync(join(process.cwd(), 'public', 'og', decodeURIComponent(name)))) return { ...li, image: `${SITE_URL}/og/${name}` };
  // 주제 페이지는 자기 og 파일이 없다 — 그 페이지 og 로 쓰는 시 페이지 카드를 붙인다(네이버 캐러셀은 image 필수)
  return m[1] ? li : { ...li, image: `${SITE_URL}/og/${encodeURIComponent(topicOgSlug(decodeURIComponent(m[2])))}.jpg` };
};
const CITY = OPEN_PAGES.filter((x) => x.level === '시' && !x.variantOf);
export const topicOgSlug = (slug: string) => CITY[hash(slug) % CITY.length].slug;


export const businessJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'AutoRental',
  '@id': `${SITE_URL}/#business`,
  name: BUSINESS.name || BRAND,
  url: `${SITE_URL}/`,
  telephone: CONTACT.phone,
  ...(BUSINESS.address ? { address: { '@type': 'PostalAddress', addressCountry: 'KR', streetAddress: BUSINESS.address } } : {}),
  ...(LINKS.length ? { sameAs: LINKS.map((l) => l.url) } : {}),
});
export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});
export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
export const serviceJsonLd = (o: { name: string; description: string; path: string; area: string }) => ({
  '@context': 'https://schema.org', '@type': 'Service', serviceType: o.name, description: o.description, url: `${SITE_URL}${o.path}`,
  areaServed: { '@type': 'Place', name: o.area }, provider: { '@id': `${SITE_URL}/#business` }, dateModified: UPDATED,
});

// og 카드 (scripts/make_og.py 가 public/og/<name>.jpg 생성)
export const ogImages = (name: string, alt: string) => [{ url: `${SITE_URL}/og/${encodeURIComponent(name)}.jpg`, width: 1200, height: 630, alt }];
// 캐러셀용 목록 (path 를 주면 그 경로, 없으면 /<slug>/)
export const itemListJsonLd = (items: { kw: string; slug: string; path?: string }[]) => ({
  '@context': 'https://schema.org', '@type': 'ItemList',
  itemListElement: items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${p.path ?? `/${encodeURIComponent(p.slug)}/`}`, name: p.kw })).map(withOg),
});
export const articleJsonLd = (o: { title: string; description: string; path: string; image: string; date: string }) => ({
  '@context': 'https://schema.org', '@type': 'Article',
  headline: o.title, description: o.description, image: o.image, datePublished: o.date, dateModified: o.date, inLanguage: 'ko',
  mainEntityOfPage: `${SITE_URL}${o.path}`, author: { '@id': `${SITE_URL}/#business` }, publisher: { '@id': `${SITE_URL}/#business` },
});
