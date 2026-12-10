/**
 * 시간별 날씨와 출퇴근 요약.
 * 날씨 API가 시간별 값을 주면 그걸 쓰고, 없으면(예시 날씨) 최저·최고로 하루 곡선을 그린다.
 */
import type { Weather } from "./types";

export interface HourPoint {
  date: string;
  hour: number;
  temp: number;
  /** 강수 확률 0~100 */
  rain: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** 새벽 5시 최저, 오후 3시 최고인 하루 곡선 (0~1) */
function curve(h: number): number {
  if (h >= 5 && h <= 15) return (1 - Math.cos((Math.PI * (h - 5)) / 10)) / 2;
  const t = h > 15 ? h - 15 : h + 9; // 15시→다음 날 5시 (14시간)
  return (1 + Math.cos((Math.PI * t) / 14)) / 2;
}

/** 일별 예보로 만든 예시 시간별 값 */
export function sampleHours(days: { date: string; weather: Weather }[]): HourPoint[] {
  const out: HourPoint[] = [];
  for (const { date, weather: w } of days) {
    const hh = hash(date);
    const start = 6 + (hh % 14);
    const len = 4 + ((hh >>> 5) % 5);
    for (let hour = 0; hour < 24; hour++) {
      const inRain = w.rainProb >= 30 && hour >= start && hour < start + len;
      out.push({
        date,
        hour,
        temp: Math.round(w.tMin + (w.tMax - w.tMin) * curve(hour)),
        rain: inRain ? w.rainProb : Math.round(w.rainProb * 0.3),
      });
    }
  }
  return out;
}

export interface CommuteBrief {
  go: HourPoint;
  lunch: HourPoint;
  back: HourPoint;
  /** 우산이 필요한 첫 시각 */
  rainFrom?: HourPoint;
  notes: string[];
}

const hourOf = (hhmm: string) => Math.min(23, Math.max(0, Math.round(Number(hhmm.slice(0, 2)) + Number(hhmm.slice(3, 5)) / 60)));

/** 그날 나갈 때·점심·들어올 때 날씨와 챙길 것 */
export function commuteBrief(hours: HourPoint[], date: string, goAt = "08:20", backAt = "19:00"): CommuteBrief | undefined {
  const day = hours.filter((h) => h.date === date);
  if (day.length < 24) return undefined;
  const at = (h: number) => day.find((x) => x.hour === h)!;
  const g = hourOf(goAt);
  const b = Math.max(g + 1, hourOf(backAt));
  const go = at(g);
  const lunch = at(12);
  const back = at(Math.min(23, b));
  const rainFrom = day.find((x) => x.hour >= g - 1 && x.hour <= Math.min(23, b + 1) && x.rain >= 50);
  const notes: string[] = [];
  if (rainFrom) notes.push(`${rainFrom.hour}시쯤 비 ${rainFrom.rain}% · 우산 챙기기`);
  const swing = Math.max(...day.filter((x) => x.hour >= g && x.hour <= b).map((x) => x.temp)) - Math.min(go.temp, back.temp);
  if (swing >= 7) notes.push(`낮과 출퇴근길 ${swing}° 차이 · 벗고 입기 쉬운 겉옷`);
  if (go.temp <= 0 || back.temp <= 0) notes.push(`${go.temp <= 0 ? "출근길" : "퇴근길"} 영하 · 장갑·목도리`);
  else if (back.temp < go.temp - 3) notes.push(`퇴근길이 ${go.temp - back.temp}° 더 추워요`);
  return { go, lunch, back, rainFrom, notes };
}
