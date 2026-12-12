import type { Weather } from "./types";

/* ---------- 피부 ---------- */

export type SkinType = "dry" | "oily" | "combination" | "sensitive" | "normal";

export const SKIN_LABEL: Record<SkinType, string> = {
  dry: "건성",
  oily: "지성",
  combination: "복합성",
  sensitive: "민감성",
  normal: "중성",
};

export type Step = "cleanser" | "toner" | "serum" | "treatment" | "moisturizer" | "sunscreen";

export const STEP_ORDER: Step[] = ["cleanser", "toner", "serum", "treatment", "moisturizer", "sunscreen"];

export const STEP_LABEL: Record<Step, string> = {
  cleanser: "세안",
  toner: "토너",
  serum: "세럼",
  treatment: "트리트먼트",
  moisturizer: "보습",
  sunscreen: "선크림",
};

export type Active = "retinol" | "aha" | "bha" | "vitc" | "benzoyl" | "niacinamide";

export const ACTIVE_LABEL: Record<Active, string> = {
  retinol: "레티놀",
  aha: "AHA",
  bha: "BHA",
  vitc: "비타민C",
  benzoyl: "벤조일퍼옥사이드",
  niacinamide: "나이아신아마이드",
};

export interface SkinProduct {
  id: string;
  name: string;
  step: Step;
  actives: Active[];
  am: boolean;
  pm: boolean;
  /** 개봉한 날 YYYY-MM-DD */
  openedOn?: string;
  /** 전성분 (찾아서 넣었을 때) */
  ingredients?: string[];
  /** 언제·어떻게 쓰는지 한 줄 */
  use?: string;
}

/** 단계별로 언제 쓰는지 (제품에 따로 적힌 게 없을 때) */
export const STEP_USE: Record<Step, string> = {
  cleanser: "아침·저녁 세수할 때. 미지근한 물로 거품 내 30초 문지르고 헹구기",
  toner: "세안 직후 물기 있을 때. 손바닥에 덜어 얼굴에 두드려 흡수",
  serum: "토너 다음, 크림 전에. 2~3방울을 얼굴 전체에 펴 바르기",
  treatment: "저녁 토너 다음. 고민 부위에만, 처음엔 주 2~3회부터",
  moisturizer: "아침·저녁 마지막 단계(아침엔 선크림 전). 콩알만큼 얇게",
  sunscreen: "아침 스킨케어 마지막, 나가기 15분 전. 손가락 두 마디 양",
};

/** 아침·저녁 모두 쓸 때 한 통을 다 쓰는 대략적인 날 수 (보통 용량 기준) */
const LIFE_TWICE: Record<Step, number> = {
  cleanser: 75,
  toner: 60,
  serum: 45,
  treatment: 60,
  moisturizer: 50,
  sunscreen: 40,
};

export interface Supply {
  /** 개봉 뒤 지난 날 */
  used: number;
  /** 예상 총 사용 일수 */
  life: number;
  left: number;
  state: "ok" | "low" | "out";
}

/** 개봉일로 남은 양을 어림한다. 선크림은 아침에만 써도 하루 한 번이 기준. */
export function productSupply(p: SkinProduct, today: string): Supply | undefined {
  if (!p.openedOn) return undefined;
  const once = !(p.am && p.pm) && p.step !== "sunscreen";
  const life = Math.round(LIFE_TWICE[p.step] * (once ? 1.8 : 1));
  const used = Math.max(0, Math.round((Date.parse(today + "T00:00:00Z") - Date.parse(p.openedOn + "T00:00:00Z")) / 864e5));
  const left = life - used;
  return { used, life, left, state: left < 0 ? "out" : left <= 14 ? "low" : "ok" };
}

export interface Conflict {
  a: Active;
  b: Active;
  reason: string;
  fix: string;
}

