# mycodi

내 옷장으로 오늘 입을 옷을 고르고, 헤어·피부·운동까지 챙기는 남성용 자기관리 PWA (프로토타입).
iPhone Safari에서 "홈 화면에 추가"해서 쓰는 것을 기준으로 만들었습니다.

## 화면

휴대폰은 아래 탭(오늘·옷장·코디·관리·쇼핑), 데스크톱(1024px 이상)은 왼쪽 사이드바로 이동합니다.

| 경로 | 하는 일 |
|---|---|
| `/today` 오늘 | 시작하기 체크리스트(내 옷 등록·착용 기록·퍼스널 컬러·몸 기록·수면·목표 6가지, 다 하거나 닫으면 사라짐), 날씨(Open-Meteo, 위치 또는 서울)와 출근·점심·퇴근 시각 기온·비(시간별 예보, 아침 준비의 나갈 시각 기준 — 우산·큰 일교차·영하 알림, 예시 날씨면 최저·최고로 그린 곡선)와 자리(출근·일상·데이트·하객·운동)로 옷장에서 코디 3개를 고름. "이거 입을게"로 착용 기록, "저장"으로 내 코디에 보관. 이 날씨에 맞는 룩북 룩도 함께. API 키가 있으면 Claude가 후보 중 3개를 골라 이유를 설명. 기온·자리·습도에 맞는 오늘의 향(계열·뿌리는 횟수·위치, 예시 향수). 입은 코디에 "좋았어요·별로였어요"를 남기면 그 조합(옷 두 벌 단위)이 이후 추천·이번 주·여행 코디 점수에 반영 |
| `/closet` 옷장 | 사진 찍어 등록 → Claude Vision이 종류·색·두께·격식을 자동 분류. 옷을 누르면 착용 횟수, 회당 가격, 이 옷이 들어간 코디와 룩. 계절 정리: 이번 달·다음 달 평년 기온에 입을 일 없는 옷은 "넣어 둘 옷", 보관 중인데 때가 된 옷은 "꺼낼 옷"으로 골라 한 번에 보관/꺼내기(보관 중인 옷은 추천에서 빠짐, 여행 짐 싸기에선 후보). 옷을 추가하거나 상품을 볼 때 종류·세부 종류·색 계열이 같은 옷이 이미 있으면 알려 줌, 빨래(종류별로 몇 번 입으면 빨지 세서 바구니에 넣으면 추천에서 빠지고, "빨래 끝"으로 돌려놓음. 바구니는 흰 옷·색깔 옷·데님·운동복·울·세탁소로 같이 돌릴 묶음과 세탁법을 보여 줌). 정리 후보: 6개월 넘게 안 입었거나 산 지 4개월 넘도록 안 입은 옷(보관 중이면 12개월)을 모아 중고 예상 시세(예시: 정가·보유 기간·입은 횟수로 어림)와 합계, 중고 시세 검색 링크, "정리했어요"(되돌리기 가능). 옷 정보에도 예상 시세 |
| `/looks` 코디·룩북 | 내 코디(직접 만들거나 저장한 조합, 고정·이름 변경) + 기본 룩북 20개. 룩마다 내 옷장으로 몇 개가 채워지는지, 없는 조각은 무신사 검색 |
| `/plan` 이번 주 코디 | 7일 예보와 요일별 일정(출근·캐주얼·데이트·격식·운동)으로 겹치지 않게 짠 한 주 코디, 날마다 일정·코디 바꾸기, 코디가 안 나오는 날을 한 번에 해결하는 상품, 운동하는 요일이면 그날 세션과 운동복·신발 챙기기 알림 |
| `/trip` 여행 짐 싸기 | 출발일·기간·여행지 날씨(더움~추움, 비)·날마다 일정만 넣으면 옷장에서 매일 다른 코디를 짜되 하의·신발·아우터는 돌려 입게 해 가방을 줄임. 첫날 입고 출발할 옷 표시, 옷·소지품·세면도구 체크리스트 |
| `/care` 관리 | "기록에서 찾은 것"(수면·스킨케어·운동과 피부 상태의 관계, 양쪽 3일 이상일 때만), 오늘의 자기관리 체크(아침·저녁 스킨케어, 운동, 착용 기록), 커트 D-day, 몸무게 7일 평균, 챙길 때가 된 관리 주기, 단백질·물 기록(최근 체중×목표로 하루 목표 g·잔 계산, 자주 먹는 음식 한 번에 추가, 음식 이름으로 찾아 단백질·칼로리 넣기 — 예시 영양 정보, 남은 단백질을 채울 음식 제안), 목표(몸무게·허리·종목 무게를 정하면 최근 기록의 기울기로 "지금 속도면 언제쯤"을 알려 줌). 걸음(오늘 걸음 수·거리·소모 칼로리 어림, 최근 7일 막대와 목표 8,000걸음 점선, 연속 달성, 직접 입력 또는 "건강 앱에서 불러오기 (예시)") |
| `/care/skin` 피부 | 오늘 피부 상태(1~5·트러블/건조 등 태그), 피부 타입·보유 제품으로 아침/저녁 루틴, 성분 충돌 경고, 자외선·습도·미세먼지에 따른 오늘 조정, 제품 개봉일로 남은 양 어림 → 다 써 가면 다시 사기, 제품 이름으로 찾아 단계·성분 자동 채우기와 전성분 풀이(내 피부 타입에 살펴볼 성분·보습/진정 성분 — 예시 성분 정보) |
| `/care/hair` 헤어 | 얼굴형·모발로 스타일 3개 + 미용실 요청 문구, 커트 주기, 고른 스타일 잘하는 근처 미용실·바버샵(예상 가격·빈 시간·예약, 오늘/내일 예약은 오늘 화면에 — 예시 매장, 네이버 지도 검색 링크). 수염: 얼굴형·수염 양·회사 복장으로 스타일(면도·스터블·고티·박스·풀 수염)과 다듬는 법, 피부 타입별 면도 요령 |
| `/care/workout` 운동 | 운동 요일 직접 고르기(캘린더에 매주 반복 일정·30분 전 알림으로 넣기), 목표·주당 횟수·장소로 주간 분할 계획. 종목마다 세트(무게×반복) 기록 → 지난 기록으로 오늘 목표를 계산(윗값을 다 채우면 증량, 두 번 연속 실패하면 10% 감량), 최고 기록(PR), 세트 사이 휴식 타이머, 대체 종목으로 바꾸기, 종목별 자세 가이드(동작 패턴·쓰는 부위·핵심 자세 3가지·흔한 실수·호흡, 유튜브 자세 영상 검색, 앞으로 할 날 종목은 눌러서 미리 보기), 바벨 원판 계산·워밍업 세트, 스트레칭 3종(앉아서 굳은 몸·운동 후·아침) 타이머 안내(소리·진동으로 다음 동작), 최근 12주 운동 격자와 목표 달성 연속 주, 부위별 회복(종목 이름으로 가슴·등·어깨·하체·팔·코어를 어림해 쉬는 중·거의 회복·준비됨과 최근 7일 세트 수, 오늘 하기 좋은 부위 한 줄) |
| `/care/body` 몸 기록 | 몸무게·허리둘레, 골격근량·체지방률(체성분계 불러오기는 키·몸무게로 어림한 예시 값, 처음 측정과 비교해 근육·지방 변화 한 줄), 7일 평균 추이 차트, 목표(근육·체지방·체력)별 변화 속도 평가, BMI, 처음·지금 변화 사진 비교 |
| `/care/sleep` 수면 | 오늘 밤 누울 시각(아침 준비 기상 또는 평균 기상에서 7시간 30분+잠드는 15분, 저녁 8시 이후 오늘 화면에도), 잠든·일어난 시각으로 잔 시간, 7일 평균·평균 취침 시각·규칙성(±분)·부족분, 밤마다 막대 차트(14·30일), 습관 팁. 관리 대시보드에서 "어젯밤도 비슷하게" 한 번에 기록 |
| `/care/routine` 관리 주기 | 중요한 날 준비(면접·소개팅·결혼식 하객·사진 촬영 날짜를 넣으면 이발 5일 전·옷 입어 보기 3일 전·눈썹·각질 2일 전·다림질·손톱 전날처럼 거꾸로 나눈 체크리스트, 오늘 화면 알림, 아이폰 캘린더 알림(.ics)으로 내보내기, 이번 주 코디에서 그날 일정 자동 맞춤), 아침 준비(나갈 시각에서 거꾸로 일어날 시각과 단계별 시작 시각 계산, 지금 시각 기준 여유·빠듯함과 건너뛸 단계 제안, 켜 두면 아침마다 오늘 화면에 남은 단계 3개), 이발·눈썹·코털·각질·손톱·발톱·베개 커버·이불·면도날·칫솔·운동화를 며칠마다 할지 정하고, 마지막으로 한 날로 급한 순 정렬. 이발은 헤어 화면과 같은 날짜를 씀, 관리 다음 예정일을 캘린더 알림으로 내보내기 |
| `/shop` 쇼핑 | 퍼스널 컬러가 있으면 "내 톤 색" 필터(톤에 안 맞는 상의·아우터 빼기), 기본템 중 "하나 더하면 코디가 가장 많이 늘어나는 것"을 계산해 무신사에서 검색. 주문·배송(예시): 상품에서 "주문했어요"를 누르면 주문일로 결제 완료→준비 중→배송 중→오늘 도착→배송 완료를 어림하고(예시 송장 번호), 받으면 옷장에 넣기 또는 반품 기록. 반품 마감(도착 후 7일) 2일 전부터와 도착 당일은 오늘 화면에 알림 |
| `/report` 주간 리포트 | 목표별 진행률과 이번 주에 늘어난 %p, 월~일 단위로 운동·피부·코디·몸 기록을 모아 자기관리 점수(운동·피부·수면·코디·몸 기록, 지난 날만큼 목표를 나눠 계산), 한 주 표, 세트·볼륨·PR, 이번 주 옷 구매, 지난주 비교, 한 달 돌아보기(운동 횟수·볼륨·최고 기록, 스킨케어 지킨 날, 코디 기록과 가장 많이 입은 옷, 몸무게 변화, 평균 수면, 챙긴 관리 — 지난달과 비교, 달 넘겨 보기). 걸음 기록이 있으면 평균 걸음과 목표 달성 일수 |
| `/history` 착용 기록 | 코디 이미지 공유(그날 코디 보드를 1080px PNG로 만들어 공유 시트나 저장, 오늘 카드에도), 착장 사진(오늘 카드나 기록에서 한 장 남기면 달력 칸이 그 사진으로 바뀜), 달력, 최근 30일 자주 입은 옷·색, 30일 동안 안 입은 옷 |
| `/me` 내 정보 | 내 핏 가이드(키·최근 몸무게로 상의·하의·아우터 핏과 실루엣 팁), 퍼스널 컬러 자가 체크(질문 6개로 봄웜·여름쿨·가을웜·겨울쿨, 잘 맞는·피할 색과 내 옷장에서 얼굴 가까이엔 아쉬운 옷, 결과는 코디 추천과 옷 정보에 반영), 추위 민감도, 출근 복장, 자주 가는 자리, 백업 파일 만들기·복원 |

