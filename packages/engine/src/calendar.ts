import type { Tpo } from "./types";
import type { EventKind } from "./event";

/** 캘린더 일정 한 건 */
export interface CalEntry {
  date: string; // YYYY-MM-DD
  title: string;
  /** HH:MM, 종일이면 없음 */
  time?: string;
}

export interface CalGuess {
  entry: CalEntry;
  tpo: Tpo;
  /** 준비 단계가 있는 중요한 날이면 그 종류 */
  event?: EventKind;
  /** 왜 그렇게 봤는지 (맞은 낱말) */
  why: string;
}

const RULES: { re: RegExp; tpo: Tpo; event?: EventKind }[] = [
  { re: /면접|인터뷰|interview/i, tpo: "formal", event: "interview" },
  { re: /결혼식|웨딩|wedding|예식/i, tpo: "formal", event: "wedding" },
  { re: /촬영|프로필 ?사진|사진관|photo ?shoot/i, tpo: "formal", event: "photo" },
  { re: /소개팅|데이트|date|기념일/i, tpo: "date", event: "date" },
  { re: /장례|조문|상견례|발표|피칭|투자|ir\b|계약|고객|클라이언트|미팅|외근/i, tpo: "formal" },
  { re: /헬스|pt\b|운동|러닝|요가|필라테스|클라이밍|축구|풋살|등산|수영|gym|run/i, tpo: "workout" },
  { re: /회의|출근|근무|업무|워크숍|스탠드업|1:1|원온원|사무실|office|standup|meeting/i, tpo: "work" },
  { re: /저녁|약속|모임|동창|친구|전시|영화|카페|브런치|여행|콘서트/i, tpo: "casual" },
];

/** 일정 제목으로 자리(TPO)를 어림. 모르는 일정은 null */
export function guessEntry(e: CalEntry): CalGuess | null {
  for (const r of RULES) {
    const m = e.title.match(r.re);
    if (m) return { entry: e, tpo: r.tpo, event: r.event, why: m[0] };
  }
  return null;
}

const RANK: Record<Tpo, number> = { formal: 5, date: 4, work: 3, casual: 2, workout: 1 };

/** 하루에 일정이 여럿이면 가장 차려입어야 하는 것 하나로 (운동은 따로 챙기니 가장 낮게) */
export function planFromCalendar(entries: CalEntry[], from: string, days = 7): CalGuess[] {
  const end = addDay(from, days - 1);
  const best = new Map<string, CalGuess>();
  for (const e of entries) {
    if (e.date < from || e.date > end) continue;
    const g = guessEntry(e);
    if (!g) continue;
    const cur = best.get(e.date);
    if (!cur || RANK[g.tpo] > RANK[cur.tpo] || (RANK[g.tpo] === RANK[cur.tpo] && g.event && !cur.event)) best.set(e.date, g);
  }
  return [...best.values()].sort((a, b) => a.entry.date.localeCompare(b.entry.date));
}

function addDay(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** .ics 파일에서 일정만 뽑는다 (VEVENT의 SUMMARY·DTSTART). 반복 규칙은 무시 */
export function parseIcs(text: string): CalEntry[] {
  // 접힌 줄 펴기 (RFC 5545: 줄바꿈 + 공백/탭)
  const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const out: CalEntry[] = [];
  let cur: { title?: string; start?: string } | null = null;
  for (const line of lines) {
    if (line === "BEGIN:VEVENT") cur = {};
    else if (line === "END:VEVENT") {
      if (cur?.title && cur.start) {
        const m = cur.start.match(/(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2}))?/);
        if (m) out.push({ date: `${m[1]}-${m[2]}-${m[3]}`, title: cur.title, time: m[4] ? `${m[4]}:${m[5]}` : undefined });
      }
      cur = null;
    } else if (cur) {
      const i = line.indexOf(":");
      if (i < 0) continue;
      const key = line.slice(0, i).split(";")[0]!.toUpperCase();
      const val = line.slice(i + 1);
      if (key === "SUMMARY") cur.title = val.replace(/\\,/g, ",").replace(/\;/g, ";").replace(/\\n/gi, " ").trim();
      else if (key === "DTSTART") cur.start = val;
    }
  }
  return out;
}

const SAMPLE_TITLES: [string, string | undefined][] = [
  ["주간 회의", "10:00"],
  ["고객사 미팅 (외근)", "14:00"],
  ["헬스 PT", "19:30"],
  ["팀 스탠드업", "09:30"],
  ["대학 동기 결혼식", "12:30"],
  ["친구들과 저녁 약속", "19:00"],
  ["소개팅", "18:30"],
  ["분기 발표", "15:00"],
  ["러닝 크루", "07:00"],
  ["브런치", "11:00"],
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 캘린더 연동 대신 쓰는 예시 일정. 오늘부터 7일, 평일엔 일 관련·주말엔 약속 위주 */
export function sampleCalendar(today: string): CalEntry[] {
  const out: CalEntry[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDay(today, i);
    const dow = new Date(date + "T00:00:00Z").getUTCDay();
    const h = hash("cal:" + date);
    const weekend = dow === 0 || dow === 6;
    const pool = weekend ? [4, 5, 6, 8, 9, 2] : [0, 1, 3, 7, 2, 0];
    const pick = SAMPLE_TITLES[pool[h % pool.length]!]!;
    out.push({ date, title: pick[0], time: pick[1] });
    if (!weekend && h % 3 === 0) out.push({ date, title: "헬스 PT", time: "19:30" });
  }
  return out;
}
