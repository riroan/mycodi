import { COLORS, family } from "./color";
import { impactAgainst } from "./gap";
import { rankOutfits, type Conditions } from "./outfit";
import type { LookMatch } from "./looks";
import type { Category, ColorKey, Formality, Item, Profile, Warmth } from "./types";

/**
 * 옷 상품 목록. 코드에 든 건 지어낸 예시이고(화면에 "예시 상품"),
 * 실제 상품(shop 있음)은 앱 데이터(JSON)에서 loadAppData로 뒤에 붙는다.
 */
export interface CatalogProduct {
  id: string;
  brand: string;
  name: string;
  /** 정가 */
  price: number;
  /** 할인가 (없으면 정가) */
  salePrice?: number;
  category: Category;
  sub: string;
  colors: ColorKey[];
  warmth: Warmth;
  formality: Formality;
  rating: number;
  reviews: number;
  /** 소재·핏 한 줄 */
  detail: string;
  tags?: string[];
  /** 실제 상품 페이지 */
  url?: string;
  /** 쇼핑몰 대표 사진 주소 */
  image?: string;
  /** 실제 판매처 (없으면 지어낸 예시) */
  shop?: Shop;
}

export type Shop = "musinsa" | "yemomile" | "kream" | "uniqlo";
export const SHOP_LABEL: Record<Shop, string> = { musinsa: "무신사", yemomile: "예모마일", kream: "KREAM", uniqlo: "유니클로" };

/** 실제 상품. 앱 데이터(JSON)에서 loadAppData로 채운다 */
export const CATALOG: CatalogProduct[] = [];

const SUB_WORDS: Record<string, string[]> = {
  coat: ["코트"],
  trench: ["트렌치"],
  padding: ["패딩", "다운"],
  blouson: ["블루종", "ma-1", "항공"],
  blazer: ["블레이저", "재킷", "셋업"],
  jacket: ["트러커", "데님 재킷", "재킷"],
  cardigan: ["가디건"],
  fleece: ["플리스", "보아"],
  tshirt: ["티셔츠", "반팔", "티"],
  shirt: ["셔츠", "옥스포드"],
  polo: ["폴로", "피케"],
  knit: ["니트", "스웨터"],
  sweatshirt: ["맨투맨", "스웻"],
  hoodie: ["후드"],
  slacks: ["슬랙스"],
  chino: ["치노", "면바지"],
  jeans: ["데님 팬츠", "청바지", "진"],
  cargo: ["카고"],
  shorts: ["반바지", "버뮤다", "쇼츠"],
  jogger: ["조거", "트레이닝"],
  sneakers: ["스니커즈", "운동화"],
  loafers: ["로퍼"],
  derby: ["더비", "구두"],
  boots: ["부츠", "첼시"],
  running: ["러닝화", "러닝"],
};

/**
 * 검색어로 예시 상품을 찾는다. 종류·색 단어가 맞을수록 위로.
 * 같은 계열 색(예: 차콜↔그레이)도 약하게 쳐 준다.
 */
export function searchCatalog(query: string, opts: { category?: Category; limit?: number } = {}): CatalogProduct[] {
  const q = query.toLowerCase().replace(/남성|남자|맨즈/g, " ");
  const subs = Object.entries(SUB_WORDS)
    .filter(([, ws]) => ws.some((w) => q.includes(w)))
    .map(([k]) => k);
  const colors = (Object.keys(COLORS) as ColorKey[]).filter((c) => q.includes(COLORS[c].label.toLowerCase()) || (c === "denim" && q.includes("청")));
  const words = q.split(/\s+/).filter((w) => w.length >= 2);
  // 종류를 말했으면 그 종류의 카테고리 안에서만 찾는다 (블랙 코트 → 블랙 슬랙스 X)
  const cats = new Set(CATALOG.filter((p) => subs.includes(p.sub)).map((p) => p.category));
  const scored = CATALOG.filter((p) => (!opts.category || p.category === opts.category) && (cats.size === 0 || cats.has(p.category)))
    .map((p) => {
      let s = 0;
      if (subs.includes(p.sub)) s += 3;
      // 실제 상품은 색이 여럿이라 하나라도 맞으면 된다
      if (p.colors.some((c) => colors.includes(c))) s += 2;
      else if (colors.some((x) => p.colors.some((c) => family(x) === family(c)))) s += 0.5;
      const text = `${p.brand} ${p.name} ${p.detail}`.toLowerCase();
      for (const w of words) if (text.includes(w)) s += 0.6;
      return { p, s };
    })
    .filter((x) => x.s > 0 || (!query.trim() && opts.category))
    .sort((a, b) => b.s - a.s || Number(!!b.p.shop) - Number(!!a.p.shop) || b.p.reviews - a.p.reviews);
  return scored.slice(0, opts.limit ?? 12).map((x) => x.p);
}

