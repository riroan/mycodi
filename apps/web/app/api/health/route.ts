import { applyHealthDay, type BodyLog, type SleepLog, type StepLog } from "@mycodi/engine";
import { STORE_OFF, readEntry, withKey, writeEntry } from "@/lib/userdata-server";
import { crossSite, readJsonLimited, sameSecret } from "@/lib/guard";

/**
 * 아이폰 단축어가 하루치 건강 값을 보내는 곳. 매일 밤 자동화로 부르면 걸음·수면·몸 기록이 쌓인다.
 * POST JSON: { date?: "YYYY-MM-DD", steps?, bed?: "23:40", wake?: "07:05", weight?, fat?, waist? }
 * 숫자는 글자로 와도 된다. 앱은 다음에 열 때 서버 값을 받아 간다.
 * MYCODI_HEALTH_TOKEN 이 있으면 Authorization: Bearer <토큰> 이 맞아야 받는다.
 */
export const dynamic = "force-dynamic";

const KEYS = { steps: "stepLog", sleep: "sleepLog", body: "bodyLog" } as const;

const seoulToday = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

export async function POST(req: Request) {
  const token = process.env.MYCODI_HEALTH_TOKEN;
  const blocked = crossSite(req);
  if (blocked) return blocked;
  if (token && !sameSecret(req.headers.get("authorization"), `Bearer ${token}`)) return Response.json({ error: "토큰이 맞지 않아요" }, { status: 401 });
  if (STORE_OFF) return Response.json({ error: "저장소가 꺼져 있어요" }, { status: 503 });
  const read = await readJsonLimited(req, 64 * 1024);
  if (!read.ok) return read.res;
  const body = read.value as Record<string, unknown> | null;
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "JSON 본문이 필요해요" }, { status: 400 });

  // 세 키를 차례로 잠가 읽고-합치고-쓰는 사이에 앱의 쓰기가 끼지 않게
  try {
    return await withKey(KEYS.steps, () =>
      withKey(KEYS.sleep, () =>
        withKey(KEYS.body, async () => {
          const [st, sl, bd] = await Promise.all([readEntry(KEYS.steps), readEntry(KEYS.sleep), readEntry(KEYS.body)]);
          const obj = <T,>(e: { v: unknown } | undefined) => (e && e.v && typeof e.v === "object" && !Array.isArray(e.v) ? (e.v as T) : ({} as T));
          const r = applyHealthDay({ steps: obj<StepLog>(st), sleep: obj<SleepLog>(sl), body: obj<BodyLog>(bd) }, body, seoulToday());

          // 기기에서 고친 시각보다 늦게 찍어야 다음 동기화 때 서버 값이 이긴다
          const now = Date.now();
          const t = (e: { t: number } | undefined) => Math.max(now, (e?.t ?? 0) + 1);
          await Promise.all([
            r.steps && writeEntry(KEYS.steps, { t: t(st), v: r.steps }),
            r.sleep && writeEntry(KEYS.sleep, { t: t(sl), v: r.sleep }),
            r.body && writeEntry(KEYS.body, { t: t(bd), v: r.body }),
          ]);
          // 아무것도 못 넣었으면 단축어에서 바로 알 수 있게 실패로 돌려준다
          if (!r.saved.length) return Response.json({ ok: false, error: "저장할 값이 없어요. steps·bed·wake·weight·fat·waist 를 확인해 주세요", date: r.date }, { status: 422 });
          return Response.json({ ok: true, date: r.date, saved: r.saved });
        }),
      ),
    );
  } catch (e) {
    // 저장된 파일을 못 읽으면 빈 기록으로 덮어쓰지 않고 멈춘다
    console.error("[health] 저장소 읽기 실패", e);
    return Response.json({ error: "저장된 기록을 읽지 못했어요" }, { status: 500 });
  }
}
