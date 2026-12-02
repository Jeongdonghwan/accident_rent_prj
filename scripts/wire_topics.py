"""주제형 페이지를 라우트·사이트맵·RSS·머리말에 연결(한 번만 실행). 방충망·미소렌트 저장소 공용: python -I scripts/wire_topics.py <메뉴 이름>"""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); NAME = sys.argv[1]
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, t): open(os.path.join(R, p), 'w', encoding='utf-8').write(t)
def rep(t, a, b):
    assert a in t, a[:60]
    return t.replace(a, b, 1)

p = 'app/[slug]/page.tsx'; t = rd(p)
if 'TopicView' not in t:
    first = t.index("import { Actions")
    t = t[:first] + "import { TOPICS, getTopic, composeTopic, topicEncodedPath } from '../../lib/topic';\nimport TopicView from '../../components/TopicView';\nimport { hash } from '../../lib/data';\n" + t[first:]
    t = rep(t, "return OPEN_PAGES.map((p) => ({ slug: p.slug })); }", "return [...OPEN_PAGES, ...TOPICS].map((p) => ({ slug: p.slug })); }")
    a = "  const p = getPage(params.slug);\n  if (!p) return {};"
    b = """  const tp = getTopic(params.slug);
  if (tp) {
    const c = composeTopic(tp); const url = topicEncodedPath(tp);
    const cities = OPEN_PAGES.filter((x) => x.level === '시' && !x.variantOf);
    const images = ogImages(cities[hash(tp.slug) % cities.length].slug, tp.kw);
    return { title: c.title, description: c.description, alternates: { canonical: url }, openGraph: { type: 'article', siteName: BRAND, locale: 'ko_KR', title: c.title, description: c.description, url, images }, twitter: { card: 'summary_large_image', title: c.title, description: c.description, images } };
  }
""" + a
    t = rep(t, a, b)
    a = "  const p = getPage(params.slug);\n  if (!p) notFound();"
    t = rep(t, a, "  const tp = getTopic(params.slug);\n  if (tp) return <TopicView t={tp} />;\n" + a)
    wr(p, t)

p = 'app/sitemap.ts'; t = rd(p)
if 'TOPICS' not in t:
    t = rep(t, "import { getPosts", "import { TOPICS, topicEncodedPath } from '../lib/topic';\nimport { getPosts")
    a = "    ...OPEN_PAGES.filter(inSitemap)"
    t = rep(t, a, "    { url: `${SITE_URL}/guide/`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },\n    ...TOPICS.map((x) => ({ url: `${SITE_URL}${topicEncodedPath(x)}`, lastModified: now, changeFrequency: 'monthly' as const, priority: 0.7 })),\n" + a)
    wr(p, t)

p = 'app/rss.xml/route.ts'; t = rd(p)
if 'TOPICS' not in t:
    t = rep(t, "import { getPosts", "import { TOPICS, topicEncodedPath, composeTopic } from '../../lib/topic';\nimport { getPosts")
    a = "  const xml = `<?xml"
    b = "  const topics = TOPICS.map((x) => { const c = composeTopic(x); const link = `${SITE_URL}${topicEncodedPath(x)}`; return `<item><title>${esc(c.title)}</title><link>${link}</link><description>${esc(c.description)}</description><guid isPermaLink=\"true\">${link}</guid></item>`; });\n" + a
    t = rep(t, a, b); t = rep(t, "${posts.join('')}", "${posts.join('')}${topics.join('')}")
    wr(p, t)

p = 'components/Common.tsx'; t = rd(p)
if '/guide/' not in t:
    t = rep(t, '<Link href="/area/">지역</Link>', f'<Link href="/guide/">{NAME}</Link>\n        <Link href="/area/">지역</Link>')
    t = rep(t, '<Link href="/about/">소개</Link>', f'<Link href="/about/">소개</Link><Link href="/guide/">{NAME}</Link>')
    wr(p, t)
print('연결 끝')