처음 열면 4단계 안내(체감 온도, 복장, 몸 관리 목표·키/몸무게, 예시 옷장 사용 여부)가 나옵니다. 예시 옷 17벌과 기본 코디 8개로 둘러보거나 빈 옷장으로 시작할 수 있습니다.
데이터는 모두 기기(IndexedDB)에 저장됩니다. iOS는 오래 쓰지 않은 사이트 데이터를 지울 수 있으니 내 정보 → 백업 파일 만들기로 가끔 내보내 두세요.

## 구조

```
apps/web          Next.js 16 PWA (App Router, Tailwind 4)
  lib/claude.ts   Claude API: 옷 사진 태깅, 코디 선택 (구조화 출력)
  lib/musinsa.ts  무신사 MCP 클라이언트 (Streamable HTTP)
packages/engine   순수 TS 규칙 엔진 + 테스트
  outfit.ts       기온 구간·격식·색 조합·최근 착용으로 조합 점수
  gap.ts          옷장 빈칸 분석
  groom.ts        피부 루틴·성분 충돌, 헤어 추천
  workout.ts      주간 운동 계획, 대체 종목
  lift.ts         세트 기록, 점진적 과부하 목표, 1RM 추정, PR, 휴식 시간
  body.ts         몸무게·허리 7일 평균, 목표별 속도 평가, BMI
  cycles.ts       관리 주기 (이발·손톱 등)
  sleep.ts        수면 시간·취침 규칙성
  beard.ts        수염 스타일·면도 요령
  prefs.ts        착용 평가(좋았어요/별로)로 만든 취향 → 추천 점수에 반영
  scent.ts        오늘의 향 (향 계열·양)
  stretch.ts      스트레칭 루틴
  recovery.ts     종목→부위, 부위별 회복 상태와 주간 세트
  event.ts        중요한 날까지 거꾸로 센 그루밍·옷 준비 일정
  ics.ts          휴대폰 캘린더 파일(.ics) — 중요한 날 준비·운동 요일·관리 예정일 알림
  morning.ts      아침 준비 타임라인 (나갈 시각 → 일어날 시각, 여유·빠듯함)
  josa.ts         은/는·을/를 고르기
  tone.ts         퍼스널 컬러 체크와 톤별 색
  fit.ts          키·몸무게로 핏 가이드
  similar.ts      비슷한 옷(중복 구매) 찾기
  laundry.ts      빨 때 된 옷과 빨래 바구니
  season.ts       계절 정리 (서울 평년 기온)
  resale.ts       안 입는 옷 정리 후보와 중고 예상 시세 (예시)
  review.ts       사이즈 후기 요약 (작아요/딱 맞아요/커요, 나와 비슷한 체형이 산 사이즈), 예시 후기
  stock.ts        사이즈별 재고·재입고 알림, 예시 재고
  ingredients.ts  화장품 전성분 찾기·피부 타입별 성분 풀이, 예시 성분 DB
  form.ts         종목별 자세 가이드 (이름으로 동작 패턴 고르기, 큰 종목은 따로)
  foods.ts        음식 영양 정보 찾기(예시 DB), 남은 단백질 채우기
  salons.ts       스타일별 미용실 고르기·예상 가격·빈 시간 (예시 매장)
  hourly.ts       시간별 날씨(예시 곡선)와 출퇴근 요약
  benefits.ts     혜택가 (등급 할인·쿠폰·적립, 예시 등급·쿠폰)
  orders.ts       주문·배송 단계와 반품 마감 (예시)
  price.ts        찜 가격 기록·판단 (최저가/좋은 가격/기다리기), 예시 가격 기록
  trip.ts         여행 코디·짐 목록
  fuel.ts         단백질·물 목표와 기록
  steps.ts        걸음 수 기록·주간 요약, 예시 건강 앱 값
  goals.ts        몸무게·허리·종목 목표의 진행률과 달성 예상일
  consistency.ts  12주 운동 격자·연속 달성 주
  insights.ts     기록 사이 관계 찾기 (수면↔피부, 저녁 스킨케어↔다음 날 피부, 운동↔수면)
  report.ts       주간 리포트·자기관리 점수
  month.ts        한 달 돌아보기
  looks.ts        기본 룩북과 옷장 매칭
```