export const CONFLICTS: Conflict[] = [
  { a: "retinol", b: "aha", reason: "자극·건조가 쌓임", fix: "저녁에 번갈아 쓰기" },
  { a: "retinol", b: "bha", reason: "자극·건조가 쌓임", fix: "저녁에 번갈아 쓰기" },
  { a: "retinol", b: "benzoyl", reason: "자극, 효과가 떨어질 수 있음", fix: "아침/저녁으로 나누기" },
  { a: "vitc", b: "aha", reason: "자극이 커질 수 있음", fix: "비타민C는 아침에" },
  { a: "vitc", b: "bha", reason: "자극이 커질 수 있음", fix: "비타민C는 아침에" },
  { a: "aha", b: "bha", reason: "한 번에 각질 제거가 과해질 수 있음", fix: "격일로 하나씩" },
];

export interface RoutineStep {
  step: Step;
  product?: SkinProduct;
  /** 제품이 없을 때 어떤 걸 고르면 되는지 */
  suggestion?: string;
}

export interface SkinPlan {
  am: RoutineStep[];
  pm: RoutineStep[];
  conflicts: { session: "아침" | "저녁"; conflict: Conflict; products: [string, string] }[];
  todayTips: string[];
}

function suggestionFor(step: Step, skin: SkinType): string {
  const s: Record<Step, Record<SkinType, string>> = {
    cleanser: {
      dry: "약산성 저자극 클렌저",
      oily: "약산성 폼 클렌저",
      combination: "약산성 젤 클렌저",
      sensitive: "향료 없는 저자극 클렌저",
      normal: "약산성 클렌저",
    },
    toner: { dry: "보습 토너", oily: "가벼운 토너", combination: "가벼운 토너", sensitive: "무향 진정 토너", normal: "보습 토너" },
    serum: { dry: "히알루론산 세럼", oily: "나이아신아마이드 세럼", combination: "나이아신아마이드 세럼", sensitive: "판테놀·시카 세럼", normal: "히알루론산 세럼" },
    treatment: { dry: "", oily: "BHA 토너(주 2~3회)", combination: "BHA 토너(주 2회)", sensitive: "", normal: "" },
    moisturizer: { dry: "세라마이드 크림", oily: "젤 크림", combination: "로션", sensitive: "무향 장벽 크림", normal: "로션" },
    sunscreen: { dry: "촉촉한 선크림 SPF50", oily: "산뜻한 선젤 SPF50", combination: "선크림 SPF50", sensitive: "무기자차 선크림", normal: "선크림 SPF50" },
  };
  return s[step][skin];
}

const REQUIRED_AM: Step[] = ["cleanser", "moisturizer", "sunscreen"];
const REQUIRED_PM: Step[] = ["cleanser", "moisturizer"];

function buildSession(products: SkinProduct[], required: Step[], skin: SkinType): RoutineStep[] {
  const steps: RoutineStep[] = [];
  for (const step of STEP_ORDER) {
    const ps = products.filter((p) => p.step === step);
    if (ps.length > 0) for (const p of ps) steps.push({ step, product: p });
    else if (required.includes(step)) steps.push({ step, suggestion: suggestionFor(step, skin) });
  }
  return steps;
}

function findConflicts(products: SkinProduct[], session: "아침" | "저녁") {
  const out: SkinPlan["conflicts"] = [];
  for (const c of CONFLICTS) {
    const pa = products.find((p) => p.actives.includes(c.a));
    const pb = products.find((p) => p.actives.includes(c.b) && p !== pa);
    const same = products.find((p) => p.actives.includes(c.a) && p.actives.includes(c.b));
    if (pa && pb) out.push({ session, conflict: c, products: [pa.name, pb.name] });
    else if (same) out.push({ session, conflict: c, products: [same.name, same.name] });
  }
  // 같은 자극 성분이 든 제품을 한 번에 두 개
  for (const a of ["retinol", "aha", "bha", "vitc"] as Active[]) {
    const ps = products.filter((p) => p.actives.includes(a));
    if (ps.length >= 2) out.push({ session, conflict: { a, b: a, reason: "같은 성분을 두 번 바르면 자극이 커질 수 있음", fix: "하나만 쓰거나 날을 나눠 쓰기" }, products: [ps[0]!.name, ps[1]!.name] });
  }
  return out;
}

