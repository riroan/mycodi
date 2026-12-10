import type { CatalogProduct } from "./catalog";
import type { Profile } from "./types";

/**
 * 키·몸무게로 대략의 사이즈를 고른다. 브랜드마다 실측이 달라 "참고용"이며,
 * 무신사 MCP가 붙으면 상품별 실측표로 바꾼다.
 */
export interface SizeRec {
  sizes: string[];
  pick: string;
  /** 한 줄 설명 */
  note: string;
}

const TOP = ["S", "M", "L", "XL", "2XL"];
const WAIST = ["28", "30", "32", "34", "36"];
const SHOE = ["250", "260", "270", "280", "290"];

export function recommendSize(p: CatalogProduct, profile: Pick<Profile, "height" | "weight">): SizeRec | undefined {
  if (p.category === "shoes") {
    return { sizes: SHOE, pick: "", note: p.sub === "loafers" || p.sub === "derby" ? "가죽 구두류는 평소보다 5mm 작게 신는 분이 많아요. 발볼이 넓으면 정사이즈." : "평소 신는 운동화 사이즈. 발볼이 넓으면 5mm 크게." };
  }
  const { height: h, weight: w } = profile;
  if (!h || !w) return undefined;
  if (p.category === "bottom") {
    const waist = Math.round((28 + (w - 60) / 3.5) / 2) * 2;
    const idx = Math.max(0, Math.min(WAIST.length - 1, WAIST.indexOf(String(Math.max(28, Math.min(36, waist))))));
    const len = h < 170 ? "기장이 길 수 있어 수선을 생각해 두세요." : h >= 183 ? "키가 커서 기장이 짧을 수 있어요. 롱 기장이 있으면 그쪽으로." : "기장은 대체로 맞아요.";
    return { sizes: WAIST, pick: WAIST[idx]!, note: p.sub === "shorts" ? "허리 기준으로 골랐어요." : len };
  }
  let i = w < 60 ? 0 : w < 68 ? 1 : w < 76 ? 2 : w < 85 ? 3 : 4;
  if (h >= 183 && i < 2) i += 1; // 키가 크면 소매·총장 때문에 한 치수 위
  const over = /오버|박시/.test(p.detail);
  const note = over ? `오버핏으로 나온 옷이라 ${TOP[i]}면 넉넉해요. 딱 맞게 입으려면 ${TOP[Math.max(0, i - 1)]}.` : p.formality >= 4 ? "재킷·코트는 어깨가 맞는지가 먼저예요. 어깨 실측을 꼭 비교하세요." : `${h}cm · ${w}kg 기준 정사이즈예요.`;
  return { sizes: TOP, pick: TOP[i]!, note };
}
