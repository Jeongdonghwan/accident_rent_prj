// 주제형 페이지 본문 미리 보기·수치: npx tsx scripts/topic_show.ts [슬러그…]
import { TOPICS, composeTopic } from '../lib/topic';
const want = process.argv.slice(2);
for (const w of want) {
  const t = TOPICS.find((x) => x.slug === w); if (!t) { console.log('없음', w); continue; }
  const c = composeTopic(t);
  console.log(`\n######## ${c.title}\n(설명) ${c.description}\n\n${c.open.join('\n\n')}`);
  for (const x of c.sections) console.log(`\n## ${x.h}\n${x.p.join('\n\n')}`);
  console.log('\n' + c.close);
}
const all = TOPICS.map((t) => ({ t, c: composeTopic(t) }));
const L = all.map(({ c }) => [...c.open, ...c.sections.flatMap((x) => x.p), c.close].join('').length);
const dup = (xs: string[]) => xs.length - new Set(xs).size;
console.log('\n쪽', L.length, '본문 평균', Math.round(L.reduce((a, b) => a + b, 0) / L.length), '최소', Math.min(...L), '최대', Math.max(...L));
console.log('title 중복', dup(all.map((x) => x.c.title)), '· 40자 초과', all.filter((x) => x.c.title.length > 40).length, '· description 중복', dup(all.map((x) => x.c.description)), '· 45~80자 벗어남', all.filter((x) => x.c.description.length < 45 || x.c.description.length > 80).length);
const body = all.map(({ c }) => c.sections.map((x) => x.h).join('|'));
console.log('본문 구성(소제목 조합) 가짓수', new Set(body).size, '· 가장 많은 구성', Object.entries(body.reduce((m: Record<string, number>, b) => { m[b] = (m[b] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${v}쪽: ${k.slice(0, 60)}`));

const S = all.map(({ t, c }) => new Set([...c.open, ...c.sections.flatMap((x) => x.p), c.close].join(' ').split(t.kw).join('○').split(/(?<=[.?!])\s+/).filter((x) => x.length >= 15)));
let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
const r: number[] = []; for (let i = 0; i < 4000; i++) { const a = S[Math.floor(rnd() * S.length)], b = S[Math.floor(rnd() * S.length)]; if (a === b) continue; let n = 0; a.forEach((x) => { if (b.has(x)) n++; }); r.push(n / Math.min(a.size, b.size)); }
const key = S.map((x) => [...x].sort().join('|')); const cnt: Record<string, number> = {}; key.forEach((k) => { cnt[k] = (cnt[k] || 0) + 1; });
console.log('무작위 쌍 같은 문장 평균', Math.round(r.reduce((a, b) => a + b, 0) / r.length * 100) + '%', '· 50% 넘는 쌍', Math.round(r.filter((x) => x > 0.5).length / r.length * 100) + '%', '· 본문이 통째로 같은 쪽', Object.values(cnt).filter((v) => v > 1).reduce((a, b) => a + b, 0), '(가장 큰 묶음', Math.max(...Object.values(cnt)) + '쪽)');
