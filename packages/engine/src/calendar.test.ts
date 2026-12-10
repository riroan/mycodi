import { describe, it, expect } from "vitest";
import { guessEntry, parseIcs, planFromCalendar, sampleCalendar } from "./calendar";

describe("calendar", () => {
  it("제목으로 자리 어림", () => {
    expect(guessEntry({ date: "2026-12-10", title: "삼성 최종 면접" })).toMatchObject({ tpo: "formal", event: "interview" });
    expect(guessEntry({ date: "2026-12-10", title: "사촌 결혼식" })).toMatchObject({ tpo: "formal", event: "wedding" });
    expect(guessEntry({ date: "2026-12-10", title: "주간 회의" })!.tpo).toBe("work");
    expect(guessEntry({ date: "2026-12-10", title: "헬스 PT" })!.tpo).toBe("workout");
    expect(guessEntry({ date: "2026-12-10", title: "치과" })).toBeNull();
  });
  it("하루에 여럿이면 더 차려입는 쪽", () => {
    const p = planFromCalendar(
      [
        { date: "2026-12-10", title: "헬스" },
        { date: "2026-12-10", title: "주간 회의" },
        { date: "2026-12-10", title: "고객 미팅" },
        { date: "2026-12-11", title: "헬스" },
        { date: "2026-12-30", title: "결혼식" },
      ],
      "2026-12-10",
    );
    expect(p.map((g) => [g.entry.date, g.tpo])).toEqual([
      ["2026-12-10", "formal"],
      ["2026-12-11", "workout"],
    ]);
  });
  it(".ics 파싱 (접힌 줄, 종일, 이스케이프)", () => {
    const ics = [
      "BEGIN:VCALENDAR",
      "BEGIN:VEVENT",
      "DTSTART;TZID=Asia/Seoul:20261212T123000",
      "SUMMARY:대학 동기 결혼식\\, 강남",
      "END:VEVENT",
      "BEGIN:VEVENT",
      "DTSTART;VALUE=DATE:20261214",
      "SUMMARY:분기 발표 준",
      " 비",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    expect(parseIcs(ics)).toEqual([
      { date: "2026-12-12", title: "대학 동기 결혼식, 강남", time: "12:30" },
      { date: "2026-12-14", title: "분기 발표 준비", time: undefined },
    ]);
  });
  it("예시 일정은 7일치이고 모두 자리를 알 수 있다", () => {
    const s = sampleCalendar("2026-12-10");
    expect(new Set(s.map((e) => e.date)).size).toBe(7);
    expect(s.every((e) => guessEntry(e))).toBe(true);
    expect(planFromCalendar(s, "2026-12-10")).toHaveLength(7);
  });
});
