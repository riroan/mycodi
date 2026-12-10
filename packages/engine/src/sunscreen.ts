/** 선크림 덧바르기: 그날 자외선 최고치와 활동으로 다시 바를 시각 */

export type SunActivity = "indoor" | "out" | "sweat";

export const SUN_ACTIVITY: Record<SunActivity, { label: string; every: number; why: string }> = {
  indoor: { label: "실내 위주", every: 240, why: "창가 자외선(UVA)은 유리를 통과해요. 점심 뒤 한 번이면 충분" },
  out: { label: "밖에 오래", every: 150, why: "땀·피지·손으로 만지면서 2~3시간이면 지워져요" },
  sweat: { label: "운동·물놀이", every: 80, why: "워터프루프도 땀과 수건에 80분이면 떨어져요" },
};

/** 시각(0~23.x)별 자외선 지수 근사: 7시~19시 사이 정오 무렵이 최고 */
export function uvAt(uvMax: number, hour: number): number {
  if (hour <= 7 || hour >= 19) return 0;
  const s = Math.sin((Math.PI * (hour - 7)) / 12);
  return Math.round(uvMax * Math.pow(s, 1.5) * 10) / 10;
}

export const uvLabel = (uv: number) => (uv >= 8 ? "매우 높음" : uv >= 6 ? "높음" : uv >= 3 ? "보통" : "낮음");

const toMin = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
const fmt = (min: number) => `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;

export interface SunPlan {
  /** 자외선 3 이상인 시간대 */
  strong: { from: number; to: number } | null;
  /** 다시 바를 시각들 (HH:MM) */
  next: string[];
  text: string;
}

/**
 * applied: 오늘 바른 시각들 (마지막 것 기준). 자외선이 3 아래로 내려가면 더 안 바른다.
 */
export function sunPlan(uvMax: number, activity: SunActivity, applied: string[]): SunPlan {
  const hours = Array.from({ length: 13 }, (_, i) => i + 7).filter((h) => uvAt(uvMax, h + 0.5) >= 3);
  const strong = hours.length ? { from: hours[0]!, to: hours[hours.length - 1]! + 1 } : null;
  const every = SUN_ACTIVITY[activity].every;
  const next: string[] = [];
  if (!applied.length) {
    return {
      strong,
      next,
      text: uvMax < 3 ? "오늘은 자외선이 약해요. 아침에 한 번 바르면 충분해요." : "아직 안 발랐어요. 나가기 15분 전에 바르세요.",
    };
  }
  const last = toMin([...applied].sort().pop()!);
  if (strong) {
    const end = strong.to * 60;
    for (let t = last + every; t < end && next.length < 4; t += every) next.push(fmt(Math.round(t / 10) * 10));
  }
  const text =
    uvMax < 3
      ? "오늘은 자외선이 약해서 덧바르지 않아도 돼요."
      : next.length
        ? `다음은 ${next[0]}쯤. ${SUN_ACTIVITY[activity].why}.`
        : "자외선이 약해지는 시간까지 버텨요. 오늘은 더 안 발라도 돼요.";
  return { strong, next, text };
}