export function skinPlan(skin: SkinType, products: SkinProduct[], weather?: Weather): SkinPlan {
  const am = products.filter((p) => p.am);
  const pm = products.filter((p) => p.pm);
  const tips: string[] = [];
  if (weather) {
    if ((weather.uvIndex ?? 0) >= 6) tips.push(`자외선 지수 ${Math.round(weather.uvIndex!)}: 밖에 오래 있으면 선크림 2~3시간마다 덧바르기`);
    else if ((weather.uvIndex ?? 0) >= 3) tips.push("자외선 보통: 아침 선크림은 그대로");
    if ((weather.humidity ?? 50) < 35) tips.push(`습도 ${Math.round(weather.humidity!)}%: 저녁 보습 한 겹 더`);
    if ((weather.humidity ?? 50) > 75 && weather.tMax >= 25) tips.push("덥고 습함: 보습은 젤 타입으로 가볍게");
    if ((weather.pm10 ?? 0) > 80) tips.push(`미세먼지 ${Math.round(weather.pm10!)}㎍/㎥: 저녁 이중세안`);
  }
  const usesActives = products.some((p) => p.actives.some((a) => a === "retinol" || a === "aha" || a === "bha"));
  if (usesActives) tips.push("레티놀·각질 제거제를 쓰는 중이라 아침 선크림은 꼭");
  if (skin === "sensitive") tips.push("새 제품은 귀 뒤에 2~3일 먼저 테스트");
  return {
    am: buildSession(am, REQUIRED_AM, skin),
    pm: buildSession(pm, REQUIRED_PM, skin),
    conflicts: [...findConflicts(am, "아침"), ...findConflicts(pm, "저녁")],
    todayTips: tips,
  };
}

/* ---------- 헤어 ---------- */

export type FaceShape = "oval" | "round" | "long" | "square" | "heart";
export const FACE_LABEL: Record<FaceShape, string> = {
  oval: "계란형",
  round: "둥근형",
  long: "긴 얼굴",
  square: "각진형",
  heart: "역삼각형",
};

export interface HairProfile {
  face: FaceShape;
  thickness: "thin" | "normal" | "thick";
  density: "low" | "normal" | "high";
  curl: "straight" | "wavy" | "curly";
  /** 이마를 드러내는 게 좋은지 */
  forehead: "show" | "hide" | "any";
  /** YYYY-MM-DD */
  lastCutOn?: string;
  /** 수염 나는 정도 */
  beard?: "sparse" | "normal" | "dense";
  /** 고른 수염 스타일 */
  beardKey?: string;
}

export interface HairStyle {
  key: string;
  name: string;
  length: "short" | "medium";
  forehead: "show" | "hide" | "part";
  perm: boolean;
  good: FaceShape[];
  avoid: FaceShape[];
  /** 미용실 요청 카드 */
  request: string;
  cycleWeeks: number;
  note: string;
}

