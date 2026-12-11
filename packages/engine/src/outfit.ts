import { COLORS, colorHarmony } from "./color";
import type { Formality, Item, OutfitPick, Profile, Tpo, Weather } from "./types";
import { bandFor, effectiveTemp, weatherNotes, type Band } from "./weather";
import { prefBonus, type Prefs } from "./prefs";
import { toneBonus } from "./tone";

export const TPO_LABEL: Record<Tpo, string> = {
  work: "출근",
  date: "데이트",
  casual: "일상",
  formal: "하객·격식",
  workout: "운동",
};

/** TPO별 허용 격식 범위 [min, max] */
export function formalityRange(tpo: Tpo, profile?: Pick<Profile, "dressCode">): [Formality, Formality] {
  switch (tpo) {
    case "work":
      if (profile?.dressCode === "suit") return [4, 5];
      if (profile?.dressCode === "bizcasual") return [3, 4];
      return [2, 4];
    case "date":
      return [2, 4];
    case "casual":
      return [1, 3];
    case "formal":
      return [4, 5];
    case "workout":
      return [1, 2];
  }
}

export interface Conditions {
  weather: Weather;
  tpo: Tpo;
  /** YYYY-MM-DD */
  today: string;
  /** 입어 본 코디 평가로 만든 취향 */
  prefs?: Prefs;
}

const DAY = 86_400_000;

function daysSince(dates: string[], today: string): number | undefined {
  if (dates.length === 0) return undefined;
  const t = Date.parse(today + "T00:00:00Z");
  const last = Math.max(...dates.map((d) => Date.parse(d + "T00:00:00Z")));
  return Math.round((t - last) / DAY);
}

function warmthFit(item: Item, target: number): number {
  const d = Math.abs(item.warmth - target);
  return d === 0 ? 1 : d === 1 ? 0.75 : d === 2 ? 0.15 : 0;
}

function isSport(item: Item): boolean {
  return item.tags?.includes("sport") ?? false;
}

/** 하드 필터: 날씨·TPO상 아예 안 되는 아이템을 뺀다. */
function allowed(item: Item, band: Band, cond: Conditions, fr: [Formality, Formality]): boolean {
  const rainy = cond.weather.rainProb >= 60;
  if (rainy && item.tags?.includes("rain-bad")) return false;
  if (cond.tpo === "workout") {
    if (item.category === "outer") return isSport(item) || item.warmth >= 4;
    return isSport(item);
  }
  if (isSport(item) && item.category !== "shoes") return false;
  // 격식은 범위에서 1단계까지 벗어나는 것은 점수로 처리
  if (item.formality < fr[0] - 1 || item.formality > fr[1] + 1) return false;
  const target =
    item.category === "outer" ? band.outerWarmth : item.category === "top" ? band.topWarmth : item.category === "bottom" ? band.bottomWarmth : undefined;
  if (target !== undefined && Math.abs(item.warmth - target) >= 3) return false;
  return true;
}

export interface ScoreDetail {
  score: number;
  reasons: string[];
}

