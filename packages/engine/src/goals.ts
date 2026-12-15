import { bodyTrend, type BodyLog } from "./body";
import type { LiftLog } from "./lift";
import { addDays } from "./report";

export type GoalKind = "weight" | "waist" | "lift";

export interface UserGoal {
  id: string;
  kind: GoalKind;
  target: number;
  /** kind가 lift일 때 종목 이름 */
  lift?: string;
  /** 목표를 세울 때 값 */
  start: number;
  createdOn: string;
}

export interface GoalStatus {
  current?: number;
  unit: string;
  /** 0~100 */
  pct: number;
  done: boolean;
  /** 주당 변화 (목표 방향이면 양수) */
  ratePerWeek?: number;
  eta?: string;
  text: string;
}

const DAY = 86_400_000;
const t = (d: string) => Date.parse(d + "T00:00:00Z") / DAY;

/** 최소제곱 기울기 (하루당) */
function slope(pts: { date: string; v: number }[]): number | undefined {
  if (pts.length < 3) return undefined;
  const xs = pts.map((p) => t(p.date));
  if (Math.max(...xs) - Math.min(...xs) < 7) return undefined;
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length;
  const my = pts.reduce((a, p) => a + p.v, 0) / pts.length;
  let num = 0;
  let den = 0;
  pts.forEach((p, i) => {
    num += (xs[i]! - mx) * (p.v - my);
    den += (xs[i]! - mx) ** 2;
  });
  return den ? num / den : undefined;
}

/** 종목별 날짜마다 가장 무거운 세트 무게 */
export function topSets(log: LiftLog, name: string): { date: string; v: number }[] {
  return Object.keys(log)
    .sort()
    .filter((d) => log[d]?.[name]?.length)
    .map((d) => ({ date: d, v: Math.max(...log[d]![name]!.map((s) => s.w)) }));
}

export function goalCurrent(g: Pick<UserGoal, "kind" | "lift">, body: BodyLog, lifts: LiftLog, today: string): number | undefined {
  if (g.kind === "lift") {
    const s = topSets(lifts, g.lift ?? "").filter((x) => x.date <= today);
    return s.length ? Math.max(...s.map((x) => x.v)) : undefined;
  }
  return bodyTrend(body, g.kind, today).latest?.smooth;
}

/**
 * 출발점. 기록이 하나도 없을 때 세운 목표는 start가 target과 같게 저장돼 있어 방향을 알 수 없다
 * (그대로 쓰면 첫 기록이 목표와 반대쪽이어도 '달성'이 된다). 그럴 땐 세운 뒤 첫 기록을 출발점으로 본다.
 */
export function goalStart(g: UserGoal, body: BodyLog, lifts: LiftLog, today: string): number {
  if (g.start !== g.target) return g.start;
  const pts =
    g.kind === "lift"
      ? topSets(lifts, g.lift ?? "").filter((p) => p.date <= today)
      : bodyTrend(body, g.kind, today).points.map((p) => ({ date: p.date, v: p.value }));
  const first = pts.find((p) => p.date >= g.createdOn) ?? pts[pts.length - 1];
  return first?.v ?? g.start;
}

export function goalStatus(g: UserGoal, body: BodyLog, lifts: LiftLog, today: string): GoalStatus {
  const unit = g.kind === "waist" ? "cm" : "kg";
  const current = goalCurrent(g, body, lifts, today);
  const start = goalStart(g, body, lifts, today);
  g = { ...g, start };
  const dir = Math.sign(g.target - g.start) || 1;
  if (current === undefined) return { unit, pct: 0, done: false, text: g.kind === "lift" ? "이 종목 기록이 생기면 계산해요" : "기록이 생기면 계산해요" };
  const span = Math.abs(g.target - g.start) || 1;
  const moved = (current - g.start) * dir;
  const pct = Math.max(0, Math.min(100, Math.round((moved / span) * 100)));
  const done = (g.target - current) * dir <= 0;
  if (done) return { current, unit, pct: 100, done, text: "목표 달성!" };

  const since = addDays(today, g.kind === "lift" ? -56 : -28);
  const pts =
    g.kind === "lift"
      ? topSets(lifts, g.lift ?? "").filter((p) => p.date >= since && p.date <= today)
      : bodyTrend(body, g.kind, today)
          .points.filter((p) => p.date >= since)
          .map((p) => ({ date: p.date, v: p.smooth }));
  const s = slope(pts);
  const left = Math.abs(g.target - current);
  const leftText = `${Math.round(left * 10) / 10}${unit} 남음`;
  if (s === undefined) return { current, unit, pct, done, text: `${leftText} · 기록이 더 쌓이면 언제쯤일지 알려 드려요` };
  const toward = s * dir;
  const ratePerWeek = Math.round(toward * 7 * 10) / 10;
  if (toward <= 0.0005) return { current, unit, pct, done, ratePerWeek, text: `${leftText} · 최근엔 ${toward < 0 ? "반대로 가는 중" : "제자리"}이에요` };
  const days = Math.ceil(left / toward);
  if (days > 365) return { current, unit, pct, done, ratePerWeek, text: `${leftText} · 지금 속도면 1년 넘게 걸려요` };
  const eta = addDays(today, days);
  return { current, unit, pct, done, ratePerWeek, eta, text: `${leftText} · 지금 속도(주 ${Math.abs(ratePerWeek)}${unit})면 ${Number(eta.slice(5, 7))}월 ${Number(eta.slice(8))}일쯤` };
}
