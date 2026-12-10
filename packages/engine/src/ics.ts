/** 휴대폰 캘린더용 .ics 만들기 — 웹앱은 푸시가 어려우니 캘린더 알림으로 대신한다 */
export interface IcsEvent {
  uid: string;
  /** YYYY-MM-DD */
  date: string;
  /** "HH:MM" */
  start: string;
  minutes: number;
  summary: string;
  description?: string;
  /** "FREQ=WEEKLY;BYDAY=MO" */
  rrule?: string;
  /** 시작 몇 분 전에 알림 (0 = 시작할 때) */
  alarmBefore?: number;
}

export function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

const pad = (n: number) => String(n).padStart(2, "0");

export function icsCalendar(name: string, events: IcsEvent[]): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//mycodi//${name}//KO`, "CALSCALE:GREGORIAN"];
  for (const e of events) {
    const [h, m] = e.start.split(":").map(Number) as [number, number];
    const end = h * 60 + m + e.minutes;
    const ymd = e.date.replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:${e.uid}@mycodi`,
      "DTSTAMP:20260101T000000Z",
      `DTSTART:${ymd}T${pad(h)}${pad(m)}00`,
      `DTEND:${ymd}T${pad(Math.floor(end / 60) % 24)}${pad(end % 60)}00`,
      ...(e.rrule ? [`RRULE:${e.rrule}`] : []),
      `SUMMARY:${icsEscape(e.summary)}`,
      ...(e.description ? [`DESCRIPTION:${icsEscape(e.description)}`] : []),
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:${icsEscape(e.summary)}`,
      `TRIGGER:${e.alarmBefore ? `-PT${e.alarmBefore}M` : "PT0M"}`,
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