export function scoreOutfit(
  parts: { outer?: Item; top: Item; bottom: Item; shoes: Item },
  band: Band,
  cond: Conditions,
  fr: [Formality, Formality],
): ScoreDetail {
  const { outer, top, bottom, shoes } = parts;
  const items = [outer, top, bottom, shoes].filter((x): x is Item => !!x);
  const reasons: string[] = [];

  // 1. 기온 적합도
  let warmth = (warmthFit(top, band.topWarmth) + warmthFit(bottom, band.bottomWarmth)) / 2;
  if (band.outer === "required") {
    if (!outer) return { score: 0, reasons: ["아우터가 필요한 기온"] };
    warmth = warmth * 0.4 + warmthFit(outer, band.outerWarmth) * 0.6;
  } else if (band.outer === "none" && outer) {
    warmth *= 0.3;
  } else if (band.outer === "optional" && outer) {
    warmth = warmth * 0.7 + warmthFit(outer, band.outerWarmth) * 0.3;
  }

  // 2. 격식
  const fs = items.map((i) => i.formality);
  const outOfRange = items.filter((i) => i.formality < fr[0] || i.formality > fr[1]).length;
  const spread = Math.max(...fs) - Math.min(...fs);
  let formality = 1 - outOfRange * 0.2 - (spread >= 3 ? 0.35 : spread === 2 ? 0.1 : 0);
  if (cond.tpo === "workout") formality = 1;

  // 3. 색
  const main = items.map((i) => i.colors[0] ?? "grey");
  const color = colorHarmony(main, top.colors[0] ?? "grey", bottom.colors[0] ?? "grey");

  // 4. 최근 착용 (3일 안에 입은 옷 감점)
  let freshness = 1;
  for (const i of [top, bottom]) {
    const d = daysSince(i.wornDates, cond.today);
    if (d !== undefined && d < 3) freshness -= d === 0 ? 0.5 : 0.25;
  }

  // 5. 비 오는 날 밝은 신발
  let rain = 1;
  if (cond.weather.rainProb >= 60 && (shoes.colors[0] === "white" || shoes.colors[0] === "ivory")) rain = 0.7;

  // 6. 러닝화 같은 운동용 신발은 운동이 아닌 날엔 차선책
  const sportShoes = cond.tpo !== "workout" && isSport(shoes) ? 0.05 : 0;

  const score =
    Math.max(0, warmth) * 0.4 + Math.max(0, formality) * 0.2 + color.score * 0.25 + Math.max(0, freshness) * 0.1 + rain * 0.05 - (rain < 1 ? 0.08 : 0) - sportShoes;

  if (outer) {
    const d = outer.warmth - band.outerWarmth;
    reasons.push(
      d === 0
        ? `${band.label}엔 ${outer.name} 두께가 딱 알맞음`
        : d > 0
          ? `${outer.name}: 살짝 두꺼우니 실내에선 벗어 두기`
          : `${outer.name}: 살짝 얇으니 안에 도톰한 상의로 보온`,
    );
  } else if (band.outer === "optional") {
    reasons.push("아우터 없이 가볍게 입기 좋은 날씨");
  }
  if (color.note) reasons.push(color.note);
  if (cond.tpo !== "workout") {
    if (outOfRange === 0 && spread <= 1) reasons.push(`${TPO_LABEL[cond.tpo]} 자리에 맞춘 격식, 위아래 톤도 고름`);
    else if (outOfRange === 0) reasons.push(`${TPO_LABEL[cond.tpo]} 자리에 맞는 격식`);
    else if (spread >= 3) reasons.push("격식 차이가 큰 조합이라 한쪽을 맞추면 더 좋음");
  }
  if (cond.weather.rainProb >= 60 && rain === 1) reasons.push("비 소식에도 얼룩 걱정 적은 어두운 신발");

  return { score: Math.round(score * 1000) / 1000, reasons };
}

function byCat(items: Item[]) {
  return {
    outer: items.filter((i) => i.category === "outer"),
    top: items.filter((i) => i.category === "top"),
    bottom: items.filter((i) => i.category === "bottom"),
    shoes: items.filter((i) => i.category === "shoes"),
  };
}

/** 가능한 모든 조합을 점수 순으로. 옷장 50벌 기준 수천 개라 그대로 계산한다. */
export function rankOutfits(closet: Item[], cond: Conditions, profile: Profile): OutfitPick[] {
  const out = [...eachOutfit(closet, cond, profile)];
  out.sort((a, b) => b.score - a.score);
  return out;
}

/** 점수가 min 이상인 조합 수. must가 있으면 그 옷이 들어간 조합만 센다 (옷 하나 더할 때 늘어나는 수 = 이것). */
export function countOutfits(closet: Item[], cond: Conditions, profile: Profile, min: number, must?: Item): number {
  let n = 0;
  for (const o of eachOutfit(closet, cond, profile, must)) if (o.score >= min) n++;
  return n;
}

function* eachOutfit(closet: Item[], cond: Conditions, profile: Profile, must?: Item): Generator<OutfitPick> {
  const temp = effectiveTemp(cond.weather, profile.coldSensitivity);
  const band = bandFor(temp);
  const fr = formalityRange(cond.tpo, profile);
  const ok = closet.filter((i) => !i.stored && !i.inLaundry && allowed(i, band, cond, fr));
  if (must && !ok.includes(must)) return;
  const c = byCat(ok);
  if (must) c[must.category] = [must];
  const outers: (Item | undefined)[] =
    must?.category === "outer" ? (band.outer === "none" ? [] : c.outer) : band.outer === "none" ? [undefined] : band.outer === "optional" ? [undefined, ...c.outer] : c.outer;

  for (const outer of outers)
    for (const top of c.top)
      for (const bottom of c.bottom)
        for (const shoes of c.shoes) {
          const s = scoreOutfit({ outer, top, bottom, shoes }, band, cond, fr);
          if (s.score <= 0) continue;
          const b = prefBonus({ outer, top, bottom, shoes }, cond.prefs);
          const t = toneBonus([top, outer], profile.tone);
          const reasons = b >= 0.05 ? ["전에 입고 좋았던 조합", ...s.reasons] : s.reasons;
          // 화면엔 이유 두 개만 보이니 두 번째 자리에
          if (t >= 0.03) reasons.splice(1, 0, "얼굴 가까이에 내 톤에 맞는 색");
          yield { outer, top, bottom, shoes, score: Math.round((s.score + b + t) * 1000) / 1000, reasons };
        }
}

