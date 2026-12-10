import type { Profile } from "./types";

export const DEFAULT_PROFILE: Profile = {
  coldSensitivity: 0,
  dressCode: "bizcasual",
  mainTpos: ["work", "casual", "date"],
};


const TPOS = ["work", "date", "casual", "formal", "workout"] as const;
const TONES = ["spring", "summer", "autumn", "winter"] as const;
const num = (v: unknown, lo: number, hi: number) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : undefined);

/**
 * 저장소·백업에서 읽은 프로필을 앱이 기대하는 모양으로 맞춘다.
 * 옛 버전이나 손으로 고친 백업에 이상한 값이 있어도 화면이 깨지지 않게 하려는 것.
 */
export function normalizeProfile<T extends object>(raw: T | unknown): Profile & Partial<T> {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const tpos = Array.isArray(r.mainTpos) ? r.mainTpos.filter((t): t is Profile["mainTpos"][number] => (TPOS as readonly string[]).includes(t as string)) : [];
  return {
    ...(r as Partial<T>),
    coldSensitivity: Math.round(num(r.coldSensitivity, -2, 2) ?? 0),
    dressCode: r.dressCode === "none" || r.dressCode === "bizcasual" || r.dressCode === "suit" ? r.dressCode : DEFAULT_PROFILE.dressCode,
    mainTpos: tpos.length ? [...new Set(tpos)] : [...DEFAULT_PROFILE.mainTpos],
    height: num(r.height, 120, 230),
    weight: num(r.weight, 30, 250),
    tone: (TONES as readonly string[]).includes(r.tone as string) ? (r.tone as Profile["tone"]) : undefined,
  };
}
