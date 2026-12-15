import type { CreamKind } from "./creams";
import { STEP_USE, type Active, type SkinProduct, type SkinType, type Step } from "./groom";

/**
 * 그루밍 제품. shop이 없는 건 지어낸 예시(화면에 "예시"로 표시), shop이 있는 건 실제 상품.
 */
export type HairKind = "wax" | "pomade" | "curl" | "spray" | "powder";

export const HAIR_KIND_LABEL: Record<HairKind, string> = {
  wax: "매트 왁스",
  pomade: "포마드",
  curl: "컬 에센스",
  spray: "하드 스프레이",
  powder: "볼륨 파우더",
};

/** 향수 향 계열 */
export type ScentFamily = "citrus" | "aquatic" | "green" | "woody" | "musk" | "spicy";

export type BeautyShape = "tube" | "bottle" | "pump" | "jar" | "tin";

export interface BeautyProduct {
  id: string;
  /** 쇼핑몰 대표 사진 주소 */
  image?: string;
  brand: string;
  name: string;
  price: number;
  salePrice?: number;
  /** 스킨케어 단계 (헤어 제품이면 없음) */
  step?: Step;
  hair?: HairKind;
  /** 향수면 향 계열 */
  scent?: ScentFamily;
  /** 크림이면 종류 */
  cream?: CreamKind;
  actives: Active[];
  am: boolean;
  pm: boolean;
  /** 특히 잘 맞는 피부 */
  skins: SkinType[];
  rating: number;
  reviews: number;
  detail: string;
  /** 언제·어떻게 쓰는지 한 줄 */
  use?: string;
  shape: BeautyShape;
  /** 용기 색 */
  tint: string;
  /** 실제 판매처 (없으면 지어낸 예시) */
  shop?: "oliveyoung";
}

/** 실제 상품. 앱 데이터(JSON)에서 loadAppData로 채운다 */
export const BEAUTY: BeautyProduct[] = [];


/** 이 단계에 쓸 예시 제품. 내 피부에 맞는 것부터. */
export function beautyFor(step: Step, skin: SkinType): BeautyProduct[] {
  return BEAUTY.filter((p) => p.step === step).sort((a, b) => Number(b.skins.includes(skin)) - Number(a.skins.includes(skin)) || b.reviews - a.reviews);
}

const STYLE_KINDS: Record<string, HairKind[]> = {
  dandy: ["wax", "spray"],
  "part-perm": ["curl", "spray"],
  leaf: ["curl", "wax"],
  ivy: ["wax", "pomade"],
  crop: ["wax", "powder"],
  comma: ["curl", "spray"],
  slick: ["pomade", "spray"],
  shadow: ["curl", "powder"],
};

/** 헤어스타일 손질에 맞는 제품 */
export function hairProductsFor(styleKey: string, thin = false): BeautyProduct[] {
  const kinds = [...(STYLE_KINDS[styleKey] ?? ["wax"])];
  if (thin && !kinds.includes("powder")) kinds.push("powder");
  return kinds.map((k) => BEAUTY.filter((p) => p.hair === k).sort((a, b) => b.reviews - a.reviews)[0]!).filter(Boolean);
}

export function beautyToSkinProduct(p: BeautyProduct, id: string): SkinProduct {
  return { id, name: `${p.brand} ${p.name}`, step: p.step ?? "moisturizer", actives: p.actives, am: p.am, pm: p.pm, use: p.use };
}

/** 내 제품을 언제 쓰는지: 제품에 적힌 것 → 같은 이름의 올리브영 상품 → 단계 기본 설명 */
export function whenToUse(p: SkinProduct): string {
  const own = p.use ?? BEAUTY.find((b) => `${b.brand} ${b.name}` === p.name)?.use;
  if (own) return own;
  // 단계 기본 설명은 아침·저녁 둘 다 쓰는 걸 가정하므로, 한쪽만 쓰는 제품이면 그에 맞춘다
  const base = STEP_USE[p.step];
  if (p.am && !p.pm) return `아침에만 · ${base.replace(/^아침·저녁 /, "").replace(/\(아침엔 선크림 전\)/, "(선크림 전)")}`;
  if (p.pm && !p.am) return `저녁에만 · ${base.replace(/^아침·저녁 /, "").replace(/\(아침엔 선크림 전\)/, "").replace(/^저녁 /, "")}`;
  return base;
}
