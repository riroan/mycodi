import { addDays, weekStart } from "./report";

export interface ConsistencyWeek {
  start: string;
  days: { date: string; done: boolean; future: boolean }[];
  count: number;
  met: boolean;
}

/** 최근 n주(이번 주 포함) 운동 기록을 주 단위로 묶고, 목표를 채운 주가 몇 주째 이어지는지 계산 */
export function workoutConsistency(done: Record<string, unknown>, today: string, perWeek: number, weeks = 12) {
  const thisMon = weekStart(today);
  const list: ConsistencyWeek[] = [];
  for (let w = weeks - 1; w >= 0; w--) {
    const start = addDays(thisMon, -7 * w);
    const days = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(start, i);
      return { date, done: !!done[date], future: date > today };
    });
    const count = days.filter((d) => d.done).length;
    list.push({ start, days, count, met: count >= perWeek });
  }
  // 연속 달성 주: 이번 주는 이미 채웠을 때만 세고, 아직이면 지난주부터 거슬러 셈
  let streak = 0;
  const cur = list[list.length - 1]!;
  if (cur.met) streak++;
  for (let i = list.length - 2; i >= 0 && list[i]!.met; i--) streak++;
  // 더 이전 기록까지 (목록 밖)
  if (streak === list.length - (cur.met ? 0 : 1)) {
    let s = addDays(list[0]!.start, -7);
    for (let guard = 0; guard < 260; guard++) {
      let c = 0;
      for (let i = 0; i < 7; i++) if (done[addDays(s, i)]) c++;
      if (c < perWeek) break;
      streak++;
      s = addDays(s, -7);
    }
  }
  const total = list.reduce((a, w) => a + w.count, 0);
  const best = Math.max(0, ...list.map((w) => w.count));
  return { weeks: list, streak, total, best };
}
