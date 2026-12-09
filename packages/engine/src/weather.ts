import type { Warmth, Weather } from "./types";

export interface Band {
  label: string;
  /** 이 기온 이상이면 해당 구간 */
  min: number;
  examples: string;
  outer: "none" | "optional" | "required";
  outerWarmth: Warmth;
  topWarmth: Warmth;
  bottomWarmth: Warmth;
}

/** 국내에서 흔히 쓰는 기온별 옷차림 기준을 출발점으로 삼은 구간. 위에서부터 검사한다. */
export const BANDS: Band[] = [
  { label: "28° 이상", min: 28, examples: "반팔, 반바지, 린넨", outer: "none", outerWarmth: 1, topWarmth: 1, bottomWarmth: 1 },
  { label: "23~27°", min: 23, examples: "반팔, 얇은 셔츠, 면바지", outer: "none", outerWarmth: 1, topWarmth: 1, bottomWarmth: 2 },
  { label: "20~22°", min: 20, examples: "긴팔, 얇은 가디건, 면바지, 청바지", outer: "optional", outerWarmth: 2, topWarmth: 2, bottomWarmth: 2 },
  { label: "17~19°", min: 17, examples: "얇은 니트, 맨투맨, 가디건", outer: "optional", outerWarmth: 2, topWarmth: 3, bottomWarmth: 2 },
  { label: "12~16°", min: 12, examples: "재킷, 셔츠 레이어드, 가디건", outer: "required", outerWarmth: 3, topWarmth: 2, bottomWarmth: 3 },
  { label: "9~11°", min: 9, examples: "트렌치코트, 재킷, 니트", outer: "required", outerWarmth: 3, topWarmth: 3, bottomWarmth: 3 },
  { label: "5~8°", min: 5, examples: "코트, 니트, 히트텍", outer: "required", outerWarmth: 4, topWarmth: 3, bottomWarmth: 3 },
  { label: "4° 이하", min: -99, examples: "패딩, 두꺼운 코트, 목도리", outer: "required", outerWarmth: 5, topWarmth: 4, bottomWarmth: 4 },
];

/**
 * 옷차림을 정하는 기준 기온. 집을 나서는 아침 기온에 무게를 두고,
 * 바람과 개인 추위 민감도(+면 추위를 탐)를 반영한다.
 */
export function effectiveTemp(w: Weather, coldSensitivity = 0): number {
  const base = w.tMin * 0.6 + w.tMax * 0.4;
  const windChill = w.wind && w.wind >= 5 ? Math.min(3, (w.wind - 4) * 0.6) : 0;
  return Math.round((base - windChill - coldSensitivity * 1.5) * 10) / 10;
}

export function bandFor(temp: number): Band {
  return BANDS.find((b) => temp >= b.min) ?? BANDS[BANDS.length - 1]!;
}

export function weatherNotes(w: Weather): string[] {
  const notes: string[] = [];
  const range = w.tMax - w.tMin;
  if (range >= 8) notes.push(`일교차 ${Math.round(range)}°: 낮에 벗을 수 있게 겹쳐 입기`);
  if (w.rainProb >= 60) notes.push(`강수 확률 ${w.rainProb}%: 스웨이드·밝은 신발 피하기`);
  if (w.wind && w.wind >= 7) notes.push(`바람 ${Math.round(w.wind)}m/s: 체감온도가 더 낮음`);
  return notes;
}
