import type { BodyLog } from "./body";
import type { Goal } from "./workout";

/** 가장 최근 체지방률 (%) */
export function latestFat(log: BodyLog): number | undefined {
  const d = Object.keys(log)
    .filter((k) => log[k]?.fat)
    .sort()
    .pop();
  return d ? log[d]!.fat : undefined;
}

export interface EnergyInput {
  weight?: number;
  height?: number;
  /** 체지방률 % (있으면 제지방량 기준 공식) */
  fat?: number;
  age?: number;
  steps?: number;
  /** 오늘 근력 운동을 했거나 할 예정 */
  workout?: boolean;
  goal: Goal;
}

export interface EnergyPlan {
  /** 기초대사량 */
  bmr: number;
  /** 일상 활동(걸음 제외) 포함 기본 소모 */
  base: number;
  stepKcal: number;
  workoutKcal: number;
  /** 오늘 쓰는 칼로리 */
  burn: number;
  /** 목표 섭취 칼로리 */
  target: number;
  /** 목표에 따른 가감 */
  adjust: number;
  basis: "fat" | "body" | "assumed";
}

const round10 = (n: number) => Math.round(n / 10) * 10;

/**
 * 하루 칼로리 계획 (남성). 체지방률이 있으면 Katch-McArdle, 없으면 Mifflin-St Jeor.
 * 기본 활동계수 1.2에 걸음(0.0005kcal/kg/걸음)과 근력 운동(약 250kcal)을 더한다.
 */
export function energyPlan(i: EnergyInput): EnergyPlan {
  const w = i.weight && i.weight > 30 ? i.weight : 70;
  const h = i.height && i.height > 120 ? i.height : 175;
  const age = i.age && i.age > 10 ? i.age : 30;
  const basis = i.fat && i.fat > 3 && i.fat < 60 ? "fat" : i.weight && i.height ? "body" : "assumed";
  const bmr = basis === "fat" ? 370 + 21.6 * w * (1 - i.fat! / 100) : 10 * w + 6.25 * h - 5 * age + 5;
  const base = bmr * 1.2;
  const stepKcal = Math.round((i.steps ?? 0) * w * 0.0005);
  const workoutKcal = i.workout ? 250 : 0;
  const burn = base + stepKcal + workoutKcal;
  const adjust = i.goal === "fatloss" ? -400 : i.goal === "muscle" ? 250 : 0;
  // 감량이어도 기초대사량 아래로는 내리지 않는다
  const target = Math.max(bmr, burn + adjust);
  return {
    bmr: round10(bmr),
    base: round10(base),
    stepKcal: round10(stepKcal),
    workoutKcal,
    burn: round10(burn),
    target: round10(target),
    adjust: round10(target - burn),
    basis,
  };
}
