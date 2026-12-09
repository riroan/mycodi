# mycodi

내 옷장으로 오늘 입을 옷을 고르고, 헤어·피부·운동까지 챙기는 남성용 자기관리 PWA (프로토타입).
iPhone Safari에서 "홈 화면에 추가"해서 쓰는 것을 기준으로 만들었습니다.

## 화면

| 탭 | 하는 일 |
|---|---|
| 오늘 | 날씨(Open-Meteo, 위치 또는 서울)와 자리(출근·일상·데이트·하객·운동)로 옷장에서 코디 3개를 고름. "이거 입을게"로 착용 기록. API 키가 있으면 Claude가 후보 15개 중 3개를 골라 이유를 설명 |
| 옷장 | 사진 찍어 등록 → Claude Vision이 종류·색·두께·격식을 자동 분류. 착용 횟수, 회당 가격 |
| 그루밍 | 피부: 피부 타입·보유 제품으로 아침/저녁 루틴, 성분 충돌 경고, 자외선·습도·미세먼지에 따른 오늘 조정. 헤어: 얼굴형·모발로 스타일 3개 + 미용실 요청 문구, 커트 주기 |
| 운동 | 목표·주당 횟수·장소로 주간 분할 계획, 완료 체크, 최근 4주 기록 |
| 쇼핑 | 기본템 중 "하나 더하면 코디가 가장 많이 늘어나는 것"을 계산해 무신사에서 검색 |

처음 실행하면 예시 옷 17벌과 예시 스킨케어 제품이 들어 있습니다. 데이터는 모두 기기(IndexedDB)에 저장됩니다.

## 구조

```
apps/web          Next.js 16 PWA (App Router, Tailwind 4)
  lib/claude.ts   Claude API: 옷 사진 태깅, 코디 선택 (구조화 출력)
  lib/musinsa.ts  무신사 MCP 클라이언트 (Streamable HTTP)
packages/engine   순수 TS 규칙 엔진 + 테스트
  outfit.ts       기온 구간·격식·색 조합·최근 착용으로 조합 점수
  gap.ts          옷장 빈칸 분석
  groom.ts        피부 루틴·성분 충돌, 헤어 추천
  workout.ts      주간 운동 계획
```

## 실행

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # 필요한 값만 채우기
pnpm dev                                       # http://localhost:3000
pnpm test                                      # 엔진 테스트
```

환경 변수는 모두 선택입니다. 비워 두면 해당 기능만 꺼지고 나머지는 동작합니다.

- `ANTHROPIC_API_KEY`: 사진 자동 분류, AI 코디 설명
- `MUSINSA_MCP_URL`: 무신사 MCP 서버 주소. 없으면 쇼핑 탭은 무신사 검색 결과 링크만 보여 줌
- `MUSINSA_MCP_SEARCH_TOOL`: 검색 도구 이름 (비우면 이름에 `search`가 들어간 도구)
- `MUSINSA_MCP_AUTH`: 서버가 요구하면 `Authorization` 헤더 값

MCP 서버의 도구 목록은 `GET /api/musinsa/tools`로 확인할 수 있습니다. 응답 모양이 서버마다 달라 `normalizeProducts`가 상품명·가격·이미지 키를 이름으로 추정하므로, 실제 서버에 붙인 뒤 키 이름을 맞춰야 할 수 있습니다.

## 아이폰에서 쓰려면

HTTPS가 필요합니다(위치·서비스 워커). Vercel 등에 배포한 뒤 Safari → 공유 → 홈 화면에 추가.
