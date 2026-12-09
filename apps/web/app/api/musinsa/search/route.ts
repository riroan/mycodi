import { searchMusinsa } from "@/lib/musinsa";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim();
  if (!q) return Response.json({ error: "q가 필요합니다." }, { status: 400 });
  return Response.json(await searchMusinsa(q.slice(0, 80)));
}
