import type { Category } from "@mycodi/engine";
import { searchMusinsa } from "@/lib/musinsa";

const CATS = ["outer", "top", "bottom", "shoes"];

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const q = sp.get("q")?.trim() ?? "";
  const cat = sp.get("cat");
  const category = cat && CATS.includes(cat) ? (cat as Category) : undefined;
  if (!q && !category) return Response.json({ error: "q 또는 cat이 필요합니다." }, { status: 400 });
  return Response.json(await searchMusinsa(q.slice(0, 80), category));
}
