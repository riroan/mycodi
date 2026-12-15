import { KEY, STORE_OFF, listKeys, readEntry, withKey, writeEntry, type Entry } from "@/lib/userdata-server";
import { crossSite, readJsonLimited } from "@/lib/guard";

/**
 * 내 데이터(옷장·코디·기록·프로필…) 저장소. 키마다 /data/userdata/<key>.json 에 {t: 고친 시각(ms), v: 값}.
 * 혼자 쓰는 앱이고 Tailscale 안에서만 열려서 로그인은 없다. 더 늦게 고친 쪽이 이긴다.
 * MYCODI_STORE=off 면 꺼진다 (e2e: 테스트끼리 데이터가 섞이지 않게).
 */
export const dynamic = "force-dynamic";

export async function GET() {
  if (STORE_OFF) return Response.json({ off: true });
  const entries: Record<string, Entry> = {};
  for (const key of await listKeys()) {
    // 깨진 파일 하나 때문에 전체 동기화가 멈추지 않게 건너뛴다
    const e = await readEntry(key).catch((err) => (console.error(`[store] ${key} 읽기 실패`, err), undefined));
    if (e) entries[key] = e;
  }
  return Response.json({ entries }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request) {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  if (STORE_OFF) return Response.json({ ok: true });
  // 진행 사진(data URL)까지 한 키에 들어가므로 넉넉히, 그래도 끝은 둔다
  const body = await readJsonLimited(req, 30 * 1024 * 1024);
  if (!body.ok) return body.res;
  const b = body.value as { key?: unknown; t?: unknown; v?: unknown } | null;
  if (!b || typeof b.key !== "string" || !KEY.test(b.key) || typeof b.t !== "number" || !Number.isFinite(b.t) || b.v === undefined)
    return Response.json({ error: "요청 형식 오류" }, { status: 400 });
  const { key, t, v } = b as { key: string; t: number; v: unknown };
  return withKey(key, async () => {
    // 못 읽는 파일이면 시각 비교 없이 새 값으로 고친다
    const cur = await readEntry(key).catch(() => undefined);
    // 다른 기기가 더 늦게 고친 값이면 덮어쓰지 않는다
    if (cur && cur.t > t) return Response.json({ ok: false, t: cur.t });
    await writeEntry(key, { t, v });
    return Response.json({ ok: true });
  });
}
