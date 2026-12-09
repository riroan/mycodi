"use client";
import {
  DEFAULT_PROFILE,
  SAMPLE_SKIN_PRODUCTS,
  sampleCloset,
  type HairProfile,
  type Item,
  type Profile,
  type SkinProduct,
  type SkinType,
  type WorkoutProfile,
} from "@mycodi/engine";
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
