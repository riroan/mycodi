import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { mockTag } from "@mycodi/engine";
import { ClaudeRefusal, claudeConfigured, claudeMock, tagGarment } from "@/lib/claude";
import { crossSite, readJsonLimited } from "@/lib/guard";

const Body = z.object({
  image: z.string().regex(/^data:image\/(jpeg|png|webp);base64,/),
  hint: z.string().max(200).optional(),
  // 예시 분류용: 브라우저에서 뽑은 주색(RGB)과 세로/가로 비율
  palette: z.array(z.tuple([z.number().int().min(0).max(255), z.number().int().min(0).max(255), z.number().int().min(0).max(255)])).max(5).optional(),
  aspect: z.number().positive().max(10).optional(),
});

export async function POST(req: Request) {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  const read = await readJsonLimited(req, 8 * 1024 * 1024);
  if (!read.ok) return read.res;
  const mock = claudeMock();
  if (!claudeConfigured() && !mock) return Response.json({ error: "ANTHROPIC_API_KEY가 없어 자동 태깅을 쓸 수 없습니다." }, { status: 503 });
  const parsed = Body.safeParse(read.value);
  if (!parsed.success) return Response.json({ error: "이미지 형식이 올바르지 않습니다." }, { status: 400 });
  if (mock) return Response.json({ ...mockTag(parsed.data), mock: true });
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.*)$/.exec(parsed.data.image)!;
  try {
    const tag = await tagGarment(m[2]!, m[1] as "image/jpeg" | "image/png" | "image/webp", parsed.data.hint);
    return Response.json(tag);
  } catch (e) {
    if (e instanceof ClaudeRefusal) return Response.json({ error: "이 사진은 분류하지 못했습니다. 직접 입력해 주세요." }, { status: 422 });
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "잠시 후 다시 시도해 주세요." }, { status: 429 });
    if (e instanceof Anthropic.APIError) return Response.json({ error: `Claude API 오류 (${e.status})` }, { status: 502 });
    throw e;
  }
}
