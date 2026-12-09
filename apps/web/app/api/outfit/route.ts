import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { ClaudeRefusal, chooseOutfits, claudeConfigured } from "@/lib/claude";

const Body = z.object({
  weatherText: z.string().max(300),
  tpoLabel: z.string().max(30),
  profileText: z.string().max(300),
  candidates: z.array(z.string().max(400)).min(1).max(20),
});

export async function POST(req: Request) {
  if (!claudeConfigured()) return Response.json({ error: "ANTHROPIC_API_KEY가 없습니다." }, { status: 503 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "요청 형식 오류" }, { status: 400 });
  try {
    return Response.json({ picks: await chooseOutfits(parsed.data) });
  } catch (e) {
    if (e instanceof ClaudeRefusal) return Response.json({ error: "설명을 만들지 못했습니다." }, { status: 422 });
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "잠시 후 다시 시도해 주세요." }, { status: 429 });
    if (e instanceof Anthropic.APIError) return Response.json({ error: `Claude API 오류 (${e.status})` }, { status: 502 });
    throw e;
  }
}
