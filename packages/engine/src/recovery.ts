import type { LiftLog } from "./lift";
import { eunNeun } from "./josa";

export { eunNeun };

export type Muscle = "chest" | "back" | "shoulders" | "arms" | "legs" | "core";

export const MUSCLE_LABEL: Record<Muscle, string> = {
  chest: "가슴",
  back: "등",
  shoulders: "어깨",
  arms: "팔",
  legs: "하체",
  core: "코어",
};

export const MUSCLES: Muscle[] = ["chest", "back", "shoulders", "legs", "arms", "core"];

/** 종목 이름 → 주로 쓰는 근육. 이름에 든 낱말로 어림한다 */
export function musclesOf(name: string): Muscle[] {
  const n = name.replace(/\s/g, "");
  const m = new Set<Muscle>();
  const has = (...ks: string[]) => ks.some((k) => n.includes(k));
  if (has("벤치", "체스트", "푸시업", "딥스") || (n.includes("플라이") && !n.includes("리버스"))) m.add("chest");
  if (has("로우", "풀업", "풀다운", "랫", "데드리프트", "슈퍼맨", "리버스플라이", "랙풀", "턱걸이")) m.add("back");
  if (has("오버헤드프레스", "숄더", "파이크", "Y-레이즈", "사이드레이즈", "밀리터리")) m.add("shoulders");
  if ((n.includes("컬") && !has("레그컬", "노르딕")) || has("푸시다운", "킥백", "익스텐션", "딥스", "다이아몬드")) m.add("arms");
  if (has("스쿼트", "런지", "레그", "데드리프트", "브리지", "카프", "스텝업", "굿모닝", "월싯", "노르딕") && !n.includes("레그레이즈")) m.add("legs");
  if (has("플랭크", "니레이즈", "레그레이즈", "데드버그", "버드독", "크런치", "싯업")) m.add("core");
  return [...m];
}

export type RecoveryStatus = "ready" | "almost" | "sore";

export interface MuscleRecovery {
  muscle: Muscle;
  /** 마지막으로 운동한 날 (YYYY-MM-DD) */
  last?: string;
  daysAgo?: number;
  status: RecoveryStatus;
  /** 최근 7일(오늘 포함) 세트 수 */
  weekSets: number;
}

const DAY = 864e5;
const dayDiff = (a: string, b: string) => Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / DAY);

/**
 * 근육별 회복 상태. 큰 근육은 보통 48~72시간이면 다시 해도 된다고 보고,
 * 오늘·어제 한 근육은 '쉬는 중', 이틀 전은 '거의 회복', 그보다 전이면 '준비됨'.
 */
export function recovery(log: LiftLog, today: string): MuscleRecovery[] {
  const last = new Map<Muscle, string>();
  const sets = new Map<Muscle, number>();
  for (const [date, byName] of Object.entries(log)) {
    const ago = dayDiff(date, today);
    if (ago < 0) continue;
    for (const [name, list] of Object.entries(byName)) {
      const done = list.filter((s) => s.r > 0).length;
      if (!done) continue;
      for (const mu of musclesOf(name)) {
        if (!last.has(mu) || date > last.get(mu)!) last.set(mu, date);
        if (ago < 7) sets.set(mu, (sets.get(mu) ?? 0) + done);
      }
    }
  }
  return MUSCLES.map((muscle) => {
    const l = last.get(muscle);
    const daysAgo = l ? dayDiff(l, today) : undefined;
    const status: RecoveryStatus = daysAgo === undefined || daysAgo >= 3 ? "ready" : daysAgo === 2 ? "almost" : "sore";
    return { muscle, last: l, daysAgo, status, weekSets: sets.get(muscle) ?? 0 };
  });
}

/** 한 줄 요약: 오늘 하기 좋은 부위 / 쉬게 둘 부위 */
export function recoveryAdvice(r: MuscleRecovery[]): string {
  const trained = r.filter((x) => x.last);
  if (!trained.length) return "세트를 기록하면 부위별로 언제 다시 해도 되는지 알려 드려요.";
  const sore = r.filter((x) => x.status === "sore" && x.muscle !== "core").map((x) => MUSCLE_LABEL[x.muscle]);
  const ready = r.filter((x) => x.status === "ready" && x.muscle !== "core").map((x) => MUSCLE_LABEL[x.muscle]);
  const almost = r.filter((x) => x.status === "almost" && x.muscle !== "core").map((x) => MUSCLE_LABEL[x.muscle]);
  if (!sore.length && !almost.length) return `모든 부위가 회복됐어요. ${ready.length ? ready.slice(0, 3).join("·") + " 무엇이든 좋아요." : ""}`.trim();
  if (!sore.length) {
    const a = almost.join("·");
    return ready.length ? `${a}${eunNeun(a)} 거의 회복됐으니 가볍게, ${ready.slice(0, 3).join("·")} 위주가 좋아요.` : `${a}${eunNeun(a)} 거의 회복됐어요. 오늘은 가볍게 해 주세요.`;
  }
  const s = sore.join("·");
  if (!ready.length) return `${s}${eunNeun(s)} 쉬는 중이에요. 오늘은 가벼운 유산소나 스트레칭을 권해요.`;
  return `${s}${eunNeun(s)} 쉬게 두고, 오늘은 ${ready.join("·")} 위주가 좋아요.`;
}
