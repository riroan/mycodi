import { listTools, mcpConfigured } from "@/lib/musinsa";

/** MCP 서버가 어떤 도구를 주는지 확인용 */
export async function GET() {
  if (!mcpConfigured()) return Response.json({ error: "MUSINSA_MCP_URL이 설정되지 않았습니다." }, { status: 503 });
  try {
    return Response.json({ tools: await listTools() });
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 502 });
  }
}
