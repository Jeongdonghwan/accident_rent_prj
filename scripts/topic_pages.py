"""주제형 키워드(지역 없음) → data/topic-pages.json. 입력: keywords/ 아래 '주제키워드' xlsx (키워드 시트, 위에서부터).
  python -I scripts/topic_pages.py [개수=2000]   다시 돌려도 같은 결과."""
import json, os, re, sys
from openpyxl import load_workbook
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); N = int(sys.argv[1]) if len(sys.argv) > 1 else 2000
XL = [f for f in os.listdir(os.path.join(R, 'keywords')) if '주제키워드' in f][0]
have = {p['slug'] for p in json.load(open(os.path.join(R, 'data', 'site-pages.json'), encoding='utf-8'))['pages']}
# 취급을 확인하지 못한 차종(화물·영업용)·약관 숫자·다른 뜻의 검색어는 페이지로 만들지 않는다
BAD = re.compile('1톤|트럭|포터|봉고|화물|택시|영업용|승합차|신차|장기렌트보험|30일|25일|만21|만26|오토바이|리스차렌트|장기렌트렌트|장기렌트단기|가격비교|저렴|싼|최저가|제주|공항|여행|웨딩|캠핑', re.I)
CAR = 'G80 G90 GV70 GV80 그랜저 쏘나타 아반떼 K5 K8 카니발 쏘렌토 싼타페 팰리세이드 스포티지 투싼 셀토스 테슬라 모델Y 모델3 아이오닉5 EV6 벤츠 BMW 아우디 볼보 포르쉐 렉서스 E클래스 5시리즈 수입차 전기차 SUV'.split()
SIT = ['사고대차 업그레이드', '사고대차 과실', '사고대차 본인부담', '사고대차 연장', '사고대차 교통비', '사고대차 공업사', '사고대차 서비스센터', '사고대차 운전자', '사고대차 쌍방과실', '사고대차 무과실', '사고대차 미수선', '사고대차 전손', '사고대차 부품 대기', '사고대차 수리 지연', '사고대차 반납', '사고대차 청구', '사고대차 당일', '사고대차 주차장 사고', '사고대차 추돌', '자차 사고 렌트']
out, seen = [], set()
def add(kw):
    kw = re.sub(r'\s+', ' ', str(kw)).strip(); slug = kw.replace(' ', '-')
    if not kw or len(out) >= N or slug in have or slug in seen or re.search(r'[/?#%]', slug) or BAD.search(kw.replace(' ', '')): return
    seen.add(slug); out.append({'kw': kw, 'slug': slug})
for kw, *_ in load_workbook(os.path.join(R, 'keywords', XL), read_only=True)['키워드'].iter_rows(min_row=2, values_only=True): add(kw)
for st in SIT:                                     # 뺀 만큼 차량 × 상황 조합으로 채운다(검색수 조회 안 함)
    for c in CAR: add(f'{c} {st}')
json.dump({'pages': out}, open(os.path.join(R, 'data', 'topic-pages.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(out))
