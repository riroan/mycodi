"use client";
import type { Weather } from "@mycodi/engine";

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
}

function skyFromCode(code: number | undefined): string {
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
  const q = `latitude=${p.lat}&longitude=${p.lon}&timezone=Asia%2FSeoul&forecast_days=2`;
  const [fx, air] = await Promise.all([
    fetch(
      `https://api.open-meteo.com/v1/forecast?${q}&wind_speed_unit=ms&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,relative_humidity_2m_mean,weather_code`,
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
  return { today: day(0), tomorrow: day(1), place: p.name, sky: skyFromCode(d.weather_code?.[0]) };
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

/** 여러 탭에서 같은 예보를 쓰도록 한 번만 불러온다. */
export function loadForecastOnce(): Promise<Forecast> {
  cached ??= currentPlace().then(fetchForecast);
  cached.catch(() => {
    cached = undefined;
  });
  return cached;
}
