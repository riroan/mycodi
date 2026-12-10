"use client";
import { sampleForecast, sampleHours, type HourPoint, type Weather } from "@mycodi/engine";

export interface Place {
  lat: number;
  lon: number;
  name: string;
}

export const SEOUL: Place = { lat: 37.5665, lon: 126.978, name: "서울" };

export interface Forecast {
  today: Weather;
  tomorrow: Weather;
  place: string;
  /** 하늘 상태 한 단어 */
  sky: string;
  /** 오늘부터 최대 7일 */
  days: { date: string; weather: Weather; sky: string; code?: number }[];
  /** 오늘·내일 시간별 (예시 날씨면 최저·최고로 그린 곡선) */
  hours?: HourPoint[];
  /** 날씨 API를 못 불러 서울 평년값으로 만든 예시 */
  mock?: boolean;
}

/** 예보를 못 불러올 때 쓰는 예시 예보 (서울 평년값 + 날짜별로 정해진 흔들림) */
export function mockForecast(today = new Date().toLocaleDateString("sv-SE")): Forecast {
  const days = sampleForecast(today).map((d) => ({ date: d.date, weather: d.weather, sky: skyFromCode(d.code), code: d.code }));
  return { today: days[0]!.weather, tomorrow: days[1]!.weather, place: "예시 날씨(서울 평년)", sky: days[0]!.sky, days, hours: sampleHours(days.slice(0, 2)), mock: true };
}

export function skyFromCode(code: number | undefined): string {
  if (code === undefined) return "";
  if (code === 0) return "맑음";
  if (code <= 2) return "구름 조금";
  if (code === 3) return "흐림";
  if (code <= 48) return "안개";
  if (code <= 67 || (code >= 80 && code <= 82)) return "비";
  if (code <= 77 || code === 85 || code === 86) return "눈";
  return "뇌우";
}

/** Open-Meteo (키 없음) 예보 + 대기질. 실패하면 예외. */
export async function fetchForecast(p: Place): Promise<Forecast> {
  const base = `latitude=${p.lat}&longitude=${p.lon}&timezone=Asia%2FSeoul`;
  const q = `${base}&forecast_days=2`;
  const [fx, air] = await Promise.all([
    fetch(
      `https://api.open-meteo.com/v1/forecast?${base}&forecast_days=7&wind_speed_unit=ms&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,relative_humidity_2m_mean,weather_code&hourly=temperature_2m,precipitation_probability`,
    ).then((r) => (r.ok ? r.json() : Promise.reject(new Error("날씨 " + r.status)))),
    fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?${q}&hourly=pm10`)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);
  const d = fx.daily;
  const pm = (day: number): number | undefined => {
    const arr: (number | null)[] | undefined = air?.hourly?.pm10;
    if (!arr) return undefined;
    const slice = arr.slice(day * 24, day * 24 + 24).filter((x): x is number => x !== null);
    return slice.length ? Math.round(slice.reduce((a, b) => a + b, 0) / slice.length) : undefined;
  };
  const day = (i: number): Weather => ({
    tMin: Math.round(d.temperature_2m_min[i]),
    tMax: Math.round(d.temperature_2m_max[i]),
    rainProb: d.precipitation_probability_max[i] ?? 0,
    wind: d.wind_speed_10m_max[i] ?? undefined,
    uvIndex: d.uv_index_max[i] ?? undefined,
    humidity: d.relative_humidity_2m_mean?.[i] ?? undefined,
    pm10: pm(i),
  });
  const n: number = d.temperature_2m_min.length;
  const days = Array.from({ length: n }, (_, i) => ({
    date: (d.time?.[i] as string | undefined) ?? new Date(Date.now() + i * 86400000).toLocaleDateString("sv-SE"),
    weather: day(i),
    sky: skyFromCode(d.weather_code?.[i]),
    code: d.weather_code?.[i] as number | undefined,
  }));
  // 시간별: 오늘·내일 48시간. 없으면 일별 값으로 곡선을 그린다
  const ht: string[] | undefined = fx.hourly?.time;
  const hours: HourPoint[] = ht
    ? ht.slice(0, 48).map((t, i) => ({
        date: t.slice(0, 10),
        hour: Number(t.slice(11, 13)),
        temp: Math.round(fx.hourly.temperature_2m[i] ?? 0),
        rain: fx.hourly.precipitation_probability?.[i] ?? 0,
      }))
    : sampleHours(days.slice(0, 2));
  return { today: day(0), tomorrow: day(1), place: p.name, sky: skyFromCode(d.weather_code?.[0]), days, hours };
}

export function currentPlace(): Promise<Place> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) return resolve(SEOUL);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: +pos.coords.latitude.toFixed(3), lon: +pos.coords.longitude.toFixed(3), name: "현재 위치" }),
      () => resolve(SEOUL),
      { timeout: 6000, maximumAge: 3_600_000 },
    );
  });
}

let cached: Promise<Forecast> | undefined;

/**
 * 여러 탭에서 같은 예보를 쓰도록 한 번만 불러온다.
 * 불러오지 못하면(오프라인·차단) 마지막으로 받은 예보, 그것도 없으면 평년값을 돌려주고 다음 호출 때 다시 시도한다.
 */
export function loadForecastOnce(): Promise<Forecast> {
  cached ??= currentPlace()
    .then(fetchForecast)
    .then((f) => {
      try {
        localStorage.setItem(LAST_KEY, JSON.stringify(f));
      } catch {}
      return f;
    })
    .catch(() => {
      cached = undefined;
      return lastForecast() ?? mockForecast();
    });
  return cached;
}

const LAST_KEY = "mycodi:lastForecast";

/** 마지막으로 받은 실제 예보에서 오늘부터 남은 날. 오늘·내일이 없으면 못 쓴다 */
function lastForecast(today = new Date().toLocaleDateString("sv-SE")): Forecast | undefined {
  try {
    const f = JSON.parse(localStorage.getItem(LAST_KEY) ?? "null") as Forecast | null;
    const days = f?.days.filter((d) => d.date >= today) ?? [];
    if (!f || days.length < 2) return undefined;
    const hours = f.hours?.filter((h) => h.date >= today);
    return { ...f, today: days[0]!.weather, tomorrow: days[1]!.weather, sky: days[0]!.sky, days, hours, place: `${f.place} · 지난 예보` };
  } catch {
    return undefined;
  }
}
