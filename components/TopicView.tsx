// 주제형 키워드 페이지 화면 (lib/topic.ts) — 키워드 페이지와 같은 틀(hero·ray-grid·관련 링크·마무리)에 이야기 본문을 싣는다.
import Link from 'next/link';
import { Topic, composeTopic, topicPath, topicEncodedPath, GUIDE_NAME } from '../lib/topic';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { Actions, FixedLinks, HeroShot, IconArrow, JsonLd } from './Common';
import { heroPhoto } from '../lib/photos';
import { UPDATED } from '../lib/site';

export default function TopicView({ t }: { t: Topic }) {
  const c = composeTopic(t);
  const hero = heroPhoto(t.slug, t.kw);
  return (
    <main data-topic="주제">
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: GUIDE_NAME, path: '/guide/' }, { name: t.kw, path: topicEncodedPath(t) }]),
        faqJsonLd(c.faq),
        itemListJsonLd(c.groups.flatMap((g) => g.items).map((x) => ({ kw: x.kw, slug: x.slug }))),
      ]} />
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <nav className="crumbs" aria-label="경로"><Link href="/">홈</Link><span>/</span><Link href="/guide/">{GUIDE_NAME}</Link><span>/</span>{t.kw}</nav>
            <p className="hero-cat">{GUIDE_NAME}</p>
            <h1 className="hero-title"><span>{t.kw}</span>{' '}<span className="hero-sub">{c.h1sub}</span></h1>
            <p className="hero-lead">{c.open[0]}</p>
            <Actions />
          </div>
          <HeroShot p={hero} kw={t.kw} />
        </div>
      </section>
      <FixedLinks />
      <div className="wrap ray-grid">
        <div className="ray-main">
          <article className="ray-article story">
            <p>{c.open[1]}</p>
            {c.sections.map((x, i) => (
              <section key={i}>
                <h2>{x.h}</h2>
                {x.p.map((y, k) => <p key={k}>{y}</p>)}
              </section>
            ))}
            <p>{c.close}</p>
            <p className="story-date">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
          </article>
          <section className="ray-faq" id="faq">
            <h2>{t.kw} 자주 묻는 질문</h2>
            <div className="faq">{c.faq.map((f) => <details key={f.q}><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
          </section>
        </div>
        <aside className="ray-side">
          <h3>바로 확인</h3>
          <dl>{c.side.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <Actions />
        </aside>
      </div>
      <section className="sec ray-rel">
        <div className="wrap related">
          {c.groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={topicPath(x)}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
        </div>
      </section>
      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{c.closing[0]}</h2>
          <p>{c.closing[1]}</p>
          <Actions dark />
          <FixedLinks compact />
        </div>
      </section>
    </main>
  );
}
