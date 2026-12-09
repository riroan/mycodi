export type Goal = "muscle" | "fatloss" | "fitness";
export type Place = "gym" | "home";

export const GOAL_LABEL: Record<Goal, string> = { muscle: "근육 늘리기", fatloss: "체지방 줄이기", fitness: "체력·건강" };

export interface WorkoutProfile {
  goal: Goal;
  daysPerWeek: number;
  place: Place;
  level: "beginner" | "intermediate";
}

export interface Exercise {
  name: string;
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
  return blocks.map((b, i) => ({
    weekday: DAYS[days]![i]!,
    title: TITLE[b],
    exercises: LIB[p.place][b].map((name) => ({ name, sets, reps: name.includes("플랭크") || name.includes("월 싯") ? "30~45초" : reps })),
    cardio,
  }));
}

export const WEEKDAY = ["월", "화", "수", "목", "금", "토", "일"];

/** JS Date.getDay() (0=일) → 0=월 */
export function mondayIndex(jsDay: number): number {
  return (jsDay + 6) % 7;
}
