import type { Tpo } from "./types";

/** 중요한 날 — 면접·소개팅·결혼식 하객·사진 촬영. 날짜를 거꾸로 세서 그루밍·옷 준비를 나눠 준다. */
export type EventKind = "interview" | "date" | "wedding" | "photo";

export interface CareEvent {
  id: string;
  kind: EventKind;
  date: string; // YYYY-MM-DD
  title?: string;
  done?: string[]; // 끝낸 단계 key
}

export interface PrepTask {
  key: string;
  /** 며칠 전에 할지 (0 = 당일) */
  before: number;
  label: string;
  why: string;
}

export const EVENT_INFO: Record<EventKind, { label: string; tpo: Tpo; icon: string }> = {
  interview: { label: "면접", tpo: "formal", icon: "💼" },
  date: { label: "소개팅·데이트", tpo: "date", icon: "🌹" },
  wedding: { label: "결혼식 하객", tpo: "formal", icon: "💐" },
  photo: { label: "사진 촬영", tpo: "formal", icon: "📸" },
};

const COMMON: PrepTask[] = [
  { key: "cut", before: 5, label: "이발", why: "자른 직후보다 3~5일 지나야 자연스러워요" },
  { key: "try", before: 3, label: "코디 미리 입어 보기", why: "핏·얼룩·보풀을 미리 찾아야 고칠 시간이 있어요" },
  { key: "brow", before: 2, label: "눈썹 정리", why: "뽑은 자리 붉은 기가 하루 이틀이면 가라앉아요" },
  { key: "exfoliate", before: 2, label: "각질 정리·수분 팩", why: "전날 하면 예민해질 수 있어 이틀 전이 안전해요" },
  { key: "iron", before: 1, label: "다림질·스팀, 신발 닦기", why: "구김과 신발 앞코가 첫인상을 크게 바꿔요" },
  { key: "nails", before: 1, label: "손톱 정리", why: "악수·식사 때 손이 생각보다 잘 보여요" },
  { key: "sleep", before: 1, label: "일찍 자고, 짠 음식·술 줄이기", why: "다음 날 얼굴 붓기와 다크서클이 줄어요" },
  { key: "shave", before: 0, label: "면도·스타일링", why: "아침에 하되 예민하면 전날 밤에" },
];

const EXTRA: Record<EventKind, PrepTask[]> = {
  interview: [{ key: "route", before: 1, label: "가는 길·시간 확인, 서류 챙기기", why: "당일 아침을 여유 있게 쓰려면 전날 끝내 두기" }],
  date: [{ key: "scent", before: 0, label: "향수 한두 번 (손목·목 뒤)", why: "가까이 앉으니 은은하게, 한 팔 거리에서만" }],
  wedding: [{ key: "gift", before: 1, label: "축의금 봉투 준비", why: "당일 ATM 찾느라 늦지 않게" }],
  photo: [
    { key: "mask", before: 1, label: "저녁에 진정 팩, 잡티 가리기 연습", why: "카메라는 피부 결과 붉은 기를 더 크게 잡아요" },
    { key: "solid", before: 3, label: "무늬 없는 옷으로 고르기", why: "잔체크·잔줄무늬는 화면에서 물결처럼 떨려요" },
  ],
};

export function eventTasks(kind: EventKind): PrepTask[] {
  return [...COMMON, ...EXTRA[kind]].sort((a, b) => b.before - a.before);
}

function dayDiff(from: string, to: string): number {
  return Math.round((Date.parse(to + "T00:00:00Z") - Date.parse(from + "T00:00:00Z")) / 864e5);
}

export function addDaysStr(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export type TaskState = "done" | "today" | "late" | "later";

export interface EventPlan {
  event: CareEvent;
  dLeft: number;
  tasks: (PrepTask & { on: string; state: TaskState })[];
  /** 오늘 할 것 (+ 놓친 것) */
  now: (PrepTask & { on: string; state: TaskState })[];
  pct: number;
}

/** 이미 지난 일정은 null. 준비 기간보다 남은 날이 짧으면 앞쪽 단계를 오늘로 당긴다. */
export function eventPlan(event: CareEvent, today: string): EventPlan | null {
  const dLeft = dayDiff(today, event.date);
  if (dLeft < 0) return null;
  const done = new Set(event.done ?? []);
  const tasks = eventTasks(event.kind).map((t) => {
    const before = Math.min(t.before, dLeft);
    const on = addDaysStr(event.date, -before);
    const state: TaskState = done.has(t.key) ? "done" : on === today ? "today" : on < today ? "late" : "later";
    return { ...t, before, on, state };
  });
  const now = tasks.filter((t) => t.state === "today" || t.state === "late");
  const pct = Math.round((tasks.filter((t) => t.state === "done").length / tasks.length) * 100);
  return { event, dLeft, tasks, now, pct };
}

/** 앞으로 다가오는 일정 중 가장 가까운 것부터 */
export function upcomingEvents(events: CareEvent[], today: string): EventPlan[] {
  return events
    .map((e) => eventPlan(e, today))
    .filter((p): p is EventPlan => !!p)
    .sort((a, b) => a.dLeft - b.dLeft);
}

export function eventName(e: CareEvent): string {
  return e.title?.trim() || EVENT_INFO[e.kind].label;
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

/**
 * 캘린더(.ics) — 아직 안 한 준비 단계를 그날 저녁 8시 10분짜리 일정으로, 알림 포함.
 * 웹앱은 푸시가 어려우니 휴대폰 캘린더 알림으로 대신한다.
 */
export function eventIcs(plan: EventPlan, hour = 20): string {
  const name = eventName(plan.event);
  const stamp = "20260101T000000Z";
  const hh = String(hour).padStart(2, "0");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mycodi//event prep//KO", "CALSCALE:GREGORIAN"];
  const push = (uid: string, date: string, start: string, end: string, summary: string, desc: string) =>
    lines.push(
      "BEGIN:VEVENT",
      `UID:${uid}@mycodi`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${date.replace(/-/g, "")}T${start}`,
      `DTEND:${date.replace(/-/g, "")}T${end}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(desc)}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(summary)}`,
      "TRIGGER:PT0M",
      "END:VALARM",
      "END:VEVENT",
    );
  for (const t of plan.tasks) {
    if (t.state === "done") continue;
    // 당일 할 일은 아침 7시에
    const at = t.before === 0 ? "070000" : `${hh}0000`;
    const end = t.before === 0 ? "071000" : `${hh}1000`;
    push(`${plan.event.id}-${t.key}`, t.on, at, end, `${name} 준비: ${t.label}`, t.why);
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
