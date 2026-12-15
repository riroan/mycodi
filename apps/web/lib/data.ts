"use client";
import {
  DEFAULT_PREP,
  DEFAULT_PROFILE,
  normalizeProfile,
  HAIR_STYLES,
  markCycle,
  type HairProfile,
  type SavedOutfit,
  type Item,
  type Profile,
  type SkinProduct,
  type SkinType,
  type WorkoutProfile,
  type Run,
  type BodyLog,
  type StepLog,
  type Order,
  type LiftLog,
  type CycleLog,
  type SleepLog,
  type CaffeineLog,
  type SkinDay,
  type FuelLog,
  type UserGoal,
  type CareEvent,
  type MorningPrep,
  buildPrefs,
} from "@mycodi/engine";
import { useCallback, useMemo } from "react";
import type { Product } from "./shop-types";
import { registerNormalizer, useStored } from "./store";

export interface Me extends Profile {
  name?: string;
}

export interface WorkoutLog {
  /** YYYY-MM-DD → 완료한 세션 제목 */
  done: Record<string, string>;
}

export interface ManualWeather {
  enabled: boolean;
  tMin: number;
  tMax: number;
  rainProb: number;
}

// 예전 버전이 기기에 넣어 둔 예시 데이터(예시 옷 s-*, 그걸로 만든 코디 seed-*, 예시 스킨케어 p-*, 지어낸 상품 mock-*)를 읽을 때 걷어 낸다
const isSampleItem = (id: unknown) => String(id).startsWith("s-");
const SAMPLE_SKIN_IDS = new Set(["p-cleanser", "p-bha", "p-retinol", "p-lotion"]);
const dropBy = <T,>(bad: (x: T) => boolean) => (v: unknown) => (Array.isArray(v) ? (v as T[]).filter((x) => !bad(x)) : []);
registerNormalizer("closet", dropBy<Item>((i) => isSampleItem(i?.id)));
registerNormalizer("outfits", dropBy<SavedOutfit>((o) => String(o?.id).startsWith("seed-") || (o?.itemIds ?? []).some(isSampleItem)));
registerNormalizer("skinProducts", dropBy<SkinProduct>((p) => SAMPLE_SKIN_IDS.has(String(p?.id))));
const isMockId = (id: unknown) => /^mockb?-/.test(String(id));
const isMockProduct = (p: Product) => isMockId(p?.id);
registerNormalizer("wishlist", dropBy<string>(isMockId));
registerNormalizer("wishProducts", dropBy<Product>(isMockProduct));
registerNormalizer("recentProducts", dropBy<Product>(isMockProduct));
export const useCloset = () => useStored<Item[]>("closet", []);
registerNormalizer("profile", (v) => normalizeProfile(v));
export const useProfile = () => useStored<Me>("profile", DEFAULT_PROFILE);
export const useHair = () =>
  useStored<HairProfile & { styleKey?: string }>("hair", { face: "oval", thickness: "normal", density: "normal", curl: "straight", forehead: "any" });
export const useSkinType = () => useStored<SkinType>("skinType", "combination");
export const useSkinProducts = () => useStored<SkinProduct[]>("skinProducts", []);
export const useWorkoutProfile = () => useStored<WorkoutProfile>("workout", { goal: "muscle", daysPerWeek: 3, place: "gym", level: "beginner" });
export const useWorkoutLog = () => useStored<WorkoutLog>("workoutLog", { done: {} });
/** 건강 앱에서 가져온 달리기 (서버에 스크립트로 넣는다: mycodi-data/health/import_runs.py) */
export const useRunLog = () => useStored<Run[]>("runLog", []);
/** 운동한 날 (날짜 → 세션 이름). 완료를 누른 날에 건강 앱 달리기가 있는 날을 더한다. 읽기 전용 */
export function useWorkoutDone(): Record<string, string> {
  const [log] = useWorkoutLog();
  const [runs] = useRunLog();
  return useMemo(() => ({ ...Object.fromEntries(runs.map((r) => [r.date, "달리기"])), ...log.done }), [runs, log.done]);
}
export const useManualWeather = () => useStored<ManualWeather>("manualWeather", { enabled: false, tMin: 3, tMax: 11, rainProb: 10 });
export const useWishlist = () => useStored<string[]>("wishlist", []);
/** 찜한 상품 (상품 정보를 통째로 저장해 오프라인에서도 보이게) */
export const useWishProducts = () => useStored<Product[]>("wishProducts", []);
export const useRecentProducts = () => useStored<Product[]>("recentProducts", []);

export interface WearEntry {
  itemIds: string[];
  title?: string;
  tpo?: string;
  /** 기준 기온 */
  temp?: number;
  /** 입어 보니: 1 좋았어요, -1 별로 */
  rating?: 1 | -1;
}

