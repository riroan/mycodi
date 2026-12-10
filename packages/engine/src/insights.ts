/**
 * 기록끼리의 관계 — 수면·운동·스킨케어가 피부 상태와 잠에 어떻게 이어지는지.
 * 표본이 적으면 말하지 않는다 (양쪽 각각 3일 이상, 차이가 의미 있을 때만).
 */
import { sleepMinutes, type SleepLog } from "./sleep";

export interface SkinDay {
  am?: boolean;
  pm?: boolean;
  /** 1 나쁨 ~ 5 좋음 */
  cond?: number;
  tags?: string[];
}

export interface InsightInput {
  skin: Record<string, SkinDay>;
  sleep: SleepLog;
  /** 운동한 날 */
  workoutDays: Set<string>;
}

export interface Insight {
  key: string;
  /** 한 줄 결론 */
  text: string;
  /** 근거: 비교한 두 그룹 */
  detail: string;
  /** 0~1, 정렬용 */
  strength: number;
}

const MIN = 3;

function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00");
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
const r1 = (x: number) => Math.round(x * 10) / 10;

/** 최근 days일 안에서 관계를 찾는다 */
export function findInsights(input: InsightInput, today: string, days = 60): Insight[] {
  const dates = Array.from({ length: days }, (_, i) => addDays(today, -i));
  const out: Insight[] = [];
  const cond = (d: string) => input.skin[d]?.cond;

  // 1) 잘 잔 날 아침 피부 (수면 기록은 일어난 날 기준이라 같은 날짜)
  {
    const good: number[] = [];
    const bad: number[] = [];
    for (const d of dates) {
      const c = cond(d);
      const s = input.sleep[d];
      if (c === undefined || !s) continue;
      (sleepMinutes(s) >= 420 ? good : bad).push(c);
    }
    if (good.length >= MIN && bad.length >= MIN) {
      const diff = mean(good) - mean(bad);
      if (Math.abs(diff) >= 0.4)
        out.push({
          key: "sleep-skin",
          text: diff > 0 ? `7시간 이상 잔 날 피부 상태가 평균 ${r1(diff)}점 좋아요` : `오래 잔 날 피부가 오히려 ${r1(-diff)}점 낮아요`,
          detail: `7시간↑ ${good.length}일 평균 ${r1(mean(good))}점 · 7시간↓ ${bad.length}일 평균 ${r1(mean(bad))}점`,
          strength: Math.min(1, Math.abs(diff) / 2),
        });
    }
  }

  // 2) 전날 밤 스킨케어를 한 다음 날 피부
  {
    const did: number[] = [];
    const skip: number[] = [];
    for (const d of dates) {
      const c = cond(d);
      if (c === undefined) continue;
      const prev = input.skin[addDays(d, -1)];
      if (!prev) continue;
      (prev.pm ? did : skip).push(c);
    }
    if (did.length >= MIN && skip.length >= MIN) {
      const diff = mean(did) - mean(skip);
      if (diff >= 0.4)
        out.push({
          key: "pm-skin",
          text: `저녁 스킨케어를 한 다음 날 피부가 평균 ${r1(diff)}점 좋아요`,
          detail: `한 다음 날 ${did.length}일 ${r1(mean(did))}점 · 건너뛴 다음 날 ${skip.length}일 ${r1(mean(skip))}점`,
          strength: Math.min(1, diff / 2),
        });
    }
  }

  // 3) 운동한 날 밤 수면 (그날 밤 수면 = 다음 날 아침 기록)
  {
    const wo: number[] = [];
    const rest: number[] = [];
    for (const d of dates) {
      const s = input.sleep[addDays(d, 1)];
      if (!s || addDays(d, 1) > today) continue;
      (input.workoutDays.has(d) ? wo : rest).push(sleepMinutes(s));
    }
    if (wo.length >= MIN && rest.length >= MIN) {
      const diff = Math.round(mean(wo) - mean(rest));
      if (Math.abs(diff) >= 15)
        out.push({
          key: "workout-sleep",
          text: diff > 0 ? `운동한 날 밤엔 평균 ${diff}분 더 자요` : `운동한 날 밤엔 오히려 ${-diff}분 덜 자요. 늦은 운동이면 시간을 당겨 보세요`,
          detail: `운동한 날 ${wo.length}일 · 쉰 날 ${rest.length}일 비교`,
          strength: Math.min(1, Math.abs(diff) / 60),
        });
    }
  }

  // 4) 피부 상태 최근 7일 vs 그 전 7일
  {
    const a = dates.slice(0, 7).map(cond).filter((c): c is number => c !== undefined);
    const b = dates.slice(7, 14).map(cond).filter((c): c is number => c !== undefined);
    if (a.length >= MIN && b.length >= MIN) {
      const diff = mean(a) - mean(b);
      if (Math.abs(diff) >= 0.5)
        out.push({
          key: "skin-trend",
          text: diff > 0 ? `이번 주 피부 상태가 지난주보다 ${r1(diff)}점 올랐어요` : `이번 주 피부 상태가 지난주보다 ${r1(-diff)}점 떨어졌어요`,
          detail: `최근 7일 ${r1(mean(a))}점 · 그 전 7일 ${r1(mean(b))}점`,
          strength: Math.min(1, Math.abs(diff) / 2) * 0.8,
        });
    }
  }

  // 5) 자주 붙는 피부 고민
  {
    const counts = new Map<string, number>();
    let logged = 0;
    for (const d of dates.slice(0, 14)) {
      const t = input.skin[d]?.tags;
      if (input.skin[d]?.cond !== undefined) logged++;
      for (const x of t ?? []) counts.set(x, (counts.get(x) ?? 0) + 1);
    }
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
    if (top && logged >= 5 && top[1] / logged >= 0.4)
      out.push({
        key: "skin-tag",
        text: `최근 2주 중 ${top[1]}일이 '${top[0]}'였어요`,
        detail: top[0] === "트러블" ? "자극 성분이 겹치지 않는지, 베개 커버를 자주 바꾸는지 확인해 보세요" : top[0] === "건조" ? "보습 단계를 한 겹 더하거나 세안 후 바로 바르세요" : top[0] === "번들거림" ? "아침엔 가벼운 젤 제형, 세안은 하루 두 번이면 충분해요" : "자극이 덜한 제품으로 며칠 줄여 보세요",
        strength: 0.5,
      });
  }

  return out.sort((a, b) => b.strength - a.strength);
}
