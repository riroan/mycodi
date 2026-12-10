import { eulReul } from "./josa";

/**
 * 아침 준비: 나갈 시각에서 거꾸로 계산해 몇 시에 일어나 무엇을 할지.
 * 단계마다 걸리는 시간을 더하고, 지금 시각과 끝낸 단계로 여유·빠듯함을 알려 준다.
 */

export interface PrepStep {
  id: string;
  label: string;
  min: number;
  on: boolean;
  /** 빠듯할 때 줄이거나 뺄 수 있는 단계 */
  optional?: boolean;
}

export interface MorningPrep {
  /** HH:MM */
  leaveAt: string;
  steps: PrepStep[];
}

export const DEFAULT_PREP: MorningPrep = {
  leaveAt: "08:20",
  steps: [
    { id: "wake", label: "일어나서 물 한 잔", min: 3, on: true },
    { id: "shower", label: "샤워", min: 10, on: true },
    { id: "shave", label: "면도", min: 5, on: true, optional: true },
    { id: "skin", label: "스킨케어·선크림", min: 3, on: true },
    { id: "hair", label: "머리 말리고 스타일링", min: 7, on: true },
    { id: "eat", label: "아침 먹기", min: 10, on: true, optional: true },
    { id: "dress", label: "옷 입기", min: 5, on: true },
    { id: "check", label: "향수·소지품 챙기기", min: 2, on: true },
  ],
};

export const toMin = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
export const fmtMin = (min: number): string => {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export interface PrepRow {
  step: PrepStep;
  start: number;
  end: number;
}

export interface PrepSchedule {
  /** 일어날 시각 (분) */
  wake: number;
  leave: number;
  total: number;
  rows: PrepRow[];
}

export function prepSchedule(p: MorningPrep): PrepSchedule {
  const steps = p.steps.filter((s) => s.on && s.min > 0);
  const total = steps.reduce((a, s) => a + s.min, 0);
  const leave = toMin(p.leaveAt);
  let t = leave - total;
  const rows = steps.map((step) => {
    const r = { step, start: t, end: t + step.min };
    t += step.min;
    return r;
  });
  return { wake: leave - total, leave, total, rows };
}

export type PrepState = "before" | "on" | "tight" | "ready" | "over";

export interface PrepNow {
  state: PrepState;
  /** 지금 할 단계 */
  current?: PrepRow;
  /** 나갈 때까지 남은 분 - 남은 단계 분. 음수면 빠듯함 */
  slack: number;
  text: string;
}

/** 지금 시각(분)과 끝낸 단계로 상태 한 줄 */
export function prepNow(s: PrepSchedule, now: number, done: string[]): PrepNow {
  const left = s.rows.filter((r) => !done.includes(r.step.id));
  const need = left.reduce((a, r) => a + r.step.min, 0);
  const toLeave = s.leave - now;
  const slack = toLeave - need;
  if (now > s.leave + 30) return { state: "over", slack, text: "오늘 아침 준비는 지났어요." };
  if (!left.length) return { state: "ready", slack, text: toLeave > 0 ? `준비 끝. ${toLeave}분 뒤 나가면 돼요.` : "준비 끝. 나갈 시간이에요." };
  const current = left[0];
  if (now < s.wake && !done.length) return { state: "before", current, slack, text: `${fmtMin(s.wake)}에 일어나면 ${fmtMin(s.leave)}에 여유 있게 나가요.` };
  if (slack >= 0) return { state: "on", current, slack, text: `지금은 ${current!.step.label}${slack > 0 ? ` · ${slack}분 여유` : " · 딱 맞아요"}` };
  // 빠듯함: 뺄 수 있는 단계 중 시간 큰 것부터 제안
  const cut = left.filter((r) => r.step.optional).sort((a, b) => b.step.min - a.step.min);
  let gap = -slack;
  const drop: string[] = [];
  for (const r of cut) {
    if (gap <= 0) break;
    drop.push(r.step.label);
    gap -= r.step.min;
  }
  const d = drop.join("·");
  const tip = drop.length ? ` ${d}${eulReul(d)} 건너뛰${gap <= 0 ? "면 맞아요." : "어도 빠듯해요."}` : "";
  return { state: "tight", current, slack, text: `${-slack}분 빠듯해요.${tip}` };
}
