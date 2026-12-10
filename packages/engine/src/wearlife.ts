import type { Item } from "./types";

/** 옷 수명: 종류별로 평균 몇 번 입으면 낡는지, 지금 속도면 언제쯤 바꿀지 */

const LIFE: Record<string, { wears: number; years: number; extend: string }> = {
  tshirt: { wears: 50, years: 2, extend: "뒤집어서 찬물 세탁, 건조기 대신 그늘에 말리면 목이 덜 늘어나요" },
  polo: { wears: 60, years: 3, extend: "카라는 세탁 전 펴서 넣고, 다림질은 안쪽에서" },
  shirt: { wears: 70, years: 3, extend: "카라·소매 찌든 때는 세탁 전 비누로 먼저. 옷걸이에 걸어 말리기" },
  knit: { wears: 80, years: 4, extend: "개어서 보관하고 입은 뒤 하루 쉬게. 보풀은 제거기로 바로" },
  cardigan: { wears: 80, years: 4, extend: "걸면 어깨가 늘어나요. 개어서 보관" },
  sweatshirt: { wears: 80, years: 3, extend: "뒤집어서 세탁하면 프린트·기모가 오래가요" },
  hoodie: { wears: 80, years: 3, extend: "뒤집어서 세탁, 끈은 묶어서" },
  fleece: { wears: 100, years: 4, extend: "섬유유연제 금지. 털이 뭉쳐요" },
  jeans: { wears: 150, years: 5, extend: "5~10번 입고 한 번, 뒤집어서 찬물에. 자주 빨수록 빨리 바래요" },
  slacks: { wears: 100, years: 4, extend: "주름선 맞춰 걸고, 세탁 대신 스팀으로 자주 정리" },
  chino: { wears: 100, years: 4, extend: "뒤집어서 세탁하고 탈탈 털어 말리기" },
  jogger: { wears: 80, years: 3, extend: "고무줄은 건조기 열에 약해요" },
  cargo: { wears: 100, years: 4, extend: "주머니를 비우고 뒤집어서 세탁" },
  shorts: { wears: 60, years: 3, extend: "뒤집어서 세탁" },
  coat: { wears: 250, years: 8, extend: "입고 들어오면 솔질, 시즌 끝에 한 번만 드라이" },
  trench: { wears: 200, years: 8, extend: "비 맞으면 걸어서 말리고 시즌 끝 드라이" },
  padding: { wears: 200, years: 6, extend: "드라이 금지, 중성세제 손세탁. 말린 뒤 두드려 털 살리기" },
  jacket: { wears: 200, years: 6, extend: "두꺼운 옷걸이에 걸어 어깨선 유지" },
  blazer: { wears: 200, years: 6, extend: "입은 날 솔질, 연속으로 입지 않기" },
  blouson: { wears: 200, years: 6, extend: "두꺼운 옷걸이에 걸기" },
  sneakers: { wears: 250, years: 3, extend: "이틀 연속 안 신기. 밑창 옆면은 매주 닦기" },
  running: { wears: 200, years: 2, extend: "러닝화는 거리로 봐요. 대략 600~800km면 쿠션이 죽어요" },
  loafers: { wears: 400, years: 6, extend: "슈트리 넣고 이틀 쉬게. 밑창은 수선집에서 갈 수 있어요" },
  derby: { wears: 400, years: 6, extend: "슈트리 넣고 이틀 쉬게. 밑창 교체로 몇 년 더" },
  boots: { wears: 400, years: 7, extend: "시즌 끝에 크림 바르고 슈트리" },
};

const BY_CAT: Record<Item["category"], { wears: number; years: number; extend: string }> = {
  top: { wears: 70, years: 3, extend: "뒤집어서 찬물 세탁" },
  bottom: { wears: 100, years: 4, extend: "뒤집어서 세탁" },
  outer: { wears: 200, years: 6, extend: "두꺼운 옷걸이에 걸고 시즌 끝에 세탁" },
  shoes: { wears: 250, years: 4, extend: "이틀 연속 안 신기" },
};

export type LifeStage = "new" | "prime" | "aging" | "replace";
export const LIFE_STAGE: Record<LifeStage, string> = { new: "새것", prime: "한창", aging: "슬슬 교체 준비", replace: "바꿀 때" };

export interface WearLife {
  /** 0~1+ 수명 쓴 비율 */
  used: number;
  stage: LifeStage;
  wears: number;
  expected: number;
  /** 지금 입는 속도로 다 쓰는 달 (YYYY-MM) */
  endMonth?: string;
  extend: string;
}

const DAY = 86400000;

export function wearLife(item: Pick<Item, "sub" | "category" | "wornDates" | "createdAt">, today: string): WearLife {
  const spec = LIFE[item.sub] ?? BY_CAT[item.category];
  const wears = item.wornDates.length;
  const ageDays = Math.max(0, (Date.parse(today) - Date.parse(item.createdAt)) / DAY);
  const byWear = wears / spec.wears;
  const byAge = ageDays / (spec.years * 365);
  const used = Math.max(byWear, byAge * 0.8);
  const stage: LifeStage = used >= 1 ? "replace" : used >= 0.75 ? "aging" : used >= 0.15 ? "prime" : "new";

  // 최근 180일 입은 속도로 남은 횟수를 채우는 날
  let endMonth: string | undefined;
  const since = new Date(Date.parse(today) - 180 * DAY).toISOString().slice(0, 10);
  const recent = item.wornDates.filter((d) => d >= since && d <= today).length;
  const span = Math.min(180, Math.max(30, ageDays));
  if (recent >= 3 && used < 1) {
    const perDay = recent / span;
    const daysLeft = Math.max(0, spec.wears - wears) / perDay;
    endMonth = new Date(Date.parse(today) + daysLeft * DAY).toISOString().slice(0, 7);
  }
  return { used: Math.round(used * 100) / 100, stage, wears, expected: spec.wears, endMonth, extend: spec.extend };
}

/** 곧 바꿀 옷 (aging 이상), 많이 쓴 순 */
export function replaceSoon(closet: Item[], today: string, limit = 5): { item: Item; life: WearLife }[] {
  return closet
    .filter((i) => !i.stored)
    .map((item) => ({ item, life: wearLife(item, today) }))
    .filter((x) => x.life.stage === "aging" || x.life.stage === "replace")
    .sort((a, b) => b.life.used - a.life.used)
    .slice(0, limit);
}