export function productToItem(p: CatalogProduct, id: string, createdAt: string): Item {
  return {
    id,
    name: p.name.replace(new RegExp(`\\s${COLORS[p.colors[0]!].label}$`), ""),
    category: p.category,
    sub: p.sub,
    colors: p.colors,
    warmth: p.warmth,
    formality: p.formality,
    tags: p.tags,
    image: p.image,
    wornDates: [],
    createdAt,
    source: { price: p.salePrice ?? p.price, mall: p.shop ?? "musinsa" },
  };
}

export interface BudgetPick {
  product: CatalogProduct;
  combosAdded: number;
  unblocks: number;
}

/** 상품 가격(할인가 우선) */
export const finalPrice = (p: CatalogProduct) => p.salePrice ?? p.price;

/**
 * 예산 안에서 옷장을 가장 많이 넓혀 주는 상품 묶음을 고른다.
 * 한 번에 하나씩, "원당 늘어나는 조합"이 가장 큰 상품을 더해 가는 탐욕법.
 * 같은 종류(sub)는 한 번만, 이미 가진 종류·색은 건너뛴다.
 */
export function budgetPlan(closet: Item[], profile: Profile, budget: number, maxItems = 4): { picks: BudgetPick[]; spent: number } {
  const picks: BudgetPick[] = [];
  let pool = [...closet];
  let left = budget;
  const owned = (p: CatalogProduct) => pool.some((i) => i.sub === p.sub && i.colors[0] === p.colors[0]);
  let impact = impactAgainst(pool, profile);
  const evalP = (p: CatalogProduct) => {
    const imp = impact(productToItem(p, "plan:" + p.id, ""));
    return { product: p, ...imp, score: (imp.combosAdded + imp.unblocks * 60) / finalPrice(p) };
  };
  // 상의·하의·신발 중 빠진 종류가 있으면 옷 하나로는 조합이 안 생겨 점수가 모두 0이다.
  // 그럴 땐 빠진 종류마다 무난한(무채색·캐주얼~스마트) 상품 중 싼 것으로 첫 세트를 먼저 맞춘다
  const missing = (["top", "bottom", "shoes"] as const).filter((c) => !pool.some((i) => i.category === c && !i.stored));
  if (missing.length) {
    const NEUTRAL = new Set(["white", "black", "navy", "grey", "charcoal", "indigo", "beige", "ivory", "denim"]);
    const starter = missing.map((c) =>
      CATALOG.filter((p) => p.category === c && p.formality >= 2 && p.formality <= 3 && p.warmth >= 2 && p.warmth <= 3 && NEUTRAL.has(p.colors[0]!)).sort((a, b) => finalPrice(a) - finalPrice(b))[0],
    );
    const total = starter.reduce((a, p) => a + (p ? finalPrice(p) : 0), 0);
    if (starter.every(Boolean) && total <= budget) {
      const items = starter.map((p) => productToItem(p!, "plan:" + p!.id, ""));
      const full = [...pool, ...items];
      starter.forEach((p, i) => {
        const imp = impactAgainst(full.filter((x) => x !== items[i]), profile)(items[i]!);
        picks.push({ product: p!, combosAdded: imp.combosAdded, unblocks: imp.unblocks });
      });
      pool = full;
      left -= total;
      impact = impactAgainst(pool, profile);
    }
  }
  // 첫 판은 모두 계산하고, 그 뒤로는 점수 상위 몇 개만 다시 계산한다 (lazy greedy).
  let cands = CATALOG.filter((p) => finalPrice(p) <= left && !owned(p))
    .map(evalP)
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);
  while (picks.length < maxItems) {
    cands = cands.filter((c) => finalPrice(c.product) <= left && !picks.some((x) => x.product.sub === c.product.sub));
    if (!cands.length) break;
    if (picks.length > 0) {
      const head = cands.slice(0, 10).map((c) => evalP(c.product));
      cands = [...head, ...cands.slice(10)].filter((c) => c.score > 0).sort((a, b) => b.score - a.score);
      if (!cands.length) break;
    }
    const best = cands.shift()!;
    picks.push({ product: best.product, combosAdded: best.combosAdded, unblocks: best.unblocks });
    pool = [...pool, productToItem(best.product, "plan:" + best.product.id, "")];
    impact = impactAgainst(pool, profile);
    left -= finalPrice(best.product);
  }
  return { picks, spent: budget - left };
}

/** 내 옷과 비슷한 상품을 찾을 검색어 (예: "브라운 로퍼") */
export function similarQuery(item: Pick<Item, "sub" | "colors" | "name">): string {
  const kind = (item.sub && SUB_WORDS[item.sub]?.[0]) || item.name;
  const color = item.colors[0] ? COLORS[item.colors[0]].label : "";
  return `${color} ${kind}`.trim();
}

