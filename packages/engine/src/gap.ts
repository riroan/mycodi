import { family } from "./color";
import { countOutfits, rankOutfits } from "./outfit";
import type { Category, ColorKey, Formality, Item, OutfitPick, Profile, Tpo, Warmth } from "./types";

export interface Essential {
  key: string;
  name: string;
  category: Category;
  sub: string;
  color: ColorKey;
  warmth: Warmth;
  formality: Formality;
  /** 무신사 검색어 */
  query: string;
}

/** 남성 기본 옷장 후보. 갭 분석은 이 중에서 "있으면 조합이 가장 많이 늘어나는 것"을 고른다. */
export const ESSENTIALS: Essential[] = [
  { key: "tee-white", name: "화이트 반팔 티셔츠", category: "top", sub: "tshirt", color: "white", warmth: 1, formality: 2, query: "남성 화이트 무지 반팔 티셔츠" },
  { key: "tee-black", name: "블랙 반팔 티셔츠", category: "top", sub: "tshirt", color: "black", warmth: 1, formality: 2, query: "남성 블랙 무지 반팔 티셔츠" },
  { key: "oxford-white", name: "화이트 옥스포드 셔츠", category: "top", sub: "shirt", color: "white", warmth: 2, formality: 3, query: "남성 화이트 옥스포드 셔츠" },
  { key: "shirt-skyblue", name: "스카이블루 셔츠", category: "top", sub: "shirt", color: "skyblue", warmth: 2, formality: 4, query: "남성 스카이블루 셔츠" },
  { key: "sweat-grey", name: "그레이 맨투맨", category: "top", sub: "sweatshirt", color: "grey", warmth: 3, formality: 2, query: "남성 그레이 맨투맨" },
  { key: "knit-navy", name: "네이비 니트", category: "top", sub: "knit", color: "navy", warmth: 3, formality: 3, query: "남성 네이비 울 니트" },
  { key: "knit-ivory", name: "아이보리 니트", category: "top", sub: "knit", color: "ivory", warmth: 3, formality: 3, query: "남성 아이보리 니트" },
  { key: "knit-charcoal-heavy", name: "차콜 두꺼운 니트", category: "top", sub: "knit", color: "charcoal", warmth: 4, formality: 3, query: "남성 차콜 헤비 니트" },
  { key: "jeans-indigo", name: "진청 스트레이트 데님", category: "bottom", sub: "jeans", color: "indigo", warmth: 2, formality: 2, query: "남성 생지 스트레이트 데님" },
  { key: "chino-beige", name: "베이지 치노 팬츠", category: "bottom", sub: "chino", color: "beige", warmth: 2, formality: 3, query: "남성 베이지 치노 팬츠" },
  { key: "slacks-black", name: "블랙 슬랙스", category: "bottom", sub: "slacks", color: "black", warmth: 3, formality: 4, query: "남성 블랙 와이드 슬랙스" },
  { key: "slacks-grey", name: "그레이 울 슬랙스", category: "bottom", sub: "slacks", color: "grey", warmth: 3, formality: 4, query: "남성 그레이 울 슬랙스" },
  { key: "shorts-navy", name: "네이비 반바지", category: "bottom", sub: "shorts", color: "navy", warmth: 1, formality: 2, query: "남성 네이비 버뮤다 팬츠" },
  { key: "cardigan-navy", name: "네이비 가디건", category: "outer", sub: "cardigan", color: "navy", warmth: 2, formality: 3, query: "남성 네이비 니트 가디건" },
  { key: "blazer-navy", name: "네이비 블레이저", category: "outer", sub: "blazer", color: "navy", warmth: 3, formality: 4, query: "남성 네이비 블레이저" },
  { key: "blouson-khaki", name: "카키 블루종", category: "outer", sub: "blouson", color: "khaki", warmth: 3, formality: 2, query: "남성 카키 MA-1 블루종" },
  { key: "trench-beige", name: "베이지 트렌치코트", category: "outer", sub: "trench", color: "beige", warmth: 3, formality: 4, query: "남성 베이지 트렌치코트" },
  { key: "coat-charcoal", name: "차콜 울 코트", category: "outer", sub: "coat", color: "charcoal", warmth: 4, formality: 4, query: "남성 차콜 울 싱글 코트" },
  { key: "padding-black", name: "블랙 숏패딩", category: "outer", sub: "padding", color: "black", warmth: 5, formality: 2, query: "남성 블랙 숏패딩" },
  { key: "sneakers-white", name: "화이트 스니커즈", category: "shoes", sub: "sneakers", color: "white", warmth: 2, formality: 2, query: "남성 화이트 레더 스니커즈" },
  { key: "derby-black", name: "블랙 더비 슈즈", category: "shoes", sub: "derby", color: "black", warmth: 2, formality: 4, query: "남성 블랙 더비 슈즈" },
  { key: "loafer-brown", name: "브라운 로퍼", category: "shoes", sub: "loafers", color: "brown", warmth: 2, formality: 4, query: "남성 브라운 페니 로퍼" },
];

