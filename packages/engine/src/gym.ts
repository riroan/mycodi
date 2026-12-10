/** 헬스장 혼잡도 (예시). 실제 출입 데이터 대신 흔한 요일·시간대 패턴으로 만든다 */

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const bump = (x: number, mu: number, sd: number) => Math.exp(-((x - mu) ** 2) / (2 * sd * sd));

/** 0~100. 평일은 출근 전(7시)·퇴근 후(19~20시), 주말은 낮(14시) */
export function gymCrowd(date: string, hour: number): number {
  if (hour < 6 || hour >= 24) return 0;
  const dow = new Date(date + "T00:00:00Z").getUTCDay();
  const weekend = dow === 0 || dow === 6;
  // 월요일이 가장 붐비고 금요일 저녁은 한산
  const dayMul = weekend ? 0.8 : [1, 1.12, 1.02, 1, 0.95, 0.78, 1][dow]!;
  const base = weekend
    ? 15 + 60 * bump(hour, 14, 2.6) + 15 * bump(hour, 10, 1.4)
    : 12 + 45 * bump(hour, 7.2, 1) + 80 * bump(hour, 19.6, 1.5) + 18 * bump(hour, 12.5, 0.8);
  const jitter = ((hash(`${date}:${hour}`) % 11) - 5) * 0.8;
  return Math.max(3, Math.min(100, Math.round(base * dayMul + jitter)));
}

export function crowdLabel(v: number): "한산" | "보통" | "붐빔" {
  return v < 35 ? "한산" : v < 65 ? "보통" : "붐빔";
}

export interface CrowdDay {
  hours: { hour: number; v: number }[];
  /** from 시 이후 가장 한산한 시간 (붐빔 정도가 같으면 이른 시간) */
  best?: { hour: number; v: number };
}

/** 6~23시 혼잡도와 from 시 이후 가장 한산한 시간 */
export function crowdDay(date: string, from = 6): CrowdDay {
  const hours = Array.from({ length: 18 }, (_, i) => ({ hour: i + 6, v: gymCrowd(date, i + 6) }));
  const best = hours.filter((h) => h.hour >= from && h.hour <= 22).sort((a, b) => a.v - b.v || a.hour - b.hour)[0];
  return { hours, best };
}
