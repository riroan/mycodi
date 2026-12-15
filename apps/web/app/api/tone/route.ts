import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { toneFromSkin } from "@mycodi/engine";
import { ClaudeRefusal, claudeConfigured, claudeMock, tonePhoto } from "@/lib/claude";
import { crossSite, readJsonLimited } from "@/lib/guard";

const u8 = z.number().int().min(0).max(255);
const Body = z.object({
  image: z.string().regex(/^data:image\/(jpeg|png|webp);base64,/).max(3_000_000),
  // 예시 분석용: 브라우저에서 뽑은 얼굴 가운데 평균색
  skin: z.tuple([u8, u8, u8]).optional(),
});

export async function POST(req: Request) {
  const blocked = crossSite(req);
  if (blocked) return blocked;
  const read = await readJsonLimited(req, 4 * 1024 * 1024);
  if (!read.ok) return read.res;
  const mock = claudeMock();
  if (!claudeConfigured() && !mock) return Response.json({ error: "ANTHROPIC_API_KEY가 없어 사진 분석을 쓸 수 없습니다." }, { status: 503 });
  const parsed = Body.safeParse(read.value);
  if (!parsed.success) return Response.json({ error: "이미지 형식이 올바르지 않습니다." }, { status: 400 });
  if (mock) {
    if (!parsed.data.skin) return Response.json({ error: "피부색을 읽지 못했어요." }, { status: 400 });
    const r = toneFromSkin(parsed.data.skin);
    return Response.json({ tone: r.tone, why: r.why, mock: true });
  }
  const m = /^data:(image\/(?:jpeg|png|webp));base64,(.*)$/.exec(parsed.data.image)!;
  try {
    const r = await tonePhoto(m[2]!, m[1] as "image/jpeg" | "image/png" | "image/webp");
    if (!r.isFace) return Response.json({ error: "얼굴이 잘 보이는 사진으로 다시 해 주세요." }, { status: 422 });
    return Response.json({ tone: r.tone, why: r.why });
  } catch (e) {
    if (e instanceof ClaudeRefusal) return Response.json({ error: "이 사진은 분석하지 못했어요. 질문으로 체크해 주세요." }, { status: 422 });
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "잠시 후 다시 시도해 주세요." }, { status: 429 });
    if (e instanceof Anthropic.APIError) return Response.json({ error: `Claude API 오류 (${e.status})` }, { status: 502 });
    throw e;
  }
}