export const HAIR_STYLES: HairStyle[] = [
  { key: "dandy", name: "댄디컷", length: "medium", forehead: "hide", perm: false, good: ["oval", "long", "heart"], avoid: ["round"], request: "앞머리 눈썹 위로 내리고, 옆·뒤는 가위로 자연스럽게 정리", cycleWeeks: 5, note: "이마를 덮어 얼굴 길이가 짧아 보임" },
  { key: "part-perm", name: "가르마펌", length: "medium", forehead: "part", perm: true, good: ["oval", "round", "square", "long"], avoid: [], request: "6:4 가르마, 앞머리 볼륨 펌, 옆머리는 다운펌으로 붙이기", cycleWeeks: 6, note: "정수리 볼륨으로 둥근 얼굴이 길어 보임" },
  { key: "leaf", name: "리프컷", length: "medium", forehead: "hide", perm: true, good: ["oval", "square", "heart"], avoid: ["long"], request: "앞머리 옆으로 흐르게, 옆머리 귀 덮는 길이, C컬 펌", cycleWeeks: 6, note: "옆 볼륨이 각진 턱선을 부드럽게 가림" },
  { key: "ivy", name: "아이비리그컷", length: "short", forehead: "show", perm: false, good: ["oval", "square", "heart", "long"], avoid: [], request: "윗머리 3~4cm 남기고 옆·뒤 짧게, 앞머리 살짝 올려 넘기기", cycleWeeks: 4, note: "단정해서 출근 복장에 잘 맞음" },
  { key: "crop", name: "크롭컷", length: "short", forehead: "hide", perm: false, good: ["oval", "long", "heart"], avoid: ["round"], request: "앞머리 짧고 일자로, 옆·뒤 투블럭에 가깝게 짧게", cycleWeeks: 3, note: "손질이 거의 필요 없음" },
  { key: "comma", name: "쉼표머리", length: "medium", forehead: "part", perm: true, good: ["oval", "round", "square"], avoid: [], request: "앞머리 한쪽을 쉼표 모양으로 말기, 옆머리 다운펌", cycleWeeks: 5, note: "이마 일부만 드러내 둥근 얼굴에 세로선" },
  { key: "slick", name: "슬릭백", length: "medium", forehead: "show", perm: false, good: ["oval", "square"], avoid: ["long", "heart"], request: "윗머리 5~7cm, 옆머리 짧게, 뒤로 넘길 수 있게 정리", cycleWeeks: 4, note: "격식 있는 자리에 강함. 긴 얼굴은 더 길어 보임" },
  { key: "shadow", name: "쉐도우펌", length: "medium", forehead: "part", perm: true, good: ["oval", "long", "square", "round"], avoid: [], request: "앞머리 내린 상태에서 넘길 수 있게 S컬, 옆머리 다운펌", cycleWeeks: 6, note: "숱이 적어도 풍성해 보임" },
];

export interface HairRec {
  style: HairStyle;
  score: number;
  why: string[];
}

export function recommendHair(p: HairProfile): HairRec[] {
  const recs = HAIR_STYLES.map((s) => {
    let score = 0;
    const why: string[] = [];
    if (s.good.includes(p.face)) {
      score += 3;
      why.push(`${FACE_LABEL[p.face]} 얼굴에 잘 맞음`);
    }
    if (s.avoid.includes(p.face)) score -= 4;
    if (p.forehead !== "any") {
      if (s.forehead === p.forehead) score += 1.5;
      else if (s.forehead === "part") score += 0.5;
      else score -= 1;
    }
    if ((p.density === "low" || p.thickness === "thin") && s.perm) {
      score += 1.5;
      why.push("펌으로 볼륨 보완");
    }
    if (p.curl === "curly" && !s.perm && s.length === "medium") {
      score -= 1;
    }
    if (p.curl === "curly" && s.length === "short") {
      score += 1;
      why.push("곱슬기가 있어도 짧으면 손질이 쉬움");
    }
    if (p.density === "high" && p.thickness === "thick" && s.length === "short") {
      score += 1;
      why.push("숱 많은 모발은 짧은 기장이 정돈돼 보임");
    }
    why.push(s.note);
    return { style: s, score, why };
  });
  return recs.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function nextCut(lastCutOn: string | undefined, cycleWeeks: number, today: string): { due: string; daysLeft: number } | undefined {
  if (!lastCutOn) return undefined;
  const last = Date.parse(lastCutOn + "T00:00:00Z");
  const due = last + cycleWeeks * 7 * 86_400_000;
  const t = Date.parse(today + "T00:00:00Z");
  return { due: new Date(due).toISOString().slice(0, 10), daysLeft: Math.round((due - t) / 86_400_000) };
}
