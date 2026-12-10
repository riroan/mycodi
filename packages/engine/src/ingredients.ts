/**
 * 화장품 전성분 찾기와 내 피부 기준 성분 풀이.
 * 성분 DB(식약처·화해 같은) API가 없어 예시 제품의 전성분은 제품 설명에서 규칙으로 만든다.
 * 의학적 판단이 아니라 "이런 성분이 들었어요" 정도의 안내다.
 */
import { BEAUTY } from "./beauty";
import type { Active, SkinType, Step } from "./groom";

export type IngredientKind = "active" | "hydrate" | "soothe" | "barrier" | "uv" | "base" | "scent";

export interface IngredientInfo {
  kind: IngredientKind;
  active?: Active;
  /** 한 줄 설명 */
  note?: string;
  /** 이런 피부라면 주의 */
  caution?: { skins: SkinType[]; why: string };
}

export const INGREDIENTS: Record<string, IngredientInfo> = {
  정제수: { kind: "base" },
  글리세린: { kind: "hydrate", note: "기본 보습" },
  부틸렌글라이콜: { kind: "base" },
  "1,2-헥산다이올": { kind: "base" },
  히알루론산나트륨: { kind: "hydrate", note: "수분을 붙잡는 보습 성분" },
  판테놀: { kind: "soothe", note: "비타민 B5, 진정·보습" },
  세라마이드엔피: { kind: "barrier", note: "피부 장벽 지질" },
  병풀추출물: { kind: "soothe", note: "시카, 붉은기 진정" },
  마데카소사이드: { kind: "soothe", note: "병풀 유래 진정 성분" },
  알란토인: { kind: "soothe", note: "자극 완화" },
  스쿠알란: { kind: "barrier", note: "가벼운 오일, 보습막" },
  나이아신아마이드: { kind: "active", active: "niacinamide", note: "피지·모공·톤" },
  살리실릭애씨드: { kind: "active", active: "bha", note: "BHA, 모공 속 각질", caution: { skins: ["dry", "sensitive"], why: "건조·따가움이 생길 수 있어요. 주 2~3회부터" } },
  글라이콜릭애씨드: { kind: "active", active: "aha", note: "AHA, 표면 각질", caution: { skins: ["sensitive"], why: "자극이 생길 수 있어요. 주 1회부터" } },
  아스코빅애씨드: { kind: "active", active: "vitc", note: "순수 비타민C, 톤", caution: { skins: ["sensitive"], why: "산성이라 따가울 수 있어요" } },
  레티놀: { kind: "active", active: "retinol", note: "주름·피부결, 밤에만", caution: { skins: ["sensitive", "dry"], why: "적응기에 건조·각질이 생길 수 있어요. 주 2회부터" } },
  향료: { kind: "scent", caution: { skins: ["sensitive"], why: "향에 민감하면 자극이 될 수 있어요" } },
  리모넨: { kind: "scent", caution: { skins: ["sensitive"], why: "알레르기 주의 향 성분" } },
  리날룰: { kind: "scent", caution: { skins: ["sensitive"], why: "알레르기 주의 향 성분" } },
  에탄올: { kind: "base", note: "산뜻한 사용감", caution: { skins: ["dry", "sensitive"], why: "건조하게 느껴질 수 있어요" } },
  티트리잎오일: { kind: "soothe", note: "트러블 진정", caution: { skins: ["sensitive"], why: "에센셜 오일이라 자극이 될 수 있어요" } },
  시어버터: { kind: "barrier", note: "진한 보습", caution: { skins: ["oily"], why: "무겁게 느껴지고 모공을 막을 수 있어요" } },
  이소프로필미리스테이트: { kind: "base", caution: { skins: ["oily", "combination"], why: "모공을 막을 수 있는 성분으로 알려져 있어요" } },
  미리스틱애씨드: { kind: "base", note: "거품 세정" },
  포타슘하이드록사이드: { kind: "base", caution: { skins: ["dry", "sensitive"], why: "알칼리 세정이라 세안 뒤 당길 수 있어요" } },
  징크옥사이드: { kind: "uv", note: "무기자차, 순한 편" },
  티타늄디옥사이드: { kind: "uv", note: "무기자차" },
  에틸헥실메톡시신나메이트: { kind: "uv", note: "유기자차, 산뜻함", caution: { skins: ["sensitive"], why: "눈 시림이 있을 수 있어요" } },
  알로에베라잎추출물: { kind: "soothe", note: "진정·수분" },
  멘톨: { kind: "base", note: "쿨링", caution: { skins: ["sensitive", "dry"], why: "화한 느낌이 자극이 될 수 있어요" } },
};

