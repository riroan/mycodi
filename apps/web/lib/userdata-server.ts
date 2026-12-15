import "server-only";
import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/** 내 데이터 저장소: 키마다 /data/userdata/<key>.json 에 {t: 고친 시각(ms), v: 값} */
export const USERDATA_DIR = path.join(/*turbopackIgnore: true*/ process.env.MYCODI_DATA_DIR ?? "/data", "userdata");
export const STORE_OFF = process.env.MYCODI_STORE === "off";
export const KEY = /^[A-Za-z0-9_-]{1,64}$/;
export type Entry = { t: number; v: unknown };

const fileOf = (key: string) => path.join(/*turbopackIgnore: true*/ USERDATA_DIR, `${key}.json`);

export async function readEntry(key: string): Promise<Entry | undefined> {
  try {
    return JSON.parse(await readFile(/*turbopackIgnore: true*/ fileOf(key), "utf8")) as Entry;
  } catch {
    return undefined;
  }
}

export async function listKeys(): Promise<string[]> {
  const names = await readdir(/*turbopackIgnore: true*/ USERDATA_DIR).catch(() => [] as string[]);
  return names.filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5)).filter((k) => KEY.test(k));
}

/** 임시 파일에 쓰고 바꿔 끼워 반쯤 쓴 파일이 남지 않게 */
export async function writeEntry(key: string, e: Entry): Promise<void> {
  await mkdir(/*turbopackIgnore: true*/ USERDATA_DIR, { recursive: true });
  const file = fileOf(key);
  await writeFile(/*turbopackIgnore: true*/ `${file}.tmp`, JSON.stringify(e));
  await rename(/*turbopackIgnore: true*/ `${file}.tmp`, file);
}
