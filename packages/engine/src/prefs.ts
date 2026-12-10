import type { OutfitPick } from "./types";

/** 입어 본 코디에 남긴 평가로 만든 취향. 키는 두 옷 id를 정렬해 이은 것 */
export interface Prefs {
  pairs: Record<string, number>;
}

const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

/** 착용 기록의 평가(좋았어요 +1, 별로 -1)를 옷 두 벌 단위로 모은다. 최근 것일수록 무겁게 */
export function buildPrefs(log: Record<string, { itemIds: string[]; rating?: number }>): Prefs {
  const pairs: Record<string, number> = {};
  const dates = Object.keys(log).sort();
  dates.forEach((d, idx) => {
    const e = log[d]!;
    if (!e.rating) return;
    const w = e.rating * (0.6 + 0.4 * ((idx + 1) / dates.length));
    const ids = [...new Set(e.itemIds)];
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const k = pairKey(ids[i]!, ids[j]!);
        pairs[k] = (pairs[k] ?? 0) + w;
      }
  });
  return { pairs };
}

/** 조합 점수에 더할 값 (-0.15 ~ +0.12) */
export function prefBonus(o: Pick<OutfitPick, "outer" | "top" | "bottom" | "shoes">, prefs?: Prefs): number {
  if (!prefs) return 0;
  const ids = [o.outer?.id, o.top.id, o.bottom.id, o.shoes.id].filter((x): x is string => !!x);
  let s = 0;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) s += prefs.pairs[pairKey(ids[i]!, ids[j]!)] ?? 0;
  // 상의·하의 조합이 가장 중요: 짝 하나당 0.03
  return Math.max(-0.15, Math.min(0.12, s * 0.03));
}
