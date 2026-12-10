import { outfitItems, rankOutfits } from "./outfit";
import { addDays } from "./report";
import type { Item, OutfitPick, Profile, Tpo, Weather } from "./types";
import { bandFor, effectiveTemp } from "./weather";
import type { Prefs } from "./prefs";

export interface TripInput {
  start: string;
  /** 며칠 동안 (1~10) */
  days: number;
  weather: Weather;
  /** 날마다 예보 (있으면 weather 대신 씀) */
  weathers?: (Weather | undefined)[];
  /** 날마다 자리 (없으면 casual) */
  tpos?: Tpo[];
  prefs?: Prefs;
}

export interface TripDay {
  date: string;
  tpo: Tpo;
  pick?: OutfitPick;
}

export interface TripPlan {
  days: TripDay[];
  /** 챙길 옷 전체 (중복 없음), 첫날 입고 가는 옷 표시 */
  items: { item: Item; uses: number; wearOut: boolean }[];
  /** 가방에 넣을 옷 수 (첫날 입고 가는 옷 제외) */
  bagCount: number;
  extras: string[];
  temp: number;
}

/**
 * 며칠 치 코디를 짜되 가방이 가벼워지게 짠다.
 * 이미 챙긴 하의·신발·아우터를 다시 쓰면 가점, 같은 상의를 또 입으면 감점.
 */
export function planTrip(closet: Item[], input: TripInput, profile: Profile): TripPlan {
  const n = Math.max(1, Math.min(10, Math.round(input.days)));
  // 여행지는 계절이 다를 수 있으니 보관 중인 옷도 후보로
  closet = closet.map((i) => (i.stored ? { ...i, stored: false } : i));
  const ws = Array.from({ length: n }, (_, i) => input.weathers?.[i] ?? input.weather);
  // 짐 목록은 가장 추운 날·비 올 확률이 가장 높은 날 기준
  const worst: Weather = { ...input.weather, tMin: Math.min(...ws.map((w) => w.tMin)), tMax: Math.max(...ws.map((w) => w.tMax)), rainProb: Math.max(...ws.map((w) => w.rainProb)), uvIndex: Math.max(...ws.map((w) => w.uvIndex ?? 0)) };
  const temp = effectiveTemp({ ...worst, tMax: Math.min(...ws.map((w) => w.tMax)) }, profile.coldSensitivity);
  const hot = Math.max(...ws.map((w) => effectiveTemp(w, profile.coldSensitivity)));
  const band = bandFor(temp);
  const packed = new Map<string, { item: Item; uses: number }>();
  const topUses = new Map<string, number>();
  const cache = new Map<string, OutfitPick[]>();
  const days: TripDay[] = [];

  for (let i = 0; i < n; i++) {
    const date = addDays(input.start, i);
    const tpo = input.tpos?.[i] ?? "casual";
    const w = input.weathers?.[i] ?? input.weather;
    const key = `${tpo}|${w.tMin}|${w.tMax}|${w.rainProb}`;
    if (!cache.has(key)) cache.set(key, rankOutfits(closet, { weather: w, tpo, today: input.start, prefs: input.prefs }, profile).slice(0, 120));
    const ranked = cache.get(key)!;
    let best: { o: OutfitPick; s: number } | undefined;
    for (const o of ranked) {
      let s = o.score;
      for (const it of [o.bottom, o.shoes, o.outer]) if (it && packed.has(it.id)) s += it === o.shoes ? 0.25 : 0.18;
      const tu = topUses.get(o.top.id) ?? 0;
      s -= tu * (n <= 4 ? 0.5 : 0.2);
      if (!best || s > best.s) best = { o, s };
    }
    if (best) {
      for (const it of outfitItems(best.o)) {
        const p = packed.get(it.id);
        if (p) p.uses++;
        else packed.set(it.id, { item: it, uses: 1 });
      }
      topUses.set(best.o.top.id, (topUses.get(best.o.top.id) ?? 0) + 1);
    }
    days.push({ date, tpo, pick: best?.o });
  }

  const first = new Set(days[0]?.pick ? outfitItems(days[0].pick).map((i) => i.id) : []);
  const order = { outer: 0, top: 1, bottom: 2, shoes: 3 } as Record<string, number>;
  const items = [...packed.values()]
    .map((p) => ({ ...p, wearOut: first.has(p.item.id) }))
    .sort((a, b) => (order[a.item.category] ?? 9) - (order[b.item.category] ?? 9) || b.uses - a.uses);

  const extras = [`속옷·양말 ${n + 1}벌`];
  if (n >= 2) extras.push("잠옷");
  if (worst.rainProb >= 40) extras.push("접이식 우산");
  if (temp <= 5) extras.push("목도리·장갑");
  if ((worst.uvIndex ?? 0) >= 6 || hot >= 25) extras.push("선글라스·모자");
  if (input.tpos?.includes("workout")) extras.push("운동복 한 벌");
  if (band.outer === "optional") extras.push("얇은 겉옷 (저녁에 쌀쌀할 수 있어요)");

  return { days, items, bagCount: items.filter((x) => !x.wearOut).length, extras, temp };
}
