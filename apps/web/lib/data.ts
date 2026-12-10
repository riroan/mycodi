"use client";
import {
  DEFAULT_PROFILE,
  SAMPLE_SKIN_PRODUCTS,
  sampleCloset,
  seedOutfits,
  type HairProfile,
  type SavedOutfit,
  type Item,
  type Profile,
  type SkinProduct,
  type SkinType,
  type WorkoutProfile,
  type BodyLog,
  type LiftLog,
} from "@mycodi/engine";
import { useCallback } from "react";
import type { Product } from "./shop-types";
import { todayStr, useStored } from "./store";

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

export const useCloset = () => useStored<Item[]>("closet", () => sampleCloset(todayStr()));
export const useProfile = () => useStored<Me>("profile", DEFAULT_PROFILE);
export const useHair = () =>
  useStored<HairProfile & { styleKey?: string }>("hair", { face: "oval", thickness: "normal", density: "normal", curl: "straight", forehead: "any" });
export const useSkinType = () => useStored<SkinType>("skinType", "combination");
export const useSkinProducts = () => useStored<SkinProduct[]>("skinProducts", SAMPLE_SKIN_PRODUCTS);
export const useWorkoutProfile = () => useStored<WorkoutProfile>("workout", { goal: "muscle", daysPerWeek: 3, place: "gym", level: "beginner" });
export const useWorkoutLog = () => useStored<WorkoutLog>("workoutLog", { done: {} });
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
}

export const useOutfits = () => useStored<SavedOutfit[]>("outfits", () => seedOutfits(sampleCloset(), todayStr()));
export const useWearLog = () => useStored<Record<string, WearEntry>>("wearLog", {});
export type SkinLog = Record<string, { am?: boolean; pm?: boolean }>;
export const useSkinLog = () => useStored<SkinLog>("skinLog", {});
export const useBodyLog = () => useStored<BodyLog>("bodyLog", {});
export const useLiftLog = () => useStored<LiftLog>("liftLog", {});
export const useOnboarded = () => useStored<boolean>("onboarded", false);

/** 착용 기록: 날짜별 로그와 아이템의 wornDates를 함께 갱신한다. */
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