export interface Gap {
  essential: Essential;
  /** 새로 생기는 괜찮은 조합 수 (대표 날씨 7개 × 주 TPO 합계) */
  combosAdded: number;
  /** 지금 조합이 하나도 안 나오는 상황 중 이것으로 해결되는 수 */
  unblocks: number;
  /** 옷장에 이 종류가 아예 없어 하나만 더해선 조합이 안 생길 때: 먼저 갖출 첫 옷 */
  starter?: boolean;
}

/** 종류별로 가장 무난한 첫 옷 (옷장이 거의 비었을 때) */
const STARTERS: Record<Category, string[]> = {
  top: ["tee-white", "oxford-white"],
  bottom: ["jeans-indigo", "chino-beige"],
  shoes: ["sneakers-white"],
  outer: ["cardigan-navy", "coat-charcoal"],
};

const SCENARIOS = [30, 24, 19, 14, 10, 6, 0];
const GOOD = 0.7;

function asItem(e: Essential): Item {
  return {
    id: "gap:" + e.key,
    name: e.name,
    category: e.category,
    sub: e.sub,
    colors: [e.color],
    warmth: e.warmth,
    formality: e.formality,
    wornDates: [],
    createdAt: "1970-01-01",
  };
}

function owned(closet: Item[], e: Essential): boolean {
  return closet.some((i) => i.category === e.category && i.sub === e.sub && i.colors[0] && family(i.colors[0]) === family(e.color));
}

/** 대표 날씨 × TPO마다 좋은 조합 수. must가 있으면 그 옷이 들어간 조합만 (조합 점수는 서로 독립이라 더한 옷의 몫과 같다). */
function countGood(closet: Item[], tpos: Tpo[], profile: Profile, must?: Item): { total: number; perScenario: number[] } {
  const perScenario: number[] = [];
  for (const t of SCENARIOS)
    for (const tpo of tpos)
      perScenario.push(countOutfits(closet, { weather: { tMin: t - 3, tMax: t + 3, rainProb: 10 }, tpo, today: "2000-01-01" }, { ...profile, coldSensitivity: 0 }, GOOD, must));
  return { total: perScenario.reduce((a, b) => a + b, 0), perScenario };
}

/** 옷 하나를 더했을 때: 늘어나는 좋은 조합 수와, 0개에서 생기게 되는 상황 수 */
function gain(item: Item, closet: Item[], tpos: Tpo[], profile: Profile, base: number[]): { combosAdded: number; unblocks: number } {
  const add = countGood([...closet, item], tpos, profile, item);
  return { combosAdded: add.total, unblocks: add.perScenario.filter((n, i) => n > 0 && base[i] === 0).length };
}

/** 옷장에 없는 기본템 중 추가했을 때 조합이 가장 많이 늘어나는 순서. */
export function findGaps(closet: Item[], profile: Profile, limit = 6): Gap[] {
  const tpos: Tpo[] = profile.mainTpos.filter((t) => t !== "workout");
  if (tpos.length === 0) tpos.push("casual");
  const base = countGood(closet, tpos, profile);
  const gaps: Gap[] = [];
  for (const e of ESSENTIALS) {
    if (owned(closet, e)) continue;
    const { combosAdded, unblocks } = gain(asItem(e), closet, tpos, profile, base.perScenario);
    if (combosAdded > 0 || unblocks > 0) gaps.push({ essential: e, combosAdded, unblocks });
  }
  gaps.sort((a, b) => b.unblocks - a.unblocks || b.combosAdded - a.combosAdded);
  // 상의·하의·신발 중 하나라도 없으면 옷 하나로는 조합이 안 생겨 목록이 비므로, 빠진 종류의 첫 옷을 앞에 둔다
  const missing = (["top", "bottom", "shoes"] as Category[]).filter((c) => !closet.some((i) => i.category === c && !i.stored));
  const starters = missing
    // 종류마다 첫째 후보부터 (티셔츠·데님·스니커즈 → 셔츠·치노)
    .flatMap((c) => STARTERS[c].map((k, i) => ({ k, i })))
    .sort((a, b) => a.i - b.i)
    .map((x) => x.k)
    .map((k) => ESSENTIALS.find((e) => e.key === k)!)
    .filter((e) => !owned(closet, e) && !gaps.some((g) => g.essential.key === e.key))
    .map((essential): Gap => ({ essential, combosAdded: 0, unblocks: 0, starter: true }));
  return [...starters, ...gaps].slice(0, limit);
}