export interface SkincareRecord {
  id: string;
  brand: string;
  name: string;
  step: Step;
  am: boolean;
  pm: boolean;
  ingredients: string[];
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const ACTIVE_ING: Record<Active, string> = {
  retinol: "레티놀",
  aha: "글라이콜릭애씨드",
  bha: "살리실릭애씨드",
  vitc: "아스코빅애씨드",
  benzoyl: "벤조일퍼옥사이드",
  niacinamide: "나이아신아마이드",
};

/** 제품 이름·설명으로 대략의 전성분을 만든다 (예시) */
function guessIngredients(name: string, detail: string, step: Step, actives: Active[]): string[] {
  const text = name + " " + detail;
  const out = ["정제수"];
  if (step === "cleanser") out.push(...(/폼/.test(text) ? ["미리스틱애씨드", "포타슘하이드록사이드", "글리세린"] : ["글리세린", "부틸렌글라이콜"]));
  else if (step === "sunscreen") out.push(...(/무기자차/.test(text) ? ["징크옥사이드", "티타늄디옥사이드", "부틸렌글라이콜"] : ["에틸헥실메톡시신나메이트", "에탄올", "부틸렌글라이콜"]));
  else out.push("부틸렌글라이콜", "글리세린");
  out.push(...actives.map((a) => ACTIVE_ING[a]));
  if (/히알루론/.test(text)) out.push("히알루론산나트륨");
  if (/판테놀|B5/.test(text)) out.push("판테놀");
  if (/시카|병풀/.test(text)) out.push("병풀추출물", "마데카소사이드");
  if (/세라마이드|장벽/.test(text)) out.push("세라마이드엔피", "스쿠알란");
  if (/크림/.test(text) && step === "moisturizer" && !/젤/.test(text)) out.push("시어버터");
  if (/올인원|로션/.test(text) && step !== "sunscreen") out.push("에탄올");
  out.push("1,2-헥산다이올", "알란토인");
  if (!/무향/.test(text) && hash(name) % 3 !== 0) out.push("향료", ...(hash(name) % 2 ? ["리모넨"] : []));
  return [...new Set(out)];
}

/** 무신사 뷰티에 없는 흔한 제품 몇 가지 (예시) */
const EXTRA: Omit<SkincareRecord, "id">[] = [
  { brand: "그린케어", name: "티트리 스팟 젤", step: "treatment", am: false, pm: true, ingredients: ["정제수", "부틸렌글라이콜", "티트리잎오일", "살리실릭애씨드", "알란토인", "향료"] },
  { brand: "아일랜드", name: "알로에 수딩 젤", step: "moisturizer", am: true, pm: true, ingredients: ["알로에베라잎추출물", "정제수", "글리세린", "에탄올", "향료", "리모넨"] },
  { brand: "젠틀맨스", name: "애프터쉐이브 스킨", step: "toner", am: true, pm: false, ingredients: ["정제수", "에탄올", "글리세린", "멘톨", "향료", "리날룰"] },
  { brand: "젠틀맨스", name: "올인원 에센스", step: "moisturizer", am: true, pm: true, ingredients: ["정제수", "글리세린", "부틸렌글라이콜", "나이아신아마이드", "에탄올", "향료"] },
  { brand: "리치코코", name: "코코 리치 밤", step: "moisturizer", am: false, pm: true, ingredients: ["시어버터", "이소프로필미리스테이트", "스쿠알란", "세라마이드엔피", "향료"] },
  { brand: "퓨어데이", name: "판테놀 수분 크림", step: "moisturizer", am: true, pm: true, ingredients: ["정제수", "글리세린", "판테놀", "히알루론산나트륨", "세라마이드엔피", "알란토인"] },
];

export const SKINCARE_DB: SkincareRecord[] = [
  // 실제 상품은 전성분을 지어내지 않는다
  ...BEAUTY.filter((p) => p.step && !p.shop).map((p) => ({
    id: p.id,
    brand: p.brand,
    name: p.name,
    step: p.step!,
    am: p.am,
    pm: p.pm,
    ingredients: guessIngredients(p.name, p.detail, p.step!, p.actives),
  })),
  ...EXTRA.map((e) => ({ ...e, id: `mocki-${hash(e.brand + e.name).toString(36)}` })),
];

/** 제품 이름(브랜드 포함)으로 찾기. 낱말마다 들어 있으면 되고 띄어쓰기는 무시 */
export function searchSkincare(q: string, limit = 5): SkincareRecord[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return SKINCARE_DB.filter((r) => {
    const t = (r.brand + r.name).replace(/\s+/g, "").toLowerCase();
    return words.every((w) => t.includes(w));
  }).slice(0, limit);
}

export interface IngredientReport {
  actives: Active[];
  /** 내 피부에 주의할 성분 */
  cautions: { name: string; why: string }[];
  /** 반가운 성분 (보습·진정·장벽) */
  goods: { name: string; note: string }[];
  /** DB에 없는 성분 수 */
  unknown: number;
  verdict: string;
}

export function analyzeIngredients(ingredients: string[], skin: SkinType, skinLabel: string): IngredientReport {
  const actives: Active[] = [];
  const cautions: IngredientReport["cautions"] = [];
  const goods: IngredientReport["goods"] = [];
  let unknown = 0;
  for (const name of ingredients) {
    const info = INGREDIENTS[name];
    if (!info) {
      unknown++;
      continue;
    }
    if (info.active) actives.push(info.active);
    if (info.caution?.skins.includes(skin)) cautions.push({ name, why: info.caution.why });
    else if (info.note && (info.kind === "hydrate" || info.kind === "soothe" || info.kind === "barrier" || info.kind === "active")) goods.push({ name, note: info.note });
  }
  const verdict = cautions.length ? `${skinLabel} 피부라면 살펴볼 성분 ${cautions.length}개` : `${skinLabel} 피부에 걸리는 성분이 없어요`;
  return { actives: [...new Set(actives)], cautions, goods, unknown, verdict };
}
