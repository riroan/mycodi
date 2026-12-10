import type { Weather } from "./types";

/** 빨래 말리기 좋은 정도 0~100: 비 안 오고, 건조하고, 따뜻하고, 바람 조금 */
export function dryingScore(w: Weather): number {
  if (w.rainProb >= 60) return 0;
  const rain = Math.max(0, 1 - w.rainProb / 60);
  const hum = w.humidity === undefined ? 0.6 : Math.max(0, Math.min(1, (85 - w.humidity) / 45));
  const temp = Math.max(0, Math.min(1, (w.tMax + 2) / 26));
  const wind = w.wind === undefined ? 0.5 : Math.min(1, w.wind / 4);
  return Math.round(100 * (0.4 * rain + 0.3 * hum + 0.2 * temp + 0.1 * wind));
}

export function dryingLabel(score: number): string {
  return score >= 70 ? "잘 말라요" : score >= 45 ? "그럭저럭" : score > 0 ? "잘 안 말라요" : "비 소식";
}

export interface DryDay {
  date: string;
  score: number;
  why: string;
}

function why(w: Weather): string {
  const parts: string[] = [];
  if (w.rainProb < 20) parts.push("비 없음");
  if (w.humidity !== undefined && w.humidity <= 55) parts.push("건조");
  if (w.tMax >= 15) parts.push("따뜻함");
  if ((w.wind ?? 0) >= 3) parts.push("바람");
  if (!parts.length) parts.push(w.rainProb >= 40 ? `비 ${w.rainProb}%` : "습하거나 쌀쌀함");
  return parts.join("·");
}

/** 앞으로 며칠 중 빨래 말리기 좋은 날 (점수 순, 같으면 빠른 날) */
export function bestDryDays(days: { date: string; weather: Weather }[], n = 2): DryDay[] {
  return days
    .map((d) => ({ date: d.date, score: dryingScore(d.weather), why: why(d.weather) }))
    .filter((d) => d.score >= 45)
    .sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    .slice(0, n);
}
