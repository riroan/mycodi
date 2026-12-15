import "server-only";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { loadAppData, type AppData } from "@mycodi/engine";

/** PVC에 마운트된 실제 데이터(JSON). 앱을 다시 띄우지 않아도 파일이 바뀌면 다음 요청부터 반영된다. */
const DIR = process.env.MYCODI_DATA_DIR ?? "/data";
const FILES = { looks: "looks.json", beauty: "beauty.json", catalog: "catalog.json" } as const;

let cache: { key: string; data: AppData } | undefined;
/** 파일별로 마지막으로 제대로 읽은 값. 복사 도중처럼 반쯤 쓴 파일을 만나면 이걸 쓴다 */
const lastGood = new Map<string, { mtime: number; value: unknown }>();

async function readJson(file: string): Promise<{ mtime: number; value: unknown }> {
  const p = path.join(/*turbopackIgnore: true*/ DIR, file);
  try {
    const [s, text] = await Promise.all([stat(/*turbopackIgnore: true*/ p), readFile(/*turbopackIgnore: true*/ p, "utf8")]);
    const r = { mtime: s.mtimeMs, value: JSON.parse(text) as unknown };
    lastGood.set(file, r);
    return r;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return { mtime: 0, value: [] };
    console.error(`[appdata] ${p} 읽기 실패`, e);
    return lastGood.get(file) ?? { mtime: 0, value: [] };
  }
}

/** 파일을 읽어 서버 쪽 엔진에도 붙이고 그대로 돌려준다 */
export async function serverAppData(): Promise<AppData> {
  const entries = await Promise.all(Object.entries(FILES).map(async ([k, f]) => [k, await readJson(f)] as const));
  const key = entries.map(([, r]) => r.mtime).join(":");
  if (cache?.key !== key) {
    const data: AppData = Object.fromEntries(entries.map(([k, r]) => [k, r.value]));
    const n = loadAppData(data);
    console.log(`[appdata] ${DIR}: 룩 ${n.looks} · 그루밍 ${n.beauty} · 옷 ${n.catalog}`);
    cache = { key, data };
  }
  return cache.data;
}