## 실행

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # 필요한 값만 채우기
pnpm dev                                       # http://localhost:3000
pnpm test                                      # 엔진 테스트
pnpm --filter @mycodi/web build && pnpm --filter @mycodi/web e2e   # 16개 화면을 PC·휴대폰 × 라이트·다크로 열어 오류·가로 넘침·접근성(WCAG 2.1 AA) 확인
```

환경 변수는 모두 선택입니다. 비워 두면 해당 기능만 꺼지고 나머지는 동작합니다.

- `ANTHROPIC_API_KEY`: 사진 자동 분류, AI 코디 설명. 없으면 **예시 모드**로 동작: 사진 분류는 상품명 낱말과 사진 주색·비율로 어림하고, 스타일리스트는 규칙 엔진 후보 중 서로 다른 3개를 골라 정해진 말투로 설명 (화면에 "예시" 표시)
- `CLAUDE_MOCK=off`: 키가 없을 때 예시 모드 대신 두 기능을 끔

날씨는 Open-Meteo(키 없음)를 씁니다. 예보를 불러오지 못하면(오프라인·차단) 서울 평년 기온에 날짜별로 정해진 흔들림을 더한 **예시 날씨**로 오늘·이번 주 코디·여행 짐이 그대로 동작하고, 화면에 "예시 날씨"로 표시됩니다.
- `MUSINSA_MCP_URL`: 무신사 MCP 서버 주소. 없으면 **예시 상품(더미 데이터)** 모드로 동작
- `MUSINSA_MOCK=off`: MCP 없이도 예시 상품을 끄고 무신사 검색 링크만 보여 줌
- `MUSINSA_MCP_SEARCH_TOOL`: 검색 도구 이름 (비우면 이름에 `search`가 들어간 도구)
- `MUSINSA_MCP_AUTH`: 서버가 요구하면 `Authorization` 헤더 값

예시 상품은 `packages/engine/src/catalog.ts`에 있는 가상 브랜드·가격의 상품 85개(옷)와 그루밍 제품 24개(`beauty.ts`)입니다. 검색(`/api/musinsa/search?q=&cat=`), 상품 상세(내 옷장과 입혀 보기, 더하면 늘어나는 조합 수), 찜(찜한 뒤 가격 변화와 60일 가격 그래프, "지금 사도 될까" 판단 — 예시 상품은 가상 세일 주기로 만든 예시 기록), 혜택가(회원 등급 할인 + 가장 많이 깎이는 쿠폰 한 장 + 적립 — 예시 등급·쿠폰, 등급은 상세에서 고름), 사이즈 후기(나와 비슷한 키·몸무게가 산 사이즈 — 예시 후기), 사이즈별 재고와 재입고 알림(품절 사이즈에 알림을 걸면 다시 들어온 날 오늘 화면에 표시 — 예시 재고), "샀어요, 옷장에 넣기"까지 실제 MCP와 같은 흐름으로 써 볼 수 있고, 화면에는 "예시 상품" 표시가 붙습니다. MCP를 연결하면 같은 화면이 실제 상품으로 바뀝니다.

MCP 서버의 도구 목록은 `GET /api/musinsa/tools`로 확인할 수 있습니다. 응답 모양이 서버마다 달라 `normalizeProducts`가 상품명·가격·이미지 키를 이름으로 추정하므로, 실제 서버에 붙인 뒤 키 이름을 맞춰야 할 수 있습니다.

## 아이폰에서 쓰려면

HTTPS가 필요합니다(위치·서비스 워커). 아래 CI / CD로 배포한 뒤 Safari → 공유 → 홈 화면에 추가.

## CI / CD

homeready와 같은 방식입니다.

| 언제 | 워크플로 | 하는 일 |
|------|----------|---------|
| `main` 푸시(머지), PR | `CI` | 엔진 테스트, 타입 검사, `next build`, Playwright 브라우저 테스트(PC·휴대폰 × 라이트·다크, 접근성) |
| `vX.Y.Z` 태그 푸시 | `Release image` | 테스트 후 arm64 이미지를 `registry.gitlab.com/riroan/riroan/mycodi:vX.Y.Z` 로 푸시 |
| `Release image` 성공 | `Deploy` | 쿠버네티스 Deployment 이미지를 그 태그로 바꾸고 롤아웃 완료까지 대기 |

릴리스:

```bash
git tag v0.1.0 && git push origin v0.1.0
```

Actions 에서 `Deploy` 를 수동 실행하면서 예전 태그를 넣으면 롤백이 됩니다.

### GitHub 설정 (Settings → Secrets and variables → Actions)

| 종류 | 이름 | 값 |
|------|------|----|
| Repository secret | `GITLAB_REGISTRY_USERNAME` | GitLab 사용자 (homeready·BeRich와 같은 값) |
| Repository secret | `GITLAB_REGISTRY_TOKEN` | `write_registry` 권한 토큰 |
| Environment `production` secret | `KUBE_CONFIG` | 아래에서 만드는 kubeconfig 내용 (base64 아님) |
| Variable (선택) | `K8S_NAMESPACE`, `K8S_DEPLOYMENT`, `K8S_CONTAINER` | 기본값 모두 `mycodi` |

### 쿠버네티스 최초 설치

매니페스트는 `deploy/k8s/` 에 있습니다. 사용자 데이터는 휴대폰(IndexedDB)에만 있어 서버는 상태가 없고, 환경 변수는 모두 선택입니다.

```bash
# 1) 네임스페이스
kubectl apply -f deploy/k8s/namespace.yaml

