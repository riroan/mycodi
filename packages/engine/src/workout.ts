export type Goal = "muscle" | "fatloss" | "fitness";
export type Place = "gym" | "home";

export const GOAL_LABEL: Record<Goal, string> = { muscle: "근육 늘리기", fatloss: "체지방 줄이기", fitness: "체력·건강" };

export interface WorkoutProfile {
  goal: Goal;
  daysPerWeek: number;
  place: Place;
  level: "beginner" | "intermediate";
  /** 운동할 요일 (0=월). 개수가 daysPerWeek와 같을 때만 쓰고, 아니면 고르게 배치 */
  weekdays?: number[];
  /** 계획 종목 → 바꿔서 할 종목 */
  swaps?: Record<string, string>;
}

export interface Exercise {
  name: string;
  /** 바꾸기 전 원래 종목 (바꾼 경우만) */
  orig?: string;
  sets: number;
  reps: string;
}

export interface Session {
  /** 0=월 ... 6=일 */
  weekday: number;
  title: string;
  exercises: Exercise[];
  cardio?: string;
}

type Block = "full-a" | "full-b" | "upper" | "lower" | "push" | "pull" | "legs";

const LIB: Record<Place, Record<Block, string[]>> = {
  gym: {
    "full-a": ["스쿼트", "벤치프레스", "바벨 로우", "플랭크"],
    "full-b": ["루마니안 데드리프트", "오버헤드 프레스", "랫풀다운", "행잉 니레이즈"],
    upper: ["벤치프레스", "바벨 로우", "오버헤드 프레스", "랫풀다운", "덤벨 컬"],
    lower: ["스쿼트", "루마니안 데드리프트", "레그프레스", "카프 레이즈"],
    push: ["벤치프레스", "인클라인 덤벨 프레스", "오버헤드 프레스", "케이블 푸시다운"],
    pull: ["데드리프트", "풀업 또는 랫풀다운", "시티드 로우", "덤벨 컬"],
    legs: ["스쿼트", "레그프레스", "레그컬", "카프 레이즈"],
  },
  home: {
    "full-a": ["맨몸 스쿼트", "푸시업", "덤벨 로우(물병 가능)", "플랭크"],
    "full-b": ["런지", "파이크 푸시업", "슈퍼맨", "버드독"],
    upper: ["푸시업", "파이크 푸시업", "덤벨 로우", "딥스(의자)"],
    lower: ["불가리안 스플릿 스쿼트", "힙 브리지", "런지", "카프 레이즈"],
    push: ["푸시업", "파이크 푸시업", "딥스(의자)", "다이아몬드 푸시업"],
    pull: ["덤벨 로우", "슈퍼맨", "도어 로우(수건)", "리버스 플라이"],
    legs: ["불가리안 스플릿 스쿼트", "점프 스쿼트", "힙 브리지", "월 싯"],
  },
};

const TITLE: Record<Block, string> = {
  "full-a": "전신 A",
  "full-b": "전신 B",
  upper: "상체",
  lower: "하체",
  push: "밀기(가슴·어깨·삼두)",
  pull: "당기기(등·이두)",
  legs: "하체",
};

/** 주 n일을 월~일에 고르게 배치 */
const DAYS: Record<number, number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 4, 5],
  6: [0, 1, 2, 3, 4, 5],
};

function blocksFor(days: number): Block[] {
  if (days <= 3) return days === 2 ? ["full-a", "full-b"] : ["full-a", "full-b", "full-a"];
  if (days === 4) return ["upper", "lower", "upper", "lower"];
  if (days === 5) return ["push", "pull", "legs", "upper", "lower"];
  return ["push", "pull", "legs", "push", "pull", "legs"];
}

export function weeklyPlan(p: WorkoutProfile): Session[] {
  const days = Math.min(6, Math.max(2, Math.round(p.daysPerWeek)));
  const blocks = blocksFor(days);
  const sets = p.level === "beginner" ? 3 : 4;
  const reps = p.goal === "muscle" ? "8~12" : p.goal === "fatloss" ? "12~15" : "10";
  const cardio =
    p.goal === "fatloss" ? "마무리 유산소 25분 (빠르게 걷기·사이클, 대화 가능한 강도)" : p.goal === "fitness" ? "인터벌 10분 (30초 빠르게 / 60초 천천히)" : undefined;
  const custom = p.weekdays && new Set(p.weekdays).size === days && p.weekdays.every((d) => d >= 0 && d <= 6) ? [...new Set(p.weekdays)].sort((a, b) => a - b) : undefined;
  const slots = custom ?? DAYS[days]!;
  return blocks.map((b, i) => ({
    weekday: slots[i]!,
    title: TITLE[b],
    exercises: LIB[p.place][b].map((base) => {
      const name = p.swaps?.[base] ?? base;
      return { name, ...(name !== base ? { orig: base } : {}), sets, reps: name.includes("플랭크") || name.includes("월 싯") ? "30~45초" : reps };
    }),
    cardio,
  }));
}

export const WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"];

/** JS Date.getDay() (0=일) → 0=월 */
export function mondayIndex(jsDay: number): number {
  return (jsDay + 6) % 7;
}