/** 옷 하나를 더했을 때 늘어나는 좋은 조합 수와, 새로 코디가 가능해지는 날씨·자리 수. */
export function impactOf(item: Item, closet: Item[], profile: Profile): { combosAdded: number; unblocks: number } {
  return impactAgainst(closet, profile)(item);
}

/** 같은 옷장에 여러 옷을 하나씩 대 볼 때: 옷장 쪽 계산은 한 번만 */
export function impactAgainst(closet: Item[], profile: Profile): (item: Item) => { combosAdded: number; unblocks: number } {
  const tpos: Tpo[] = profile.mainTpos.filter((t) => t !== "workout");
  if (tpos.length === 0) tpos.push("casual");
  const base = countGood(closet, tpos, profile).perScenario;
  return (item) => gain(item, closet.filter((i) => i.id !== item.id), tpos, profile, base);
}

/** 가상으로 입혀 보기: 이 옷이 들어간 가장 좋은 조합. 두께·격식에 맞는 날씨와 자리를 골라 계산한다. */
export function tryOn(item: Item, closet: Item[], profile: Profile, limit = 2): { pick: OutfitPick; temp: number; tpo: Tpo }[] {
  const tempByWarmth: Record<number, number> = { 1: 27, 2: 19, 3: 12, 4: 6, 5: 0 };
  const temp = tempByWarmth[item.warmth] ?? 15;
  const tpos: Tpo[] = item.formality >= 4 ? ["work", "formal", "date"] : item.formality <= 1 ? ["casual", "workout"] : ["casual", "date", "work"];
  const out: { pick: OutfitPick; temp: number; tpo: Tpo }[] = [];
  const pool = [...closet.filter((i) => i.id !== item.id), item];
  for (const tpo of tpos) {
    const ranked = rankOutfits(pool, { weather: { tMin: temp - 3, tMax: temp + 3, rainProb: 10 }, tpo, today: "2000-01-01" }, { ...profile, coldSensitivity: 0 });
    for (const o of ranked) {
      if (![o.outer, o.top, o.bottom, o.shoes].some((x) => x?.id === item.id)) continue;
      if (out.some((x) => x.pick.top.id === o.top.id && x.pick.bottom.id === o.bottom.id && x.pick.outer?.id === o.outer?.id)) continue;
      out.push({ pick: o, temp, tpo });
      break;
    }
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * 사려는 옷(여러 개)을 옷장에 더했을 때 나오는 코디 중, 새 옷이 들어간 좋은 것.
 * 날씨는 새 옷 두께의 가운데로 잡고, 같은 상·하의 조합은 한 번만.
 */
export function previewWith(newItems: Item[], closet: Item[], profile: Profile, limit = 4): { pick: OutfitPick; temp: number; tpo: Tpo }[] {
  if (!newItems.length) return [];
  const ids = new Set(newItems.map((i) => i.id));
  const pool = [...closet, ...newItems];
  const tempByWarmth: Record<number, number> = { 1: 27, 2: 19, 3: 12, 4: 6, 5: 0 };
  const temps = [...new Set(newItems.map((i) => tempByWarmth[i.warmth] ?? 15))];
  const tpos: Tpo[] = profile.mainTpos.filter((t) => t !== "workout");
  if (!tpos.length) tpos.push("casual");
  const out: { pick: OutfitPick; temp: number; tpo: Tpo; n: number }[] = [];
  for (const temp of temps)
    for (const tpo of tpos)
      for (const o of rankOutfits(pool, { weather: { tMin: temp - 3, tMax: temp + 3, rainProb: 10 }, tpo, today: "2000-01-01" }, { ...profile, coldSensitivity: 0 }).slice(0, 40)) {
        const n = [o.outer, o.top, o.bottom, o.shoes].filter((x) => x && ids.has(x.id)).length;
        if (!n) continue;
        if (out.some((x) => x.pick.top.id === o.top.id && x.pick.bottom.id === o.bottom.id)) continue;
        out.push({ pick: o, temp, tpo, n });
      }
  // 새 옷이 많이 들어간 것, 그다음 점수
  return out
    .sort((a, b) => b.n - a.n || b.pick.score - a.pick.score)
    .slice(0, limit)
    .map(({ pick, temp, tpo }) => ({ pick, temp, tpo }));
}
