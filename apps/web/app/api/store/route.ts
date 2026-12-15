import { KEY, STORE_OFF, listKeys, readEntry, writeEntry, type Entry } from "@/lib/userdata-server";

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
    const e = await readEntry(key);
    if (e) entries[key] = e;
  }
  return Response.json({ entries }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request) {
  if (STORE_OFF) return Response.json({ ok: true });
  const b = (await req.json().catch(() => null)) as { key?: unknown; t?: unknown; v?: unknown } | null;
  if (!b || typeof b.key !== "string" || !KEY.test(b.key) || typeof b.t !== "number" || !Number.isFinite(b.t) || b.v === undefined)
    return Response.json({ error: "요청 형식 오류" }, { status: 400 });
  const cur = await readEntry(b.key);
  // 다른 기기가 더 늦게 고친 값이면 덮어쓰지 않는다
  if (cur && cur.t > b.t) return Response.json({ ok: false, t: cur.t });
  await writeEntry(b.key, { t: b.t, v: b.v });
  return Response.json({ ok: true });
}
