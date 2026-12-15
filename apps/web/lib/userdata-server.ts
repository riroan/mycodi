import "server-only";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/** 내 데이터 저장소: 키마다 /data/userdata/<key>.json 에 {t: 고친 시각(ms), v: 값} */
export const USERDATA_DIR = path.join(/*turbopackIgnore: true*/ process.env.MYCODI_DATA_DIR ?? "/data", "userdata");
export const STORE_OFF = process.env.MYCODI_STORE === "off";
export const KEY = /^[A-Za-z0-9_-]{1,64}$/;
export type Entry = { t: number; v: unknown };

const fileOf = (key: string) => path.join(/*turbopackIgnore: true*/ USERDATA_DIR, `${key}.json`);

/** 없으면 undefined. 파일은 있는데 못 읽으면 예외 (빈 값으로 여겨 덮어쓰지 않게) */
export async function readEntry(key: string): Promise<Entry | undefined> {
  let text: string;
  try {
    text = await readFile(/*turbopackIgnore: true*/ fileOf(key), "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw e;
  }
  return JSON.parse(text) as Entry;
}

/** 같은 키를 고치는 요청은 한 줄로 세운다 (읽고-비교하고-쓰는 사이에 다른 쓰기가 끼지 않게) */
const queues = new Map<string, Promise<unknown>>();
export function withKey<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = queues.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  const tail = next.catch(() => undefined);
  queues.set(key, tail);
  void tail.then(() => queues.get(key) === tail && queues.delete(key));
  return next;
}

export async function listKeys(): Promise<string[]> {
  const names = await readdir(/*turbopackIgnore: true*/ USERDATA_DIR).catch(() => [] as string[]);
  return names.filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5)).filter((k) => KEY.test(k));
}

/** 임시 파일에 쓰고 바꿔 끼워 반쯤 쓴 파일이 남지 않게 */
export async function writeEntry(key: string, e: Entry): Promise<void> {
  await mkdir(/*turbopackIgnore: true*/ USERDATA_DIR, { recursive: true });
  const file = fileOf(key);
  const tmp = `${file}.${process.pid}.${Math.random().toString(36).slice(2)}.tmp`;
  await writeFile(/*turbopackIgnore: true*/ tmp, JSON.stringify(e));
  await rename(/*turbopackIgnore: true*/ tmp, file);
}
