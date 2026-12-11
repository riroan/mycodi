import { loadAppData, type AppData } from "@mycodi/engine";

const KEY = "mycodi:appdata";

async function fetchData(): Promise<AppData | undefined> {
  try {
    const res = await fetch("/api/data", { cache: "no-store", signal: AbortSignal.timeout(5000) });
    if (!res.ok) return undefined;
    const data = (await res.json()) as AppData;
    localStorage.setItem(KEY, JSON.stringify(data));
    return data;
  } catch {
    return undefined;
  }
}

/**
 * 받아 둔 데이터가 있으면 새 데이터를 잠깐(1.5초)만 기다려 보고, 늦으면 받아 둔 것을 쓴다
 * (늦게 온 새 데이터는 저장만 해 두고 다음 실행 때 쓴다 — 화면이 도중에 바뀌지 않게).
 * 처음이면 받아질 때까지 기다린다. 오프라인이면 코드에 든 기본 데이터만 쓴다.
 */
export async function loadClientData(): Promise<void> {
  let cached: AppData | undefined;
  try {
    cached = JSON.parse(localStorage.getItem(KEY) ?? "null") ?? undefined;
  } catch {
    cached = undefined;
  }
  if (cached) {
    const fresh = await Promise.race([fetchData(), new Promise<undefined>((r) => setTimeout(r, 1500))]);
    loadAppData(fresh ?? cached);
    return;
  }
  const fresh = await fetchData();
  if (fresh) loadAppData(fresh);
}
