import { serverAppData } from "@/lib/appdata-server";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await serverAppData(), { headers: { "Cache-Control": "no-store" } });
}
