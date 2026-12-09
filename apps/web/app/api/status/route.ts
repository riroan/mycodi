import { claudeConfigured } from "@/lib/claude";
import { mcpConfigured } from "@/lib/musinsa";

export function GET() {
  return Response.json({ claude: claudeConfigured(), musinsaMcp: mcpConfigured() });
}
