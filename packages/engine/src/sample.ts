import type { SkinProduct } from "./groom";
import type { Item, Profile } from "./types";

type Seed = Omit<Item, "wornDates" | "createdAt"> & { wornDates?: string[] };

const seed: Seed[] = [
  { id: "s-coat-camel", name: "싱글 코트", category: "outer", sub: "coat", colors: ["camel"], warmth: 4, formality: 4, material: "울" },
  { id: "s-padding", name: "숏패딩", category: "outer", sub: "padding", colors: ["black"], warmth: 5, formality: 2 },
  { id: "s-blouson", name: "MA-1 블루종", category: "outer", sub: "blouson", colors: ["khaki"], warmth: 3, formality: 2 },
  { id: "s-cardigan", name: "니트 가디건", category: "outer", sub: "cardigan", colors: ["charcoal"], warmth: 2, formality: 3 },
  { id: "s-tee-white", name: "무지 반팔 티셔츠", category: "top", sub: "tshirt", colors: ["white"], warmth: 1, formality: 2 },
  { id: "s-oxford", name: "옥스포드 셔츠", category: "top", sub: "shirt", colors: ["skyblue"], warmth: 2, formality: 3 },
  { id: "s-knit-grey", name: "라운드 니트", category: "top", sub: "knit", colors: ["grey"], warmth: 3, formality: 3, material: "울" },
  { id: "s-knit-navy", name: "케이블 니트", category: "top", sub: "knit", colors: ["navy"], warmth: 4, formality: 3 },
  { id: "s-sweat", name: "맨투맨", category: "top", sub: "sweatshirt", colors: ["ivory"], warmth: 3, formality: 2 },
  { id: "s-jeans", name: "스트레이트 데님", category: "bottom", sub: "jeans", colors: ["indigo"], warmth: 2, formality: 2 },
  { id: "s-slacks", name: "와이드 슬랙스", category: "bottom", sub: "slacks", colors: ["black"], warmth: 3, formality: 4 },
  { id: "s-chino", name: "치노 팬츠", category: "bottom", sub: "chino", colors: ["beige"], warmth: 2, formality: 3 },
  { id: "s-sneakers", name: "레더 스니커즈", category: "shoes", sub: "sneakers", colors: ["white"], warmth: 2, formality: 2 },
  { id: "s-derby", name: "더비 슈즈", category: "shoes", sub: "derby", colors: ["black"], warmth: 2, formality: 4 },
  { id: "s-run-top", name: "드라이핏 반팔", category: "top", sub: "tshirt", colors: ["black"], warmth: 1, formality: 1, tags: ["sport"] },
  { id: "s-run-bottom", name: "트레이닝 조거", category: "bottom", sub: "jogger", colors: ["charcoal"], warmth: 2, formality: 1, tags: ["sport"] },
  { id: "s-run-shoes", name: "러닝화", category: "shoes", sub: "running", colors: ["grey"], warmth: 2, formality: 1, tags: ["sport"] },
];

export function sampleCloset(createdAt = "2026-12-01"): Item[] {
  return seed.map((s) => ({ ...s, wornDates: s.wornDates ?? [], createdAt }));
}

export const DEFAULT_PROFILE: Profile = {
  coldSensitivity: 0,
  dressCode: "bizcasual",
  mainTpos: ["work", "casual", "date"],
};

export const SAMPLE_SKIN_PRODUCTS: SkinProduct[] = [
  { id: "p-cleanser", name: "약산성 폼 클렌저", step: "cleanser", actives: [], am: true, pm: true },
  { id: "p-bha", name: "BHA 토너", step: "treatment", actives: ["bha"], am: false, pm: true },
  { id: "p-retinol", name: "레티놀 세럼 0.1%", step: "serum", actives: ["retinol"], am: false, pm: true },
  { id: "p-lotion", name: "올인원 로션", step: "moisturizer", actives: ["niacinamide"], am: true, pm: true },
];
