import { rankOutfits } from "./outfit";
import type { ColorKey, Item, OutfitPick, Profile, Tpo, Weather } from "./types";

/** 드레스코드 해석: 초대장 문구 → 무슨 뜻인지, 내 옷장에서 맞는 조합 */

export type DressCodeKey = "formal" | "semi" | "biz" | "smart" | "wedding" | "funeral" | "kkuankku" | "casual";

interface DressCode {
  label: string;
  /** 이런 말로도 써요 */
  aka: string[];
  what: string;
  must: string[];
  avoid: string[];
  tpo: Tpo;
  /** 상의·하의 격식 범위 */
  range: [number, number];
  /** 신발 최소 격식 */
  shoesMin: number;
  banSubs: string[];
  /** 이 색만 (주색 기준) */
  onlyColors?: ColorKey[];
  /** 겉옷 필수 */
  needOuter?: boolean;
}

export const DRESS_CODES: Record<DressCodeKey, DressCode> = {
  formal: {
    label: "포멀·정장",
    aka: ["formal", "정장 차림", "격식"],
    what: "어두운 정장에 셔츠, 넥타이까지. 시상식·공식 행사·격식 있는 저녁",
    must: ["네이비·차콜 정장 또는 같은 색 재킷+슬랙스", "흰색·하늘색 셔츠, 넥타이", "검정·갈색 구두"],
    avoid: ["운동화·로퍼 없는 맨발", "니트·맨투맨", "밝은 색 바지"],
    tpo: "formal",
    range: [4, 5],
    shoesMin: 4,
    banSubs: ["sneakers", "running", "hoodie", "sweatshirt", "tshirt", "jeans", "jogger", "cargo", "shorts", "padding"],
    needOuter: true,
  },
  semi: {
    label: "세미 포멀",
    aka: ["semi-formal", "세미정장", "단정하게"],
    what: "정장보다 한 단계 편하게. 재킷은 입되 넥타이는 선택",
    must: ["재킷(블레이저)", "셔츠나 얇은 니트", "슬랙스, 구두나 로퍼"],
    avoid: ["청바지·조거", "후드·프린트 티", "러닝화"],
    tpo: "formal",
    range: [3, 5],
    shoesMin: 3,
    banSubs: ["running", "hoodie", "sweatshirt", "jeans", "jogger", "cargo", "shorts"],
    needOuter: true,
  },
  biz: {
    label: "비즈니스 캐주얼",
    aka: ["business casual", "비캐", "오피스룩"],
    what: "넥타이 없는 회사원 차림. 카라 있는 상의와 슬랙스·치노가 기본",
    must: ["셔츠·폴로·니트", "슬랙스나 치노", "로퍼·더비, 깔끔한 가죽 스니커즈까지"],
    avoid: ["반바지·조거", "후드·맨투맨", "찢어진 청바지"],
    tpo: "work",
    range: [3, 4],
    shoesMin: 2,
    banSubs: ["running", "hoodie", "sweatshirt", "jogger", "cargo", "shorts"],
  },
  smart: {
    label: "스마트 캐주얼",
    aka: ["smart casual", "깔끔한 캐주얼", "드레스 다운"],
    what: "캐주얼인데 성의 있어 보이게. 청바지도 되지만 상의나 신발 중 하나는 갖춰서",
    must: ["셔츠·니트·깔끔한 무지 티", "어두운 청바지·치노·슬랙스", "깨끗한 스니커즈나 로퍼"],
    avoid: ["트레이닝복", "반바지", "낡은 운동화"],
    tpo: "date",
    range: [2, 4],
    shoesMin: 2,
    banSubs: ["running", "hoodie", "jogger", "shorts"],
  },
  wedding: {
    label: "하객룩",
    aka: ["결혼식", "웨딩", "하객"],
    what: "주인공보다 튀지 않게, 그러나 성의는 보이게. 재킷이 있으면 가장 무난해요",
    must: ["네이비·그레이·베이지 재킷이나 단정한 코트", "셔츠나 니트", "슬랙스, 구두·로퍼"],
    avoid: ["흰 정장(신랑 색)", "위아래 올블랙(조문 느낌)", "청바지·운동화"],
    tpo: "formal",
    range: [3, 5],
    shoesMin: 3,
    banSubs: ["running", "sneakers", "hoodie", "sweatshirt", "jeans", "jogger", "cargo", "shorts"],
  },
  funeral: {
    label: "조문",
    aka: ["장례식", "조문", "문상"],
    what: "검정이 기본, 없으면 차콜·네이비. 무늬·광택 없는 옷",
    must: ["검정·차콜 정장이나 재킷", "흰 셔츠, 검정 넥타이", "검정 구두·양말"],
    avoid: ["밝은 색·무늬", "운동화", "화려한 시계·액세서리"],
    tpo: "formal",
    range: [3, 5],
    shoesMin: 3,
    banSubs: ["running", "sneakers", "hoodie", "sweatshirt", "tshirt", "jeans", "jogger", "cargo", "shorts"],
    onlyColors: ["black", "charcoal", "navy", "white", "grey"],
  },
  kkuankku: {
    label: "꾸안꾸",
    aka: ["꾸민 듯 안 꾸민 듯", "편하지만 신경 쓴"],
    what: "힘 뺀 듯 단정하게. 무채색·뉴트럴 톤에 핏으로 승부",
    must: ["무지 티·니트·셔츠", "와이드 슬랙스·치노·청바지", "깨끗한 스니커즈"],
    avoid: ["로고 큰 옷", "색 3개 넘게", "정장 구두"],
    tpo: "casual",
    range: [2, 3],
    shoesMin: 2,
    banSubs: ["running", "jogger", "shorts"],
  },
  casual: {
    label: "편하게",
    aka: ["캐주얼", "자유 복장", "편한 복장"],
    what: "정말 편하게 와도 되는 자리. 그래도 깨끗하고 맞는 사이즈로",
    must: ["깨끗한 티·맨투맨", "청바지·치노", "운동화"],
    avoid: ["구멍 난 옷", "운동복 풀세트"],
    tpo: "casual",
    range: [1, 3],
    shoesMin: 1,
    banSubs: [],
  },
};