/** 같은 부위를 쓰는 대체 종목 — 기구가 없거나 자리가 찼을 때, 통증이 있을 때 */
const ALT: Record<string, string[]> = {
  스쿼트: ["레그프레스", "고블릿 스쿼트", "핵 스쿼트"],
  벤치프레스: ["덤벨 벤치프레스", "체스트 프레스 머신", "푸시업"],
  "바벨 로우": ["시티드 로우", "덤벨 로우", "T바 로우"],
  플랭크: ["데드버그", "사이드 플랭크", "행잉 니레이즈"],
  "루마니안 데드리프트": ["덤벨 루마니안 데드리프트", "힙 쓰러스트", "레그컬"],
  "오버헤드 프레스": ["덤벨 숄더 프레스", "숄더 프레스 머신", "파이크 푸시업"],
  랫풀다운: ["풀업", "어시스트 풀업", "원암 케이블 풀다운"],
  "행잉 니레이즈": ["레그 레이즈", "데드버그", "케이블 크런치"],
  "덤벨 컬": ["바벨 컬", "케이블 컬", "해머 컬"],
  레그프레스: ["스쿼트", "핵 스쿼트", "불가리안 스플릿 스쿼트"],
  "카프 레이즈": ["시티드 카프 레이즈", "계단 카프 레이즈"],
  "인클라인 덤벨 프레스": ["인클라인 벤치프레스", "인클라인 체스트 프레스 머신"],
  "케이블 푸시다운": ["오버헤드 익스텐션", "딥스", "덤벨 킥백"],
  데드리프트: ["루마니안 데드리프트", "트랩바 데드리프트", "랙 풀"],
  "풀업 또는 랫풀다운": ["랫풀다운", "어시스트 풀업", "시티드 로우"],
  "시티드 로우": ["바벨 로우", "케이블 로우", "덤벨 로우"],
  레그컬: ["루마니안 데드리프트", "노르딕 컬", "힙 쓰러스트"],
  "맨몸 스쿼트": ["고블릿 스쿼트", "박스 스쿼트", "런지"],
  푸시업: ["무릎 푸시업", "인클라인 푸시업", "다이아몬드 푸시업"],
  "덤벨 로우(물병 가능)": ["도어 로우(수건)", "슈퍼맨", "리버스 플라이"],
  런지: ["리버스 런지", "스텝업", "불가리안 스플릿 스쿼트"],
  "파이크 푸시업": ["푸시업", "덤벨 숄더 프레스", "핸드스탠드 홀드"],
  슈퍼맨: ["버드독", "리버스 플라이", "굿모닝"],
  버드독: ["데드버그", "플랭크", "슈퍼맨"],
  "덤벨 로우": ["도어 로우(수건)", "리버스 플라이", "슈퍼맨"],
  "딥스(의자)": ["다이아몬드 푸시업", "푸시업", "오버헤드 익스텐션"],
  "불가리안 스플릿 스쿼트": ["런지", "스텝업", "맨몸 스쿼트"],
  "힙 브리지": ["싱글 레그 힙 브리지", "힙 쓰러스트", "굿모닝"],
  "다이아몬드 푸시업": ["딥스(의자)", "푸시업", "무릎 푸시업"],
  "도어 로우(수건)": ["덤벨 로우", "슈퍼맨", "리버스 플라이"],
  "리버스 플라이": ["슈퍼맨", "도어 로우(수건)", "Y-레이즈"],
  "점프 스쿼트": ["맨몸 스쿼트", "스텝업", "런지"],
  "월 싯": ["맨몸 스쿼트", "힙 브리지", "카프 레이즈"],
};

export function alternativesFor(name: string): string[] {
  return ALT[name] ?? [];
}

const ICS_DAY = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];

/** 운동 요일을 매주 반복 일정(.ics)으로. time "19:00", from 첫 주 기준 날짜 YYYY-MM-DD */
export function workoutIcs(sessions: Session[], time: string, from: string, minutes = 60): string {
  const [h, m] = time.split(":").map(Number) as [number, number];
  const pad = (n: number) => String(n).padStart(2, "0");
  const endMin = h * 60 + m + minutes;
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mycodi//workout//KO", "CALSCALE:GREGORIAN"];
  const base = new Date(from + "T00:00:00Z");
  const fromIdx = mondayIndex(base.getUTCDay());
  for (const s of sessions) {
    // from 이후 첫 해당 요일
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + ((s.weekday - fromIdx + 7) % 7));
    const ymd = d.toISOString().slice(0, 10).replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `UID:workout-${s.weekday}@mycodi`,
      "DTSTAMP:20260101T000000Z",
      `DTSTART:${ymd}T${pad(h)}${pad(m)}00`,
      `DTEND:${ymd}T${pad(Math.floor(endMin / 60) % 24)}${pad(endMin % 60)}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${ICS_DAY[s.weekday]}`,
      `SUMMARY:운동 · ${s.title}`,
      `DESCRIPTION:${s.exercises.map((e) => `${e.name} ${e.sets}×${e.reps}`).join("\\n")}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      `DESCRIPTION:운동 · ${s.title}`,
      "TRIGGER:-PT30M",
      "END:VALARM",
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
