import "server-only";
import { timingSafeEqual } from "node:crypto";

/**
 * 다른 사이트에서 보낸 요청이면 막는다 (CSRF).
 * 로그인이 없는 앱이라, 사용자가 연 다른 웹페이지가 몰래 POST를 보내 기록을 바꾸거나
 * 유료 API(Claude·OpenAI)를 돌리게 할 수 있다. 브라우저는 Sec-Fetch-Site·Origin을 붙이므로 그걸 본다.
 * 단축어·curl 처럼 둘 다 없는 요청은 통과시킨다.
 */
export function crossSite(req: Request): Response | undefined {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return forbidden();
  const origin = req.headers.get("origin");
  if (origin && !site) {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    try {
      if (new URL(origin).host !== host) return forbidden();
    } catch {
      return forbidden();
    }
  }
  return undefined;
}

const forbidden = () => Response.json({ error: "다른 사이트에서 온 요청은 받지 않아요" }, { status: 403 });

/** 본문을 글자로 읽되 너무 크면 멈춘다 (디스크·메모리를 채우지 못하게) */
export async function readJsonLimited(req: Request, maxBytes: number): Promise<{ ok: true; value: unknown } | { ok: false; res: Response }> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > maxBytes) return { ok: false, res: tooLarge() };
  const reader = req.body?.getReader();
  if (!reader) return { ok: true, value: null };
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel().catch(() => undefined);
      return { ok: false, res: tooLarge() };
    }
    chunks.push(value);
  }
  try {
    return { ok: true, value: JSON.parse(Buffer.concat(chunks).toString("utf8")) };
  } catch {
    return { ok: true, value: null };
  }
}

const tooLarge = () => Response.json({ error: "요청이 너무 커요" }, { status: 413 });

/** 토큰 비교 (걸리는 시간으로 맞는 글자 수를 알아낼 수 없게) */
export function sameSecret(given: string | null, expected: string): boolean {
  if (!given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
