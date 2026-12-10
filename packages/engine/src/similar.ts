import { family } from "./color";
import type { Item } from "./types";

/** 이미 가진 옷 중 종류·세부 종류·주색 계열이 같은 것 (사기 전 중복 확인용) */
export function similarOwned(item: Pick<Item, "id" | "category" | "sub" | "colors">, closet: Item[]): Item[] {
  const fam = item.colors[0] ? family(item.colors[0]) : undefined;
  return closet.filter((i) => i.id !== item.id && i.category === item.category && i.sub === item.sub && (!fam || (i.colors[0] && family(i.colors[0]) === fam)));
}
