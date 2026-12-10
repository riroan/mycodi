import type { Goal } from "./workout";

/** 하루 몸 기록. 몸무게(kg)와 허리둘레(cm)는 둘 중 하나만 있어도 된다. */
export interface BodyEntry {
  weight?: number;
  waist?: number;
}

export type BodyLog = Record<string, BodyEntry>;

export interface BodyPoint {
  date: string;
  value: number;
  /** 최근 7일(기록 있는 날) 평균. 하루하루 흔들림을 걸러 낸 선 */
  smooth: number;
}

export interface BodyTrend {
  points: BodyPoint[];
  latest?: BodyPoint;
  /** 최근 7일 평균 - 그 전 7일 평균 (kg 또는 cm). 두 구간 모두 기록이 있어야 계산 */
  weekChange?: number;
  /** 첫 기록부터 지금까지 (평균선 기준) */
  totalChange?: number;
  /** 주당 변화율 (%), 몸무게만 */
  weeklyPct?: number;
  bmi?: number;
  /** 목표에 비춘 한 줄 평 */
  verdict?: { tone: "good" | "slow" | "off" | "info"; text: string };
}

const DAY = 86_400_000;
const t = (d: string) => Date.parse(d + "T00:00:00Z");
const round1 = (n: number) => Math.round(n * 10) / 10;

function mean(xs: number[]): number | undefined {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : undefined;
}

/** 기록에서 한 항목(몸무게·허리)의 흐름을 계산한다. */
export function bodyTrend(log: BodyLog, key: keyof BodyEntry, today: string, opts: { goal?: Goal; height?: number } = {}): BodyTrend {
  const raw = Object.entries(log)
    .filter(([d, e]) => d <= today && typeof e[key] === "number" && e[key]! > 0)
    .map(([date, e]) => ({ date, value: e[key]! }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const points: BodyPoint[] = raw.map((p) => {
    const win = raw.filter((q) => q.date <= p.date && t(p.date) - t(q.date) < 7 * DAY).map((q) => q.value);
    return { ...p, smooth: round1(mean(win)!) };
  });
  const latest = points.at(-1);
  const out: BodyTrend = { points, latest };
  if (!latest) return out;

  const now = t(today);
  const last7 = mean(raw.filter((p) => now - t(p.date) < 7 * DAY).map((p) => p.value));
  const prev7 = mean(raw.filter((p) => now - t(p.date) >= 7 * DAY && now - t(p.date) < 14 * DAY).map((p) => p.value));
  if (last7 !== undefined && prev7 !== undefined) out.weekChange = round1(last7 - prev7);
  if (points.length >= 2) out.totalChange = round1(latest.smooth - points[0]!.smooth);

  if (key === "weight") {
    if (opts.height) out.bmi = round1(latest.value / (opts.height / 100) ** 2);
    if (out.weekChange !== undefined) out.weeklyPct = Math.round((out.weekChange / (prev7 ?? latest.value)) * 100 * 100) / 100;
    out.verdict = verdictFor(out, opts.goal);
  } else if (out.weekChange !== undefined) {
    out.verdict =
      out.weekChange <= -0.3
        ? { tone: "good", text: `허리가 일주일 새 ${Math.abs(out.weekChange)}cm 줄었어요` }
        : out.weekChange >= 0.5
          ? { tone: "off", text: `허리가 일주일 새 ${out.weekChange}cm 늘었어요` }
          : { tone: "info", text: "허리둘레는 그대로예요" };
  }
  return out;
}

/** 목표별 적정 속도: 감량 주 0.25~1%, 증량 주 0.1~0.5%, 체력은 ±0.5% 안 */
function verdictFor(tr: BodyTrend, goal?: Goal): BodyTrend["verdict"] {
  const pct = tr.weeklyPct;
  if (pct === undefined) {
    return tr.points.length < 3 ? { tone: "info", text: "2주 정도 쌓이면 흐름을 알려 드려요" } : { tone: "info", text: "지난주 기록이 있으면 일주일 변화를 계산해요" };
  }
  const kg = Math.abs(tr.weekChange!);
  if (goal === "fatloss") {
    if (pct <= -1.2) return { tone: "off", text: `주 ${kg}kg 감량은 빨라요. 근육까지 빠질 수 있어 식사를 조금 늘려 보세요` };
    if (pct <= -0.25) return { tone: "good", text: `주 ${kg}kg씩 줄고 있어요. 딱 좋은 속도예요` };
    if (pct < 0.25) return { tone: "slow", text: "거의 그대로예요. 하루 간식 하나나 음료부터 줄여 보세요" };
    return { tone: "off", text: `일주일 새 ${kg}kg 늘었어요. 이번 주 식단을 돌아봐요` };
  }
  if (goal === "muscle") {
    if (pct >= 0.8) return { tone: "off", text: `주 ${kg}kg 증가는 빨라요. 지방이 같이 붙기 쉬워요` };
    if (pct >= 0.1) return { tone: "good", text: `주 ${kg}kg씩 늘고 있어요. 근육 늘리기 좋은 속도예요` };
    if (pct > -0.25) return { tone: "slow", text: "몸무게가 그대로예요. 단백질과 식사량을 조금 늘려 보세요" };
    return { tone: "off", text: `일주일 새 ${kg}kg 줄었어요. 근육을 늘리려면 더 먹어야 해요` };
  }
  if (Math.abs(pct) <= 0.5) return { tone: "good", text: "몸무게가 안정적이에요" };
  return { tone: "info", text: `일주일 새 ${pct > 0 ? "+" : "-"}${kg}kg 변했어요` };
}

/** BMI 구간 (대한비만학회 기준) */
export function bmiLabel(bmi: number): string {
  return bmi < 18.5 ? "저체중" : bmi < 23 ? "정상" : bmi < 25 ? "비만 전 단계" : bmi < 30 ? "1단계 비만" : "2단계 이상 비만";
}
