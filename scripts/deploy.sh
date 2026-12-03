#!/usr/bin/env bash
# 빌드 결과(out/)만 deploy 브랜치로 올린다. 서버는 deploy 브랜치를 받아 nginx로 서빙.
#   bash scripts/deploy.sh <묶음 1~4> <URL>
# 서버 갱신: cd /var/www/accident_rent_prj && git fetch -q origin deploy && git reset -q --hard origin/deploy
set -euo pipefail
WAVE=${1:?묶음(1~4)}; URL=${2:?URL}
cd "$(dirname "$0")/.."
rm -rf out
OPEN_WAVE=$WAVE SITE_URL=$URL npx next build
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 URL이 없음"; exit 1; }
python -I scripts/postbuild.py out   # lastmod·sitemap split·llms.txt
python -I scripts/rss_posts.py out   # RSS = 블로그 글 최신 50편·본문 전체 (네이버 RSS 가이드, 2026-12-03)
REMOTE=$(git remote get-url origin)
cd out
git init -q -b deploy && git add -A
git -c user.name="$(git -C .. config user.name)" -c user.email="$(git -C .. config user.email)" commit -q -m "deploy: ${WAVE}단계 $(date +%F)"
git push -q -f "$REMOTE" deploy
rm -rf .git
echo "deploy 브랜치 갱신 완료: ${WAVE}단계, $(find . -name '*.html' | wc -l) html"