export const useOutfits = () => useStored<SavedOutfit[]>("outfits", []);
/** 룩북에서 뺀 룩 id */
export const useHiddenLooks = () => useStored<string[]>("hiddenLooks", []);
export const useWearLog = () => useStored<Record<string, WearEntry>>("wearLog", {});
export type SkinLog = Record<string, SkinDay>;
export const useSkinLog = () => useStored<SkinLog>("skinLog", {});
export const useBodyLog = () => useStored<BodyLog>("bodyLog", {});
/** 오늘 화면에서 끈 알림 종류 */
export const useTodayAlertsOff = () => useStored<string[]>("todayAlertsOff", []);
/** 한 달 옷값 예산 (원). 0이면 안 정함 */
export const useShopBudget = () => useStored<number>("shopBudget", 0);
export const useOrders = () => useStored<Order[]>("orders", []);
export const useStepLog = () => useStored<StepLog>("stepLog", {});
export const useLiftLog = () => useStored<LiftLog>("liftLog", {});
export const useCycleLog = () => useStored<CycleLog>("cycles", {});
export const useSleepLog = () => useStored<SleepLog>("sleepLog", {});
export const useCaffeineLog = () => useStored<CaffeineLog>("caffeineLog", {});
export const useMorningPrep = () => useStored<MorningPrep>("morningPrep", DEFAULT_PREP);
/** 오늘 화면에 아침 준비를 띄울지 */
export const useMorningOn = () => useStored<boolean>("morningOn", false);
/** 날짜 → 끝낸 단계 id */
export const usePrepLog = () => useStored<Record<string, string[]>>("prepLog", {});
/** 날짜 → 그날 착장 사진 (줄인 JPEG data URL) */
export const useOotd = () => useStored<Record<string, string>>("ootd", {});
export const useGoals = () => useStored<UserGoal[]>("goals", []);
export const useFuelLog = () => useStored<FuelLog>("fuelLog", {});
/** 날짜 → 그날 마친 스트레칭 루틴 키 */
export const useStretchLog = () => useStored<Record<string, string[]>>("stretchLog", {});
export interface BodyPhoto {
  id: string;
  date: string;
  /** data URL (JPEG) */
  src: string;
}
export const useBodyPhotos = () => useStored<BodyPhoto[]>("bodyPhotos", []);
export const useOnboarded = () => useStored<boolean>("onboarded", false);

/** 착용 기록: 날짜별 로그와 아이템의 wornDates를 함께 갱신한다. */
/** 착용 평가로 만든 취향 (추천 점수에 반영) */
export function usePrefs() {
  const [log] = useWearLog();
  return useMemo(() => buildPrefs(log), [log]);
}

/** 착용 기록에 평가 남기기 */
export function useRate() {
  const [, setLog] = useWearLog();
  return useCallback(
    (date: string, rating: 1 | -1 | undefined) =>
      setLog((l) => (l[date] ? { ...l, [date]: { ...l[date]!, rating } } : l)),
    [setLog],
  );
}

export function useWear() {
  const [, setCloset] = useCloset();
  const [log, setLog] = useWearLog();
  const wear = useCallback(
    (date: string, entry: WearEntry | null) => {
      const ids = new Set(entry?.itemIds ?? []);
      setCloset((prev) =>
        prev.map((i) => {
          const without = i.wornDates.filter((d) => d !== date);
          return ids.has(i.id) ? { ...i, wornDates: [...without, date].sort() } : without.length === i.wornDates.length ? i : { ...i, wornDates: without };
        }),
      );
      setLog((l) => {
        const next = { ...l };
        if (entry) next[date] = entry;
        else delete next[date];
        return next;
      });
    },
    [setCloset, setLog],
  );
  return { log, wear };
}

/**
 * 관리 주기. "이발"은 헤어 화면의 마지막 이발일·스타일 주기와 같은 값을 쓴다.
 * mark: 그 날 했다고 기록, set: 원본 로그 수정
 */
export function useCycles() {
  const [raw, setRaw, ready] = useCycleLog();
  const [hair, setHair] = useHair();
  const style = HAIR_STYLES.find((s) => s.key === hair.styleKey);
  const log = useMemo<CycleLog>(() => {
    const cut = raw.haircut ?? { done: [] };
    const done = hair.lastCutOn && !cut.done.includes(hair.lastCutOn) ? [...cut.done, hair.lastCutOn].sort() : cut.done;
    return { ...raw, haircut: { ...cut, done, every: cut.every ?? (style ? style.cycleWeeks * 7 : undefined) } };
  }, [raw, hair.lastCutOn, style]);
  const mark = useCallback(
    (key: string, date: string): (() => void) => {
      const prev = raw[key];
      const prevCut = hair.lastCutOn;
      setRaw((l) => markCycle(l, key, date));
      const cutMoved = key === "haircut" && (!prevCut || date > prevCut);
      if (cutMoved) setHair((h) => ({ ...h, lastCutOn: date }));
      // 되돌리기
      return () => {
        setRaw((l) => {
          const n = { ...l };
          if (prev) n[key] = prev;
          else delete n[key];
          return n;
        });
        if (cutMoved) setHair((h) => ({ ...h, lastCutOn: prevCut }));
      };
    },
    [raw, setRaw, setHair, hair.lastCutOn],
  );
  const unmark = useCallback(
    (key: string, date: string) => {
      const rest = (log[key]?.done ?? []).filter((d) => d !== date);
      setRaw((l) => ({ ...l, [key]: { ...(l[key] ?? {}), done: (l[key]?.done ?? []).filter((d) => d !== date) } }));
      if (key === "haircut" && hair.lastCutOn === date) setHair((h) => ({ ...h, lastCutOn: rest[rest.length - 1] }));
    },
    [log, setRaw, setHair, hair.lastCutOn],
  );
  return { log, raw, set: setRaw, mark, unmark, ready };
}
export const useEvents = () => useStored<CareEvent[]>("events", []);
export const usePriceLog = () => useStored<Record<string, Record<string, number>>>("priceLog", {});