# 2) GitLab 레지스트리 pull secret (read_registry 권한 토큰)
kubectl -n mycodi create secret docker-registry gitlab-registry \
  --docker-server=registry.gitlab.com \
  --docker-username=<사용자> --docker-password=<토큰>

# 3) 나머지 전부
kubectl apply -k deploy/k8s

# 4) (선택) Claude·무신사 MCP. 바꾼 뒤에는 rollout restart
kubectl -n mycodi create secret generic mycodi-env \
  --from-literal=ANTHROPIC_API_KEY=<키> --from-literal=MUSINSA_MCP_URL=<주소>
kubectl -n mycodi rollout restart deployment/mycodi
```

- 첫 배포 전에는 `deployment.yaml` 의 이미지 태그(`v0.1.0`)가 아직 없으니 파드가 `ImagePullBackOff` 상태로 기다립니다. 태그를 한 번 푸시하면 `Deploy` 가 바꿔 줍니다.
- `RollingUpdate`(`maxUnavailable: 0`)라 새 파드가 `/healthz` 에 응답한 뒤 옛 파드를 내립니다.
- Service 는 ClusterIP(`mycodi:3000`)입니다. 외부 접속은 `deploy/k8s/ingress.example.yaml` 을 복사해 host 와 ingressClassName 을 고쳐 적용합니다. 아이폰 PWA는 HTTPS가 있어야 설치·위치가 됩니다.

### 배포용 kubeconfig

`deployer-rbac.yaml` 의 `github-deployer` 계정은 mycodi Deployment 의 이미지만 바꿀 수 있습니다.

```bash
SERVER=https://<외부에서 접속 가능한 API 서버 주소>:6443
TOKEN=$(kubectl -n mycodi get secret github-deployer-token -o jsonpath='{.data.token}' | base64 -d)
CA=$(kubectl -n mycodi get secret github-deployer-token -o jsonpath='{.data.ca\.crt}')
[ -n "$TOKEN" ] && [ -n "$CA" ] || echo "토큰/CA 가 비어 있음 — deployer-rbac.yaml 적용 여부 확인"
cat > deployer.kubeconfig <<EOF2
apiVersion: v1
kind: Config
clusters:
  - name: mycodi
    cluster: { server: $SERVER, certificate-authority-data: $CA }
users:
  - name: github-deployer
    user: { token: $TOKEN }
contexts:
  - name: mycodi
    context: { cluster: mycodi, user: github-deployer, namespace: mycodi }
current-context: mycodi
EOF2
kubectl --kubeconfig deployer.kubeconfig -n mycodi auth can-i patch deployment/mycodi   # yes 가 나와야 한다
```

이 파일 내용을 `production` 환경의 `KUBE_CONFIG` 시크릿으로 넣습니다. GitHub 러너가 API 서버에 접속할 수 없으면 그 네트워크에 self-hosted runner 를 두고 `deploy.yml` 의 `runs-on` 을 `self-hosted` 로 바꿉니다.

### 로컬에서 이미지 확인

```bash
docker build -f apps/web/Dockerfile -t mycodi .
docker run --rm -p 3000:3000 mycodi   # http://localhost:3000/healthz → ok
```

