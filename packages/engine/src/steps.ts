/** 날짜(YYYY-MM-DD) → 걸음 수 */
export type StepLog = Record<string, number>;

export const STEP_GOAL = 8000;

function addDay(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 걸음 수로 어림한 소모 칼로리 (몸무게 비례, 대략 0.0005 kcal/kg/걸음) */
export function stepKcal(steps: number, weightKg = 70): number {
  return Math.round(steps * weightKg * 0.0005);
}

/** 걸음 수로 어림한 거리 (km). 보폭 = 키 × 0.415 */
export function stepKm(steps: number, heightCm = 175): number {
  return Math.round(((steps * heightCm * 0.415) / 100000) * 10) / 10;
}

export interface StepWeek {
  days: { date: string; steps?: number }[];
  avg: number;
  /** 목표 달성한 날 */
  hit: number;
  /** 오늘까지 연속 달성 일수 (오늘이 아직 미달이면 어제부터 셈) */
  streak: number;
  /** 한 줄 평 */
  note: string;
}

export function stepWeek(log: StepLog, today: string, goal = STEP_GOAL): StepWeek {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDay(today, i - 6);
    return { date, steps: log[date] };
  });
  const known = days.filter((d) => d.steps !== undefined) as { date: string; steps: number }[];
  const avg = known.length ? Math.round(known.reduce((s, d) => s + d.steps, 0) / known.length) : 0;
  const hit = known.filter((d) => d.steps >= goal).length;
  let streak = 0;
  let d = (log[today] ?? 0) >= goal ? today : addDay(today, -1);
  while ((log[d] ?? 0) >= goal) {
    streak++;
    d = addDay(d, -1);
  }
  const left = goal - (log[today] ?? 0);
  const note = !known.length
    ? "걸음 수를 넣으면 한 주 흐름을 보여 줘요."
    : left <= 0
      ? "오늘 목표 달성!"
      : left <= 3000
        ? `${left.toLocaleString("ko-KR")}걸음 남았어요. 퇴근길 한 정거장 먼저 내리면 채워요.`
        : avg < goal * 0.7
          ? "이번 주는 적게 걸었어요. 점심 뒤 15분 산책부터 해 봐요."
          : `${left.toLocaleString("ko-KR")}걸음 남았어요.`;
  return { days, avg, hit, streak, note };
}