export const DRESS_CODE_KEYS = Object.keys(DRESS_CODES) as DressCodeKey[];

/** 초대장 문구에서 드레스코드 찾기 */
export function guessDressCode(text: string): DressCodeKey | undefined {
  const t = text.toLowerCase().replace(/\s+/g, "");
  // 긴 말이 짧은 말을 품는 경우(세미 포멀 ⊃ 포멀)를 먼저 본다
  const order: DressCodeKey[] = ["semi", "biz", "smart", "wedding", "funeral", "kkuankku", "formal", "casual"];
  for (const k of order) {
    const d = DRESS_CODES[k];
    if ([d.label, ...d.aka].some((w) => t.includes(w.toLowerCase().replace(/\s+/g, "").replace(/·.*/, "")))) return k;
  }
  return undefined;
}

function fits(item: Item, d: DressCode): boolean {
  if (d.banSubs.includes(item.sub)) return false;
  if (d.onlyColors && item.colors[0] && !d.onlyColors.includes(item.colors[0])) return false;
  if (item.category === "shoes") return item.formality >= d.shoesMin;
  if (item.category === "outer") return item.formality >= Math.max(2, d.range[0]) || item.sub === "padding" || item.sub === "coat";
  return item.formality >= d.range[0] && item.formality <= d.range[1];
}

/** 드레스코드에 맞는 내 옷장 조합 (없으면 무엇이 모자란지) */
export function dressCodeLooks(code: DressCodeKey, closet: Item[], profile: Profile, weather: Weather, today: string, limit = 3): { picks: OutfitPick[]; missing: string[] } {
  const d = DRESS_CODES[code];
  const ok = closet.filter((i) => !i.stored && fits(i, d));
  // 격식 범위는 우리가 거르므로 rankOutfits 에는 넓은 TPO 로 넘긴다
  const ranked = rankOutfits(ok, { weather, tpo: d.range[1] >= 5 ? "formal" : d.tpo, today }, { ...profile, dressCode: "none" });
  const ranked2 = ranked.length ? ranked : rankOutfits(ok, { weather, tpo: "date", today }, { ...profile, dressCode: "none" });
  let picks = ranked2.filter((p) => !d.needOuter || p.outer);
  if (code === "wedding") picks = picks.filter((p) => !(p.top.colors[0] === "black" && p.bottom.colors[0] === "black") && p.outer?.colors[0] !== "white");
  const seen = new Set<string>();
  picks = picks.filter((p) => (seen.has(p.top.id) ? false : (seen.add(p.top.id), true))).slice(0, limit);
  const missing: string[] = [];
  if (!picks.length) {
    const has = (cat: Item["category"]) => ok.some((i) => i.category === cat);
    if (!has("top")) missing.push("맞는 상의");
    if (!has("bottom")) missing.push("맞는 하의");
    if (!has("shoes")) missing.push("맞는 신발");
    if (d.needOuter && !has("outer")) missing.push("재킷");
    if (!missing.length) missing.push("오늘 날씨에 맞는 조합");
  }
  return { picks, missing };
}
