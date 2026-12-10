import { eunNeun } from "./josa";
import type { ColorKey, Item, OutfitPick, Weather } from "./types";

/** 땀 지수: 오늘 땀이 얼마나 날지, 땀자국이 티 나는 옷은 무엇인지 */

export function sweatIndex(w: Pick<Weather, "tMax" | "humidity">): number {
  const hum = w.humidity ?? 60;
  // 체감 더위: 기온 + 습도 보정
  const feel = w.tMax + Math.max(0, hum - 50) * 0.12;
  return Math.max(0, Math.min(100, Math.round((feel - 22) * 9)));
}

export const sweatLabel = (n: number) => (n >= 70 ? "땀범벅 주의" : n >= 40 ? "땀 좀 나요" : n >= 15 ? "살짝" : "괜찮아요");

/** 젖으면 색이 진해져 땀자국이 잘 보이는 색 (0~1) */
const SHOWS: Partial<Record<ColorKey, number>> = {
  grey: 1,
  skyblue: 0.9,
  blue: 0.7,
  khaki: 0.6,
  pink: 0.7,
  purple: 0.6,
  red: 0.5,
  green: 0.5,
  olive: 0.5,
  beige: 0.4,
  camel: 0.4,
  yellow: 0.5,
  orange: 0.5,
  denim: 0.4,
  burgundy: 0.3,
};

export function sweatShows(item: Pick<Item, "colors" | "material" | "category">): number {
  if (item.category !== "top") return 0;
  const c = item.colors[0];
  let s = c ? (SHOWS[c] ?? 0) : 0;
  // 린넨·실크는 젖은 티가 더 남, 기능성 원단은 덜
  const m = item.material ?? "";
  if (/린넨|linen|실크|레이온/i.test(m)) s += 0.2;
  if (/폴리|쿨|기능|드라이/i.test(m)) s -= 0.3;
  return Math.max(0, Math.min(1, s));
}

/** 땀 나는 날 추천 코디 상의가 땀자국 티 나는 색이면 한 줄 경고 */
export function sweatWarning(pick: Pick<OutfitPick, "top" | "outer">, w: Pick<Weather, "tMax" | "humidity">, activeDay = false): string | undefined {
  const idx = sweatIndex(w) + (activeDay ? 20 : 0);
  if (idx < 40) return undefined;
  const shows = sweatShows(pick.top);
  if (shows < 0.6) return undefined;
  return pick.outer
    ? `땀 나는 날이에요. ${pick.top.name}${eunNeun(pick.top.name)} 땀자국이 잘 보여서 겉옷은 벗지 않는 게 좋아요`
    : `땀 나는 날이에요. ${pick.top.name}${eunNeun(pick.top.name)} 겨드랑이·등 땀자국이 잘 보여요. 흰색·검정·네이비가 안전해요`;
}
