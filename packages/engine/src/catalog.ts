import { COLORS, family } from "./color";
import { impactOf } from "./gap";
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
  /** 실제 판매처 (없으면 지어낸 예시) */
  shop?: "musinsa";
}

const BRANDS = ["어반노트", "모노웍스", "데일리폼", "브릭하우스", "코튼랩", "히든트랙", "노멀유닛", "그레이스케일", "웨더코드", "슬로우가먼트"];

interface Spec {
  /** 같은 종류가 둘 이상일 때 id 구분용 */
  key?: string;
  category: Category;
  sub: string;
  name: string;
  colors: ColorKey[];
  warmth: Warmth;
  formality: Formality;
  price: [number, number];
  details: string[];
  tags?: string[];
}

const SPECS: Spec[] = [
  { category: "outer", sub: "coat", name: "울 블렌드 싱글 코트", colors: ["camel", "charcoal", "black", "navy"], warmth: 4, formality: 4, price: [159000, 289000], details: ["울 60% · 무릎 위 기장 · 세미 오버핏", "울 70% · 노치드 라펠 · 레귤러핏"] },
  { category: "outer", sub: "trench", name: "트렌치 코트", colors: ["beige", "khaki", "black"], warmth: 3, formality: 4, price: [139000, 219000], details: ["코튼 개버딘 · 더블 브레스트 · 벨트 포함"] },
  { category: "outer", sub: "padding", name: "숏 다운 패딩", colors: ["black", "navy", "ivory", "olive"], warmth: 5, formality: 2, price: [149000, 259000], details: ["덕다운 80/20 · 허리 기장 · 스탠드 칼라", "구스다운 90/10 · 후드 탈부착"] },
  { category: "outer", sub: "blouson", name: "MA-1 블루종", colors: ["olive", "black", "navy"], warmth: 3, formality: 2, price: [79000, 139000], details: ["나일론 트윌 · 중면 패딩 · 리브 밑단"] },
  { category: "outer", sub: "blazer", name: "싱글 블레이저", colors: ["navy", "charcoal", "beige"], warmth: 3, formality: 4, price: [119000, 199000], details: ["폴리 레이온 · 투 버튼 · 언컨 구조"] },
  { category: "outer", sub: "jacket", name: "데님 트러커 재킷", colors: ["denim", "indigo", "black"], warmth: 2, formality: 2, price: [69000, 119000], details: ["12oz 데님 · 박시핏 · 원워시"] },
  { category: "outer", sub: "cardigan", name: "울 니트 가디건", colors: ["charcoal", "navy", "beige", "olive"], warmth: 3, formality: 3, price: [59000, 109000], details: ["램스울 혼방 · 5버튼 · 레귤러핏"] },
  { category: "outer", sub: "fleece", name: "보아 플리스 재킷", colors: ["ivory", "black", "beige"], warmth: 4, formality: 2, price: [59000, 99000], details: ["폴리 보아 · 풀집업 · 하이넥"] },

  { category: "top", sub: "tshirt", name: "헤비웨이트 반팔 티셔츠", colors: ["white", "black", "grey", "navy", "ivory"], warmth: 1, formality: 2, price: [19000, 39000], details: ["코튼 100% 260g · 넥 립 1.5cm", "코튼 100% 220g · 세미 오버핏"] },
  { key: "drytee", category: "top", sub: "tshirt", name: "드라이 기능성 티셔츠", colors: ["black", "navy", "grey"], warmth: 1, formality: 1, price: [19000, 35000], details: ["폴리 100% · 땀 빨리 마름 · 레귤러핏"] },
  { category: "top", sub: "shirt", name: "옥스포드 셔츠", colors: ["white", "skyblue", "ivory"], warmth: 2, formality: 3, price: [39000, 69000], details: ["코튼 옥스포드 · 버튼다운 칼라", "코튼 브로드 · 레귤러 칼라"] },
  { category: "top", sub: "polo", name: "피케 폴로 셔츠", colors: ["navy", "white", "black", "green"], warmth: 1, formality: 3, price: [39000, 59000], details: ["코튼 피케 · 2버튼 · 레귤러핏"] },
  { category: "top", sub: "knit", name: "램스울 크루넥 니트", colors: ["grey", "navy", "ivory", "charcoal", "burgundy"], warmth: 3, formality: 3, price: [49000, 89000], details: ["램스울 100% · 크루넥 · 레귤러핏", "울 50% · 케이블 조직"] },
  { category: "top", sub: "sweatshirt", name: "기모 맨투맨", colors: ["ivory", "grey", "navy", "black"], warmth: 3, formality: 2, price: [39000, 69000], details: ["코튼 기모 · 오버핏 · 사이드 립"] },
  { category: "top", sub: "hoodie", name: "스웨트 후드 티셔츠", colors: ["grey", "black", "ivory"], warmth: 3, formality: 1, price: [49000, 79000], details: ["코튼 기모 · 이중 후드 · 캥거루 포켓"] },

  { category: "bottom", sub: "slacks", name: "원턱 와이드 슬랙스", colors: ["black", "grey", "charcoal", "beige"], warmth: 3, formality: 4, price: [39000, 79000], details: ["폴리 레이온 · 원턱 · 세미와이드", "울 혼방 · 투턱 · 테이퍼드"] },
  { category: "bottom", sub: "chino", name: "치노 팬츠", colors: ["beige", "khaki", "navy", "black"], warmth: 2, formality: 3, price: [39000, 69000], details: ["코튼 트윌 · 스트레이트핏"] },
  { category: "bottom", sub: "jeans", name: "스트레이트 데님 팬츠", colors: ["denim", "indigo", "black"], warmth: 3, formality: 2, price: [49000, 99000], details: ["13oz 데님 · 스트레이트 · 원워시", "12oz 데님 · 세미와이드 · 미드워시"] },
  { category: "bottom", sub: "cargo", name: "나일론 카고 팬츠", colors: ["olive", "black", "beige"], warmth: 2, formality: 1, price: [49000, 89000], details: ["나일론 · 밴딩 · 스트링 밑단"] },
  { category: "bottom", sub: "shorts", name: "버뮤다 팬츠", colors: ["navy", "beige", "black"], warmth: 1, formality: 2, price: [29000, 49000], details: ["코튼 린넨 · 무릎 위 5cm"] },
  { category: "bottom", sub: "jogger", name: "트레이닝 조거", colors: ["charcoal", "black", "grey"], warmth: 2, formality: 1, price: [29000, 59000], details: ["폴리 스판 · 기능성 · 지퍼 포켓"], tags: ["sport"] },

  { category: "shoes", sub: "sneakers", name: "레더 스니커즈", colors: ["white", "black"], warmth: 2, formality: 2, price: [59000, 129000], details: ["소가죽 · 컵솔 · 쿠션 인솔"] },
  { category: "shoes", sub: "loafers", name: "페니 로퍼", colors: ["brown", "black"], warmth: 2, formality: 4, price: [89000, 169000], details: ["소가죽 · 고무 아웃솔 · 3cm 굽"] },
  { category: "shoes", sub: "derby", name: "플레인 더비 슈즈", colors: ["black", "brown"], warmth: 2, formality: 4, price: [89000, 179000], details: ["폴리시드 레더 · 4아일렛"] },
  { category: "shoes", sub: "boots", name: "첼시 부츠", colors: ["brown", "black"], warmth: 3, formality: 3, price: [109000, 199000], details: ["스웨이드 · 사이드 고어 · 러그솔"], tags: ["rain-bad"] },
  { category: "shoes", sub: "running", name: "데일리 러닝화", colors: ["grey", "black", "white"], warmth: 2, formality: 1, price: [79000, 149000], details: ["메쉬 갑피 · 경량 쿠셔닝"], tags: ["sport"] },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function build(): CatalogProduct[] {
  const out: CatalogProduct[] = [];
  for (const s of SPECS) {
    s.colors.forEach((color, ci) => {
      const id = `mock-${s.key ?? s.sub}-${color}`;
      const h = hash(id);
      const [lo, hi] = s.price;
      const price = Math.round((lo + ((h % 1000) / 1000) * (hi - lo)) / 1000) * 1000;
      const discount = h % 3 === 0 ? [10, 15, 20, 25, 30][h % 5]! : 0;
      out.push({
        id,
        brand: BRANDS[(h >>> 3) % BRANDS.length]!,
        name: `${s.name} ${COLORS[color].label}`,
        price,
        salePrice: discount ? Math.round((price * (100 - discount)) / 100 / 100) * 100 : undefined,
        category: s.category,
        sub: s.sub,
        colors: [color],
        warmth: s.warmth,
        formality: s.formality,
        rating: Math.round((4.3 + ((h >>> 5) % 7) / 10) * 10) / 10,
        reviews: 80 + ((h >>> 7) % 4900),
        detail: s.details[ci % s.details.length]!,
        tags: s.tags,
      });
    });
  }
  return out;
}

export const CATALOG: CatalogProduct[] = build();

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
    wornDates: [],
    createdAt,
    source: { price: p.salePrice ?? p.price, mall: "musinsa" },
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
  const evalP = (p: CatalogProduct) => {
    const imp = impactOf(productToItem(p, "plan:" + p.id, ""), pool, profile);
    return { product: p, ...imp, score: (imp.combosAdded + imp.unblocks * 60) / finalPrice(p) };
  };
  // 첫 판은 모두 계산하고, 그 뒤로는 점수 상위 몇 개만 다시 계산한다 (lazy greedy).
  let cands = CATALOG.filter((p) => finalPrice(p) <= budget && !owned(p))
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
  for (const p of CATALOG) {
    if (p.category === product.category || owned(p)) continue;
    if (Math.abs(p.formality - product.formality) > 1 || Math.abs(p.warmth - product.warmth) > 2) continue;
    const imp = impactOf(productToItem(p, "pair:" + p.id, ""), base, profile);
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
 * 룩을 완성하는 데 드는 돈: 빠진 조각마다 같은 종류·색(또는 대체 종류·색)의 가장 싼 예시 상품.
 * 맞는 상품이 없는 조각이 있으면 undefined.
 */
export function completeCost(m: LookMatch): { total: number; products: CatalogProduct[] } | undefined {
  const products: CatalogProduct[] = [];
  for (const { piece, item } of m.pieces) {
    if (item) continue;
    const subs = [piece.sub, ...(piece.altSubs ?? [])];
    const colors = [piece.color, ...(piece.altColors ?? [])];
    const cand = CATALOG.filter((p) => p.category === piece.category && subs.includes(p.sub) && colors.includes(p.colors[0]!)).sort((a, b) => finalPrice(a) - finalPrice(b))[0];
    if (!cand) return undefined;
    products.push(cand);
  }
  return { total: products.reduce((s, p) => s + finalPrice(p), 0), products };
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
