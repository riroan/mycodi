import type { Goal } from "./workout";
import type { BodyLog } from "./body";
import { addDays } from "./report";

/** 하루 단백질·물 기록 */
export interface FuelDay {
  /** 먹은 단백질 항목 (g) */
  protein?: { id: string; name: string; g: number; kcal?: number }[];
  /** 마신 물 잔 수 (한 잔 250ml) */
  water?: number;
}
export type FuelLog = Record<string, FuelDay>;

export const CUP_ML = 250;

export interface FoodPreset {
  name: string;
  g: number;
  unit: string;
}

/** 자주 먹는 단백질 음식 (대략값) */
export const PROTEIN_FOODS: FoodPreset[] = [
  { name: "닭가슴살", g: 25, unit: "100g" },
  { name: "계란", g: 6, unit: "1개" },
  { name: "프로틴 쉐이크", g: 24, unit: "1스쿱" },
  { name: "그릭요거트", g: 10, unit: "1컵" },
  { name: "두부", g: 9, unit: "반 모" },
  { name: "소고기", g: 26, unit: "100g" },
  { name: "참치캔", g: 16, unit: "1캔" },
  { name: "우유", g: 6, unit: "200ml" },
];

/** 가장 최근 체중 기록 (없으면 fallback) */
export function latestWeight(log: BodyLog, fallback?: number): number | undefined {
  const d = Object.keys(log)
    .filter((k) => log[k]?.weight)
    .sort()
    .pop();
  return d ? log[d]!.weight : fallback;
}

/** 체중(kg)과 목표로 하루 단백질(g)·물(잔) 목표 */
export function fuelTargets(weight: number | undefined, goal: Goal) {
  const w = weight && weight > 30 ? weight : 70;
  const perKg = goal === "muscle" ? 1.6 : goal === "fatloss" ? 1.8 : 1.2;
  const protein = Math.round((w * perKg) / 5) * 5;
  const ml = w * 33;
  const water = Math.max(6, Math.round(ml / CUP_ML));
  return { protein, water, perKg, weightAssumed: !(weight && weight > 30) };
}

export const proteinOf = (d?: FuelDay) => (d?.protein ?? []).reduce((a, p) => a + p.g, 0);

/** 최근 n일 목표 달성 현황. 기록·달성 횟수엔 오늘도 넣고, 평균은 아직 끝나지 않은 오늘을 빼고 낸다 */
export function fuelStats(log: FuelLog, today: string, targets: { protein: number; water: number }, days = 7) {
  const list = Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1);
    const d = log[date];
    return { date, protein: proteinOf(d), water: d?.water ?? 0, logged: !!d && (proteinOf(d) > 0 || (d.water ?? 0) > 0) };
  });
  const logged = list.filter((x) => x.logged);
  const proteinHit = logged.filter((x) => x.protein >= targets.protein).length;
  const waterHit = logged.filter((x) => x.water >= targets.water).length;
  const past = logged.filter((x) => x.date < today);
  const avgProtein = past.length ? Math.round(past.reduce((a, x) => a + x.protein, 0) / past.length) : 0;
  return { days: list, logged: logged.length, proteinHit, waterHit, avgProtein };
}
