/** 오늘의 한 끗: 하루 하나, 5분 안에 끝나는 스타일·관리 미션 */

export type MissionKind = "style" | "groom" | "body" | "life";

export const MISSION_KIND: Record<MissionKind, string> = { style: "스타일", groom: "그루밍", body: "몸", life: "생활" };

export interface Mission {
  key: string;
  kind: MissionKind;
  title: string;
  how: string;
  /** 주말에만 / 평일에만 */
  when?: "weekday" | "weekend";
}

export const MISSIONS: Mission[] = [
  { key: "sleeve", kind: "style", title: "셔츠 소매 두 번 접어 입기", how: "커프스 폭만큼 한 번, 한 번 더. 팔꿈치 아래에서 멈추면 단정해요." },
  { key: "tuck", kind: "style", title: "상의 앞만 살짝 넣어 입기", how: "버클 앞 손바닥 너비만 넣고 옆·뒤는 내려 두기. 다리가 길어 보여요." },
  { key: "cuff", kind: "style", title: "바지 밑단 한 번 롤업", how: "3~4cm 한 번. 발목이 보이면 신발이 살아나요." },
  { key: "socks", kind: "style", title: "양말 색을 바지에 맞추기", how: "바지와 같은 톤이면 다리가 이어져 보여요." },
  { key: "belt", kind: "style", title: "벨트와 신발 색 맞추기", how: "갈색 구두엔 갈색 벨트. 운동화 날엔 벨트 없이도 OK." },
  { key: "lint", kind: "style", title: "외출 전 롤러로 보풀·먼지 떼기", how: "어깨·등·소매 끝. 30초면 인상이 달라져요." },
  { key: "shoeclean", kind: "style", title: "신발 앞코 닦기", how: "물티슈로 앞코와 밑창 옆면만. 사람들은 신발을 먼저 봐요." },
  { key: "newcombo", kind: "style", title: "한 번도 안 해 본 조합 입어 보기", how: "옷장에서 같이 입은 적 없는 상의·하의 하나씩." },
  { key: "onecolor", kind: "style", title: "톤온톤으로 입어 보기", how: "같은 색 계열 진하기만 다르게. 네이비+하늘, 베이지+브라운." },
  { key: "fold", kind: "style", title: "티셔츠 서랍 세워서 정리", how: "파일처럼 세우면 한눈에 다 보여서 안 입던 옷도 꺼내요." },
  { key: "nails", kind: "groom", title: "손톱 정리하고 큐티클 밀기", how: "샤워 직후에 하면 부드러워요. 일자로 자르고 모서리만 둥글게." },
  { key: "brows", kind: "groom", title: "눈썹 사이 잔털 정리", how: "미간과 눈썹 아래 삐져나온 것만. 모양은 건드리지 말기." },
  { key: "nose", kind: "groom", title: "코털 정리", how: "보이는 것만 전용 가위나 트리머로. 뽑지 마세요." },
  { key: "lip", kind: "groom", title: "립밤 챙겨 바르기", how: "건조한 입술은 생각보다 눈에 띄어요. 주머니에 하나." },
  { key: "neck", kind: "groom", title: "목 뒤 잔털 정리", how: "이발 사이 2주쯤이면 목선이 지저분해져요. 트리머로 아래만." },
  { key: "scalp", kind: "groom", title: "샴푸 전 두피 2분 마사지", how: "손끝으로 원을 그리며. 각질과 기름이 잘 빠져요." },
  { key: "sunscreen", kind: "groom", title: "목과 귀까지 선크림", how: "얼굴만 바르면 목이 먼저 늙어요." },
  { key: "perfume", kind: "groom", title: "향수 한 번만, 손목 대신 옷 안쪽에", how: "가슴팍 셔츠 안쪽 한 번. 가까이 왔을 때만 나는 게 좋아요." },
  { key: "teeth", kind: "groom", title: "치실 하기", how: "양치만으론 치아 사이 40%가 남아요." },
  { key: "posture", kind: "body", title: "1시간마다 어깨 뒤로 젖히기", how: "날개뼈를 모아 5초. 거북목이 체형 인상을 제일 망쳐요." },
  { key: "water", kind: "body", title: "물 2L 마시기", how: "500ml 병으로 4번. 피부와 붓기에 바로 보여요." },
  { key: "stairs", kind: "body", title: "엘리베이터 대신 계단", how: "오늘 하루만. 3층 이하는 무조건 계단." },
  { key: "pushup", kind: "body", title: "자기 전 푸시업 20개", how: "무릎 대고 해도 OK. 쉬지 않고가 아니라 합쳐서 20개." },
  { key: "walk", kind: "body", title: "점심 먹고 10분 걷기", how: "혈당이 덜 튀고 오후에 덜 졸려요.", when: "weekday" },
  { key: "stretch", kind: "body", title: "고관절 스트레칭 2분", how: "오래 앉으면 골반이 말려서 배가 나와 보여요." },
  { key: "protein", kind: "body", title: "아침에 단백질 하나", how: "계란 2개나 그릭요거트. 오전 간식이 줄어요." },
  { key: "phone", kind: "life", title: "잠들기 30분 전 폰 내려놓기", how: "침대 밖에서 충전하면 쉬워요." },
  { key: "bed", kind: "life", title: "일어나자마자 이불 개기", how: "방이 정돈돼 보이면 옷 고르기도 쉬워져요." },
  { key: "bag", kind: "life", title: "가방 속 비우기", how: "영수증·쓰레기만 버려도 가방 핏이 살아요." },
  { key: "wallet", kind: "life", title: "지갑 정리", how: "카드 3장, 현금 조금. 바지 뒷주머니가 불룩하면 핏이 망가져요." },
  { key: "iron", kind: "life", title: "내일 입을 셔츠 미리 다리기", how: "스팀만 쐬어도 주름 70%가 펴져요.", when: "weekday" },
  { key: "closetair", kind: "life", title: "옷장 문 열고 환기", how: "30분이면 눅눅한 냄새가 빠져요.", when: "weekend" },
  { key: "shoetree", kind: "life", title: "가죽 신발에 신문지 넣어 두기", how: "습기를 빼고 모양을 잡아 줘요.", when: "weekend" },
  { key: "donate", kind: "life", title: "1년 안 입은 옷 하나 빼기", how: "버리기 아까우면 중고 판매 목록에 올리기.", when: "weekend" },
  { key: "photo", kind: "style", title: "전신 거울 셀카로 오늘 코디 남기기", how: "옷 기록이 쌓이면 나한테 맞는 핏이 보여요." },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function addDay(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 날짜 → 완료한 미션 key */
export type MissionLog = Record<string, string>;

/**
 * 오늘의 미션. 날짜로 정해지고, 최근 14일에 한 미션은 피한다.
 * skip 은 '다른 미션' 누른 횟수.
 */
export function dailyMission(date: string, log: MissionLog = {}, skip = 0): Mission {
  const dow = new Date(date + "T00:00:00Z").getUTCDay();
  const weekend = dow === 0 || dow === 6;
  const recent = new Set(Array.from({ length: 14 }, (_, i) => log[addDay(date, -1 - i)]).filter(Boolean));
  let pool = MISSIONS.filter((m) => (!m.when || (m.when === "weekend") === weekend) && !recent.has(m.key));
  if (!pool.length) pool = MISSIONS;
  return pool[(hash("mission:" + date) + skip) % pool.length]!;
}

/** 오늘(아직 안 했으면 어제)부터 거꾸로 이어진 날 수 */
export function missionStreak(log: MissionLog, today: string): number {
  let d = log[today] ? today : addDay(today, -1);
  let n = 0;
  while (log[d]) {
    n++;
    d = addDay(d, -1);
  }
  return n;
}

/** 지금까지 한 미션 수를 종류별로 */
export function missionStats(log: MissionLog): Record<MissionKind, number> & { total: number } {
  const out = { style: 0, groom: 0, body: 0, life: 0, total: 0 };
  for (const k of Object.values(log)) {
    const m = MISSIONS.find((x) => x.key === k);
    if (!m) continue;
    out[m.kind]++;
    out.total++;
  }
  return out;
}
