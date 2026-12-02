import type { Metadata } from 'next';
import Link from 'next/link';
import { TOPICS, topicPath, GUIDE_NAME, GUIDE_DESC, GUIDE_GROUPS, GUIDE_REST } from '../../lib/topic';
import { BRAND } from '../../lib/site';
import { itemListJsonLd, ogImages } from '../../lib/jsonld';
import { JsonLd } from '../../components/Common';

const TITLE = `${GUIDE_NAME} 모음 | ${BRAND}`;
export const metadata: Metadata = {
  title: TITLE, description: GUIDE_DESC, alternates: { canonical: '/guide/' },
  openGraph: { type: 'website', siteName: BRAND, locale: 'ko_KR', title: TITLE, description: GUIDE_DESC, url: '/guide/', images: ogImages('area', `${GUIDE_NAME} 모음`) },
  twitter: { card: 'summary_large_image', title: TITLE, description: GUIDE_DESC, images: ogImages('area', `${GUIDE_NAME} 모음`) },
};

export default function GuideIndex() {
  const rest = new Set(TOPICS.map((t) => t.slug));
  const blocks = GUIDE_GROUPS.map(([h, re]) => { const xs = TOPICS.filter((t) => rest.has(t.slug) && re.test(t.kw.replace(/\s/g, ''))); xs.forEach((x) => rest.delete(x.slug)); return { h, xs }; });
  blocks.push({ h: GUIDE_REST, xs: TOPICS.filter((t) => rest.has(t.slug)) });
  return (
    <main><JsonLd data={itemListJsonLd(TOPICS.slice(0, 200).map((t) => ({ kw: t.kw, slug: t.slug })))} />
      <section className="page-head"><div className="wrap">
        <nav className="crumbs" aria-label="경로"><Link href="/">홈</Link><span>/</span>{GUIDE_NAME}</nav>
        <h1 className="page-title">{GUIDE_NAME} 모음</h1>
        <p className="prose-p">{GUIDE_DESC}</p>
      </div></section>
      <div className="wrap area-body">
        {blocks.filter((b) => b.xs.length).map((b) => (
          <section key={b.h} className="area-block" data-reveal>
            <h2 className="area-h">{b.h}</h2>
            <ul className="area-list">{b.xs.map((t) => <li key={t.slug}><Link href={topicPath(t)}>{t.kw}</Link></li>)}</ul>
          </section>
        ))}
      </div>
    </main>
  );
}