/**
 * 이 상품과 함께 사면 좋은 다른 종류의 상품.
 * 옷장 + 이 상품에 더했을 때 조합이 가장 많이 늘어나는 것을 카테고리별로 하나씩.
 */
export function pairWith(product: CatalogProduct, closet: Item[], profile: Profile, limit = 3): BudgetPick[] {
  const base = [...closet, productToItem(product, "pair:self", "")];
  const owned = (p: CatalogProduct) => base.some((i) => i.sub === p.sub && i.colors[0] === p.colors[0]);
  const best = new Map<Category, BudgetPick & { score: number }>();
  const impact = impactAgainst(base, profile);
  for (const p of CATALOG) {
    if (p.category === product.category || owned(p)) continue;
    if (Math.abs(p.formality - product.formality) > 1 || Math.abs(p.warmth - product.warmth) > 2) continue;
    const imp = impact(productToItem(p, "pair:" + p.id, ""));
    const score = imp.combosAdded + imp.unblocks * 60;
    if (score <= 0) continue;
    const cur = best.get(p.category);
    if (!cur || score > cur.score) best.set(p.category, { product: p, ...imp, score });
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ product, combosAdded, unblocks }) => ({ product, combosAdded, unblocks }));
}

/**
 * 지금 조건(날씨·자리)에서 코디가 안 나올 때, 하나만 사면 코디가 나오는 상품.
 * 사고 나서 나오는 코디 점수가 가장 높은 것을 카테고리마다 하나씩 (같으면 후기 많은 것).
 */
export function unblockFor(closet: Item[], cond: Conditions, profile: Profile, limit = 3): CatalogProduct[] {
  if (rankOutfits(closet, cond, profile).length > 0) return [];
  const best = new Map<Category, { p: CatalogProduct; score: number }>();
  for (const p of CATALOG) {
    const top = rankOutfits([...closet, productToItem(p, "fix:" + p.id, "")], cond, profile)[0];
    if (!top) continue;
    const cur = best.get(p.category);
    if (!cur || top.score > cur.score + 1e-9 || (Math.abs(top.score - cur.score) < 1e-9 && p.reviews > cur.p.reviews)) best.set(p.category, { p, score: top.score });
  }
  return [...best.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.p);
}

/**
 * 룩을 완성하는 데 드는 돈: 빠진 조각마다 룩에 골라 둔 상품 가격, 없으면 같은 종류·색(또는 대체 종류·색)의 가장 싼 상품.
 * 맞는 상품이 없는 조각이 있으면 undefined.
 */
export function completeCost(m: LookMatch): { total: number; products: CatalogProduct[] } | undefined {
  const products: CatalogProduct[] = [];
  let picked = 0;
  for (const { piece, item } of m.pieces) {
    if (item) continue;
    // 룩에 골라 둔 상품이 있으면 그 가격
    if (piece.price) {
      picked += piece.price;
      continue;
    }
    const subs = [piece.sub, ...(piece.altSubs ?? [])];
    const colors = [piece.color, ...(piece.altColors ?? [])];
    const cand = CATALOG.filter((p) => p.category === piece.category && subs.includes(p.sub) && colors.includes(p.colors[0]!)).sort((a, b) => finalPrice(a) - finalPrice(b))[0];
    if (!cand) return undefined;
    products.push(cand);
  }
  return { total: picked + products.reduce((s, p) => s + finalPrice(p), 0), products };
}

/** 운동할 때 입을 옷: 기능성 상의, 운동용 하의, 러닝화. 옷장에 없는 칸만 예시 상품을 붙인다. */
export function workoutKit(closet: Item[]): { slot: "top" | "bottom" | "shoes"; label: string; owned?: Item; product?: CatalogProduct }[] {
  const sport = (i: Item) => i.formality <= 1;
  const slots = [
    { slot: "top" as const, label: "운동용 상의", has: (i: Item) => i.category === "top" && sport(i), sub: "tshirt" },
    { slot: "bottom" as const, label: "운동용 하의", has: (i: Item) => i.category === "bottom" && (sport(i) || i.sub === "jogger"), sub: "jogger" },
    { slot: "shoes" as const, label: "러닝화", has: (i: Item) => i.category === "shoes" && (i.sub === "running" || sport(i)), sub: "running" },
  ];
  return slots.map(({ slot, label, has, sub }) => {
    const owned = closet.find(has);
    if (owned) return { slot, label, owned };
    const product = CATALOG.filter((p) => p.sub === sub && p.formality <= 1).sort((a, b) => b.reviews - a.reviews)[0];
    return { slot, label, product };
  });
}
