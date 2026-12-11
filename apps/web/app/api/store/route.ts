import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * 내 데이터(옷장·코디·기록·프로필…) 저장소. 키마다 /data/userdata/<key>.json 에 {t: 고친 시각(ms), v: 값}.
 * 혼자 쓰는 앱이고 Tailscale 안에서만 열려서 로그인은 없다. 더 늦게 고친 쪽이 이긴다.
 * MYCODI_STORE=off 면 꺼진다 (e2e: 테스트끼리 데이터가 섞이지 않게).
 */
export const dynamic = "force-dynamic";

const DIR = path.join(process.env.MYCODI_DATA_DIR ?? "/data", "userdata");
const OFF = process.env.MYCODI_STORE === "off";
const KEY = /^[A-Za-z0-9_-]{1,64}$/;
type Entry = { t: number; v: unknown };

async function read(key: string): Promise<Entry | undefined> {
  try {
    return JSON.parse(await readFile(path.join(DIR, `${key}.json`), "utf8")) as Entry;
  } catch {
    return undefined;
  }
}

export async function GET() {
  if (OFF) return Response.json({ off: true });
  const names = await readdir(DIR).catch(() => [] as string[]);
  const entries: Record<string, Entry> = {};
  for (const n of names) {
    const key = n.replace(/\.json$/, "");
    if (!n.endsWith(".json") || !KEY.test(key)) continue;
    const e = await read(key);
    if (e) entries[key] = e;
  }
  return Response.json({ entries }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request) {
  if (OFF) return Response.json({ ok: true });
  const b = (await req.json().catch(() => null)) as { key?: unknown; t?: unknown; v?: unknown } | null;
  if (!b || typeof b.key !== "string" || !KEY.test(b.key) || typeof b.t !== "number" || !Number.isFinite(b.t) || b.v === undefined)
    return Response.json({ error: "요청 형식 오류" }, { status: 400 });
  const cur = await read(b.key);
  // 다른 기기가 더 늦게 고친 값이면 덮어쓰지 않는다
  if (cur && cur.t > b.t) return Response.json({ ok: false, t: cur.t });
  await mkdir(DIR, { recursive: true });
  const file = path.join(DIR, `${b.key}.json`);
  await writeFile(`${file}.tmp`, JSON.stringify({ t: b.t, v: b.v }));
  await rename(`${file}.tmp`, file);
  return Response.json({ ok: true });
}