/** 상위 조합 중에서 상의·하의가 겹치지 않게 n개 고른다. */
export function pickDiverse(ranked: OutfitPick[], n = 3): OutfitPick[] {
  const picked: OutfitPick[] = [];
  const usedTop = new Set<string>();
  const usedBottom = new Set<string>();
  for (const o of ranked) {
    if (picked.length >= n) break;
    if (usedTop.has(o.top.id)) continue;
    if (usedBottom.has(o.bottom.id) && picked.length < Math.min(n, 2)) continue;
    picked.push(o);
    usedTop.add(o.top.id);
    usedBottom.add(o.bottom.id);
  }
  // 옷이 적으면 겹침을 허용해서 채운다
  for (const o of ranked) {
    if (picked.length >= n) break;
    if (!picked.includes(o)) picked.push(o);
  }
  return picked;
}

export interface DailyPlan {
  temp: number;
  band: Band;
  notes: string[];
  picks: OutfitPick[];
  candidates: OutfitPick[];
  missing: string[];
}

export function planToday(closet: Item[], cond: Conditions, profile: Profile): DailyPlan {
  const temp = effectiveTemp(cond.weather, profile.coldSensitivity);
  const band = bandFor(temp);
  const ranked = rankOutfits(closet, cond, profile);
  const missing: string[] = [];
  if (ranked.length === 0) {
    const fr = formalityRange(cond.tpo, profile);
    const ok = byCat(closet.filter((i) => allowed(i, band, cond, fr)));
    if (band.outer === "required" && ok.outer.length === 0) missing.push(`${band.label}에 맞는 아우터`);
    if (ok.top.length === 0) missing.push("조건에 맞는 상의");
    if (ok.bottom.length === 0) missing.push("조건에 맞는 하의");
    if (ok.shoes.length === 0) missing.push("조건에 맞는 신발");
  }
  return {
    temp,
    band,
    notes: weatherNotes(cond.weather),
    picks: pickDiverse(ranked, 3),
    candidates: ranked.slice(0, 15),
    missing,
  };
}

export function outfitItems(o: Pick<OutfitPick, "outer" | "top" | "bottom" | "shoes">): Item[] {
  return [o.outer, o.top, o.bottom, o.shoes].filter((x): x is Item => !!x);
}

export function describeItem(i: Item): string {
  return `${i.colors.map((c) => COLORS[c].label).join("/")} ${i.name}`;
}

export interface WeekDay {
  date: string;
  weather: Weather;
  tpo: Tpo;
}

export interface WeekPlanDay extends WeekDay {
  temp: number;
  band: Band;
  pick?: OutfitPick;
}

/**
 * 며칠 치 코디를 한 번에 짠다. 날마다 점수가 높은 조합을 고르되
 * 같은 상의를 한 주에 두 번, 같은 하의를 이틀 연속 입지 않도록 감점한다.
 */
export function planWeek(closet: Item[], days: WeekDay[], profile: Profile, skip: Record<string, number> = {}, prefs?: Prefs): WeekPlanDay[] {
  const topUses = new Map<string, number>();
  const outerUses = new Map<string, number>();
  let prevBottom: string | undefined;
  let prevShoes: string | undefined;
  return days.map((d) => {
    const temp = effectiveTemp(d.weather, profile.coldSensitivity);
    const band = bandFor(temp);
    const ranked = rankOutfits(closet, { weather: d.weather, tpo: d.tpo, today: d.date, prefs }, profile).slice(0, 60);
    const scored = ranked
      .map((o) => ({
        o,
        s:
          o.score -
          0.22 * (topUses.get(o.top.id) ?? 0) -
          (o.bottom.id === prevBottom ? 0.15 : 0) -
          (o.shoes.id === prevShoes ? 0.04 : 0) -
          (o.outer ? 0.03 * (outerUses.get(o.outer.id) ?? 0) : 0),
      }))
      .sort((a, b) => b.s - a.s);
    // "다른 코디"를 누를 때마다 다음 후보로. 상의가 같은 후보는 건너뛰어 눈에 띄게 바뀌도록.
    const distinct: OutfitPick[] = [];
    for (const { o } of scored) if (!distinct.some((x) => x.top.id === o.top.id && x.bottom.id === o.bottom.id)) distinct.push(o);
    const best: OutfitPick | undefined = distinct.length ? distinct[(skip[d.date] ?? 0) % distinct.length] : undefined;
    if (best) {
      topUses.set(best.top.id, (topUses.get(best.top.id) ?? 0) + 1);
      if (best.outer) outerUses.set(best.outer.id, (outerUses.get(best.outer.id) ?? 0) + 1);
      prevBottom = best.bottom.id;
      prevShoes = best.shoes.id;
    }
    return { ...d, temp, band, pick: best };
  });
}
